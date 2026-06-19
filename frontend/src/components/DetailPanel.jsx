import { useState } from "react";

const PRIORITY_COLOR = { high: "#E74C3C", medium: "#F39C12", low: "#2ECC71" };

function ScoreGauge({ score, color }) {
  const R = 26;
  const circ = 2 * Math.PI * R;
  const fill = circ * score;
  const gap = circ - fill;
  return (
    <div style={{ position: "relative", width: 74, height: 74, flexShrink: 0 }}>
      <svg width={74} height={74} viewBox="0 0 74 74">
        <circle cx={37} cy={37} r={R} fill="none" stroke="var(--surface-2)" strokeWidth={6} />
        <circle cx={37} cy={37} r={R} fill="none" stroke={color} strokeWidth={6}
          strokeDasharray={`${fill} ${gap}`} strokeLinecap="round"
          transform="rotate(-90 37 37)"
          style={{ transition: "stroke-dasharray 0.5s ease" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color, fontFamily: "var(--mono)", lineHeight: 1 }}>
          {(score * 100).toFixed(0)}%
        </div>
        <div style={{ fontSize: 8, color: "var(--text-dim)", marginTop: 2, letterSpacing: "0.06em" }}>FRAUD</div>
      </div>
    </div>
  );
}

export default function DetailPanel({ alert }) {
  const [copied, setCopied] = useState(false);

  if (!alert) {
    return (
      <div style={s.empty}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" style={{ opacity: 0.25 }}>
          <rect x="4" y="4" width="20" height="20" rx="3" stroke="var(--text-muted)" strokeWidth="1.5" />
          <path d="M9 14h10M14 9v10" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <div>Select an alert from the queue to view transaction details.</div>
      </div>
    );
  }

  const sc = PRIORITY_COLOR[alert.priority] ?? "var(--text)";

  const copyId = () => {
    navigator.clipboard?.writeText(String(alert.transaction_id));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={s.panel} className="fade-in">
      <div style={s.header}>
        <div style={{ flex: 1 }}>
          <div style={s.idRow}>
            <div style={s.id}>Transaction #{alert.transaction_id}</div>
            <button
              onClick={copyId}
              title="Copy TX ID"
              style={{ ...s.copyBtn, color: copied ? "#2ECC71" : "var(--text-dim)" }}
            >
              {copied ? "✓" : "⎘"}
            </button>
          </div>
          <div style={{ ...s.priority, color: sc }}>{alert.priority?.toUpperCase()} RISK</div>
        </div>
        <ScoreGauge score={alert.score} color={sc} />
      </div>

      <div style={s.grid}>
        <F label="Amount" value={`$${alert.amount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} accent={alert.amount > 1000 ? "yellow" : null} />
        <F label="Date / Time" value={alert.date?.slice(0, 16).replace("T", " ")} />
        <F label="Mode" value={alert.use_chip} />
        <F label="Location" value={alert.merchant_city === "ONLINE" ? "🌐 Online" : `${alert.merchant_city ?? "—"}${alert.merchant_state ? `, ${alert.merchant_state}` : ""}`} />
        <F label="MCC" value={`${alert.mcc} — ${alert.mcc_label}`} />
        <F label="Errors" value={alert.errors || "None"} muted={!alert.errors} />
        <F label="Client ID" value={alert.client_id} muted />
        <F label="Card ID" value={alert.card_id} muted />
        <F label="Status" value={alert.status?.toUpperCase()} />
        {alert.is_fraud !== undefined && (
          <F
            label="Ground Truth"
            value={alert.is_fraud === 1 ? "⚠ Confirmed Fraud" : "✓ Not Fraud"}
            accent={alert.is_fraud === 1 ? "red" : "green"}
          />
        )}
      </div>
    </div>
  );
}

const ACCENT_COLORS = { red: "#E74C3C", green: "#2ECC71", yellow: "#F39C12" };

function F({ label, value, muted, accent }) {
  const color = accent ? ACCENT_COLORS[accent] ?? "var(--text-secondary)" : muted ? "var(--text-dim)" : "var(--text-secondary)";
  return (
    <div>
      <div style={{ fontSize: 9, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 500, color, wordBreak: "break-word" }}>{value ?? "—"}</div>
    </div>
  );
}

const s = {
  panel: { padding: "12px 16px", height: "100%", overflowY: "auto" },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid var(--border)", gap: 10,
  },
  idRow: { display: "flex", alignItems: "center", gap: 6, marginBottom: 4 },
  id: { fontWeight: 700, fontSize: 13, color: "var(--text)" },
  copyBtn: {
    fontSize: 13, background: "none", border: "none", cursor: "pointer",
    padding: "0 2px", transition: "color 0.15s",
  },
  priority: { fontSize: 9, fontWeight: 700, letterSpacing: "0.08em" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 20px" },
  empty: {
    height: "100%", display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    color: "var(--text-dim)", gap: 10, fontSize: 12, padding: 16, textAlign: "center",
  },
};
