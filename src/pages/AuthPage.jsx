import React, { useState } from "react";
import { FLOW, ROLES } from "../data/seedData";
import { useApp } from "../context/AppContext";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1600&q=85";

const AUTH_STYLES = `
  .au-root {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1.22fr 0.78fr;
    background: #02151f;
    color: #f0f9ff;
    position: relative;
    overflow: hidden;
    font-family: Inter, Manrope, system-ui, sans-serif;
  }

  @keyframes auKenBurns {
    0% { transform: scale(1) translate(0, 0); }
    50% { transform: scale(1.09) translate(-1.5%, -1%); }
    100% { transform: scale(1) translate(0, 0); }
  }

  @keyframes auFadeUp {
    from { opacity: 0; transform: translateY(18px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes auFloat {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-9px); }
  }

  @keyframes auRadar {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  @keyframes auPulse {
    0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.65); }
    70% { box-shadow: 0 0 0 11px rgba(245, 158, 11, 0); }
    100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
  }

  @keyframes auSheen {
    0% { transform: translateX(-140%) skewX(-20deg); }
    100% { transform: translateX(260%) skewX(-20deg); }
  }

  @keyframes auGlowBorder {
    0%, 100% { border-color: rgba(0, 180, 216, 0.45); box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 0 28px rgba(0, 180, 216, 0.18); }
    50% { border-color: rgba(245, 158, 11, 0.55); box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 0 34px rgba(245, 158, 11, 0.22); }
  }

  /* LEFT HERO LANDING SECTION */
  .au-hero {
    position: relative;
    padding: 44px 52px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    border-right: 1px solid rgba(144, 224, 239, 0.16);
  }

  .au-bg-img {
    position: absolute;
    inset: -4%;
    background-image: url(${HERO_IMAGE});
    background-size: cover;
    background-position: center;
    animation: auKenBurns 24s ease-in-out infinite;
    filter: saturate(1.15) contrast(1.05);
  }

  .au-bg-overlay {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(135deg, rgba(2, 21, 31, 0.92) 0%, rgba(6, 44, 59, 0.78) 48%, rgba(0, 95, 115, 0.62) 100%),
      radial-gradient(circle at 80% 20%, rgba(245, 158, 11, 0.22), transparent 42%);
  }

  .au-radar-wrap {
    position: absolute;
    right: -120px;
    bottom: -120px;
    width: 420px;
    height: 420px;
    border-radius: 50%;
    border: 1px solid rgba(0, 180, 216, 0.22);
    pointer-events: none;
  }

  .au-radar-sweep {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(from 0deg, rgba(0, 180, 216, 0.26), transparent 65deg);
    animation: auRadar 7s linear infinite;
  }

  .au-hero-content {
    position: relative;
    z-index: 2;
    animation: auFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  .au-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: 999px;
    background: rgba(2, 21, 31, 0.65);
    border: 1px solid rgba(0, 180, 216, 0.5);
    color: #90e0ef;
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 0.9px;
    backdrop-filter: blur(8px);
  }

  .au-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #f59e0b;
    animation: auPulse 2s infinite;
  }

  .au-brand-row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 26px;
  }

  .au-brand-icon {
    width: 52px;
    height: 52px;
    border-radius: 15px;
    display: grid;
    place-items: center;
    font-size: 26px;
    background: linear-gradient(135deg, #00b4d8, #005f73);
    border: 1px solid rgba(255, 255, 255, 0.35);
    box-shadow: 0 0 24px rgba(0, 180, 216, 0.45);
    animation: auFloat 5s ease-in-out infinite;
  }

  .au-brand-name {
    font: 800 18px Manrope, sans-serif;
    letter-spacing: 0.4px;
    color: #ffffff;
  }

  .au-brand-sub {
    font-size: 11px;
    color: #90e0ef;
    letter-spacing: 0.4px;
  }

  .au-title {
    font: 800 clamp(34px, 4.1vw, 52px)/1.08 Manrope, sans-serif;
    margin: 22px 0 14px;
    letter-spacing: -1.4px;
    color: #ffffff;
    text-shadow: 0 6px 26px rgba(0, 0, 0, 0.45);
  }

  .au-title-highlight {
    background: linear-gradient(90deg, #90e0ef 0%, #f59e0b 55%, #fde68a 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .au-lead {
    font-size: 14.5px;
    line-height: 1.65;
    color: #d8eff7;
    max-width: 560px;
    margin: 0;
  }

  .au-stat-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin-top: 28px;
    max-width: 560px;
  }

  .au-stat-card {
    background: rgba(2, 21, 31, 0.58);
    border: 1px solid rgba(144, 224, 239, 0.28);
    backdrop-filter: blur(10px);
    border-radius: 13px;
    padding: 12px 14px;
    transition: transform 0.22s ease, border-color 0.22s ease;
  }

  .au-stat-card:hover {
    transform: translateY(-4px);
    border-color: #f59e0b;
  }

  .au-stat-val {
    font: 800 22px Manrope, sans-serif;
    color: #fde68a;
  }

  .au-stat-lbl {
    font-size: 10.5px;
    color: #bae6fd;
    margin-top: 2px;
  }

  .au-flow-wrap {
    position: relative;
    z-index: 2;
    margin-top: 28px;
    animation: auFadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  .au-flow-label {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.8px;
    color: #90e0ef;
    text-transform: uppercase;
    margin-bottom: 10px;
  }

  .au-flow-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .au-flow-step {
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    color: #f0f9ff;
    background: rgba(0, 180, 216, 0.16);
    border: 1px solid rgba(144, 224, 239, 0.35);
    backdrop-filter: blur(6px);
    transition: transform 0.2s ease, background 0.2s ease;
  }

  .au-flow-step:hover {
    transform: translateY(-2px);
    background: rgba(245, 158, 11, 0.28);
    border-color: #f59e0b;
  }

  /* RIGHT AUTH PANEL */
  .au-panel {
    position: relative;
    display: grid;
    place-items: center;
    padding: 36px 28px;
    background:
      radial-gradient(circle at 80% 10%, rgba(0, 180, 216, 0.18), transparent 45%),
      radial-gradient(circle at 20% 90%, rgba(245, 158, 11, 0.14), transparent 42%),
      #041c29;
  }

  .au-card {
    width: min(430px, 100%);
    position: relative;
    overflow: hidden;
    border-radius: 20px;
    padding: 28px 26px;
    background: rgba(6, 36, 51, 0.84);
    backdrop-filter: blur(18px);
    border: 1px solid rgba(0, 180, 216, 0.45);
    animation: auFadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) both, auGlowBorder 6s ease-in-out infinite;
  }

  .au-card::before {
    content: "";
    position: absolute;
    top: -40%;
    left: 0;
    width: 42%;
    height: 180%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent);
    animation: auSheen 6.5s ease-in-out infinite;
    pointer-events: none;
  }

  .au-eyebrow {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.9px;
    color: #f59e0b;
    text-transform: uppercase;
  }

  .au-card h2 {
    font: 800 24px Manrope, sans-serif;
    margin: 6px 0 4px;
    color: #ffffff;
  }

  .au-card-sub {
    font-size: 12px;
    color: #bae6fd;
    margin: 0 0 18px;
  }

  .au-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    padding: 5px;
    border-radius: 12px;
    background: rgba(2, 21, 31, 0.72);
    border: 1px solid rgba(144, 224, 239, 0.22);
    margin-bottom: 18px;
  }

  .au-tab {
    border: 0;
    border-radius: 8px;
    padding: 9px 12px;
    font-size: 12px;
    font-weight: 800;
    color: #90e0ef;
    background: transparent;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .au-tab.active {
    background: linear-gradient(135deg, #00b4d8, #0077b6);
    color: #ffffff;
    box-shadow: 0 6px 16px rgba(0, 180, 216, 0.35);
  }

  .au-form {
    display: grid;
    gap: 13px;
    position: relative;
    z-index: 1;
  }

  .au-field {
    display: grid;
    gap: 5px;
    font-size: 11px;
    font-weight: 700;
    color: #bae6fd;
  }

  .au-input, .au-select {
    width: 100%;
    padding: 11px 13px;
    border-radius: 10px;
    border: 1px solid rgba(144, 224, 239, 0.3);
    background: rgba(2, 21, 31, 0.78);
    color: #f0f9ff;
    font-size: 13px;
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .au-input::placeholder {
    color: rgba(186, 230, 253, 0.45);
  }

  .au-input:focus, .au-select:focus {
    border-color: #f59e0b;
    box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.24);
  }

  .au-select option {
    background: #041c29;
    color: #f0f9ff;
  }

  .au-submit {
    margin-top: 6px;
    width: 100%;
    padding: 12px 16px;
    border: 0;
    border-radius: 11px;
    font-size: 13px;
    font-weight: 800;
    color: #02151f;
    background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 55%, #fde68a 100%);
    cursor: pointer;
    box-shadow: 0 10px 24px rgba(245, 158, 11, 0.38);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .au-submit:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 30px rgba(245, 158, 11, 0.52);
  }

  .au-demo-box {
    margin-top: 16px;
    padding: 12px 14px;
    border-radius: 12px;
    background: rgba(0, 180, 216, 0.12);
    border: 1px solid rgba(0, 180, 216, 0.35);
    font-size: 11px;
    color: #d8eff7;
    line-height: 1.5;
  }

  @media (max-width: 980px) {
    .au-root {
      grid-template-columns: 1fr;
    }
    .au-hero {
      padding: 32px 24px;
      border-right: 0;
      border-bottom: 1px solid rgba(144, 224, 239, 0.2);
    }
    .au-stat-strip {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 540px) {
    .au-stat-strip {
      grid-template-columns: 1fr;
    }
  }
`;

export default function AuthPage() {
  const { login } = useApp();
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("amara@fleet.example");
  const [password, setPassword] = useState("demo1234");
  const [role, setRole] = useState("Vessel Operations Manager");

  const signingUp = authMode === "signup";

  const handleMode = (mode) => {
    setAuthMode(mode);
    if (mode === "signup") {
      setEmail("");
      setPassword("");
    } else {
      setEmail("amara@fleet.example");
      setPassword("demo1234");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const localPart = trimmedEmail.split("@")[0] || "captain";
    const defaultName = localPart
      .replaceAll(".", " ")
      .replaceAll("_", " ")
      .replaceAll("-", " ")
      .split(" ")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
    login(signingUp ? name.trim() || defaultName : defaultName, trimmedEmail, role);
  };

  return (
    <div className="au-root">
      <style>{AUTH_STYLES}</style>

      {/* LEFT LANDING HERO */}
      <section className="au-hero">
        <div className="au-bg-img" aria-hidden="true" />
        <div className="au-bg-overlay" aria-hidden="true" />
        <div className="au-radar-wrap" aria-hidden="true">
          <div className="au-radar-sweep" />
        </div>

        <div className="au-hero-content">
          <span className="au-pill">
            <span className="au-dot" />
            WCE HACKATHON 2027 · MARITIME ENTERPRISE
          </span>

          <div className="au-brand-row">
            <div className="au-brand-icon">⚓</div>
            <div>
              <div className="au-brand-name">Maritime Data Trust</div>
              <div className="au-brand-sub">Operational Governance & Lineage Suite</div>
            </div>
          </div>

          <h1 className="au-title">
            Trust the data.
            <br />
            <span className="au-title-highlight">Navigate with confidence.</span>
          </h1>

          <p className="au-lead">
            One connected command view of maritime data quality, downstream operational impact,
            purpose-aware trust scoring, and human-led governance — from vessel signal to trusted action.
          </p>

          <div className="au-stat-strip">
            <div className="au-stat-card">
              <div className="au-stat-val">5</div>
              <div className="au-stat-lbl">Connected departments</div>
            </div>
            <div className="au-stat-card">
              <div className="au-stat-val">Live</div>
              <div className="au-stat-lbl">Lineage & anomaly tracing</div>
            </div>
            <div className="au-stat-card">
              <div className="au-stat-val">100%</div>
              <div className="au-stat-lbl">Human-in-the-loop review</div>
            </div>
          </div>
        </div>

        <div className="au-flow-wrap">
          <div className="au-flow-label">End-to-End Governance Workflow</div>
          <div className="au-flow-row">
            {FLOW.slice(0, 5).map(([label], i) => (
              <span key={label} className="au-flow-step">
                {i + 1}. {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* RIGHT AUTHENTICATION CARD */}
      <section className="au-panel">
        <div className="au-card">
          <div className="au-eyebrow">Maritime Data Trust Platform</div>
          <h2>{signingUp ? "Create workspace access" : "Welcome aboard"}</h2>
          <p className="au-card-sub">
            Sign in to explore connected maritime operations and role-aware reviews.
          </p>

          <div className="au-tabs">
            <button
              type="button"
              className={`au-tab ${!signingUp ? "active" : ""}`} onClick={() => handleMode("login")} > Log in </button> <button type="button" className={`au-tab ${signingUp ? "active" : ""}`}
              onClick={() => handleMode("signup")}
            >
              Sign up
            </button>
          </div>

          <form className="au-form" onSubmit={handleSubmit}>
            {signingUp && (
              <label className="au-field">
                Full name
                <input
                  className="au-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  required
                />
              </label>
            )}

            <label className="au-field">
              Email address
              <input
                className="au-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@maritime.example"
                required
              />
            </label>

            <label className="au-field">
              Password
              <input
                className="au-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                minLength={4}
              />
            </label>

            <label className="au-field">
              Role / Department
              <select
                className="au-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>

            <button className="au-submit" type="submit">
              {signingUp ? "Create account & launch →" : "Log in to platform →"}
            </button>
          </form>

          <div className="au-demo-box">
            <strong style={{ color: "#fde68a" }}>Hackathon demo access</strong>
            <br />
            Use the prefilled credentials or choose any role to explore role-aware governance flows.
            All demo data stays local in this browser.
          </div>
        </div>
      </section>
    </div>
  );
}