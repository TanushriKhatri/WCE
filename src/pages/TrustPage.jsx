import React, { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import { formatTime, getTrustResult, relativeMins } from "../utils/helpers";

const PURPOSES = [
  "Live Berth Planning",
  "Historical Reporting",
  "Cargo Arrival Coordination",
  "Compliance Reporting"
];

const TRUST_STYLES = `
  .tr-root {
    animation: trEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.28), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.16), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(10, 147, 150, 0.14), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes trEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes trSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes trFloat {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-6px); }
  }

  @keyframes trPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  @keyframes trBar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  .tr-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 22px 26px;
    margin-bottom: 16px;
    color: #fff;
    background: linear-gradient(125deg, #003844 0%, #005f73 44%, #0a9396 86%);
    border: 1px solid rgba(148, 210, 189, 0.48);
    box-shadow: 0 14px 34px rgba(0, 59, 70, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.2);
  }

  .tr-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(233, 216, 166, 0.16), transparent);
    animation: trSheen 6s ease-in-out infinite;
    pointer-events: none;
  }

  .tr-hero-inner {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
  }

  .tr-pill-live {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(0, 38, 46, 0.52);
    border: 1px solid rgba(233, 216, 166, 0.5);
    color: #e9d8a6;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
  }

  .tr-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: trPulse 2s infinite;
  }

  .tr-ring-wrap {
    width: 112px;
    height: 112px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    box-shadow: 0 0 26px rgba(238, 155, 0, 0.35), 0 0 14px rgba(148, 210, 189, 0.3);
    animation: trFloat 5s ease-in-out infinite;
    flex: 0 0 auto;
  }

  .tr-ring-core {
    width: 84px;
    height: 84px;
    border-radius: 50%;
    background: #004350;
    border: 1px solid rgba(148, 210, 189, 0.48);
    display: grid;
    place-items: center;
    text-align: center;
  }

  .tr-purpose-bar {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 16px;
    padding: 6px;
    border-radius: 13px;
    background: #e2f2ee;
    border: 1px solid #94d2bd;
  }

  .tr-purpose-btn {
    flex: 1;
    min-width: 155px;
    padding: 9px 12px;
    border-radius: 9px;
    border: 0;
    background: transparent;
    color: #005f73;
    font-size: 11.5px;
    font-weight: 800;
    transition: all 0.2s ease;
    cursor: pointer;
  }

  .tr-purpose-btn:hover {
    background: rgba(255, 255, 255, 0.65);
  }

  .tr-purpose-btn.active {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    box-shadow: 0 6px 14px rgba(0, 95, 115, 0.28);
  }

  .tr-dim-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .tr-dim-card {
    border-radius: 15px;
    padding: 15px;
    background: linear-gradient(160deg, #ffffff 0%, #f1faf8 100%);
    border: 1px solid rgba(148, 210, 189, 0.65);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .tr-dim-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0, 95, 115, 0.14);
  }

  .tr-bar {
    height: 8px;
    border-radius: 999px;
    background: rgba(0, 95, 115, 0.12);
    overflow: hidden;
    margin-top: 8px;
  }

  .tr-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    transform-origin: left center;
    animation: trBar 0.75s ease-out both;
  }

  .tr-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .tr-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .tr-row-card {
    background: rgba(255, 255, 255, 0.88);
    border: 1px solid rgba(0, 95, 115, 0.14);
    border-radius: 11px;
    padding: 11px 13px;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }

  .tr-row-card:hover {
    transform: translateX(4px);
    box-shadow: 0 6px 14px rgba(0, 95, 115, 0.1);
  }

  .tr-glow-btn {
    background: linear-gradient(135deg, #ee9b00, #ca6702);
    color: #fff;
    border: none;
    box-shadow: 0 6px 18px rgba(238, 155, 0, 0.4);
  }

  .tr-glow-btn:hover {
    box-shadow: 0 10px 24px rgba(202, 103, 2, 0.55);
    transform: translateY(-2px);
  }

  @media (max-width: 980px) {
    .tr-dim-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 580px) {
    .tr-dim-grid { grid-template-columns: 1fr; }
  }
`;

export default function TrustPage() {
  const {
    state,
    getAsset,
    getCurrentIncident,
    setPurpose,
    openAsset,
    openIncident,
    setScreen
  } = useApp();

  const current = getCurrentIncident();
  const [selectedId, setSelectedId] = useState(
    current?.assetId || state.selectedAssetId || state.assets[0].id
  );

  const selected = getAsset(selectedId) || state.assets[0];
  const result = useMemo(
    () => getTrustResult(selected, state.purpose),
    [selected, state.purpose]
  );

  const ringColor =
    result.score < 55 ? "#ae2012" : result.score < 78 ? "#ee9b00" : "#94d2bd";

  const freshOk = selected.observedMins <= selected.freshnessMins;
  const volOk = selected.actualVolume >= selected.dailyVolume * 0.8;
  const schemaOk = selected.missing.length === 0;
  const qualityOk = volOk && schemaOk;

  const dimensions = [
    {
      name: "Freshness",
      ok: freshOk,
      pct: Math.min(100, Math.round((selected.freshnessMins / Math.max(1, selected.observedMins)) * 100)),
      explanation: freshOk
        ? "Updates are within the expected service window."
        : `${relativeMins(selected.observedMins)} old; SLA is${selected.freshnessMins}m.`
    },
    {
      name: "Quality",
      ok: qualityOk,
      pct: schemaOk
        ? Math.min(100, Math.round((selected.actualVolume / Math.max(1, selected.dailyVolume)) * 100))
        : 35,
      explanation: !schemaOk
        ? `Schema missing: ${selected.missing.join(", ")}.` : `${selected.actualVolume.toLocaleString()} / ${selected.dailyVolume.toLocaleString()} rows · ${selected.delayedCount} delayed.`
    },
    {
      name: "Lineage / Provenance",
      ok: true,
      pct: 95,
      explanation: `Source ${selected.source} and pipeline${selected.pipeline} are registered.`
    },
    {
      name: "Governance",
      ok: true,
      pct: 90,
      explanation: `Owner ${selected.owner}; all review decisions stay human-led.`
    }
  ];

  const allPurposeComparison = useMemo(() => {
    return PURPOSES.map((purpose) => ({
      purpose,
      trust: getTrustResult(selected, purpose)
    }));
  }, [selected]);

  return (
    <div className="tr-root">
      <style>{TRUST_STYLES}</style>

      <PageHeader
        eyebrow="ASSESS TRUST"
        title="Data Trust Assessment"
        subtitle="Trust is purpose-aware: the same dataset may be unreliable for live berth planning while remaining useful for historical analysis."
        actions={
          <button className="btn tr-glow-btn" onClick={() => setScreen("governance")}>
            Human Governance Review →
          </button>
        }
      />

      <WorkflowBar active="trust" />

      {/* HERO SCORE RING & ASSET SWITCHER */}
      <section className="tr-hero">
        <div className="tr-hero-inner">
          <div style={{ maxWidth: 640 }}>
            <span className="tr-pill-live">
              <span className="tr-dot" />
              PURPOSE-AWARE ASSESSMENT · {selected.department.toUpperCase()}
            </span>
            <h2 style={{ margin: "10px 0 6px", color: "#fff", fontSize: 22 }}>
              {selected.name} —{" "}
              <span style={{ color: "#e9d8a6" }}>{result.label}</span>
            </h2>
            <p style={{ margin: "0 0 12px", fontSize: 12.5, color: "#dff5f1" }}>
              Evaluating reliability specifically for <strong>{state.purpose}</strong>. Switching
              the business use or dataset recalculates the score immediately.
            </p>
            <div style={{ maxWidth: 320 }}>
              <label className="field" style={{ color: "#e9d8a6" }}>
                Select Dataset to Assess
                <select
                  className="select"
                  value={selected.id}
                  onChange={(e) => setSelectedId(e.target.value)}
                  style={{ borderColor: "#94d2bd", color: "#003844", fontWeight: 700 }}
                >
                  {state.assets.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.department})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div
            className="tr-ring-wrap"
            style={{
              background: `conic-gradient(${ringColor} ${result.score}\%, rgba(255,255,255,0.2) 0)` }} > <div className="tr-ring-core"> <div> <strong style={{ fontSize: 26, color: "#e9d8a6", lineHeight: 1, display: "block" }}> {result.score} </strong> <small style={{ fontSize: 8.5, color: "#94d2bd", fontWeight: 800 }}> / 100 TRUST </small> </div> </div> </div> </div> </section>  {/* PURPOSE SWITCHER PILLS */} <div className="tr-purpose-bar"> {PURPOSES.map((p) => ( <button key={p} type="button" className={`tr-purpose-btn ${state.purpose === p ? "active" : ""}`}
            onClick={() => setPurpose(p)}
          >
            {p}
          </button>
        ))}
      </div>

      {/* 4 DIMENSION CARDS */}
      <section className="tr-dim-grid">
        {dimensions.map((dim) => (
          <div
            key={dim.name}
            className="tr-dim-card"
            style={{
              borderTop: `4px solid ${dim.ok ? "#0a9396" : "#ee9b00"}`
            }}
          >
            <div className="row" style={{ marginBottom: 6 }}>
              <strong style={{ color: "#005f73", fontSize: 12.5 }}>{dim.name}</strong>
              <Badge value={dim.ok ? "Healthy" : "Warning"} />
            </div>
            <div className="small-muted" style={{ minHeight: 34 }}>
              {dim.explanation}
            </div>
            <div className="tr-bar">
              <span
                style={{
                  width: `${dim.pct}\%`, background: dim.ok ? "linear-gradient(90deg, #005f73, #0a9396, #94d2bd)" : "linear-gradient(90deg, #ae2012, #ee9b00)" }} /> </div> </div> ))} </section>  {/* WHY THIS SCORE CHANGED + 4-PURPOSE COMPARISON */} <div className="grid grid-2" style={{ marginBottom: 14 }}> <section className="tr-panel-teal"> <div className="card-head"> <div> <h2 className="card-title" style={{ color: "#005f73" }}> Why This Score Changed </h2> <div className="card-hint"> Observed signals contributing to the assessment for {state.purpose} </div> </div> <button className="link-button" style={{ color: "#005f73" }} onClick={() => openAsset(selected.id)} > Inspect Lineage → </button> </div>  <div className="stack" style={{ gap: 8 }}> {result.reasons.map((reason, i) => ( <div className="tr-row-card" key={i}> <span style={{ color: "#0a9396", fontWeight: 800, marginRight: 8 }}>•</span> <span style={{ fontSize: 12.5, color: "#003844" }}>{reason}</span> </div> ))} </div>  {current && ( <div className="callout" style={{ marginTop: 12, background: "#fde8e4", borderColor: "#ae2012", color: "#7f1d1d" }} > Linked incident:{" "} <button className="asset-link" style={{ color: "#991b1b" }} onClick={() => openIncident(current.id)} > {current.id} · {current.type} </button>{" "} detected {formatTime(current.detectedAt)}. </div> )} </section>  <section className="tr-panel-sand"> <div className="card-head"> <div> <h2 className="card-title" style={{ color: "#005f73" }}> Compare All Business Purposes </h2> <div className="card-hint"> Click any purpose row to make it your active assessment context </div> </div> </div>  <div className="stack" style={{ gap: 9 }}> {allPurposeComparison.map(({ purpose, trust }) => { const isCurrent = purpose === state.purpose; const barBg = trust.score < 55 ? "linear-gradient(90deg, #ae2012, #ee9b00)" : trust.score < 78 ? "linear-gradient(90deg, #ee9b00, #e9d8a6)" : "linear-gradient(90deg, #005f73, #0a9396)";  return ( <button key={purpose} type="button" className="tr-row-card" style={{ textAlign: "left", borderColor: isCurrent ? "#ee9b00" : "rgba(0, 95, 115, 0.14)", background: isCurrent ? "#fffdf5" : "rgba(255, 255, 255, 0.88)" }} onClick={() => setPurpose(purpose)} > <div className="row"> <strong style={{ color: "#005f73", fontSize: 12.5 }}>{purpose}</strong> <div style={{ display: "flex", alignItems: "center", gap: 8 }}> <strong style={{ color: "#005f73", fontSize: 12 }}> {trust.score}/100 </strong> <Badge value={trust.label} /> </div> </div> <div className="tr-bar"> <span style={{ width: `${trust.score}%`, background: barBg }} />
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className="callout"
            style={{
              marginTop: 12,
              background: "#dff5f0",
              borderColor: "#94d2bd",
              color: "#005f73"
            }}
          >
            <strong>Human review stays in control.</strong> This score informs decisions; governance findings are never auto-approved.
          </div>
        </section>
      </div>

      <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
        <span className="small-muted">
          Trust is an explanatory decision aid, not a guarantee of safe use.
        </span>
        <button className="btn tr-glow-btn" onClick={() => setScreen("governance")}>
          Continue to Governance & Human Review →
        </button>
      </div>
    </div>
  );
}