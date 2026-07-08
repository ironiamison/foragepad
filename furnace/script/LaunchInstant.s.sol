// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {InstantPoolLauncher} from "../src/InstantPoolLauncher.sol";
import {RobinhoodAddresses} from "../src/RobinhoodAddresses.sol";

/// @notice Launches one token straight into a Uniswap V3 pool via InstantPoolLauncher.
/// Ticks + sqrtPriceX96 are computed off-chain (Uniswap TickMath) from the desired
/// start/top market caps and passed via env. The salt is mined here so token < WETH.
///
/// Required env:
///   PRIVATE_KEY, LAUNCHER, NAME, SYMBOL, METADATA_URI,
///   TICK_LOWER, TICK_UPPER, SQRT_PRICE_X96
/// Optional env:
///   SUPPLY (0 => 1e9), CREATOR_SHARE_BPS (0 => default 5000), DEV_BUY_WEI (0)
contract LaunchInstant is Script {
    function run() external {
        uint256 pk = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(pk);
        InstantPoolLauncher launcher = InstantPoolLauncher(payable(vm.envAddress("LAUNCHER")));

        string memory name = vm.envString("NAME");
        string memory symbol = vm.envString("SYMBOL");
        string memory metadataUri = vm.envString("METADATA_URI");
        int24 tickLower = int24(vm.envInt("TICK_LOWER"));
        int24 tickUpper = int24(vm.envInt("TICK_UPPER"));
        uint160 sqrtPriceX96 = uint160(vm.envUint("SQRT_PRICE_X96"));
        uint256 supply = vm.envOr("SUPPLY", uint256(0));
        uint16 creatorShareBps = uint16(vm.envOr("CREATOR_SHARE_BPS", uint256(0)));
        uint256 devBuyWei = vm.envOr("DEV_BUY_WEI", uint256(0));

        bytes32 salt = _mineSalt(launcher, name, symbol, deployer);

        vm.startBroadcast(pk);
        (address token, address pool, uint256 tokenId) = launcher.launch{value: devBuyWei}(
            InstantPoolLauncher.InstantConfig({
                name: name,
                symbol: symbol,
                metadataUri: metadataUri,
                tokenSupply: supply,
                salt: salt,
                sqrtPriceX96: sqrtPriceX96,
                tickLower: tickLower,
                tickUpper: tickUpper,
                creatorShareBps: creatorShareBps,
                developerBuyWei: devBuyWei,
                feeRecipient: deployer
            })
        );
        vm.stopBroadcast();

        console2.log("TOKEN  ", token);
        console2.log("POOL   ", pool);
        console2.log("tokenId", tokenId);
    }

    function _mineSalt(InstantPoolLauncher launcher, string memory name, string memory symbol, address creator)
        internal
        view
        returns (bytes32)
    {
        bytes32 initHash = launcher.initCodeHash(name, symbol, creator);
        for (uint256 i = 0; i < 500_000; i++) {
            bytes32 salt = bytes32(i);
            address predicted = address(
                uint160(uint256(keccak256(abi.encodePacked(bytes1(0xff), address(launcher), salt, initHash))))
            );
            if (predicted < RobinhoodAddresses.WETH) return salt;
        }
        revert("no salt found");
    }
}
