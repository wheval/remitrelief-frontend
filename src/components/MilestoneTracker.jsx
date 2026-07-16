function statusLabel(m) {
  if (m.released) return "released";
  if (m.verified) return "verified";
  return "pending";
}

export default function MilestoneTracker({ milestones = [] }) {
  if (!milestones.length) {
    return <p className="muted">No milestones defined for this campaign yet.</p>;
  }

  return (
    <ul className="milestone-list">
      {milestones.map((m) => {
        const status = statusLabel(m);
        return (
          <li key={m.id ?? m.contract_index} className={`milestone milestone-${status}`}>
            <div className="milestone-head">
              <span className="milestone-desc">{m.description}</span>
              <span className={`badge badge-${status}`}>{status}</span>
            </div>
            <p className="milestone-amount">
              ${Number(m.amount_usd ?? 0).toLocaleString()} USDC tranche
            </p>
          </li>
        );
      })}
    </ul>
  );
}
