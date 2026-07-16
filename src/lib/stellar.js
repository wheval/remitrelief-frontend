import {
  Contract,
  TransactionBuilder,
  Networks,
  BASE_FEE,
  Address,
  nativeToScVal,
  scValToNative,
  rpc,
} from "@stellar/stellar-sdk";
import { ESCROW_FUNCTIONS } from "./contractSpec";

const NETWORK =
  (import.meta.env.VITE_STELLAR_NETWORK || "TESTNET").toUpperCase() ===
  "PUBLIC"
    ? Networks.PUBLIC
    : Networks.TESTNET;

const RPC_URL =
  import.meta.env.VITE_SOROBAN_RPC_URL || "https://soroban-testnet.stellar.org";

export const server = new rpc.Server(RPC_URL, { allowHttp: false });

function networkPassphrase() {
  return NETWORK;
}

/**
 * Build an unsigned donation transaction that invokes escrow.deposit().
 * amountStroops is the token amount in smallest units (7 decimals for USDC).
 */
export async function buildDonationTx({
  donorPublicKey,
  escrowContractId,
  amountStroops,
}) {
  if (!escrowContractId) {
    throw new Error("escrowContractId is required");
  }
  const amount =
    typeof amountStroops === "bigint"
      ? amountStroops
      : BigInt(amountStroops);

  const account = await server.getAccount(donorPublicKey);
  const contract = new Contract(escrowContractId);

  const donorScVal = Address.fromString(donorPublicKey).toScVal();
  const amountScVal = nativeToScVal(amount, { type: "i128" });

  let tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: networkPassphrase(),
  })
    .addOperation(
      contract.call(ESCROW_FUNCTIONS.deposit, donorScVal, amountScVal)
    )
    .setTimeout(120)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(
      `Simulation failed: ${sim.error || JSON.stringify(sim)}`
    );
  }

  const assembled = rpc.assembleTransaction(tx, sim);
  // assembleTransaction returns a TransactionBuilder in recent SDKs
  tx = typeof assembled.build === "function" ? assembled.build() : assembled;
  return tx;
}

/**
 * Submit a signed transaction XDR and poll until confirmed.
 */
export async function submitSignedTx(signedXDR) {
  const tx = TransactionBuilder.fromXDR(signedXDR, networkPassphrase());
  const send = await server.sendTransaction(tx);

  if (send.status === "ERROR") {
    throw new Error(
      `Send failed: ${send.errorResult?.toXDR?.("base64") || send.status}`
    );
  }

  const hash = send.hash;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const result = await server.getTransaction(hash);
    if (result.status === "SUCCESS") {
      return { hash, result };
    }
    if (result.status === "FAILED") {
      throw new Error(`Transaction failed: ${hash}`);
    }
  }
  throw new Error(`Transaction not confirmed in time: ${hash}`);
}

/**
 * Read escrow balance via simulate-only contract call.
 */
export async function getEscrowBalance(escrowContractId, viewerPublicKey) {
  const account = await server.getAccount(viewerPublicKey);
  const contract = new Contract(escrowContractId);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: networkPassphrase(),
  })
    .addOperation(contract.call(ESCROW_FUNCTIONS.balance))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(`Balance simulation failed: ${sim.error}`);
  }

  const retval = sim.result?.retval;
  if (!retval) return 0n;
  return scValToNative(retval);
}
