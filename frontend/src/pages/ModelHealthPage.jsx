import { useEffect, useState } from "react";
import { getAnalyticsSummary, getScoreDistribution } from "../api/client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

function ConfusionMatrix({ summary }) {
  // Approximate from metrics (test set ~20% of 685,767 = 137,153 txn)
  const testTotal = Math.round((summary.total_transactions ?? 685767) * 0.2);
  const fraudRate = (summary.fraud_rate_pct ?? 0.15) / 100;
  const testFraud = Math.round(testTotal * fraudRate);
  const recall = summary.model_recall ?? 0.6976;
  const f1 = summary.model_f1 ?? 0.247;

  const tp = Math.round(testFraud * recall);
  const fn = testFraud - tp;
  // precision from F1 and recall
  const precision = f1 > 0 && recall > 0 ? (f1 * recall) / (2 * recall - f1) : 0.15;
  const fp = precision > 0 ? Math.round(tp / precision - tp) : 810;
  const tn = testTotal - tp - fn - fp;

  const cells = [
    { label: "True Positive", abbr: "TP", value: tp, desc: "Fraud correctly caught", color: "#2ECC71", bg: "rgba(46,204,113,0.08)" },
    { label: "False Positive", abbr: "FP", value: fp, desc: "Falsely flagged clean", color: "#F39C12", bg: "rgba(243,156,18,0.06)" },
    { label: "False Negative", abbr: "FN", value: fn, desc: "Fraud missed — critical", color: "#E74C3C", bg: "rgba(231,76,60,0.1)" },
    { label: "True Negative", abbr: "TN", value: tn.toLocaleString(), desc: "Clean correctly cleared", color: "#3498DB", bg: "rgba(52,152,219,0.06)" },
  ];

  return (
    <div style={cm.card}>
      <div style={cm.header}>
        <div>
          <div style={cm.title}>Confusion Matrix</div>
          <div style={cm.sub}>Approximate · test set ≈ {testTotal.toLocaleString()} transactions · threshold 0.40</div>
        </div>
        <div style={cm.axisLabel}>
          <span style={{ color: "var(--text-dim)" }}>Predicted →</span>
        </div>
      </div>

      <div style={cm.layout}>
        {/* Y-axis label */}
        <div style={cm.yLabel}>
          <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", color: "var(--text-dim)", fontSize: 9, letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Actual ↑
          </span>
        </div>

        <div style={{ flex: 1 }}>
          {/* Column headers */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 4, paddingLeft: 0 }}>
            {["Fraud (Pos)", "Clean (Neg)"].map((h) => (
              <div key={h} style={{ textAlign: "center", fontSize: 9, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {h}
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {cells.map((c) => (
              <div key={c.abbr} style={{ background: c.bg, border: `1px solid ${c.color}30`, borderRadius: 8, padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <span style={{ fontSize: 9, fontWeight: 700, color: c.color, letterSpacing: "0.04em" }}>{c.abbr}</span>
                  <span style={{ fontSize: 9, color: "var(--text-dim)" }}>{c.label}</span>
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: c.color, fontFamily: "var(--mono)", lineHeight: 1, marginBottom: 4 }}>
                  {c.value}
                </div>
                <div style={{ fontSize: 9, color: "var(--text-dim)" }}>{c.desc}</div>
              </div>
            ))}
          </div>

          {/* Row labels (overlay) */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
            <div style={{ fontSize: 9, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center" }}>
              Fraud (Pos)
            </div>
            <div style={{ fontSize: 9, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center" }}>
              Clean (Neg)
            </div>
          </div>
        </div>
      </div>

      <div style={{ fontSize: 10, color: "var(--text-dim)", marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--border)", lineHeight: 1.6 }}>
        * Approximate figures computed from Recall ({(recall * 100).toFixed(1)}%) and F1 ({f1.toFixed(3)}). Actual values in <code style={{ fontFamily: "var(--mono)", fontSize: 9, color: "var(--text-muted)" }}>ml/reports/metrics.json</code>.
      </div>
    </div>
  );
}

const cm = {
  card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "16px", marginBottom: 16 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  title: { fontSize: 12, fontWeight: 600, color: "var(--text)", marginBottom: 2 },
  sub: { fontSize: 9, color: "var(--text-dim)" },
  axisLabel: { fontSize: 9, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em" },
  layout: { display: "flex", gap: 10, alignItems: "center" },
  yLabel: { display: "flex", alignItems: "center", justifyContent: "center", paddingRight: 4 },
};

export default function ModelHealthPage() {
  const [summary, setSummary] = useState(null);
  const [dist, setDist] = useState([]);

  useEffect(() => {
    getAnalyticsSummary().then(setSummary).catch(() => {});
    getScoreDistribution().then((d) => setDist(d.buckets ?? [])).catch(() => {});
  }, []);

  const metrics = summary
    ? [
        { label: "ROC-AUC", value: summary.model_roc_auc?.toFixed(4), good: summary.model_roc_auc > 0.9, bar: summary.model_roc_auc },
        { label: "PR-AUC", value: summary.model_pr_auc?.toFixed(4), good: summary.model_pr_auc > 0.2, bar: summary.model_pr_auc },
        { label: "Recall", value: `${(summary.model_recall * 100).toFixed(1)}%`, good: summary.model_recall > 0.6, bar: summary.model_recall },
        { label: "Precision", value: `${(summary.model_precision * 100).toFixed(1)}%`, good: summary.model_precision > 0.1, bar: summary.model_precision },
        { label: "F1 Score", value: summary.model_f1?.toFixed(4), good: summary.model_f1 > 0.2, bar: summary.model_f1 },
        { label: "Fraud Rate", value: `${summary.fraud_rate_pct?.toFixed(4)}%`, good: true, bar: (summary.fraud_rate_pct ?? 0) / 10 },
      ]
    : [];

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <div style={s.title}>Model Health Dashboard</div>
          <div style={s.tag}>Random Forest Baseline · 300 estimators · class_weight=balanced · seed 42</div>
        </div>
        <div style={{
          fontSize: 9, color: "#2ECC71", background: "rgba(46,204,113,0.08)",
          border: "1px solid rgba(46,204,113,0.2)", borderRadius: 4, padding: "4px 10px",
          fontFamily: "var(--mono)", fontWeight: 600,
        }}>
          ● DEPLOYED
        </div>
      </div>

      <div style={s.grid}>
        {metrics.map((m) => (
          <div key={m.label} style={s.metricCard}>
            <div style={s.metricLabel}>{m.label}</div>
            <div style={{ ...s.metricValue, color: m.good ? "#2ECC71" : "#F39C12" }}>{m.value ?? "…"}</div>
            <div style={s.metricBar}>
              <div style={{
                height: "100%", borderRadius: 2,
                background: m.good ? "#2ECC71" : "#F39C12",
                width: `${Math.min((m.bar ?? 0) * 100, 100)}%`,
                transition: "width 0.8s ease",
                opacity: 0.6,
              }} />
            </div>
            <div style={{ ...s.metricStatus, color: m.good ? "#2ECC71" : "#F39C12" }}>
              {m.good ? "✓ Healthy" : "⚠ Review"}
            </div>
          </div>
        ))}
      </div>

      {summary && <ConfusionMatrix summary={summary} />}

      {dist.length > 0 && (
        <div style={s.chartCard}>
          <div style={s.chartTitle}>Fraud Score Distribution (685,767 transactions)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dist} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 9, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 11 }}
                labelStyle={{ color: "var(--text-muted)" }}
              />
              <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                {dist.map((d, i) => {
                  const pct = parseInt(d.range);
                  const color = pct >= 40 ? "#E74C3C" : pct >= 20 ? "#F39C12" : "#1E3A5F";
                  return <Cell key={i} fill={color} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={s.legend}>
            <span style={{ color: "#1E3A5F" }}>■ Low risk (&lt;20%)</span>
            <span style={{ color: "#F39C12", marginLeft: 12 }}>■ Medium risk (20–39%)</span>
            <span style={{ color: "#E74C3C", marginLeft: 12 }}>■ High risk (≥40%)</span>
          </div>
        </div>
      )}

      <div style={s.note}>
        ⚠ Accuracy is not reported — dataset is highly imbalanced (0.15% fraud rate). Primary metrics: PR-AUC and Recall.
      </div>
    </div>
  );
}

const s = {
  page: { flex: 1, overflow: "auto", padding: 20 },
  header: { marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  title: { fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 4 },
  tag: { fontSize: 11, color: "var(--text-muted)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10, marginBottom: 20 },
  metricCard: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "14px 16px" },
  metricLabel: { fontSize: 9, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 },
  metricValue: { fontSize: 22, fontWeight: 700, fontFamily: "var(--mono)", marginBottom: 8 },
  metricBar: { height: 3, background: "var(--surface-2)", borderRadius: 2, overflow: "hidden", marginBottom: 8 },
  metricStatus: { fontSize: 9, fontWeight: 600 },
  chartCard: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "16px", marginBottom: 16 },
  chartTitle: { fontSize: 12, fontWeight: 600, color: "var(--text)", marginBottom: 12 },
  legend: { fontSize: 9, color: "var(--text-dim)", marginTop: 8 },
  note: { fontSize: 11, color: "#F39C12", background: "rgba(243,156,18,0.08)", border: "1px solid rgba(243,156,18,0.2)", borderRadius: 6, padding: "10px 14px" },
};
