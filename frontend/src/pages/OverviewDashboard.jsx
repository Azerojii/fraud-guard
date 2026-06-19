import { useEffect, useState } from "react";
import RiskTimeline from "../components/charts/RiskTimeline";
import VolumeChart from "../components/charts/VolumeChart";
import TpFpChart from "../components/charts/TpFpChart";
import ThreatMatrix from "../components/widgets/ThreatMatrix";
import AlertDistribution from "../components/widgets/AlertDistribution";
import AnalystStats from "../components/widgets/AnalystStats";
import ShapDonut from "../components/widgets/ShapDonut";
import AIAssistant from "../components/widgets/AIAssistant";
import { getAnalyticsSummary } from "../api/client";

function KPICard({ label, value, sub, color, icon, animDelay = 0 }) {
  return (
    <div
      className="fade-in"
      style={{
        background: "var(--surface)",
        border: `1px solid var(--border)`,
        borderRadius: 8,
        padding: "10px 14px",
        flex: 1,
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        gap: 12,
        transition: "border-color 0.2s, box-shadow 0.2s",
        animationDelay: `${animDelay}ms`,
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = color + "55";
        e.currentTarget.style.boxShadow = `0 0 0 1px ${color}22, 0 4px 16px ${color}11`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div style={{
        width: 34,
        height: 34,
        borderRadius: 8,
        flexShrink: 0,
        background: color + "14",
        border: `1px solid ${color}30`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 15,
        color,
      }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 9, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 3 }}>
          {label}
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, color, fontFamily: "var(--mono)", lineHeight: 1 }}>
          {value ?? <span className="skeleton" style={{ display: "inline-block", width: 60, height: 14, verticalAlign: "middle" }} />}
        </div>
        {sub && <div style={{ fontSize: 9, color: "var(--text-dim)", marginTop: 3 }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function OverviewDashboard() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    getAnalyticsSummary().then(setSummary).catch(() => {});
  }, []);

  return (
    <div style={s.outer}>
      {/* ── KPI strip ── */}
      <div style={s.kpiStrip}>
        <KPICard
          label="Total Transactions"
          value={summary?.total_transactions?.toLocaleString() ?? "685,767"}
          sub="Full dataset · 685K rows"
          color="#3498DB"
          icon="◈"
          animDelay={0}
        />
        <KPICard
          label="High-Risk Alerts"
          value={summary?.high_risk_count?.toLocaleString() ?? "4,602"}
          sub="Score ≥ 40% threshold"
          color="#E74C3C"
          icon="◉"
          animDelay={40}
        />
        <KPICard
          label="PR-AUC Score"
          value={summary?.model_pr_auc?.toFixed(4) ?? "0.2739"}
          sub="Primary metric · imbalanced"
          color="#F39C12"
          icon="◎"
          animDelay={80}
        />
        <KPICard
          label="ROC-AUC"
          value={summary?.model_roc_auc?.toFixed(4) ?? "0.9764"}
          sub="Ranking quality · RF model"
          color="#9B59B6"
          icon="◇"
          animDelay={120}
        />
        <KPICard
          label="SHAP Explained"
          value={summary?.explained_count?.toLocaleString() ?? "500"}
          sub="Top high-risk cached"
          color="#2ECC71"
          icon="≡"
          animDelay={160}
        />
      </div>

      {/* ── Body ── */}
      <div style={s.layout}>
        {/* Main content area */}
        <div style={s.main}>
          <div style={s.row1}>
            <RiskTimeline />
          </div>
          <div style={s.row2}>
            <div style={s.half}><ThreatMatrix /></div>
            <div style={s.half}><AlertDistribution /></div>
          </div>
          <div style={s.row3}>
            <div style={s.half}><VolumeChart /></div>
            <div style={s.half}><TpFpChart /></div>
          </div>
        </div>

        {/* Right sidebar */}
        <div style={s.sidebar}>
          <div style={s.sideRow1}><AnalystStats /></div>
          <div style={s.sideRow2}><ShapDonut /></div>
          <div style={s.sideRow3}><AIAssistant /></div>
        </div>
      </div>
    </div>
  );
}

const s = {
  outer: { display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", padding: 10, gap: 10 },
  kpiStrip: { display: "flex", gap: 8, flexShrink: 0 },
  layout: { display: "flex", flex: 1, overflow: "hidden", gap: 10 },
  main: { flex: 1, display: "flex", flexDirection: "column", gap: 10, overflow: "hidden", minWidth: 0 },
  row1: { flex: "0 0 auto", minHeight: 230 },
  row2: { flex: 1, display: "flex", gap: 10, minHeight: 160 },
  row3: { flex: 1, display: "flex", gap: 10, minHeight: 150 },
  half: { flex: 1, minWidth: 0 },
  sidebar: { width: 300, flexShrink: 0, display: "flex", flexDirection: "column", gap: 10, overflow: "hidden" },
  sideRow1: { flexShrink: 0 },
  sideRow2: { flexShrink: 0 },
  sideRow3: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" },
};
