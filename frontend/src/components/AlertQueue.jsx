import { useEffect, useState } from "react";
import { getAlerts } from "../api/client";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const PRIORITY_COLORS = { high: "#E74C3C", medium: "#F39C12", low: "#2ECC71" };
const STATUS_COLORS = { new: "var(--text-muted)", reviewed: "#3498DB", normal: "#2ECC71", escalated: "#E74C3C" };

const PRIORITY_OPTS = [
  { value: "",       label: "All",    cls: "pill-active-all" },
  { value: "high",   label: "High",   cls: "pill-active-red" },
  { value: "medium", label: "Medium", cls: "pill-active-yellow" },
  { value: "low",    label: "Low",    cls: "pill-active-green" },
];

const STATUS_OPTS = [
  { value: "",          label: "All",       cls: "pill-active-all" },
  { value: "new",       label: "New",       cls: "pill-active-all" },
  { value: "reviewed",  label: "Reviewed",  cls: "pill-active-blue" },
  { value: "normal",    label: "Normal",    cls: "pill-active-green" },
  { value: "escalated", label: "Escalated", cls: "pill-active-red" },
];

export default function AlertQueue({ onSelect, selectedId, refreshKey }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [minScore, setMinScore] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("high");
  const [sortBy, setSortBy] = useState("score");
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = { limit: 200 };
    if (minScore !== "") params.min_score = parseFloat(minScore);
    if (statusFilter) params.status = statusFilter;
    if (priorityFilter) params.priority = priorityFilter;
    getAlerts(params)
      .then((d) => { setAlerts(d.items); setError(null); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [minScore, statusFilter, priorityFilter, refreshKey]);

  const sorted = [...alerts].sort((a, b) => {
    let va = a[sortBy], vb = b[sortBy];
    if (sortBy === "priority") { va = PRIORITY_ORDER[va] ?? 3; vb = PRIORITY_ORDER[vb] ?? 3; }
    if (va < vb) return sortAsc ? -1 : 1;
    if (va > vb) return sortAsc ? 1 : -1;
    return 0;
  });

  const toggleSort = (col) => {
    if (sortBy === col) setSortAsc(!sortAsc);
    else { setSortBy(col); setSortAsc(false); }
  };
  const si = (col) => sortBy === col ? (sortAsc ? " ▲" : " ▼") : "";

  return (
    <div style={s.container}>
      {/* Filters */}
      <div style={s.filters}>
        <div style={s.filterGroup}>
          <span style={s.filterLabel}>Priority</span>
          <div style={s.pillGroup}>
            {PRIORITY_OPTS.map((o) => (
              <button
                key={o.value}
                className={`pill-btn${priorityFilter === o.value ? ` ${o.cls}` : ""}`}
                onClick={() => setPriorityFilter(o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div style={s.filterGroup}>
          <span style={s.filterLabel}>Status</span>
          <div style={s.pillGroup}>
            {STATUS_OPTS.map((o) => (
              <button
                key={o.value}
                className={`pill-btn${statusFilter === o.value ? ` ${o.cls}` : ""}`}
                onClick={() => setStatusFilter(o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div style={s.filterGroup}>
          <span style={s.filterLabel}>Min score</span>
          <input type="number" min="0" max="1" step="0.05" value={minScore}
            onChange={(e) => setMinScore(e.target.value)} placeholder="0.0"
            style={{ ...s.scoreInput }}
          />
        </div>

        <div style={s.countChip}>
          {loading ? (
            <span style={{ color: "var(--text-dim)" }}>—</span>
          ) : (
            <>{sorted.length} <span style={{ color: "var(--text-dim)", fontWeight: 400 }}>alerts</span></>
          )}
        </div>
      </div>

      {error && <div style={s.error}>⚠ {error}</div>}

      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {[
                { key: "priority",       label: "Priority" },
                { key: "score",          label: "Score" },
                { key: "transaction_id", label: "TX ID" },
                { key: "amount",         label: "Amount" },
                { key: "date",           label: "Date" },
                { key: "use_chip",       label: "Mode" },
                { key: "mcc_label",      label: "Merchant Category" },
                { key: "status",         label: "Status" },
              ].map(({ key, label }) => (
                <th key={key} onClick={() => toggleSort(key)} style={s.th}>{label}{si(key)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i} style={{ opacity: 1 - i * 0.08 }}>
                    {[60, 80, 80, 65, 110, 55, 130, 55].map((w, j) => (
                      <td key={j} style={{ ...s.td, paddingTop: 10, paddingBottom: 10 }}>
                        <div className="skeleton" style={{ height: 10, width: w }} />
                      </td>
                    ))}
                  </tr>
                ))
              : sorted.map((a) => (
                  <tr
                    key={a.transaction_id}
                    className="alert-row"
                    onClick={() => onSelect(a)}
                    style={{
                      background: selectedId === a.transaction_id ? "rgba(52,152,219,0.06)" : undefined,
                      borderLeft: selectedId === a.transaction_id ? "2px solid #3498DB" : "2px solid transparent",
                    }}
                  >
                    <td style={s.td}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: PRIORITY_COLORS[a.priority] }}>
                        {a.priority?.toUpperCase()}
                      </span>
                    </td>
                    <td style={s.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ width: 34, height: 3, background: "var(--surface-2)", borderRadius: 2, overflow: "hidden", flexShrink: 0 }}>
                          <div style={{ width: `${a.score * 100}%`, height: "100%", background: PRIORITY_COLORS[a.priority] }} />
                        </div>
                        <span style={{ fontWeight: 700, color: PRIORITY_COLORS[a.priority], fontFamily: "var(--mono)", fontSize: 11 }}>
                          {(a.score * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td style={{ ...s.td, color: "var(--text-dim)", fontFamily: "var(--mono)", fontSize: 11 }}>{a.transaction_id}</td>
                    <td style={{ ...s.td, color: "var(--text-secondary)" }}>${a.amount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td style={{ ...s.td, color: "var(--text-muted)", fontSize: 11 }}>{a.date?.slice(0, 16).replace("T", " ")}</td>
                    <td style={{ ...s.td, fontSize: 11, color: "var(--text-muted)" }}>{a.use_chip?.replace(" Transaction", "")}</td>
                    <td style={{ ...s.td, maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--text-secondary)" }}>
                      {a.mcc_label}
                    </td>
                    <td style={s.td}>
                      <span style={{
                        fontSize: 9, fontWeight: 600, color: STATUS_COLORS[a.status],
                        background: `${STATUS_COLORS[a.status]}18`,
                        border: `1px solid ${STATUS_COLORS[a.status]}40`,
                        borderRadius: 3, padding: "2px 6px",
                      }}>
                        {a.status?.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
        {!loading && sorted.length === 0 && <div style={s.empty}>No alerts match the current filters.</div>}
      </div>
    </div>
  );
}

const s = {
  container: { display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" },
  filters: {
    display: "flex", alignItems: "center", gap: 16, padding: "8px 14px",
    borderBottom: "1px solid var(--border)", background: "var(--surface)", flexShrink: 0, flexWrap: "wrap",
  },
  filterGroup: { display: "flex", alignItems: "center", gap: 8 },
  filterLabel: { fontSize: 9, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap", flexShrink: 0 },
  pillGroup: { display: "flex", gap: 4 },
  scoreInput: {
    background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)",
    borderRadius: 4, padding: "3px 8px", fontSize: 11, width: 64,
  },
  countChip: {
    marginLeft: "auto", fontSize: 11, fontWeight: 700, color: "var(--text)",
    background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 4,
    padding: "2px 8px", flexShrink: 0,
  },
  tableWrap: { overflowY: "auto", flex: 1 },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "7px 12px", textAlign: "left", fontWeight: 600, fontSize: 9,
    color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em",
    borderBottom: "1px solid var(--border)", background: "var(--surface)", cursor: "pointer",
    userSelect: "none", position: "sticky", top: 0, whiteSpace: "nowrap",
  },
  td: { padding: "6px 12px", borderBottom: "1px solid var(--surface-2)", fontSize: 12, color: "var(--text-secondary)", verticalAlign: "middle" },
  error: { padding: "8px 14px", color: "#E74C3C", fontSize: 11 },
  empty: { padding: 32, textAlign: "center", color: "var(--text-dim)", fontSize: 12 },
};
