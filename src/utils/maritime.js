import { getImpactAssets, getTrustResult } from "./helpers";

// Synthetic demo schedules (same day). Replace with API data later.
export const VOYAGES = [
  { id: "V-101", name: "MV Sagar Star", eta: "10:00", berth: "B2", berthFrom: "14:00", cargoStart: "11:00", cargoHours: 4, departure: "20:00", slot: true, maintDone: true, maintAt: "09:00", certExpiry: "2027-06-30" },
  { id: "V-102", name: "MV Konkan Pearl", eta: "08:00", berth: "B1", berthFrom: "07:00", cargoStart: "09:00", cargoHours: 3, departure: "17:00", slot: true, maintDone: true, maintAt: "13:00", certExpiry: "2027-03-15" },
  { id: "V-103", name: "MV Deccan Trader", eta: "12:00", berth: "B3", berthFrom: "12:00", cargoStart: "13:00", cargoHours: 4, departure: "19:00", slot: true, maintDone: false, maintAt: "22:00", certExpiry: "2026-12-01" }
];
const PLAN_DATE = "2026-12-22";

export const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export const toTime = (m) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}${m >= 1440 ? " (+1 day)" : ""}`;

// Feature 1
export function getConflicts(v) {
  const eta = toMin(v.eta), berth = toMin(v.berthFrom), cargo = toMin(v.cargoStart);
  const end = cargo + v.cargoHours * 60, dep = toMin(v.departure);
  const out = [];
  const add = (title, departments, assets, reason, fix) => out.push({ title, departments, assets, reason, fix });
  if (eta < berth) add("Vessel arrives before berth is free", "Vessel Ops, Port Ops", "Vessel & Voyage, Port Schedule",
    `ETA ${v.eta}, berth ${v.berth} free from ${v.berthFrom}.`, `Assign another berth or move ETA to ${v.berthFrom}.`);
  if (cargo < Math.max(eta, berth)) add("Cargo handling starts too early", "Cargo, Port Ops", "Cargo Report, Port Schedule",
    `Cargo starts ${v.cargoStart}, vessel can berth at ${toTime(Math.max(eta, berth))}.`, `Move cargo start to ${toTime(Math.max(eta, berth))}.`);
  if (end > dep) add("Cargo finishes after departure", "Cargo, Vessel Ops", "Cargo Report, Vessel & Voyage",
    `Cargo ends ${toTime(end)}, departure ${v.departure}.`, "Reschedule departure or add cargo capacity.");
  if (!v.maintDone || toMin(v.maintAt) > dep) add("Maintenance not complete before departure", "Maintenance, Vessel Ops", "Maintenance Records",
    `Maintenance ${v.maintDone ? "done" : "expected"} at ${v.maintAt}, departure ${v.departure}.`, "Complete maintenance or delay departure.");
  return out;
}

// Feature 2: works on a copy, never changes real records
export function simulate(v, eta, berthFrom) {
  const start = Math.max(toMin(eta), toMin(berthFrom), toMin(v.cargoStart));
  const end = start + v.cargoHours * 60;
  const next = { ...v, eta, berthFrom, cargoStart: toTime(start).slice(0, 5), departure: v.departure };
  const delay = Math.max(0, end - toMin(v.departure));
  // Same-day model: overnight cargo is reported through the delay figure
  const conflicts = start >= 1440 ? [] : getConflicts(next);
  return { start, end, delay, conflicts };
}

// Feature 3
export function getReadiness(v, assets) {
  const check = (dept, assetId, passed, detail) => {
    const asset = assets.find((a) => a.id === assetId);
    const trust = getTrustResult(asset, "Live Berth Planning");
    const result = !passed ? "Not Ready" : trust.label !== "High Trust" ? "Needs Verification" : "Ready";
    return { dept, owner: asset.owner, result, detail, trust: trust.label };
  };
  const checks = [
    check("Vessel Operations", "ASSET-VES-001", Boolean(v.departure), `Departure ${v.departure}`),
    check("Maintenance", "ASSET-MNT-004", v.maintDone && toMin(v.maintAt) <= toMin(v.departure), v.maintDone ? `Completed ${v.maintAt}` : "Work still open"),
    check("Compliance", "ASSET-CMP-005", v.certExpiry >= PLAN_DATE, `Certificate expires ${v.certExpiry}`),
    check("Port Operations", "ASSET-PRT-002", v.slot, v.slot ? "Departure slot reserved" : "No departure slot")
  ];
  const overall = ["Not Ready", "Needs Verification"].find((r) => checks.some((c) => c.result === r)) || "Ready";
  return { overall, checks };
}

// Feature 4
const IMPORTANCE = { "ASSET-VES-001": 20, "ASSET-PRT-002": 20, "ASSET-CRG-003": 12, "ASSET-CMP-005": 15, "ASSET-MNT-004": 10 };
export function getIncidentPriority(incident, assets) {
  const origin = assets.find((a) => a.id === incident.assetId);
  const downstream = getImpactAssets(assets, incident.assetId);
  const all = [origin, ...downstream];
  const parts = {
    severity: incident.severity === "Critical" ? 40 : 20,
    reach: Math.min(30, downstream.length * 15),
    importance: Math.max(...all.map((a) => IMPORTANCE[a.id] || 5)),
    urgency: origin.freshnessMins <= 30 ? 10 : origin.freshnessMins <= 60 ? 5 : 0
  };
  const score = Math.min(100, Object.values(parts).reduce((x, y) => x + y, 0));
  const label = score >= 80 ? "High Priority" : score >= 50 ? "Medium Priority" : "Standard";
  const reason = `Severity ${parts.severity} + ${downstream.length} downstream ${parts.reach} + operation importance ${parts.importance} + time sensitivity ${parts.urgency}`;
  return { score, label, reason, origin, downstream };
}
