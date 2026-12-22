import React from "react";
import { NAV_ITEMS, ROLES } from "../data/seedData";
import { useApp } from "../context/AppContext";

export default function Topbar() {
  const { state, menuOpen, setMenuOpen, resetDemo, switchRole, logout } = useApp();
  const name = state.user?.name || "Demo User";
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const currentLabel = NAV_ITEMS.find(([id]) => id === state.screen)?.[2] || "Workspace";

  return (
    <header className="topbar">
      <div className="row" style={{ justifyContent: "flex-start", gap: 12 }}>
        <button
          className="btn secondary small mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Open navigation"
        >
          ☰
        </button>
        <div className="crumbs">
          Maritime Enterprise <span style={{ color: "#94a3b8" }}> / </span>
          <strong>{currentLabel}</strong>
        </div>
      </div>
      <div className="top-actions">
        <button className="btn secondary small" onClick={resetDemo} title="Restore the original demo snapshot">
          ↺ <span className="reset-label">Reset Demo Data</span>
        </button>
        <div className="user-chip">
          <div className="avatar">{initials}</div>
          <div>
            <div className="user-name">{name}</div>
            <div className="user-role">{state.user?.role}</div>
          </div>
          <select
            className="select"
            aria-label="Switch role"
            value={state.user?.role}
            onChange={(e) => switchRole(e.target.value)}
            style={{ width: "auto", padding: 6, maxWidth: 155 }}
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          <button className="link-button" onClick={logout} title="Log out">
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}