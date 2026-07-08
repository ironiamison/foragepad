// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title FeeSplitter — splits ETH fees across recipients + fallback
contract FeeSplitter is ReentrancyGuard {
    address public immutable fallbackRecipient;
    address[] public recipients;
    uint16[] public bps;
    mapping(address => uint256) public balances;

    event FeeDeposited(uint256 amount);
    event FeeClaimed(address indexed recipient, uint256 amount);

    constructor(address[] memory recipients_, uint16[] memory bps_, address fallbackRecipient_) {
        require(fallbackRecipient_ != address(0), "FeeSplitter: zero fallback");
        require(recipients_.length == bps_.length, "FeeSplitter: bad config");
        uint256 total;
        for (uint256 i = 0; i < bps_.length; i++) {
            require(recipients_[i] != address(0), "FeeSplitter: zero recipient");
            total += bps_[i];
        }
        require(total <= 10_000, "FeeSplitter: bps total");
        recipients = recipients_;
        bps = bps_;
        fallbackRecipient = fallbackRecipient_;
    }

    receive() external payable {
        _allocate(msg.value);
    }

    function _allocate(uint256 amount) internal {
        if (amount == 0) return;
        uint256 total;
        for (uint256 i = 0; i < recipients.length; i++) {
            uint256 share = (amount * bps[i]) / 10_000;
            if (share > 0) {
                balances[recipients[i]] += share;
                total += share;
            }
        }
        uint256 remainder = amount - total;
        if (remainder > 0) {
            balances[fallbackRecipient] += remainder;
        }
        emit FeeDeposited(amount);
    }

    function claim() external nonReentrant {
        uint256 amt = balances[msg.sender];
        require(amt > 0, "FeeSplitter: nothing");
        balances[msg.sender] = 0;
        (bool ok,) = msg.sender.call{value: amt}("");
        require(ok, "FeeSplitter: transfer failed");
        emit FeeClaimed(msg.sender, amt);
    }

    function recipientsCount() external view returns (uint256) {
        return recipients.length;
    }
}
