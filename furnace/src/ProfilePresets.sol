// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ProfilePreset, TokenProfile} from "./FurnaceTypes.sol";

library ProfilePresets {
    function get(TokenProfile profile) internal pure returns (ProfilePreset memory) {
        if (profile == TokenProfile.Memecoin) {
            return ProfilePreset({
                virtualEth: 2 ether,
                graduationEth: 4 ether,
                liquidityBps: 7500
            });
        }
        if (profile == TokenProfile.Growth) {
            return ProfilePreset({
                virtualEth: 5 ether,
                graduationEth: 10 ether,
                liquidityBps: 8000
            });
        }
        if (profile == TokenProfile.Bluechip) {
            return ProfilePreset({
                virtualEth: 10 ether,
                graduationEth: 30 ether,
                liquidityBps: 9000
            });
        }
        // Custom defaults — overridden by factory if needed
        return ProfilePreset({
            virtualEth: 3 ether,
            graduationEth: 6 ether,
            liquidityBps: 7500
        });
    }
}
