import React, { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import {
  formatTime,
  getAssetStatus,
  getTrustResult,
  relativeMins
} from "../utils/helpers";

const LINEAGE_HISTORY = [
  {
    id: "LH-01",
    date: "2026-12-21 18:10",
    change: "Pipeline v2 active",
    detail: "fleetops-voyage-to-berth-v2 added real-time ETA reconciliation between Vessel & Voyage Data and Port & Berth Schedule.",
    type: "Healthy"
  },
  {
    id: "LH-02",
    date: "2026-12-19 11:45",
    change: "Downstream dependency linked",
    detail: "Cargo Operations Report connected to Port & Berth Schedule via port-call-to-cargo-reconciliation.",
    type: "Neutral"
  },
  {
    id: "LH-03",
    date: "2026-12-14 09:20",
    change: "Readiness inputs registered",
    detail: "Maintenance Records and Compliance Records tagged as future Vessel Readiness upstream feeds.",
    type: "Healthy"
  }
];

const LINEAGE_STYLES = `
  .lin-root {
    animation: linEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.28), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(10, 147, 150, 0.14), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes linEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes linSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes linPacket {
    0% { left: 0%; opacity: 0; transform: translateY(-50%) scale(0.7); }
    20% { opacity: 1; transform: translateY(-50%) scale(1.1); }
    80% { opacity: 1; transform: translateY(-50%) scale(1); }
    100% { left: 100%; opacity: 0; transform: translateY(-50%) scale(0.7); }
  }

  @keyframes linPulseBorder {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.45), 0 10px 24px rgba(0, 95, 115, 0.18); }
    50% { box-shadow: 0 0 0 6px rgba(238, 155, 0, 0), 0 12px 28px rgba(10, 147, 150, 0.28); }
  }

  @keyframes linFloat {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-4px); }
  }

  /* HERO GRAPH STAGE */
  .lin-stage {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 22px 24px;
    margin-bottom: 16px;
    background: linear-gradient(130deg, #00343f 0%, #005f73 48%, #0a9396 100%);
    border: 1px solid rgba(148, 210, 189, 0.48);
    box-shadow: 0 16px 36px rgba(0, 59, 70, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.2);
    color: #fff;
  }

  .lin-stage::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 35%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(233, 216, 166, 0.14), transparent);
    animation: linSheen 7s ease-in-out infinite;
    pointer-events: none;
  }

  .lin-stage-head {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 18px;
  }

  .lin-pill-group {
    display: inline-flex;
    gap: 6px;
    background: rgba(0, 38, 46, 0.5);
    border: 1px solid rgba(148, 210, 189, 0.4);
    border-radius: 999px;
    padding: 4px;
  }

  .lin-pill {
    border: 0;
    background: transparent;
    color: #dff5f1;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 700;
    transition: all 0.2s ease;
  }

  .lin-pill.active {
    background: #ee9b00;
    color: #002b36;
    box-shadow: 0 4px 12px rgba(238, 155, 0, 0.4);
  }

  .lin-graph-row {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 0;
    overflow-x: auto;
    padding: 10px 4px 14px;
  }

  .lin-node {
    flex: 1;
    min-width: 195px;
    border-radius: 14px;
    padding: 15px;
    text-align: left;
    border: 2px solid rgba(148, 210, 189, 0.5);
    background: linear-gradient(160deg, rgba(255, 255, 255, 0.96) 0%, #eef9f6 100%);
    color: #003844;
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease, opacity 0.22s ease;
    cursor: pointer;
    position: relative;
  }

  .lin-node:hover {
    transform: translateY(-5px);
    box-shadow: 0 12px 26px rgba(0, 0, 0, 0.25), 0 0 16px rgba(148, 210, 189, 0.45);
    border-color: #e9d8a6;
  }

  .lin-node.selected {
    border-color: #ee9b00;
    background: linear-gradient(160deg, #fffdf5 0%, #fcf4de 100%);
    animation: linPulseBorder 2.4s infinite;
  }

  .lin-node.dimmed {
    opacity: 0.42;
  }

  .lin-node-title {
    font: 800 13.5px Manrope, sans-serif;
    color: #005f73;
    margin: 8px 0 3px;
    display: block;
  }

  .lin-node-sub {
    font-size: 10.5px;
    color: #475569;
    display: block;
  }

  .lin-node-role {
    display: inline-block;
    margin-top: 8px;
    font-size: 9px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 3px 7px;
    border-radius: 6px;
    background: #dff5f0;
    color: #005f73;
  }

  .lin-edge {
    flex: 0 0 74px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    padding: 0 4px;
  }

  .lin-track {
    width: 100%;
    height: 4px;
    border-radius: 999px;
    background: rgba(148, 210, 189, 0.45);
    position: relative;
    overflow: visible;
  }

  .lin-packet {
    position: absolute;
    top: 50%;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #ee9b00;
    box-shadow: 0 0 12px #ee9b00, 0 0 4px #fff;
    animation: linPacket 2.1s linear infinite;
  }

  .lin-packet.delay {
    animation-delay: 1.05s;
    background: #94d2bd;
    box-shadow: 0 0 10px #94d2bd;
  }

  .lin-edge-label {
    font-size: 9px;
    color: #e9d8a6;
    font-weight: 700;
    margin-top: 7px;
    white-space: nowrap;
  }

  /* SECONDARY READINESS NODES */
  .lin-secondary-row {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px dashed rgba(148, 210, 189, 0.4);
  }

  .lin-sec-node {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 11px 14px;
    border-radius: 12px;
    border: 1px solid rgba(148, 210, 189, 0.45);
    background: rgba(0, 42, 50, 0.45);
    color: #fff;
    text-align: left;
    transition: all 0.2s ease;
    cursor: pointer;
  }

  .lin-sec-node:hover, .lin-sec-node.selected {
    background: rgba(238, 155, 0, 0.22);
    border-color: #ee9b00;
    transform: translateY(-2px);
  }

  /* TINTED PANELS & TABS */
  .lin-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .lin-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .lin-tabs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
    padding: 6px;
    border-radius: 13px;
    background: #e2f2ee;
    border: 1px solid #94d2bd;
  }

  .lin-tab {
    flex: 1;
    min-width: 140px;
    padding: 9px 12px;
    border-radius: 9px;
    border: 0;
    background: transparent;
    color: #005f73;
    font-size: 12px;
    font-weight: 800;
    transition: all 0.2s ease;
  }

  .lin-tab.active {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    box-shadow: 0 6px 14px rgba(0, 95, 115, 0.28);
  }

  .lin-kv {
    background: rgba(255, 255, 255, 0.85);
    border: 1px solid rgba(0, 95, 115, 0.14);
    border-radius: 11px;
    padding: 10px 12px;
    font-size: 11.5px;
    transition: transform 0.18s ease;
  }

  .lin-kv:hover {
    transform: translateX(3px);
  }

  .lin-glow-btn {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    border: none;
    box-shadow: 0 5px 14px rgba(0, 95, 115, 0.28);
  }

  .lin-glow-btn:hover {
    box-shadow: 0 8px 20px rgba(10, 147, 150, 0.42);
    transform: translateY(-1px);
  }

  .lin-timeline {
    border-left: 3px solid #0a9396;
    padding-left: 16px;
    display: grid;
    gap: 12px;
  }

  .lin-tl-item {
    position: relative;
    background: rgba(255, 255, 255, 0.88);
    border: 1px solid rgba(148, 210, 189, 0.6);
    border-radius: 11px;
    padding: 11px 14px;
    animation: linFloat 6s ease-in-out infinite;
  }

  .lin-tl-item::before {
    content: "";
    position: absolute;
    left: -23px;
    top: 14px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: #ee9b00;
    border: 2px solid #fff;
    box-shadow: 0 0 0 2px #0a9396;
  }

  @media (max-width: 820px) {
    .lin-secondary-row { grid-template-columns: 1fr; }
  }
`;

export default function LineagePage() {
  const { state, getAsset, openAsset, setScreen } = useApp();
  const [focusMode, setFocusMode] = useState("all");
  const [activeTab, setActiveTab] = useState("schema");

  const selected = getAsset(state.selectedAssetId) || state.assets[2];
  const vessel = getAsset("ASSET-VES-001");
  const port = getAsset("ASSET-PRT-002");
  const cargo = getAsset("ASSET-CRG-003");
  const maint = getAsset("ASSET-MNT-004");
  const comp = getAsset("ASSET-CMP-005");

  const trust = getTrustResult(selected, state.purpose);
  const status = getAssetStatus(selected);

  const getAncestors = (assetId, visited = new Set()) => {
    const item = getAsset(assetId);
    if (!item) return visited;
    item.upstream.forEach((upId) => {
      if (!visited.has(upId)) {
        visited.add(upId);
        getAncestors(upId, visited);
      }
    });
    return visited;
  };

  const getDescendants = (assetId, visited = new Set()) => {
    const item = getAsset(assetId);
    if (!item) return visited;
    item.downstream.forEach((downId) => {
      if (!visited.has(downId)) {
        visited.add(downId);
        getDescendants(downId, visited);
      }
    });
    return visited;
  };

  const isHighlighted = (nodeId) => {
    if (focusMode === "all") return true;
    if (nodeId === selected.id) return true;
    if (focusMode === "upstream") return getAncestors(selected.id).has(nodeId);
    if (focusMode === "downstream") return getDescendants(selected.id).has(nodeId);
    return true;
  };

  const connectedDepts = useMemo(() => {
    const names = selected.upstream
      .concat(selected.downstream)
      .map((id) => getAsset(id)?.department)
      .filter(Boolean);
    return [...new Set([selected.department, ...names])];
  }, [selected, getAsset]);

  return (
    <div className="lin-root">
      <style>{LINEAGE_STYLES}</style>

      <PageHeader
        eyebrow="CONNECT"
        title="Asset Details & Data Lineage"
        subtitle="See how maritime data flows across departments, trace upstream sources and downstream reports, and inspect full metadata."
        actions={
          <button className="btn lin-glow-btn" onClick={() => setScreen("quality")}>
            Monitor Quality →
          </button>
        }
      />

      <WorkflowBar active="lineage" />

      {/* INTERACTIVE ANIMATED LINEAGE GRAPH */}
      <section className="lin-stage">
        <div className="lin-stage-head">
          <div>
            <h2 style={{ margin: 0, color: "#fff", fontSize: 16 }}>
              Interactive Data Flow Graph
            </h2>
            <div style={{ fontSize: 11, color: "#d5f4f1", marginTop: 3 }}>
              Live packets show data movement between departments. Click any node to inspect it.
            </div>
          </div>

          <div className="lin-pill-group">
            {[
              ["all", "All Connections"],
              ["upstream", "Upstream Only"],
              ["downstream", "Downstream Only"]
            ].map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                className={`lin-pill ${focusMode === mode ? "active" : ""}`}
                onClick={() => setFocusMode(mode)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="lin-graph-row">
          {/* Vessel Node */}
          <button
            type="button"
            className={`lin-node ${selected.id === vessel.id ? "selected" : ""} ${!isHighlighted(vessel.id) ? "dimmed" : ""}`}
            onClick={() => openAsset(vessel.id)}
          >
            <div className="row">
              <Badge value={getAssetStatus(vessel)} />
              <span className="code">{vessel.id}</span>
            </div>
            <span className="lin-node-title">{vessel.name}</span>
            <span className="lin-node-sub">
              {vessel.department} · {vessel.source}
            </span>
            <span className="lin-node-role">Upstream Source</span>
          </button>

          {/* Animated Edge 1 */}
          <div className="lin-edge">
            <div className="lin-track">
              <span className="lin-packet" />
              <span className="lin-packet delay" />
            </div>
            <span className="lin-edge-label">AIS → Berth</span>
          </div>

          {/* Port Node */}
          <button
            type="button"
            className={`lin-node ${selected.id === port.id ? "selected" : ""} ${!isHighlighted(port.id) ? "dimmed" : ""}`}
            onClick={() => openAsset(port.id)}
          >
            <div className="row">
              <Badge value={getAssetStatus(port)} />
              <span className="code">{port.id}</span>
            </div>
            <span className="lin-node-title">{port.name}</span>
            <span className="lin-node-sub">
              {port.department} · {port.source}
            </span>
            <span className="lin-node-role">Dependent Dataset</span>
          </button>

          {/* Animated Edge 2 */}
          <div className="lin-edge">
            <div className="lin-track">
              <span className="lin-packet" />
              <span className="lin-packet delay" />
            </div>
            <span className="lin-edge-label">Berth → Cargo</span>
          </div>

          {/* Cargo Node */}
          <button
            type="button"
            className={`lin-node ${selected.id === cargo.id ? "selected" : ""} ${!isHighlighted(cargo.id) ? "dimmed" : ""}`}
            onClick={() => openAsset(cargo.id)}
          >
            <div className="row">
              <Badge value={getAssetStatus(cargo)} />
              <span className="code">{cargo.id}</span>
            </div>
            <span className="lin-node-title">{cargo.name}</span>
            <span className="lin-node-sub">
              {cargo.department} · {cargo.source}
            </span>
            <span className="lin-node-role">Downstream Report</span>
          </button>
        </div>

        {/* Vessel Readiness Auxiliary Inputs */}
        <div className="lin-secondary-row">
          <button
            type="button"
            className={`lin-sec-node ${selected.id === maint.id ? "selected" : ""}`} onClick={() => openAsset(maint.id)} > <div> <strong style={{ fontSize: 12.5 }}>{maint.name}</strong> <div style={{ fontSize: 10, color: "#d5f4f1" }}> {maint.department} · Vessel Readiness Input </div> </div> <Badge value={getAssetStatus(maint)} /> </button>  <button type="button" className={`lin-sec-node ${selected.id === comp.id ? "selected" : ""}`}
            onClick={() => openAsset(comp.id)}
          >
            <div>
              <strong style={{ fontSize: 12.5 }}>{comp.name}</strong>
              <div style={{ fontSize: 10, color: "#d5f4f1" }}>
                {comp.department} · Safety Certificate Input
              </div>
            </div>
            <Badge value={getAssetStatus(comp)} />
          </button>
        </div>
      </section>

      {/* SELECTED ASSET DETAILS + RELATIONSHIP SUMMARY */}
      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <section className="lin-panel-teal">
          <div className="card-head">
            <div>
              <span className="code" style={{ background: "#dff5f0", color: "#005f73" }}>
                {selected.id}
              </span>
              <h2 style={{ margin: "6px 0 4px", color: "#005f73" }}>{selected.name}</h2>
              <div className="card-hint">{selected.description}</div>
            </div>
            <Badge value={status} />
          </div>

          <div className="grid grid-2" style={{ gap: 8 }}>
            <div className="lin-kv">
              <div className="small-muted">Department</div>
              <strong style={{ color: "#005f73" }}>{selected.department}</strong>
            </div>
            <div className="lin-kv">
              <div className="small-muted">Responsible Owner</div>
              <strong style={{ color: "#005f73" }}>{selected.owner}</strong>
            </div>
            <div className="lin-kv">
              <div className="small-muted">Source / Format</div>
              <strong>{selected.source}</strong> · {selected.format}
            </div>
            <div className="lin-kv">
              <div className="small-muted">Last Updated</div>
              <strong>{relativeMins(selected.observedMins)}</strong> ({formatTime(selected.lastUpdated)})
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            {selected.terms.map((term) => (
              <span
                key={term}
                className="tag"
                style={{ background: "#dff5f0", color: "#005f73", border: "1px solid #94d2bd" }}
              >
                {term}
              </span>
            ))}
          </div>
        </section>

        <section className="lin-panel-sand">
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>
                Trust & Relationship Summary
              </h2>
              <div className="card-hint">
                Connected teams, upstream origins, and downstream impact
              </div>
            </div>
            <Badge value={trust.label} />
          </div>

          <div className="stack" style={{ gap: 8 }}>
            <div className="lin-kv">
              <div className="row">
                <span className="small-muted">Trust for {state.purpose}</span>
                <strong style={{ color: "#005f73" }}>{trust.score}/100</strong>
              </div>
            </div>
            <div className="lin-kv">
              <div className="small-muted">Upstream Source(s)</div>
              <strong>
                {selected.upstream.length > 0
                  ? selected.upstream.map((id, i) => (
                      <React.Fragment key={id}>
                        <button
                          className="asset-link"
                          style={{ color: "#005f73" }}
                          onClick={() => openAsset(id)}
                        >
                          {getAsset(id)?.name}
                        </button>
                        {i < selected.upstream.length - 1 ? ", " : ""}
                      </React.Fragment>
                    ))
                  : "Origin source system (no upstream dataset)"}
              </strong>
            </div>
            <div className="lin-kv">
              <div className="small-muted">Downstream Dependent(s)</div>
              <strong>
                {selected.downstream.length > 0
                  ? selected.downstream.map((id, i) => (
                      <React.Fragment key={id}>
                        <button
                          className="asset-link"
                          style={{ color: "#ca6702" }}
                          onClick={() => openAsset(id)}
                        >
                          {getAsset(id)?.name}
                        </button>
                        {i < selected.downstream.length - 1 ? ", " : ""}
                      </React.Fragment>
                    ))
                  : "Final operational report"}
              </strong>
            </div>
            <div className="lin-kv">
              <div className="small-muted">Pipeline & Connected Departments</div>
              <div style={{ marginTop: 4 }}>
                <span className="code">{selected.pipeline}</span>{" "}
                {connectedDepts.map((dept) => (
                  <span
                    key={dept}
                    className="tag"
                    style={{ background: "#fef4dc", color: "#9a3412", border: "1px solid #ee9b00" }}
                  >
                    {dept}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* TABS: TECHNICAL SCHEMA / HISTORICAL LINEAGE CHANGES */}
      <div className="lin-tabs">
        <button
          type="button"
          className={`lin-tab ${activeTab === "schema" ? "active" : ""}`} onClick={() => setActiveTab("schema")} > 1. Technical Schema ({selected.columns.length} columns) </button> <button type="button" className={`lin-tab ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          2. Lineage Change History
        </button>
      </div>

      {activeTab === "schema" && (
        <section className="lin-panel-teal">
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>
                Schema & Column Verification
              </h2>
              <div className="card-hint">
                Daily volume: {selected.actualVolume.toLocaleString()} /{" "}
                {selected.dailyVolume.toLocaleString()} records
              </div>
            </div>
            <button
              className="btn secondary small"
              onClick={() => setScreen("quality")}
            >
              Open Quality Checks →
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Data Type</th>
                  <th>Schema Status</th>
                </tr>
              </thead>
              <tbody>
                {selected.columns.map(([name, type]) => (
                  <tr key={name}>
                    <td>
                      <span className="code">{name}</span>
                    </td>
                    <td>{type}</td>
                    <td>
                      <Badge value={selected.missing.includes(name) ? "Missing" : "Verified"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "history" && (
        <section className="lin-panel-sand">
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>
                Historical Lineage Changes
              </h2>
              <div className="card-hint">
                Recent pipeline and dependency updates across the enterprise
              </div>
            </div>
          </div>
          <div className="lin-timeline">
            {LINEAGE_HISTORY.map((entry) => (
              <div className="lin-tl-item" key={entry.id}>
                <div className="row">
                  <strong style={{ color: "#005f73" }}>{entry.change}</strong>
                  <Badge value={entry.type} />
                </div>
                <div className="small-muted" style={{ marginTop: 4 }}>
                  {entry.detail}
                </div>
                <div className="small-muted" style={{ marginTop: 4, fontWeight: 700, color: "#ca6702" }}>
                  {entry.date}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}