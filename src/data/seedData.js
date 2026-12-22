export const STORAGE_KEY = "wce-maritime-data-trust-v1";

export const ROLES = [
  "Admin",
  "Vessel Operations Manager",
  "Port Operations Manager",
  "Cargo Manager",
  "Maintenance Manager",
  "Compliance Officer",
  "Data Governance Reviewer"
];

export const NAV_ITEMS = [
  ["dashboard", "▦", "Executive Dashboard"],
  ["catalog", "⌕", "Maritime Data Catalog"],
  ["lineage", "⌁", "Asset Details & Lineage"],
  ["quality", "◷", "Quality Monitoring"],
  ["incidents", "◎", "Root-Cause Analysis"],
  ["impact", "↗", "Downstream Impact"],
  ["trust", "◇", "Trust Assessment"],
  ["governance", "⚖", "Governance Review"],
  ["audit", "≡", "Audit History"],
  ["conflicts", "⚠", "Schedule Conflicts"],
  ["whatif", "⇄", "What-If Simulator"],
  ["readiness", "✓", "Vessel Readiness"],
  ["priority", "▲", "Priority & Routing"]
];

export const FLOW = [
  ["Discover", "catalog"],
  ["Connect", "lineage"],
  ["Observe", "quality"],
  ["Diagnose", "incidents"],
  ["Analyse Impact", "impact"],
  ["Assess Trust", "trust"],
  ["Human Review", "governance"],
  ["Take Action", "audit"]
];

export const SEED_ASSETS = [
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

export function createSeedState() {
  return {
    user: null,
    screen: "login",
    authMode: "login",
    selectedAssetId: "ASSET-CRG-003",
    selectedIncidentId: "INC-2026-1208",
    activeFindingId: null,
    purpose: "Live Berth Planning",
    search: "",
    filters: { department: "All departments", status: "All statuses", owner: "All owners" },
    assets: structuredClone(SEED_ASSETS),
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
    reportOpen: false
  };
}