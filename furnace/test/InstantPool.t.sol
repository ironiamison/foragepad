// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";

import {InstantPoolLauncher} from "../src/InstantPoolLauncher.sol";
import {LaunchedToken} from "../src/LaunchedToken.sol";
import {RobinhoodAddresses} from "../src/RobinhoodAddresses.sol";
import {IUniswapV3Factory} from "../src/interfaces/Uniswap.sol";
import {IWETH, ISwapRouter02} from "../src/interfaces/External.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @notice forge test --match-contract InstantPoolTest --fork-url https://rpc.mainnet.chain.robinhood.com -vv
contract InstantPoolTest is Test {
    InstantPoolLauncher launcher;
    address treasury = address(0xFEE);
    address buyer = address(0xBEEF);
    bool forkReady;

    // Computed off-chain (Uniswap TickMath) for supply 1e9, start ~3 ETH, top ~300 ETH mcap:
    int24 constant TICK_LOWER = -196400;
    int24 constant TICK_UPPER = -150400;
    uint160 constant SQRT_PRICE_X96 = 4308449390368819954866981;

    function setUp() public {
        try vm.createSelectFork("https://rpc.mainnet.chain.robinhood.com") {
            forkReady = true;
        } catch {
            forkReady = false;
        }
        if (!forkReady) return;
        launcher = new InstantPoolLauncher(treasury);
    }

    function _mineSalt(string memory name, string memory symbol) internal view returns (bytes32) {
        bytes32 initHash = launcher.initCodeHash(name, symbol, address(this));
        for (uint256 i = 0; i < 100_000; i++) {
            bytes32 salt = bytes32(i);
            address predicted = address(
                uint160(uint256(keccak256(abi.encodePacked(bytes1(0xff), address(launcher), salt, initHash))))
            );
            if (predicted < RobinhoodAddresses.WETH) return salt;
        }
        revert("no salt found");
    }

    function testInstantLaunchIsTradeable() public {
        if (!forkReady) {
            vm.skip(true);
            return;
        }

        bytes32 salt = _mineSalt("Instant Meme", "IMEME");

        (address token, address pool, uint256 tokenId) = launcher.launch(
            InstantPoolLauncher.InstantConfig({
                name: "Instant Meme",
                symbol: "IMEME",
                metadataUri: "ipfs://instant",
                tokenSupply: 0, // default 1e9
                salt: salt,
                sqrtPriceX96: SQRT_PRICE_X96,
                tickLower: TICK_LOWER,
                tickUpper: TICK_UPPER,
                creatorShareBps: 5000,
                developerBuyWei: 0,
                feeRecipient: address(this)
            })
        );

        // token must be token0 (< WETH) and the pool must exist
        assertTrue(token < RobinhoodAddresses.WETH, "token not token0");
        assertTrue(pool != address(0), "no pool");
        assertEq(
            pool,
            IUniswapV3Factory(RobinhoodAddresses.V3_FACTORY).getPool(
                token, RobinhoodAddresses.WETH, RobinhoodAddresses.FEE_TIER
            ),
            "pool mismatch"
        );

        // single-sided: launcher pulled ZERO weth; ~all supply now sits in the pool
        assertEq(IWETH(RobinhoodAddresses.WETH).balanceOf(address(launcher)), 0, "should not use eth");
        uint256 poolTokenBal = IERC20(token).balanceOf(pool);
        assertGt(poolTokenBal, 990_000_000 ether, "supply not in pool");
        assertGt(tokenId, 0, "no position id");
        assertTrue(launcher.hasPosition(token), "position not tracked");

        // a real buy through the Uniswap pool (what GMGN/wallets would do)
        vm.deal(buyer, 10 ether);
        vm.startPrank(buyer);
        IWETH(RobinhoodAddresses.WETH).deposit{value: 1 ether}();
        IERC20(RobinhoodAddresses.WETH).approve(RobinhoodAddresses.SWAP_ROUTER, 1 ether);
        uint256 out = ISwapRouter02(RobinhoodAddresses.SWAP_ROUTER).exactInputSingle(
            ISwapRouter02.ExactInputSingleParams({
                tokenIn: RobinhoodAddresses.WETH,
                tokenOut: token,
                fee: RobinhoodAddresses.FEE_TIER,
                recipient: buyer,
                amountIn: 1 ether,
                amountOutMinimum: 0,
                sqrtPriceLimitX96: 0
            })
        );
        vm.stopPrank();

        assertGt(out, 0, "buy returned no tokens");
        assertEq(IERC20(token).balanceOf(buyer), out, "buyer balance mismatch");

        // fees accrued in WETH (input token) — collect + split creator/protocol
        uint256 treasuryBefore = treasury.balance;
        uint256 creatorBefore = address(this).balance;
        (, uint256 amount1) = launcher.collectForToken(token);
        assertGt(amount1, 0, "no weth fees accrued");
        assertGt(treasury.balance, treasuryBefore, "protocol got no fee");
        assertGt(address(this).balance, creatorBefore, "creator got no fee");
    }

    receive() external payable {}
}
