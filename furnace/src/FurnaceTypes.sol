// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

enum FeeDistribution {
    Staking,
    Creator,
    BuybackBurn,
    AddLiquidity,
    None
}

enum TokenProfile {
    Memecoin,
    Growth,
    Bluechip,
    Custom
}

struct ProfilePreset {
    uint256 virtualEth; // wei — sets initial curve depth
    uint256 graduationEth; // wei — real ETH in curve before graduation
    uint256 liquidityBps; // bps of supply seeded into curve
}

struct LaunchConfig {
    string name;
    string symbol;
    string metadataUri;
    TokenProfile profile;
    FeeDistribution feeDistribution;
    uint16 bondingCurveFeeBps; // fixed 150 (1.50%)
    uint16 postGradFeeBps; // creator's share of post-grad Uniswap pool fees, bps (max 9000); 0 => default 5000
    uint256 tokenSupply;
    uint256 developerBuyWei;
    address feeRecipient;
    address[] feeRecipients;
    uint16[] feeBps;
    bool antiSnipe; // caps per-wallet buys in the opening window to block snipers
}
