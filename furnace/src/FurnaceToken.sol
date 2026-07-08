// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract FurnaceToken is ERC20 {
    uint256 public constant MAX_SUPPLY = 1_000_000_000 ether;

    constructor(address recipient) ERC20("Furnace", "FURNACE") {
        _mint(recipient, MAX_SUPPLY);
    }
}
