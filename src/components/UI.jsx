import React from "react";
import { FLOW } from "../data/seedData";
import { severityClass } from "../utils/helpers";
import { useApp } from "../context/AppContext";

export function Badge({ value }) {
  return <span className={`status ${severityClass(value)}`}>{value}</span>;
}

export function PageHeader({ title, subtitle, eyebrow, actions }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="subheading">{subtitle}</p>
      </div>
      {actions && <div className="heading-actions">{actions}</div>}
    </div>
  );
}

export function WorkflowBar({ active }) {
  const { setScreen } = useApp();
  return (
    <div className="workflow">
      {FLOW.map(([label, screen], index) => (
        <React.Fragment key={screen}>
          <button
            className={`workflow-step ${screen === active ? "active" : ""}`}
            onClick={() => setScreen(screen)}
          >
            {index + 1}. {label}
          </button>
          {index < FLOW.length - 1 && <span className="workflow-arrow">→</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

export function MetricCard({ label, value, note, icon }) {
  return (
    <article className="card metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon">{icon}</span>
      </div>
      <div>
        <div className="metric-value">{value}</div>
        <div className="metric-note">{note}</div>
      </div>
    </article>
  );
}

export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      {toast}
    </div>
  );
}