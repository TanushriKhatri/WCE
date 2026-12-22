import React from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader } from "../components/UI";
import { VOYAGES, getConflicts } from "../utils/maritime";

const CONFLICT_STYLES = `
  .con-root {
    animation: conEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.25), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(174, 32, 18, 0.08), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes conEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes conSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes conPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  .con-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 20px 24px;
    margin-bottom: 16px;
    color: #fff;
    background: linear-gradient(125deg, #003844 0%, #005f73 48%, #0a9396 100%);
    border: 1px solid rgba(148, 210, 189, 0.55);
    box-shadow: 0 14px 32px rgba(0, 95, 115, 0.24);
  }

  .con-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18), transparent);
    animation: conSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .con-hero-inner { position: relative; z-index: 1; }

  .con-live-pill {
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

  .con-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: conPulse 2s infinite;
  }

  .con-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .con-kpi {
    min-width: 0;
    border-radius: 14px;
    padding: 14px 16px;
    border: 1px solid rgba(148, 210, 189, 0.6);
    background: linear-gradient(160deg, #fff 0%, #f1faf8 100%);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .con-kpi:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 22px rgba(0, 95, 115, 0.14);
  }

  .con-kpi-label { color: #005f73; font-size: 10px; font-weight: 700; }
  .con-kpi-value { margin-top: 6px; font: 800 26px Manrope, sans-serif; color: #003844; }
  .con-kpi-note { margin-top: 2px; color: #64748b; font-size: 10px; line-height: 1.45; }

  .con-panel {
    border-radius: 16px;
    padding: 18px;
    margin-bottom: 14px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .con-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
  }

  .con-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .con-panel-coral {
    background: linear-gradient(155deg, #fdece7 0%, #fff8f6 100%);
    border: 1px solid #f2b4a5;
    box-shadow: 0 8px 20px rgba(174, 32, 18, 0.08);
  }

  .con-vessel {
    padding: 16px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.88);
    border: 1px solid rgba(0, 95, 115, 0.16);
  }

  .con-vessel + .con-vessel { margin-top: 11px; }

  .con-vessel-heading {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 14px;
  }

  .con-vessel-name { color: #003844; font: 700 13px Manrope, sans-serif; }
  .con-vessel-id { margin-top: 3px; color: #64748b; font: 10px Consolas, monospace; }

  .con-timeline {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0;
    padding: 0 4px;
  }

  .con-timeline-step {
    position: relative;
    min-width: 0;
    padding-top: 16px;
  }

  .con-timeline-step::before {
    content: "";
    position: absolute;
    top: 4px;
    left: 0;
    right: 0;
    height: 4px;
    background: #94d2bd;
  }

  .con-timeline-step:first-child::before { left: 50%; border-radius: 999px 0 0 999px; }
  .con-timeline-step:last-child::before { right: 50%; border-radius: 0 999px 999px 0; }

  .con-timeline-step::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 12px;
    height: 12px;
    border: 2px solid #fff;
    border-radius: 50%;
    background: #0a9396;
    box-shadow: 0 0 0 1px #0a9396;
  }

  .con-timeline-step:first-child::after { left: calc(50% - 6px); }
  .con-timeline-step:last-child::after { left: calc(50% - 6px); }
  .con-timeline-step:nth-child(2)::after { background: #ee9b00; box-shadow: 0 0 0 1px #ca6702; }

  .con-timeline-label {
    display: block;
    color: #64748b;
    font-size: 9px;
    font-weight: 700;
    line-height: 1.35;
  }

  .con-timeline-time {
    display: block;
    margin-top: 3px;
    color: #003844;
    font: 700 11px Manrope, sans-serif;
  }

  .con-conflict {
    padding: 13px;
    border-radius: 12px;
    border: 1px solid #f2b4a5;
    background: rgba(255, 255, 255, 0.8);
  }

  .con-conflict + .con-conflict { margin-top: 8px; }
  .con-conflict-title { color: #7f1d1d; font-size: 11px; font-weight: 800; }
  .con-conflict-detail { margin-top: 5px; color: #475569; font-size: 10px; line-height: 1.5; }
  .con-no-conflicts { color: #005f73; font-size: 11px; font-weight: 700; }

  .con-glow-btn {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    border: none;
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.28);
  }

  .con-glow-btn:hover { box-shadow: 0 9px 22px rgba(10, 147, 150, 0.42); }

  @media (max-width: 960px) {
    .con-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (max-width: 600px) {
    .con-kpi-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
    .con-kpi { padding: 12px; }
    .con-kpi-value { font-size: 22px; }
    .con-panel { padding: 13px; }
    .con-vessel { padding: 12px; }
    .con-vessel-heading { flex-wrap: wrap; }
    .con-timeline { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 5px; }
    .con-timeline-step::before { right: 0; }
    .con-timeline-step:first-child::before { left: 50%; }
    .con-timeline-step:nth-child(2)::before { right: 50%; }
    .con-timeline-step:nth-child(3)::before { left: 50%; }
    .con-timeline-step:nth-child(4)::before { right: 50%; }
    .con-timeline-step:nth-child(2)::after,
    .con-timeline-step:nth-child(4)::after { left: calc(50% - 6px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .con-root, .con-hero::before, .con-dot { animation: none; }
    .con-kpi, .con-glow-btn { transition: none; }
    .con-kpi:hover { transform: none; }
  }
`;

export default function ConflictsPage() {
  const { setScreen } = useApp();
  const vessels = VOYAGES.map((v) => ({ vessel: v, conflicts: getConflicts(v) }));
  const conflictCount = vessels.reduce((total, item) => total + item.conflicts.length, 0);
  const affectedVesselCount = vessels.filter((item) => item.conflicts.length > 0).length;

  return (
    <div className="con-root">
      <style>{CONFLICT_STYLES}</style>
      <PageHeader
        eyebrow="COORDINATE"
        title="Schedule Conflict Detection"
        subtitle="Compares vessel, berth, cargo and maintenance schedules. Suggestions need human review."
        actions={<button className="btn con-glow-btn" onClick={() => setScreen("whatif")}>Try a What-If →</button>}
      />

      <section className="con-hero">
        <div className="con-hero-inner">
          <span className="con-live-pill">
            <span className="con-dot" />
            SCHEDULE SCAN · HUMAN REVIEW
          </span>
          <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 20 }}>
            {conflictCount ? `${conflictCount} schedule conflicts detected` : "No schedule conflicts detected"}
          </h2>
          <div style={{ fontSize: 12, color: "#d5f4f1" }}>
            {affectedVesselCount} of {VOYAGES.length} vessels need schedule review.
          </div>
        </div>
      </section>

      <section className="con-kpi-grid">
        <article className="con-kpi" style={{ borderTop: "4px solid #ae2012" }}>
          <div className="con-kpi-label">Schedule Conflicts</div>
          <div className="con-kpi-value" style={{ color: "#ae2012" }}>{conflictCount}</div>
          <div className="con-kpi-note">Across current voyage plans</div>
        </article>
        <article className="con-kpi" style={{ borderTop: "4px solid #ee9b00" }}>
          <div className="con-kpi-label">Affected Vessels</div>
          <div className="con-kpi-value" style={{ color: "#ca6702" }}>{affectedVesselCount}</div>
          <div className="con-kpi-note">Require operator attention</div>
        </article>
        <article className="con-kpi" style={{ borderTop: "4px solid #005f73" }}>
          <div className="con-kpi-label">Vessels Assessed</div>
          <div className="con-kpi-value" style={{ color: "#005f73" }}>{VOYAGES.length}</div>
          <div className="con-kpi-note">Current schedule set</div>
        </article>
        <article className="con-kpi" style={{ borderTop: "4px solid #0a9396" }}>
          <div className="con-kpi-label">Clear Schedules</div>
          <div className="con-kpi-value" style={{ color: "#0a9396" }}>{VOYAGES.length - affectedVesselCount}</div>
          <div className="con-kpi-note">No conflicts detected</div>
        </article>
      </section>

      <section className="con-panel con-panel-teal">
        <div className="card-head">
          <div>
            <h2 className="card-title" style={{ color: "#005f73" }}>Vessel Schedule Timeline</h2>
            <div className="card-hint">Review arrival, berth availability, cargo handling, and planned departure for each vessel.</div>
          </div>
          <span className="status" style={{ background: "#e7f6f3", borderColor: "#94d2bd", color: "#005f73" }}>
            {VOYAGES.length} voyages
          </span>
        </div>

        <div>
          {vessels.map(({ vessel: v, conflicts: list }) => (
            <article className="con-vessel" key={v.id}>
              <div className="con-vessel-heading">
                <div>
                  <div className="con-vessel-name">{v.id} · {v.name}</div>
                  <div className="con-vessel-id">BERTH {v.berth}</div>
                </div>
                <Badge value={list.length ? "Warning" : "Healthy"} />
              </div>

              <div className="con-timeline">
                <div className="con-timeline-step">
                  <span className="con-timeline-label">ETA</span>
                  <span className="con-timeline-time">{v.eta}</span>
                </div>
                <div className="con-timeline-step">
                  <span className="con-timeline-label">Berth free</span>
                  <span className="con-timeline-time">{v.berthFrom}</span>
                </div>
                <div className="con-timeline-step">
                  <span className="con-timeline-label">Cargo window · {v.cargoHours}h</span>
                  <span className="con-timeline-time">{v.cargoStart}</span>
                </div>
                <div className="con-timeline-step">
                  <span className="con-timeline-label">Departure</span>
                  <span className="con-timeline-time">{v.departure}</span>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                {list.length ? list.map((c) => (
                  <div className="con-conflict" key={c.title}>
                    <div className="con-conflict-title">{c.title}</div>
                    <div className="con-conflict-detail">{c.reason}</div>
                    <div className="con-conflict-detail">Departments: {c.departments} · Datasets: {c.assets}</div>
                    <div className="con-conflict-detail"><strong>Suggested:</strong> {c.fix}</div>
                  </div>
                )) : (
                  <div className="con-no-conflicts">No conflicts found for this schedule.</div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="con-panel con-panel-sand" style={{ marginBottom: 0 }}>
        <strong style={{ color: "#7a4400" }}>Operator Review</strong>
        <div className="small-muted" style={{ marginTop: 4, color: "#5c3b00" }}>
          Conflict suggestions are advisory. Confirm vessel, berth, cargo, and maintenance details with the responsible teams before changing a schedule.
        </div>
      </div>
    </div>
  );
}
