// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

import {FeeDistribution} from "./FurnaceTypes.sol";
import {LaunchedToken} from "./LaunchedToken.sol";
import {CurveStaking} from "./CurveStaking.sol";
import {IWETH, ISwapRouter02} from "./interfaces/External.sol";
import {RobinhoodAddresses} from "./RobinhoodAddresses.sol";

interface IGraduationMigrator {
    function migrate(address curve) external returns (address pool, uint256 tokenId);
}

/// @title BondingCurve — virtual-reserve constant product with fee split + graduation
contract BondingCurve is ReentrancyGuard {
    using SafeERC20 for IERC20;

    address public immutable factory;
    address public immutable furnaceVault;
    address public immutable migrator;
    address public immutable protocolTreasury;
    address public stakingPool;
    IERC20 public immutable token;
    address public immutable creator;
    address public immutable feeRecipient;

    uint256 public immutable virtualEth;
    uint256 public immutable graduationEth;

    uint16 public immutable bondingCurveFeeBps;
    /// @notice Creator's share (bps of 10_000) of the graduated Uniswap pool's swap fees.
    /// The remainder goes to the protocol treasury. Collected permissionlessly by the LP locker.
    uint16 public immutable postGradCreatorShareBps;
    uint16 public immutable platformFeeBps;
    uint16 public immutable platformTreasuryBps;
    uint16 public immutable platformBurnBps;
    FeeDistribution public immutable feeDistribution;

    uint256 public virtualTokens;
    uint256 public realTokenReserve;
    uint256 public realEthReserve;

    bool public graduated;
    bool public migrated;
    address public v3Pool;

    uint256 public creatorFeesAccrued;
    uint256 public buybackFeesAccrued;
    uint256 public liquidityFeesAccrued;
    uint256 public totalLaunchedTokenBurned;

    // Anti-snipe: while active, no single wallet may buy more than guardMaxPerWallet
    // tokens. guardEndTime == 0 means the guard is disabled for this launch.
    uint256 public immutable guardEndTime;
    uint256 public immutable guardMaxPerWallet;
    mapping(address => uint256) public guardBought;

    uint256 private constant GUARD_WINDOW = 90; // seconds after deploy
    uint16 private constant GUARD_MAX_BPS = 100; // 1% of curve supply per wallet

    event Bought(address indexed buyer, uint256 ethIn, uint256 tokensOut, uint256 fee);
    event Sold(address indexed seller, uint256 tokensIn, uint256 ethOut, uint256 fee);
    event Graduated(address indexed pool, uint256 ethReserve, uint256 tokenReserve);
    event Migrated(address indexed pool, uint256 ethOut, uint256 tokensOut);
    event CreatorFeesClaimed(address indexed creator, uint256 amount);
    event LaunchedTokenBurned(uint256 ethIn, uint256 tokensBurned);

    error NotAuthorized();
    error BadConfig();
    error ZeroAmount();
    error BadOutput();
    error Slippage();
    error SnipeGuard();
    error TransferFailed();
    error NothingToClaim();
    error BadState();

    modifier notGraduated() {
        if (graduated) revert BadState();
        _;
    }

    constructor(
        address factory_,
        address furnaceVault_,
        address migrator_,
        address stakingPool_,
        LaunchedToken token_,
        address creator_,
        address feeRecipient_,
        uint256 virtualEth_,
        uint256 virtualTokens_,
        uint256 realTokenReserve_,
        uint256 graduationEth_,
        uint16 bondingCurveFeeBps_,
        uint16 postGradCreatorShareBps_,
        uint16 platformFeeBps_,
        uint16 platformTreasuryBps_,
        uint16 platformBurnBps_,
        address protocolTreasury_,
        FeeDistribution feeDistribution_,
        bool antiSnipe_
    ) {
        if (protocolTreasury_ == address(0)) revert BadConfig();
        if (platformFeeBps_ != platformTreasuryBps_ + platformBurnBps_) revert BadConfig();
        factory = factory_;
        furnaceVault = furnaceVault_;
        migrator = migrator_;
        protocolTreasury = protocolTreasury_;
        stakingPool = stakingPool_;
        token = IERC20(address(token_));
        creator = creator_;
        feeRecipient = feeRecipient_;
        virtualEth = virtualEth_;
        virtualTokens = virtualTokens_;
        realTokenReserve = realTokenReserve_;
        graduationEth = graduationEth_;
        bondingCurveFeeBps = bondingCurveFeeBps_;
        postGradCreatorShareBps = postGradCreatorShareBps_;
        platformFeeBps = platformFeeBps_;
        platformTreasuryBps = platformTreasuryBps_;
        platformBurnBps = platformBurnBps_;
        feeDistribution = feeDistribution_;
        if (antiSnipe_) {
            guardEndTime = block.timestamp + GUARD_WINDOW;
            guardMaxPerWallet = (realTokenReserve_ * GUARD_MAX_BPS) / 10_000;
        }
    }

    function setStakingPool(address pool) external {
        if (msg.sender != factory) revert NotAuthorized();
        if (stakingPool != address(0) || pool == address(0)) revert BadConfig();
        stakingPool = pool;
    }

    function buy(uint256 minTokensOut) external payable nonReentrant notGraduated returns (uint256 tokensOut) {
        if (msg.value == 0) revert ZeroAmount();

        uint256 fee = _takeFees(msg.value);
        uint256 ethIn = msg.value - fee;

        uint256 solRes = virtualEth + realEthReserve;
        uint256 tokRes = realTokenReserve;

        tokensOut = (ethIn * tokRes) / (solRes + ethIn);
        if (tokensOut == 0 || tokensOut > realTokenReserve) revert BadOutput();
        if (tokensOut < minTokensOut) revert Slippage();

        // Anti-snipe: cap per-wallet accumulation during the opening window.
        // The factory (which performs the atomic developer buy) is exempt.
        if (guardEndTime != 0 && block.timestamp < guardEndTime && msg.sender != factory) {
            uint256 bought = guardBought[msg.sender] + tokensOut;
            if (bought > guardMaxPerWallet) revert SnipeGuard();
            guardBought[msg.sender] = bought;
        }

        realEthReserve += ethIn;
        realTokenReserve -= tokensOut;

        token.safeTransfer(msg.sender, tokensOut);

        emit Bought(msg.sender, msg.value, tokensOut, fee);

        if (realEthReserve >= graduationEth) {
            _graduate();
        }
    }

    function sell(uint256 tokenAmount, uint256 minEthOut) external nonReentrant notGraduated returns (uint256 ethOut) {
        if (tokenAmount == 0) revert ZeroAmount();

        uint256 solRes = virtualEth + realEthReserve;
        uint256 tokRes = realTokenReserve;

        ethOut = (tokenAmount * solRes) / (tokRes + tokenAmount);
        if (ethOut == 0 || ethOut > realEthReserve) revert BadOutput();

        token.safeTransferFrom(msg.sender, address(this), tokenAmount);
        realTokenReserve += tokenAmount;
        realEthReserve -= ethOut;

        uint256 fee = _takeFees(ethOut);
        uint256 ethToUser = ethOut - fee;
        if (ethToUser < minEthOut) revert Slippage();

        (bool ok,) = msg.sender.call{value: ethToUser}("");
        if (!ok) revert TransferFailed();

        emit Sold(msg.sender, tokenAmount, ethToUser, fee);
    }

    function _takeFees(uint256 amount) internal returns (uint256 totalFee) {
        totalFee = (amount * bondingCurveFeeBps) / 10_000;
        if (totalFee == 0) return 0;

        uint256 treasuryCut = (amount * platformTreasuryBps) / 10_000;
        uint256 burnCut = (amount * platformBurnBps) / 10_000;
        uint256 platformCut = treasuryCut + burnCut;
        uint256 creatorCut = totalFee > platformCut ? totalFee - platformCut : 0;

        if (treasuryCut > 0) {
            (bool ok,) = protocolTreasury.call{value: treasuryCut}("");
            if (!ok) revert TransferFailed();
        }

        if (burnCut > 0) {
            (bool ok,) = furnaceVault.call{value: burnCut}("");
            if (!ok) revert TransferFailed();
        }

        if (creatorCut > 0) {
            _routeCreatorFee(creatorCut);
        }
    }

    function _routeCreatorFee(uint256 creatorCut) internal {
        if (feeDistribution == FeeDistribution.Creator) {
            creatorFeesAccrued += creatorCut;
        } else if (feeDistribution == FeeDistribution.Staking) {
            if (stakingPool != address(0)) {
                CurveStaking(payable(stakingPool)).depositFees{value: creatorCut}();
            } else {
                creatorFeesAccrued += creatorCut;
            }
        } else if (feeDistribution == FeeDistribution.BuybackBurn) {
            buybackFeesAccrued += creatorCut;
        } else if (feeDistribution == FeeDistribution.AddLiquidity) {
            liquidityFeesAccrued += creatorCut;
        }
    }

    function claimCreatorFees() external nonReentrant {
        uint256 amt = creatorFeesAccrued;
        if (amt == 0) revert NothingToClaim();
        creatorFeesAccrued = 0;
        (bool ok,) = feeRecipient.call{value: amt}("");
        if (!ok) revert TransferFailed();
        emit CreatorFeesClaimed(feeRecipient, amt);
    }

    /// @notice Swap accrued fees into launched token and burn
    function executeLaunchedTokenBuyback(uint256 minOut) external nonReentrant {
        uint256 amt = buybackFeesAccrued;
        if (amt == 0) revert NothingToClaim();
        buybackFeesAccrued = 0;

        address weth = RobinhoodAddresses.WETH;
        IWETH(weth).deposit{value: amt}();
        IERC20(weth).forceApprove(RobinhoodAddresses.SWAP_ROUTER, amt);

        uint256 out = ISwapRouter02(RobinhoodAddresses.SWAP_ROUTER).exactInputSingle(
            ISwapRouter02.ExactInputSingleParams({
                tokenIn: weth,
                tokenOut: address(token),
                fee: RobinhoodAddresses.FEE_TIER,
                recipient: address(this),
                amountIn: amt,
                amountOutMinimum: minOut,
                sqrtPriceLimitX96: 0
            })
        );

        token.safeTransfer(address(0xdead), out);
        totalLaunchedTokenBurned += out;
        emit LaunchedTokenBurned(amt, out);
    }

    function _graduate() internal {
        if (graduated) return;
        graduated = true;
        emit Graduated(v3Pool, realEthReserve, realTokenReserve);
    }

    /// @notice Permissionless migration to Uniswap V3 after graduation
    function migrateToUniswap() external nonReentrant returns (address pool) {
        if (!graduated) revert BadState();
        if (migrated) revert BadState();
        if (migrator == address(0)) revert BadConfig();

        uint256 ethBefore = realEthReserve;
        uint256 tokBefore = realTokenReserve;

        (pool,) = IGraduationMigrator(migrator).migrate(address(this));

        migrated = true;
        v3Pool = pool;
        emit Migrated(pool, ethBefore, tokBefore);
    }

    function withdrawForMigration(address to) external returns (uint256 ethOut, uint256 tokenOut) {
        if (msg.sender != migrator) revert NotAuthorized();
        if (!graduated || migrated) revert BadState();

        ethOut = realEthReserve;
        tokenOut = realTokenReserve;
        realEthReserve = 0;
        realTokenReserve = 0;
        migrated = true;

        if (ethOut > 0) {
            (bool ok,) = to.call{value: ethOut}("");
            if (!ok) revert TransferFailed();
        }
        if (tokenOut > 0) {
            token.safeTransfer(to, tokenOut);
        }
    }

    function setV3Pool(address pool) external {
        if (msg.sender != migrator) revert NotAuthorized();
        if (pool == address(0)) revert BadConfig();
        v3Pool = pool;
    }

    function getQuoteBuy(uint256 ethIn) external view returns (uint256 tokensOut, uint256 fee) {
        if (graduated) return (0, 0);
        fee = (ethIn * bondingCurveFeeBps) / 10_000;
        uint256 net = ethIn - fee;
        uint256 solRes = virtualEth + realEthReserve;
        tokensOut = (net * realTokenReserve) / (solRes + net);
    }

    function getQuoteSell(uint256 tokenIn) external view returns (uint256 ethOut, uint256 fee) {
        if (graduated) return (0, 0);
        uint256 solRes = virtualEth + realEthReserve;
        ethOut = (tokenIn * solRes) / (realTokenReserve + tokenIn);
        fee = (ethOut * bondingCurveFeeBps) / 10_000;
        ethOut -= fee;
    }

    function graduationProgressBps() external view returns (uint256) {
        if (graduationEth == 0) return 0;
        return realEthReserve >= graduationEth ? 10_000 : (realEthReserve * 10_000) / graduationEth;
    }

    function getMarketCapEth() external view returns (uint256) {
        if (realTokenReserve == 0) return 0;
        uint256 price = ((virtualEth + realEthReserve) * 1e18) / realTokenReserve;
        return (token.totalSupply() * price) / 1e18;
    }

    function curveState()
        external
        view
        returns (
            uint256 ethRes,
            uint256 tokenRes,
            uint256 gradTarget,
            bool isGraduated,
            address tokenAddr,
            address creatorAddr
        )
    {
        return (realEthReserve, realTokenReserve, graduationEth, graduated, address(token), creator);
    }

    receive() external payable {}
}
