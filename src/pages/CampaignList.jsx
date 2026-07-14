import { useEffect, useState } from "react";
import CampaignCard from "../components/CampaignCard";
import DonateModal from "../components/DonateModal";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function CampaignList() {
  const [campaigns, setCampaigns] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/campaigns`)
      .then((r) => r.json())
      .then(setCampaigns)
      .catch(console.error);
  }, []);

  return (
    <div className="campaign-list">
      <h1>Active relief campaigns</h1>
      <div className="grid">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} campaign={c} onDonate={setSelected} />
        ))}
      </div>
      {selected && (
        <DonateModal campaign={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
