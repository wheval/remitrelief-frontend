![RemitRelief logo](assets/remitrelief-logo.svg)

# RemitRelief — Frontend

Instant disaster-relief microdonations, powered by Stellar.

Donors send small amounts directly to verified individuals in disaster zones.
Funds move over the Stellar network (sub-second finality, sub-cent fees) and
are held in a Soroban escrow contract until relief milestones are verified.

## Stack
- React + Vite
- `@stellar/stellar-sdk` for building/submitting transactions and Path Payments
- `@creit.tech/stellar-wallets-kit` for wallet connect (Freighter, Albedo, etc.)
- Talks to the [remitrelief-backend](../remitrelief-backend) API for campaign
  data and escrow status

## Getting started
```bash
npm install
npm run dev
```

Set the backend URL and Stellar network in `.env`:
```
VITE_API_URL=http://localhost:4000
VITE_STELLAR_NETWORK=TESTNET
VITE_HORIZON_URL=https://horizon-testnet.stellar.org
```

## Project structure
```
src/
  components/   Donation flow UI (campaign card, donate modal, wallet connect)
  lib/          Stellar SDK helpers (build tx, sign, submit, path payments)
  pages/        Campaign list, campaign detail, donor dashboard
```

## Core flow
1. Donor browses verified relief campaigns (`pages/CampaignList`)
2. Donor connects a Stellar wallet and sends USDC via Path Payment
3. Funds lock in the Soroban escrow contract (see backend `contracts/`)
4. UI polls the backend for on-chain milestone verification and payout status
