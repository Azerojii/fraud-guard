import { useEffect, useState } from "react";
import { getExplanation } from "../api/client";

export default function ExplanationPanel({ transactionId, score }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!transactionId) { setData(null); return; }
    setLoading(true); setData(null); setError(null);
    getExplanation(transactionId)
      .then(setData)
      .catch((e) => setError(
        e.response?.status === 404
          ? "No cached explanation — only high-risk alerts have pre-computed SHAP values."
          : e.message
      ))
      .finally(() => setLoading(false));
  }, [transactionId]);

  if (!transactionId) return (
    <div style={s.empty}>
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" style={{ opacity: 0.25 }}>
        <circle cx="13" cy="13" r="10" stroke="var(--text-muted)" strokeWidth="1.5" />
        <path d="M13 8v5l3 3" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      Select a high-risk alert to view SHAP explanation factors.
    </div>
  );
  if (loading) return (
    <div style={s.loadingWrap}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} style={{ marginBottom: 16, opacity: 1 - i * 0.15 }}>
          <div className="skeleton" style={{ height: 10, width: `${70 - i * 8}%`, marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 8, width: "100%" }} />
        </div>
      ))}
    </div>
  );
  if (error) return (
    <div style={s.infoBox}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
        <circle cx="7" cy="7" r="6" stroke="var(--text-dim)" strokeWidth="1.2" />
        <path d="M7 5v3M7 9.5v.5" stroke="var(--text-dim)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      {error}
    </div>
  );
  if (!data?.reasons?.length) return <div style={{ ...s.infoBox }}>No explanation factors available.</div>;

  const maxImpact = Math.max(...data.reasons.map((r) => Math.abs(r.impact)));

  return (
    <div style={s.panel}>
      <div style={s.heading}>Why this alert was flagged</div>
      <div style={s.sub}>
        SHAP factors · Fraud score: <strong style={{ color: "#E74C3C" }}>{(data.score * 100).toFixed(1)}%</strong>
      </div>

      <div style={s.reasons}>
        {data.reasons.map((r, i) => {
          const pct = maxImpact > 0 ? (Math.abs(r.impact) / maxImpact) * 100 : 0;
          const pos = r.impact > 0;
          return (
            <div key={i} style={s.reason} className="fade-in">
              <div style={s.reasonHeader}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span style={{
                    ...s.rankBadge,
                    background: i === 0 ? "rgba(231,76,60,0.13)" : "var(--surface-2)",
                    color: i === 0 ? "#E74C3C" : "var(--text-dim)",
                    border: `1px solid ${i === 0 ? "rgba(231,76,60,0.27)" : "var(--border)"}`,
                  }}>
                    #{i + 1}
                  </span>
                  <span style={s.reasonLabel}>{r.label}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span style={{
                    fontSize: 8, fontWeight: 700, letterSpacing: "0.06em",
                    color: pos ? "#E74C3C" : "#2ECC71",
                  }}>
                    {pos ? "▲ FRAUD" : "▼ MITIGATES"}
                  </span>
                  <span style={{ ...s.impact, color: pos ? "#E74C3C" : "#2ECC71" }}>
                    {pos ? "+" : ""}{r.impact.toFixed(4)}
                  </span>
                </div>
              </div>
              <div style={s.track}>
                <div style={{ ...s.fill, width: `${pct}%`, background: pos ? "#E74C3C" : "#2ECC71" }} />
              </div>
              <div style={s.featureName}>{r.feature}</div>
            </div>
          );
        })}
      </div>

      <div style={s.note}>
        Positive SHAP = feature pushes toward fraud. Negative = fraud-suppressing signal.
      </div>
    </div>
  );
}

const s = {
  panel: { padding: "12px 16px", height: "100%", overflowY: "auto" },
  heading: { fontWeight: 700, fontSize: 12, color: "var(--text)", marginBottom: 3 },
  sub: { fontSize: 10, color: "var(--text-muted)", marginBottom: 14 },
  reasons: { display: "flex", flexDirection: "column", gap: 14 },
  reason: {},
  reasonHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5,
  },
  rankBadge: {
    fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 3,
    fontFamily: "var(--mono)", minWidth: 26, textAlign: "center",
  },
  reasonLabel: { fontWeight: 600, fontSize: 11, color: "var(--text-secondary)" },
  impact: { fontSize: 10, fontWeight: 700, fontFamily: "var(--mono)" },
  track: { height: 8, background: "var(--surface-2)", borderRadius: 4, overflow: "hidden", marginBottom: 4 },
  fill: { height: "100%", borderRadius: 4, transition: "width 0.4s ease" },
  featureName: { fontSize: 9, color: "var(--text-dim)", fontFamily: "var(--mono)" },
  note: {
    marginTop: 16, fontSize: 10, color: "var(--text-dim)", lineHeight: 1.5,
    borderTop: "1px solid var(--border)", paddingTop: 10,
  },
  empty: {
    height: "100%", display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    color: "var(--text-dim)", gap: 10, fontSize: 11, padding: 16, textAlign: "center",
  },
  loadingWrap: { padding: "16px 16px", flex: 1 },
  infoBox: {
    padding: 16, color: "var(--text-dim)", fontSize: 11, lineHeight: 1.6,
    display: "flex", gap: 8,
  },
};
