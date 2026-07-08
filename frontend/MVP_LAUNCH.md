# Furnace MVP — Launch Checklist

## 1. Deploy contracts (Robinhood Chain 4663)

```bash
cd furnace
forge test
forge script script/Deploy.s.sol \
  --rpc-url https://rpc.mainnet.chain.robinhood.com \
  --broadcast
```

Save deployed addresses from the broadcast output. The deployer wallet is used as the protocol treasury by default.

## 2. Configure frontend

```bash
cd frontend
cp .env.example .env.local
```

| Variable | Required | Notes |
|----------|----------|-------|
| `NEXT_PUBLIC_FACTORY_ADDRESS` | **Yes** | Enables live launches + token pages |
| `NEXT_PUBLIC_VAULT_ADDRESS` | Recommended | $FURNACE burn counter on home |
| `NEXT_PUBLIC_FURNACE_ADDRESS` | Optional | Protocol token display |
| `NEXT_PUBLIC_MIGRATOR_ADDRESS` | Recommended | Graduation migration |
| `NEXT_PUBLIC_LP_LOCKER_ADDRESS` | Optional | LP lock display in docs |
| `PINATA_JWT` | Recommended | Image + metadata IPFS uploads |
| `NEXT_PUBLIC_SITE_URL` | Production | OG metadata base URL |

## 3. Verify locally

```bash
npm run build
npm run dev
```

- [ ] Home: stats, trending, explore cards, top volume
- [ ] `/launch` — full wizard, preview panel, social links, fee address
- [ ] `/token/demo-furnace` — preview token page (works without factory)
- [ ] Connect wallet on chain 4663
- [ ] Launch a test token (with factory + PINATA or data-URI metadata)
- [ ] Buy/sell on token page
- [ ] Pulse board loads

## 4. Production deploy

- Host on Vercel (or similar) with env vars set
- Point domain DNS
- Test wallet on mainnet RH Chain with small ETH for gas

## 5. Post-launch

- First real token appears on explore feed automatically
- Monitor factory `launchCount` on Blockscout
- Optional: indexer for true 24h volume / trade feed (currently reserve-based est.)

## Preview mode (no factory)

Works out of the box with sample tokens. Users can:

- Browse `/`, `/pulse`, `/launch` wizard UI
- Open `/token/demo-furnace` (and other `demo-*` slugs from explore)
- See terms gate on first visit

## Not in MVP v1

- On-chain fee-split to arbitrary wallet (metadata only)
- Livestream / CTO modules (competitor extras)
- Full trade indexer / candlestick history
- i18n
