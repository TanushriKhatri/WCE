import React from "react";
import { NAV_ITEMS } from "../data/seedData";
import { useApp } from "../context/AppContext";

export default function Sidebar() {
  const { state, setScreen, menuOpen } = useApp();
  const activeIncidents = state.incidents.filter((item) => item.status === "Active").length;

  return (
    <aside className={`sidebar ${menuOpen ? "open" : ""}`} id="sidebar">
      <div className="brand">
        <div className="brand-mark">⚓</div>
        <div>
          <div className="brand-title">Maritime Data Trust</div>
          <div className="brand-subtitle">ENTERPRISE OPERATIONS</div>
        </div>
      </div>
      <div className="nav-caption">Workspace</div>
      <nav className="nav-list" aria-label="Main navigation">
        {NAV_ITEMS.map(([id, icon, label]) => (
          <button
            key={id}
            className={`nav-item ${state.screen === id ? "active" : ""}`}
            onClick={() => setScreen(id)}
          >
            <span className="nav-icon">{icon}</span>
            {label}
            {id === "incidents" && activeIncidents > 0 && (
              <span className="nav-count">{activeIncidents}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="nav-caption">Maritime Extensions (Coming Next)</div>
      <div className="nav-list">
        {[
          "Schedule Conflict Detection",
          "What-If Impact Simulator",
          "Unified Vessel Readiness",
          "Incident Priority",
          "Department Action Routing"
        ].map((item) => (
          <button key={item} className="nav-item extension-link" title="Placeholder for a future iteration">
            <span className="nav-icon">＋</span>
            {item}
          </button>
        ))}
      </div>
      <div className="sidebar-footer">
        WCE Hackathon 2027 · Demo prototype
        <br />
        Shared local workspace · v0.1
      </div>
    </aside>
  );
}