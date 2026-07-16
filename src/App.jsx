import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import CampaignList from "./pages/CampaignList";
import CampaignDetail from "./pages/CampaignDetail";
import DonorDashboard from "./pages/DonorDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="top-nav">
          <NavLink to="/" className="brand" end>
            RemitRelief
          </NavLink>
          <div className="nav-links">
            <NavLink to="/" end>
              Campaigns
            </NavLink>
            <NavLink to="/dashboard">Ledger</NavLink>
          </div>
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<CampaignList />} />
            <Route path="/campaigns/:id" element={<CampaignDetail />} />
            <Route path="/dashboard" element={<DonorDashboard />} />
          </Routes>
        </main>
        <footer className="site-footer">
          <p>
            Early-stage · Stellar testnet only · not audited · do not use with real funds
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
