import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader } from "../components/UI";
import { VOYAGES, getReadiness } from "../utils/maritime";

const READINESS_STYLES = `
  .rdy-root {
    animation: rdyEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.25), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(174, 32, 18, 0.08), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes rdyEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes rdySheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes rdyPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  .rdy-hero {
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

  .rdy-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18), transparent);
    animation: rdySheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .rdy-hero-inner { position: relative; z-index: 1; }

  .rdy-live-pill {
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

  .rdy-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: rdyPulse 2s infinite;
  }

  .rdy-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .rdy-kpi {
    min-width: 0;
    border-radius: 14px;
    padding: 14px 16px;
    border: 1px solid rgba(148, 210, 189, 0.6);
    background: linear-gradient(160deg, #fff 0%, #f1faf8 100%);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .rdy-kpi:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 22px rgba(0, 95, 115, 0.14);
  }

  .rdy-kpi-label { color: #005f73; font-size: 10px; font-weight: 700; }
  .rdy-kpi-value { margin-top: 6px; font: 800 26px Manrope, sans-serif; color: #003844; }
  .rdy-kpi-note { margin-top: 2px; color: #64748b; font-size: 10px; line-height: 1.45; }

  .rdy-panel {
    border-radius: 16px;
    padding: 18px;
    margin-bottom: 14px;
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .rdy-vessel-card {
    display: grid;
    grid-template-columns: minmax(185px, 0.72fr) minmax(0, 2fr);
    gap: 16px;
    align-items: stretch;
    padding: 16px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.88);
    border: 1px solid rgba(0, 95, 115, 0.15);
  }

  .rdy-vessel-card + .rdy-vessel-card { margin-top: 11px; }

  .rdy-vessel-summary {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
    padding: 16px;
    border-radius: 12px;
    background: linear-gradient(155deg, #f8fcfb 0%, #e7f6f3 100%);
    border: 1px solid #c5e5dc;
  }

  .rdy-vessel-name { color: #003844; font: 700 14px Manrope, sans-serif; line-height: 1.35; }
  .rdy-vessel-id { margin-top: 4px; color: #64748b; font: 10px Consolas, monospace; }

  .rdy-overall {
    display: inline-flex;
    align-items: center;
    margin-top: 15px;
    padding: 8px 11px;
    border-radius: 10px;
    font: 800 15px Manrope, sans-serif;
  }

  .rdy-overall-ready { background: #e2f2ee; color: #005f73; border: 1px solid #94d2bd; }
  .rdy-overall-not-ready { background: #fdece7; color: #ae2012; border: 1px solid #f2b4a5; }
  .rdy-overall-verification { background: #fcf4de; color: #9a3412; border: 1px solid #e9d8a6; }

  .rdy-departments {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .rdy-dept-tile {
    min-width: 0;
    padding: 12px;
    border-radius: 11px;
    background: #fff;
    border: 1px solid rgba(0, 95, 115, 0.13);
  }

  .rdy-dept-ready { border-left: 4px solid #0a9396; }
  .rdy-dept-not-ready { border-left: 4px solid #ae2012; background: linear-gradient(145deg, #fff 0%, #fff8f6 100%); }
  .rdy-dept-verification { border-left: 4px solid #ee9b00; background: linear-gradient(145deg, #fff 0%, #fffaf0 100%); }

  .rdy-dept-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 8px;
  }

  .rdy-dept-name { color: #005f73; font-size: 11px; font-weight: 800; line-height: 1.35; }
  .rdy-dept-evidence { color: #334155; font-size: 10px; line-height: 1.5; }
  .rdy-dept-meta { margin-top: 5px; color: #64748b; font-size: 9px; line-height: 1.45; }

  @media (max-width: 960px) {
    .rdy-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .rdy-vessel-card { grid-template-columns: minmax(155px, 0.65fr) minmax(0, 2fr); gap: 11px; }
  }

  @media (max-width: 600px) {
    .rdy-kpi-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
    .rdy-kpi { padding: 12px; }
    .rdy-kpi-value { font-size: 22px; }
    .rdy-panel { padding: 13px; }
    .rdy-vessel-card { grid-template-columns: 1fr; padding: 11px; }
    .rdy-vessel-summary { padding: 13px; }
    .rdy-departments { grid-template-columns: 1fr; }
    .rdy-dept-top { align-items: center; }
  }

  @media (prefers-reduced-motion: reduce) {
    .rdy-root, .rdy-hero::before, .rdy-dot { animation: none; }
    .rdy-kpi { transition: none; }
    .rdy-kpi:hover { transform: none; }
  }
`;

export default function ReadinessPage() {
  const { state } = useApp();
  const vessels = VOYAGES.map((v) => ({ vessel: v, readiness: getReadiness(v, state.assets) }));
  const readyCount = vessels.filter((item) => item.readiness.overall === "Ready").length;
  const notReadyCount = vessels.filter((item) => item.readiness.overall === "Not Ready").length;
  const verificationCount = vessels.filter((item) => item.readiness.overall === "Needs Verification").length;

  return (
    <div className="rdy-root">
      <style>{READINESS_STYLES}</style>
      <PageHeader
        eyebrow="DEPARTURE CHECK"
        title="Unified Vessel Readiness"
        subtitle="A check passes fully only when the fact is satisfied and its source dataset is trusted."
      />

      <section className="rdy-hero">
        <div className="rdy-hero-inner">
          <span className="rdy-live-pill">
            <span className="rdy-dot" />
            DEPARTURE READINESS · EVIDENCE-LED
          </span>
          <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 20 }}>
            Readiness across {VOYAGES.length} scheduled vessels
          </h2>
          <div style={{ fontSize: 12, color: "#d5f4f1" }}>
            Four department checks combine operational facts with source-data trust.
          </div>
        </div>
      </section>

      <section className="rdy-kpi-grid">
        <article className="rdy-kpi" style={{ borderTop: "4px solid #0a9396" }}>
          <div className="rdy-kpi-label">Ready</div>
          <div className="rdy-kpi-value" style={{ color: "#0a9396" }}>{readyCount}</div>
          <div className="rdy-kpi-note">All checks passed with trusted data</div>
        </article>
        <article className="rdy-kpi" style={{ borderTop: "4px solid #ae2012" }}>
          <div className="rdy-kpi-label">Not Ready</div>
          <div className="rdy-kpi-value" style={{ color: "#ae2012" }}>{notReadyCount}</div>
          <div className="rdy-kpi-note">One or more checks failed</div>
        </article>
        <article className="rdy-kpi" style={{ borderTop: "4px solid #ee9b00" }}>
          <div className="rdy-kpi-label">Needs Verification</div>
          <div className="rdy-kpi-value" style={{ color: "#ca6702" }}>{verificationCount}</div>
          <div className="rdy-kpi-note">Evidence requires human review</div>
        </article>
        <article className="rdy-kpi" style={{ borderTop: "4px solid #005f73" }}>
          <div className="rdy-kpi-label">Vessels Checked</div>
          <div className="rdy-kpi-value" style={{ color: "#005f73" }}>{vessels.length}</div>
          <div className="rdy-kpi-note">Four departments per vessel</div>
        </article>
      </section>

      <section className="rdy-panel">
        <div className="card-head">
          <div>
            <h2 className="card-title" style={{ color: "#005f73" }}>Vessel Readiness by Department</h2>
            <div className="card-hint">Readiness is determined by operational evidence and the trust level of its source.</div>
          </div>
          <span className="status" style={{ background: "#e7f6f3", borderColor: "#94d2bd", color: "#005f73" }}>
            {vessels.length} vessels
          </span>
        </div>

        <div>
          {vessels.map(({ vessel: v, readiness: r }) => (
            <article className="rdy-vessel-card" key={v.id}>
              <div className="rdy-vessel-summary">
                <div className="rdy-vessel-name">{v.name}</div>
                <div className="rdy-vessel-id">{v.id} · BERTH {v.berth}</div>
                <div className={`rdy-overall ${r.overall === "Ready" ? "rdy-overall-ready" : r.overall === "Not Ready" ? "rdy-overall-not-ready" : "rdy-overall-verification"}`}>
                  {r.overall}
                </div>
              </div>

              <div className="rdy-departments">
                {r.checks.map((c) => (
                  <div
                    className={`rdy-dept-tile ${c.result === "Ready" ? "rdy-dept-ready" : c.result === "Not Ready" ? "rdy-dept-not-ready" : "rdy-dept-verification"}`}
                    key={c.dept}
                  >
                    <div className="rdy-dept-top">
                      <div className="rdy-dept-name">{c.dept}</div>
                      <Badge value={c.result} />
                    </div>
                    <div className="rdy-dept-evidence">{c.detail}</div>
                    <div className="rdy-dept-meta">Owner: {c.owner} · Data trust: {c.trust}</div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
