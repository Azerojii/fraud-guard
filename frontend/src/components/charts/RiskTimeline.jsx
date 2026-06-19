import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, ReferenceArea,
} from "recharts";

function generateTimeline(days = 30) {
  const out = [];
  const now = new Date();
  let baseScore = 42;
  let baseTxns = 2200;
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const spike = (i === 7 || i === 14 || i === 22) ? 1 : 0;
    const noise = (Math.random() - 0.5) * 8;
    baseScore = Math.max(20, Math.min(95, baseScore + noise + spike * 25));
    baseTxns = Math.max(1800, Math.min(3500, baseTxns + (Math.random() - 0.5) * 200 + spike * 600));
    out.push({
      date: label,
      riskScore: Math.round(baseScore * 10) / 10,
      txnCount: Math.round(baseTxns),
      isAnomaly: spike === 1,
    });
  }
  return out;
}

const RANGE_DAYS = { "1D": 1, "7D": 7, "1M": 30, "3M": 90, "1Y": 365 };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 6,
      padding: "10px 14px", fontSize: 11,
    }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 6 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, marginBottom: 2 }}>
          {p.name === "riskScore" ? "Risk Score" : "Transactions"}: <strong>{p.value}{p.name === "riskScore" ? "%" : ""}</strong>
        </div>
      ))}
    </div>
  );
};

export default function RiskTimeline() {
  const [range, setRange] = useState("1M");
  const [data, setData] = useState([]);

  useEffect(() => {
    setData(generateTimeline(Math.min(RANGE_DAYS[range], 30)));
  }, [range]);

  const anomalyDays = data.filter((d) => d.isAnomaly).map((d) => d.date);

  return (
    <div style={s.card}>
      <div style={s.header}>
        <div>
          <div style={s.title}>Risk Score & Transaction Velocity Timeline</div>
          <div style={s.sub}>Real-time fraud pressure index over selected window</div>
        </div>
        <div style={s.controls}>
          {Object.keys(RANGE_DAYS).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              style={{
                ...s.rangeBtn,
                background: range === r ? "#E74C3C" : "transparent",
                color: range === r ? "#FFF" : "var(--text-muted)",
                border: `1px solid ${range === r ? "#E74C3C" : "var(--border)"}`,
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div style={s.liveTag}>
        <span style={s.liveDot} />
        Live threshold: <strong style={{ color: "#F39C12" }}>75.52%</strong>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data} margin={{ top: 8, right: 40, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 9, fill: "var(--text-dim)" }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            yAxisId="score"
            domain={[0, 100]}
            tick={{ fontSize: 9, fill: "var(--text-dim)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <YAxis
            yAxisId="txn"
            orientation="right"
            domain={[0, 5000]}
            tick={{ fontSize: 9, fill: "#3498DB", opacity: 0.5 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine yAxisId="score" y={75.52} stroke="#F39C12" strokeDasharray="4 2" strokeWidth={1} />

          {anomalyDays.map((day, i) => {
            const idx = data.findIndex((d) => d.date === day);
            const prev = data[idx - 1]?.date;
            const next = data[idx + 1]?.date;
            return prev && next ? (
              <ReferenceArea key={i} yAxisId="score" x1={prev} x2={next}
                fill="#E74C3C" fillOpacity={0.08} />
            ) : null;
          })}

          <Line
            yAxisId="score"
            type="monotone"
            dataKey="riskScore"
            stroke="#E74C3C"
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 4, fill: "#E74C3C" }}
          />
          <Line
            yAxisId="txn"
            type="monotone"
            dataKey="txnCount"
            stroke="#3498DB"
            strokeWidth={1}
            strokeDasharray="3 2"
            dot={false}
            activeDot={{ r: 3, fill: "#3498DB" }}
            opacity={0.5}
          />
        </LineChart>
      </ResponsiveContainer>

      <div style={s.legend}>
        <span style={{ color: "#E74C3C" }}>— Risk Score (%)</span>
        <span style={{ color: "#3498DB", marginLeft: 16, opacity: 0.7 }}>- - Txn Volume</span>
        <span style={{ color: "#F39C12", marginLeft: 16 }}>— — Threshold (75.52%)</span>
        <span style={{ color: "var(--text-dim)", marginLeft: 16 }}>■ Anomaly</span>
      </div>
    </div>
  );
}

const s = {
  card: {
    background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8,
    padding: "14px 16px", height: "100%", display: "flex", flexDirection: "column",
  },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  title: { fontSize: 12, fontWeight: 600, color: "var(--text)" },
  sub: { fontSize: 10, color: "var(--text-dim)", marginTop: 2 },
  controls: { display: "flex", gap: 4 },
  rangeBtn: { padding: "3px 8px", fontSize: 10, fontWeight: 600, borderRadius: 4, cursor: "pointer" },
  liveTag: {
    display: "flex", alignItems: "center", gap: 6, fontSize: 10,
    color: "var(--text-muted)", marginBottom: 8,
  },
  liveDot: {
    width: 6, height: 6, borderRadius: "50%", background: "#2ECC71",
    boxShadow: "0 0 6px #2ECC71", animation: "pulse 2s infinite",
  },
  legend: { fontSize: 9, color: "var(--text-dim)", marginTop: 6, display: "flex", gap: 0 },
};
