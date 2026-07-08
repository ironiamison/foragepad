// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title CurveStaking — stake launched tokens, earn ETH trading fees
contract CurveStaking is ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable stakeToken;
    address public immutable curve;
    address public immutable creator;

    uint256 public totalStaked;
    uint256 public accRewardPerShare;
    uint256 public unallocatedFees;
    uint256 public constant PRECISION = 1e18;

    mapping(address => uint256) public stakedBalance;
    mapping(address => uint256) public rewardDebt;

    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardPaid(address indexed user, uint256 reward);
    event FeesDeposited(uint256 amount);

    constructor(address stakeToken_, address curve_, address creator_) {
        stakeToken = IERC20(stakeToken_);
        curve = curve_;
        creator = creator_;
    }

    function depositFees() external payable nonReentrant {
        require(msg.sender == curve, "CurveStaking: not curve");
        require(msg.value > 0, "CurveStaking: zero");
        if (totalStaked == 0) {
            unallocatedFees += msg.value;
        } else {
            _distributeFees(msg.value);
        }
        emit FeesDeposited(msg.value);
    }

    function stake(uint256 amount) external nonReentrant {
        require(amount > 0, "CurveStaking: zero");
        _harvest(msg.sender);
        stakeToken.safeTransferFrom(msg.sender, address(this), amount);
        stakedBalance[msg.sender] += amount;
        totalStaked += amount;
        if (unallocatedFees > 0) {
            _distributeFees(unallocatedFees);
            unallocatedFees = 0;
        }
        rewardDebt[msg.sender] = (stakedBalance[msg.sender] * accRewardPerShare) / PRECISION;
        emit Staked(msg.sender, amount);
    }

    function withdraw(uint256 amount) external nonReentrant {
        require(amount > 0, "CurveStaking: zero");
        _harvest(msg.sender);
        stakedBalance[msg.sender] -= amount;
        totalStaked -= amount;
        rewardDebt[msg.sender] = (stakedBalance[msg.sender] * accRewardPerShare) / PRECISION;
        stakeToken.safeTransfer(msg.sender, amount);
        emit Withdrawn(msg.sender, amount);
    }

    function claim() external nonReentrant {
        _harvest(msg.sender);
    }

    function claimUnallocatedFees() external nonReentrant {
        require(msg.sender == creator, "CurveStaking: not creator");
        uint256 amt = unallocatedFees;
        require(amt > 0, "CurveStaking: none");
        unallocatedFees = 0;
        (bool ok,) = creator.call{value: amt}("");
        require(ok, "CurveStaking: pay failed");
    }

    function pendingReward(address user) external view returns (uint256) {
        uint256 accumulated = (stakedBalance[user] * accRewardPerShare) / PRECISION;
        if (accumulated <= rewardDebt[user]) return 0;
        return accumulated - rewardDebt[user];
    }

    function _distributeFees(uint256 amount) internal {
        accRewardPerShare += (amount * PRECISION) / totalStaked;
    }

    function _harvest(address user) internal {
        uint256 accumulated = (stakedBalance[user] * accRewardPerShare) / PRECISION;
        if (accumulated <= rewardDebt[user]) {
            rewardDebt[user] = accumulated;
            return;
        }
        uint256 pending = accumulated - rewardDebt[user];
        rewardDebt[user] = accumulated;
        if (pending > 0) {
            (bool ok,) = user.call{value: pending}("");
            require(ok, "CurveStaking: pay failed");
            emit RewardPaid(user, pending);
        }
    }

    receive() external payable {}
}
