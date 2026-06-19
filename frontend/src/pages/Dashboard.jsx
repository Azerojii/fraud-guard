import { useState, useCallback } from "react";
import { getAlert } from "../api/client";
import MetricsHeader from "../components/MetricsHeader";
import AlertQueue from "../components/AlertQueue";
import DetailPanel from "../components/DetailPanel";
import ExplanationPanel from "../components/ExplanationPanel";
import ReviewControls from "../components/ReviewControls";

export default function Dashboard() {
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSelect = useCallback((alert) => {
    // Fetch full detail (includes card_id, merchant_id, errors, is_fraud etc.)
    getAlert(alert.transaction_id)
      .then(setSelectedAlert)
      .catch(() => setSelectedAlert(alert)); // fallback to queue data
  }, []);

  const handleSaved = useCallback(() => {
    setRefreshKey((k) => k + 1);
    // Re-fetch current alert so status updates in the detail panel
    if (selectedAlert) {
      getAlert(selectedAlert.transaction_id)
        .then(setSelectedAlert)
        .catch(() => {});
    }
  }, [selectedAlert]);

  return (
    <div style={styles.app}>
      <MetricsHeader />

      <div style={styles.body}>
        {/* Left: Alert Queue */}
        <div style={styles.queuePane}>
          <div style={styles.paneHeader}>Alert Queue</div>
          <AlertQueue
            onSelect={handleSelect}
            selectedId={selectedAlert?.transaction_id}
            refreshKey={refreshKey}
          />
        </div>

        {/* Right: Detail + Explanation + Review */}
        <div style={styles.detailCol}>
          {/* Transaction Detail */}
          <div style={styles.detailPane}>
            <div style={styles.paneHeader}>Transaction Detail</div>
            <DetailPanel alert={selectedAlert} />
          </div>

          {/* Explanation */}
          <div style={styles.explanationPane}>
            <div style={styles.paneHeader}>Explanation Factors</div>
            <ExplanationPanel
              transactionId={selectedAlert?.transaction_id}
              score={selectedAlert?.score}
            />
          </div>

          {/* Review */}
          <div style={styles.reviewPane}>
            <div style={styles.paneHeader}>Review Action</div>
            <ReviewControls alert={selectedAlert} onSaved={handleSaved} />
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  app: { display: "flex", flexDirection: "column", height: "100vh", background: "#0b1f3a", overflow: "hidden" },
  body: { display: "flex", flex: 1, overflow: "hidden", gap: 0 },
  queuePane: {
    width: "52%", display: "flex", flexDirection: "column",
    borderRight: "1px solid #1e3d6e", overflow: "hidden",
  },
  detailCol: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  detailPane: {
    flex: "0 0 auto", maxHeight: "38%", overflow: "hidden",
    borderBottom: "1px solid #1e3d6e",
    display: "flex", flexDirection: "column",
  },
  explanationPane: {
    flex: 1, overflow: "hidden",
    borderBottom: "1px solid #1e3d6e",
    display: "flex", flexDirection: "column",
  },
  reviewPane: {
    flex: "0 0 auto", overflow: "auto",
  },
  paneHeader: {
    padding: "8px 16px", fontSize: 10, fontWeight: 700,
    color: "#7a93b8", textTransform: "uppercase", letterSpacing: "0.08em",
    borderBottom: "1px solid #1e3d6e", background: "#0d2240", flexShrink: 0,
  },
};
