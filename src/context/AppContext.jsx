import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { STORAGE_KEY, createSeedState } from "../data/seedData";
import { getImpactAssets, getTrustResult } from "../utils/helpers";

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createSeedState();
    const parsed = JSON.parse(saved);
    const fresh = createSeedState();
    return {
      ...fresh,
      ...parsed,
      assets: Array.isArray(parsed.assets) && parsed.assets.length === 5 ? parsed.assets : fresh.assets
    };
  } catch {
    return createSeedState();
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const toastTimer = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Could not persist state", err);
    }
  }, [state]);

  const notify = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2800);
  };

  const getAsset = (id) => state.assets.find((item) => item.id === id);
  const getCurrentIncident = () =>
    state.incidents.find((item) => item.id === state.selectedIncidentId) || state.incidents[0];

  const makeAuditEntry = (type, message, assetId = null, incidentId = null) => ({
    id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    time: new Date().toISOString(),
    message,
    assetId,
    incidentId
  });

  const setScreen = (screen) => {
    setMenuOpen(false);
    setState((prev) => ({
      ...prev,
      screen,
      selectedAssetId:
        screen === "lineage" && !prev.assets.some((a) => a.id === prev.selectedAssetId)
          ? prev.assets[2].id
          : prev.selectedAssetId
    }));
  };

  const openAsset = (assetId) => {
    setMenuOpen(false);
    setState((prev) => ({ ...prev, selectedAssetId: assetId, screen: "lineage" }));
  };

  const openIncident = (incidentId) => {
    setMenuOpen(false);
    setState((prev) => ({ ...prev, selectedIncidentId: incidentId, screen: "incidents" }));
  };

  const login = (name, email, role) => {
    setState((prev) => ({
      ...prev,
      user: { name, email, role },
      screen: "dashboard",
      audit: [makeAuditEntry("Session started", `${name} signed in as ${role}.`), ...prev.audit]
    }));
    notify(`Welcome, ${name}.`);
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      audit: prev.user
        ? [makeAuditEntry("Session ended", `${prev.user.name} signed out.`), ...prev.audit]
        : prev.audit,
      user: null,
      screen: "login"
    }));
  };

  const switchRole = (role) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, role },
      audit: [makeAuditEntry("Role switched", `${prev.user.name} switched role to ${role}.`), ...prev.audit]
    }));
    notify(`Role switched to ${role}.`);
  };

  const resetDemo = () => {
    if (!window.confirm("Reset all demo data, incidents, reviews, and audit events to the original snapshot?")) return;
    setState((prev) => {
      const fresh = createSeedState();
      return { ...fresh, user: prev.user, screen: "dashboard" };
    });
    notify("Demo data reset to the original maritime snapshot.");
  };

  const setSearch = (search) => setState((prev) => ({ ...prev, search }));
  const setFilter = (key, value) =>
    setState((prev) => ({ ...prev, filters: { ...prev.filters, [key]: value } }));
  const clearFilters = () =>
    setState((prev) => ({
      ...prev,
      search: "",
      filters: { department: "All departments", status: "All statuses", owner: "All owners" }
    }));

  const setSelectedIncidentId = (id) => setState((prev) => ({ ...prev, selectedIncidentId: id }));
  const setActiveFindingId = (id) => setState((prev) => ({ ...prev, activeFindingId: id }));
  const toggleReport = () => setState((prev) => ({ ...prev, reportOpen: !prev.reportOpen }));

  const setPurpose = (purpose) => {
    setState((prev) => {
      const curInc = prev.incidents.find((i) => i.id === prev.selectedIncidentId) || prev.incidents[0];
      const targetId = curInc?.assetId || prev.selectedAssetId;
      const target = prev.assets.find((a) => a.id === targetId);
      return {
        ...prev,
        purpose,
        audit: [
          makeAuditEntry("Trust assessment updated", `Purpose changed to ${purpose} for ${target?.name}.`, targetId, curInc?.id),
          ...prev.audit
        ]
      };
    });
  };

  const injectIncident = (preset, assetId) => {
    setState((prev) => {
      const assets = prev.assets.map((a) => ({ ...a, columns: [...a.columns], missing: [...a.missing] }));
      const target = assets.find((a) => a.id === assetId);
      if (!target) return prev;

      const now = new Date();
      let type, expected, actual, description;

      if (preset === "vessel-stale") {
        target.observedMins = 120;
        target.actualVolume = 420;
        type = "Freshness breach & volume drop";
        expected = `Updated within ${target.freshnessMins} minutes; ${target.dailyVolume.toLocaleString()} records/day`;
        actual = "Last update 2 hours ago; 420 records/day";
        description = "Vessel & Voyage Data exceeded the 15-minute freshness baseline and dropped to 420 of 1,000 expected daily records.";
      } else if (preset === "cargo-drop") {
        target.actualVolume = 180;
        target.observedMins = Math.max(target.observedMins, 75);
        type = "Cargo record volume drop";
        expected = `${target.dailyVolume.toLocaleString()} records/day`;
        actual = "180 records/day";
        description = "Cargo feed volume dropped sharply below its expected daily baseline.";
      } else if (preset === "eta-schema") {
        if (!target.columns.some(([name]) => name === "ETA")) target.columns.push(["ETA", "timestamp"]);
        target.missing = ["ETA"];
        type = "Schema contract break";
        expected = "ETA column present in vessel schema";
        actual = "ETA column missing";
        description = "The ETA field is absent from the observed vessel schema and downstream arrival planning may be affected.";
      } else {
        target.delayedCount = 96;
        type = "Delayed-vessel distribution spike";
        expected = "Fewer than 40 delayed-vessel records";
        actual = "96 delayed-vessel records";
        description = "Delayed-vessel records spiked above the expected distribution threshold.";
      }

      target.status = "Critical";
      target.lastUpdated = now.toISOString();

      const incidentId = `INC-${now.getFullYear()}-${String(now.getTime()).slice(-6)}`;
      const newIncident = {
        id: incidentId, type, assetId, detectedAt: now.toISOString(),
        expected, actual, severity: "Critical", status: "Active",
        description, preset, source: "demo-injection"
      };
      const newFinding = {
        id: `FND-${now.getTime()}`,
        title: `Review ${type.toLowerCase()} for ${target.name}`,
        assetId,
        incidentId,
        status: "Pending Review",
        note: ""
      };
      const downstream = getImpactAssets(assets, assetId);
      const trust = getTrustResult(target, prev.purpose);

      const newAudits = [
        makeAuditEntry("Trust assessment changed", `${target.name} trust evaluated for ${prev.purpose}: ${trust.label}.`, assetId, incidentId),
        makeAuditEntry("Downstream impact assessed", `${downstream.length} downstream dataset(s) marked potentially affected based on registered lineage.`, assetId, incidentId),
        makeAuditEntry("Probable root-cause analysis", `Evidence-based analysis ranked ${target.name} as the direct observed source; downstream dependents: ${downstream.map((x) => x.name).join(", ") || "none"}.`, assetId, incidentId),
        makeAuditEntry("Anomaly detected", `${type}: expected ${expected}; actual ${actual}.`, assetId, incidentId)
      ];

      notify(`${incidentId} injected. Incident, impact, trust, and audit views updated.`);
      return {
        ...prev,
        assets,
        incidents: [newIncident, ...prev.incidents],
        findings: [newFinding, ...prev.findings],
        selectedIncidentId: incidentId,
        selectedAssetId: assetId,
        audit: [...newAudits, ...prev.audit],
        screen: "incidents"
      };
    });
  };

  const saveReview = (findingId, decision, note) => {
    setState((prev) => {
      const finding = prev.findings.find((f) => f.id === findingId);
      if (!finding) return prev;
      const status = decision === "Accepted" ? "Accepted" : decision === "Rejected" ? "Rejected" : "Further Investigation";
      const updatedFindings = prev.findings.map((f) => (f.id === findingId ? { ...f, status, note } : f));
      const record = {
        id: `REV-${Date.now()}`,
        findingId: finding.id,
        findingTitle: finding.title,
        reviewer: prev.user.name,
        role: prev.user.role,
        decision,
        note,
        time: new Date().toISOString(),
        assetId: finding.assetId,
        incidentId: finding.incidentId || null
      };
      const entry = makeAuditEntry(
        `Governance decision: ${decision}`,
        `${prev.user.name} (${prev.user.role}) marked "${finding.title}" as ${decision}.${note ? ` Note: ${note}` : ""}`,
        finding.assetId,
        finding.incidentId
      );
      notify(`Human governance decision saved: ${decision}.`);
      return {
        ...prev,
        findings: updatedFindings,
        reviews: [record, ...prev.reviews],
        audit: [entry, ...prev.audit]
      };
    });
  };

  const routeIncident = (incidentId) => {
    setState((prev) => {
      const incident = prev.incidents.find((i) => i.id === incidentId);
      if (!incident || incident.routedTo) return prev;
      const asset = prev.assets.find((a) => a.id === incident.assetId);
      const routedTo = `${asset.owner}, ${asset.department}`;
      return {
        ...prev,
        incidents: prev.incidents.map((i) => (i.id === incidentId ? { ...i, routedTo } : i)),
        audit: [makeAuditEntry("Action routed", `${incidentId} routed to ${routedTo} for investigation.`, asset.id, incidentId), ...prev.audit]
      };
    });
    notify("Incident routed for investigation.");
  };

  const exportData = (format) => {
    const payload = {
      generatedAt: new Date().toISOString(),
      platform: "WCE Hackathon 2027 · Maritime Data Trust",
      currentUser: state.user,
      assets: state.assets,
      incidents: state.incidents,
      findings: state.findings,
      reviews: state.reviews,
      audit: state.audit,
      trustAssessments: state.assets.flatMap((item) =>
        ["Live Berth Planning", "Historical Reporting"].map((purpose) => ({
          assetId: item.id,
          purpose,
          ...getTrustResult(item, purpose)
        }))
      )
    };
    let content, type, filename;
    if (format === "json") {
      content = JSON.stringify(payload, null, 2);
      type = "application/json";
      filename = "maritime-incident-report.json";
    } else {
      const headers = ["timestamp", "event_type", "message", "asset_id", "asset_name", "incident_id"];
      const quote = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
      content = [
        headers.join(","),
        ...state.audit.map((item) =>
          [
            item.time,
            item.type,
            item.message,
            item.assetId || "",
            item.assetId ? getAsset(item.assetId)?.name || "" : "",
            item.incidentId || ""
          ].map(quote).join(",")
        )
      ].join("\r\n");
      type = "text/csv;charset=utf-8";
      filename = "maritime-audit-history.csv";
    }
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    notify(`${format.toUpperCase()} report downloaded.`);
  };

  return (
    <AppContext.Provider
      value={{
        state,
        toast,
        menuOpen,
        setMenuOpen,
        notify,
        getAsset,
        getCurrentIncident,
        setScreen,
        openAsset,
        openIncident,
        login,
        logout,
        switchRole,
        resetDemo,
        setSearch,
        setFilter,
        clearFilters,
        setSelectedIncidentId,
        setActiveFindingId,
        setPurpose,
        toggleReport,
        injectIncident,
        saveReview,
        routeIncident,
        exportData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}