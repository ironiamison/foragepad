// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

import {IUniswapV3Factory, IUniswapV3Pool, INonfungiblePositionManager} from "./interfaces/Uniswap.sol";

import {IWETH} from "./interfaces/External.sol";
import {RobinhoodAddresses} from "./RobinhoodAddresses.sol";
import {BondingCurve} from "./BondingCurve.sol";

/// @title GraduationMigrator — migrates graduated curve reserves to Uniswap V3
contract GraduationMigrator is ReentrancyGuard {
    using SafeERC20 for IERC20;

    address public immutable lpLocker;
    int24 private constant MIN_TICK = -887272;
    int24 private constant MAX_TICK = 887272;

    event Migrated(address indexed curve, address indexed pool, uint256 tokenId, uint256 ethUsed, uint256 tokensUsed);

    constructor(address lpLocker_) {
        lpLocker = lpLocker_;
    }

    function migrate(address curve) external nonReentrant returns (address pool, uint256 tokenId) {
        BondingCurve bc = BondingCurve(payable(curve));
        require(bc.graduated(), "GraduationMigrator: not graduated");
        require(!bc.migrated(), "GraduationMigrator: already migrated");

        (uint256 ethAmt, uint256 tokenAmt,,, address tokenAddr,) = bc.curveState();
        require(ethAmt > 0 && tokenAmt > 0, "GraduationMigrator: empty");

        bc.withdrawForMigration(address(this));

        IERC20 token = IERC20(tokenAddr);
        address weth = RobinhoodAddresses.WETH;

        (address token0, address token1) = tokenAddr < weth ? (tokenAddr, weth) : (weth, tokenAddr);

        pool = IUniswapV3Factory(RobinhoodAddresses.V3_FACTORY).getPool(token0, token1, RobinhoodAddresses.FEE_TIER);
        if (pool == address(0)) {
            pool = IUniswapV3Factory(RobinhoodAddresses.V3_FACTORY).createPool(token0, token1, RobinhoodAddresses.FEE_TIER);
            uint160 sqrtPrice = _encodePriceSqrt(tokenAmt, ethAmt, tokenAddr < weth);
            IUniswapV3Pool(pool).initialize(sqrtPrice);
        }

        IWETH(weth).deposit{value: ethAmt}();

        uint256 amount0Desired = token0 == tokenAddr ? tokenAmt : ethAmt;
        uint256 amount1Desired = token1 == tokenAddr ? tokenAmt : ethAmt;

        token.forceApprove(RobinhoodAddresses.POSITION_MANAGER, tokenAmt);
        IERC20(weth).forceApprove(RobinhoodAddresses.POSITION_MANAGER, ethAmt);

        INonfungiblePositionManager npm = INonfungiblePositionManager(RobinhoodAddresses.POSITION_MANAGER);

        (tokenId,,,) = npm.mint(
            INonfungiblePositionManager.MintParams({
                token0: token0,
                token1: token1,
                fee: RobinhoodAddresses.FEE_TIER,
                tickLower: _alignTick(MIN_TICK),
                tickUpper: _alignTick(MAX_TICK),
                amount0Desired: amount0Desired,
                amount1Desired: amount1Desired,
                amount0Min: 0,
                amount1Min: 0,
                recipient: address(this),
                deadline: block.timestamp
            })
        );

        npm.safeTransferFrom(address(this), lpLocker, tokenId, abi.encode(tokenAddr, curve));

        bc.setV3Pool(pool);

        emit Migrated(curve, pool, tokenId, ethAmt, tokenAmt);
    }

    function _encodePriceSqrt(uint256 tokenAmt, uint256 ethAmt, bool tokenIs0) internal pure returns (uint160) {
        uint256 ratio = tokenIs0 ? (ethAmt * 1e18) / tokenAmt : (tokenAmt * 1e18) / ethAmt;
        if (ratio == 0) ratio = 1;
        uint256 sqrtRatio = _sqrt(ratio * (1 << 64));
        if (sqrtRatio > type(uint160).max) return type(uint160).max;
        return uint160(sqrtRatio);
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

    function _alignTick(int24 tick) internal pure returns (int24) {
        int24 spacing = RobinhoodAddresses.TICK_SPACING;
        return (tick / spacing) * spacing;
    }

    receive() external payable {}
}
