import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { getShapSummary } from "../../api/client";

const COLORS = ["#E74C3C", "#3498DB", "#F39C12", "#2ECC71", "#9B59B6", "#00D4FF"];

const Tip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 5, padding: "6px 10px", fontSize: 10 }}>
      <div style={{ color: payload[0].fill }}>{payload[0].name}</div>
      <div style={{ color: "var(--text)", fontWeight: 700 }}>{payload[0].value.toFixed(2)}%</div>
    </div>
  );
};

export default function ShapDonut() {
  const [factors, setFactors] = useState([]);

  useEffect(() => {
    getShapSummary()
      .then((d) => setFactors(d.factors ?? []))
      .catch(() => {});
  }, []);

  const top = factors.slice(0, 3);
  const topTotal = top.reduce((a, b) => a + b.pct, 0);

  return (
    <div style={s.card}>
      <div style={s.title}>Feature Attribution (SHAP)</div>
      <div style={s.sub}>Global impact across all cached explanations</div>

      <div style={s.body}>
        <div style={s.donutWrap}>
          <ResponsiveContainer width={120} height={120}>
            <PieChart>
              <Pie
                data={factors.length ? factors : [{ label: "…", pct: 100 }]}
                dataKey="pct"
                nameKey="label"
                innerRadius={35}
                outerRadius={55}
                strokeWidth={0}
                startAngle={90}
                endAngle={-270}
              >
                {(factors.length ? factors : [{ label: "…", pct: 100 }]).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<Tip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={s.donutCenter}>
            <div style={s.donutPct}>{topTotal.toFixed(0)}%</div>
            <div style={s.donutLabel}>Top 3</div>
          </div>
        </div>

        <div style={s.legend}>
          {factors.map((f, i) => (
            <div key={i} style={s.legendRow}>
              <div style={{ ...s.dot, background: COLORS[i % COLORS.length] }} />
              <div style={s.factorLabel}>{f.label}</div>
              <div style={{ ...s.factorPct, color: COLORS[i % COLORS.length] }}>{f.pct.toFixed(2)}%</div>
            </div>
          ))}
          {!factors.length && <div style={{ color: "var(--text-dim)", fontSize: 10 }}>Loading…</div>}
        </div>
      </div>
    </div>
  );
}

const s = {
  card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 14px" },
  title: { fontSize: 11, fontWeight: 600, color: "var(--text)", marginBottom: 2 },
  sub: { fontSize: 9, color: "var(--text-dim)", marginBottom: 10 },
  body: { display: "flex", gap: 12, alignItems: "center" },
  donutWrap: { position: "relative", flexShrink: 0 },
  donutCenter: {
    position: "absolute", top: "50%", left: "50%",
    transform: "translate(-50%, -50%)",
    textAlign: "center", pointerEvents: "none",
  },
  donutPct: { fontSize: 16, fontWeight: 700, color: "var(--text)", lineHeight: 1 },
  donutLabel: { fontSize: 8, color: "var(--text-dim)", marginTop: 2 },
  legend: { flex: 1, display: "flex", flexDirection: "column", gap: 5 },
  legendRow: { display: "flex", alignItems: "center", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: "50%", flexShrink: 0 },
  factorLabel: { fontSize: 10, color: "var(--text-muted)", flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  factorPct: { fontSize: 10, fontWeight: 700, flexShrink: 0 },
};
