import { useState, useEffect } from "react";
import { saveReview } from "../api/client";

const OPTS = [
  { value: "new",       label: "New",       color: "var(--text-muted)" },
  { value: "reviewed",  label: "Reviewed",  color: "#3498DB" },
  { value: "normal",    label: "Normal",    color: "#2ECC71" },
  { value: "escalated", label: "Escalated", color: "#E74C3C" },
];

export default function ReviewControls({ alert, onSaved }) {
  const [status, setStatus] = useState("new");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (alert) {
      setStatus(alert.status || "new");
      setComment("");
      setMsg(null);
      setErr(null);
    }
  }, [alert?.transaction_id]);

  if (!alert) return (
    <div style={s.empty}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ opacity: 0.3 }}>
        <rect x="3" y="3" width="14" height="14" rx="2" stroke="var(--text-muted)" strokeWidth="1.5" />
        <path d="M7 10h6M10 7v6" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      Select an alert to file a review decision.
    </div>
  );

  const save = () => {
    setSaving(true); setErr(null); setMsg(null);
    saveReview(alert.transaction_id, status, comment)
      .then(() => {
        const opt = OPTS.find((o) => o.value === status);
        setMsg(`Saved as "${opt?.label ?? status}"`);
        onSaved?.();
        setTimeout(() => setMsg(null), 2500);
      })
      .catch((e) => setErr(e.message))
      .finally(() => setSaving(false));
  };

  const activeOpt = OPTS.find((o) => o.value === status);

  return (
    <div style={s.container}>
      <div style={s.titleRow}>
        <div style={s.title}>Analyst Decision</div>
        <div style={{ ...s.txId, fontFamily: "var(--mono)" }}>TX #{alert.transaction_id}</div>
      </div>

      <div style={s.statusRow}>
        {OPTS.map((o) => (
          <button
            key={o.value}
            onClick={() => setStatus(o.value)}
            style={{
              ...s.btn,
              background: status === o.value ? `${o.color}20` : "var(--surface-2)",
              border: `1px solid ${status === o.value ? o.color : "var(--border)"}`,
              color: status === o.value ? o.color : "var(--text-muted)",
            }}
          >
            {o.label}
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={2}
        placeholder="Add analyst note… (optional)"
        style={s.textarea}
      />

      <div style={s.footer}>
        <button
          onClick={save}
          disabled={saving}
          style={{
            ...s.saveBtn,
            background: activeOpt ? `${activeOpt.color}CC` : "#3498DB",
            borderColor: activeOpt?.color ?? "#3498DB",
          }}
        >
          {saving ? "Saving…" : `Save — ${activeOpt?.label ?? "Review"}`}
        </button>
        {msg && <span style={s.success}>✓ {msg}</span>}
        {err && <span style={s.error}>⚠ {err}</span>}
      </div>
    </div>
  );
}

const s = {
  container: { padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 },
  titleRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 11, fontWeight: 600, color: "var(--text)" },
  txId: { fontSize: 10, color: "var(--text-dim)" },
  statusRow: { display: "flex", gap: 6 },
  btn: {
    padding: "5px 12px", borderRadius: 5, fontSize: 11, fontWeight: 600,
    cursor: "pointer", transition: "all 0.12s",
  },
  textarea: {
    background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)",
    borderRadius: 6, padding: "7px 10px", fontSize: 11, resize: "vertical",
    fontFamily: "inherit",
  },
  footer: { display: "flex", alignItems: "center", gap: 10 },
  saveBtn: {
    color: "#FFF", fontWeight: 600, fontSize: 11, padding: "6px 16px",
    borderRadius: 5, border: "1px solid", transition: "opacity 0.15s", cursor: "pointer",
  },
  success: { fontSize: 11, color: "#2ECC71", fontWeight: 600 },
  error: { fontSize: 11, color: "#E74C3C" },
  empty: {
    padding: "16px", color: "var(--text-dim)", fontSize: 11,
    display: "flex", alignItems: "center", gap: 8,
  },
};
