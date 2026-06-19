import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";

const MONTHS = [
  { month: "Aug", total: 38200, fraud: 58 },
  { month: "Sep", total: 42100, fraud: 63 },
  { month: "Oct", total: 45447, fraud: 71 },
  { month: "Nov", total: 41800, fraud: 67 },
  { month: "Dec", total: 43600, fraud: 82 },
];

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 6, padding: "8px 12px", fontSize: 11 }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 4 }}>{label}</div>
      <div style={{ color: "#3498DB" }}>Transactions: <strong>{payload[0]?.value?.toLocaleString()}</strong></div>
      <div style={{ color: "#E74C3C" }}>Flagged: <strong>{payload[1]?.value}</strong></div>
    </div>
  );
};

export default function VolumeChart() {
  return (
    <div style={s.card}>
      <div style={s.header}>
        <div style={s.title}>Fraud Volume Stream</div>
        <div style={s.tag}>Historical Quarter</div>
      </div>

      <div style={s.stats}>
        <Stat label="Oct Transactions" value="45,447" />
        <Stat label="Fraud Flagged" value="71" accent="#E74C3C" />
        <Stat label="Catch Rate" value="69.8%" accent="#2ECC71" />
      </div>

      <ResponsiveContainer width="100%" height={110}>
        <BarChart data={MONTHS} margin={{ top: 4, right: 4, left: -28, bottom: 0 }} barGap={2}>
          <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 9, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 9, fill: "var(--text-dim)" }} axisLine={false} tickLine={false} />
          <Tooltip content={<Tip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Bar dataKey="total" fill="#1E3A5F" radius={[2, 2, 0, 0]} />
          <Bar dataKey="fraud" fill="#E74C3C" radius={[2, 2, 0, 0]} opacity={0.85} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Stat({ label, value, accent }) {
  return (
    <div>
      <div style={{ color: accent ?? "var(--text)", fontSize: 13, fontWeight: 700 }}>{value}</div>
      <div style={{ color: "var(--text-dim)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
    </div>
  );
}

const s = {
  card: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 14px", height: "100%" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  title: { fontSize: 11, fontWeight: 600, color: "var(--text)" },
  tag: { fontSize: 9, color: "var(--text-muted)", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 3, padding: "2px 6px" },
  stats: { display: "flex", gap: 20, marginBottom: 10 },
};
