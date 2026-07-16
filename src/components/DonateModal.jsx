import { useState } from "react";
import { connectWallet, signTransaction } from "../lib/wallet";
import { buildDonationTx, submitSignedTx } from "../lib/stellar";
import { usdToTokenUnits } from "../lib/contractSpec";

const STATUS_LABELS = {
  idle: "Confirm donation",
  connecting: "Connecting wallet…",
  building: "Building transaction…",
  signing: "Waiting for signature…",
  submitting: "Submitting to Stellar…",
  done: "Sent ✓",
  error: "Try again",
};

export default function DonateModal({ campaign, onClose }) {
  const [amount, setAmount] = useState("5");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [txHash, setTxHash] = useState(null);

  const busy = !["idle", "error", "done"].includes(status);

  async function handleDonate() {
    setError(null);
    setTxHash(null);
    try {
      setStatus("connecting");
      const donorPublicKey = await connectWallet();

      // Convert human USD → token smallest units (7 decimals). Easy place for decimal bugs.
      const amountStroops = usdToTokenUnits(amount);

      setStatus("building");
      const tx = await buildDonationTx({
        donorPublicKey,
        escrowContractId: campaign.escrow_contract_id,
        amountStroops,
      });

      setStatus("signing");
      const signedXDR = await signTransaction(tx.toXDR(), donorPublicKey);

      setStatus("submitting");
      const { hash } = await submitSignedTx(signedXDR);
      setTxHash(hash);
      setStatus("done");
    } catch (err) {
      console.error(err);
      setError(err?.message || "Donation failed");
      setStatus("error");
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h2>Donate to {campaign.name}</h2>
        <p className="muted">
          USDC deposits go into the campaign&apos;s Soroban escrow and release only
          when a relief partner verifies a milestone.
        </p>

        <label className="field">
          Amount (USD)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            disabled={busy}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>

        {error && <p className="error-text">{error}</p>}
        {txHash && (
          <p className="success-text">
            Tx:{" "}
            <a
              href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
            >
              {txHash.slice(0, 12)}…
            </a>
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn" onClick={handleDonate} disabled={busy || status === "done"}>
            {STATUS_LABELS[status]}
          </button>
          <button type="button" className="btn secondary" onClick={onClose} disabled={busy && status !== "error"}>
            {status === "done" ? "Close" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}
