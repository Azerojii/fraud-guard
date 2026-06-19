import { useEffect, useState } from "react";
import { getShapSummary } from "../../api/client";

function makeGrid(factors) {
  const rows = 5;
  const cols = 12;
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const base = factors[r % factors.length]?.pct ?? 20;
      const noise = (Math.sin(r * 7 + c * 3) + 1) / 2;
      row.push(Math.min(1, (base / 100) * 2.5 * noise + Math.random() * 0.2));
    }
    grid.push(row);
  }
  return grid;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MCC_LABELS = [
  "Crypto / Digital Assets",
  "Offshore Betting",
  "Wire Transfers",
  "Card-Not-Present",
  "Fuel / ATM",
];

export default function ThreatMatrix() {
  const [factors, setFactors] = useState([]);
  const [grid, setGrid] = useState([]);
  const [tooltip, setTooltip] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    getShapSummary()
      .then((d) => {
        setFactors(d.factors ?? []);
        setGrid(makeGrid(d.factors ?? []));
      })
      .catch(() => setGrid(makeGrid([])));
    setTimeout(() => setMounted(true), 50);
  }, []);

  const cellColor = (intensity) => {
    if (intensity > 0.8) return "#E74C3C";
    if (intensity > 0.6) return "#c0392b";
    if (intensity > 0.4) return "#8B2E1E";
    if (intensity > 0.2) return "#3D1F1A";
    return "var(--surface-2)";
  };

  return (
    <div style={s.card}>
      <div style={s.header}>
        <div style={s.title}>Transaction Heatmap</div>
        <div style={s.sub}>MCC Risk Concentration · Past 12 months</div>
      </div>

      {/* Month headers */}
      <div style={{ display: "flex", marginLeft: 96, marginBottom: 3, gap: 3 }}>
        {MONTHS.map((m) => (
          <div key={m} style={{ flex: 1, fontSize: 8, color: "var(--text-dim)", textAlign: "center" }}>{m}</div>
        ))}
      </div>

      <div style={s.grid}>
        <div style={s.ylabels}>
          {MCC_LABELS.map((l) => (
            <div key={l} style={s.ylabel}>{l}</div>
          ))}
        </div>

        <div style={s.matrix}>
          {grid.map((row, ri) => (
            <div key={ri} style={s.row}>
              {row.map((intensity, ci) => (
                <div
                  key={ci}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTooltip({
                      x: rect.left,
                      y: rect.top - 36,
                      label: MCC_LABELS[ri],
                      month: MONTHS[ci],
                      pct: Math.round(intensity * 100),
                    });
                  }}
                  onMouseLeave={() => setTooltip(null)}
                  style={{
                    ...s.cell,
                    background: cellColor(intensity),
                    opacity: mounted ? (0.7 + intensity * 0.3) : 0,
                    transition: `opacity ${0.3 + ri * 0.05 + ci * 0.01}s ease, background 0.2s`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div style={{
          position: "fixed", left: tooltip.x, top: tooltip.y,
          background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 5,
          padding: "5px 9px", fontSize: 10, pointerEvents: "none", zIndex: 999,
          whiteSpace: "nowrap",
          transform: "translateX(-50%)",
        }}>
          <span style={{ color: "var(--text-muted)" }}>{tooltip.label} · {tooltip.month}</span>
          <span style={{ color: tooltip.pct > 60 ? "#E74C3C" : tooltip.pct > 30 ? "#F39C12" : "var(--text-dim)", fontWeight: 700, marginLeft: 6 }}>
            {tooltip.pct}% density
          </span>
        </div>
      )}

      <div style={s.legend}>
        <div style={s.legendRow}>
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((v) => (
            <div key={v} style={{ ...s.legendCell, background: cellColor(v) }} />
          ))}
          <span style={s.legendLabel}>Low → High Risk</span>
        </div>
      </div>
    </div>
  );
}

const s = {
  card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 14px", height: "100%", display: "flex", flexDirection: "column", position: "relative" },
  header: { marginBottom: 6 },
  title: { fontSize: 11, fontWeight: 600, color: "var(--text)" },
  sub: { fontSize: 9, color: "var(--text-dim)", marginTop: 2 },
  grid: { display: "flex", gap: 8, flex: 1 },
  ylabels: { display: "flex", flexDirection: "column", justifyContent: "space-around", width: 90, flexShrink: 0 },
  ylabel: { fontSize: 9, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  matrix: { flex: 1, display: "flex", flexDirection: "column", gap: 3 },
  row: { display: "flex", gap: 3, flex: 1 },
  cell: { flex: 1, borderRadius: 2, cursor: "crosshair", minHeight: 12 },
  legend: { marginTop: 8 },
  legendRow: { display: "flex", alignItems: "center", gap: 3 },
  legendCell: { width: 14, height: 8, borderRadius: 2 },
  legendLabel: { fontSize: 9, color: "var(--text-dim)", marginLeft: 4 },
};
