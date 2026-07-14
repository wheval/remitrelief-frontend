import {
  Horizon,
  TransactionBuilder,
  Networks,
  Operation,
  Asset,
} from "@stellar/stellar-sdk";

const HORIZON_URL = import.meta.env.VITE_HORIZON_URL || "https://horizon-testnet.stellar.org";
const NETWORK_PASSPHRASE = Networks.TESTNET;

export const server = new Horizon.Server(HORIZON_URL);

/**
 * Build a donation transaction: donor sends `sourceAsset` and the recipient
 * (the escrow contract account) receives it converted via Path Payment,
 * so a donor can give in USD-equivalent while relief funds settle in USDC.
 */
export async function buildDonationTx({
  donorPublicKey,
  escrowContractAddress,
  amount,
  sourceAsset = Asset.native(),
  destAsset,
}) {
  const account = await server.loadAccount(donorPublicKey);

  const tx = new TransactionBuilder(account, {
    fee: "100", // ~$0.00001 on Stellar
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      Operation.pathPaymentStrictSend({
        sendAsset: sourceAsset,
        sendAmount: amount,
        destination: escrowContractAddress,
        destAsset: destAsset,
        destMin: "0.01",
        path: [],
      })
    )
    .setTimeout(60)
    .build();

  return tx;
}

export async function submitSignedTx(signedXDR) {
  const tx = TransactionBuilder.fromXDR(signedXDR, NETWORK_PASSPHRASE);
  return server.submitTransaction(tx);
}
