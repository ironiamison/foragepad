// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

import {IWETH} from "../src/interfaces/External.sol";
import {RobinhoodAddresses} from "../src/RobinhoodAddresses.sol";
import {IUniswapV3Factory, IUniswapV3Pool, INonfungiblePositionManager} from "../src/interfaces/Uniswap.sol";

/// @notice Seeds FURNACE/WETH V3 pool so BuybackVault can swap ETH → FURNACE
/// forge script script/SeedPool.s.sol --rpc-url $RPC --broadcast
contract SeedPool is Script {
    using SafeERC20 for IERC20;

    int24 private constant MIN_TICK = -887272;
    int24 private constant MAX_TICK = 887272;

    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address furnaceAddr = vm.envAddress("FURNACE_ADDRESS");
        uint256 ethAmount = vm.envOr("SEED_ETH_WEI", uint256(0.5 ether));
        uint256 tokenAmount = vm.envOr("SEED_FURNACE_WEI", uint256(1_000_000 ether));

        vm.startBroadcast(pk);

        address weth = RobinhoodAddresses.WETH;
        (address token0, address token1) = furnaceAddr < weth ? (furnaceAddr, weth) : (weth, furnaceAddr);

        uint256 furnaceBal = IERC20(furnaceAddr).balanceOf(msg.sender);
        require(furnaceBal >= tokenAmount, "SeedPool: insufficient FURNACE");
        require(address(msg.sender).balance >= ethAmount, "SeedPool: insufficient ETH");

        address pool = IUniswapV3Factory(RobinhoodAddresses.V3_FACTORY).getPool(token0, token1, RobinhoodAddresses.FEE_TIER);
        if (pool == address(0)) {
            pool = IUniswapV3Factory(RobinhoodAddresses.V3_FACTORY).createPool(token0, token1, RobinhoodAddresses.FEE_TIER);
            bool furnaceIs0 = furnaceAddr < weth;
            uint256 ratio = furnaceIs0 ? (ethAmount * 1e18) / tokenAmount : (tokenAmount * 1e18) / ethAmount;
            uint160 sqrtPrice = uint160(_sqrt(ratio * (1 << 64)));
            IUniswapV3Pool(pool).initialize(sqrtPrice);
        }

        IERC20(furnaceAddr).forceApprove(RobinhoodAddresses.POSITION_MANAGER, tokenAmount);
        IWETH(weth).deposit{value: ethAmount}();
        IERC20(weth).forceApprove(RobinhoodAddresses.POSITION_MANAGER, ethAmount);

        INonfungiblePositionManager(RobinhoodAddresses.POSITION_MANAGER).mint(
            INonfungiblePositionManager.MintParams({
                token0: token0,
                token1: token1,
                fee: RobinhoodAddresses.FEE_TIER,
                tickLower: _align(MIN_TICK),
                tickUpper: _align(MAX_TICK),
                amount0Desired: token0 == furnaceAddr ? tokenAmount : ethAmount,
                amount1Desired: token1 == furnaceAddr ? tokenAmount : ethAmount,
                amount0Min: 0,
                amount1Min: 0,
                recipient: msg.sender,
                deadline: block.timestamp
            })
        );

        vm.stopBroadcast();
        console2.log("Pool seeded", pool);
    }

    function _sqrt(uint256 x) internal pure returns (uint256) {
        if (x == 0) return 0;
        uint256 z = (x + 1) / 2;
        uint256 y = x;
        while (z < y) {
            y = z;
            z = (x / z + z) / 2;
        }
        return y;
    }

    function _align(int24 tick) internal pure returns (int24) {
        int24 spacing = RobinhoodAddresses.TICK_SPACING;
        return (tick / spacing) * spacing;
    }
}
