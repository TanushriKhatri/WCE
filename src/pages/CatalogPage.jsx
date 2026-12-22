import React, { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { Badge, PageHeader, WorkflowBar } from "../components/UI";
import {
  formatTime,
  getAssetStatus,
  latestAlert,
  matchesSearch,
  relativeMins
} from "../utils/helpers";

const NATURAL_PROMPTS = [
  "Show me vessel data used for berth planning",
  "Cargo manifest records",
  "Safety certificates and compliance",
  "Maintenance inspection schedules"
];

const STOP_WORDS = [
  "show",
  "me",
  "find",
  "search",
  "for",
  "where",
  "is",
  "used",
  "in",
  "the",
  "data",
  "dataset",
  "and",
  "with"
];

const CLASSIFICATION_MAP = {
  "ASSET-VES-001": {
    category: "Operational Telemetry",
    sensitivity: "Restricted (Live Location)",
    confidence: 94,
    glossary: ["AIS Signal", "ETA Window", "Voyage Leg"],
    evidence: "Contains live vessel_id, route_id, and ETA timestamps used in berth planning."
  },
  "ASSET-PRT-002": {
    category: "Port Scheduling",
    sensitivity: "Internal Operational",
    confidence: 91,
    glossary: ["Berth Allocation", "Port Call", "Arrival Slot"],
    evidence: "Links berth_id and availability flags directly to vessel arrival windows."
  },
  "ASSET-CRG-003": {
    category: "Commercial Manifest",
    sensitivity: "Confidential (Cargo)",
    confidence: 96,
    glossary: ["Cargo Manifest", "Container Tracking", "Destination Port"],
    evidence: "Includes cargo_id, container_id, and quantity fields tied to commercial shipments."
  },
  "ASSET-MNT-004": {
    category: "Asset Reliability",
    sensitivity: "Internal Operational",
    confidence: 89,
    glossary: ["Preventive Maintenance", "Equipment Status", "Repair Window"],
    evidence: "Tracks inspection_date, repair_date, and vessel equipment readiness."
  },
  "ASSET-CMP-005": {
    category: "Regulatory & Safety",
    sensitivity: "Sensitive (Compliance)",
    confidence: 97,
    glossary: ["Safety Certificate", "Certificate Expiry", "Audit Readiness"],
    evidence: "Contains certificate_id and regulatory inspection_status fields."
  }
};

const CATALOG_STYLES = `
  .cat-root {
    animation: catEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
    background:
      radial-gradient(circle at 0% 0%, rgba(148, 210, 189, 0.25), transparent 42%),
      radial-gradient(circle at 100% 10%, rgba(238, 155, 0, 0.12), transparent 38%),
      radial-gradient(circle at 50% 100%, rgba(10, 147, 150, 0.12), transparent 45%);
    border-radius: 20px;
    padding: 4px 2px 24px;
  }

  @keyframes catEnter {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes catSheen {
    0% { transform: translateX(-130%) skewX(-20deg); }
    100% { transform: translateX(240%) skewX(-20deg); }
  }

  @keyframes catBar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  .cat-hero {
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    padding: 22px 24px;
    margin-bottom: 14px;
    color: #fff;
    background: linear-gradient(120deg, #003844 0%, #005f73 45%, #0a9396 85%, #138a8c 100%);
    border: 1px solid rgba(148, 210, 189, 0.45);
    box-shadow: 0 14px 32px rgba(0, 95, 115, 0.26);
  }
  .cat-hero::before {
    content: "";
    position: absolute;
    top: -50%;
    left: 0;
    width: 38%;
    height: 200%;
    background: linear-gradient(90deg, transparent, rgba(233, 216, 166, 0.16), transparent);
    animation: catSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }
  .cat-hero-inner { position: relative; z-index: 1; }
  .cat-ask-label {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.7px;
    color: #e9d8a6;
    text-transform: uppercase;
    margin-bottom: 6px;
    display: block;
  }
  .cat-ask-input {
    width: 100%;
    border: 1px solid rgba(233, 216, 166, 0.55);
    background: rgba(255, 255, 255, 0.96);
    color: #003844;
    border-radius: 11px;
    padding: 12px 14px;
    font-size: 13px;
    font-weight: 600;
    outline: none;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15);
  }
  .cat-ask-input:focus {
    border-color: #ee9b00;
    box-shadow: 0 0 0 4px rgba(238, 155, 0, 0.28);
  }
  .cat-chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
    margin-top: 10px;
  }
  .cat-prompt-chip {
    background: rgba(0, 40, 48, 0.45);
    border: 1px solid rgba(148, 210, 189, 0.45);
    color: #e9f7f4;
    border-radius: 999px;
    padding: 4px 11px;
    font-size: 10.5px;
    font-weight: 600;
    transition: all 0.18s ease;
  }
  .cat-prompt-chip:hover {
    background: #ee9b00;
    border-color: #ee9b00;
    color: #002b36;
  }

  .cat-toolbar-card {
    background: linear-gradient(155deg, #e7f6f3 0%, #f7fcfb 100%);
    border: 1px solid #94d2bd;
    border-radius: 15px;
    padding: 14px 16px;
    margin-bottom: 14px;
    box-shadow: 0 6px 16px rgba(0, 95, 115, 0.08);
  }
  .cat-toolbar-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .cat-view-toggle {
    display: inline-flex;
    background: #d5ece7;
    border: 1px solid #94d2bd;
    border-radius: 9px;
    padding: 3px;
    gap: 3px;
  }
  .cat-view-btn {
    border: 0;
    background: transparent;
    color: #005f73;
    padding: 6px 11px;
    border-radius: 7px;
    font-size: 11px;
    font-weight: 800;
  }
  .cat-view-btn.active {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    box-shadow: 0 3px 8px rgba(0, 95, 115, 0.25);
  }

  .cat-card-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .cat-asset-card {
    background: linear-gradient(160deg, #ffffff 0%, #f0faf7 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.09);
    display: flex;
    flex-direction: column;
    gap: 12px;
    position: relative;
    overflow: hidden;
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
  }
  .cat-asset-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 14px 28px rgba(0, 95, 115, 0.16), 0 0 16px rgba(148, 210, 189, 0.35);
    border-color: #0a9396;
  }
  .cat-card-accent {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
  }
  .cat-meta-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    background: rgba(255, 255, 255, 0.78);
    border: 1px solid rgba(0, 95, 115, 0.12);
    border-radius: 11px;
    padding: 10px 12px;
    font-size: 11px;
  }
  .cat-class-box {
    background: linear-gradient(135deg, #fcf4de 0%, #fffaf0 100%);
    border: 1px solid #e9d8a6;
    border-radius: 11px;
    padding: 10px 12px;
    font-size: 11px;
  }
  .cat-bar {
    height: 7px;
    border-radius: 999px;
    background: rgba(0, 95, 115, 0.12);
    overflow: hidden;
    margin-top: 5px;
  }
  .cat-bar > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    transform-origin: left center;
    animation: catBar 0.7s ease-out both;
  }
  .cat-glow-btn {
    background: linear-gradient(135deg, #005f73, #0a9396);
    color: #fff;
    border: none;
    box-shadow: 0 5px 14px rgba(0, 95, 115, 0.25);
  }
  .cat-glow-btn:hover {
    box-shadow: 0 8px 18px rgba(10, 147, 150, 0.4);
  }

  .cat-table-card {
    background: linear-gradient(160deg, #ffffff 0%, #f2fbf9 100%);
    border: 1px solid #94d2bd;
    border-radius: 16px;
    padding: 16px;
    box-shadow: 0 8px 20px rgba(0, 95, 115, 0.08);
  }

  .cat-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 40, 48, 0.58);
    backdrop-filter: blur(6px);
    display: grid;
    place-items: center;
    z-index: 50;
    padding: 16px;
  }
  .cat-modal {
    width: min(640px, 100%);
    max-height: 88vh;
    overflow-y: auto;
    background: linear-gradient(160deg, #ffffff 0%, #eef9f6 100%);
    border: 1px solid #94d2bd;
    border-radius: 18px;
    padding: 22px;
    box-shadow: 0 24px 54px rgba(0, 56, 68, 0.4);
  }

  @media (max-width: 960px) {
    .cat-card-grid { grid-template-columns: 1fr; }
  }
`;

export default function CatalogPage() {
  const { state, setSearch, setFilter, clearFilters, openAsset, setScreen } = useApp();
  const [naturalText, setNaturalText] = useState("");
  const [viewMode, setViewMode] = useState("cards");
  const [inspectId, setInspectId] = useState(null);

  const filtered = useMemo(() => {
    return state.assets.filter(
      (item) =>
        matchesSearch(item, state.search) &&
        (state.filters.department === "All departments" || item.department === state.filters.department) &&
        (state.filters.status === "All statuses" || getAssetStatus(item) === state.filters.status) &&
        (state.filters.owner === "All owners" || item.owner === state.filters.owner)
    );
  }, [state.assets, state.search, state.filters]);

  const handleNaturalSearch = (val) => {
    setNaturalText(val);
    const query = val
      .toLowerCase()
      .split(" ")
      .filter((word) => word && !STOP_WORDS.includes(word))
      .join(" ")
      .trim();
    setSearch(query);
  };

  const inspectAsset = state.assets.find((a) => a.id === inspectId) || null;

  return (
    <div className="cat-root">
      <style>{CATALOG_STYLES}</style>

      <PageHeader
        eyebrow="DISCOVER"
        title="Maritime Data Catalog"
        subtitle="Discover governed technical metadata, business meaning, quality alerts, and intelligent classifications across all departments."
        actions={
          <button className="btn cat-glow-btn" onClick={() => setScreen("lineage")}>
            Explore Data Lineage →
          </button>
        }
      />

      <WorkflowBar active="catalog" />

      <section className="cat-hero">
        <div className="cat-hero-inner">
          <label className="cat-ask-label" htmlFor="nl-catalog-search">
            Ask the Catalog (Natural-Language Discovery)
          </label>
          <input
            id="nl-catalog-search"
            className="cat-ask-input"
            value={naturalText}
            onChange={(e) => handleNaturalSearch(e.target.value)}
            placeholder="Try: Show me vessel data used for berth planning..."
          />
          <div className="cat-chip-row">
            {NATURAL_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="cat-prompt-chip"
                onClick={() => handleNaturalSearch(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="cat-toolbar-card">
        <div className="cat-toolbar-row">
          <input
            className="input"
            style={{ flex: 1, minWidth: 200, borderColor: "#94d2bd" }}
            value={state.search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by dataset name, asset ID, department, owner, or business term..."
            aria-label="Search data catalog"
          />
          <select
            className="select"
            style={{ width: "auto", minWidth: 150, borderColor: "#94d2bd" }}
            value={state.filters.department}
            onChange={(e) => setFilter("department", e.target.value)}
          >
            <option>All departments</option>
            {[...new Set(state.assets.map((x) => x.department))].map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: "auto", minWidth: 130, borderColor: "#94d2bd" }}
            value={state.filters.status}
            onChange={(e) => setFilter("status", e.target.value)}
          >
            <option>All statuses</option>
            {["Healthy", "Warning", "Critical"].map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: "auto", minWidth: 140, borderColor: "#94d2bd" }}
            value={state.filters.owner}
            onChange={(e) => setFilter("owner", e.target.value)}
          >
            <option>All owners</option>
            {[...new Set(state.assets.map((x) => x.owner))].map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
          <div className="cat-view-toggle">
            <button
              type="button"
              className={`cat-view-btn ${viewMode === "cards" ? "active" : ""}`}
              onClick={() => setViewMode("cards")}
            >
              Cards
            </button>
            <button
              type="button"
              className={`cat-view-btn ${viewMode === "table" ? "active" : ""}`} onClick={() => setViewMode("table")} > Table </button> </div> </div>  <div className="row" style={{ marginTop: 10 }}> <span className="small-muted" style={{ color: "#005f73" }}> Showing <strong>{filtered.length}</strong> of {state.assets.length} registered assets </span> <button className="link-button" style={{ color: "#ca6702" }} onClick={() => { setNaturalText(""); clearFilters(); }} > Clear all filters </button> </div> </section>  {viewMode === "cards" && ( <section className="cat-card-grid"> {filtered.length > 0 ? ( filtered.map((item) => { const status = getAssetStatus(item); const volPct = Math.min(100, Math.round((item.actualVolume / Math.max(1, item.dailyVolume)) * 100)); const cls = CLASSIFICATION_MAP[item.id] || { category: item.department, sensitivity: "Internal", confidence: 85, glossary: item.terms, evidence: "Auto-suggested from column names and department metadata." }; const accent = status === "Critical" ? "linear-gradient(90deg, #ae2012, #ee9b00)" : status === "Warning" ? "linear-gradient(90deg, #ee9b00, #e9d8a6)" : "linear-gradient(90deg, #005f73, #0a9396, #94d2bd)";  return ( <article className="cat-asset-card" key={item.id}> <span className="cat-card-accent" style={{ background: accent }} /> <div className="row" style={{ alignItems: "flex-start" }}> <div> <span className="code" style={{ color: "#005f73", background: "#dff5f0" }}> {item.id} </span> <h2 style={{ margin: "6px 0 4px", color: "#005f73", fontSize: 16 }}> {item.name} </h2> <p className="small-muted" style={{ margin: 0 }}> {item.description} </p> </div> <Badge value={status} /> </div>  <div className="cat-meta-grid"> <div> <div className="small-muted">Department</div> <strong style={{ color: "#005f73" }}>{item.department}</strong> </div> <div> <div className="small-muted">Data Owner</div> <strong style={{ color: "#005f73" }}>{item.owner}</strong> </div> <div> <div className="small-muted">Source / Format</div> <strong>{item.source}</strong> · {item.format} </div> <div> <div className="small-muted">Updated / Records</div> <strong>{relativeMins(item.observedMins)}</strong> · {item.actualVolume.toLocaleString()} rows </div> </div>  <div> <div className="row small-muted"> <span>Volume vs Baseline ({volPct}\%)</span> <span>{item.columns.length} columns</span> </div> <div className="cat-bar"> <span style={{ width: `${volPct}%`,
                          background: volPct >= 80 ? "linear-gradient(90deg,#005f73,#0a9396)" : "linear-gradient(90deg,#ae2012,#ee9b00)"
                        }}
                      />
                    </div>
                    {(item.missing.length > 0 || status !== "Healthy") && (
                      <div style={{ marginTop: 5, fontSize: 10.5, fontWeight: 700, color: status === "Critical" ? "#ae2012" : "#ca6702" }}>
                        Alert: {latestAlert(item)}
                      </div>
                    )}
                  </div>

                  <div className="cat-class-box">
                    <div className="row">
                      <strong style={{ color: "#7a4400" }}>
                        Suggested Classification: {cls.category}
                      </strong>
                      <span className="status" style={{ background: "#fff", borderColor: "#ee9b00", color: "#9a3412" }}>
                        ~{cls.confidence}% confidence
                      </span>
                    </div>
                    <div className="small-muted" style={{ marginTop: 3 }}>
                      Sensitivity: <strong>{cls.sensitivity}</strong> · Pending human approval
                    </div>
                  </div>

                  <div>
                    {item.terms.map((term) => (
                      <span
                        key={term}
                        className="tag"
                        style={{ background: "#e2f2ee", color: "#005f73", border: "1px solid #94d2bd" }}
                      >
                        {term}
                      </span>
                    ))}
                  </div>

                  <div className="row" style={{ marginTop: "auto", gap: 8 }}>
                    <button className="btn secondary small" onClick={() => setInspectId(item.id)}>
                      Inspect Metadata
                    </button>
                    <button className="btn cat-glow-btn small" onClick={() => openAsset(item.id)}>
                      View Lineage →
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="card empty" style={{ gridColumn: "1 / -1" }}>
              No datasets match your search and filters.
            </div>
          )}
        </section>
      )}

      {viewMode === "table" && (
        <section className="cat-table-card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Dataset / Asset ID</th>
                  <th>Department / Owner</th>
                  <th>Source / Format</th>
                  <th>Schema Preview</th>
                  <th>Classification</th>
                  <th>Quality</th>
                  <th>Freshness</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? (
                  filtered.map((item) => {
                    const cls = CLASSIFICATION_MAP[item.id];
                    return (
                      <tr key={item.id}>
                        <td>
                          <button className="asset-link" style={{ color: "#005f73" }} onClick={() => setInspectId(item.id)}>
                            {item.name}
                          </button>
                          <div className="table-sub">
                            <span className="code">{item.id}</span>
                          </div>
                        </td>
                        <td>
                          {item.department}
                          <div className="table-sub">Owner: {item.owner}</div>
                        </td>
                        <td>
                          {item.source}
                          <div className="table-sub">{item.format}</div>
                        </td>
                        <td>
                          {item.columns.length} columns
                          <div className="table-sub">
                            {item.columns.slice(0, 3).map(([name]) => name).join(", ")}
                            {item.columns.length > 3 ? "…" : ""}
                          </div>
                        </td>
                        <td>
                          <strong>{cls?.category || item.department}</strong>
                          <div className="table-sub">{cls?.sensitivity || "Internal"}</div>
                        </td>
                        <td>
                          <Badge value={getAssetStatus(item)} />
                          <div className="table-sub">
                            {item.actualVolume.toLocaleString()} / {item.dailyVolume.toLocaleString()} rows/day
                          </div>
                        </td>
                        <td>
                          {relativeMins(item.observedMins)}
                          <div className="table-sub">
                            {item.freshnessMins < 60
                              ? `SLA ≤ ${item.freshnessMins}m` : `SLA ≤ ${Math.round(item.freshnessMins / 60)}h`}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="empty">
                      No datasets match your search and filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {inspectAsset && (
        <div className="cat-modal-backdrop" onClick={() => setInspectId(null)}>
          <div className="cat-modal" onClick={(e) => e.stopPropagation()}>
            <div className="row" style={{ marginBottom: 12 }}>
              <div>
                <span className="code" style={{ background: "#dff5f0", color: "#005f73" }}>
                  {inspectAsset.id}
                </span>
                <h2 style={{ margin: "6px 0 2px", color: "#005f73" }}>{inspectAsset.name}</h2>
                <div className="small-muted">{inspectAsset.description}</div>
              </div>
              <button
                className="link-button"
                style={{ fontSize: 16, color: "#64748b" }}
                onClick={() => setInspectId(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="cat-meta-grid" style={{ marginBottom: 12 }}>
              <div><div className="small-muted">Department</div><strong>{inspectAsset.department}</strong></div>
              <div><div className="small-muted">Owner</div><strong>{inspectAsset.owner}</strong></div>
              <div><div className="small-muted">Source System</div><strong>{inspectAsset.source}</strong></div>
              <div><div className="small-muted">Format</div><strong>{inspectAsset.format}</strong></div>
              <div><div className="small-muted">Last Updated</div><strong>{formatTime(inspectAsset.lastUpdated)}</strong></div>
              <div><div className="small-muted">Record Count</div><strong>{inspectAsset.actualVolume.toLocaleString()} / {inspectAsset.dailyVolume.toLocaleString()}</strong></div>
            </div>

            <h3 style={{ color: "#005f73", marginBottom: 6 }}>Technical Schema ({inspectAsset.columns.length} columns)</h3>
            <div className="table-wrap" style={{ marginBottom: 12 }}>
              <table style={{ minWidth: 0 }}>
                <thead>
                  <tr>
                    <th>Column Name</th>
                    <th>Data Type</th>
                    <th>Check</th>
                  </tr>
                </thead>
                <tbody>
                  {inspectAsset.columns.map(([name, type]) => (
                    <tr key={name}>
                      <td><span className="code">{name}</span></td>
                      <td>{type}</td>
                      <td><Badge value={inspectAsset.missing.includes(name) ? "Missing" : "Verified"} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {CLASSIFICATION_MAP[inspectAsset.id] && (
              <div className="cat-class-box" style={{ marginBottom: 14 }}>
                <strong style={{ color: "#7a4400" }}>
                  Intelligent Classification Evidence (Pending Human Review)
                </strong>
                <div className="small-muted" style={{ marginTop: 4 }}>
                  {CLASSIFICATION_MAP[inspectAsset.id].evidence}
                </div>
                <div style={{ marginTop: 6 }}>
                  {CLASSIFICATION_MAP[inspectAsset.id].glossary.map((g) => (
                    <span key={g} className="tag" style={{ background: "#fff", border: "1px solid #ee9b00", color: "#9a3412" }}>
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
              <button className="btn secondary" onClick={() => setInspectId(null)}>
                Close
              </button>
              <button
                className="btn secondary"
                onClick={() => {
                  setInspectId(null);
                  setScreen("governance");
                }}
              >
                Send to Human Review
              </button>
              <button
                className="btn cat-glow-btn"
                onClick={() => {
                  setInspectId(null);
                  openAsset(inspectAsset.id);
                }}
              >
                Open Lineage & Details →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
