import { useState } from "react";
import { connectWallet, signTransaction } from "../lib/wallet";
import { buildDonationTx, submitSignedTx } from "../lib/stellar";
import { Asset } from "@stellar/stellar-sdk";

export default function DonateModal({ campaign, onClose }) {
  const [amount, setAmount] = useState("5");
  const [status, setStatus] = useState("idle"); // idle | connecting | signing | submitting | done | error

  async function handleDonate() {
    try {
      setStatus("connecting");
      const donorPublicKey = await connectWallet();

      setStatus("signing");
      const tx = await buildDonationTx({
        donorPublicKey,
        escrowContractAddress: campaign.escrowAddress,
        amount,
        destAsset: new Asset("USDC", campaign.usdcIssuer),
      });
      const signedXDR = await signTransaction(tx.toXDR(), donorPublicKey);

      setStatus("submitting");
      await submitSignedTx(signedXDR);

      setStatus("done");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  return (
    <div className="modal">
      <h2>Donate to {campaign.name}</h2>
      <label>
        Amount (USD)
        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>
      <button onClick={handleDonate} disabled={status !== "idle" && status !== "error"}>
        {status === "idle" && "Confirm donation"}
        {status === "connecting" && "Connecting wallet…"}
        {status === "signing" && "Waiting for signature…"}
        {status === "submitting" && "Submitting to Stellar…"}
        {status === "done" && "Sent ✓"}
        {status === "error" && "Try again"}
      </button>
      <button className="secondary" onClick={onClose}>Cancel</button>
    </div>
  );
}
