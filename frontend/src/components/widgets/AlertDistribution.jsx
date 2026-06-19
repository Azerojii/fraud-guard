import { useEffect, useState } from "react";

const TIERS = [
  { label: "High Urgency",    pct: 20,  color: "#E74C3C" },
  { label: "Review Queue",    pct: 75,  color: "#F39C12" },
  { label: "False Positives", pct: 5,   color: "#2ECC71" },
];

const ASSET_TYPES = [
  { label: "Card Not Present (CNP)", pct: 35.0, color: "#E74C3C" },
  { label: "Wire Transfers",         pct: 32.5, color: "#F39C12" },
  { label: "ATM Withdrawals",        pct: 20.5, color: "#3498DB" },
  { label: "Chip & PIN",             pct: 12.0, color: "var(--text-muted)" },
];

export default function AlertDistribution() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  return (
    <div style={s.card}>
      <div style={s.title}>Alert Matrix</div>

      <div style={s.section}>
        <div style={s.sectionTitle}>Risk Tier Classification</div>
        {TIERS.map((t, i) => (
          <div key={t.label} style={s.barRow}>
            <div style={s.barLabel}>{t.label}</div>
            <div style={s.barTrack}>
              <div style={{
                ...s.barFill,
                width: mounted ? `${t.pct}%` : "0%",
                background: t.color,
                transitionDelay: `${i * 80}ms`,
              }} />
            </div>
            <div style={{ ...s.barPct, color: t.color }}>{t.pct}%</div>
          </div>
        ))}
      </div>

      <div style={{ ...s.section, marginTop: 14 }}>
        <div style={s.sectionTitle}>Asset Type Exposure</div>
        <div style={s.pixelGrid}>
          {ASSET_TYPES.map((a, i) => (
            <div key={a.label} style={s.assetRow}>
              <div style={{ ...s.assetDot, background: a.color }} />
              <div style={s.assetLabel}>{a.label}</div>
              <div style={{ ...s.assetBar }}>
                <div style={{
                  height: "100%", background: a.color,
                  width: mounted ? `${a.pct}%` : "0%",
                  transition: "width 0.6s ease",
                  transitionDelay: `${100 + i * 60}ms`,
                  borderRadius: 2,
                  opacity: 0.7,
                }} />
              </div>
              <div style={{ ...s.assetPct, color: a.color }}>{a.pct}%</div>
            </div>
          ))}
        </div>

        <div style={s.stackBar}>
          {ASSET_TYPES.map((a) => (
            <div
              key={a.label}
              title={`${a.label}: ${a.pct}%`}
              style={{
                width: mounted ? `${a.pct}%` : "0%",
                height: "100%",
                background: a.color,
                transition: "width 0.8s ease",
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
          <span style={{ fontSize: 8, color: "var(--text-dim)" }}>CNP 35%</span>
          <span style={{ fontSize: 8, color: "var(--text-dim)" }}>Wire 32.5%</span>
          <span style={{ fontSize: 8, color: "var(--text-dim)" }}>ATM 20.5%</span>
          <span style={{ fontSize: 8, color: "var(--text-dim)" }}>Chip 12%</span>
        </div>
      </div>
    </div>
  );
}

const s = {
  card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 14px", height: "100%", display: "flex", flexDirection: "column" },
  title: { fontSize: 11, fontWeight: 600, color: "var(--text)", marginBottom: 12 },
  section: {},
  sectionTitle: { fontSize: 9, fontWeight: 600, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 },
  barRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 7 },
  barLabel: { fontSize: 10, color: "var(--text-muted)", width: 90, flexShrink: 0 },
  barTrack: { flex: 1, height: 7, background: "var(--surface-2)", borderRadius: 3, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 3, transition: "width 0.7s ease" },
  barPct: { fontSize: 10, fontWeight: 700, width: 32, textAlign: "right", flexShrink: 0 },
  pixelGrid: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 },
  assetRow: { display: "flex", alignItems: "center", gap: 6 },
  assetDot: { width: 6, height: 6, borderRadius: "50%", flexShrink: 0 },
  assetLabel: { fontSize: 10, color: "var(--text-muted)", width: 140, flexShrink: 0 },
  assetBar: { flex: 1, height: 4, background: "var(--surface-2)", borderRadius: 2, overflow: "hidden" },
  assetPct: { fontSize: 10, fontWeight: 700, width: 36, textAlign: "right", flexShrink: 0 },
  stackBar: { height: 8, display: "flex", borderRadius: 4, overflow: "hidden", marginTop: 4 },
};
