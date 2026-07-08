// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";

import {FurnaceLaunchFactory} from "../src/FurnaceLaunchFactory.sol";

/// @notice Redeploys ONLY the FurnaceLaunchFactory (with anti-snipe) and points
/// it at the already-deployed vault, migrator and (indirectly) LP locker.
///
/// Vault/migrator/locker are unchanged since the last deploy, so we reuse them —
/// only the factory address changes. After running, update
/// NEXT_PUBLIC_FACTORY_ADDRESS and redeploy the site.
///
/// Required env:  PRIVATE_KEY
/// Optional env:  VAULT_ADDRESS, MIGRATOR_ADDRESS, PROTOCOL_TREASURY, OWNER
///
/// forge script script/DeployFactory.s.sol:DeployFactory --rpc-url robinhood --broadcast -vvv
contract DeployFactory is Script {
    // Live addresses (Robinhood Chain 4663) — override with env if they ever change.
    address constant DEFAULT_VAULT = 0x5F14eBf38B7D39987Cd76A1C77752b1B640041EF;
    address constant DEFAULT_MIGRATOR = 0x1C74FdffEF68b4E5ADf755895F63a0465725Ebb7;
    address constant DEFAULT_TREASURY = 0x367fC81A2205587DF2ae6F9BA0af28EF75A88b07;

    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address vault = vm.envOr("VAULT_ADDRESS", DEFAULT_VAULT);
        address migrator = vm.envOr("MIGRATOR_ADDRESS", DEFAULT_MIGRATOR);
        address treasury = vm.envOr("PROTOCOL_TREASURY", DEFAULT_TREASURY);
        address owner = vm.envOr("OWNER", treasury);

        require(vault != address(0) && migrator != address(0), "DeployFactory: vault/migrator required");

        vm.startBroadcast(pk);
        FurnaceLaunchFactory factory = new FurnaceLaunchFactory(vault, migrator, treasury, owner);
        vm.stopBroadcast();

        console2.log("NEW FurnaceLaunchFactory", address(factory));
        console2.log("reusing vault          ", vault);
        console2.log("reusing migrator       ", migrator);
        console2.log("protocolTreasury       ", treasury);
        console2.log("owner                  ", owner);
    }
}
