// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";

import {BuybackVault} from "../src/BuybackVault.sol";
import {FurnaceLPLocker} from "../src/FurnaceLPLocker.sol";
import {GraduationMigrator} from "../src/GraduationMigrator.sol";
import {FurnaceLaunchFactory} from "../src/FurnaceLaunchFactory.sol";

/// @notice Deploys the Furnace stack for a FAIR-LAUNCH $FURNACE (Path B).
///
/// $FURNACE is launched THROUGH the factory after this deploy, so the vault ships
/// with no token wired; the owner calls vault.setFurnaceToken(...) once afterward.
/// Required env:  PRIVATE_KEY
/// Optional env:  FURNACE_ADDRESS (leave unset for Path B), PROTOCOL_TREASURY, OWNER
///
/// forge script script/Deploy.s.sol:DeployFurnace --rpc-url robinhood --broadcast -vvv
contract DeployFurnace is Script {
    // Protocol treasury + contract owner (per launch config). Override with env if needed.
    address constant DEFAULT_TREASURY = 0x367fC81A2205587DF2ae6F9BA0af28EF75A88b07;

    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address furnaceToken = vm.envOr("FURNACE_ADDRESS", address(0)); // unset for Path B
        address treasury = vm.envOr("PROTOCOL_TREASURY", DEFAULT_TREASURY);
        address owner = vm.envOr("OWNER", treasury);

        require(treasury != address(0), "Deploy: treasury required");

        vm.startBroadcast(pk);

        BuybackVault vault = new BuybackVault(furnaceToken, owner);
        FurnaceLPLocker lpLocker = new FurnaceLPLocker(owner);
        GraduationMigrator migrator = new GraduationMigrator(address(lpLocker));
        FurnaceLaunchFactory factory =
            new FurnaceLaunchFactory(address(vault), address(migrator), treasury, owner);

        vm.stopBroadcast();

        console2.log("BuybackVault           ", address(vault));
        console2.log("FurnaceLPLocker        ", address(lpLocker));
        console2.log("GraduationMigrator     ", address(migrator));
        console2.log("FurnaceLaunchFactory   ", address(factory));
        console2.log("protocolTreasury       ", treasury);
        console2.log("owner                  ", owner);
        console2.log("FURNACE (set later)    ", furnaceToken);
    }
}
