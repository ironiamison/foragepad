// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";

import {FurnaceToken} from "../src/FurnaceToken.sol";
import {BuybackVault} from "../src/BuybackVault.sol";
import {FurnaceLPLocker} from "../src/FurnaceLPLocker.sol";
import {GraduationMigrator} from "../src/GraduationMigrator.sol";
import {FurnaceLaunchFactory} from "../src/FurnaceLaunchFactory.sol";
import {BondingCurve} from "../src/BondingCurve.sol";
import {LaunchedToken} from "../src/LaunchedToken.sol";
import {LaunchConfig, FeeDistribution, TokenProfile} from "../src/FurnaceTypes.sol";
import {RobinhoodAddresses} from "../src/RobinhoodAddresses.sol";
import {IUniswapV3Factory} from "../src/interfaces/Uniswap.sol";

/// @notice Run with: forge test --match-contract FurnaceForkTest --fork-url https://rpc.mainnet.chain.robinhood.com -vv
contract FurnaceForkTest is Test {
    FurnaceLaunchFactory factory;
    GraduationMigrator migrator;
    FurnaceLPLocker lpLocker;

    address buyer = address(0xBEEF);
    bool forkReady;

    function setUp() public {
        try vm.createSelectFork("https://rpc.mainnet.chain.robinhood.com") {
            forkReady = true;
        } catch {
            forkReady = false;
        }

        if (!forkReady) return;

        address owner = address(this);
        FurnaceToken furnace = new FurnaceToken(owner);
        BuybackVault vault = new BuybackVault(address(furnace), owner);
        lpLocker = new FurnaceLPLocker(owner);
        migrator = new GraduationMigrator(address(lpLocker));
        factory = new FurnaceLaunchFactory(address(vault), address(migrator), owner, owner);
    }

    function testGraduationAndMigrationOnFork() public {
        if (!forkReady) {
            vm.skip(true);
            return;
        }

        (address tokenAddr, address curveAddr) = factory.launchToken(
            LaunchConfig({
                name: "Fork Meme",
                symbol: "FORK",
                metadataUri: "ipfs://fork-test",
                profile: TokenProfile.Memecoin,
                feeDistribution: FeeDistribution.None,
                bondingCurveFeeBps: 150,
                postGradFeeBps: 50,
                tokenSupply: 1_000_000_000 ether,
                developerBuyWei: 0,
                feeRecipient: address(0),
                feeRecipients: new address[](0),
                feeBps: new uint16[](0),
                antiSnipe: false
            })
        );

        BondingCurve curve = BondingCurve(payable(curveAddr));
        assertEq(curve.graduationEth(), 4 ether);

        vm.deal(buyer, 10 ether);
        vm.prank(buyer);
        curve.buy{value: 4.5 ether}(0);

        assertTrue(curve.graduated());
        assertFalse(curve.migrated());

        vm.prank(buyer);
        address pool = curve.migrateToUniswap();

        assertTrue(curve.migrated());
        assertTrue(pool != address(0));
        assertEq(curve.v3Pool(), pool);

        address expectedPool = IUniswapV3Factory(RobinhoodAddresses.V3_FACTORY).getPool(
            tokenAddr < RobinhoodAddresses.WETH ? tokenAddr : RobinhoodAddresses.WETH,
            tokenAddr < RobinhoodAddresses.WETH ? RobinhoodAddresses.WETH : tokenAddr,
            RobinhoodAddresses.FEE_TIER
        );
        assertEq(pool, expectedPool);
        assertEq(LaunchedToken(tokenAddr).balanceOf(curveAddr), 0);
    }
}
