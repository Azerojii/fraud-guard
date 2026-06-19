import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";

const DATA = [
  { month: "Aug", tp: 68.2, fp: 12.4 },
  { month: "Sep", tp: 71.5, fp: 11.8 },
  { month: "Oct", tp: 69.7, fp: 13.1 },
  { month: "Nov", tp: 74.3, fp: 10.5 },
  { month: "Dec", tp: 72.1, fp: 11.9 },
  { month: "Jan", tp: 76.4, fp: 9.8 },
  { month: "Feb", tp: 73.9, fp: 10.2 },
  { month: "Mar", tp: 78.1, fp: 8.7 },
  { month: "Apr", tp: 75.6, fp: 9.4 },
  { month: "May", tp: 79.8, fp: 8.1 },
  { month: "Jun", tp: 69.76, fp: 8.4 },
];

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 6, padding: "8px 12px", fontSize: 11 }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 4 }}>{label} 2026</div>
      <div style={{ color: "#2ECC71" }}>True Positive: <strong>{payload[0]?.value}%</strong></div>
      <div style={{ color: "#E74C3C", marginTop: 2 }}>False Positive: <strong>{payload[1]?.value}%</strong></div>
    </div>
  );
};

export default function TpFpChart() {
  return (
    <div style={s.card}>
      <div style={s.header}>
        <div style={s.title}>True / False Positive Ratio</div>
        <div style={s.live}>
          <span style={s.dot} />
          Model Accuracy Trend
        </div>
      </div>

      <ResponsiveContainer width="100%" height={130}>
        <AreaChart data={DATA} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <defs>
            <linearGradient id="gradTP" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2ECC71" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#2ECC71" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradFP" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E74C3C" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#E74C3C" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 9, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 9, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
          <Tooltip content={<Tip />} />
          <Area type="monotone" dataKey="tp" stroke="#2ECC71" strokeWidth={1.5} fill="url(#gradTP)" dot={false} />
          <Area type="monotone" dataKey="fp" stroke="#E74C3C" strokeWidth={1} fill="url(#gradFP)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>

      <div style={s.legend}>
        <span style={{ color: "#2ECC71" }}>— True Positive</span>
        <span style={{ color: "#E74C3C", marginLeft: 12 }}>— False Positive</span>
      </div>
    </div>
  );
}

const s = {
  card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 14px", height: "100%" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  title: { fontSize: 11, fontWeight: 600, color: "var(--text)" },
  live: { fontSize: 9, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 5 },
  dot: { width: 5, height: 5, borderRadius: "50%", background: "#2ECC71", boxShadow: "0 0 4px #2ECC71" },
  legend: { fontSize: 9, color: "var(--text-dim)", marginTop: 4 },
};
