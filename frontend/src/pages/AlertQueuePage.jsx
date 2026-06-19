import { useState, useCallback } from "react";
import { getAlert } from "../api/client";
import AlertQueue from "../components/AlertQueue";
import DetailPanel from "../components/DetailPanel";
import ExplanationPanel from "../components/ExplanationPanel";
import ReviewControls from "../components/ReviewControls";

export default function AlertQueuePage() {
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSelect = useCallback((alert) => {
    getAlert(alert.transaction_id)
      .then(setSelectedAlert)
      .catch(() => setSelectedAlert(alert));
  }, []);

  const handleSaved = useCallback(() => {
    setRefreshKey((k) => k + 1);
    if (selectedAlert) {
      getAlert(selectedAlert.transaction_id).then(setSelectedAlert).catch(() => {});
    }
  }, [selectedAlert]);

  return (
    <div style={s.layout}>
      {/* Left: Alert table */}
      <div style={s.queue}>
        <AlertQueue
          onSelect={handleSelect}
          selectedId={selectedAlert?.transaction_id}
          refreshKey={refreshKey}
        />
      </div>

      {/* Right: Detail + Explanation + Review */}
      <div style={s.detail}>
        <div style={s.detailTop}>
          <div style={s.paneLabel}>
            <span style={{ opacity: 0.6 }}>◈</span>
            Transaction Detail
            {selectedAlert && (
              <span style={{ marginLeft: "auto", fontFamily: "var(--mono)", color: "var(--border-soft)", fontSize: 8 }}>
                #{selectedAlert.transaction_id}
              </span>
            )}
          </div>
          <DetailPanel alert={selectedAlert} />
        </div>
        <div style={s.expPane}>
          <div style={s.paneLabel}>
            <span style={{ opacity: 0.6 }}>◎</span>
            SHAP Explanation Factors
            {selectedAlert && (
              <span style={{ marginLeft: "auto", color: "#E74C3C", fontSize: 8, fontWeight: 600 }}>
                {(selectedAlert.score * 100).toFixed(1)}% risk
              </span>
            )}
          </div>
          <ExplanationPanel
            transactionId={selectedAlert?.transaction_id}
            score={selectedAlert?.score}
          />
        </div>
        <div style={s.reviewPane}>
          <div style={s.paneLabel}>
            <span style={{ opacity: 0.6 }}>◉</span>
            Analyst Review Action
          </div>
          <ReviewControls alert={selectedAlert} onSaved={handleSaved} />
        </div>
      </div>
    </div>
  );
}

const s = {
  layout: { display: "flex", flex: 1, overflow: "hidden", padding: 10, gap: 10, background: "var(--bg)" },
  queue: {
    flex: "0 0 55%",
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  detail: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 10,
    overflow: "hidden",
    minWidth: 0,
  },
  detailTop: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    overflow: "hidden",
    maxHeight: "38%",
    display: "flex",
    flexDirection: "column",
  },
  expPane: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    flex: 1,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  reviewPane: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    flexShrink: 0,
    overflow: "auto",
  },
  paneLabel: {
    padding: "6px 14px",
    fontSize: 9,
    fontWeight: 700,
    color: "var(--text-dim)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    borderBottom: "1px solid var(--border)",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
};
