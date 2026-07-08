// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

import {IWETH, ISwapRouter02} from "./interfaces/External.sol";
import {RobinhoodAddresses} from "./RobinhoodAddresses.sol";

/// @title BuybackVault — accumulates ETH/WETH and market-buys + burns $FURNACE
contract BuybackVault is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // Not immutable: when $FURNACE is fair-launched through the factory, its
    // address doesn't exist until after the vault is deployed. The owner wires it
    // in exactly once (and it can never be changed again).
    address public furnaceToken;
    address public immutable weth;
    address public immutable swapRouter;

    uint256 public totalBurned;
    uint256 public maxChunk = 0.1 ether;

    event BuybackExecuted(address indexed caller, uint256 ethIn, uint256 furnaceBurned);
    event EthReceived(uint256 amount);
    event FurnaceTokenSet(address indexed token);

    constructor(address furnaceToken_, address owner_) Ownable(owner_) {
        furnaceToken = furnaceToken_;
        weth = RobinhoodAddresses.WETH;
        swapRouter = RobinhoodAddresses.SWAP_ROUTER;
    }

    /// @notice One-time wiring of the $FURNACE token (used for fair-launch deploys
    /// where the token is created after the vault). Can only ever be set once.
    function setFurnaceToken(address token) external onlyOwner {
        require(furnaceToken == address(0), "BuybackVault: token already set");
        require(token != address(0), "BuybackVault: zero token");
        furnaceToken = token;
        emit FurnaceTokenSet(token);
    }

    receive() external payable {
        emit EthReceived(msg.value);
    }

    function setMaxChunk(uint256 maxChunk_) external onlyOwner {
        maxChunk = maxChunk_;
    }

    function deposit() external payable {
        emit EthReceived(msg.value);
    }

    function executeBuyback(uint256 amountIn, uint256 minOut) external nonReentrant {
        _buyback(amountIn, minOut);
    }

    function executeBuybackAll(uint256 minOut) external nonReentrant {
        uint256 bal = address(this).balance;
        require(bal > 0, "BuybackVault: empty");
        _buyback(bal, minOut);
    }

    function _buyback(uint256 amountIn, uint256 minOut) internal {
        require(furnaceToken != address(0), "BuybackVault: token unset");
        require(amountIn > 0, "BuybackVault: zero amount");
        require(address(this).balance >= amountIn, "BuybackVault: insufficient ETH");

        uint256 chunk = amountIn > maxChunk ? maxChunk : amountIn;

        IWETH(weth).deposit{value: chunk}();
        IERC20(weth).forceApprove(swapRouter, chunk);

        uint256 out = ISwapRouter02(swapRouter).exactInputSingle(
            ISwapRouter02.ExactInputSingleParams({
                tokenIn: weth,
                tokenOut: furnaceToken,
                fee: RobinhoodAddresses.FEE_TIER,
                recipient: address(this),
                amountIn: chunk,
                amountOutMinimum: minOut,
                sqrtPriceLimitX96: 0
            })
        );

        IERC20(furnaceToken).safeTransfer(address(0xdead), out);
        totalBurned += out;

        emit BuybackExecuted(msg.sender, chunk, out);
    }
}
