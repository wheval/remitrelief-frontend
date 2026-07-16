![RemitRelief logo](assets/remitrelief-logo.svg)

# RemitRelief — Frontend

Donor-facing web app for **RemitRelief**: disaster-relief microdonations on Stellar.

Donors browse verified relief campaigns, connect a Stellar wallet, and deposit USDC into a per-campaign Soroban escrow. Funds release to the recipient only when an authorized relief partner verifies a milestone. A public transparency ledger shows recent donations.

## Stack

- React 18 + Vite
- `react-router-dom` for campaign list, detail, and ledger routes
- `@stellar/stellar-sdk` for Soroban contract invocation (`deposit` / `balance`)
- `@creit.tech/stellar-wallets-kit` for wallet connect (Freighter, Albedo, and others)
- Backend API: [remitrelief-backend](https://github.com/remitrelief/remitrelief-backend)

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

### Environment

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_API_URL` | `http://localhost:4000` | Express API base URL |
| `VITE_STELLAR_NETWORK` | `TESTNET` | `TESTNET` or `PUBLIC` |
| `VITE_HORIZON_URL` | testnet Horizon | Classic Horizon (optional legacy) |
| `VITE_SOROBAN_RPC_URL` | testnet RPC | Soroban RPC for simulate/submit |

## Project structure

```
src/
  components/   Campaign cards, donate modal, milestones, wallet button
  lib/          API client, contract spec, Soroban helpers, wallet kit
  pages/        Campaign list, campaign detail, transparency ledger
  App.jsx       Router shell
```

## Donation flow

1. Browse campaigns (`/`) and open a campaign detail page.
2. Click **Donate** — enter a USD amount.
3. Connect a wallet; the app builds a Soroban `deposit` invocation against `escrow_contract_id` (not a classic path payment — classic ops cannot target `C…` contract addresses).
4. Amount is converted with 7 decimal places: `units = round(usd * 10_000_000)`.
5. Sign and submit via Soroban RPC; track the result on Stellar Expert (testnet).

## Scripts

```bash
npm run dev      # local dev server
npm run build    # production build
npm run lint     # ESLint
npm test         # Vitest unit tests
```

## Status

Early-stage product UI. **Stellar testnet only. Not audited. Do not use with real funds.**

## License

MIT — see [LICENSE](./LICENSE).
