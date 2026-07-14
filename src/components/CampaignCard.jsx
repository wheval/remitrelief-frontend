export default function CampaignCard({ campaign, onDonate }) {
  const { name, location, raised, goal, milestonesVerified, milestonesTotal } = campaign;
  const pct = Math.min(100, Math.round((raised / goal) * 100));

  return (
    <div className="campaign-card">
      <h3>{name}</h3>
      <p className="location">{location}</p>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p>${raised.toLocaleString()} raised of ${goal.toLocaleString()}</p>
      <p className="milestones">
        {milestonesVerified}/{milestonesTotal} relief milestones verified on-chain
      </p>

      <button onClick={() => onDonate(campaign)}>Donate</button>
    </div>
  );
}
