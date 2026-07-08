# Foragepad

**A permissionless token launchpad on [Robinhood Chain](https://robinhoodchain.blockscout.com) (chainId `4663`), with the `$FURNACE` buyback-and-burn flywheel.**

Launch a token for free. It trades on a bonding curve, graduates to a real Uniswap V3 pool, and its liquidity is **locked forever** — while the creator keeps earning trading fees for life and every trade buys back and burns `$FURNACE`.

- 🔥 **Free launches** — creators pay gas only, no platform launch fee
- 📈 **Bonding curve** trading pre-graduation (1.50% flat trade fee)
- 🎓 **Graduation** to Uniswap V3 with **permanently locked, fee-earning LP**
- 💰 **Creators earn** 1.00% of every trade + up to 90% of post-graduation pool fees, forever
- 🛡️ **Anti-snipe guard** — optional per-launch, caps opening-window buys
- ♻️ **$FURNACE flywheel** — 0.10% of every trade market-buys and burns `$FURNACE`

---

## Live on-chain (verify it yourself)

The protocol is deployed on Robinhood Chain. Every address below has live bytecode — click to inspect on Blockscout.

| Contract | Address |
|---|---|
| Launch Factory | [`0xF4631B4d6fe00A23e2CfcBC80d11F42817fB2DB1`](https://robinhoodchain.blockscout.com/address/0xF4631B4d6fe00A23e2CfcBC80d11F42817fB2DB1) |
| Buyback Vault | [`0x5F14eBf38B7D39987Cd76A1C77752b1B640041EF`](https://robinhoodchain.blockscout.com/address/0x5F14eBf38B7D39987Cd76A1C77752b1B640041EF) |
| Graduation Migrator | [`0x1C74FdffEF68b4E5ADf755895F63a0465725Ebb7`](https://robinhoodchain.blockscout.com/address/0x1C74FdffEF68b4E5ADf755895F63a0465725Ebb7) |
| LP Locker | [`0xCa07e6a35Ac02346b3d535beDEf13EeDc5420d3b`](https://robinhoodchain.blockscout.com/address/0xCa07e6a35Ac02346b3d535beDEf13EeDc5420d3b) |

---

## Fee model

**Every curve trade — 1.50% total:**

| Slice | Rate | Destination |
|---|---|---|
| Creator pool | 1.00% | Creator (or staking / buyback / add-liquidity mode) |
| Protocol treasury | 0.40% | Foragepad treasury |
| `$FURNACE` burn | 0.10% | Buyback Vault → market-buy & burn |

**After graduation — Uniswap V3 (1% pool fee):**

The locked LP keeps earning the pool's 1% swap fee forever. The creator's share is chosen at launch (default 50%, up to **90%**); the rest funds the protocol. Fee collection is permissionless.

---

## Architecture

```
furnace/                          Solidity contracts (Foundry)
  src/FurnaceLaunchFactory.sol    Free, permissionless token launches
  src/BondingCurve.sol            Virtual-reserve curve, fee split, anti-snipe
  src/GraduationMigrator.sol      Migrates graduated curves to Uniswap V3
  src/FurnaceLPLocker.sol         Locks LP NFT forever, splits collected fees
  src/BuybackVault.sol            $FURNACE market-buy + burn
  src/FeeSplitter.sol             Multi-recipient creator-fee splitting
  src/CurveStaking.sol            Stake token, earn ETH trading fees
  src/LaunchedToken.sol           ERC-20 minted per launch

frontend/                         Next.js app
  src/app/launch/                 4-step launch wizard
  src/app/token/[address]/        Trading + graduation + fee panels
  src/app/pulse/                  Live graduation board
  src/app/burn/                   $FURNACE buyback & burn dashboard
  src/app/bridge/                 In-app cross-chain bridge (Relay)
  src/app/api/                    Launch API, claim, buyback keeper, bridge proxy
  src/app/docs/                   Full documentation
```

---

## Quick start

### Contracts

```bash
cd furnace
forge test
# deploy (set PRIVATE_KEY in your shell env, never commit it)
forge script script/Deploy.s.sol --rpc-url https://rpc.mainnet.chain.robinhood.com --broadcast
```

### Frontend

```bash
cd frontend
cp .env.example .env.local   # fill in contract addresses + keys
npm install
npm run dev
```

Then open <http://localhost:3000>.

All required environment variables are documented in [`frontend/.env.example`](frontend/.env.example). **Every value there is a placeholder — never commit real keys.**

---

## Security notes

- **LP is unruggable** — `FurnaceLPLocker` has no withdraw or `decreaseLiquidity` path; graduated liquidity can never be pulled.
- **Anti-snipe** — optional per launch: for the first 90 seconds, no wallet may buy more than 1% of the curve supply (the creator's developer buy is exempt).
- **Non-custodial trading & launching** — users sign every transaction.
- **Reward claiming is custodial** — social-handle fees accrue in deterministically-derived managed wallets until the owner logs in and sweeps them to their own wallet.
- **Reentrancy guards** protect every value-moving contract.

Contracts are being verified on Blockscout and reviewed. This is community software provided as-is — use at your own risk.

---

## Not Robinhood-affiliated

Foragepad is an independent community project that runs on Robinhood Chain. It is not affiliated with, endorsed by, or operated by Robinhood. Nothing here is investment advice.

## License

[MIT](LICENSE)
