// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

import {LaunchConfig, FeeDistribution, TokenProfile, ProfilePreset} from "./FurnaceTypes.sol";
import {ProfilePresets} from "./ProfilePresets.sol";
import {LaunchedToken} from "./LaunchedToken.sol";
import {BondingCurve} from "./BondingCurve.sol";
import {CurveStaking} from "./CurveStaking.sol";
import {FeeSplitter} from "./FeeSplitter.sol";

/// @title FurnaceLaunchFactory — free launches (gas only), Printr-style profiles
contract FurnaceLaunchFactory is Ownable {
    address public immutable furnaceVault;
    address public immutable graduationMigrator;
    address public immutable protocolTreasury;
    uint16 public constant PLATFORM_FEE_BPS = 50;
    uint16 public constant PLATFORM_TREASURY_BPS = 40;
    uint16 public constant PLATFORM_BURN_BPS = 10;
    /// @notice Max creator share of post-graduation Uniswap pool fees (protocol keeps >= 10%).
    uint16 public constant MAX_POST_GRAD_CREATOR_SHARE_BPS = 9_000;
    uint16 public constant DEFAULT_POST_GRAD_CREATOR_SHARE_BPS = 5_000;

    error BadTreasury();
    error BadName();
    error BadSymbol();
    error CurveFeeTooHigh();
    error GradFeeTooHigh();
    error PlatformFeeExceedsCurve();
    error SplitRequiresCreator();
    error SplitMismatch();
    error DevBuyUnderpaid();
    error DevBuyTransferFailed();
    error RefundFailed();

    struct LaunchInfo {
        address token;
        address curve;
        address creator;
        string metadataUri;
        TokenProfile profile;
        FeeDistribution feeDistribution;
        uint256 createdAt;
    }

    LaunchInfo[] public launches;
    mapping(address => uint256) public tokenToLaunchId;

    event Launched(
        uint256 indexed launchId,
        address indexed token,
        address indexed curve,
        address creator,
        TokenProfile profile
    );

    constructor(
        address furnaceVault_,
        address graduationMigrator_,
        address protocolTreasury_,
        address owner_
    ) Ownable(owner_) {
        if (protocolTreasury_ == address(0)) revert BadTreasury();
        furnaceVault = furnaceVault_;
        graduationMigrator = graduationMigrator_;
        protocolTreasury = protocolTreasury_;
    }

    /// @notice Launch a token for free — caller only pays gas (+ optional developer buy ETH)
    function launchToken(LaunchConfig calldata cfg) external payable returns (address tokenAddr, address curveAddr) {
        if (bytes(cfg.name).length == 0 || bytes(cfg.name).length > 30) revert BadName();
        if (bytes(cfg.symbol).length == 0 || bytes(cfg.symbol).length > 10) revert BadSymbol();
        if (cfg.bondingCurveFeeBps != 150) revert CurveFeeTooHigh();
        if (cfg.postGradFeeBps > MAX_POST_GRAD_CREATOR_SHARE_BPS) revert GradFeeTooHigh();
        if (PLATFORM_FEE_BPS > cfg.bondingCurveFeeBps) revert PlatformFeeExceedsCurve();

        uint256 supply = cfg.tokenSupply == 0 ? 1_000_000_000 ether : cfg.tokenSupply;
        ProfilePreset memory preset = ProfilePresets.get(cfg.profile);
        uint256 curveTokens = (supply * preset.liquidityBps) / 10_000;
        uint16 curveFee = cfg.bondingCurveFeeBps;
        uint16 gradShare = cfg.postGradFeeBps == 0 ? DEFAULT_POST_GRAD_CREATOR_SHARE_BPS : cfg.postGradFeeBps;

        LaunchedToken token = new LaunchedToken(cfg.name, cfg.symbol, msg.sender, address(this));

        address feeRecipient = cfg.feeRecipient == address(0) ? msg.sender : cfg.feeRecipient;
        if (cfg.feeRecipients.length > 0) {
            if (cfg.feeDistribution != FeeDistribution.Creator) revert SplitRequiresCreator();
            if (cfg.feeRecipients.length != cfg.feeBps.length) revert SplitMismatch();
            FeeSplitter splitter = new FeeSplitter(cfg.feeRecipients, cfg.feeBps, feeRecipient);
            feeRecipient = address(splitter);
        }

        BondingCurve curve = new BondingCurve(
            address(this),
            furnaceVault,
            graduationMigrator,
            address(0),
            token,
            msg.sender,
            feeRecipient,
            preset.virtualEth,
            curveTokens,
            curveTokens,
            preset.graduationEth,
            curveFee,
            gradShare,
            PLATFORM_FEE_BPS,
            PLATFORM_TREASURY_BPS,
            PLATFORM_BURN_BPS,
            protocolTreasury,
            cfg.feeDistribution,
            cfg.antiSnipe
        );

        token.setCurve(address(curve));
        token.mintToCurve(curveTokens);

        if (cfg.feeDistribution == FeeDistribution.Staking) {
            CurveStaking staking = new CurveStaking(address(token), address(curve), msg.sender);
            curve.setStakingPool(address(staking));
        }

        tokenAddr = address(token);
        curveAddr = address(curve);

        if (cfg.developerBuyWei > 0) {
            if (msg.value < cfg.developerBuyWei) revert DevBuyUnderpaid();
            curve.buy{value: cfg.developerBuyWei}(0);
            // curve.buy sends tokens to msg.sender (this factory) — forward them to the creator.
            uint256 bought = token.balanceOf(address(this));
            if (bought > 0 && !token.transfer(msg.sender, bought)) revert DevBuyTransferFailed();
        }

        uint256 launchId = launches.length;
        launches.push(
            LaunchInfo({
                token: tokenAddr,
                curve: curveAddr,
                creator: msg.sender,
                metadataUri: cfg.metadataUri,
                profile: cfg.profile,
                feeDistribution: cfg.feeDistribution,
                createdAt: block.timestamp
            })
        );
        tokenToLaunchId[tokenAddr] = launchId;

        emit Launched(launchId, tokenAddr, curveAddr, msg.sender, cfg.profile);

        if (msg.value > cfg.developerBuyWei) {
            (bool ok,) = msg.sender.call{value: msg.value - cfg.developerBuyWei}("");
            if (!ok) revert RefundFailed();
        }
    }

    function launchCount() external view returns (uint256) {
        return launches.length;
    }

    function getLaunch(uint256 id) external view returns (LaunchInfo memory) {
        return launches[id];
    }
}
