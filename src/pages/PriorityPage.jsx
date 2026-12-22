import React from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader } from "../components/UI";
import { getIncidentPriority } from "../utils/maritime";

const PRIORITY_STYLES = `
  .pri-root {
    animation: priEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.25), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(174, 32, 18, 0.08), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes priEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes priSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes priPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  @keyframes priBar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  .pri-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 20px 24px;
    margin-bottom: 16px;
    color: #fff;
    background: linear-gradient(125deg, #00343f 0%, #005f73 52%, #0a9396 100%);
    border: 1px solid rgba(148, 210, 189, 0.55);
    box-shadow: 0 14px 32px rgba(0, 95, 115, 0.24);
  }

  .pri-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18), transparent);
    animation: priSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .pri-hero-inner { position: relative; z-index: 1; }

  .pri-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid rgba(233, 216, 166, 0.55);
    color: #fff4d6;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
  }

  .pri-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: priPulse 2s infinite;
  }

  .pri-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .pri-kpi {
    min-width: 0;
    border-radius: 14px;
    padding: 14px 16px;
    border: 1px solid rgba(148, 210, 189, 0.6);
    background: linear-gradient(160deg, #fff 0%, #f1faf8 100%);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .pri-kpi:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 22px rgba(0, 95, 115, 0.14);
  }

  .pri-kpi-label { color: #005f73; font-size: 10px; font-weight: 700; }
  .pri-kpi-value { margin-top: 6px; font: 800 26px Manrope, sans-serif; color: #003844; }
  .pri-kpi-note { margin-top: 2px; color: #64748b; font-size: 10px; line-height: 1.45; }

  .pri-panel {
    border-radius: 16px;
    padding: 18px;
    margin-bottom: 14px;
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .pri-rank-card {
    min-width: 0;
    padding: 17px;
    border-radius: 15px;
    background: linear-gradient(160deg, #fff 0%, #f8fcfb 100%);
    border: 1px solid rgba(148, 210, 189, 0.7);
    box-shadow: 0 7px 18px rgba(0, 95, 115, 0.08);
  }

  .pri-rank-card + .pri-rank-card { margin-top: 12px; }

  .pri-rank-card-top {
    background: linear-gradient(150deg, #fff8f4 0%, #fdece7 100%);
    border: 2px solid #ee9b00;
    box-shadow: 0 12px 26px rgba(202, 103, 2, 0.14);
  }

  .pri-rank-heading {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
  }

  .pri-rank-title {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    min-width: 0;
  }

  .pri-rank-number {
    width: 32px;
    height: 32px;
    flex: 0 0 auto;
    display: inline-grid;
    place-items: center;
    border-radius: 10px;
    color: #005f73;
    background: #e7f6f3;
    border: 1px solid #94d2bd;
    font: 800 13px Manrope, sans-serif;
  }

  .pri-rank-card-top .pri-rank-number {
    color: #fff;
    background: linear-gradient(135deg, #ca6702, #ee9b00);
    border-color: #ca6702;
  }

  .pri-incident-title { color: #003844; font: 700 14px Manrope, sans-serif; line-height: 1.4; overflow-wrap: anywhere; }
  .pri-incident-subtitle { margin-top: 3px; color: #64748b; font-size: 10px; }

  .pri-score-pill {
    flex: 0 0 auto;
    padding: 6px 10px;
    border-radius: 999px;
    color: #005f73;
    background: #e7f6f3;
    border: 1px solid #94d2bd;
    font-size: 10px;
    font-weight: 800;
    white-space: nowrap;
  }

  .pri-rank-card-top .pri-score-pill {
    color: #7f1d1d;
    background: #fff;
    border-color: #ee9b00;
  }

  .pri-score-bar {
    height: 9px;
    margin-top: 14px;
    border-radius: 999px;
    background: rgba(0, 95, 115, 0.12);
    overflow: hidden;
  }

  .pri-score-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    transform-origin: left center;
    animation: priBar 0.75s ease-out both;
  }

  .pri-reason {
    margin: 11px 0 13px;
    color: #475569;
    font-size: 10px;
    line-height: 1.5;
  }

  .pri-detail-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 9px;
  }

  .pri-detail {
    min-width: 0;
    padding: 11px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.88);
    border: 1px solid rgba(0, 95, 115, 0.12);
  }

  .pri-detail-label { color: #005f73; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.45px; }
  .pri-detail-value { margin-top: 5px; color: #334155; font-size: 10px; line-height: 1.5; overflow-wrap: anywhere; }

  .pri-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 13px; }
  .pri-glow-btn {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    border: none;
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.24);
  }
  .pri-glow-btn:hover { box-shadow: 0 9px 22px rgba(10, 147, 150, 0.38); }

  .pri-note {
    border-radius: 15px;
    padding: 16px 18px;
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.08);
    color: #5c3b00;
    font-size: 10px;
    line-height: 1.55;
  }

  @media (max-width: 960px) {
    .pri-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .pri-detail-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (max-width: 600px) {
    .pri-kpi-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
    .pri-kpi { padding: 12px; }
    .pri-kpi-value { font-size: 22px; }
    .pri-panel { padding: 13px; }
    .pri-rank-card { padding: 13px; }
    .pri-rank-heading { flex-direction: column; }
    .pri-detail-grid { grid-template-columns: 1fr; }
    .pri-actions { flex-direction: column; }
    .pri-actions .btn { width: 100%; }
  }

  @media (prefers-reduced-motion: reduce) {
    .pri-root, .pri-hero::before, .pri-dot, .pri-score-bar > span { animation: none; }
    .pri-kpi, .pri-glow-btn { transition: none; }
    .pri-kpi:hover { transform: none; }
  }
`;

export default function PriorityPage() {
  const { state, routeIncident, openIncident } = useApp();
  const ranked = state.incidents
    .filter((i) => i.status === "Active")
    .map((i) => ({ i, p: getIncidentPriority(i, state.assets) }))
    .sort((a, b) => b.p.score - a.p.score);
  const highPriorityCount = ranked.filter(({ p }) => p.label === "High Priority").length;
  const top = ranked.length ? ranked[0] : null;

  return (
    <div className="pri-root">
      <style>{PRIORITY_STYLES}</style>
      <PageHeader
        eyebrow="ACT"
        title="Incident Priority & Action Routing"
        subtitle="Routing asks the owner to investigate. Approval stays with the governance reviewer."
      />

      <section className="pri-hero">
        <div className="pri-hero-inner">
          <span className="pri-live-pill">
            <span className="pri-dot" />
            ACTIVE INCIDENT QUEUE · OWNER ROUTING
          </span>
          <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 20 }}>
            {top ? `Top priority · ${top.i.id} · Score ${top.p.score}/100` : "No active incidents to prioritize"}
          </h2>
          <div style={{ fontSize: 12, color: "#d5f4f1" }}>
            {top ? `${top.i.type} · ${top.p.label} · Route the owner to investigate; governance retains approval.` : "The active incident queue is clear."}
          </div>
        </div>
      </section>

      <section className="pri-kpi-grid">
        <article className="pri-kpi" style={{ borderTop: "4px solid #005f73" }}>
          <div className="pri-kpi-label">Active Incidents</div>
          <div className="pri-kpi-value" style={{ color: "#005f73" }}>{ranked.length}</div>
          <div className="pri-kpi-note">Ranked for owner investigation</div>
        </article>
        <article className="pri-kpi" style={{ borderTop: "4px solid #ae2012" }}>
          <div className="pri-kpi-label">High Priority</div>
          <div className="pri-kpi-value" style={{ color: "#ae2012" }}>{highPriorityCount}</div>
          <div className="pri-kpi-note">Priority score of 80 or above</div>
        </article>
        <article className="pri-kpi" style={{ borderTop: "4px solid #ee9b00" }}>
          <div className="pri-kpi-label">Top Score</div>
          <div className="pri-kpi-value" style={{ color: "#ca6702" }}>{top ? top.p.score : 0}<span style={{ fontSize: 12 }}>/100</span></div>
          <div className="pri-kpi-note">{top ? top.i.id : "No active incident"}</div>
        </article>
        <article className="pri-kpi" style={{ borderTop: "4px solid #0a9396" }}>
          <div className="pri-kpi-label">Top Downstream Assets</div>
          <div className="pri-kpi-value" style={{ color: "#0a9396" }}>{top ? top.p.downstream.length : 0}</div>
          <div className="pri-kpi-note">Potential operational reach</div>
        </article>
      </section>

      {!ranked.length && <div className="card empty">No active incidents.</div>}

      {ranked.length > 0 && (
        <section className="pri-panel">
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>Ranked Incident Queue</h2>
              <div className="card-hint">Scores combine severity, downstream reach, operational importance, and urgency.</div>
            </div>
            <span className="status" style={{ background: "#e7f6f3", borderColor: "#94d2bd", color: "#005f73" }}>
              {ranked.length} active
            </span>
          </div>

          {ranked.map(({ i, p }, n) => (
            <article className={`pri-rank-card ${n === 0 ? "pri-rank-card-top" : ""}`} key={i.id}>
              <div className="pri-rank-heading">
                <div className="pri-rank-title">
                  <span className="pri-rank-number">{n + 1}</span>
                  <div>
                    <div className="pri-incident-title">{i.id} · {i.type}</div>
                    <div className="pri-incident-subtitle">{n === 0 ? "Highest-ranked active incident" : `Priority rank ${n + 1}`}</div>
                  </div>
                </div>
                <div className="pri-score-pill">{p.label} · {p.score}/100</div>
              </div>

              <div className="pri-score-bar">
                <span
                  style={{
                    width: `${p.score}%`,
                    background: n === 0
                      ? "linear-gradient(90deg, #ae2012, #ca6702, #ee9b00)"
                      : "linear-gradient(90deg, #005f73, #0a9396)"
                  }}
                />
              </div>

              <div className="pri-reason">Why this score: {p.reason}</div>

              <div className="pri-detail-grid">
                <div className="pri-detail">
                  <div className="pri-detail-label">Route to</div>
                  <div className="pri-detail-value">{p.origin.department} · {p.origin.owner}</div>
                </div>
                <div className="pri-detail">
                  <div className="pri-detail-label">Issue</div>
                  <div className="pri-detail-value">{i.actual}</div>
                </div>
                <div className="pri-detail">
                  <div className="pri-detail-label">Also affected</div>
                  <div className="pri-detail-value">{p.downstream.map((a) => a.department).join(", ") || "None"}</div>
                </div>
              </div>

              <div className="pri-actions">
                <button className="btn pri-glow-btn small" disabled={Boolean(i.routedTo)} onClick={() => routeIncident(i.id)}>
                  {i.routedTo ? `Routed to ${i.routedTo}` : "Route for investigation"}
                </button>
                <button className="btn secondary small" onClick={() => openIncident(i.id)}>View root cause</button>
                <Badge value={i.severity} />
              </div>
            </article>
          ))}
        </section>
      )}

      <div className="pri-note" style={{ marginBottom: 0 }}>
        <strong>Governance reminder</strong> · Routing requests an investigation from the responsible owner. Approval remains with the governance reviewer.
      </div>
    </div>
  );
}
