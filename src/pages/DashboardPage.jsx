import React, { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import {
  formatTime,
  getAssetStatus,
  getImpactAssets,
  getTrustResult,
  latestAlert,
  relativeMins
} from "../utils/helpers";

const PURPOSES = [
  "Live Berth Planning",
  "Historical Reporting",
  "Cargo Arrival Coordination",
  "Compliance Reporting"
];

const STYLES = `
  .mdt-dash {
    animation: mdtEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.28), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(10, 147, 150, 0.14), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 22px;
  }

  @keyframes mdtEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes mdtSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes mdtPulse {
    0% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.6); }
    70% { box-shadow: 0 0 0 10px rgba(238, 155, 0, 0); }
    100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0); }
  }

  @keyframes mdtFloat {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-6px); }
  }

  @keyframes mdtBar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  /* HERO BANNER */
  .mdt-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 22px 26px;
    margin-bottom: 14px;
    color: #fff;
    background: linear-gradient(120deg, #003844 0%, #005f73 42%, #0a9396 82%, #138a8c 100%);
    border: 1px solid rgba(148, 210, 189, 0.45);
    box-shadow: 0 14px 34px rgba(0, 95, 115, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.22);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
  }

  .mdt-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 38%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(233, 216, 166, 0.18), transparent);
    animation: mdtSheen 6s ease-in-out infinite;
    pointer-events: none;
  }

  .mdt-hero-left { position: relative; z-index: 1; max-width: 680px; }
  .mdt-hero-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(0, 40, 48, 0.55);
    border: 1px solid rgba(148, 210, 189, 0.5);
    color: #e9d8a6;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.7px;
  }
  .mdt-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #ee9b00;
    animation: mdtPulse 2s infinite;
  }
  .mdt-hero h2 {
    margin: 9px 0 5px;
    font: 800 22px Manrope, sans-serif;
    color: #fff;
  }
  .mdt-hero p {
    margin: 0;
    font-size: 12.5px;
    color: #dff5f1;
    line-height: 1.5;
  }
  .mdt-hero-right {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .mdt-ring {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    box-shadow: 0 0 22px rgba(238, 155, 0, 0.35);
    animation: mdtFloat 5s ease-in-out infinite;
  }
  .mdt-ring-core {
    width: 66px;
    height: 66px;
    border-radius: 50%;
    background: #004350;
    border: 1px solid rgba(148, 210, 189, 0.5);
    display: grid;
    place-items: center;
    text-align: center;
  }

  /* 3D FLIP FLASHCARDS */
  .mdt-flip-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 16px;
  }
  .mdt-flip-wrap {
    perspective: 1100px;
    height: 142px;
    cursor: pointer;
  }
  .mdt-flip-inner {
    position: relative;
    width: 100%;
    height: 100%;
    transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    transform-style: preserve-3d;
  }
  .mdt-flip-wrap.flipped .mdt-flip-inner {
    transform: rotateY(180deg);
  }
  .mdt-flip-face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    border-radius: 16px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.32);
    box-shadow: 0 10px 22px rgba(0, 95, 115, 0.16);
  }
  .mdt-flip-back {
    transform: rotateY(180deg);
    background: #003e4a;
    color: #f4fbf9;
    border-color: #94d2bd;
  }
  .mdt-flip-hint {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.5px;
    opacity: 0.85;
    text-transform: uppercase;
  }
  .mdt-flip-num {
    font: 800 32px Manrope, sans-serif;
    line-height: 1;
    letter-spacing: -1px;
  }

  /* HORIZONTAL SCROLL STRIP FOR ASSETS */
  .mdt-strip-wrap {
    border-radius: 16px;
    padding: 14px 16px 16px;
    margin-bottom: 16px;
    background: linear-gradient(135deg, #004e5e 0%, #0a7b80 100%);
    border: 1px solid rgba(148, 210, 189, 0.45);
    box-shadow: 0 10px 24px rgba(0, 95, 115, 0.2);
  }
  .mdt-strip-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
    flex-wrap: wrap;
    color: #fff;
  }
  .mdt-strip {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(225px, 1fr);
    gap: 12px;
    overflow-x: auto;
    padding-bottom: 6px;
  }
  .mdt-strip::-webkit-scrollbar { height: 7px; }
  .mdt-strip::-webkit-scrollbar-thumb { background: rgba(233, 216, 166, 0.55); border-radius: 999px; }
  .mdt-strip-card {
    border-radius: 13px;
    padding: 14px;
    background: linear-gradient(160deg, rgba(255, 255, 255, 0.96) 0%, #eef9f6 100%);
    border: 1px solid rgba(148, 210, 189, 0.65);
    display: flex;
    flex-direction: column;
    gap: 8px;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    cursor: pointer;
    text-align: left;
  }
  .mdt-strip-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2), 0 0 12px rgba(233, 216, 166, 0.4);
  }

  /* TABS BAR */
  .mdt-tabs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
    padding: 6px;
    border-radius: 13px;
    background: #e2f2ee;
    border: 1px solid #94d2bd;
  }
  .mdt-tab {
    flex: 1;
    min-width: 135px;
    padding: 9px 12px;
    border-radius: 9px;
    border: 0;
    background: transparent;
    color: #005f73;
    font-size: 12px;
    font-weight: 800;
    transition: all 0.2s ease;
  }
  .mdt-tab:hover {
    background: rgba(255, 255, 255, 0.65);
  }
  .mdt-tab.active {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    box-shadow: 0 6px 14px rgba(0, 95, 115, 0.28);
  }

  /* TINTED BENTO PANELS */
  .mdt-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }
  .mdt-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }
  .mdt-panel-coral {
    background: linear-gradient(155deg, #fdece7 0%, #fff8f6 100%);
    border: 1px solid #f2b4a5;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(174, 32, 18, 0.08);
  }
  .mdt-item {
    background: rgba(255, 255, 255, 0.85);
    border: 1px solid rgba(0, 95, 115, 0.14);
    border-radius: 11px;
    padding: 11px 13px;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }
  .mdt-item:hover {
    transform: translateX(4px);
    box-shadow: 0 6px 14px rgba(0, 95, 115, 0.1);
  }
  .mdt-bar {
    height: 8px;
    border-radius: 999px;
    background: rgba(0, 95, 115, 0.12);
    overflow: hidden;
    margin-top: 6px;
  }
  .mdt-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    transform-origin: left center;
    animation: mdtBar 0.7s ease-out both;
  }
  .mdt-pill {
    border: 1px solid rgba(255, 255, 255, 0.45);
    background: rgba(0, 48, 58, 0.35);
    color: #fff;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
  }
  .mdt-pill.active {
    background: #ee9b00;
    border-color: #ee9b00;
    color: #002b36;
  }
  .mdt-glow-btn {
    background: linear-gradient(135deg, #ee9b00, #ca6702);
    color: #fff;
    border: none;
    box-shadow: 0 6px 18px rgba(238, 155, 0, 0.4);
  }
  .mdt-glow-btn:hover {
    box-shadow: 0 10px 24px rgba(202, 103, 2, 0.55);
    transform: translateY(-2px);
  }
  .mdt-gov-chip {
    border-radius: 12px;
    padding: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 700;
    font-size: 12px;
  }

  /* SIMULATE ISSUE MODAL */
  .mdt-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 40, 48, 0.55);
    backdrop-filter: blur(6px);
    display: grid;
    place-items: center;
    z-index: 50;
    padding: 16px;
    animation: mdtEnter 0.2s ease-out both;
  }
  .mdt-modal-box {
    width: min(440px, 100%);
    background: linear-gradient(160deg, #ffffff 0%, #f0faf7 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 22px;
    box-shadow: 0 20px 50px rgba(0, 59, 70, 0.35);
  }

  @media (max-width: 1050px) {
    .mdt-flip-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 600px) {
    .mdt-flip-grid { grid-template-columns: 1fr; }
  }
`;

export default function DashboardPage() {
  const {
    state,
    getAsset,
    setScreen,
    openAsset,
    openIncident,
    setPurpose,
    injectIncident
  } = useApp();

  const [flipped, setFlipped] = useState({});
  const [stripFilter, setStripFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("quality");

  // Simulate Issue modal state
  const [simOpen, setSimOpen] = useState(false);
  const [simPreset, setSimPreset] = useState("vessel-stale");
  const [simAssetId, setSimAssetId] = useState("ASSET-VES-001");

  const toggleFlip = (key) => {
    setFlipped((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const assetsData = useMemo(() => {
    return state.assets.map((item) => ({
      ...item,
      computedStatus: getAssetStatus(item),
      trust: getTrustResult(item, state.purpose),
      liveTrust: getTrustResult(item, "Live Berth Planning"),
      histTrust: getTrustResult(item, "Historical Reporting")
    }));
  }, [state.assets, state.purpose]);

  const healthyCount = assetsData.filter((a) => a.computedStatus === "Healthy").length;
  const warningCount = assetsData.filter((a) => a.computedStatus === "Warning").length;
  const criticalCount = assetsData.filter((a) => a.computedStatus === "Critical").length;
  const deptCount = new Set(assetsData.map((a) => a.department)).size;

  const filteredStrip =
    stripFilter === "All"
      ? assetsData
      : assetsData.filter((a) => a.computedStatus === stripFilter);

  const activeIncidents = state.incidents.filter((i) => i.status === "Active");
  const criticalIncidents = activeIncidents.filter((i) => i.severity === "Critical");

  const affectedDepts = useMemo(() => {
    const s = new Set();
    activeIncidents.forEach((inc) => {
      const origin = getAsset(inc.assetId);
      if (origin) s.add(origin.department);
      getImpactAssets(state.assets, inc.assetId).forEach((d) => s.add(d.department));
    });
    return [...s];
  }, [activeIncidents, state.assets, getAsset]);

  const avgTrust = Math.round(
    assetsData.reduce((sum, a) => sum + a.trust.score, 0) / Math.max(1, assetsData.length)
  );
  const unreliableAssets = assetsData.filter((a) => a.trust.score < 78);

  const pendingCount = state.findings.filter((f) => f.status === "Pending Review").length;
  const acceptedCount = state.findings.filter((f) => f.status === "Accepted").length;
  const rejectedCount = state.findings.filter((f) => f.status === "Rejected").length;
  const reviewMoreCount = state.findings.filter((f) => f.status === "Further Investigation").length;

  const ringColor = avgTrust < 55 ? "#ae2012" : avgTrust < 78 ? "#ee9b00" : "#94d2bd";
  const firstName = state.user?.name ? state.user.name.split(" ")[0] : "Captain";

  return (
    <div className="mdt-dash">
      <style>{STYLES}</style>

      <PageHeader
        eyebrow="EXECUTIVE OVERVIEW"
        title={`Welcome back, ${firstName}`}
        subtitle="See fleet data health, open alerts, trust scores, and pending approvals in one colorful view."
        actions={
          <>
            <button
              className="btn mdt-glow-btn"
              onClick={() => setSimOpen(true)}
            >
              ⚡ Simulate Issue
            </button>
            <button
              className="btn"
              style={{ background: "linear-gradient(135deg, #005f73, #0a9396)" }}
              onClick={() => setScreen("catalog")}
            >
              Browse Datasets →
            </button>
          </>
        }
      />

      <WorkflowBar active="dashboard" />

      {/* HERO SUMMARY */}
      <section className="mdt-hero">
        <div className="mdt-hero-left">
          <div className="mdt-hero-pill">
            <span className="mdt-dot" />
            {deptCount} DEPARTMENTS CONNECTED · LIVE STATUS
          </div>
          <h2>
            Overall Health:{" "}
            <span style={{ color: "#e9d8a6" }}>
              {criticalCount > 0 ? "Needs Attention" : warningCount > 0 ? "Minor Delays" : "All Clear"}
            </span>
          </h2>
          <p>
            <strong>{healthyCount}</strong> of <strong>{state.assets.length}</strong> datasets are running smoothly.{" "}
            <strong>{activeIncidents.length}</strong> active alerts and <strong>{pendingCount}</strong> human reviews
            are waiting for action.
          </p>
        </div>

        <div className="mdt-hero-right">
          <div
            className="mdt-ring"
            style={{ background: `conic-gradient(${ringColor} ${avgTrust}%, rgba(255,255,255,0.2) 0)` }}
          >
            <div className="mdt-ring-core">
              <div>
                <strong style={{ fontSize: 21, color: "#e9d8a6", display: "block", lineHeight: 1 }}>
                  {avgTrust}
                </strong>
                <small style={{ fontSize: 8, color: "#94d2bd", fontWeight: 800 }}>TRUST</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3D FLIP FLASHCARDS */}
      <section className="mdt-flip-grid">
        {/* Card 1: Datasets */}
        <div
          className={`mdt-flip-wrap ${flipped.assets ? "flipped" : ""}`}
          onClick={() => toggleFlip("assets")}
        >
          <div className="mdt-flip-inner">
            <div
              className="mdt-flip-face"
              style={{ background: "linear-gradient(135deg, #005f73 0%, #0a9396 100%)", color: "#fff" }}
            >
              <div className="row">
                <span className="mdt-flip-hint">Total Datasets</span>
                <span>▤</span>
              </div>
              <div className="mdt-flip-num">{state.assets.length}</div>
              <div className="small-muted" style={{ color: "#d8f3ec" }}>
                Click to flip · {deptCount} departments
              </div>
            </div>
            <div className="mdt-flip-face mdt-flip-back">
              <div className="mdt-flip-hint" style={{ color: "#94d2bd" }}>Health Split</div>
              <div style={{ fontSize: 12, lineHeight: 1.7 }}>
                <div>Healthy: <strong style={{ color: "#94d2bd" }}>{healthyCount}</strong></div>
                <div>Warning: <strong style={{ color: "#ee9b00" }}>{warningCount}</strong></div>
                <div>Critical: <strong style={{ color: "#f87171" }}>{criticalCount}</strong></div>
              </div>
              <button
                className="link-button"
                style={{ color: "#e9d8a6", textAlign: "left" }}
                onClick={(e) => { e.stopPropagation(); setScreen("catalog"); }}
              >
                Open Catalog →
              </button>
            </div>
          </div>
        </div>

        {/* Card 2: Active Alerts */}
        <div
          className={`mdt-flip-wrap ${flipped.alerts ? "flipped" : ""}`}
          onClick={() => toggleFlip("alerts")}
        >
          <div className="mdt-flip-inner">
            <div
              className="mdt-flip-face"
              style={{ background: "linear-gradient(135deg, #ae2012 0%, #ca6702 100%)", color: "#fff" }}
            >
              <div className="row">
                <span className="mdt-flip-hint">Open Alerts</span>
                <span>◎</span>
              </div>
              <div className="mdt-flip-num">{activeIncidents.length}</div>
              <div className="small-muted" style={{ color: "#ffe4d6" }}>
                Click to flip · {criticalIncidents.length} urgent
              </div>
            </div>
            <div className="mdt-flip-face mdt-flip-back">
              <div className="mdt-flip-hint" style={{ color: "#ee9b00" }}>Affected Teams</div>
              <div style={{ fontSize: 11.5, lineHeight: 1.5 }}>
                {affectedDepts.length > 0 ? affectedDepts.join(", ") : "No teams impacted"}
              </div>
              <button
                className="link-button"
                style={{ color: "#e9d8a6", textAlign: "left" }}
                onClick={(e) => { e.stopPropagation(); setScreen("incidents"); }}
              >
                Find Cause →
              </button>
            </div>
          </div>
        </div>

        {/* Card 3: Trust Score */}
        <div
          className={`mdt-flip-wrap ${flipped.trust ? "flipped" : ""}`}
          onClick={() => toggleFlip("trust")}
        >
          <div className="mdt-flip-inner">
            <div
              className="mdt-flip-face"
              style={{ background: "linear-gradient(135deg, #ee9b00 0%, #ca6702 100%)", color: "#fff" }}
            >
              <div className="row">
                <span className="mdt-flip-hint">Average Trust</span>
                <span>◇</span>
              </div>
              <div className="mdt-flip-num">{avgTrust}%</div>
              <div className="small-muted" style={{ color: "#fff4d6" }}>
                Click to flip · {unreliableAssets.length} low trust
              </div>
            </div>
            <div className="mdt-flip-face mdt-flip-back">
              <div className="mdt-flip-hint" style={{ color: "#e9d8a6" }}>Current Goal</div>
              <div style={{ fontSize: 12 }}>
                <strong>{state.purpose}</strong>
                <div style={{ color: "#94d2bd", marginTop: 4 }}>
                  {unreliableAssets.length} dataset(s) flagged for review
                </div>
              </div>
              <button
                className="link-button"
                style={{ color: "#e9d8a6", textAlign: "left" }}
                onClick={(e) => { e.stopPropagation(); setScreen("trust"); }}
              >
                Check Trust →
              </button>
            </div>
          </div>
        </div>

        {/* Card 4: Human Reviews */}
        <div
          className={`mdt-flip-wrap ${flipped.reviews ? "flipped" : ""}`}
          onClick={() => toggleFlip("reviews")}
        >
          <div className="mdt-flip-inner">
            <div
              className="mdt-flip-face"
              style={{ background: "linear-gradient(135deg, #0a9396 0%, #94d2bd 100%)", color: "#003540" }}
            >
              <div className="row">
                <span className="mdt-flip-hint">Pending Reviews</span>
                <span>⚖</span>
              </div>
              <div className="mdt-flip-num">{pendingCount}</div>
              <div className="small-muted" style={{ color: "#004654" }}>
                Click to flip · Human approval
              </div>
            </div>
            <div className="mdt-flip-face mdt-flip-back">
              <div className="mdt-flip-hint" style={{ color: "#94d2bd" }}>Review Queue</div>
              <div style={{ fontSize: 12, lineHeight: 1.7 }}>
                <div>Approved: <strong style={{ color: "#94d2bd" }}>{acceptedCount}</strong></div>
                <div>Rejected: <strong style={{ color: "#f87171" }}>{rejectedCount}</strong></div>
                <div>Checking: <strong style={{ color: "#e9d8a6" }}>{reviewMoreCount}</strong></div>
              </div>
              <button
                className="link-button"
                style={{ color: "#e9d8a6", textAlign: "left" }}
                onClick={(e) => { e.stopPropagation(); setScreen("governance"); }}
              >
                Review Now →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* HORIZONTAL SCROLL STRIP: ALL DATASETS */}
      <section className="mdt-strip-wrap">
        <div className="mdt-strip-head">
          <div>
            <strong style={{ fontSize: 14 }}>Your Connected Datasets</strong>
            <span style={{ fontSize: 11, color: "#d5f4f1", marginLeft: 8 }}>
              Scroll sideways or click any card to trace lineage
            </span>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["All", "Healthy", "Warning", "Critical"].map((s) => (
              <button
                key={s}
                className={`mdt-pill ${stripFilter === s ? "active" : ""}`}
                onClick={() => setStripFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="mdt-strip">
          {filteredStrip.map((item) => (
            <button
              key={item.id}
              className="mdt-strip-card"
              onClick={() => openAsset(item.id)}
            >
              <div className="row">
                <strong style={{ color: "#005f73", fontSize: 13 }}>{item.name}</strong>
                <Badge value={item.computedStatus} />
              </div>
              <div className="small-muted">
                {item.department} · Owner: <strong>{item.owner}</strong>
              </div>
              <div className="mdt-bar">
                <span
                  style={{
                    width: `${item.trust.score}%`,
                    background:
                      item.trust.score < 55
                        ? "#ae2012"
                        : item.trust.score < 78
                          ? "#ee9b00"
                          : "#0a9396"
                  }}
                />
              </div>
              <div className="row small-muted">
                <span>Updated {relativeMins(item.observedMins)}</span>
                <strong style={{ color: "#005f73" }}>Trust {item.trust.score}%</strong>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* CLEAN TABBED DEEP-DIVE */}
      <div className="mdt-tabs">
        <button
          className={`mdt-tab ${activeTab === "quality" ? "active" : ""}`}
          onClick={() => setActiveTab("quality")}
        >
          1. Quality & Alerts
        </button>
        <button
          className={`mdt-tab ${activeTab === "trust" ? "active" : ""}`}
          onClick={() => setActiveTab("trust")}
        >
          2. Trust by Purpose
        </button>
        <button
          className={`mdt-tab ${activeTab === "reviews" ? "active" : ""}`}
          onClick={() => setActiveTab("reviews")}
        >
          3. Reviews & Activity
        </button>
      </div>

      {activeTab === "quality" && (
        <div className="grid grid-2">
          <section className="mdt-panel-teal">
            <div className="card-head">
              <div>
                <h2 className="card-title" style={{ color: "#005f73" }}>Freshness & Record Volume</h2>
                <div className="card-hint">Are your datasets arriving on time and complete?</div>
              </div>
              <button className="link-button" style={{ color: "#005f73" }} onClick={() => setScreen("quality")}>
                Full View →
              </button>
            </div>
            <div className="stack" style={{ gap: 10 }}>
              {assetsData.slice(0, 4).map((item) => {
                const volPct = Math.min(100, Math.round((item.actualVolume / Math.max(1, item.dailyVolume)) * 100));
                const freshOk = item.observedMins <= item.freshnessMins;
                return (
                  <div key={item.id} className="mdt-item">
                    <div className="row">
                      <strong style={{ color: "#005f73" }}>{item.name}</strong>
                      <Badge value={freshOk ? "Healthy" : "Warning"} />
                    </div>
                    <div className="small-muted" style={{ marginTop: 4 }}>
                      Volume: <strong>{volPct}%</strong> ({item.actualVolume.toLocaleString()}/{item.dailyVolume.toLocaleString()}) · Last updated {relativeMins(item.observedMins)}
                    </div>
                    <div className="mdt-bar">
                      <span
                        style={{
                          width: `${volPct}%`,
                          background: volPct >= 80 ? "linear-gradient(90deg,#005f73,#0a9396)" : "linear-gradient(90deg,#ae2012,#ee9b00)"
                        }}
                      />
                    </div>
                    {item.missing.length > 0 && (
                      <div style={{ color: "#ae2012", fontSize: 11, fontWeight: 700, marginTop: 5 }}>
                        Missing column: {item.missing.join(", ")}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mdt-panel-coral">
            <div className="card-head">
              <div>
                <h2 className="card-title" style={{ color: "#ae2012" }}>Active Alerts</h2>
                <div className="card-hint">Click an alert to see what probably caused it</div>
              </div>
              <button className="link-button" style={{ color: "#ae2012" }} onClick={() => setScreen("incidents")}>
                Investigate →
              </button>
            </div>
            <div className="stack" style={{ gap: 10 }}>
              {activeIncidents.length > 0 ? (
                activeIncidents.map((inc) => (
                  <div key={inc.id} className="mdt-item" style={{ borderLeft: `4px solid ${inc.severity === "Critical" ? "#ae2012" : "#ee9b00"}` }}>
                    <div className="row">
                      <button className="asset-link" style={{ color: "#005f73" }} onClick={() => openIncident(inc.id)}>
                        {inc.type}
                      </button>
                      <Badge value={inc.severity} />
                    </div>
                    <div className="small-muted" style={{ marginTop: 4 }}>
                      {getAsset(inc.assetId)?.name} · {formatTime(inc.detectedAt)}
                    </div>
                    <div className="small-muted" style={{ marginTop: 3 }}>
                      {latestAlert(getAsset(inc.assetId))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty">Everything looks healthy right now.</div>
              )}
            </div>
            {affectedDepts.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <span className="small-muted" style={{ fontWeight: 700, color: "#7f1d1d" }}>
                  Teams affected:{" "}
                </span>
                {affectedDepts.map((d) => (
                  <span key={d} className="tag" style={{ background: "#fef4dc", color: "#9a3412", border: "1px solid #ee9b00" }}>
                    {d}
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === "trust" && (
        <section className="mdt-panel-sand">
          <div className="card-head" style={{ flexWrap: "wrap" }}>
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>Can you trust this data right now?</h2>
              <div className="card-hint">
                Trust changes depending on what you are using the data for
              </div>
            </div>
            <select
              className="select"
              value={state.purpose}
              onChange={(e) => setPurpose(e.target.value)}
              style={{ width: "auto", minWidth: 210, borderColor: "#ee9b00", background: "#fff", color: "#005f73", fontWeight: 700 }}
            >
              {PURPOSES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-2" style={{ gap: 12 }}>
            {assetsData.map((item) => {
              const drop = item.histTrust.score - item.liveTrust.score;
              return (
                <div key={item.id} className="mdt-item">
                  <div className="row">
                    <button className="asset-link" style={{ color: "#005f73" }} onClick={() => openAsset(item.id)}>
                      {item.name}
                    </button>
                    <Badge value={item.trust.label} />
                  </div>
                  <div className="mdt-bar">
                    <span
                      style={{
                        width: `${item.trust.score}%`,
                        background:
                          item.trust.score < 55
                            ? "linear-gradient(90deg,#ae2012,#ee9b00)"
                            : item.trust.score < 78
                              ? "linear-gradient(90deg,#ee9b00,#e9d8a6)"
                              : "linear-gradient(90deg,#005f73,#0a9396)"
                      }}
                    />
                  </div>
                  <div className="row small-muted" style={{ marginTop: 6 }}>
                    <span>Score: <strong>{item.trust.score}/100</strong></span>
                    {drop > 0 && <span style={{ color: "#ca6702", fontWeight: 700 }}>-{drop} pts for Live use</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === "reviews" && (
        <div className="grid grid-2">
          <section className="mdt-panel-sand">
            <div className="card-head">
              <div>
                <h2 className="card-title" style={{ color: "#005f73" }}>Human Review Queue</h2>
                <div className="card-hint">Decisions are always confirmed by a person</div>
              </div>
              <button className="link-button" style={{ color: "#ca6702" }} onClick={() => setScreen("governance")}>
                Open Reviews →
              </button>
            </div>
            <div className="stack" style={{ gap: 9 }}>
              <div className="mdt-gov-chip" style={{ background: "#fef4dc", border: "1px solid #ee9b00", color: "#92400e" }}>
                <span>Waiting for Approval</span>
                <strong>{pendingCount}</strong>
              </div>
              <div className="mdt-gov-chip" style={{ background: "#dff5f0", border: "1px solid #94d2bd", color: "#005f73" }}>
                <span>Approved</span>
                <strong>{acceptedCount}</strong>
              </div>
              <div className="mdt-gov-chip" style={{ background: "#fde8e4", border: "1px solid #ae2012", color: "#991b1b" }}>
                <span>Rejected</span>
                <strong>{rejectedCount}</strong>
              </div>
              <div className="mdt-gov-chip" style={{ background: "#e6f4f3", border: "1px solid #0a9396", color: "#005f73" }}>
                <span>Needs More Checking</span>
                <strong>{reviewMoreCount}</strong>
              </div>
            </div>
          </section>

          <section className="mdt-panel-teal">
            <div className="card-head">
              <div>
                <h2 className="card-title" style={{ color: "#005f73" }}>Recent Updates</h2>
                <div className="card-hint">Latest changes across the platform</div>
              </div>
              <button className="link-button" style={{ color: "#005f73" }} onClick={() => setScreen("audit")}>
                Full Log →
              </button>
            </div>
            <div className="stack" style={{ gap: 8 }}>
              {state.audit.slice(0, 5).map((entry) => (
                <div key={entry.id} className="mdt-item">
                  <div className="row">
                    <Badge value={entry.type} />
                    <span className="small-muted">{formatTime(entry.time)}</span>
                  </div>
                  <div className="small-muted" style={{ marginTop: 4 }}>{entry.message}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SIMULATE ISSUE MODAL */}
      {simOpen && (
        <div className="mdt-modal-backdrop" onClick={() => setSimOpen(false)}>
          <div className="mdt-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="row" style={{ marginBottom: 12 }}>
              <div>
                <div className="eyebrow" style={{ color: "#ca6702", marginBottom: 2 }}>
                  DEMO SCENARIO
                </div>
                <h3 style={{ margin: 0, color: "#005f73", fontSize: 16 }}>
                  Simulate a Data Issue
                </h3>
              </div>
              <button
                className="link-button"
                style={{ color: "#64748b", fontSize: 16 }}
                onClick={() => setSimOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="stack" style={{ gap: 12 }}>
              <label className="field" style={{ color: "#005f73" }}>
                What should go wrong?
                <select
                  className="select"
                  value={simPreset}
                  onChange={(e) => setSimPreset(e.target.value)}
                  style={{ borderColor: "#94d2bd" }}
                >
                  <option value="vessel-stale">Stale feed + volume drop (2h late, 420 records)</option>
                  <option value="cargo-drop">Sudden cargo volume drop (180 records)</option>
                  <option value="eta-schema">Missing ETA column (schema break)</option>
                  <option value="delay-spike">Delayed-vessel spike (96 delayed)</option>
                </select>
              </label>

              <label className="field" style={{ color: "#005f73" }}>
                Which dataset?
                <select
                  className="select"
                  value={simAssetId}
                  onChange={(e) => setSimAssetId(e.target.value)}
                  style={{ borderColor: "#94d2bd" }}
                >
                  {state.assets.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.department})
                    </option>
                  ))}
                </select>
              </label>

              <div className="row" style={{ marginTop: 6, justifyContent: "flex-end", gap: 8 }}>
                <button className="btn secondary" onClick={() => setSimOpen(false)}>
                  Cancel
                </button>
                <button
                  className="btn mdt-glow-btn"
                  onClick={() => {
                    setSimOpen(false);
                    injectIncident(simPreset, simAssetId);
                  }}
                >
                  Run & Diagnose →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}