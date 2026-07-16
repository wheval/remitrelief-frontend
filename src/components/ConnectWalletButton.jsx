import { useState } from "react";
import { connectWallet } from "../lib/wallet";

function truncate(addr) {
  if (!addr || addr.length < 12) return addr;
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

export default function ConnectWalletButton({ address, onConnected }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handleClick() {
    setBusy(true);
    setError(null);
    try {
      const pk = await connectWallet();
      onConnected?.(pk);
    } catch (err) {
      console.error(err);
      setError(err?.message || "Failed to connect");
    } finally {
      setBusy(false);
    }
  }

  if (address) {
    return (
      <button type="button" className="wallet-btn connected" disabled>
        {truncate(address)}
      </button>
    );
  }

  return (
    <div className="wallet-connect">
      <button type="button" className="wallet-btn" onClick={handleClick} disabled={busy}>
        {busy ? "Connecting…" : "Connect wallet"}
      </button>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
