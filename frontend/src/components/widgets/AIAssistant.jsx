import { useState, useRef, useEffect } from "react";
import { getExplanation, getAlert } from "../../api/client";

const INITIAL = {
  role: "system",
  text: "FraudGuard AI ready. Ask me to explain a transaction risk score, query alert details, or describe model behavior.\n\nTry: **Explain Txn #20914525**",
};

const TX_RE = /(?:txn|transaction|tx)\s*#?\s*(\d{5,})/i;

async function resolveQuery(input) {
  const match = input.match(TX_RE);
  if (match) {
    const id = parseInt(match[1], 10);
    try {
      const [alert, exp] = await Promise.all([
        getAlert(id).catch(() => null),
        getExplanation(id).catch(() => null),
      ]);
      if (!alert) return `Transaction #${id} not found in the dataset.`;

      const score = (alert.score * 100).toFixed(1);
      const priority = alert.priority.toUpperCase();

      if (!exp || !exp.reasons?.length) {
        return `Transaction #${id} flagged at **${score}%** risk (${priority}).\nAmount: $${alert.amount?.toFixed(2)} · Mode: ${alert.use_chip} · ${alert.merchant_city}.\nNo cached SHAP explanation for this alert.`;
      }

      const top = exp.reasons[0];
      const reasons = exp.reasons
        .slice(0, 3)
        .map((r, i) => `  ${i + 1}. ${r.label} (${r.impact > 0 ? "+" : ""}${r.impact.toFixed(3)})`)
        .join("\n");

      return (
        `Transaction #${id} flagged at **${score}%** risk (**${priority} RISK**).\n\n` +
        `Amount: $${alert.amount?.toFixed(2)} · ${alert.use_chip} · ${alert.merchant_city === "ONLINE" ? "Online" : alert.merchant_city}\n\n` +
        `Primary driver: **${top.label}** (impact ${top.impact > 0 ? "+" : ""}${top.impact.toFixed(3)})\n\n` +
        `Top SHAP factors:\n${reasons}\n\n` +
        `Recommendation: ${alert.score >= 0.8 ? "**Escalate immediately** — extreme risk profile." : alert.score >= 0.5 ? "**Manual review** recommended — elevated indicators." : "Monitor — borderline alert."}`
      );
    } catch {
      return `Unable to fetch details for transaction #${id}.`;
    }
  }

  const lower = input.toLowerCase();
  if (lower.includes("model") || lower.includes("accuracy") || lower.includes("roc")) {
    return "The active **Random Forest** model achieves:\n  · **ROC-AUC: 0.9764**\n  · PR-AUC: 0.274\n  · Recall: 0.70\n\nIt flags ~0.67% of transactions as high-risk, catching ~70% of actual fraud at the chosen threshold (0.40).";
  }
  if (lower.includes("shap") || lower.includes("explai")) {
    return "**SHAP** (SHapley Additive exPlanations) attributes each prediction to individual features.\n\nTop global drivers: **Merchant Category Risk**, **Online Transaction** mode, and **Unusual Amount** relative to the cardholder's 30-day average.";
  }
  if (lower.includes("false positive") || lower.includes("fp rate")) {
    return "At the current threshold (0.40), the model produces ~**810 false positives** per 137,154 test transactions (~0.6%).\n\nRaising the threshold reduces FP rate but also lowers recall. Tune in `ml/src/pipeline.py`.";
  }
  if (lower.includes("high risk") || lower.includes("alert")) {
    return "Currently **4,602 transactions** are flagged as high-risk (score ≥ 40%).\n\nTop MCC categories: online merchants, offshore services, and high-velocity card-not-present transactions.";
  }
  return "I can explain individual transaction risk scores, describe SHAP factor contributions, or answer questions about model accuracy.\n\nTry: **Explain Txn #20914525**";
}

function renderText(text) {
  const parts = text.split(/(\*\*[^*\n]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**")
      ? <strong key={i} style={{ color: "var(--text)" }}>{p.slice(2, -2)}</strong>
      : p
  );
}

export default function AIAssistant() {
  const [messages, setMessages] = useState([INITIAL]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setLoading(true);
    const reply = await resolveQuery(q);
    setMessages((m) => [...m, { role: "ai", text: reply }]);
    setLoading(false);
  };

  const onKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div style={s.card}>
      <div style={s.header}>
        <div style={s.title}>
          <span style={s.aiBadge}>AI</span>
          Explainable AI Assistant
        </div>
        <div style={s.powered}>SHAP · RF Interpreter</div>
      </div>

      <div style={s.messages}>
        {messages.map((m, i) => (
          <div key={i} style={{ ...s.msg, ...(m.role === "user" ? s.msgUser : m.role === "system" ? s.msgSystem : s.msgAI) }}>
            {m.role === "ai" && <div style={s.aiLabel}>FraudGuard AI</div>}
            {m.role === "user" && <div style={s.userLabel}>You</div>}
            <div style={s.msgText}>{renderText(m.text)}</div>
          </div>
        ))}
        {loading && (
          <div style={{ ...s.msg, ...s.msgAI }}>
            <div style={s.aiLabel}>FraudGuard AI</div>
            <div style={{ display: "flex", gap: 4, paddingTop: 4 }}>
              {[0, 0.2, 0.4].map((d) => (
                <div key={d} style={{
                  width: 5, height: 5, borderRadius: "50%", background: "#E74C3C",
                  animation: `pulse 1.2s ${d}s infinite ease-in-out`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length <= 1 && !loading && (
        <div style={s.quickChips}>
          {[
            "Model performance?",
            "What is SHAP?",
            "False positive rate?",
            "High risk alerts?",
          ].map((q) => (
            <button
              key={q}
              className="ai-chip"
              onClick={() => { setInput(q); }}
              style={s.chip}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <div style={s.inputRow}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder="Ask about a transaction or model behavior…"
          style={s.input}
          disabled={loading}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          style={s.sendBtn}
          title="Send (Enter)"
        >
          ↑
        </button>
      </div>
    </div>
  );
}

const s = {
  card: {
    background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8,
    display: "flex", flexDirection: "column", height: "100%",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "10px 14px", borderBottom: "1px solid var(--border)", flexShrink: 0,
  },
  title: { fontSize: 11, fontWeight: 600, color: "var(--text)", display: "flex", alignItems: "center", gap: 7 },
  aiBadge: {
    fontSize: 9, fontWeight: 700,
    background: "linear-gradient(135deg,#E74C3C,#9B59B6)",
    color: "#FFF", borderRadius: 3, padding: "2px 5px",
  },
  powered: { fontSize: 9, color: "var(--text-dim)" },
  messages: {
    flex: 1, overflowY: "auto", padding: "10px 14px",
    display: "flex", flexDirection: "column", gap: 10,
  },
  msg: { maxWidth: "92%" },
  msgSystem: {
    alignSelf: "center", background: "var(--surface-2)", border: "1px solid var(--border)",
    borderRadius: 6, padding: "8px 12px",
  },
  msgAI: { alignSelf: "flex-start" },
  msgUser: {
    alignSelf: "flex-end", background: "rgba(52,152,219,0.1)",
    border: "1px solid rgba(52,152,219,0.2)", borderRadius: 6, padding: "8px 12px",
  },
  aiLabel: { fontSize: 9, color: "#E74C3C", fontWeight: 600, marginBottom: 4 },
  userLabel: { fontSize: 9, color: "#3498DB", fontWeight: 600, marginBottom: 4, textAlign: "right" },
  msgText: { fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.6, whiteSpace: "pre-wrap" },
  quickChips: { display: "flex", flexWrap: "wrap", gap: 5, padding: "6px 14px 0", flexShrink: 0 },
  chip: {
    fontSize: 9, fontWeight: 600, padding: "3px 8px", borderRadius: 20,
    background: "transparent", border: "1px solid var(--border)", color: "var(--text-dim)",
    cursor: "pointer", transition: "all 0.12s",
  },
  inputRow: {
    display: "flex", gap: 6, padding: "8px 14px 10px",
    borderTop: "1px solid var(--border)", flexShrink: 0, marginTop: 4,
  },
  input: {
    flex: 1, background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)",
    borderRadius: 6, padding: "7px 10px", fontSize: 11,
  },
  sendBtn: {
    width: 32, height: 32, background: "#E74C3C", color: "#FFF",
    borderRadius: 6, fontSize: 14, fontWeight: 700, flexShrink: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer",
  },
};
