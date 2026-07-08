// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

library RobinhoodAddresses {
    uint256 internal constant CHAIN_ID = 4663;

    address internal constant WETH = 0x0Bd7D308f8E1639FAb988df18A8011f41EAcAD73;
    address internal constant V3_FACTORY = 0x1f7d7550B1b028f7571E69A784071F0205FD2EfA;
    address internal constant POSITION_MANAGER = 0x73991a25C818Bf1f1128dEAaB1492D45638DE0D3;
    address internal constant SWAP_ROUTER = 0xCaf681a66D020601342297493863E78C959E5cb2;

    uint24 internal constant FEE_TIER = 10_000;
    int24 internal constant TICK_SPACING = 200;
}
