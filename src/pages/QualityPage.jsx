import React, { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import {
  formatTime,
  getAssetStatus,
  latestAlert,
  relativeMins
} from "../utils/helpers";

const PRESETS = [
  ["vessel-stale", "Vessel feed stale + volume drop", "2h stale · 420 / 1,000 records"],
  ["cargo-drop", "Sudden drop in cargo records", "Cargo feed · 180 / 1,000 records"],
  ["eta-schema", "ETA column disappears", "Schema break · missing ETA"],
  ["delay-spike", "Delayed-vessel records spike", "Value anomaly · delayed count ×8"]
];

const QUALITY_STYLES = `
  .qual-root {
    animation: qualEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.28), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(10, 147, 150, 0.14), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes qualEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes qualSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes qualBar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  @keyframes qualPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.5); }
    50% { box-shadow: 0 0 0 8px rgba(238, 155, 0, 0); }
  }

  .qual-inject-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 20px 24px;
    margin-bottom: 16px;
    color: #fff;
    background: linear-gradient(125deg, #003844 0%, #005f73 45%, #0a9396 88%);
    border: 1px solid rgba(148, 210, 189, 0.48);
    box-shadow: 0 14px 32px rgba(0, 59, 70, 0.25);
  }

  .qual-inject-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 35%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(233, 216, 166, 0.16), transparent);
    animation: qualSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .qual-inject-inner { position: relative; z-index: 1; }

  .qual-pill-live {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(238, 155, 0, 0.2);
    border: 1px solid #ee9b00;
    color: #e9d8a6;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
  }

  .qual-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: qualPulse 2s infinite;
  }

  .qual-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .qual-kpi {
    border-radius: 14px;
    padding: 14px 16px;
    border: 1px solid rgba(148, 210, 189, 0.6);
    background: linear-gradient(160deg, #ffffff 0%, #f1faf8 100%);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .qual-kpi:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 22px rgba(0, 95, 115, 0.14);
  }

  .qual-kpi-num {
    font: 800 26px Manrope, sans-serif;
    margin-top: 6px;
  }

  .qual-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .qual-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .qual-row-btn {
    cursor: pointer;
    transition: background 0.15s ease;
  }

  .qual-row-selected {
    background: #dff5f0 !important;
  }

  .qual-dim {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(148, 210, 189, 0.65);
    border-radius: 12px;
    padding: 12px;
    transition: transform 0.18s ease;
  }

  .qual-dim:hover {
    transform: translateY(-2px);
  }

  .qual-bar {
    height: 7px;
    border-radius: 999px;
    background: rgba(0, 95, 115, 0.12);
    overflow: hidden;
    margin-top: 7px;
  }

  .qual-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    transform-origin: left center;
    animation: qualBar 0.7s ease-out both;
  }

  .qual-tabs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
    padding: 6px;
    border-radius: 13px;
    background: #e2f2ee;
    border: 1px solid #94d2bd;
  }

  .qual-tab {
    flex: 1;
    min-width: 150px;
    padding: 9px 12px;
    border-radius: 9px;
    border: 0;
    background: transparent;
    color: #005f73;
    font-size: 12px;
    font-weight: 800;
    transition: all 0.2s ease;
  }

  .qual-tab.active {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    box-shadow: 0 6px 14px rgba(0, 95, 115, 0.28);
  }

  .qual-glow-btn {
    background: linear-gradient(135deg, #ee9b00, #ca6702);
    color: #fff;
    border: none;
    box-shadow: 0 6px 18px rgba(238, 155, 0, 0.42);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .qual-glow-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(202, 103, 2, 0.55);
  }

  @media (max-width: 980px) {
    .qual-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 600px) {
    .qual-kpi-grid { grid-template-columns: 1fr; }
  }
`;

export default function QualityPage() {
  const { state, getAsset, openAsset, openIncident, setScreen, injectIncident } = useApp();
  const [preset, setPreset] = useState("vessel-stale");
  const [targetAssetId, setTargetAssetId] = useState("ASSET-VES-001");
  const [inspectedId, setInspectedId] = useState(state.selectedAssetId || state.assets[0].id);
  const [activeTab, setActiveTab] = useState("observations");

  const selected = getAsset(inspectedId) || state.assets[0];
  const selectedStatus = getAssetStatus(selected);

  const summary = useMemo(() => {
    const stale = state.assets.filter((a) => a.observedMins > a.freshnessMins).length;
    const volDrop = state.assets.filter((a) => a.actualVolume < a.dailyVolume * 0.8).length;
    const schemaBreak = state.assets.filter((a) => a.missing.length > 0).length;
    const distSpike = state.assets.filter((a) => a.delayedCount > 40).length;
    return { stale, volDrop, schemaBreak, distSpike };
  }, [state.assets]);

  const historyEvents = useMemo(() => {
    return state.audit.filter((e) => {
      const t = String(e.type).toLowerCase();
      return t.includes("anomaly") || t.includes("root-cause") || t.includes("impact") || t.includes("trust");
    });
  }, [state.audit]);

  const freshOk = selected.observedMins <= selected.freshnessMins;
  const freshPct = Math.min(100, Math.round((selected.freshnessMins / Math.max(1, selected.observedMins)) * 100));
  const volOk = selected.actualVolume >= selected.dailyVolume * 0.8;
  const volPct = Math.min(100, Math.round((selected.actualVolume / Math.max(1, selected.dailyVolume)) * 100));
  const schemaOk = selected.missing.length === 0;
  const distOk = selected.delayedCount <= 40;
  const distPct = Math.min(100, Math.round((selected.delayedCount / 100) * 100));

  return (
    <div className="qual-root">
      <style>{QUALITY_STYLES}</style>

      <PageHeader
        eyebrow="OBSERVE"
        title="Data Quality & Operational Monitoring"
        subtitle="Compare expected baselines against live observations across freshness, volume, schema, and value distributions."
        actions={
          <button
            className="btn"
            style={{ background: "linear-gradient(135deg, #005f73, #0a9396)" }}
            onClick={() => setScreen("incidents")}
          >
            View Incidents →
          </button>
        }
      />

      <WorkflowBar active="quality" />

      {/* INJECT DEMO INCIDENT BAR */}
      <section className="qual-inject-hero">
        <div className="qual-inject-inner">
          <div className="row" style={{ marginBottom: 14, flexWrap: "wrap" }}>
            <div>
              <span className="qual-pill-live">
                <span className="qual-dot" />
                DEMO CONTROL · REPRODUCIBLE ANOMALY
              </span>
              <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 18 }}>
                Inject Demo Incident
              </h2>
              <div style={{ fontSize: 11.5, color: "#d5f4f1" }}>
                Apply a failure scenario to shared state. It updates monitoring, root-cause diagnosis, impact, trust, and audit history.
              </div>
            </div>
          </div>

          <div className="grid grid-3" style={{ alignItems: "end" }}>
            <label className="field" style={{ color: "#e9d8a6" }}>
              Incident preset
              <select
                className="select"
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
                style={{ borderColor: "#94d2bd", color: "#003844" }}
              >
                {PRESETS.map(([id, label, detail]) => (
                  <option key={id} value={id}>
                    {label} — {detail}
                  </option>
                ))}
              </select>
            </label>

            <label className="field" style={{ color: "#e9d8a6" }}>
              Affected asset
              <select
                className="select"
                value={targetAssetId}
                onChange={(e) => setTargetAssetId(e.target.value)}
                style={{ borderColor: "#94d2bd", color: "#003844" }}
              >
                {state.assets.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.department})
                  </option>
                ))}
              </select>
            </label>

            <button
              className="btn qual-glow-btn"
              onClick={() => injectIncident(preset, targetAssetId)}
            >
              ⚡ Inject Demo Incident
            </button>
          </div>
        </div>
      </section>

      {/* 4 QUALITY SIGNAL KPI CARDS */}
      <section className="qual-kpi-grid">
        <div className="qual-kpi" style={{ borderTop: "4px solid #ee9b00" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Freshness Alerts
          </div>
          <div className="qual-kpi-num" style={{ color: summary.stale > 0 ? "#ca6702" : "#0a9396" }}>
            {summary.stale}
          </div>
          <div className="small-muted">Datasets past update SLA</div>
        </div>

        <div className="qual-kpi" style={{ borderTop: "4px solid #ae2012" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Volume Drops
          </div>
          <div className="qual-kpi-num" style={{ color: summary.volDrop > 0 ? "#ae2012" : "#0a9396" }}>
            {summary.volDrop}
          </div>
          <div className="small-muted">Below 80% of daily baseline</div>
        </div>

        <div className="qual-kpi" style={{ borderTop: "4px solid #005f73" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Schema Breaks
          </div>
          <div className="qual-kpi-num" style={{ color: summary.schemaBreak > 0 ? "#ae2012" : "#0a9396" }}>
            {summary.schemaBreak}
          </div>
          <div className="small-muted">Missing expected columns</div>
        </div>

        <div className="qual-kpi" style={{ borderTop: "4px solid #0a9396" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Distribution Spikes
          </div>
          <div className="qual-kpi-num" style={{ color: summary.distSpike > 0 ? "#ca6702" : "#0a9396" }}>
            {summary.distSpike}
          </div>
          <div className="small-muted">Delayed-vessel count over 40</div>
        </div>
      </section>

      {/* TABS: LIVE OBSERVATIONS / HISTORICAL LOG */}
      <div className="qual-tabs">
        <button
          type="button"
          className={`qual-tab ${activeTab === "observations" ? "active" : ""}`} onClick={() => setActiveTab("observations")} > 1. Live Quality Observations </button> <button type="button" className={`qual-tab ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          2. Historical Quality Alerts ({historyEvents.length})
        </button>
      </div>

      {activeTab === "observations" && (
        <div className="grid grid-2" style={{ marginBottom: 15, alignItems: "start" }}>
          <section className="qual-panel-teal">
            <div className="card-head">
              <div>
                <h2 className="card-title" style={{ color: "#005f73" }}>
                  Expected vs. Actual Matrix
                </h2>
                <div className="card-hint">
                  Click any row to inspect its 4 quality checks on the right.
                </div>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Dataset</th>
                    <th>Freshness</th>
                    <th>Volume</th>
                    <th>Schema</th>
                    <th>Delayed</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {state.assets.map((item) => {
                    const isSel = item.id === selected.id;
                    return (
                      <tr
                        key={item.id}
                        className={`qual-row-btn ${isSel ? "qual-row-selected" : ""}`} onClick={() => setInspectedId(item.id)} > <td> <strong style={{ color: "#005f73" }}>{item.name}</strong> <div className="table-sub">{item.department}</div> </td> <td> {relativeMins(item.observedMins)} <div className="table-sub">SLA ≤ {item.freshnessMins}m</div> </td> <td> {item.actualVolume.toLocaleString()} / {item.dailyVolume.toLocaleString()} <div className="table-sub"> {item.actualVolume < item.dailyVolume * 0.8 ? "Volume drop" : "Normal"} </div> </td> <td> {item.missing.length > 0 ? ( <span style={{ color: "#ae2012", fontWeight: 700 }}> Missing {item.missing.join(", ")} </span> ) : ( "OK" )} </td> <td> {item.delayedCount > 40 ? ( <span style={{ color: "#ca6702", fontWeight: 700 }}> {item.delayedCount} (spike) </span> ) : ( item.delayedCount )} </td> <td> <Badge value={getAssetStatus(item)} /> </td> </tr> ); })} </tbody> </table> </div> </section>  <section className="qual-panel-sand"> <div className="card-head"> <div> <h2 className="card-title" style={{ color: "#005f73" }}> Selected Observation </h2> <div className="card-hint"> Baseline comparison for <strong>{selected.name}</strong> </div> </div> <Badge value={selectedStatus} /> </div>  <div className="grid grid-2" style={{ gap: 10 }}> <div className="qual-dim"> <div className="dimension-title"> <span>Freshness</span> <Badge value={freshOk ? "Healthy" : "Warning"} /> </div> <div className="small-muted"> Expected ≤ {selected.freshnessMins}m · Observed {relativeMins(selected.observedMins)} </div> <div className="qual-bar"> <span style={{ width: `${freshPct}%`,
                      background: freshOk
                        ? "linear-gradient(90deg, #0a9396, #94d2bd)"
                        : "linear-gradient(90deg, #ee9b00, #e9d8a6)"
                    }}
                  />
                </div>
              </div>

              <div className="qual-dim">
                <div className="dimension-title">
                  <span>Volume</span>
                  <Badge value={volOk ? "Healthy" : "Critical"} />
                </div>
                <div className="small-muted">
                  {selected.actualVolume.toLocaleString()} / {selected.dailyVolume.toLocaleString()} rows ({volPct}%)
                </div>
                <div className="qual-bar">
                  <span
                    style={{
                      width: `${volPct}\%`, background: volOk ? "linear-gradient(90deg, #005f73, #0a9396)" : "linear-gradient(90deg, #ae2012, #ee9b00)" }} /> </div> </div>  <div className="qual-dim"> <div className="dimension-title"> <span>Schema</span> <Badge value={schemaOk ? "Healthy" : "Critical"} /> </div> <div className="small-muted"> {schemaOk ? "All expected columns present" : `Missing: ${selected.missing.join(", ")}`}
                </div>
                <div className="qual-bar">
                  <span
                    style={{
                      width: schemaOk ? "100%" : "35%",
                      background: schemaOk ? "#0a9396" : "#ae2012"
                    }}
                  />
                </div>
              </div>

              <div className="qual-dim">
                <div className="dimension-title">
                  <span>Value Distribution</span>
                  <Badge value={distOk ? "Healthy" : "Warning"} />
                </div>
                <div className="small-muted">
                  {selected.delayedCount} delayed vessels (baseline ≤ 40)
                </div>
                <div className="qual-bar">
                  <span
                    style={{
                      width: `${distPct}\%`, background: distOk ? "#0a9396" : "#ca6702" }} /> </div> </div> </div>  <div className={`callout ${
                selectedStatus === "Critical"
                  ? "critical"
                  : selectedStatus === "Warning"
                    ? "warning"
                    : "info"
              }`}
              style={{ marginTop: 12 }}
            >
              <strong>Latest alert</strong>
              <br />
              {latestAlert(selected)}
            </div>

            <div className="row" style={{ marginTop: 12, flexWrap: "wrap", gap: 8 }}>
              <button
                className="btn secondary small"
                onClick={() => openAsset(selected.id)}
              >
                Inspect Lineage →
              </button>
              <button
                className="btn small"
                style={{ background: "linear-gradient(135deg, #005f73, #0a9396)" }}
                onClick={() => setScreen("incidents")}
              >
                Diagnose Root Cause →
              </button>
            </div>
          </section>
        </div>
      )}

      {activeTab === "history" && (
        <section className="qual-panel-teal">
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>
                Historical Quality Observations
              </h2>
              <div className="card-hint">
                Chronological anomaly detections and related monitoring checks
              </div>
            </div>
            <button className="link-button" style={{ color: "#005f73" }} onClick={() => setScreen("audit")}>
              Full Audit History →
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Event</th>
                  <th>Details</th>
                  <th>Dataset</th>
                  <th>Incident</th>
                </tr>
              </thead>
              <tbody>
                {historyEvents.length > 0 ? (
                  historyEvents.map((ev) => (
                    <tr key={ev.id}>
                      <td>{formatTime(ev.time)}</td>
                      <td>
                        <Badge value={ev.type} />
                      </td>
                      <td>{ev.message}</td>
                      <td>
                        {ev.assetId ? (
                          <button
                            className="asset-link"
                            style={{ color: "#005f73" }}
                            onClick={() => openAsset(ev.assetId)}
                          >
                            {getAsset(ev.assetId)?.name || ev.assetId}
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        {ev.incidentId ? (
                          <button
                            className="link-button"
                            style={{ color: "#ca6702" }}
                            onClick={() => openIncident(ev.incidentId)}
                          >
                            {ev.incidentId}
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="empty">
                      No quality history recorded yet. Inject a demo incident above to test.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}