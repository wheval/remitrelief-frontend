/**
 * Escrow contract function names.
 * Keep in sync with remitrelief-backend:
 *   src/contracts/escrow-contract/src/lib.rs
 */
export const ESCROW_FUNCTIONS = {
  deposit: "deposit",
  verifyMilestone: "verify_milestone",
  release: "release",
  balance: "balance",
};

/** USDC (and other SAC tokens) use 7 decimal places on Stellar. */
export const TOKEN_DECIMALS = 7;

/**
 * Convert a human USD amount to the token's smallest unit (stroops-equivalent).
 * @param {string|number} amountUsd
 * @returns {bigint}
 */
export function usdToTokenUnits(amountUsd) {
  const n = Number(amountUsd);
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error("Amount must be a positive number");
  }
  return BigInt(Math.round(n * 10 ** TOKEN_DECIMALS));
}
