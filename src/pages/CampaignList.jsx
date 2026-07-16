import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CampaignCard from "../components/CampaignCard";
import { fetchCampaigns } from "../lib/api";

export default function CampaignList() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchCampaigns()
      .then((data) => {
        if (!cancelled) setCampaigns(Array.isArray(data) ? data : data.campaigns || []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load campaigns");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page campaign-list">
      <header className="page-header">
        <div>
          <h1>Active relief campaigns</h1>
          <p className="muted">
            Microdonations on Stellar — held in Soroban escrow until milestones are verified.
          </p>
        </div>
        <Link className="btn secondary" to="/dashboard">
          Transparency ledger
        </Link>
      </header>

      {loading && <p>Loading campaigns…</p>}
      {error && (
        <p className="error-text">
          {error}. Is the backend running at{" "}
          {import.meta.env.VITE_API_URL || "http://localhost:4000"}?
        </p>
      )}
      {!loading && !error && campaigns.length === 0 && (
        <p className="muted">No campaigns yet. Seed the backend and refresh.</p>
      )}

      <div className="grid">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} campaign={c} />
        ))}
      </div>
    </div>
  );
}
