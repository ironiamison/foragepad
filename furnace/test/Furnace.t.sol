// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";

import {FurnaceToken} from "../src/FurnaceToken.sol";
import {BuybackVault} from "../src/BuybackVault.sol";
import {FurnaceLPLocker} from "../src/FurnaceLPLocker.sol";
import {GraduationMigrator} from "../src/GraduationMigrator.sol";
import {FurnaceLaunchFactory} from "../src/FurnaceLaunchFactory.sol";
import {BondingCurve} from "../src/BondingCurve.sol";
import {CurveStaking} from "../src/CurveStaking.sol";
import {LaunchedToken} from "../src/LaunchedToken.sol";
import {LaunchConfig, FeeDistribution, TokenProfile} from "../src/FurnaceTypes.sol";

contract FurnaceTest is Test {
    FurnaceToken furnace;
    BuybackVault vault;
    FurnaceLPLocker lpLocker;
    GraduationMigrator migrator;
    FurnaceLaunchFactory factory;

    address owner = address(this);
    address alice = address(0xA11CE);

    function setUp() public {
        furnace = new FurnaceToken(owner);
        vault = new BuybackVault(address(furnace), owner);
        lpLocker = new FurnaceLPLocker(owner);
        migrator = new GraduationMigrator(address(lpLocker));
        factory = new FurnaceLaunchFactory(address(vault), address(migrator), owner, owner);
    }

    function testLaunchTokenFree() public {
        vm.prank(alice);
        (address token, address curve) = factory.launchToken(
            LaunchConfig({
                name: "Test Meme",
                symbol: "MEME",
                metadataUri: "ipfs://test",
                profile: TokenProfile.Memecoin,
                feeDistribution: FeeDistribution.Creator,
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

        assertTrue(token != address(0));
        assertTrue(curve != address(0));
        assertEq(factory.launchCount(), 1);

        FurnaceLaunchFactory.LaunchInfo memory info = factory.getLaunch(0);
        assertEq(LaunchedToken(token).name(), "Test Meme");
        assertEq(LaunchedToken(token).symbol(), "MEME");
        assertEq(info.creator, alice);
    }

    function testBuyOnCurveSendsPlatformFeeToVault() public {
        vm.prank(alice);
        (, address curveAddr) = factory.launchToken(
            LaunchConfig({
                name: "Fee Test",
                symbol: "FEE",
                metadataUri: "",
                profile: TokenProfile.Memecoin,
                feeDistribution: FeeDistribution.Creator,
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
        uint256 vaultBefore = address(vault).balance;

        vm.deal(bob(), 1 ether);
        vm.prank(bob());
        curve.buy{value: 0.1 ether}(0);

        assertGt(address(vault).balance, vaultBefore);
    }

    function testCreatorFeesAccrueAndClaim() public {
        vm.prank(alice);
        (, address curveAddr) = factory.launchToken(
            LaunchConfig({
                name: "Creator",
                symbol: "CR",
                metadataUri: "",
                profile: TokenProfile.Memecoin,
                feeDistribution: FeeDistribution.Creator,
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
        vm.deal(bob(), 1 ether);
        vm.prank(bob());
        curve.buy{value: 0.5 ether}(0);

        assertGt(curve.creatorFeesAccrued(), 0);

        uint256 before = alice.balance;
        vm.prank(alice);
        curve.claimCreatorFees();
        assertGt(alice.balance, before);
        assertEq(curve.creatorFeesAccrued(), 0);
    }

    function testStakingPoolDeployedForStakingMode() public {
        vm.prank(alice);
        (address token, address curveAddr) = factory.launchToken(
            LaunchConfig({
                name: "Stake",
                symbol: "STK",
                metadataUri: "",
                profile: TokenProfile.Memecoin,
                feeDistribution: FeeDistribution.Staking,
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
        assertTrue(curve.stakingPool() != address(0));

        CurveStaking staking = CurveStaking(payable(curve.stakingPool()));
        assertEq(address(staking.stakeToken()), token);

        vm.deal(bob(), 2 ether);
        vm.prank(bob());
        curve.buy{value: 1 ether}(0);

        assertGt(staking.unallocatedFees(), 0);

        vm.startPrank(bob());
        LaunchedToken(token).approve(curve.stakingPool(), 1000 ether);
        staking.stake(1000 ether);
        vm.stopPrank();

        assertEq(staking.unallocatedFees(), 0);
        assertGt(staking.accRewardPerShare(), 0);
    }

    function testGraduationProgress() public {
        vm.prank(alice);
        (, address curveAddr) = factory.launchToken(
            LaunchConfig({
                name: "Grad",
                symbol: "GRD",
                metadataUri: "",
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
        assertEq(curve.graduationProgressBps(), 0);

        vm.deal(bob(), 100 ether);
        vm.prank(bob());
        curve.buy{value: 5 ether}(0);

        assertGt(curve.graduationProgressBps(), 0);
    }

    function testSellOnCurve() public {
        vm.prank(alice);
        (address token, address curveAddr) = factory.launchToken(
            LaunchConfig({
                name: "Sell",
                symbol: "SEL",
                metadataUri: "",
                profile: TokenProfile.Memecoin,
                feeDistribution: FeeDistribution.Creator,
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
        vm.deal(bob(), 1 ether);
        vm.startPrank(bob());
        curve.buy{value: 0.5 ether}(0);
        uint256 bal = LaunchedToken(token).balanceOf(bob());
        LaunchedToken(token).approve(curveAddr, bal);
        curve.sell(bal / 2, 0);
        vm.stopPrank();

        assertGt(LaunchedToken(token).balanceOf(bob()), 0);
    }

    function testDeveloperBuyCreditsCreator() public {
        vm.deal(alice, 1 ether);
        vm.prank(alice);
        (address token,) = factory.launchToken{value: 0.2 ether}(
            LaunchConfig({
                name: "Dev Buy",
                symbol: "DEV",
                metadataUri: "",
                profile: TokenProfile.Memecoin,
                feeDistribution: FeeDistribution.Creator,
                bondingCurveFeeBps: 150,
                postGradFeeBps: 5000,
                tokenSupply: 1_000_000_000 ether,
                developerBuyWei: 0.2 ether,
                feeRecipient: address(0),
                feeRecipients: new address[](0),
                feeBps: new uint16[](0),
                antiSnipe: false
            })
        );

        // Creator receives the dev-bought tokens; none stranded in the factory.
        assertGt(LaunchedToken(token).balanceOf(alice), 0);
        assertEq(LaunchedToken(token).balanceOf(address(factory)), 0);
    }

    function testAntiSnipeCapsOpeningBuys() public {
        vm.prank(alice);
        (, address curveAddr) = factory.launchToken(
            LaunchConfig({
                name: "Guarded",
                symbol: "GUARD",
                metadataUri: "",
                profile: TokenProfile.Memecoin,
                feeDistribution: FeeDistribution.Creator,
                bondingCurveFeeBps: 150,
                postGradFeeBps: 5000,
                tokenSupply: 1_000_000_000 ether,
                developerBuyWei: 0,
                feeRecipient: address(0),
                feeRecipients: new address[](0),
                feeBps: new uint16[](0),
                antiSnipe: true
            })
        );

        BondingCurve curve = BondingCurve(payable(curveAddr));
        assertGt(curve.guardMaxPerWallet(), 0);

        // A whale trying to grab a huge early bag is blocked during the window.
        vm.deal(bob(), 100 ether);
        vm.prank(bob());
        vm.expectRevert(BondingCurve.SnipeGuard.selector);
        curve.buy{value: 50 ether}(0);

        // After the window closes, the same buy succeeds.
        vm.warp(block.timestamp + 91);
        vm.prank(bob());
        curve.buy{value: 50 ether}(0);
        assertGt(LaunchedToken(address(curve.token())).balanceOf(bob()), 0);
    }

    function bob() internal pure returns (address) {
        return address(0xB0B);
    }

    // The test contract doubles as protocolTreasury; allow it to receive fee ETH.
    receive() external payable {}
}
