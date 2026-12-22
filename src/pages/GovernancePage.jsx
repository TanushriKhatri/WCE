import React, { useEffect, useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import {
  formatTime,
  getImpactAssets,
  getRootCauses,
  getTrustResult
} from "../utils/helpers";

const QUICK_NOTES = [
  "Confirmed with Vessel Ops team. Upstream feed restart scheduled.",
  "Evidence insufficient. Hold changes until next telemetry cycle.",
  "Escalated to Data Owner for schema and SLA remediation.",
  "Verified acceptable for historical reporting only."
];

const DEMO_SEED_FINDINGS = [
  {
    id: "FND-DEMO-ACC",
    title: "Berth allocation baseline variance confirmed",
    assetId: "ASSET-PRT-002",
    status: "Accepted",
    note: "Verified with Port Operations lead; schedule buffer updated for Q4.",
    isDemo: true
  },
  {
    id: "FND-DEMO-REJ",
    title: "Duplicate container manifest row flag",
    assetId: "ASSET-CRG-003",
    status: "Rejected",
    note: "Confirmed as valid split-shipment entry, not a duplicate record.",
    isDemo: true
  },
  {
    id: "FND-DEMO-INV",
    title: "Maintenance inspection timestamp lag",
    assetId: "ASSET-MNT-004",
    status: "Further Investigation",
    note: "Awaiting confirmation from dry-dock telemetry owner on sync delay.",
    isDemo: true
  }
];

const GOV_STYLES = `
  .gov-root {
    animation: govEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.28), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.14), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(10, 147, 150, 0.14), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes govEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes govSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes govPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(238, 155, 0, 0.55); }
    50% { box-shadow: 0 0 0 9px rgba(238, 155, 0, 0); }
  }

  @keyframes govBar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  .gov-hero {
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

  .gov-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 36%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(233, 216, 166, 0.16), transparent);
    animation: govSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .gov-hero-inner { position: relative; z-index: 1; }

  .gov-pill-live {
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

  .gov-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ee9b00;
    animation: govPulse 2s infinite;
  }

  .gov-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .gov-kpi {
    border-radius: 14px;
    padding: 14px 16px;
    border: 1px solid rgba(148, 210, 189, 0.6);
    background: linear-gradient(160deg, #ffffff 0%, #f1faf8 100%);
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
    cursor: pointer;
    text-align: left;
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  }

  .gov-kpi:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 22px rgba(0, 95, 115, 0.14);
    border-color: #0a9396;
  }

  .gov-kpi.active-kpi {
    border-color: #ee9b00;
    box-shadow: 0 0 0 2px rgba(238, 155, 0, 0.35), 0 10px 20px rgba(0, 95, 115, 0.12);
  }

  .gov-kpi-num {
    font: 800 26px Manrope, sans-serif;
    margin-top: 6px;
  }

  .gov-panel-teal {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .gov-panel-sand {
    background: linear-gradient(155deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(202, 103, 2, 0.09);
  }

  .gov-filter-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }

  .gov-filter-btn {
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

  .gov-filter-btn.active {
    background: linear-gradient(135deg, #005f73, #0a9396);
    border-color: #005f73;
    color: #fff;
  }

  .gov-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border-radius: 12px;
    border: 1px solid rgba(148, 210, 189, 0.65);
    background: rgba(255, 255, 255, 0.9);
    text-align: left;
    cursor: pointer;
    transition: all 0.18s ease;
  }

  .gov-item:hover {
    transform: translateX(3px);
    border-color: #0a9396;
  }

  .gov-item.selected {
    background: linear-gradient(135deg, #fffdf6 0%, #fef4dc 100%);
    border: 2px solid #ee9b00;
    box-shadow: 0 8px 18px rgba(238, 155, 0, 0.2);
  }

  .gov-kv {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(0, 95, 115, 0.14);
    border-radius: 11px;
    padding: 11px 13px;
    font-size: 11.5px;
  }

  .gov-note-chip {
    border: 1px solid #e9d8a6;
    background: #fff;
    color: #7a4400;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 10px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.16s ease;
  }

  .gov-note-chip:hover {
    background: #ee9b00;
    border-color: #ee9b00;
    color: #002b36;
  }

  .gov-bar {
    height: 9px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.2);
    overflow: hidden;
    margin-top: 8px;
  }

  .gov-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #94d2bd, #e9d8a6, #ee9b00);
    transform-origin: left center;
    animation: govBar 0.75s ease-out both;
  }

  .gov-btn-accept {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    border: none;
    box-shadow: 0 5px 14px rgba(10, 147, 150, 0.35);
  }

  .gov-btn-reject {
    background: linear-gradient(135deg, #9b2226, #ae2012);
    color: #fff;
    border: none;
    box-shadow: 0 5px 14px rgba(174, 32, 18, 0.3);
  }

  .gov-btn-investigate {
    background: linear-gradient(135deg, #ca6702, #ee9b00);
    color: #fff;
    border: none;
    box-shadow: 0 5px 14px rgba(238, 155, 0, 0.35);
  }

  .gov-saved-banner {
    margin-top: 10px;
    padding: 9px 12px;
    border-radius: 10px;
    background: #dff5f0;
    border: 1px solid #0a9396;
    color: #005f73;
    font-size: 11.5px;
    font-weight: 700;
  }

  @media (max-width: 960px) {
    .gov-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 580px) {
    .gov-kpi-grid { grid-template-columns: 1fr; }
  }
`;

export default function GovernancePage() {
  const {
    state,
    getAsset,
    getCurrentIncident,
    setActiveFindingId,
    saveReview,
    openAsset,
    openIncident,
    setScreen
  } = useApp();

  const [demoOverrides, setDemoOverrides] = useState({});
  const [statusFilter, setStatusFilter] = useState("All");
  const [savedMsg, setSavedMsg] = useState("");

  // Combine live state.findings with seeded demo items so all statuses have data
  const allFindings = useMemo(() => {
    const existingIds = new Set(state.findings.map((f) => f.id));
    const extras = DEMO_SEED_FINDINGS.filter((d) => !existingIds.has(d.id)).map((d) => {
      const ov = demoOverrides[d.id];
      return ov ? { ...d, status: ov.status, note: ov.note } : d;
    });
    return [...state.findings, ...extras];
  }, [state.findings, demoOverrides]);

  const current = getCurrentIncident();
  const findingForIncident = current
    ? allFindings.find((f) => f.incidentId === current.id)
    : null;
  const selectedId =
    state.activeFindingId || findingForIncident?.id || allFindings[0]?.id;
  const selected =
    allFindings.find((f) => f.id === selectedId) || allFindings[0];

  const [note, setNote] = useState(selected?.note || "");

  useEffect(() => {
    setNote(selected?.note || "");
    setSavedMsg("");
  }, [selected?.id, selected?.note]);

  const counts = useMemo(() => {
    return {
      pending: allFindings.filter((i) => i.status === "Pending Review").length,
      accepted: allFindings.filter((i) => i.status === "Accepted").length,
      rejected: allFindings.filter((i) => i.status === "Rejected").length,
      investigate: allFindings.filter((i) => i.status === "Further Investigation").length
    };
  }, [allFindings]);

  const finalized = counts.accepted + counts.rejected;
  const progressPct = Math.round(
    (finalized / Math.max(1, allFindings.length)) * 100
  );

  const visibleFindings = useMemo(() => {
    if (statusFilter === "All") return allFindings;
    return allFindings.filter((f) => f.status === statusFilter);
  }, [allFindings, statusFilter]);

  const handleFilterChange = (nextFilter) => {
    setStatusFilter(nextFilter);
    const list =
      nextFilter === "All"
        ? allFindings
        : allFindings.filter((f) => f.status === nextFilter);
    if (list.length > 0 && !list.some((item) => item.id === selected?.id)) {
      setActiveFindingId(list[0].id);
    }
  };

  const relatedIncident = selected?.incidentId
    ? state.incidents.find((item) => item.id === selected.incidentId)
    : state.incidents.find((item) => item.assetId === selected?.assetId);

  const relatedAsset = getAsset(selected?.assetId);
  const cause = relatedIncident
    ? getRootCauses(state.assets, relatedIncident)[0]
    : null;
  const trustResult = relatedAsset
    ? getTrustResult(relatedAsset, state.purpose)
    : null;
  const downstream = relatedIncident
    ? getImpactAssets(state.assets, relatedIncident.assetId)
    : [];

  const handleDecision = (decision) => {
    if (!selected) return;
    if (selected.isDemo) {
      setDemoOverrides((prev) => ({
        ...prev,
        [selected.id]: { status: decision, note: note.trim() }
      }));
      setSavedMsg(`Updated demo finding ${selected.id} to "${decision}".`); } else { saveReview(selected.id, decision, note.trim()); setSavedMsg(`Saved "${decision}" decision for ${selected.id} and logged to Audit History.`);
    }
  };

  return (
    <div className="gov-root">
      <style>{GOV_STYLES}</style>

      <PageHeader
        eyebrow="HUMAN REVIEW"
        title="Governance & Human Review"
        subtitle="Review evidence, record an auditable decision, and leave a note for the responsible team. Findings are never auto-approved."
        actions={
          <button
            className="btn"
            style={{ background: "linear-gradient(135deg, #005f73, #0a9396)" }}
            onClick={() => setScreen("audit")}
          >
            Open Audit History →
          </button>
        }
      />

      <WorkflowBar active="governance" />

      {/* HERO PROGRESS BANNER */}
      <section className="gov-hero">
        <div className="gov-hero-inner">
          <div className="row" style={{ flexWrap: "wrap", gap: 12 }}>
            <div>
              <span className="gov-pill-live">
                <span className="gov-dot" />
                HUMAN-IN-THE-LOOP CONTROL · NO AUTO-APPROVAL
              </span>
              <h2 style={{ margin: "8px 0 3px", color: "#fff", fontSize: 20 }}>
                Governance Review Queue
              </h2>
              <div style={{ fontSize: 12, color: "#d5f4f1" }}>
                Reviewer: <strong>{state.user.name}</strong> ({state.user.role}) ·{" "}
                {counts.pending} pending approval · {allFindings.length} total findings
              </div>
            </div>
            <div style={{ minWidth: 220 }}>
              <div className="row" style={{ fontSize: 11, color: "#e9d8a6", fontWeight: 700 }}>
                <span>Completion</span>
                <span>
                  {finalized} / {allFindings.length} finalized ({progressPct}%)
                </span>
              </div>
              <div className="gov-bar">
                <span style={{ width: `${progressPct}\%` }} /> </div> </div> </div> </div> </section>  {/* KPI FILTER CARDS */} <section className="gov-kpi-grid"> <button type="button" className={`gov-kpi ${statusFilter === "Pending Review" ? "active-kpi" : ""}`}
          style={{ borderTop: "4px solid #ee9b00" }}
          onClick={() => handleFilterChange("Pending Review")}
        >
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Pending Review
          </div>
          <div className="gov-kpi-num" style={{ color: "#ca6702" }}>{counts.pending}</div>
          <div className="small-muted">Waiting for human decision</div>
        </button>

        <button
          type="button"
          className={`gov-kpi ${statusFilter === "Accepted" ? "active-kpi" : ""}`} style={{ borderTop: "4px solid #0a9396" }} onClick={() => handleFilterChange("Accepted")} > <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}> Accepted </div> <div className="gov-kpi-num" style={{ color: "#0a9396" }}>{counts.accepted}</div> <div className="small-muted">Confirmed by reviewer</div> </button>  <button type="button" className={`gov-kpi ${statusFilter === "Rejected" ? "active-kpi" : ""}`}
          style={{ borderTop: "4px solid #ae2012" }}
          onClick={() => handleFilterChange("Rejected")}
        >
          <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}>
            Rejected
          </div>
          <div className="gov-kpi-num" style={{ color: "#ae2012" }}>{counts.rejected}</div>
          <div className="small-muted">Dismissed with rationale</div>
        </button>

        <button
          type="button"
          className={`gov-kpi ${statusFilter === "Further Investigation" ? "active-kpi" : ""}`} style={{ borderTop: "4px solid #005f73" }} onClick={() => handleFilterChange("Further Investigation")} > <div className="small-muted" style={{ fontWeight: 700, color: "#005f73" }}> Investigating </div> <div className="gov-kpi-num" style={{ color: "#005f73" }}>{counts.investigate}</div> <div className="small-muted">Needs more checks</div> </button> </section>  {/* MAIN TWO-COLUMN REVIEW WORKSPACE */} <div className="grid grid-3" style={{ alignItems: "start", marginBottom: 14 }}> <section className="gov-panel-teal"> <div className="card-head"> <div> <h2 className="card-title" style={{ color: "#005f73" }}> Suggested Findings </h2> <div className="card-hint"> Showing {visibleFindings.length} of {allFindings.length} items </div> </div> </div>  <div className="gov-filter-row"> {[ "All", "Pending Review", "Accepted", "Rejected", "Further Investigation" ].map((f) => ( <button key={f} type="button" className={`gov-filter-btn ${statusFilter === f ? "active" : ""}`}
                onClick={() => handleFilterChange(f)}
              >
                {f === "Further Investigation" ? "Investigating" : f}
              </button>
            ))}
          </div>

          <div className="stack" style={{ gap: 9 }}>
            {visibleFindings.length > 0 ? (
              visibleFindings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`gov-item ${item.id === selected?.id ? "selected" : ""}`} onClick={() => setActiveFindingId(item.id)} > <span style={{ fontSize: 15, color: "#0a9396" }}>◉</span> <span style={{ flex: 1 }}> <strong style={{ color: "#005f73", display: "block", fontSize: 12 }}> {item.title} </strong> <span className="small-muted"> {getAsset(item.assetId)?.name} · {item.id} </span> </span> <Badge value={item.status} /> </button> )) ) : ( <div className="empty">No findings match this filter.</div> )} </div> </section>  <section className="gov-panel-sand" style={{ gridColumn: "span 2" }}> <div className="card-head"> <div> <h2 className="card-title" style={{ color: "#005f73" }}> Evidence Review Panel </h2> <div className="card-hint"> Inspect anomaly, root cause, downstream impact, and trust before deciding. </div> </div> <span className="status" style={{ background: "#fef4dc", borderColor: "#ee9b00", color: "#9a3412" }} > {selected?.status === "Pending Review" ? "REVIEW REQUIRED" : "REVIEW RECORDED"} </span> </div>  {selected ? ( <> <div className="grid grid-2" style={{ gap: 10 }}> <div className="gov-kv"> <div className="small-muted">Finding</div> <strong style={{ color: "#005f73" }}>{selected.title}</strong> <div style={{ marginTop: 4 }}> <span className="code">{selected.id}</span>{" "} <Badge value={selected.status} /> </div> </div> <div className="gov-kv"> <div className="small-muted">Asset & Responsible Owner</div> {relatedAsset ? ( <button className="asset-link" style={{ color: "#005f73" }} onClick={() => openAsset(relatedAsset.id)} > {relatedAsset.name} </button> ) : ( <strong>—</strong> )} <div className="small-muted"> {relatedAsset?.department} · {relatedAsset?.owner} </div> </div> </div>  <div className={`callout ${relatedIncident?.severity === "Critical" ? "critical" : "warning"}`}
                style={{ marginTop: 11 }}
              >
                <div className="row">
                  <strong>
                    Original Evidence ·{" "}
                    {relatedIncident ? relatedIncident.id : "No linked incident"}
                  </strong>
                  {relatedIncident && (
                    <button
                      className="link-button"
                      style={{ color: "inherit" }}
                      onClick={() => openIncident(relatedIncident.id)}
                    >
                      Open Incident →
                    </button>
                  )}
                </div>
                {relatedIncident
                  ? `${relatedIncident.type} — expected${relatedIncident.expected}; actual ${relatedIncident.actual}. Detected ${formatTime(relatedIncident.detectedAt)}.`
                  : "Ownership and policy verification requested."}
              </div>

              <div className="grid grid-2" style={{ marginTop: 11, gap: 10 }}>
                <div className="gov-kv">
                  <div className="small-muted">Probable Root Cause</div>
                  <strong style={{ color: "#005f73" }}>
                    {cause ? cause.item.name : "Owner / policy verification"}
                  </strong>
                  <div className="small-muted" style={{ marginTop: 3 }}>
                    {cause ? cause.reason : "Confirm assigned owner and approved business purpose."}
                  </div>
                </div>

                <div className="gov-kv">
                  <div className="small-muted">Trust Assessment ({state.purpose})</div>
                  <div className="row" style={{ marginTop: 3 }}>
                    {trustResult ? (
                      <>
                        <Badge value={trustResult.label} />
                        <strong style={{ color: "#005f73" }}>{trustResult.score}/100</strong>
                      </>
                    ) : (
                      <span>—</span>
                    )}
                  </div>
                  <div className="small-muted" style={{ marginTop: 3 }}>
                    Downstream:{" "}
                    {downstream.length > 0
                      ? downstream.map((d) => d.name).join(", ")
                      : "No registered downstream dependents"}
                  </div>
                </div>
              </div>

              {/* QUICK JUSTIFICATION CHIPS + NOTE BOX */}
              <div style={{ marginTop: 14 }}>
                <div className="small-muted" style={{ marginBottom: 6, fontWeight: 700, color: "#005f73" }}>
                  Quick Justification Templates (click to insert)
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                  {QUICK_NOTES.map((snippet) => (
                    <button
                      key={snippet}
                      type="button"
                      className="gov-note-chip"
                      onClick={() => setNote(snippet)}
                    >
                      + {snippet.slice(0, 38)}…
                    </button>
                  ))}
                </div>

                <label className="field" style={{ color: "#005f73" }}>
                  Reviewer Note
                  <textarea
                    className="textarea"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a clear justification or next step for the responsible team..."
                    style={{ borderColor: "#e9d8a6", background: "#fff" }}
                  />
                </label>

                <div className="row" style={{ marginTop: 12, flexWrap: "wrap", gap: 10 }}>
                  <span className="small-muted">
                    Reviewer: <strong>{state.user.name}</strong> · {state.user.role}
                  </span>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      className="btn gov-btn-accept"
                      type="button"
                      onClick={() => handleDecision("Accepted")}
                    >
                      ✓ Accept Finding
                    </button>
                    <button
                      className="btn gov-btn-reject"
                      type="button"
                      onClick={() => handleDecision("Rejected")}
                    >
                      ✕ Reject Finding
                    </button>
                    <button
                      className="btn gov-btn-investigate"
                      type="button"
                      onClick={() => handleDecision("Further Investigation")}
                    >
                      ↻ Request Investigation
                    </button>
                  </div>
                </div>

                {savedMsg && <div className="gov-saved-banner">{savedMsg}</div>}
              </div>
            </>
          ) : (
            <div className="empty">No findings available.</div>
          )}
        </section>
      </div>

      <div className="row" style={{ flexWrap: "wrap", gap: 10 }}>
        <span className="small-muted">
          Every decision logs reviewer name, role, timestamp, and note directly to Audit History.
        </span>
        <button
          className="btn"
          style={{ background: "linear-gradient(135deg, #005f73, #0a9396)" }}
          onClick={() => setScreen("audit")}
        >
          Continue to Audit History & Reports →
        </button>
      </div>
    </div>
  );
}