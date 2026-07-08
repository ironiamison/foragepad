// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {InstantPoolLauncher} from "../src/InstantPoolLauncher.sol";

contract DeployInstantLauncher is Script {
    address constant DEFAULT_TREASURY = 0x367fC81A2205587DF2ae6F9BA0af28EF75A88b07;

    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address treasury = vm.envOr("PROTOCOL_TREASURY", DEFAULT_TREASURY);

        vm.startBroadcast(pk);
        InstantPoolLauncher launcher = new InstantPoolLauncher(treasury);
        vm.stopBroadcast();

        console2.log("InstantPoolLauncher", address(launcher));
        console2.log("protocolTreasury   ", treasury);
    }
}
