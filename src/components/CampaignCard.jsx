import { Link } from "react-router-dom";

export default function CampaignCard({ campaign }) {
  const goal = Number(campaign.goal_usd ?? campaign.goal ?? 0);
  const raised = Number(campaign.raised_usd ?? campaign.raised ?? 0);
  const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

  return (
    <article className="campaign-card">
      <h3>
        <Link to={`/campaigns/${campaign.id}`}>{campaign.name}</Link>
      </h3>
      <p className="location">{campaign.location}</p>

      <div className="progress-bar" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p>
        ${raised.toLocaleString()} raised of ${goal.toLocaleString()} goal
      </p>

      <Link className="btn" to={`/campaigns/${campaign.id}`}>
        View campaign
      </Link>
    </article>
  );
}
