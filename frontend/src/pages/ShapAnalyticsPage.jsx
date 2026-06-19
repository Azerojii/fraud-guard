import ShapDonut from "../components/widgets/ShapDonut";
import AIAssistant from "../components/widgets/AIAssistant";
import { useEffect, useState } from "react";
import { getShapSummary } from "../api/client";

export default function ShapAnalyticsPage() {
  const [factors, setFactors] = useState([]);

  useEffect(() => {
    getShapSummary().then((d) => setFactors(d.factors ?? [])).catch(() => {});
  }, []);

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>SHAP Analytics</div>
        <div style={s.sub}>Global feature attribution across 500 cached high-risk explanations</div>
      </div>

      <div style={s.layout}>
        <div style={s.left}>
          <div style={s.card}>
            <div style={s.cardTitle}>Global Feature Impact Ranking</div>
            {factors.map((f, i) => {
              const colors = ["#E74C3C", "#3498DB", "#F39C12", "#2ECC71", "#9B59B6", "#00D4FF"];
              const color = colors[i % colors.length];
              return (
                <div key={i} style={s.factorRow}>
                  <div style={{ ...s.rank, color: i === 0 ? color : "var(--text-dim)" }}>#{i + 1}</div>
                  <div style={s.factorLabel}>{f.label}</div>
                  <div style={s.barTrack}>
                    <div style={{ ...s.bar, width: `${f.pct}%`, background: color }} />
                  </div>
                  <div style={{ ...s.pct, color }}>{f.pct.toFixed(2)}%</div>
                </div>
              );
            })}
            {!factors.length && <div style={s.empty}>Loading factors…</div>}
          </div>

          <div style={s.card}>
            <div style={s.cardTitle}>Interpretation Guide</div>
            <div style={s.guide}>
              <p>SHAP values measure each feature's marginal contribution to the fraud score, averaged over all background data permutations.</p>
              <p style={{ marginTop: 8 }}>A positive impact pushes the score <span style={{ color: "#E74C3C" }}>higher</span> (more fraud-like). Negative impact pushes it <span style={{ color: "#2ECC71" }}>lower</span>.</p>
              <p style={{ marginTop: 8 }}>The percentages above reflect the <strong>absolute aggregate impact</strong> across 500 sampled high-risk alerts — not a per-transaction breakdown.</p>
            </div>
          </div>
        </div>

        <div style={s.right}>
          <ShapDonut />
          <div style={{ marginTop: 10, flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
            <AIAssistant />
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { flex: 1, overflow: "hidden", padding: 16, display: "flex", flexDirection: "column", background: "var(--bg)" },
  header: { marginBottom: 14, flexShrink: 0 },
  title: { fontSize: 16, fontWeight: 700, color: "var(--text)", marginBottom: 3 },
  sub: { fontSize: 11, color: "var(--text-muted)" },
  layout: { flex: 1, display: "flex", gap: 12, overflow: "hidden" },
  left: { flex: 1, display: "flex", flexDirection: "column", gap: 12, overflow: "auto" },
  right: { width: 300, flexShrink: 0, display: "flex", flexDirection: "column", gap: 10, overflow: "hidden" },
  card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "14px 16px" },
  cardTitle: { fontSize: 11, fontWeight: 600, color: "var(--text)", marginBottom: 14 },
  factorRow: { display: "flex", alignItems: "center", gap: 10, marginBottom: 12 },
  rank: {
    fontSize: 10, fontWeight: 700, width: 20, textAlign: "center", flexShrink: 0,
    fontFamily: "var(--mono)",
  },
  factorLabel: { fontSize: 11, color: "var(--text-secondary)", width: 200, flexShrink: 0 },
  barTrack: { flex: 1, height: 10, background: "var(--surface-2)", borderRadius: 5, overflow: "hidden" },
  bar: { height: "100%", borderRadius: 5, transition: "width 0.6s ease", opacity: 0.9 },
  pct: { fontSize: 11, fontWeight: 700, width: 50, textAlign: "right", flexShrink: 0, fontFamily: "var(--mono)" },
  empty: { color: "var(--text-dim)", fontSize: 11 },
  guide: { fontSize: 11, color: "var(--text-muted)", lineHeight: 1.6 },
};
