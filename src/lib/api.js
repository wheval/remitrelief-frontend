const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function getJson(path) {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export function fetchCampaigns() {
  return getJson("/campaigns");
}

export function fetchCampaign(id) {
  return getJson(`/campaigns/${encodeURIComponent(id)}`);
}

export function fetchDonations(limit = 50) {
  return getJson(`/donations?limit=${encodeURIComponent(limit)}`);
}
