import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader } from "../components/UI";
import { VOYAGES, simulate, getConflicts, toTime, toMin } from "../utils/maritime";
import { getImpactAssets } from "../utils/helpers";

const SIM_STYLES = `
  .sim-root {
    animation: simEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.25), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(202, 103, 2, 0.08), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes simEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes simSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes simPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  .sim-hero {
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

  .sim-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18), transparent);
    animation: simSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .sim-hero-inner { position: relative; z-index: 1; }

  .sim-live-pill {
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

  .sim-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: simPulse 2s infinite;
  }

  .sim-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .sim-kpi {
    min-width: 0;
    border-radius: 14px;
    padding: 14px 16px;
    border: 1px solid rgba(148, 210, 189, 0.6);
    background: linear-gradient(160deg, #fff 0%, #f1faf8 100%);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .sim-kpi:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 22px rgba(0, 95, 115, 0.14);
  }

  .sim-kpi-label { color: #005f73; font-size: 10px; font-weight: 700; }
  .sim-kpi-value { margin-top: 6px; font: 800 24px Manrope, sans-serif; color: #003844; }
  .sim-kpi-note { margin-top: 2px; color: #64748b; font-size: 10px; line-height: 1.45; }

  .sim-panel {
    border-radius: 16px;
    padding: 18px;
    margin-bottom: 14px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .sim-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .sim-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
  }

  .sim-panel-coral {
    background: linear-gradient(155deg, #fdece7 0%, #fff8f6 100%);
    border: 1px solid #f2b4a5;
    box-shadow: 0 8px 20px rgba(174, 32, 18, 0.08);
  }

  .sim-comparison {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 13px;
  }

  .sim-plan-card {
    min-width: 0;
    border-radius: 14px;
    padding: 16px;
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(0, 95, 115, 0.18);
  }

  .sim-plan-card-simulated {
    border: 1px solid #94d2bd;
    box-shadow: 0 7px 18px rgba(0, 95, 115, 0.08);
  }

  .sim-plan-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    padding-bottom: 11px;
    border-bottom: 1px solid #e7eff0;
  }

  .sim-plan-title { color: #003844; font: 700 13px Manrope, sans-serif; }
  .sim-plan-subtitle { margin-top: 3px; color: #64748b; font-size: 10px; }

  .sim-value-list { display: grid; gap: 7px; margin-top: 11px; }

  .sim-value-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    min-width: 0;
    padding: 8px 9px;
    border-radius: 8px;
    background: #f7faf9;
    color: #475569;
    font-size: 10px;
  }

  .sim-value-row strong {
    color: #003844;
    font-size: 11px;
    text-align: right;
    overflow-wrap: anywhere;
  }

  .sim-value-changed {
    background: linear-gradient(110deg, #fff3d4 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
  }

  .sim-value-changed strong { color: #9a3412; }

  .sim-impact-title { color: #7f1d1d; font: 700 13px Manrope, sans-serif; }
  .sim-impact-copy { margin: 7px 0 12px; color: #475569; font-size: 11px; line-height: 1.55; }
  .sim-conflict-list { display: grid; gap: 6px; margin-bottom: 10px; }
  .sim-conflict-item { color: #7f1d1d; font-size: 10px; line-height: 1.5; }

  @media (max-width: 960px) {
    .sim-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (max-width: 600px) {
    .sim-kpi-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
    .sim-kpi { padding: 12px; }
    .sim-kpi-value { font-size: 21px; }
    .sim-panel { padding: 13px; }
    .sim-comparison { grid-template-columns: 1fr; }
    .sim-plan-card { padding: 13px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .sim-root, .sim-hero::before, .sim-dot { animation: none; }
    .sim-kpi { transition: none; }
    .sim-kpi:hover { transform: none; }
  }
`;

export default function WhatIfPage() {
  const { state } = useApp();
  const [id, setId] = useState(VOYAGES[0].id);
  const v = VOYAGES.find((x) => x.id === id);
  const [eta, setEta] = useState(v.eta);
  const [berth, setBerth] = useState(v.berthFrom);
  const pick = (next) => {
    const n = VOYAGES.find((x) => x.id === next);
    setId(next); setEta(n.eta); setBerth(n.berthFrom);
  };
  const sim = simulate(v, eta || v.eta, berth || v.berthFrom);
  const planEnd = toMin(v.cargoStart) + v.cargoHours * 60;
  const rows = [
    ["ETA", v.eta, eta],
    ["Berth free from", v.berthFrom, berth],
    ["Cargo start", v.cargoStart, toTime(sim.start)],
    ["Cargo finish", toTime(planEnd), toTime(sim.end)],
    ["Conflicts", getConflicts(v).length, sim.conflicts.length]
  ];
  const affected = getImpactAssets(state.assets, "ASSET-VES-001");

  return (
    <div className="sim-root">
      <style>{SIM_STYLES}</style>
      <PageHeader
        eyebrow="SIMULATE"
        title="What-If Impact Simulator"
        subtitle="Compare a proposed schedule with the current plan. Simulation only; no enterprise record is changed."
      />

      <section className="sim-hero">
        <div className="sim-hero-inner">
          <span className="sim-live-pill">
            <span className="sim-dot" />
            SIMULATION ONLY · NO LIVE RECORDS CHANGED
          </span>
          <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 20 }}>
            {v.id} · {v.name}
          </h2>
          <div style={{ fontSize: 12, color: "#d5f4f1" }}>
            {sim.conflicts.length
              ? `${sim.conflicts.length} conflict${sim.conflicts.length === 1 ? "" : "s"} remain in this scenario.`
              : "The simulated schedule has no detected conflicts."}
          </div>
        </div>
      </section>

      <section className="sim-kpi-grid">
        <article className="sim-kpi" style={{ borderTop: "4px solid #005f73" }}>
          <div className="sim-kpi-label">Selected Vessel</div>
          <div className="sim-kpi-value" style={{ fontSize: 17, color: "#005f73" }}>{v.id}</div>
          <div className="sim-kpi-note">{v.name}</div>
        </article>
        <article className="sim-kpi" style={{ borderTop: "4px solid #ae2012" }}>
          <div className="sim-kpi-label">Simulated Conflicts</div>
          <div className="sim-kpi-value" style={{ color: sim.conflicts.length ? "#ae2012" : "#0a9396" }}>{sim.conflicts.length}</div>
          <div className="sim-kpi-note">After proposed changes</div>
        </article>
        <article className="sim-kpi" style={{ borderTop: "4px solid #ee9b00" }}>
          <div className="sim-kpi-label">Departure Delay</div>
          <div className="sim-kpi-value" style={{ color: "#ca6702" }}>{sim.delay}<span style={{ fontSize: 12 }}> min</span></div>
          <div className="sim-kpi-note">Estimated cargo impact</div>
        </article>
        <article className="sim-kpi" style={{ borderTop: "4px solid #0a9396" }}>
          <div className="sim-kpi-label">Connected Datasets</div>
          <div className="sim-kpi-value" style={{ color: "#0a9396" }}>{affected.length}</div>
          <div className="sim-kpi-note">To re-check after changes</div>
        </article>
      </section>

      <section className="sim-panel sim-panel-sand">
        <div className="card-head">
          <div>
            <h2 className="card-title" style={{ color: "#7a4400" }}>Scenario Controls</h2>
            <div className="card-hint">Adjust the arrival and berth availability to model a different schedule.</div>
          </div>
          <Badge value="Simulation" />
        </div>
        <div className="grid grid-3">
          <label className="field">Vessel
            <select className="select" value={id} onChange={(e) => pick(e.target.value)}>
              {VOYAGES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
          <label className="field">New ETA
            <input className="input" type="time" value={eta} onChange={(e) => setEta(e.target.value)} />
          </label>
          <label className="field">Berth free from
            <input className="input" type="time" value={berth} onChange={(e) => setBerth(e.target.value)} />
          </label>
        </div>
      </section>

      <section className="sim-panel sim-panel-teal">
        <div className="card-head">
          <div>
            <h2 className="card-title" style={{ color: "#005f73" }}>Planned vs Simulated</h2>
            <div className="card-hint">Changed simulated values are highlighted in sand.</div>
          </div>
          <Badge value={sim.conflicts.length ? "Warning" : "Healthy"} />
        </div>

        <div className="sim-comparison">
          <article className="sim-plan-card">
            <div className="sim-plan-heading">
              <div>
                <div className="sim-plan-title">Planned Schedule</div>
                <div className="sim-plan-subtitle">Current voyage values</div>
              </div>
              <span className="status" style={{ background: "#e7f6f3", borderColor: "#94d2bd", color: "#005f73" }}>PLAN</span>
            </div>
            <div className="sim-value-list">
              {rows.map(([k, a, b]) => (
                <div className="sim-value-row" key={k}>
                  <span>{k}</span><strong>{a}</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="sim-plan-card sim-plan-card-simulated">
            <div className="sim-plan-heading">
              <div>
                <div className="sim-plan-title">Simulated Schedule</div>
                <div className="sim-plan-subtitle">Temporary scenario only</div>
              </div>
              <span className="status" style={{ background: "#fcf4de", borderColor: "#ee9b00", color: "#9a3412" }}>WHAT-IF</span>
            </div>
            <div className="sim-value-list">
              {rows.map(([k, a, b]) => (
                <div className={`sim-value-row ${a !== b ? "sim-value-changed" : ""}`} key={k}>
                  <span>{k}</span><strong>{b}</strong>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="sim-panel sim-panel-coral" style={{ marginBottom: 0 }}>
        <div className="card-head">
          <div>
            <h2 className="sim-impact-title">Estimated Impact</h2>
            <div className="card-hint">Operational effects inferred from the simulated schedule.</div>
          </div>
          <Badge value={sim.delay ? "Warning" : "Healthy"} />
        </div>
        <p className="sim-impact-copy">
          {sim.delay ? `Departure may slip by about ${sim.delay} minutes.` : "Planned departure is still achievable for cargo."}
        </p>
        {sim.conflicts.length > 0 && (
          <div className="sim-conflict-list">
            {sim.conflicts.map((c) => <div className="sim-conflict-item" key={c.title}>⚠ {c.title} ({c.departments})</div>)}
          </div>
        )}
        <p className="small-muted" style={{ margin: 0 }}>
          Connected datasets to re-check: {affected.map((a) => `${a.name} (${a.department})`).join(", ")}
        </p>
      </section>
    </div>
  );
}
