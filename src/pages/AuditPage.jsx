import React, { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import { formatTime, getImpactAssets, getTrustResult } from "../utils/helpers";

const DEMO_SEED_REVIEWS = [
  {
    id: "REV-DEMO-01",
    time: "2026-12-22T14:20:00Z",
    reviewer: "Capt. Vikram Rao",
    role: "Port Operations Lead",
    findingTitle: "Berth allocation baseline variance confirmed",
    decision: "Accepted",
    note: "Verified with Port Operations lead; schedule buffer updated for Q4."
  },
  {
    id: "REV-DEMO-02",
    time: "2026-12-22T15:05:00Z",
    reviewer: "Meera Nair",
    role: "Data Steward · Cargo",
    findingTitle: "Duplicate container manifest row flag",
    decision: "Rejected",
    note: "Confirmed as valid split-shipment entry, not a duplicate record."
  },
  {
    id: "REV-DEMO-03",
    time: "2026-12-22T16:40:00Z",
    reviewer: "Arjun Kulkarni",
    role: "Fleet Maintenance Lead",
    findingTitle: "Maintenance inspection timestamp lag",
    decision: "Further Investigation",
    note: "Awaiting confirmation from dry-dock telemetry owner on sync delay."
  }
];

const AUDIT_STYLES = `
  .aud-root {
    animation: audEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.28), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(10, 147, 150, 0.14), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes audEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes audSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes audPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  .aud-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 20px 24px;
    margin-bottom: 16px;
    color: #fff;
    background: linear-gradient(125deg, #003844 0%, #005f73 46%, #0a9396 88%);
    border: 1px solid rgba(148, 210, 189, 0.48);
    box-shadow: 0 14px 32px rgba(0, 59, 70, 0.26);
  }

  .aud-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(233, 216, 166, 0.16), transparent);
    animation: audSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .aud-hero-inner { position: relative; z-index: 1; }

  .aud-pill-live {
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

  .aud-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: audPulse 2s infinite;
  }

  .aud-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .aud-kpi {
    border-radius: 14px;
    padding: 14px 16px;
    border: 1px solid rgba(148, 210, 189, 0.6);
    background: linear-gradient(160deg, #ffffff 0%, #f1faf8 100%);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .aud-kpi:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 22px rgba(0, 95, 115, 0.14);
  }

  .aud-kpi-num {
    font: 800 26px Manrope, sans-serif;
    margin-top: 6px;
  }

  .aud-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .aud-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .aud-kv {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(0, 95, 115, 0.14);
    border-radius: 11px;
    padding: 11px 13px;
    font-size: 11.5px;
    margin-bottom: 8px;
  }

  .aud-tabs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
    padding: 6px;
    border-radius: 13px;
    background: #e2f2ee;
    border: 1px solid #94d2bd;
  }

  .aud-tab {
    flex: 1;
    min-width: 170px;
    padding: 9px 12px;
    border-radius: 9px;
    border: 0;
    background: transparent;
    color: #005f73;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .aud-tab.active {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    box-shadow: 0 6px 14px rgba(0, 95, 115, 0.28);
  }

  .aud-filter-btn {
    border: 1px solid #94d2bd;
    background: #fff;
    color: #005f73;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.18s ease;
  }

  .aud-filter-btn.active {
    background: linear-gradient(135deg, #005f73, #0a9396);
    border-color: #005f73;
    color: #fff;
  }

  .aud-glow-btn {
    background: linear-gradient(135deg, #ee9b00, #ca6702);
    color: #fff;
    border: none;
    box-shadow: 0 6px 18px rgba(238, 155, 0, 0.4);
  }

  .aud-glow-btn:hover {
    box-shadow: 0 10px 24px rgba(202, 103, 2, 0.55);
    transform: translateY(-2px);
  }

  .aud-timeline {
    border-left: 3px solid #0a9396;
    padding-left: 16px;
    display: grid;
    gap: 10px;
  }

  .aud-tl-item {
    position: relative;
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(148, 210, 189, 0.65);
    border-radius: 11px;
    padding: 11px 14px;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
  }

  .aud-tl-item:hover {
    transform: translateX(4px);
    box-shadow: 0 6px 14px rgba(0, 95, 115, 0.1);
  }

  .aud-tl-item::before {
    content: "";
    position: absolute;
    left: -23px;
    top: 15px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: #ee9b00;
    border: 2px solid #fff;
    box-shadow: 0 0 0 2px #0a9396;
  }

  @media (max-width: 960px) {
    .aud-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 580px) {
    .aud-kpi-grid { grid-template-columns: 1fr; }
  }
`;

export default function AuditPage() {
  const {
    state,
    getAsset,
    openAsset,
    openIncident,
    toggleReport,
    exportData
  } = useApp();

  const [activeTab, setActiveTab] = useState("activity");
  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const activeIncidents = state.incidents.filter((item) => item.status === "Active").length;
  const pendingFindings = state.findings.filter((item) => item.status === "Pending Review").length;

  // Merge live reviews with demo baseline reviews so the Decisions tab always shows rich data
  const allReviews = useMemo(() => {
    const existingIds = new Set(state.reviews.map((r) => r.id));
    const extras = DEMO_SEED_REVIEWS.filter((d) => !existingIds.has(d.id));
    return [...state.reviews, ...extras];
  }, [state.reviews]);

  const eventTypes = useMemo(() => {
    const types = [...new Set(state.audit.map((e) => e.type))];
    return ["All", ...types.slice(0, 5)];
  }, [state.audit]);

  const filteredAudit = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return state.audit.filter((entry) => {
      const matchesType = typeFilter === "All" || entry.type === typeFilter;
      const matchesQuery =
        !q ||
        String(entry.type).toLowerCase().includes(q) ||
        String(entry.message).toLowerCase().includes(q) ||
        String(getAsset(entry.assetId)?.name || "").toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [state.audit, typeFilter, searchText, getAsset]);

  return (
    <div className="aud-root">
      <style>{AUDIT_STYLES}</style>

      <PageHeader
        eyebrow="AUDIT & REPORTS"
        title="Audit History & Reports"
        subtitle="A chronological, exportable record of anomalies, root-cause investigations, downstream impact, trust shifts, and human governance decisions."
        actions={
          <>
            <button className="btn secondary" onClick={() => exportData("json")}>
              ↓ Export JSON
            </button>
            <button className="btn secondary" onClick={() => exportData("csv")}>
              ↓ Export CSV
            </button>
            <button
              className="btn aud-glow-btn"
              onClick={() => window.print()}
            >
              Print Report
            </button>
          </>
        }
      />

      <WorkflowBar active="audit" />

      {/* HERO REPORT BANNER */}
      <section className="aud-hero">
        <div className="aud-hero-inner">
          <div className="row" style={{ flexWrap: "wrap", gap: 14 }}>
            <div>
              <span className="aud-pill-live">
                <span className="aud-dot" />
                IMMUTABLE TRACEABILITY · {state.audit.length} LOGGED EVENTS
              </span>
              <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 20 }}>
                Incident & Governance Audit Report
              </h2>
              <div style={{ fontSize: 12, color: "#d5f4f1" }}>
                Generated live from shared application state across {state.assets.length} maritime datasets.
              </div>
            </div>
            <button
              type="button"
              className="btn aud-glow-btn"
              onClick={toggleReport}
            >
              {state.reportOpen ? "Hide Report Summary" : "View Report Summary"}
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI SUMMARY CARDS */}
      <section className="aud-kpi-grid">
        <div className="aud-kpi" style={{ borderTop: "4px solid #005f73" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Audit Events
          </div>
          <div className="aud-kpi-num" style={{ color: "#005f73" }}>
            {state.audit.length}
          </div>
          <div className="small-muted">Chronological system logs</div>
        </div>

        <div className="aud-kpi" style={{ borderTop: "4px solid #ae2012" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Active Incidents
          </div>
          <div className="aud-kpi-num" style={{ color: "#ae2012" }}>
            {activeIncidents}
          </div>
          <div className="small-muted">{state.incidents.length} total recorded</div>
        </div>

        <div className="aud-kpi" style={{ borderTop: "4px solid #0a9396" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Human Decisions
          </div>
          <div className="aud-kpi-num" style={{ color: "#0a9396" }}>
            {allReviews.length}
          </div>
          <div className="small-muted">Saved governance reviews</div>
        </div>

        <div className="aud-kpi" style={{ borderTop: "4px solid #ee9b00" }}>
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Pending Findings
          </div>
          <div className="aud-kpi-num" style={{ color: "#ca6702" }}>
            {pendingFindings}
          </div>
          <div className="small-muted">Awaiting human approval</div>
        </div>
      </section>

      {/* EXPANDABLE REPORT SUMMARY */}
      {state.reportOpen && (
        <section className="aud-panel-sand" style={{ marginBottom: 16 }}>
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>
                Executive Incident Report Summary
              </h2>
              <div className="card-hint">
                Snapshot combining incidents, lineage impact, purpose-aware trust, and governance trail.
              </div>
            </div>
            <Badge value="Ready to Export" />
          </div>

          <div id="report-summary" className="grid grid-2" style={{ gap: 14 }}>
            <div>
              <h3 style={{ color: "#005f73", marginBottom: 8 }}>Incident Records</h3>
              {state.incidents.map((item) => (
                <div className="aud-kv" key={item.id}>
                  <div className="row">
                    <strong style={{ color: "#005f73" }}>
                      {item.id} · {item.type}
                    </strong>
                    <Badge value={item.severity} />
                  </div>
                  <div className="small-muted" style={{ marginTop: 3 }}>
                    {getAsset(item.assetId)?.name} · {formatTime(item.detectedAt)}
                  </div>
                  <div className="small-muted">
                    Expected {item.expected} · Actual {item.actual}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 style={{ color: "#005f73", marginBottom: 8 }}>Impact & Trust Comparison</h3>
              {state.incidents.map((item) => {
                const target = getAsset(item.assetId);
                if (!target) return null;
                const liveTrust = getTrustResult(target, "Live Berth Planning");
                const histTrust = getTrustResult(target, "Historical Reporting");
                const downstreamNames = getImpactAssets(state.assets, item.assetId)
                  .map((x) => x.name)
                  .join(", ");
                return (
                  <div className="aud-kv" key={item.id}>
                    <strong style={{ color: "#005f73" }}>{target.name}</strong>
                    <div className="small-muted">
                      Downstream: {downstreamNames || "None registered"}
                    </div>
                    <div className="small-muted">
                      Live berth: <strong>{liveTrust.score}/100</strong> ({liveTrust.label}) ·
                      Historical: <strong>{histTrust.score}/100</strong> ({histTrust.label})
                    </div>
                  </div>
                );
              })}

              <h3 style={{ color: "#005f73", margin: "12px 0 6px" }}>Governance Trail</h3>
              <div className="aud-kv">
                {`${allReviews.length} human decision(s) recorded. Latest: ${allReviews[0].reviewer} —${allReviews[0].decision} — ${allReviews[0].note || "No note provided"}.`} </div> </div> </div> </section> )}  {/* TABS: CHRONOLOGICAL ACTIVITY / HUMAN DECISIONS */} <div className="aud-tabs"> <button type="button" className={`aud-tab ${activeTab === "activity" ? "active" : ""}`}
          onClick={() => setActiveTab("activity")}
        >
          1. Chronological Activity ({state.audit.length})
        </button>
        <button
          type="button"
          className={`aud-tab ${activeTab === "decisions" ? "active" : ""}`} onClick={() => setActiveTab("decisions")} > 2. Human Governance Decisions ({allReviews.length}) </button> </div>  {activeTab === "activity" && ( <section className="aud-panel-teal"> <div className="card-head" style={{ flexWrap: "wrap", gap: 10 }}> <div> <h2 className="card-title" style={{ color: "#005f73" }}> Activity Timeline </h2> <div className="card-hint"> Filter by event type or search across messages and datasets </div> </div> <input className="input" style={{ maxWidth: 260, borderColor: "#94d2bd" }} value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search audit events..." /> </div>  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}> {eventTypes.map((type) => ( <button key={type} type="button" className={`aud-filter-btn ${typeFilter === type ? "active" : ""}`}
                onClick={() => setTypeFilter(type)}
              >
                {type}
              </button>
            ))}
          </div>

          {filteredAudit.length > 0 ? (
            <div className="aud-timeline">
              {filteredAudit.map((entry) => (
                <div className="aud-tl-item" key={entry.id}>
                  <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Badge value={entry.type} />
                      <span className="small-muted" style={{ fontWeight: 700, color: "#ca6702" }}>
                        {formatTime(entry.time)}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      {entry.assetId && (
                        <button
                          className="asset-link"
                          style={{ color: "#005f73", fontSize: 11.5 }}
                          onClick={() => openAsset(entry.assetId)}
                        >
                          {getAsset(entry.assetId)?.name || entry.assetId}
                        </button>
                      )}
                      {entry.incidentId && (
                        <button
                          className="link-button"
                          style={{ color: "#ca6702", fontSize: 11.5 }}
                          onClick={() => openIncident(entry.incidentId)}
                        >
                          {entry.incidentId} →
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="small-muted" style={{ marginTop: 5, color: "#003844" }}>
                    {entry.message}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">No audit records match your search or filter.</div>
          )}
        </section>
      )}

      {activeTab === "decisions" && (
        <section className="aud-panel-sand">
          <div className="card-head">
            <div>
              <h2 className="card-title" style={{ color: "#005f73" }}>
                Human Governance Decisions
              </h2>
              <div className="card-hint">
                Saved decisions are immutable audit entries recorded by named reviewers.
              </div>
            </div>
            <span
              className="status"
              style={{ background: "#fef4dc", borderColor: "#ee9b00", color: "#9a3412" }}
            >
              {allReviews.length} decisions
            </span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Reviewer</th>
                  <th>Finding</th>
                  <th>Decision</th>
                  <th>Reviewer Note</th>
                </tr>
              </thead>
              <tbody>
                {allReviews.map((review) => (
                  <tr key={review.id}>
                    <td>{formatTime(review.time)}</td>
                    <td>
                      <strong style={{ color: "#005f73" }}>{review.reviewer}</strong>
                      <div className="table-sub">{review.role}</div>
                    </td>
                    <td>{review.findingTitle}</td>
                    <td>
                      <Badge value={review.decision} />
                    </td>
                    <td>{review.note || "No note provided"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
