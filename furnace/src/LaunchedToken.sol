// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract LaunchedToken is ERC20 {
    address public immutable creator;
    address public curve;
    address public immutable factory;

    constructor(string memory name_, string memory symbol_, address creator_, address factory_) ERC20(name_, symbol_) {
        creator = creator_;
        factory = factory_;
    }

    function setCurve(address curve_) external {
        require(msg.sender == factory, "LaunchedToken: not factory");
        require(curve == address(0), "LaunchedToken: curve set");
        curve = curve_;
    }

    function mintToCurve(uint256 amount) external {
        require(msg.sender == factory, "LaunchedToken: not factory");
        require(curve != address(0), "LaunchedToken: no curve");
        _mint(curve, amount);
    }
}
