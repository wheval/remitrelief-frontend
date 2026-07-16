import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchDonations } from "../lib/api";

function truncate(addr) {
  if (!addr || addr.length < 12) return addr || "—";
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

function expertTxUrl(hash) {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}

export default function DonorDashboard() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchDonations(100)
      .then((data) => {
        if (!cancelled) setDonations(Array.isArray(data) ? data : data.donations || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load donations");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page donor-dashboard">
      <header className="page-header">
        <div>
          <h1>Transparency ledger</h1>
          <p className="muted">Public record of recent donations across all campaigns.</p>
        </div>
        <Link className="btn secondary" to="/">
          Campaigns
        </Link>
      </header>

      {loading && <p>Loading…</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Donor</th>
                <th>Amount (USD)</th>
                <th>Tx</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {donations.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    No donations recorded yet.
                  </td>
                </tr>
              )}
              {donations.map((d) => (
                <tr key={d.id}>
                  <td>
                    <Link to={`/campaigns/${d.campaign_id}`}>{d.campaign_id}</Link>
                  </td>
                  <td className="mono">{truncate(d.donor_address)}</td>
                  <td>${Number(d.amount_usd ?? 0).toLocaleString()}</td>
                  <td>
                    {d.tx_hash ? (
                      <a href={expertTxUrl(d.tx_hash)} target="_blank" rel="noreferrer" className="mono">
                        {truncate(d.tx_hash)}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>{d.created_at ? new Date(d.created_at).toLocaleString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
