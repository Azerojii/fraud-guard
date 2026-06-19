import { useEffect, useState } from "react";
import { getHealth } from "../api/client";

export default function MetricsHeader() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getHealth()
      .then(setData)
      .catch(() => setData(null));
  }, []);

  if (!data) {
    return (
      <header style={styles.header}>
        <div style={styles.brand}>
          <span style={styles.logo}>⚡</span>
          <span style={styles.title}>Fraud Guard</span>
          <span style={styles.subtitle}>Explainable AI · Analyst Dashboard</span>
        </div>
        <div style={styles.metric}><span style={styles.metricLabel}>Connecting…</span></div>
      </header>
    );
  }

  return (
    <header style={styles.header}>
      <div style={styles.brand}>
        <span style={styles.logo}>⚡</span>
        <span style={styles.title}>Fraud Guard</span>
        <span style={styles.subtitle}>Explainable AI · Analyst Dashboard</span>
      </div>
      <div style={styles.metrics}>
        <Metric label="Total Transactions" value={data.total_transactions?.toLocaleString() ?? "—"} />
        <Metric label="High-Risk Alerts" value={data.high_risk_count?.toLocaleString() ?? "—"} accent />
        <Metric label="Dataset" value={data.dataset_loaded ? "Loaded" : "Missing"} ok={data.dataset_loaded} />
        <Metric label="Explanations" value={data.explanations_loaded ? "Cached" : "None"} ok={data.explanations_loaded} />
      </div>
    </header>
  );
}

function Metric({ label, value, accent, ok }) {
  const color = accent ? "#d24545" : ok === false ? "#e8920a" : "#e8edf5";
  return (
    <div style={styles.metric}>
      <div style={{ ...styles.metricValue, color }}>{value}</div>
      <div style={styles.metricLabel}>{label}</div>
    </div>
  );
}

const styles = {
  header: {
    background: "#0b1f3a",
    borderBottom: "1px solid #1e3d6e",
    padding: "12px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 24,
    flexShrink: 0,
  },
  brand: { display: "flex", alignItems: "center", gap: 10 },
  logo: { fontSize: 22 },
  title: { fontWeight: 700, fontSize: 18, color: "#e8edf5", letterSpacing: "-0.02em" },
  subtitle: { fontSize: 11, color: "#7a93b8", marginLeft: 4 },
  metrics: { display: "flex", gap: 32 },
  metric: { textAlign: "right" },
  metricValue: { fontSize: 20, fontWeight: 700, lineHeight: 1.2 },
  metricLabel: { fontSize: 11, color: "#7a93b8", marginTop: 1, textTransform: "uppercase", letterSpacing: "0.05em" },
};
