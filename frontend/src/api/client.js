import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
  timeout: 10000,
});

export const getHealth = () => api.get("/health").then((r) => r.data);
export const getAlerts = (params = {}) => api.get("/alerts", { params }).then((r) => r.data);
export const getAlert = (id) => api.get(`/alerts/${id}`).then((r) => r.data);
export const getExplanation = (id) => api.get(`/explanations/${id}`).then((r) => r.data);
export const saveReview = (id, status, comment) =>
  api.patch(`/reviews/${id}`, { status, comment }).then((r) => r.data);

export const getAnalyticsSummary = () => api.get("/analytics/summary").then((r) => r.data);
export const getShapSummary = () => api.get("/analytics/shap-summary").then((r) => r.data);
export const getScoreDistribution = () => api.get("/analytics/score-distribution").then((r) => r.data);

export default api;
