import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import MilestoneTracker from "../components/MilestoneTracker";
import DonateModal from "../components/DonateModal";
import { fetchCampaign } from "../lib/api";

export default function CampaignDetail() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDonate, setShowDonate] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchCampaign(id)
      .then((data) => {
        if (!cancelled) setCampaign(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load campaign");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <div className="page"><p>Loading…</p></div>;
  if (error) return <div className="page"><p className="error-text">{error}</p></div>;
  if (!campaign) return <div className="page"><p>Campaign not found.</p></div>;

  const goal = Number(campaign.goal_usd ?? 0);
  const onChain = campaign.onChainBalance;

  return (
    <div className="page campaign-detail">
      <Link className="back-link" to="/">← All campaigns</Link>
      <header className="page-header">
        <div>
          <h1>{campaign.name}</h1>
          <p className="location">{campaign.location}</p>
        </div>
        <button type="button" className="btn" onClick={() => setShowDonate(true)}>
          Donate
        </button>
      </header>

      <section className="panel">
        <h2>Funding</h2>
        <p>Goal: ${goal.toLocaleString()} USDC</p>
        {onChain != null && (
          <p className="muted">
            On-chain escrow balance (smallest units): {String(onChain)}
          </p>
        )}
        {campaign.escrow_contract_id && (
          <p className="mono muted">Escrow: {campaign.escrow_contract_id}</p>
        )}
      </section>

      <section className="panel">
        <h2>Milestones</h2>
        <MilestoneTracker milestones={campaign.milestones || []} />
      </section>

      {showDonate && (
        <DonateModal campaign={campaign} onClose={() => setShowDonate(false)} />
      )}
    </div>
  );
}
