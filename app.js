"use strict";

const STORAGE_KEY = "wce-maritime-data-trust-v1";
const ROLES = [
  "Admin", "Vessel Operations Manager", "Port Operations Manager", "Cargo Manager",
  "Maintenance Manager", "Compliance Officer", "Data Governance Reviewer"
];
const NAV_ITEMS = [
  ["dashboard", "▦", "Executive Dashboard"],
  ["catalog", "⌕", "Maritime Data Catalog"],
  ["lineage", "⌁", "Asset Details & Lineage"],
  ["quality", "◷", "Quality Monitoring"],
  ["incidents", "◎", "Root-Cause Analysis"],
  ["impact", "↗", "Downstream Impact"],
  ["trust", "◇", "Trust Assessment"],
  ["governance", "⚖", "Governance Review"],
  ["audit", "≡", "Audit History"]
];
const FLOW = [
  ["Discover", "catalog"], ["Connect", "lineage"], ["Observe", "quality"],
  ["Diagnose", "incidents"], ["Analyse Impact", "impact"], ["Assess Trust", "trust"],
  ["Human Review", "governance"], ["Take Action", "audit"]
];
const SEED_ASSETS = [
  {
    id: "ASSET-VES-001", name: "Vessel & Voyage Data", department: "Vessel Operations", owner: "Amara Okafor",
    category: "Vessel Operations", source: "FleetOps AIS Gateway", format: "Parquet · API",
    description: "Live vessel positions, voyage legs, planned routes, departure and arrival details, and estimated time of arrival.",
    columns: [["vessel_id", "string"], ["route_id", "string"], ["departure_time", "timestamp"], ["ETA", "timestamp"], ["arrival_port", "string"]],
    terms: ["Vessel", "Voyage", "ETA", "Arrival window"], freshnessMins: 15, observedMins: 8, dailyVolume: 1000, actualVolume: 1000,
    status: "Healthy", missing: [], delayedCount: 12, lastUpdated: "2026-12-21T21:34:00+05:30",
    upstream: [], downstream: ["ASSET-PRT-002"], pipeline: "fleetops-voyage-to-berth-v2"
  },
  {
    id: "ASSET-PRT-002", name: "Port & Berth Schedule", department: "Port Operations", owner: "Daniel Mensah",
    category: "Port Operations", source: "PortFlow Scheduling", format: "JSON · REST",
    description: "Berth availability, arrival slots, port call schedules, and confirmed vessel departure windows.",
    columns: [["berth_id", "string"], ["vessel_id", "string"], ["arrival_slot", "timestamp"], ["availability", "boolean"]],
    terms: ["Berth", "Port call", "Arrival slot", "Availability"], freshnessMins: 30, observedMins: 35, dailyVolume: 800, actualVolume: 900,
    status: "Warning", missing: [], delayedCount: 18, lastUpdated: "2026-12-21T21:07:00+05:30",
    upstream: ["ASSET-VES-001"], downstream: ["ASSET-CRG-003"], pipeline: "berth-window-reconciliation"
  },
  {
    id: "ASSET-CRG-003", name: "Cargo Operations Report", department: "Cargo Management", owner: "Priya Nair",
    category: "Cargo Management", source: "CargoTrack WMS", format: "CSV · SFTP",
    description: "Cargo manifests and operational reports linking cargo quantities, containers, destinations, and vessel arrival alignment.",
    columns: [["cargo_id", "string"], ["vessel_id", "string"], ["quantity", "integer"], ["container_id", "string"], ["destination", "string"]],
    terms: ["Cargo", "Manifest", "Container", "Destination"], freshnessMins: 60, observedMins: 95, dailyVolume: 1000, actualVolume: 420,
    status: "Critical", missing: [], delayedCount: 24, lastUpdated: "2026-12-21T20:08:00+05:30",
    upstream: ["ASSET-PRT-002"], downstream: [], pipeline: "port-call-to-cargo-reconciliation"
  },
  {
    id: "ASSET-MNT-004", name: "Maintenance Records", department: "Maintenance", owner: "Jonas Eriksen",
    category: "Maintenance", source: "MaintainX CMMS", format: "SQL · JDBC",
    description: "Vessel equipment condition, planned inspections, maintenance windows, and completed repair history.",
    columns: [["vessel_id", "string"], ["equipment_status", "string"], ["inspection_date", "date"], ["repair_date", "date"]],
    terms: ["Equipment condition", "Inspection", "Repair window"], freshnessMins: 1440, observedMins: 420, dailyVolume: 120, actualVolume: 118,
    status: "Healthy", missing: [], delayedCount: 0, lastUpdated: "2026-12-21T14:35:00+05:30",
    upstream: [], downstream: [], pipeline: "maintenance-readiness-sync"
  },
  {
    id: "ASSET-CMP-005", name: "Compliance Records", department: "Compliance", owner: "Sofia Laurent",
    category: "Compliance", source: "MaritimeSafe Registry", format: "JSON · REST",
    description: "Vessel safety certificates, certificate expiry dates, inspection outcomes, and regulatory readiness.",
    columns: [["vessel_id", "string"], ["certificate_id", "string"], ["expiry_date", "date"], ["inspection_status", "string"]],
    terms: ["Safety certificate", "Expiry", "Inspection status"], freshnessMins: 1440, observedMins: 95, dailyVolume: 80, actualVolume: 80,
    status: "Healthy", missing: [], delayedCount: 0, lastUpdated: "2026-12-21T20:05:00+05:30",
    upstream: [], downstream: [], pipeline: "compliance-certificate-sync"
  }
];

function seedState() {
  const assets = structuredClone(SEED_ASSETS);
  return {
    user: null,
    screen: "login",
    authMode: "login",
    selectedAssetId: "ASSET-CRG-003",
    selectedIncidentId: "INC-2026-1208",
    purpose: "Live Berth Planning",
    search: "",
    filters: { department: "All departments", status: "All statuses", owner: "All owners" },
    assets,
    incidents: [
      {
        id: "INC-2026-1208", type: "Volume drop & freshness drift", assetId: "ASSET-CRG-003",
        detectedAt: "2026-12-21T20:10:00+05:30", expected: "1,000 records/day; updated within 60 minutes",
        actual: "420 records/day; last update 95 minutes ago", severity: "Critical", status: "Active",
        description: "Cargo manifest feed volume fell below baseline and the latest arrival-alignment report is delayed.",
        preset: "seed-cargo", source: "system"
      },
      {
        id: "INC-2026-1207", type: "Schedule freshness warning", assetId: "ASSET-PRT-002",
        detectedAt: "2026-12-21T21:08:00+05:30", expected: "Updated within 30 minutes",
        actual: "Last updated 35 minutes ago", severity: "Warning", status: "Active",
        description: "Port schedule refresh is outside its expected service window.",
        preset: "seed-port", source: "system"
      }
    ],
    findings: [
      { id: "FND-001", title: "Verify vessel freshness before live berth planning", assetId: "ASSET-VES-001", status: "Pending Review", note: "" },
      { id: "FND-002", title: "Review port schedule freshness deviation", assetId: "ASSET-PRT-002", incidentId: "INC-2026-1207", status: "Pending Review", note: "" },
      { id: "FND-003", title: "Validate cargo manifest volume and arrival alignment", assetId: "ASSET-CRG-003", incidentId: "INC-2026-1208", status: "Pending Review", note: "" }
    ],
    reviews: [],
    audit: [
      { id: "AUD-001", type: "Anomaly detected", time: "2026-12-21T20:10:00+05:30", message: "Cargo Operations Report volume at 420 vs. 1,000 records/day; freshness at 95 minutes.", assetId: "ASSET-CRG-003", incidentId: "INC-2026-1208" },
      { id: "AUD-002", type: "Anomaly detected", time: "2026-12-21T21:08:00+05:30", message: "Port & Berth Schedule freshness at 35 minutes vs. 30-minute baseline.", assetId: "ASSET-PRT-002", incidentId: "INC-2026-1207" }
    ],
    toast: "",
    reportOpen: false
  };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return seedState();
    const parsed = JSON.parse(saved);
    const fresh = seedState();
    return { ...fresh, ...parsed, assets: Array.isArray(parsed.assets) && parsed.assets.length === 5 ? parsed.assets : fresh.assets };
  } catch (error) {
    console.warn("Could not load saved demo state; using seeded data.", error);
    return seedState();
  }
}

let state = loadState();
let toastTimer;
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (error) { console.error("Could not persist demo state.", error); notify("Browser storage is unavailable; changes may not persist."); }
}
function notify(message) {
  state.toast = message;
  renderToast();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { state.toast = ""; renderToast(); }, 2800);
}
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function asset(id) { return state.assets.find((item) => item.id === id); }
function incident() { return state.incidents.find((item) => item.id === state.selectedIncidentId) || state.incidents[0]; }
function severityClass(value) {
  const text = String(value).toLowerCase();
  if (text.includes("affected")) return "impact";
  if (text.includes("critical") || text.includes("low trust") || text.includes("rejected")) return "critical";
  if (text.includes("warning") || text.includes("pending") || text.includes("investigation") || text.includes("moderate")) return "warning";
  if (text.includes("healthy") || text.includes("high trust") || text.includes("accept") || text.includes("approved") || text.includes("ready")) return "healthy";
  return "neutral";
}
function badge(value) { return `<span class="status ${severityClass(value)}">${esc(value)}</span>`; }
function formatTime(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
function relativeMins(mins) {
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60), remaining = mins % 60;
  return `${hours}h${remaining ? ` ${remaining}m` : ""} ago`;
}
function setScreen(screen) {
  state.screen = screen;
  if (screen === "lineage" && !asset(state.selectedAssetId)) state.selectedAssetId = state.assets[2].id;
  save(); render();
}
function getAssetStatus(item) {
  if (item.missing.length) return "Critical";
  if (item.status === "Critical") return "Critical";
  if (item.observedMins > item.freshnessMins || item.actualVolume < item.dailyVolume * .8 || item.status === "Warning") return "Warning";
  return "Healthy";
}
function setAssetStatus(item, status) { item.status = status; }
function addAudit(type, message, assetId, incidentId) {
  state.audit.unshift({
    id: `AUD-${Date.now()}`, type, time: new Date().toISOString(), message, assetId: assetId || null, incidentId: incidentId || null
  });
}
function impactAssets(incidentAssetId) {
  const byId = new Map(state.assets.map((item) => [item.id, item]));
  const visited = new Set([incidentAssetId]);
  const result = [];
  const queue = [incidentAssetId];
  while (queue.length) {
    const current = byId.get(queue.shift());
    if (!current) continue;
    for (const id of current.downstream) {
      if (visited.has(id)) continue;
      visited.add(id); result.push(byId.get(id)); queue.push(id);
    }
  }
  return result.filter(Boolean);
}
function setUser(name, email, role) {
  state.user = { name, email, role };
  state.screen = "dashboard";
  addAudit("Session started", `${name} signed in as ${role}.`);
  save(); render();
}

function render() {
  if (!state.user) { renderAuth(); return; }
  document.getElementById("app").innerHTML = `
    <div class="app-shell">
      ${renderSidebar()}
      <div class="main-area">
        ${renderTopbar()}
        <main class="content" id="main-content">${renderScreen()}</main>
      </div>
    </div>
    <div id="toast-container"></div>`;
  bindEvents();
  renderToast();
}

function renderAuth() {
  const signingUp = state.authMode === "signup";
  document.getElementById("app").innerHTML = `
    <div class="auth-screen">
      <section class="auth-hero">
        <span class="auth-pill">WCE HACKATHON 2027 · MARITIME ENTERPRISE</span>
        <div class="brand-mark" style="margin-top:27px">⚓</div>
        <h1>Trust the data.<br>Navigate with confidence.</h1>
        <p>One connected view of maritime data quality, operational impact, and human-led governance — from vessel signal to trusted action.</p>
        <div class="workflow">${FLOW.slice(0, 5).map(([label], i) => `<span class="workflow-step">${i + 1}. ${label}</span>`).join("")}</div>
      </section>
      <section class="auth-panel">
        <div class="auth-box">
          <div class="eyebrow">MARITIME DATA TRUST PLATFORM</div>
          <h2>${signingUp ? "Create your workspace access" : "Welcome aboard"}</h2>
          <p class="small-muted">Sign in to explore connected maritime operations.</p>
          <div class="auth-tabs">
            <button type="button" class="auth-tab ${!signingUp ? "active" : ""}" data-auth-mode="login">Log in</button>
            <button type="button" class="auth-tab ${signingUp ? "active" : ""}" data-auth-mode="signup">Sign up</button>
          </div>
          <form id="auth-form" class="auth-form">
            ${signingUp ? `<label class="field">Full name<input class="input" name="name" placeholder="e.g. Alex Morgan" required></label>` : ""}
            <label class="field">Email address<input class="input" name="email" type="email" placeholder="you@maritime.example" required value="${signingUp ? "" : "amara@fleet.example"}"></label>
            <label class="field">Password<input class="input" name="password" type="password" placeholder="Enter your password" required minlength="4" value="${signingUp ? "" : "demo1234"}"></label>
            <label class="field">Role / Department
              <select class="select" name="role" required>${ROLES.map((role) => `<option ${role === "Vessel Operations Manager" ? "selected" : ""}>${esc(role)}</option>`).join("")}</select>
            </label>
            <button class="btn" type="submit">${signingUp ? "Create account & continue →" : "Log in to platform →"}</button>
          </form>
          <div class="callout info" style="margin-top:14px"><strong>Hackathon demo access</strong><br>Use the prefilled demo login or choose any role to explore role-aware review flows. Data stays in this browser.</div>
        </div>
      </section>
    </div>`;
  document.querySelectorAll("[data-auth-mode]").forEach((button) => button.addEventListener("click", () => { state.authMode = button.dataset.authMode; renderAuth(); }));
  document.getElementById("auth-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const defaultName = email.split("@")[0].split(/[._-]/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
    setUser(String(form.get("name") || defaultName), email, String(form.get("role")));
    notify(`Welcome, ${state.user.name}.`);
  });
}

function renderSidebar() {
  return `<aside class="sidebar" id="sidebar">
    <div class="brand"><div class="brand-mark">⚓</div><div><div class="brand-title">Maritime Data Trust</div><div class="brand-subtitle">ENTERPRISE OPERATIONS</div></div></div>
    <div class="nav-caption">Workspace</div>
    <nav class="nav-list" aria-label="Main navigation">
      ${NAV_ITEMS.map(([id, icon, label]) => `<button class="nav-item ${state.screen === id ? "active" : ""}" data-screen="${id}"><span class="nav-icon">${icon}</span>${label}${id === "incidents" && state.incidents.filter((item) => item.status === "Active").length ? `<span class="nav-count">${state.incidents.filter((item) => item.status === "Active").length}</span>` : ""}</button>`).join("")}
    </nav>
    <div class="nav-caption">Maritime Extensions (Coming Next)</div>
    <div class="nav-list">
      ${["Schedule Conflict Detection", "What-If Impact Simulator", "Unified Vessel Readiness", "Incident Priority", "Department Action Routing"].map((item) => `<button class="nav-item extension-link" title="Placeholder for a future iteration"><span class="nav-icon">＋</span>${item}</button>`).join("")}
    </div>
    <div class="sidebar-footer">WCE Hackathon 2027 · Demo prototype<br>Shared local workspace · v0.1</div>
  </aside>`;
}
function renderTopbar() {
  const name = state.user.name || "Demo User";
  return `<header class="topbar">
    <div class="row" style="justify-content:flex-start;gap:12px">
      <button class="btn secondary small mobile-menu" data-action="toggle-menu" aria-label="Open navigation">☰</button>
      <div class="crumbs">Maritime Enterprise <span style="color:#94a3b8"> / </span><strong>${esc(NAV_ITEMS.find(([id]) => id === state.screen)?.[2] || "Workspace")}</strong></div>
    </div>
    <div class="top-actions">
      <button class="btn secondary small" data-action="reset" title="Restore the original demo snapshot">↺ <span class="reset-label">Reset Demo Data</span></button>
      <div class="user-chip">
        <div class="avatar">${esc(name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase())}</div>
        <div><div class="user-name">${esc(name)}</div><div class="user-role">${esc(state.user.role)}</div></div>
        <select class="select" data-action="switch-role" aria-label="Switch role" style="width:auto;padding:6px;max-width:155px">
          ${ROLES.map((role) => `<option ${role === state.user.role ? "selected" : ""}>${esc(role)}</option>`).join("")}
        </select>
        <button class="link-button" data-action="logout" title="Log out">Log out</button>
      </div>
    </div>
  </header>`;
}

function pageHeader(title, subtitle, eyebrow, actions = "") {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="subheading">${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`;
}
function workflow(active) {
  return `<div class="workflow">${FLOW.map(([label, screen], index) => `<button class="workflow-step ${screen === active ? "active" : ""}" data-screen="${screen}">${index + 1}. ${label}</button>${index < FLOW.length - 1 ? `<span class="workflow-arrow">→</span>` : ""}`).join("")}</div>`;
}
function metric(label, value, note, icon) {
  return `<article class="card metric-card"><div class="metric-top"><span>${label}</span><span class="metric-icon">${icon}</span></div><div><div class="metric-value">${value}</div><div class="metric-note">${note}</div></div></article>`;
}
function assetStatusCounts() {
  const statuses = state.assets.map(getAssetStatus);
  return { healthy: statuses.filter((x) => x === "Healthy").length, warning: statuses.filter((x) => x === "Warning").length, critical: statuses.filter((x) => x === "Critical").length };
}
function renderScreen() {
  const screens = {
    dashboard: renderDashboard, catalog: renderCatalog, lineage: renderLineage, quality: renderQuality,
    incidents: renderIncidents, impact: renderImpact, trust: renderTrust, governance: renderGovernance, audit: renderAudit
  };
  return (screens[state.screen] || renderDashboard)();
}

function renderDashboard() {
  const counts = assetStatusCounts();
  const active = state.incidents.filter((item) => item.status === "Active");
  const pending = state.findings.filter((item) => item.status === "Pending Review").length;
  const high = active.filter((item) => item.severity === "Critical").length;
  const latest = state.audit.slice(0, 4);
  return `${pageHeader(`Good evening, ${esc(state.user.name.split(" ")[0])}`, "A live snapshot of trusted data, operational quality, and the maritime workflows connected to it.", "EXECUTIVE OVERVIEW", `<button class="btn" data-screen="catalog">Open Maritime Data Catalog →</button>`)}
    ${workflow("dashboard")}
    <div class="grid grid-4" style="margin-bottom:15px">
      ${metric("Registered data assets", state.assets.length, "Across 5 connected departments", "▤")}
      ${metric("Connected departments", "5", "Named business owners assigned", "⌂")}
      ${metric("Active incidents", active.length, `${high} high-priority · ${pending} pending reviews`, "◎")}
      ${metric("Healthy datasets", counts.healthy, `${counts.warning} warning · ${counts.critical} critical`, "◇")}
    </div>
    <div class="grid grid-2" style="margin-bottom:15px">
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Enterprise data health</h2><div class="card-hint">Current operational quality across connected maritime assets</div></div><button class="link-button" data-screen="quality">Open monitoring →</button></div>
        <div class="mini-list">${state.assets.map((item) => `<div class="list-row"><div><button class="asset-link" data-asset="${item.id}">${esc(item.name)}</button><div class="small-muted">${esc(item.department)} · Updated ${relativeMins(item.observedMins)}</div></div>${badge(getAssetStatus(item))}</div>`).join("")}</div>
        <hr class="divider"><div class="row"><span class="small-muted">Quality summary</span><span>${badge(`${counts.healthy} Healthy`)} ${badge(`${counts.warning} Warning`)} ${badge(`${counts.critical} Critical`)}</span></div>
      </section>
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Incidents & governance</h2><div class="card-hint">Active issues and human decisions still needed</div></div></div>
        <div class="grid grid-2">
          <div class="callout critical"><strong>${active.length} active incidents</strong><br>${high} critical priority · ${new Set(active.map((it) => it.assetId)).size} affected datasets</div>
          <div class="callout indigo"><strong>${pending} pending reviews</strong><br>Governance decisions remain human-led</div>
        </div>
        <div class="mini-list" style="margin-top:14px">${active.slice(0, 3).map((item) => `<div class="list-row"><div><button class="asset-link" data-incident="${item.id}">${esc(item.type)}</button><div class="small-muted">${esc(asset(item.assetId)?.name)} · ${formatTime(item.detectedAt)}</div></div>${badge(item.severity)}</div>`).join("")}</div>
        <div class="row" style="margin-top:12px"><button class="link-button" data-screen="incidents">Investigate incidents →</button><button class="link-button" data-screen="governance">Review findings →</button></div>
      </section>
    </div>
    <div class="grid grid-2">
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Purpose-aware trust snapshot</h2><div class="card-hint">Trust is evaluated for the business use, not as a single universal label.</div></div><button class="link-button" data-screen="trust">View assessment →</button></div>
        ${state.assets.slice(0, 3).map((item) => `<div class="list-row"><div><button class="asset-link" data-asset="${item.id}">${esc(item.name)}</button><div class="small-muted">Live Berth Planning</div></div>${badge(trustResult(item, "Live Berth Planning").label)}</div>`).join("")}
      </section>
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Recent activity</h2><div class="card-hint">Latest data and governance events</div></div><button class="link-button" data-screen="audit">Full audit history →</button></div>
        <div class="mini-list">${latest.map((entry) => `<div class="list-row"><div><strong>${esc(entry.type)}</strong><div class="small-muted">${esc(entry.message)}</div></div><span class="small-muted">${formatTime(entry.time)}</span></div>`).join("")}</div>
      </section>
    </div>
    <section class="card" style="margin-top:15px"><div class="card-head"><div><h2 class="card-title">Maritime Extensions (Coming Next)</h2><div class="card-hint">Reserved hooks for the next hackathon iteration.</div></div><span class="status neutral">PLACEHOLDERS</span></div><div class="extension-list">${["Cross-Department Schedule Conflict Detection", "What-If Impact Simulator", "Unified Vessel Readiness Assessment", "Maritime Incident Priority", "Department-Wise Action Routing"].map((x) => `<span>${x}</span>`).join("")}</div></section>`;
}

function matchesSearch(item, query) {
  const terms = `${item.name} ${item.id} ${item.department} ${item.owner} ${item.description} ${item.terms.join(" ")}`.toLowerCase();
  return terms.includes(query.toLowerCase());
}
function renderCatalog() {
  const filtered = state.assets.filter((item) => matchesSearch(item, state.search) &&
    (state.filters.department === "All departments" || item.department === state.filters.department) &&
    (state.filters.status === "All statuses" || getAssetStatus(item) === state.filters.status) &&
    (state.filters.owner === "All owners" || item.owner === state.filters.owner));
  const rows = filtered.map((item) => `<tr>
    <td><button class="asset-link" data-asset="${item.id}">${esc(item.name)}</button><div class="table-sub"><span class="code">${item.id}</span></div></td>
    <td>${esc(item.department)}<div class="table-sub">Owner: ${esc(item.owner)}</div></td>
    <td>${esc(item.source)}<div class="table-sub">${esc(item.format)}</div></td>
    <td>${item.columns.length} columns<div class="table-sub">${item.columns.slice(0, 3).map(([name]) => esc(name)).join(", ")}${item.columns.length > 3 ? "…" : ""}</div></td>
    <td>${badge(getAssetStatus(item))}<div class="table-sub">${item.missing.length ? `Missing: ${item.missing.map(esc).join(", ")}` : `${item.actualVolume.toLocaleString()} / ${item.dailyVolume.toLocaleString()} records/day`}</div></td>
    <td>${relativeMins(item.observedMins)}<div class="table-sub">${item.freshnessMins < 60 ? `Expected every ${item.freshnessMins} min` : `Expected every ${Math.round(item.freshnessMins / 60)}h`}</div></td>
  </tr>`).join("");
  return `${pageHeader("Maritime Data Catalog", "Discover governed technical and business metadata across the connected maritime enterprise.", "DISCOVER")}
    ${workflow("catalog")}
    <section class="card">
      <div class="toolbar">
        <input class="input" id="catalog-search" value="${esc(state.search)}" placeholder="Search by dataset, asset ID, department, owner, or business term…" aria-label="Search data catalog">
        <select class="select" id="filter-department"><option>All departments</option>${[...new Set(state.assets.map((x) => x.department))].map((x) => `<option ${x === state.filters.department ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
        <select class="select" id="filter-status"><option>All statuses</option>${["Healthy", "Warning", "Critical"].map((x) => `<option ${x === state.filters.status ? "selected" : ""}>${x}</option>`).join("")}</select>
        <select class="select" id="filter-owner"><option>All owners</option>${[...new Set(state.assets.map((x) => x.owner))].map((x) => `<option ${x === state.filters.owner ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
      </div>
      <div class="callout info" style="margin-bottom:13px"><label class="field" style="color:#075985">Ask the catalog <input class="input" id="natural-search" placeholder="e.g. Show me vessel data used for berth planning"></label><span class="small-muted" style="display:block;margin-top:6px">Natural-language search matches business terms, descriptions, and related asset metadata.</span></div>
      <div class="row" style="margin-bottom:8px"><span class="small-muted">Showing <strong>${filtered.length}</strong> of ${state.assets.length} registered assets · select a dataset to inspect metadata and lineage.</span><button class="link-button" data-action="clear-filters">Clear filters</button></div>
      <div class="table-wrap"><table><thead><tr><th>Dataset / Asset ID</th><th>Department / Owner</th><th>Source / Format</th><th>Schema preview</th><th>Quality</th><th>Freshness</th></tr></thead><tbody>${rows || `<tr><td colspan="6" class="empty">No datasets match your search and filters.</td></tr>`}</tbody></table></div>
    </section>
    <section class="grid grid-2" id="catalog-extra-cards" style="margin-top:15px">${filtered.slice(0, 2).map((item) => `<article class="card"><div class="card-head"><div><h2 class="card-title">${esc(item.name)}</h2><div class="card-hint">${esc(item.description)}</div></div>${badge(getAssetStatus(item))}</div><div>${item.terms.map((term) => `<span class="tag">${esc(term)}</span>`).join("")}</div><div class="row" style="margin-top:12px"><span class="small-muted">${esc(item.department)} · ${esc(item.owner)}</span><button class="btn secondary small" data-asset="${item.id}">Inspect asset →</button></div></article>`).join("")}</section>`;
}

function renderLineage() {
  const selected = asset(state.selectedAssetId) || state.assets[2];
  const graphOrder = [state.assets[2], state.assets[1], state.assets[0]];
  const allLineageNodes = [...state.assets.slice(3), ...graphOrder];
  const currentIndex = graphOrder.findIndex((item) => item.id === selected.id);
  const columns = selected.columns.map(([name, type]) => `<tr><td><span class="code">${esc(name)}</span></td><td>${esc(type)}</td><td>${selected.missing.includes(name) ? badge("Missing") : badge("Verified")}</td></tr>`).join("");
  return `${pageHeader("Asset Details & Data Lineage", "Explore how maritime operational data connects from source feeds to the decisions and reports that depend on them.", "CONNECT", `<button class="btn" data-screen="quality">Continue to quality monitoring →</button>`)}
    ${workflow("lineage")}
    <div class="grid grid-3" style="align-items:start">
      <section class="card" style="grid-column:span 2">
        <div class="card-head"><div><h2 class="card-title">Upstream → downstream lineage</h2><div class="card-hint">Ocean-blue edges indicate data movement. Select any asset node to inspect it.</div></div><span class="status neutral">3 connected nodes</span></div>
        <div class="lineage-flow">
          <button class="lineage-node ${selected.id === "ASSET-VES-001" ? "selected" : ""}" data-asset="ASSET-VES-001">${badge(getAssetStatus(asset("ASSET-VES-001")))}<strong>Vessel & Voyage Data</strong><small>Vessel Operations · FleetOps AIS</small></button>
          <span class="lineage-arrow">→</span>
          <button class="lineage-node ${selected.id === "ASSET-PRT-002" ? "selected" : ""}" data-asset="ASSET-PRT-002">${badge(getAssetStatus(asset("ASSET-PRT-002")))}<strong>Port & Berth Schedule</strong><small>Port Operations · PortFlow</small></button>
          <span class="lineage-arrow">→</span>
          <button class="lineage-node ${selected.id === "ASSET-CRG-003" ? "selected" : ""}" data-asset="ASSET-CRG-003">${badge(getAssetStatus(asset("ASSET-CRG-003")))}<strong>Cargo Operations Report</strong><small>Cargo Management · CargoTrack</small></button>
        </div>
        <div class="grid grid-2"><div class="callout info"><strong>Vessel Readiness inputs</strong><br><button class="asset-link" data-asset="ASSET-MNT-004">Maintenance Records</button> and <button class="asset-link" data-asset="ASSET-CMP-005">Compliance Records</button> provide inspection, condition, and certification signals to future readiness workflows.</div><div class="callout"><strong>Pipeline names</strong><br><span class="code">fleetops-voyage-to-berth-v2</span><br><span class="code">berth-window-reconciliation</span></div></div>
      </section>
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Selected asset</h2><div class="card-hint">Business and technical context</div></div>${badge(getAssetStatus(selected))}</div>
        <h3>${esc(selected.name)}</h3><div class="small-muted">${esc(selected.id)} · ${esc(selected.department)}</div>
        <p class="small-muted" style="margin-top:12px">${esc(selected.description)}</p>
        <div class="mini-list"><div class="list-row"><span>Responsible owner</span><strong>${esc(selected.owner)}</strong></div><div class="list-row"><span>Source system</span><strong>${esc(selected.source)}</strong></div><div class="list-row"><span>Format</span><strong>${esc(selected.format)}</strong></div><div class="list-row"><span>Last updated</span><strong>${relativeMins(selected.observedMins)}</strong></div><div class="list-row"><span>Business terms</span><span>${selected.terms.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</span></div></div>
        <hr class="divider"><div class="row"><span class="small-muted">Purpose trust · Live Berth Planning</span>${badge(trustResult(selected, "Live Berth Planning").label)}</div>
      </section>
    </div>
    <section class="card" style="margin-top:15px"><div class="card-head"><div><h2 class="card-title">Technical schema</h2><div class="card-hint">Field names, types, and schema observation</div></div><span class="status neutral">${selected.columns.length} fields</span></div><div class="table-wrap"><table><thead><tr><th>Column</th><th>Data type</th><th>Schema check</th></tr></thead><tbody>${columns}</tbody></table></div></section>
    <div class="grid grid-2" style="margin-top:15px"><section class="card"><h2 class="card-title">Relationship exploration</h2><div class="mini-list" style="margin-top:12px"><div class="list-row"><span>Upstream sources</span><span>${selected.upstream.length ? selected.upstream.map((id) => `<button class="asset-link" data-asset="${id}">${esc(asset(id)?.name)}</button>`).join(", ") : "Source system"}</span></div><div class="list-row"><span>Downstream dependents</span><span>${selected.downstream.length ? selected.downstream.map((id) => `<button class="asset-link" data-asset="${id}">${esc(asset(id)?.name)}</button>`).join(", ") : "No registered downstream asset"}</span></div><div class="list-row"><span>Pipeline</span><span class="code">${esc(selected.pipeline)}</span></div><div class="list-row"><span>Connected departments</span><span>${selected.upstream.concat(selected.downstream).map((id) => esc(asset(id)?.department)).filter(Boolean).join(", ") || selected.department}</span></div></div></section><section class="card"><h2 class="card-title">Operational profile</h2><div class="grid grid-2" style="margin-top:12px"><div class="dimension"><div class="small-muted">Daily records</div><strong>${selected.actualVolume.toLocaleString()} / ${selected.dailyVolume.toLocaleString()}</strong></div><div class="dimension"><div class="small-muted">Freshness</div><strong>${relativeMins(selected.observedMins)} / ${selected.freshnessMins < 60 ? `${selected.freshnessMins}m` : `${Math.round(selected.freshnessMins/60)}h`} expected</strong></div></div><div class="row" style="margin-top:14px"><span class="small-muted">Quality state is computed from current shared observations.</span><button class="btn secondary small" data-screen="quality">Monitor quality →</button></div></section></div>`;
}

function renderQuality() {
  const selected = asset(state.selectedAssetId) || state.assets[0];
  const preset = [
    ["vessel-stale", "Vessel feed stale + volume drop", "2h stale · 420 / 1,000 records"],
    ["cargo-drop", "Sudden drop in cargo records", "Cargo feed · 180 / 1,000 records"],
    ["eta-schema", "ETA column disappears", "Schema break · missing ETA"],
    ["delay-spike", "Delayed-vessel records spike", "Value anomaly · delayed count ×8"]
  ];
  return `${pageHeader("Data Quality & Operational Monitoring", "Compare expected baselines with live observations across freshness, volume, schema, and value distributions.", "OBSERVE", `<button class="btn secondary" data-screen="incidents">View incidents →</button>`)}
    ${workflow("quality")}
    <section class="card incident-card" style="margin-bottom:15px">
      <div class="card-head"><div><h2 class="card-title">Inject Demo Incident</h2><div class="card-hint">Apply a reproducible scenario to shared state. It updates monitoring, incident diagnosis, impact, trust, and audit views.</div></div><span class="status orange">DEMO CONTROL</span></div>
      <div class="grid grid-3" style="align-items:end">
        <label class="field">Incident preset<select id="incident-preset" class="select">${preset.map(([id, label, detail]) => `<option value="${id}">${label} — ${detail}</option>`).join("")}</select></label>
        <label class="field">Affected asset<select id="incident-asset" class="select">${state.assets.map((item) => `<option value="${item.id}" ${item.id === "ASSET-VES-001" ? "selected" : ""}>${esc(item.name)}</option>`).join("")}</select></label>
        <button class="btn orange" data-action="inject">⚡ Inject Demo Incident</button>
      </div>
      <div class="small-muted" style="margin-top:9px">Scenario injection is local to this prototype. Re-run the demo at any time with “Reset Demo Data”.</div>
    </section>
    <div class="grid grid-2" style="margin-bottom:15px">
      <section class="card"><div class="card-head"><div><h2 class="card-title">Quality observations</h2><div class="card-hint">Choose an asset row to make it the current inspection context.</div></div></div>
        <div class="table-wrap"><table><thead><tr><th>Dataset</th><th>Freshness</th><th>Daily volume</th><th>Schema</th><th>Value distribution</th><th>Status</th></tr></thead><tbody>
        ${state.assets.map((item) => `<tr><td><button class="asset-link" data-asset="${item.id}">${esc(item.name)}</button><div class="table-sub">${esc(item.department)}</div></td><td>${relativeMins(item.observedMins)}<div class="table-sub">Expected ≤ ${item.freshnessMins}m</div></td><td>${item.actualVolume.toLocaleString()} / ${item.dailyVolume.toLocaleString()}<div class="table-sub">${item.actualVolume < item.dailyVolume * .8 ? "Unexpected volume drop" : "Within expected range"}</div></td><td>${item.missing.length ? `<span style="color:var(--red)">Missing ${item.missing.map(esc).join(", ")}</span>` : "No missing columns"}</td><td>${item.delayedCount > 40 ? `<span style="color:var(--red)">${item.delayedCount} delayed vessels · spike</span>` : `${item.delayedCount} delayed vessels · normal`}</td><td>${badge(getAssetStatus(item))}</td></tr>`).join("")}
        </tbody></table></div>
      </section>
      <section class="card"><div class="card-head"><div><h2 class="card-title">Selected observation</h2><div class="card-hint">Baselines, actual signals, and latest monitoring alerts</div></div>${badge(getAssetStatus(selected))}</div>
        <h3>${esc(selected.name)}</h3><div class="grid grid-2"><div class="dimension"><div class="dimension-title">Freshness ${badge(selected.observedMins > selected.freshnessMins ? "Warning" : "Healthy")}</div><div class="small-muted">Expected every ${selected.freshnessMins} min · observed ${relativeMins(selected.observedMins)}</div></div><div class="dimension"><div class="dimension-title">Volume ${badge(selected.actualVolume < selected.dailyVolume * .8 ? "Critical" : "Healthy")}</div><div class="small-muted">${selected.actualVolume.toLocaleString()} of ${selected.dailyVolume.toLocaleString()} expected daily records</div></div><div class="dimension"><div class="dimension-title">Schema ${badge(selected.missing.length ? "Critical" : "Healthy")}</div><div class="small-muted">${selected.missing.length ? `Missing: ${selected.missing.join(", ")}` : "All expected columns present"}</div></div><div class="dimension"><div class="dimension-title">Value distribution ${badge(selected.delayedCount > 40 ? "Warning" : "Healthy")}</div><div class="small-muted">${selected.delayedCount} delayed-vessel records observed</div></div></div>
        <hr class="divider"><div class="callout ${getAssetStatus(selected) === "Critical" ? "critical" : getAssetStatus(selected) === "Warning" ? "warning" : "info"}"><strong>Latest alert</strong><br>${latestAlert(selected)}</div>
      </section>
    </div>
    <div class="row"><span class="small-muted">Monitoring is actively checking freshness, volume deviation, expected columns, and abnormal delayed-vessel counts.</span><button class="btn" data-screen="incidents">Open Incident & Root-Cause Analysis →</button></div>`;
}
function latestAlert(item) {
  if (item.missing.length) return `Schema break detected: expected ${item.missing.join(", ")} field is absent.`;
  if (item.observedMins > item.freshnessMins && item.actualVolume < item.dailyVolume * .8) return `Freshness exceeded by ${item.observedMins - item.freshnessMins} minutes and volume dropped to ${item.actualVolume} vs. ${item.dailyVolume} expected records.`;
  if (item.observedMins > item.freshnessMins) return `Data is ${item.observedMins} minutes old; expected within ${item.freshnessMins} minutes.`;
  if (item.actualVolume < item.dailyVolume * .8) return `Record volume is ${item.actualVolume} vs. ${item.dailyVolume} expected daily records.`;
  if (item.delayedCount > 40) return `Delayed-vessel record count is ${item.delayedCount}; baseline threshold is 40.`;
  return "No active deviation from expected quality baselines.";
}

function rootCauses(current) {
  const target = asset(current.assetId);
  const causes = [];
  if (target.missing.length) causes.push({ item: target, score: 97, reason: `Missing expected column ${target.missing.join(", ")} directly triggered a schema contract failure.`, anomaly: "Schema integrity", pipeline: target.pipeline });
  if (target.observedMins > target.freshnessMins || target.actualVolume < target.dailyVolume * .8 || target.delayedCount > 40) {
    const strongest = target.observedMins > target.freshnessMins && target.actualVolume < target.dailyVolume * .8 ? "Freshness + volume" : target.observedMins > target.freshnessMins ? "Freshness check" : target.actualVolume < target.dailyVolume * .8 ? "Volume check" : "Value distribution";
    causes.push({ item: target, score: 94, reason: `${target.name} is the directly observed source with a ${strongest.toLowerCase()} anomaly.`, anomaly: strongest, pipeline: target.pipeline });
  }
  const upstreams = target.upstream.map((id) => asset(id)).filter(Boolean);
  upstreams.forEach((source, i) => {
    const anomaly = source.missing.length || source.observedMins > source.freshnessMins || source.actualVolume < source.dailyVolume * .8 || source.delayedCount > 40;
    if (anomaly) causes.push({ item: source, score: Math.max(55, 82 - i * 7), reason: `${source.name} is an upstream dependency with a concurrent quality deviation; its downstream pipeline can propagate the observed issue.`, anomaly: latestAlert(source), pipeline: source.pipeline });
  });
  if (!causes.length) causes.push({ item: target, score: 42, reason: "This dataset is the affected record, but no direct upstream anomaly is currently confirmed.", anomaly: "Downstream symptom", pipeline: target.pipeline });
  return causes.sort((a, b) => b.score - a.score);
}
function renderIncidents() {
  const current = incident();
  if (!current) return `${pageHeader("Incident & Root-Cause Analysis", "Evidence-led anomaly investigation.", "DIAGNOSE")}<div class="empty">No incidents to investigate.</div>`;
  const target = asset(current.assetId);
  const causes = rootCauses(current);
  const selected = state.incidents.find((item) => item.id === state.selectedIncidentId);
  return `${pageHeader("Incident & Root-Cause Analysis", "Trace anomalies to probable originating assets using quality evidence and lineage — conclusions are explanations, not guaranteed proof.", "DIAGNOSE", `<button class="btn" data-screen="impact">Analyse downstream impact →</button>`)}
    ${workflow("incidents")}
    <div class="grid grid-3" style="align-items:start">
      <section class="card" style="grid-column:span 2">
        <div class="card-head"><div><h2 class="card-title">Incident details</h2><div class="card-hint">Select an active or historical incident to review its evidence.</div></div>${badge(current.severity)}</div>
        <div class="toolbar"><select id="incident-select" class="select" style="min-width:260px">${state.incidents.map((item) => `<option value="${item.id}" ${item.id === current.id ? "selected" : ""}>${item.id} · ${esc(item.type)}</option>`).join("")}</select>${badge(current.status)}</div>
        <div class="grid grid-2"><div class="dimension"><div class="small-muted">Incident ID / Type</div><strong>${esc(current.id)} · ${esc(current.type)}</strong></div><div class="dimension"><div class="small-muted">Detected dataset</div><button class="asset-link" data-asset="${current.assetId}">${esc(target.name)}</button></div><div class="dimension"><div class="small-muted">Detection timestamp</div><strong>${formatTime(current.detectedAt)}</strong></div><div class="dimension"><div class="small-muted">Expected vs. actual</div><strong>${esc(current.expected)}</strong><div class="small-muted">Actual: ${esc(current.actual)}</div></div></div>
        <div class="callout ${current.severity === "Critical" ? "critical" : "warning"}" style="margin-top:13px">${esc(current.description)}</div>
      </section>
      <section class="card"><div class="card-head"><div><h2 class="card-title">Detection context</h2><div class="card-hint">Source checks and evidence pointers</div></div><span class="status orange">Evidence-led</span></div>
        <div class="mini-list"><div class="list-row"><span>Pipeline dependency</span><span class="code">${esc(target.pipeline)}</span></div><div class="list-row"><span>Source system</span><strong>${esc(target.source)}</strong></div><div class="list-row"><span>Freshness check</span>${target.observedMins > target.freshnessMins ? badge("Fired") : badge("No anomaly")}</div><div class="list-row"><span>Volume check</span>${target.actualVolume < target.dailyVolume * .8 ? badge("Fired") : badge("No anomaly")}</div><div class="list-row"><span>Schema / distribution</span>${target.missing.length || target.delayedCount > 40 ? badge("Fired") : badge("No anomaly")}</div></div>
        <div class="small-muted" style="margin-top:12px">Evidence is derived from current observations and the declared upstream lineage.</div>
      </section>
    </div>
    <section class="card" style="margin-top:15px"><div class="card-head"><div><h2 class="card-title">Probable Root-Cause Ranking</h2><div class="card-hint">Ranked candidate explanations combine anomaly strength, source distance, and lineage dependencies.</div></div><span class="status orange">Probable Explanation (Evidence-Based)</span></div>
      <div class="stack">${causes.map((cause, i) => `<article class="${i === 0 ? "cause-card" : "dimension"}"><div class="row"><div style="display:flex;align-items:center;gap:9px"><span class="${i === 0 ? "rank" : "status neutral"}">${i === 0 ? "1" : i + 1}</span><div><strong>${esc(cause.item.name)}</strong><div class="small-muted">${esc(cause.item.department)} · ${esc(cause.item.id)}</div></div></div><span class="status ${i === 0 ? "orange" : "neutral"}">${i === 0 ? "Probable Root Cause" : `${cause.score}% evidence strength`}</span></div><p class="small-muted" style="margin:9px 0">${esc(cause.reason)}</p><div class="grid grid-3"><div class="small-muted"><strong>Anomaly fired</strong><br>${esc(cause.anomaly)}</div><div class="small-muted"><strong>Related pipeline</strong><br><span class="code">${esc(cause.pipeline)}</span></div><div class="small-muted"><strong>Supporting observation</strong><br>${relativeMins(cause.item.observedMins)} · ${cause.item.actualVolume.toLocaleString()} records/day</div></div></article>`).join("")}</div>
      <div class="callout orange" style="margin-top:13px"><strong>Example evidence path:</strong> Cargo Operations Report is delayed → depends on Port & Berth Schedule → depends on Vessel & Voyage Data, which has a freshness and volume check failure. This is a probable explanation based on observed evidence, not proof.</div>
    </section>
    <div class="row" style="margin-top:14px"><span class="small-muted">Current investigation: ${esc(selected.id)} · ${esc(target.name)}</span><button class="btn" data-screen="impact">Continue to Downstream Impact Analysis →</button></div>`;
}

function renderImpact() {
  const current = incident();
  if (!current) return `${pageHeader("Downstream Impact Analysis", "Trace how incidents may affect dependent maritime assets.", "ANALYSE IMPACT")}<div class="empty">Inject or select an incident to view affected assets.</div>`;
  const origin = asset(current.assetId);
  const downstream = impactAssets(current.assetId);
  const path = [origin, ...downstream];
  const actionImpact = {
    "ASSET-PRT-002": "Potentially incorrect berth planning and arrival-slot coordination.",
    "ASSET-CRG-003": "Potentially outdated arrival alignment, manifest quantities, and cargo handoff details."
  };
  return `${pageHeader("Downstream Impact Analysis", "Trace how a detected deviation could propagate through declared lineage and affect operational decisions.", "ANALYSE IMPACT", `<button class="btn" data-screen="trust">Assess data trust →</button>`)}
    ${workflow("impact")}
    <section class="card" style="margin-bottom:15px"><div class="card-head"><div><h2 class="card-title">Upstream-to-downstream impact path</h2><div class="card-hint">${esc(current.id)} · ${esc(current.type)} · Affected path is highlighted in amber.</div></div>${badge(current.severity)}</div>
      <div class="impact-path">${path.map((item, index) => `<div class="impact-node"><strong>${esc(item.name)}</strong> ${index === 0 ? `<span class="status critical">Incident source</span>` : `<span class="status warning">Potentially Affected</span>`}<div class="small-muted">${esc(item.department)} · ${index === 0 ? "Observed anomaly" : `Depends on ${esc(path[index - 1].name)} via ${esc(path[index - 1].pipeline)}`}</div></div>`).join("")}</div>
    </section>
    <section class="card"><div class="card-head"><div><h2 class="card-title">Affected assets</h2><div class="card-hint">Potential impact is inferred from upstream/downstream lineage and requires operational confirmation.</div></div><span class="status warning">${downstream.length} downstream dependent${downstream.length === 1 ? "" : "s"}</span></div>
      <div class="table-wrap"><table><thead><tr><th>Asset / Department</th><th>Responsible owner</th><th>Impact status</th><th>Possible operational impact</th><th>Reason</th></tr></thead><tbody>${downstream.length ? downstream.map((item) => `<tr><td><button class="asset-link" data-asset="${item.id}">${esc(item.name)}</button><div class="table-sub">${esc(item.department)}</div></td><td>${esc(item.owner)}</td><td>${badge("Potentially Affected")}</td><td>${actionImpact[item.id] || "Downstream output may be based on stale or incomplete upstream data."}</td><td class="small-muted">Declared lineage traces this asset to incident source ${esc(origin.name)}.</td></tr>`).join("") : `<tr><td colspan="5" class="empty">No downstream dependents are registered for this incident source.</td></tr>`}</tbody></table></div>
    </section>
    <div class="callout warning" style="margin-top:15px"><strong>Operational caution</strong><br>These are potential impacts based on registered dependencies. Confirm with asset owners before changing schedules or cargo operations.</div>
    <div class="row" style="margin-top:14px"><span class="small-muted">Incident source: ${esc(origin.name)} · ${downstream.length} downstream datasets potentially affected.</span><button class="btn" data-screen="trust">Continue to Data Trust Assessment →</button></div>`;
}

function trustResult(item, purpose) {
  const liveUse = /live|berth|operations|cargo/i.test(purpose);
  let score = 96;
  const reasons = [];
  if (item.observedMins > item.freshnessMins) { score -= liveUse ? 38 : 17; reasons.push(`Freshness is ${relativeMins(item.observedMins)} against a ${item.freshnessMins}-minute baseline.`); }
  if (item.actualVolume < item.dailyVolume * .8) { score -= liveUse ? 28 : 13; reasons.push(`Volume is ${item.actualVolume} vs. ${item.dailyVolume} records/day expected.`); }
  if (item.missing.length) { score -= 32; reasons.push(`Schema is missing ${item.missing.join(", ")}.`); }
  if (item.status === "Critical" && reasons.length === 0) { score -= 28; reasons.push("A critical quality alert is active."); }
  if (item.status === "Warning" && reasons.length === 0) { score -= 12; reasons.push("A quality warning is active."); }
  score = Math.max(12, Math.min(98, score));
  const label = score < 55 ? "Low Trust" : score < 78 ? "Moderate Trust" : "High Trust";
  return { score, label, reasons: reasons.length ? reasons : ["Freshness, completeness, lineage, and governance are within expected bounds."] };
}
function renderTrust() {
  const current = incident();
  const selected = asset(current?.assetId || state.selectedAssetId) || state.assets[0];
  const result = trustResult(selected, state.purpose);
  const dimensions = [
    ["Freshness", selected.observedMins <= selected.freshnessMins, selected.observedMins <= selected.freshnessMins ? "Updates are within the expected service window." : `${relativeMins(selected.observedMins)} old; baseline is ${selected.freshnessMins} minutes.`],
    ["Quality", selected.actualVolume >= selected.dailyVolume * .8 && !selected.missing.length, selected.missing.length ? `Schema missing ${selected.missing.join(", ")}.` : `${selected.actualVolume.toLocaleString()} / ${selected.dailyVolume.toLocaleString()} records; ${selected.delayedCount} delayed-vessel records.`],
    ["Lineage / Provenance", true, `Source ${selected.source} and pipeline ${selected.pipeline} are registered.`],
    ["Governance", true, `Named owner ${selected.owner}; policy review decisions require a human.`]
  ];
  const reasonItems = result.reasons.map((reason) => `<div class="list-row"><span>•</span><span style="flex:1">${esc(reason)}</span></div>`).join("");
  return `${pageHeader("Data Trust Assessment", "Trust is purpose-aware: the same data may be unsuitable for live operations while remaining useful for historical analysis.", "ASSESS TRUST", `<button class="btn" data-screen="governance">Human governance review →</button>`)}
    ${workflow("trust")}
    <div class="grid grid-3" style="align-items:start">
      <section class="card" style="grid-column:span 2"><div class="card-head"><div><h2 class="card-title">Purpose-aware trust assessment</h2><div class="card-hint">Choose the intended business use to recalculate the current assessment.</div></div><span class="status governance">Purpose-aware</span></div>
        <label class="field" style="max-width:360px;color:var(--indigo)">Intended business use<select id="purpose-select" class="select" style="border-color:#c7d2fe">${["Live Berth Planning", "Historical Reporting", "Cargo Arrival Coordination", "Compliance Reporting"].map((purpose) => `<option ${purpose === state.purpose ? "selected" : ""}>${purpose}</option>`).join("")}</select></label>
        <div class="grid grid-4" style="margin-top:14px">${dimensions.map(([name, ok, explanation]) => `<div class="dimension"><div class="dimension-title">${esc(name)} ${badge(ok ? "Healthy" : "Warning")}</div><div class="small-muted">${esc(explanation)}</div></div>`).join("")}</div>
      </section>
      <section class="card"><div class="card-head"><div><h2 class="card-title">Overall trust</h2><div class="card-hint">${esc(selected.name)}</div></div></div>
        <div class="score-ring" style="--score:${result.score}%"><div class="score-inner"><strong>${result.score}</strong><small>/ 100</small></div></div>
        <div style="text-align:center;margin:10px 0">${badge(`${result.label} for ${state.purpose}`)}</div>
        <div class="small-muted">Assessment context: <strong>${esc(state.purpose)}</strong></div>
      </section>
    </div>
    <div class="grid grid-2" style="margin-top:15px">
      <section class="card"><div class="card-head"><div><h2 class="card-title">Why this score changed</h2><div class="card-hint">Signals contributing to this purpose-specific score.</div></div></div><div class="mini-list">${reasonItems}</div>${current ? `<div class="callout warning" style="margin-top:13px">Linked incident: <button class="asset-link" data-incident="${current.id}">${esc(current.id)} · ${esc(current.type)}</button> detected ${formatTime(current.detectedAt)}.</div>` : ""}</section>
      <section class="card"><div class="card-head"><div><h2 class="card-title">Compare business purposes</h2><div class="card-hint">Illustrative trust outcomes for the selected asset.</div></div></div>
        <div class="mini-list">${["Live Berth Planning", "Historical Reporting"].map((purpose) => { const trust = trustResult(selected, purpose); return `<div class="list-row"><div><strong>${esc(purpose)}</strong><div class="small-muted">Use-specific assessment</div></div><div style="text-align:right">${badge(trust.label)}<div class="small-muted">${trust.score}/100</div></div></div>`; }).join("")}</div>
        <div class="callout indigo" style="margin-top:13px"><strong>Human review stays in control.</strong><br>This score informs decision-making; governance findings are never auto-approved.</div>
      </section>
    </div>
    <div class="row" style="margin-top:14px"><span class="small-muted">Trust is an explanatory decision aid, not a guarantee of safe use.</span><button class="btn indigo" data-screen="governance">Continue to Governance & Human Review →</button></div>`;
}

function findingForIncident(current) {
  if (!current) return null;
  return state.findings.find((item) => item.incidentId === current.id) || null;
}
function renderGovernance() {
  const current = incident();
  const finding = findingForIncident(current);
  const selectedId = state.activeFindingId || finding?.id || state.findings[0]?.id;
  const selected = state.findings.find((item) => item.id === selectedId) || state.findings[0];
  const relatedIncident = selected?.incidentId ? state.incidents.find((item) => item.id === selected.incidentId) : state.incidents.find((item) => item.assetId === selected?.assetId);
  const relatedAsset = asset(selected?.assetId);
  const cause = relatedIncident ? rootCauses(relatedIncident)[0] : null;
  return `${pageHeader("Governance & Human Review", "Review evidence, record a decision, and leave an auditable note. The system never auto-approves governance changes.", "HUMAN REVIEW", `<button class="btn secondary" data-screen="audit">Open audit history →</button>`)}
    ${workflow("governance")}
    <div class="grid grid-3" style="align-items:start">
      <section class="card"><div class="card-head"><div><h2 class="card-title">Suggested findings</h2><div class="card-hint">System recommendations awaiting a human decision.</div></div><span class="status governance">${state.findings.filter((item) => item.status === "Pending Review").length} pending</span></div>
        <div class="stack">${state.findings.map((item) => `<button class="review-option" data-finding="${item.id}" style="text-align:left;background:${item.id === selected?.id ? "#eef2ff" : "#fff"};border-color:${item.id === selected?.id ? "#a5b4fc" : "var(--border)"}"><span style="font-size:16px;color:var(--indigo)">◉</span><span style="flex:1"><strong>${esc(item.title)}</strong><span class="small-muted" style="display:block">${esc(asset(item.assetId)?.name)} · ${esc(item.id)}</span></span>${badge(item.status)}</button>`).join("")}</div>
      </section>
      <section class="card" style="grid-column:span 2"><div class="card-head"><div><h2 class="card-title">Evidence review panel</h2><div class="card-hint">Inspect the original anomaly, probable root cause, impacted data, and trust before deciding.</div></div><span class="status governance">REVIEW REQUIRED</span></div>
        ${selected ? `<div class="grid grid-2"><div class="dimension"><div class="small-muted">Finding</div><strong>${esc(selected.title)}</strong><div class="small-muted">${esc(selected.id)} · ${badge(selected.status)}</div></div><div class="dimension"><div class="small-muted">Asset and owner</div><strong>${esc(relatedAsset?.name)}</strong><div class="small-muted">${esc(relatedAsset?.department)} · ${esc(relatedAsset?.owner)}</div></div></div>
        <div class="callout ${relatedIncident?.severity === "Critical" ? "critical" : "warning"}" style="margin-top:11px"><strong>Original evidence · ${relatedIncident ? esc(relatedIncident.id) : "No linked incident"}</strong><br>${relatedIncident ? `${esc(relatedIncident.type)} — expected ${esc(relatedIncident.expected)}; actual ${esc(relatedIncident.actual)}. Detected ${formatTime(relatedIncident.detectedAt)}.` : "Ownership and policy verification requested."}</div>
        <div class="grid grid-2" style="margin-top:11px"><div class="dimension"><div class="small-muted">Probable root cause</div><strong>${cause ? esc(cause.item.name) : "Owner / policy evidence review"}</strong><div class="small-muted">${cause ? esc(cause.reason) : "Confirm assigned owner and approved purpose."}</div></div><div class="dimension"><div class="small-muted">Trust assessment</div><strong>${relatedAsset ? badge(trustResult(relatedAsset, state.purpose).label) : "—"}</strong><div class="small-muted">Purpose: ${esc(state.purpose)}</div></div></div>
        ${relatedIncident ? `<div class="small-muted" style="margin-top:10px">Potential downstream: ${impactAssets(relatedIncident.assetId).map((item) => esc(item.name)).join(", ") || "No registered downstream dependents"}</div>` : ""}
        <form id="review-form" style="margin-top:14px"><label class="field">Review note <textarea class="textarea" id="review-note" placeholder="Add a short justification or action for the responsible team…">${esc(selected.note || "")}</textarea></label>
          <div class="row" style="margin-top:12px;flex-wrap:wrap"><span class="small-muted">Reviewer: ${esc(state.user.name)} · ${esc(state.user.role)}</span><div class="heading-actions"><button class="btn green" type="button" data-decision="Accepted">✓ Accept Finding</button><button class="btn red" type="button" data-decision="Rejected">✕ Reject Finding</button><button class="btn amber" type="button" data-decision="Further Investigation">↻ Request Further Investigation</button></div></div>
        </form>` : `<div class="empty">No findings available.</div>`}
      </section>
    </div>
    <div class="callout indigo" style="margin-top:15px"><strong>Human-in-the-loop control</strong><br>Each action records reviewer name, role, decision, note, and timestamp. Recommendations do not change governance state until a reviewer explicitly saves a decision.</div>
    <div class="row" style="margin-top:14px"><span class="small-muted">Governance records are shared with Audit History as soon as saved.</span><button class="btn" data-screen="audit">Continue to Audit History & Reports →</button></div>`;
}

function renderAudit() {
  const rows = state.audit.map((entry) => `<tr><td>${formatTime(entry.time)}</td><td>${badge(entry.type)}</td><td>${esc(entry.message)}</td><td>${entry.assetId ? `<button class="asset-link" data-asset="${entry.assetId}">${esc(asset(entry.assetId)?.name || entry.assetId)}</button>` : "—"}</td><td>${entry.incidentId ? `<button class="link-button" data-incident="${entry.incidentId}">${esc(entry.incidentId)}</button>` : "—"}</td></tr>`).join("");
  const reviewRows = state.reviews.map((review) => `<tr><td>${formatTime(review.time)}</td><td>${esc(review.reviewer)}<div class="table-sub">${esc(review.role)}</div></td><td>${esc(review.findingTitle)}</td><td>${badge(review.decision)}</td><td>${esc(review.note || "No note provided")}</td></tr>`).join("");
  return `${pageHeader("Audit History & Reports", "A chronological record of anomalies, incident investigation, impact, purpose-aware trust changes, and human governance decisions.", "AUDIT & REPORTS", `<button class="btn secondary" data-action="export-json">↓ Export JSON</button><button class="btn secondary" data-action="export-csv">↓ Export CSV</button><button class="btn" data-action="print">Print report</button>`)}
    ${workflow("audit")}
    <section class="card" style="margin-bottom:15px"><div class="card-head"><div><h2 class="card-title">Generate Incident Report Summary</h2><div class="card-hint">End-to-end operational context is generated from current shared demo state.</div></div><button class="btn secondary small" data-action="report-toggle">${state.reportOpen ? "Hide summary" : "View report summary"}</button></div>
      ${state.reportOpen ? `<div id="report-summary">${reportSummary()}</div>` : `<div class="callout info">The report combines incident history, current quality observations, lineage-based impacts, trust scores by intended use, and reviewer decisions. Export a JSON or CSV evidence snapshot.</div>`}
    </section>
    <section class="card" style="margin-bottom:15px"><div class="card-head"><div><h2 class="card-title">Chronological activity</h2><div class="card-hint">Incidents, detected anomalies, analysis, trust, and account events.</div></div><span class="status neutral">${state.audit.length} events</span></div>
      <div class="table-wrap"><table><thead><tr><th>Timestamp</th><th>Event type</th><th>Evidence / details</th><th>Dataset</th><th>Incident</th></tr></thead><tbody>${rows || `<tr><td colspan="5" class="empty">No audit records yet.</td></tr>`}</tbody></table></div>
    </section>
    <section class="card"><div class="card-head"><div><h2 class="card-title">Human governance decisions</h2><div class="card-hint">Saved decisions are immutable history entries; latest finding status is shown in Governance Review.</div></div><span class="status governance">${state.reviews.length} decisions</span></div>
      <div class="table-wrap"><table><thead><tr><th>Timestamp</th><th>Reviewer</th><th>Finding</th><th>Decision</th><th>Reviewer note</th></tr></thead><tbody>${reviewRows || `<tr><td colspan="5" class="empty">No review decisions saved. Governance decisions are always made by a human reviewer.</td></tr>`}</tbody></table></div>
    </section>`;
}
function reportSummary() {
  const active = state.incidents.filter((item) => item.status === "Active").length;
  return `<div class="grid grid-2"><div><h3>Enterprise snapshot</h3><p class="small-muted">${state.assets.length} registered assets across 5 departments. ${active} active incidents; ${state.findings.filter((item) => item.status === "Pending Review").length} findings pending review.</p><h3>Incident records</h3>${state.incidents.map((item) => `<div class="dimension" style="margin-bottom:8px"><strong>${esc(item.id)} · ${esc(item.type)}</strong> ${badge(item.severity)}<div class="small-muted">${esc(asset(item.assetId)?.name)} · ${formatTime(item.detectedAt)}</div><div class="small-muted">Expected ${esc(item.expected)} · Actual ${esc(item.actual)}</div></div>`).join("")}</div>
  <div><h3>Impact & trust</h3>${state.incidents.map((item) => { const target = asset(item.assetId); return `<div class="dimension" style="margin-bottom:8px"><strong>${esc(target.name)}</strong><div class="small-muted">Downstream: ${impactAssets(item.assetId).map((x) => esc(x.name)).join(", ") || "none registered"}</div><div class="small-muted">Live berth planning: ${trustResult(target, "Live Berth Planning").score}/100 (${trustResult(target, "Live Berth Planning").label}) · Historical reporting: ${trustResult(target, "Historical Reporting").score}/100 (${trustResult(target, "Historical Reporting").label})</div></div>`; }).join("")}<h3>Governance trail</h3><p class="small-muted">${state.reviews.length ? `${state.reviews.length} human decision(s) recorded. Latest: ${esc(state.reviews[0].reviewer)} — ${esc(state.reviews[0].decision)} — ${esc(state.reviews[0].note || "No note provided")}.` : "No decisions saved yet; governance recommendations await human review."}</p></div></div>`;
}

function bindEvents() {
  document.querySelectorAll("[data-screen]").forEach((element) => element.addEventListener("click", () => {
    const next = element.dataset.screen;
    if (next === "dashboard" || NAV_ITEMS.some(([id]) => id === next)) setScreen(next);
  }));
  document.querySelectorAll("[data-asset]").forEach((element) => element.addEventListener("click", () => {
    state.selectedAssetId = element.dataset.asset;
    setScreen("lineage");
  }));
  document.querySelectorAll("[data-incident]").forEach((element) => element.addEventListener("click", () => {
    state.selectedIncidentId = element.dataset.incident;
    setScreen("incidents");
  }));
  document.querySelectorAll("[data-finding]").forEach((element) => element.addEventListener("click", () => {
    state.activeFindingId = element.dataset.finding;
    save(); render();
  }));
  document.querySelectorAll("[data-action]").forEach((element) => element.addEventListener("click", () => handleAction(element.dataset.action, element)));
  const search = document.getElementById("catalog-search");
  if (search) search.addEventListener("input", () => { state.search = search.value; save(); updateCatalogResults(); });
  const natural = document.getElementById("natural-search");
  if (natural) natural.addEventListener("input", () => {
    const query = natural.value.toLowerCase().replace(/^(show me|find|search for|where is)\s+/i, "").replace(/\b(used for|used in|for|the|data|dataset)\b/g, " ").trim();
    const searchInput = document.getElementById("catalog-search");
    if (searchInput) { searchInput.value = query; state.search = query; save(); updateCatalogResults(); }
  });
  ["department", "status", "owner"].forEach((key) => {
    const select = document.getElementById(`filter-${key}`);
    if (select) select.addEventListener("change", () => { state.filters[key] = select.value; save(); render(); });
  });
  const incidentSelect = document.getElementById("incident-select");
  if (incidentSelect) incidentSelect.addEventListener("change", () => { state.selectedIncidentId = incidentSelect.value; save(); render(); });
  const purpose = document.getElementById("purpose-select");
  if (purpose) purpose.addEventListener("change", () => { state.purpose = purpose.value; addAudit("Trust assessment updated", `Purpose changed to ${purpose.value} for ${asset(incident()?.assetId || state.selectedAssetId)?.name}.`, incident()?.assetId || state.selectedAssetId, incident()?.id); save(); render(); });
  document.querySelectorAll("[data-decision]").forEach((button) => button.addEventListener("click", () => saveReview(button.dataset.decision)));
  const role = document.querySelector('[data-action="switch-role"]');
  if (role) role.addEventListener("change", () => {
    state.user.role = role.value; addAudit("Role switched", `${state.user.name} switched role to ${role.value}.`); save(); render(); notify(`Role switched to ${role.value}.`);
  });
}

function updateCatalogResults() {
  const inputValue = document.getElementById("catalog-search")?.value || "";
  state.search = inputValue;
  const filtered = state.assets.filter((item) => matchesSearch(item, inputValue) &&
    (state.filters.department === "All departments" || item.department === state.filters.department) &&
    (state.filters.status === "All statuses" || getAssetStatus(item) === state.filters.status) &&
    (state.filters.owner === "All owners" || item.owner === state.filters.owner));
  const table = document.querySelector(".table-wrap tbody");
  if (!table) return;
  table.innerHTML = filtered.map((item) => `<tr><td><button class="asset-link" data-asset="${item.id}">${esc(item.name)}</button><div class="table-sub"><span class="code">${item.id}</span></div></td><td>${esc(item.department)}<div class="table-sub">Owner: ${esc(item.owner)}</div></td><td>${esc(item.source)}<div class="table-sub">${esc(item.format)}</div></td><td>${item.columns.length} columns<div class="table-sub">${item.columns.slice(0, 3).map(([name]) => esc(name)).join(", ")}${item.columns.length > 3 ? "…" : ""}</div></td><td>${badge(getAssetStatus(item))}<div class="table-sub">${item.missing.length ? `Missing: ${item.missing.map(esc).join(", ")}` : `${item.actualVolume.toLocaleString()} / ${item.dailyVolume.toLocaleString()} records/day`}</div></td><td>${relativeMins(item.observedMins)}<div class="table-sub">Expected every ${item.freshnessMins} min</div></td></tr>`).join("") || `<tr><td colspan="6" class="empty">No datasets match your search and filters.</td></tr>`;
  table.querySelectorAll("[data-asset]").forEach((button) => button.addEventListener("click", () => { state.selectedAssetId = button.dataset.asset; setScreen("lineage"); }));
  const extraCards = document.getElementById("catalog-extra-cards");
  if (extraCards) {
    extraCards.innerHTML = filtered.slice(0, 2).map((item) => `<article class="card"><div class="card-head"><div><h2 class="card-title">${esc(item.name)}</h2><div class="card-hint">${esc(item.description)}</div></div>${badge(getAssetStatus(item))}</div><div>${item.terms.map((term) => `<span class="tag">${esc(term)}</span>`).join("")}</div><div class="row" style="margin-top:12px"><span class="small-muted">${esc(item.department)} · ${esc(item.owner)}</span><button class="btn secondary small" data-asset="${item.id}">Inspect asset →</button></div></article>`).join("");
    extraCards.querySelectorAll("[data-asset]").forEach((button) => button.addEventListener("click", () => { state.selectedAssetId = button.dataset.asset; setScreen("lineage"); }));
  }
  const count = document.querySelector(".row .small-muted");
  if (count) count.innerHTML = `Showing <strong>${filtered.length}</strong> of ${state.assets.length} registered assets · select a dataset to inspect metadata and lineage.`;
}

function handleAction(action, element) {
  if (action === "toggle-menu") { document.getElementById("sidebar")?.classList.toggle("open"); return; }
  if (action === "reset") {
    if (!confirm("Reset all demo data, incidents, reviews, and audit events to the original snapshot?")) return;
    const user = state.user;
    state = seedState(); state.user = user; state.screen = "dashboard";
    save(); render(); notify("Demo data reset to the original maritime snapshot.");
  }
  if (action === "logout") { addAudit("Session ended", `${state.user.name} signed out.`); save(); state.user = null; state.screen = "login"; render(); }
  if (action === "clear-filters") { state.search = ""; state.filters = { department: "All departments", status: "All statuses", owner: "All owners" }; save(); render(); }
  if (action === "inject") injectIncident();
  if (action === "report-toggle") { state.reportOpen = !state.reportOpen; save(); render(); }
  if (action === "print") window.print();
  if (action === "export-json") exportData("json");
  if (action === "export-csv") exportData("csv");
}

function injectIncident() {
  const preset = document.getElementById("incident-preset")?.value || "vessel-stale";
  const assetId = document.getElementById("incident-asset")?.value || "ASSET-VES-001";
  const target = asset(assetId);
  const now = new Date();
  let type, expected, actual, description;
  if (preset === "vessel-stale") {
    target.observedMins = 120; target.actualVolume = 420; type = "Freshness breach & volume drop";
    expected = `Updated within ${target.freshnessMins} minutes; ${target.dailyVolume.toLocaleString()} records/day`;
    actual = "Last update 2 hours ago; 420 records/day";
    description = "Vessel & Voyage Data exceeded the 15-minute freshness baseline and dropped to 420 of 1,000 expected daily records.";
  } else if (preset === "cargo-drop") {
    target.actualVolume = 180; target.observedMins = Math.max(target.observedMins, 75); type = "Cargo record volume drop";
    expected = `${target.dailyVolume.toLocaleString()} records/day`; actual = "180 records/day";
    description = "Cargo feed volume dropped sharply below its expected daily baseline.";
  } else if (preset === "eta-schema") {
    if (!target.columns.some(([name]) => name === "ETA")) target.columns.push(["ETA", "timestamp"]);
    target.missing = ["ETA"]; type = "Schema contract break";
    expected = "ETA column present in vessel schema"; actual = "ETA column missing";
    description = "The ETA field is absent from the observed vessel schema and downstream arrival planning may be affected.";
  } else {
    target.delayedCount = 96; type = "Delayed-vessel distribution spike";
    expected = "Fewer than 40 delayed-vessel records"; actual = "96 delayed-vessel records";
    description = "Delayed-vessel records spiked above the expected distribution threshold.";
  }
  target.status = "Critical"; target.lastUpdated = now.toISOString();
  const incidentId = `INC-${now.getFullYear()}-${String(now.getTime()).slice(-6)}`;
  const newIncident = { id: incidentId, type, assetId, detectedAt: now.toISOString(), expected, actual, severity: "Critical", status: "Active", description, preset, source: "demo-injection" };
  state.incidents.unshift(newIncident); state.selectedIncidentId = incidentId; state.selectedAssetId = assetId;
  let finding = { id: `FND-${now.getTime()}`, title: `Review ${type.toLowerCase()} for ${target.name}`, assetId, incidentId, status: "Pending Review", note: "" };
  state.findings.unshift(finding);
  addAudit("Anomaly detected", `${type}: expected ${expected}; actual ${actual}.`, assetId, incidentId);
  addAudit("Probable root-cause analysis", `Evidence-based analysis ranked ${target.name} as the direct observed source; downstream dependents: ${impactAssets(assetId).map((x) => x.name).join(", ") || "none"}.`, assetId, incidentId);
  addAudit("Downstream impact assessed", `${impactAssets(assetId).length} downstream dataset(s) marked potentially affected based on registered lineage.`, assetId, incidentId);
  addAudit("Trust assessment changed", `${target.name} trust evaluated for ${state.purpose}: ${trustResult(target, state.purpose).label}.`, assetId, incidentId);
  state.screen = "incidents";
  save(); render(); notify(`${incidentId} injected. Incident, impact, trust, and audit views updated.`);
}

function saveReview(decision) {
  const selected = state.findings.find((item) => item.id === state.activeFindingId) || state.findings.find((item) => item.incidentId === state.selectedIncidentId) || state.findings[0];
  if (!selected) { notify("Select a finding before recording a decision."); return; }
  const note = document.getElementById("review-note")?.value.trim() || "";
  selected.status = decision === "Accepted" ? "Accepted" : decision === "Rejected" ? "Rejected" : "Further Investigation";
  selected.note = note;
  const record = {
    id: `REV-${Date.now()}`, findingId: selected.id, findingTitle: selected.title, reviewer: state.user.name,
    role: state.user.role, decision, note, time: new Date().toISOString(), assetId: selected.assetId, incidentId: selected.incidentId || null
  };
  state.reviews.unshift(record);
  addAudit(`Governance decision: ${decision}`, `${state.user.name} (${state.user.role}) marked "${selected.title}" as ${decision}.${note ? ` Note: ${note}` : ""}`, selected.assetId, selected.incidentId);
  save(); render(); notify(`Human governance decision saved: ${decision}.`);
}

function exportData(format) {
  const payload = {
    generatedAt: new Date().toISOString(), platform: "WCE Hackathon 2027 · Maritime Data Trust",
    currentUser: state.user, assets: state.assets, incidents: state.incidents, findings: state.findings,
    reviews: state.reviews, audit: state.audit, trustAssessments: state.assets.flatMap((item) =>
      ["Live Berth Planning", "Historical Reporting"].map((purpose) => ({ assetId: item.id, purpose, ...trustResult(item, purpose) })))
  };
  let content, type, filename;
  if (format === "json") {
    content = JSON.stringify(payload, null, 2); type = "application/json"; filename = "maritime-incident-report.json";
  } else {
    const headers = ["timestamp", "event_type", "message", "asset_id", "asset_name", "incident_id"];
    const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    content = [headers.join(","), ...state.audit.map((item) => [item.time, item.type, item.message, item.assetId || "", item.assetId ? asset(item.assetId)?.name || "" : "", item.incidentId || ""].map(quote).join(","))].join("\r\n");
    type = "text/csv;charset=utf-8"; filename = "maritime-audit-history.csv";
  }
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a"); link.href = url; link.download = filename; link.click();
  URL.revokeObjectURL(url);
  notify(`${format.toUpperCase()} report downloaded.`);
}
function renderToast() {
  const host = document.getElementById("toast-container");
  if (!host) return;
  host.innerHTML = state.toast ? `<div class="toast" role="status">${esc(state.toast)}</div>` : "";
}

render();
