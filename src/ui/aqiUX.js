// Community-friendly labels + colors for Bangalore air quality UI.
// NOTE: These are *communication* categories for the demo, not official CPCB/US EPA AQI.

export const RISK_COLORS = {
  GOOD: "#22c55e", // green
  MODERATE: "#fbbf24", // yellow
  HIGH: "#f97316", // orange
  VERY_HIGH: "#ef4444" // red
};

export const SOURCE_ICONS = {
  traffic: "🚗",
  construction: "🏗️",
  waste: "🔥",
  mixed: "🌫️"
};

export const riskFromPM25 = (pm25) => {
  // Simple explainable thresholds (µg/m³) tuned for demo clarity.
  if (pm25 <= 30) return "GOOD";
  if (pm25 <= 60) return "MODERATE";
  if (pm25 <= 90) return "HIGH";
  return "VERY_HIGH";
};

export const riskFromNO2 = (no2) => {
  // NO2 is used as a traffic proxy; thresholds kept simple.
  if (no2 <= 25) return "LOW";
  if (no2 <= 50) return "MODERATE";
  return "HIGH";
};

export const riskFromPM10 = (pm10) => {
  if (pm10 <= 50) return "LOW";
  if (pm10 <= 100) return "MODERATE";
  return "HIGH";
};

export const headlineForRisk = (risk) => {
  switch (risk) {
    case "GOOD":
      return "Air looks good right now";
    case "MODERATE":
      return "Air is okay for most people";
    case "HIGH":
      return "Air is unhealthy for sensitive people";
    case "VERY_HIGH":
      return "Air is unhealthy — limit outdoor time";
    default:
      return "Air quality status";
  }
};

export const adviceForRisk = (risk) => {
  switch (risk) {
    case "GOOD":
      return "Outdoor activities are generally fine.";
    case "MODERATE":
      return "Most people are fine; children/elderly/asthma should take breaks.";
    case "HIGH":
      return "Sensitive groups should reduce long outdoor activity; consider a mask on busy roads.";
    case "VERY_HIGH":
      return "Avoid long outdoor time; prefer indoor routes and postpone workouts.";
    default:
      return "";
  }
};

