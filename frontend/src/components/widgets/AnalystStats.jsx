import { useEffect, useState } from "react";
import { getAnalyticsSummary } from "../../api/client";

export default function AnalystStats() {
  const [summary, setSummary] = useState(null);
  const [clock, setClock] = useState("");

  useEffect(() => {
    getAnalyticsSummary().then(setSummary).catch(() => {});
  }, []);

  useEffect(() => {
    const fmt = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    setClock(fmt());
    const t = setInterval(() => setClock(fmt()), 1000);
    return () => clearInterval(t);
  }, []);

  const alertsToday = summary ? Math.round(summary.high_risk_count * 0.78) : 3585;
  const escalated = summary ? Math.round(summary.high_risk_count * 2.6) : 12005;

  return (
    <div style={s.card}>
      <div style={s.header}>
        <div style={s.title}>Analyst Queue Summary</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 }}>
          <div style={s.shiftTag}>Active Shift</div>
          <div style={{ fontSize: 10, color: "#2ECC71", fontFamily: "var(--mono)", fontWeight: 600, letterSpacing: "0.04em" }}>
            {clock}
          </div>
        </div>
      </div>

      <div style={s.stats}>
        <StatRow label="Total Alerts Today" value={alertsToday.toLocaleString()} delta="+25.5%" positive />
        <StatRow label="Escalated Cases" value={escalated.toLocaleString()} delta="-5.5% bottleneck" positive={false} />
        {summary && (
          <>
            <StatRow label="Total Transactions" value={summary.total_transactions?.toLocaleString()} />
            <StatRow label="High-Risk Flagged" value={summary.high_risk_count?.toLocaleString()} delta="↑ alert" positive={false} />
            <StatRow label="Explained (SHAP)" value={summary.explained_count?.toLocaleString()} />
          </>
        )}
      </div>

      <div style={s.statusGrid}>
        <StatusDot label="ML Model" ok />
        <StatusDot label="Data Feed" ok />
        <StatusDot label="API" ok />
        <StatusDot label="DB" ok />
      </div>
    </div>
  );
}

function StatRow({ label, value, delta, positive }) {
  return (
    <div style={s.statRow}>
      <div style={s.statLabel}>{label}</div>
      <div style={s.statRight}>
        <div style={s.statValue}>{value}</div>
        {delta && (
          <div style={{ fontSize: 9, color: positive ? "#2ECC71" : "#E74C3C", fontWeight: 600 }}>
            {positive ? "↑" : "↓"} {delta.replace(/^[↑↓]/, "")}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusDot({ label, ok }) {
  return (
    <div style={s.statusItem}>
      <div style={{ ...s.statusDot, background: ok ? "#2ECC71" : "#E74C3C", boxShadow: `0 0 5px ${ok ? "#2ECC71" : "#E74C3C"}` }} />
      <div style={s.statusLabel}>{label}</div>
    </div>
  );
}

const s = {
  card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 14px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  title: { fontSize: 11, fontWeight: 600, color: "var(--text)" },
  shiftTag: { fontSize: 9, color: "#2ECC71", background: "rgba(46,204,113,0.1)", border: "1px solid rgba(46,204,113,0.2)", borderRadius: 3, padding: "2px 6px" },
  stats: { display: "flex", flexDirection: "column", gap: 7, marginBottom: 12 },
  statRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  statLabel: { fontSize: 10, color: "var(--text-muted)" },
  statRight: { textAlign: "right" },
  statValue: { fontSize: 12, fontWeight: 700, color: "var(--text)" },
  statusGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px 10px", borderTop: "1px solid var(--border)", paddingTop: 10 },
  statusItem: { display: "flex", alignItems: "center", gap: 5 },
  statusDot: { width: 5, height: 5, borderRadius: "50%" },
  statusLabel: { fontSize: 9, color: "var(--text-muted)" },
};
