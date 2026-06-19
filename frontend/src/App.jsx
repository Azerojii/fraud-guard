import { useState } from "react";
import "./styles/theme.css";
import NavBar from "./components/NavBar";
import OverviewDashboard from "./pages/OverviewDashboard";
import AlertQueuePage from "./pages/AlertQueuePage";
import ShapAnalyticsPage from "./pages/ShapAnalyticsPage";
import ModelHealthPage from "./pages/ModelHealthPage";

function SystemLogsPage() {
  const logs = [
    { ts: "2026-06-19 15:42:01", level: "INFO",  msg: "ML pipeline loaded — 685,767 predictions cached" },
    { ts: "2026-06-19 15:42:02", level: "INFO",  msg: "Explanations loaded — 500 high-risk alerts (fallback mode)" },
    { ts: "2026-06-19 15:42:02", level: "INFO",  msg: "SQLite database initialised at data/processed/reviews.db" },
    { ts: "2026-06-19 15:42:02", level: "INFO",  msg: "FastAPI application startup complete" },
    { ts: "2026-06-19 15:42:03", level: "INFO",  msg: "CORS allowed origins: localhost:5173, localhost:5174" },
    { ts: "2026-06-19 15:43:11", level: "INFO",  msg: "GET /health 200 OK" },
    { ts: "2026-06-19 15:43:12", level: "INFO",  msg: "GET /alerts?limit=200&priority=high 200 OK — 4602 results" },
    { ts: "2026-06-19 15:43:14", level: "WARN",  msg: "SHAP TreeExplainer unavailable on Python 3.13 — using feature-importance fallback" },
    { ts: "2026-06-19 15:44:01", level: "INFO",  msg: "PATCH /reviews/20914525 200 OK — status=escalated" },
    { ts: "2026-06-19 15:45:00", level: "INFO",  msg: "GET /analytics/shap-summary 200 OK" },
    { ts: "2026-06-19 15:45:21", level: "INFO",  msg: "GET /analytics/score-distribution 200 OK" },
    { ts: "2026-06-19 15:46:08", level: "INFO",  msg: "GET /explanations/20914525 200 OK — cached" },
  ];
  const levelColor = { INFO: "#2ECC71", WARN: "#F39C12", ERROR: "#E74C3C" };
  const levelBg = { INFO: "rgba(46,204,113,0.08)", WARN: "rgba(243,156,18,0.08)", ERROR: "rgba(231,76,60,0.08)" };

  return (
    <div style={{ flex: 1, overflow: "auto", padding: 20, background: "var(--bg)" }}>
      {/* Terminal chrome */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 8, padding: "10px 14px",
          borderBottom: "1px solid var(--border)", background: "var(--surface-2)",
        }}>
          <div style={{ display: "flex", gap: 5 }}>
            {["#E74C3C", "#F39C12", "#2ECC71"].map((c) => (
              <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c, opacity: 0.8 }} />
            ))}
          </div>
          <div style={{ flex: 1, textAlign: "center", fontSize: 10, color: "var(--text-dim)", fontFamily: "var(--mono)" }}>
            fraudguard@server — system.log
          </div>
          <div style={{
            fontSize: 9, color: "#2ECC71", background: "rgba(46,204,113,0.1)",
            border: "1px solid rgba(46,204,113,0.2)", borderRadius: 3, padding: "1px 6px",
          }}>
            LIVE
          </div>
        </div>

        <div style={{ padding: "12px 16px", fontFamily: "var(--mono)" }}>
          {logs.map((l, i) => (
            <div key={i} style={{
              fontSize: 11, marginBottom: 2, display: "flex", gap: 0,
              borderRadius: 3, overflow: "hidden",
            }}>
              <span style={{
                color: "var(--text-dim)", flexShrink: 0, padding: "3px 10px",
                borderRight: "1px solid var(--border)", background: "var(--surface-3)", minWidth: 160,
              }}>
                {l.ts}
              </span>
              <span style={{
                fontWeight: 700, width: 52, flexShrink: 0, padding: "3px 8px",
                color: levelColor[l.level] ?? "var(--text)",
                background: levelBg[l.level] ?? "transparent",
                textAlign: "center",
              }}>
                {l.level}
              </span>
              <span style={{ color: l.level === "WARN" ? "#F39C12CC" : "var(--text-muted)", padding: "3px 10px", flex: 1 }}>
                {l.msg}
              </span>
            </div>
          ))}

          {/* Blinking cursor */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 11 }}>
            <span style={{ color: "#2ECC71" }}>fraudguard@server</span>
            <span style={{ color: "var(--text-dim)" }}>~</span>
            <span style={{ color: "var(--text)" }}>$</span>
            <span style={{
              display: "inline-block", width: 7, height: 14, background: "var(--text-secondary)",
              animation: "blink 1s step-end infinite", marginLeft: 2,
              verticalAlign: "middle",
            }} />
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ display: "flex", gap: 16, marginTop: 14, flexWrap: "wrap" }}>
        {[
          { label: "Total Events", value: logs.length, color: "#3498DB" },
          { label: "Warnings", value: logs.filter((l) => l.level === "WARN").length, color: "#F39C12" },
          { label: "Errors", value: logs.filter((l) => l.level === "ERROR").length, color: "#E74C3C" },
          { label: "Uptime", value: "4m 11s", color: "#2ECC71" },
        ].map((st) => (
          <div key={st.label} style={{
            background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 6,
            padding: "8px 14px", display: "flex", gap: 10, alignItems: "center",
          }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: st.color, fontFamily: "var(--mono)" }}>{st.value}</div>
            <div style={{ fontSize: 10, color: "var(--text-dim)" }}>{st.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("Overview");
  const [isDark, setIsDark] = useState(() => localStorage.getItem("fg-theme") !== "light");

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("fg-theme", next ? "dark" : "light");
      return next;
    });
  };

  const pages = {
    "Overview":       <OverviewDashboard />,
    "Alert Queue":    <AlertQueuePage />,
    "SHAP Analytics": <ShapAnalyticsPage />,
    "Model Health":   <ModelHealthPage />,
    "System Logs":    <SystemLogsPage />,
  };

  return (
    <div
      data-theme={isDark ? "dark" : "light"}
      style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", background: "var(--bg)" }}
    >
      <NavBar activeTab={tab} onTabChange={setTab} isDark={isDark} onToggleTheme={toggleTheme} />
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {pages[tab]}
      </div>
    </div>
  );
}
