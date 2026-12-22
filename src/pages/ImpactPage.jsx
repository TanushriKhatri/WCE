import React, { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import { formatTime, getImpactAssets, getTrustResult } from "../utils/helpers";

const ACTION_IMPACT = {
  "ASSET-PRT-002": "Potentially incorrect berth planning and arrival-slot coordination.",
  "ASSET-CRG-003": "Potentially outdated arrival alignment, manifest quantities, and cargo handoff details."
};

const IMPACT_STYLES = `
  .imp-root {
    animation: impEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.25), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.16), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(202, 103, 2, 0.08), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes impEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes impSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes impPacket {
    0% { left: 0%; opacity: 0; transform: translateY(-50%) scale(0.75); }
    20% { opacity: 1; transform: translateY(-50%) scale(1.1); }
    80% { opacity: 1; transform: translateY(-50%) scale(1); }
    100% { left: 100%; opacity: 0; transform: translateY(-50%) scale(0.75); }
  }

  @keyframes impPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  .imp-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 20px 24px;
    margin-bottom: 16px;
    color: #fff;
    background: linear-gradient(125deg, #5c2b09 0%, #ca6702 45%, #ee9b00 100%);
    border: 1px solid rgba(233, 216, 166, 0.5);
    box-shadow: 0 14px 32px rgba(202, 103, 2, 0.28);
  }

  .imp-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18), transparent);
    animation: impSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .imp-hero-inner { position: relative; z-index: 1; }

  .imp-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.28);
    border: 1px solid rgba(255, 255, 255, 0.45);
    color: #fff8e6;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
  }

  .imp-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #fff;
    animation: impPulse 2s infinite;
  }

  .imp-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .imp-kpi {
    border-radius: 14px;
    padding: 14px 16px;
    border: 1px solid rgba(148, 210, 189, 0.6);
    background: linear-gradient(160deg, #ffffff 0%, #f1faf8 100%);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    transition: transform 0.2s ease;
  }

  .imp-kpi:hover { transform: translateY(-3px); }
  .imp-kpi-num { font: 800 26px Manrope, sans-serif; margin-top: 6px; }

  .imp-stage {
    position: relative;
    overflow: hidden;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 16px;
    background: linear-gradient(130deg, #00343f 0%, #005f73 55%, #0a9396 100%);
    border: 1px solid rgba(148, 210, 189, 0.45);
    box-shadow: 0 12px 28px rgba(0, 59, 70, 0.24);
    color: #fff;
  }

  .imp-graph {
    display: flex;
    align-items: center;
    overflow-x: auto;
    padding: 10px 2px 8px;
  }

  .imp-node {
    min-width: 205px;
    flex: 1;
    border-radius: 14px;
    padding: 14px;
    text-align: left;
    border: 2px solid #ee9b00;
    background: linear-gradient(160deg, #fffdf6 0%, #fcf4de 100%);
    color: #003844;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .imp-node:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.24);
  }

  .imp-node-origin {
    border-color: #ae2012;
    background: linear-gradient(160deg, #fff5f3 0%, #fde8e4 100%);
  }

  .imp-edge {
    flex: 0 0 68px;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0 4px;
  }

  .imp-track {
    width: 100%;
    height: 4px;
    border-radius: 999px;
    background: rgba(238, 155, 0, 0.45);
    position: relative;
  }

  .imp-packet {
    position: absolute;
    top: 50%;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #ee9b00;
    box-shadow: 0 0 12px #ee9b00;
    animation: impPacket 1.8s linear infinite;
  }

  .imp-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .imp-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .imp-glow-btn {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    border: none;
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.28);
  }

  .imp-glow-btn:hover {
    box-shadow: 0 9px 22px rgba(10, 147, 150, 0.42);
  }

  @media (max-width: 960px) {
    .imp-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 600px) {
    .imp-kpi-grid { grid-template-columns: 1fr; }
  }
`;

export default function ImpactPage() {
  const {
    state,
    getAsset,
    getCurrentIncident,
    setSelectedIncidentId,
    openAsset,
    setScreen
  } = useApp();

  const current = getCurrentIncident();

  const origin = current ? getAsset(current.assetId) : null;
  const downstream = useMemo(() => {
    if (!current) return [];
    return getImpactAssets(state.assets, current.assetId);
  }, [state.assets, current]);

  const path = origin ? [origin, ...downstream] : [];

  const affectedDepts = useMemo(() => {
    const s = new Set();
    path.forEach((p) => {
      if (p) s.add(p.department);
    });
    return [...s];
  }, [path]);

  const priority = useMemo(() => {
    if (!current) return { label: "Low", score: 0, reason: "No active incident selected." };
    const sevPoints = current.severity === "Critical" ? 50 : 28;
    const hopPoints = downstream.length * 20;
    const deptPoints = affectedDepts.length * 8;
    const score = Math.min(100, sevPoints + hopPoints + deptPoints);
    const label = score >= 80 ? "High Priority" : score >= 50 ? "Medium Priority" : "Standard";
    const reason = `${current.severity} severity affecting ${downstream.length} downstream dataset(s) across ${affectedDepts.length} department(s).`;
    return { label, score, reason };
  }, [current, downstream.length, affectedDepts.length]);

  if (!current || !origin) {
    return (
      <div className="imp-root">
        <style>{IMPACT_STYLES}</style>
        <PageHeader
          eyebrow="ANALYSE IMPACT"
          title="Downstream Impact Analysis"
          subtitle="Trace how incidents may affect dependent maritime assets."
        />
        <div className="card empty">Inject or select an incident to view affected assets.</div>
      </div>
    );
  }

  return (
    <div className="imp-root">
      <style>{IMPACT_STYLES}</style>

      <PageHeader
        eyebrow="ANALYSE IMPACT"
        title="Downstream Impact Analysis"
        subtitle="Understand how far a data incident can spread across departments, reports, and operational decisions."
        actions={
          <button className="btn imp-glow-btn" onClick={() => setScreen("trust")}>
            Assess Data Trust →
          </button>
        }
      />

      <WorkflowBar active="impact" />

      {/* HERO PRIORITY & INCIDENT SWITCHER */}
      <section className="imp-hero">
        <div className="imp-hero-inner">
          <div className="row" style={{ flexWrap: "wrap", gap: 14 }}>
            <div>
              <span className="imp-live-pill">
                <span className="imp-dot" />
                {priority.label.toUpperCase()} · BLAST RADIUS SCORE {priority.score}/100
              </span>
              <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 20 }}>
                {current.id} · {origin.name}
              </h2>
              <div style={{ fontSize: 12, color: "#fff4d6" }}>
                {priority.reason}
              </div>
            </div>

            <div style={{ minWidth: 260 }}>
              <label className="field" style={{ color: "#fff8e6" }}>
                Switch Incident
                <select
                  className="select"
                  value={current.id}
                  onChange={(e) => setSelectedIncidentId(e.target.value)}
                  style={{ borderColor: "#e9d8a6", color: "#003844", fontWeight: 700 }}
                >
                  {state.incidents.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.id} · {item.type}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* KPI STRIP */}
      <section className="imp-kpi-grid">
        <div className="imp-kpi" style={{ borderTop: "4px solid #ae2012" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Incident Source
          </div>
          <div className="imp-kpi-num" style={{ fontSize: 16, color: "#ae2012" }}>
            {origin.name}
          </div>
          <div className="small-muted">{origin.department}</div>
        </div>

        <div className="imp-kpi" style={{ borderTop: "4px solid #ee9b00" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Affected Dependents
          </div>
          <div className="imp-kpi-num" style={{ color: "#ca6702" }}>
            {downstream.length}
          </div>
          <div className="small-muted">Downstream datasets at risk</div>
        </div>

        <div className="imp-kpi" style={{ borderTop: "4px solid #005f73" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Departments Impacted
          </div>
          <div className="imp-kpi-num" style={{ color: "#005f73" }}>
            {affectedDepts.length}
          </div>
          <div className="small-muted">{affectedDepts.join(", ")}</div>
        </div>

        <div className="imp-kpi" style={{ borderTop: "4px solid #0a9396" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Priority Level
          </div>
          <div className="imp-kpi-num" style={{ fontSize: 19, color: "#0a9396" }}>
            {priority.label}
          </div>
          <div className="small-muted">Score {priority.score}/100</div>
        </div>
      </section>

      {/* ANIMATED IMPACT PROPAGATION GRAPH */}
      <section className="imp-stage">
        <div className="card-head" style={{ marginBottom: 10 }}>
          <div>
            <h2 style={{ margin: 0, color: "#fff", fontSize: 16 }}>
              Upstream-to-Downstream Impact Path
            </h2>
            <div style={{ fontSize: 11, color: "#d5f4f1", marginTop: 2 }}>
              Detected at {formatTime(current.detectedAt)} · Amber nodes are potentially affected downstream
            </div>
          </div>
          <Badge value={current.severity} />
        </div>

        <div className="imp-graph">
          {path.map((item, idx) => (
            <React.Fragment key={item.id}>
              <button
                type="button"
                className={`imp-node ${idx === 0 ? "imp-node-origin" : ""}`}
                onClick={() => openAsset(item.id)}
              >
                <div className="row">
                  <Badge value={idx === 0 ? "Critical" : "Potentially Affected"} />
                  <span className="small-muted" style={{ fontWeight: 700 }}>
                    {idx === 0 ? "Source" : `Hop ${idx}`}
                  </span>
                </div>
                <strong style={{ display: "block", marginTop: 8, color: "#005f73", fontSize: 13 }}>
                  {item.name}
                </strong>
                <div className="small-muted">{item.department} · {item.owner}</div>
                <div className="small-muted" style={{ marginTop: 4, fontWeight: 700, color: "#ca6702" }}>
                  Trust: {getTrustResult(item, state.purpose).score}/100
                </div>
              </button>

              {idx < path.length - 1 && (
                <div className="imp-edge">
                  <div className="imp-track">
                    <span className="imp-packet" />
                  </div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* AFFECTED ASSETS TABLE */}
      <section className="imp-panel-teal" style={{ marginBottom: 14 }}>
        <div className="card-head">
          <div>
            <h2 className="card-title" style={{ color: "#005f73" }}>
              Affected Assets & Operational Impact
            </h2>
            <div className="card-hint">
              Potential impacts are inferred from declared lineage and should be confirmed with each data owner.
            </div>
          </div>
          <span
            className="status"
            style={{ background: "#fef4dc", borderColor: "#ee9b00", color: "#9a3412" }}
          >
            {downstream.length} downstream dependent{downstream.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Asset / Department</th>
                <th>Owner</th>
                <th>Distance</th>
                <th>Status</th>
                <th>Possible Operational Impact</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {downstream.length > 0 ? (
                downstream.map((item, i) => (
                  <tr key={item.id}>
                    <td>
                      <button
                        className="asset-link"
                        style={{ color: "#005f73" }}
                        onClick={() => openAsset(item.id)}
                      >
                        {item.name}
                      </button>
                      <div className="table-sub">{item.department}</div>
                    </td>
                    <td>{item.owner}</td>
                    <td>
                      <span className="code">Hop {i + 1}</span>
                    </td>
                    <td>
                      <Badge value="Potentially Affected" />
                    </td>
                    <td>
                      {ACTION_IMPACT[item.id] ||
                        "Downstream report may be based on stale or incomplete upstream data."}
                    </td>
                    <td className="small-muted">
                      Registered lineage traces this asset to incident source {origin.name}.
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ padding: 18 }}>
                    <div className="row" style={{ flexWrap: "wrap", gap: 12 }}>
                      <div>
                        <strong style={{ color: "#005f73" }}>
                          {origin.name} is a standalone / Vessel Readiness input.
                        </strong>
                        <div className="small-muted" style={{ marginTop: 3 }}>
                          No direct downstream pipeline reports are registered under this dataset yet. To walk through
                          the full multi-hop demo impact chain, switch to the Vessel & Voyage Data feed.
                        </div>
                      </div>
                      <button
                        className="btn imp-glow-btn small"
                        onClick={() => {
                          const vesselInc = state.incidents.find((i) => i.assetId === "ASSET-VES-001");
                          if (vesselInc) {
                            setSelectedIncidentId(vesselInc.id);
                          } else {
                            openAsset("ASSET-VES-001");
                          }
                        }}
                      >
                        View Vessel → Port → Cargo Chain →
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="imp-panel-sand" style={{ marginBottom: 14 }}>
        <strong style={{ color: "#7a4400" }}>Operational Caution</strong>
        <div className="small-muted" style={{ marginTop: 4, color: "#5c3b00" }}>
          These are potential impacts based on declared dependencies. Confirm with responsible owners ({affectedDepts.join(", ")}) before adjusting berth schedules or cargo operations.
        </div>
      </div>

      <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
        <span className="small-muted">
          Source: <strong>{origin.name}</strong> · {downstream.length} downstream dataset(s) potentially affected.
        </span>
        <button className="btn imp-glow-btn" onClick={() => setScreen("trust")}>
          Continue to Data Trust Assessment →
        </button>
      </div>
    </div>
  );
}