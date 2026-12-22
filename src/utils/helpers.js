export function severityClass(value) {
  const text = String(value).toLowerCase();
  if (text.includes("affected")) return "impact";
  if (text.includes("not ready")) return "critical";
  if (text.includes("verification")) return "warning";
  if (text.includes("critical") || text.includes("low trust") || text.includes("rejected")) return "critical";
  if (text.includes("warning") || text.includes("pending") || text.includes("investigation") || text.includes("moderate")) return "warning";
  if (text.includes("healthy") || text.includes("high trust") || text.includes("accept") || text.includes("approved") || text.includes("ready")) return "healthy";
  return "neutral";
}

export function formatTime(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function relativeMins(mins) {
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  const remaining = mins % 60;
  return `${hours}h${remaining ? ` ${remaining}m` : ""} ago`;
}

export function getAssetStatus(item) {
  if (item.missing.length) return "Critical";
  if (item.status === "Critical") return "Critical";
  if (item.observedMins > item.freshnessMins || item.actualVolume < item.dailyVolume * 0.8 || item.status === "Warning") return "Warning";
  return "Healthy";
}

export function latestAlert(item) {
  if (item.missing.length) return `Schema break detected: expected ${item.missing.join(", ")} field is absent.`;
  if (item.observedMins > item.freshnessMins && item.actualVolume < item.dailyVolume * 0.8) {
    return `Freshness exceeded by ${item.observedMins - item.freshnessMins} minutes and volume dropped to ${item.actualVolume} vs. ${item.dailyVolume} expected records.`;
  }
  if (item.observedMins > item.freshnessMins) return `Data is ${item.observedMins} minutes old; expected within ${item.freshnessMins} minutes.`;
  if (item.actualVolume < item.dailyVolume * 0.8) return `Record volume is ${item.actualVolume} vs. ${item.dailyVolume} expected daily records.`;
  if (item.delayedCount > 40) return `Delayed-vessel record count is ${item.delayedCount}; baseline threshold is 40.`;
  return "No active deviation from expected quality baselines.";
}

export function getImpactAssets(assets, incidentAssetId) {
  const byId = new Map(assets.map((item) => [item.id, item]));
  const visited = new Set([incidentAssetId]);
  const result = [];
  const queue = [incidentAssetId];
  while (queue.length) {
    const current = byId.get(queue.shift());
    if (!current) continue;
    for (const id of current.downstream) {
      if (visited.has(id)) continue;
      visited.add(id);
      result.push(byId.get(id));
      queue.push(id);
    }
  }
  return result.filter(Boolean);
}

export function getTrustResult(item, purpose) {
  const liveUse = /live|berth|operations|cargo/i.test(purpose);
  let score = 96;
  const reasons = [];
  if (item.observedMins > item.freshnessMins) {
    score -= liveUse ? 38 : 17;
    reasons.push(`Freshness is ${relativeMins(item.observedMins)} against a ${item.freshnessMins}-minute baseline.`);
  }
  if (item.actualVolume < item.dailyVolume * 0.8) {
    score -= liveUse ? 28 : 13;
    reasons.push(`Volume is ${item.actualVolume} vs. ${item.dailyVolume} records/day expected.`);
  }
  if (item.missing.length) {
    score -= 32;
    reasons.push(`Schema is missing ${item.missing.join(", ")}.`);
  }
  if (item.status === "Critical" && reasons.length === 0) {
    score -= 28;
    reasons.push("A critical quality alert is active.");
  }
  if (item.status === "Warning" && reasons.length === 0) {
    score -= 12;
    reasons.push("A quality warning is active.");
  }
  score = Math.max(12, Math.min(98, score));
  const label = score < 55 ? "Low Trust" : score < 78 ? "Moderate Trust" : "High Trust";
  return {
    score,
    label,
    reasons: reasons.length ? reasons : ["Freshness, completeness, lineage, and governance are within expected bounds."]
  };
}

export function getRootCauses(assets, currentIncident) {
  const findAsset = (id) => assets.find((a) => a.id === id);
  const target = findAsset(currentIncident.assetId);
  const causes = [];
  if (target.missing.length) {
    causes.push({
      item: target,
      score: 97,
      reason: `Missing expected column ${target.missing.join(", ")} directly triggered a schema contract failure.`,
      anomaly: "Schema integrity",
      pipeline: target.pipeline
    });
  }
  if (target.observedMins > target.freshnessMins || target.actualVolume < target.dailyVolume * 0.8 || target.delayedCount > 40) {
    const strongest = target.observedMins > target.freshnessMins && target.actualVolume < target.dailyVolume * 0.8
      ? "Freshness + volume"
      : target.observedMins > target.freshnessMins
        ? "Freshness check"
        : target.actualVolume < target.dailyVolume * 0.8
          ? "Volume check"
          : "Value distribution";
    causes.push({
      item: target,
      score: 94,
      reason: `${target.name} is the directly observed source with a ${strongest.toLowerCase()} anomaly.`,
      anomaly: strongest,
      pipeline: target.pipeline
    });
  }
  const upstreams = target.upstream.map(findAsset).filter(Boolean);
  upstreams.forEach((source, i) => {
    const anomaly = source.missing.length || source.observedMins > source.freshnessMins || source.actualVolume < source.dailyVolume * 0.8 || source.delayedCount > 40;
    if (anomaly) {
      causes.push({
        item: source,
        score: Math.max(55, 82 - i * 7),
        reason: `${source.name} is an upstream dependency with a concurrent quality deviation; its downstream pipeline can propagate the observed issue.`,
        anomaly: latestAlert(source),
        pipeline: source.pipeline
      });
    }
  });
  if (!causes.length) {
    causes.push({
      item: target,
      score: 42,
      reason: "This dataset is the affected record, but no direct upstream anomaly is currently confirmed.",
      anomaly: "Downstream symptom",
      pipeline: target.pipeline
    });
  }
  return causes.sort((a, b) => b.score - a.score);
}

export function matchesSearch(item, query) {
  const terms = `${item.name} ${item.id} ${item.department} ${item.owner} ${item.description} ${item.terms.join(" ")}`.toLowerCase();
  return terms.includes(query.toLowerCase());
}