import React, { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import { formatTime, getRootCauses, relativeMins } from "../utils/helpers";

const INCIDENT_STYLES = `
  .inc-root {
    animation: incEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.25), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(174, 32, 18, 0.08), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes incEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes incSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes incPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  @keyframes incBar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  .inc-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 20px 24px;
    margin-bottom: 16px;
    color: #fff;
    background: linear-gradient(125deg, #4b150e 0%, #9b2226 38%, #ca6702 78%, #ee9b00 100%);
    border: 1px solid rgba(233, 216, 166, 0.48);
    box-shadow: 0 14px 32px rgba(155, 34, 38, 0.25);
  }

  .inc-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.16), transparent);
    animation: incSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .inc-hero-inner { position: relative; z-index: 1; }

  .inc-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.32);
    border: 1px solid rgba(233, 216, 166, 0.55);
    color: #e9d8a6;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
  }

  .inc-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: incPulse 2s infinite;
  }

  .inc-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .inc-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .inc-panel-coral {
    background: linear-gradient(155deg, #fdece7 0%, #fff8f6 100%);
    border: 1px solid #f2b4a5;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(174, 32, 18, 0.08);
  }

  .inc-kv {
    background: rgba(255, 255, 255, 0.88);
    border: 1px solid rgba(0, 95, 115, 0.14);
    border-radius: 11px;
    padding: 10px 12px;
    font-size: 11.5px;
  }

  .inc-cause {
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(148, 210, 189, 0.65);
    border-radius: 14px;
    padding: 15px;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .inc-cause:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(0, 95, 115, 0.12);
  }

  .inc-cause-top {
    border: 2px solid #ee9b00;
    background: linear-gradient(145deg, #fffdf7 0%, #fef4dc 100%);
    box-shadow: 0 8px 22px rgba(238, 155, 0, 0.18);
  }

  .inc-rank {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-grid;
    place-items: center;
    font-weight: 800;
    font-size: 12px;
    flex: 0 0 auto;
  }

  .inc-bar {
    height: 8px;
    border-radius: 999px;
    background: rgba(0, 95, 115, 0.12);
    overflow: hidden;
    margin-top: 6px;
  }

  .inc-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    transform-origin: left center;
    animation: incBar 0.75s ease-out both;
  }

  .inc-chain {
    display: flex;
    align-items: center;
    gap: 10px;
    overflow-x: auto;
    padding: 10px 2px 6px;
  }

  .inc-chain-node {
    min-width: 170px;
    padding: 10px 12px;
    border-radius: 11px;
    background: #fff;
    border: 1px solid #94d2bd;
    font-size: 11px;
  }

  .inc-glow-btn {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    border: none;
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.28);
  }

  .inc-glow-btn:hover {
    box-shadow: 0 9px 22px rgba(10, 147, 150, 0.42);
  }
`;

export default function IncidentsPage() {
  const {
    state,
    getAsset,
    getCurrentIncident,
    setSelectedIncidentId,
    openAsset,
    setScreen
  } = useApp();

  const current = getCurrentIncident();

  const causes = useMemo(() => {
    if (!current) return [];
    return getRootCauses(state.assets, current);
  }, [state.assets, current]);

  const evidenceChain = useMemo(() => {
    if (!current) return [];
    const chain = [];
    let cursor = getAsset(current.assetId);
    const seen = new Set();
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      chain.unshift(cursor);
      cursor = cursor.upstream && cursor.upstream.length > 0 ? getAsset(cursor.upstream[0]) : null;
    }
    return chain;
  }, [current, getAsset]);

  if (!current) {
    return (
      <div className="inc-root">
        <style>{INCIDENT_STYLES}</style>
        <PageHeader
          eyebrow="DIAGNOSE"
          title="Incident & Root-Cause Analysis"
          subtitle="Evidence-led anomaly investigation."
        />
        <div className="card empty">No incidents to investigate right now.</div>
      </div>
    );
  }

  const target = getAsset(current.assetId);

  return (
    <div className="inc-root">
      <style>{INCIDENT_STYLES}</style>

      <PageHeader
        eyebrow="DIAGNOSE"
        title="Incident & Root-Cause Analysis"
        subtitle="Trace anomalies to probable originating datasets using quality evidence and lineage — results are probable explanations, not proof."
        actions={
          <button className="btn inc-glow-btn" onClick={() => setScreen("impact")}>
            Analyse Downstream Impact →
          </button>
        }
      />

      <WorkflowBar active="incidents" />

      {/* HERO INCIDENT SWITCHER */}
      <section className="inc-hero">
        <div className="inc-hero-inner">
          <div className="row" style={{ flexWrap: "wrap", gap: 14 }}>
            <div>
              <span className="inc-live-pill">
                <span className="inc-dot" />
                {current.severity.toUpperCase()} · {current.status.toUpperCase()}
              </span>
              <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 20 }}>
                {current.id} · {current.type}
              </h2>
              <div style={{ fontSize: 12, color: "#ffe9d6" }}>
                {current.description}
              </div>
            </div>

            <div style={{ minWidth: 270 }}>
              <label className="field" style={{ color: "#e9d8a6" }}>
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

      {/* DETAILS + DETECTION CONTEXT */}
      <div className="grid grid-3" style={{ alignItems: "start", marginBottom: 16 }}>
        <section className="inc-panel-teal" style={{ gridColumn: "span 2" }}>
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>
                A. Incident Details
              </h2>
              <div className="card-hint">
                Observed deviation compared against expected baseline
              </div>
            </div>
            <Badge value={current.severity} />
          </div>

          <div className="grid grid-2" style={{ gap: 10 }}>
            <div className="inc-kv">
              <div className="small-muted">Incident ID / Status</div>
              <strong style={{ color: "#005f73" }}>
                {current.id} · {current.status}
              </strong>
            </div>
            <div className="inc-kv">
              <div className="small-muted">Detected Dataset</div>
              <button
                className="asset-link"
                style={{ color: "#005f73" }}
                onClick={() => openAsset(current.assetId)}
              >
                {target?.name} ({target?.department})
              </button>
            </div>
            <div className="inc-kv">
              <div className="small-muted">Detection Timestamp</div>
              <strong>{formatTime(current.detectedAt)}</strong>
            </div>
            <div className="inc-kv">
              <div className="small-muted">Expected vs. Actual</div>
              <div style={{ color: "#005f73", fontWeight: 700 }}>Expected: {current.expected}</div>
              <div style={{ color: "#ae2012", fontWeight: 700 }}>Actual: {current.actual}</div>
            </div>
          </div>

          {/* Visual Upstream-to-Detected Evidence Path */}
          <div style={{ marginTop: 14 }}>
            <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
              Upstream Evidence Chain
            </div>
            <div className="inc-chain">
              {evidenceChain.map((node, idx) => (
                <React.Fragment key={node.id}>
                  <div className="inc-chain-node">
                    <button
                      className="asset-link"
                      style={{ color: "#005f73", fontSize: 12 }}
                      onClick={() => openAsset(node.id)}
                    >
                      {node.name}
                    </button>
                    <div className="small-muted">
                      {relativeMins(node.observedMins)} · {node.actualVolume.toLocaleString()} rows
                    </div>
                  </div>
                  {idx < evidenceChain.length - 1 && (
                    <span style={{ color: "#ca6702", fontWeight: 800, fontSize: 18 }}>→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>

        <section className="inc-panel-sand">
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>
                Detection Context
              </h2>
              <div className="card-hint">Source checks that fired</div>
            </div>
            <span
              className="status"
              style={{ background: "#fef4dc", borderColor: "#ee9b00", color: "#9a3412" }}
            >
              Evidence-led
            </span>
          </div>

          <div className="stack" style={{ gap: 8 }}>
            <div className="inc-kv row">
              <span>Pipeline</span>
              <span className="code">{target?.pipeline}</span>
            </div>
            <div className="inc-kv row">
              <span>Source System</span>
              <strong>{target?.source}</strong>
            </div>
            <div className="inc-kv row">
              <span>Freshness Check</span>
              <Badge value={target?.observedMins > target?.freshnessMins ? "Fired" : "No anomaly"} />
            </div>
            <div className="inc-kv row">
              <span>Volume Check</span>
              <Badge value={target?.actualVolume < target?.dailyVolume * 0.8 ? "Fired" : "No anomaly"} />
            </div>
            <div className="inc-kv row">
              <span>Schema / Distribution</span>
              <Badge value={target?.missing.length || target?.delayedCount > 40 ? "Fired" : "No anomaly"} />
            </div>
          </div>
        </section>
      </div>

      {/* B & C. PROBABLE ROOT-CAUSE RANKING & EVIDENCE */}
      <section className="inc-panel-coral" style={{ marginBottom: 14 }}>
        <div className="card-head" style={{ flexWrap: "wrap" }}>
          <div>
            <h2 className="card-title" style={{ color: "#7f1d1d" }}>
              B. Probable Root-Cause Ranking & Supporting Evidence
            </h2>
            <div className="card-hint">
              Candidates combine anomaly strength, source distance, and upstream dependencies.
            </div>
          </div>
          <span
            className="status"
            style={{ background: "#fff", borderColor: "#ee9b00", color: "#9a3412" }}
          >
            Probable Explanation (Not Proof)
          </span>
        </div>

        <div className="stack" style={{ gap: 12 }}>
          {causes.map((cause, i) => (
            <article
              key={`${cause.item.id}-${i}`}
              className={`inc-cause ${i === 0 ? "inc-cause-top" : ""}`} > <div className="row" style={{ flexWrap: "wrap", gap: 8 }}> <div style={{ display: "flex", alignItems: "center", gap: 10 }}> <span className="inc-rank" style={{ background: i === 0 ? "#ee9b00" : "#e2f2ee", color: i === 0 ? "#fff" : "#005f73" }} > {i + 1} </span> <div> <button className="asset-link" style={{ color: "#005f73", fontSize: 14 }} onClick={() => openAsset(cause.item.id)} > {cause.item.name} </button> <div className="small-muted"> {cause.item.department} · {cause.item.id} </div> </div> </div> <span className="status" style={{ background: i === 0 ? "#ee9b00" : "#e2f2ee", color: i === 0 ? "#002b36" : "#005f73", borderColor: i === 0 ? "#ca6702" : "#94d2bd" }} > {i === 0 ? "Probable Root Cause" : `${cause.score}% evidence strength`}
                </span>
              </div>

              <div className="inc-bar">
                <span
                  style={{
                    width: `${cause.score}%`,
                    background:
                      i === 0
                        ? "linear-gradient(90deg, #ae2012, #ca6702, #ee9b00)"
                        : "linear-gradient(90deg, #005f73, #0a9396)"
                  }}
                />
              </div>

              <p className="small-muted" style={{ margin: "9px 0", color: "#334155" }}>
                {cause.reason}
              </p>

              <div className="grid grid-3" style={{ gap: 8 }}>
                <div className="inc-kv">
                  <div className="small-muted">Anomaly Fired</div>
                  <strong>{cause.anomaly}</strong>
                </div>
                <div className="inc-kv">
                  <div className="small-muted">Related Pipeline</div>
                  <span className="code">{cause.pipeline}</span>
                </div>
                <div className="inc-kv">
                  <div className="small-muted">Supporting Observation</div>
                  <strong>
                    {relativeMins(cause.item.observedMins)} · {cause.item.actualVolume.toLocaleString()} rows/day
                  </strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
        <span className="small-muted">
          Investigating: <strong>{current.id}</strong> · {target?.name}
        </span>
        <button className="btn inc-glow-btn" onClick={() => setScreen("impact")}>
          Continue to Downstream Impact Analysis →
        </button>
      </div>
    </div>
  );
}