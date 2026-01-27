const category = (pm25, durationHours, hour) => {
  const nightRelief = hour >= 22 || hour <= 5 ? -5 : 0;
  const effective = pm25 + nightRelief + durationHours * 3;
  if (effective < 45) return "LOW";
  if (effective < 90) return "MEDIUM";
  return "HIGH";
};

export const computeExposureRisk = (prediction, durationHours = 1, hour = new Date().getHours()) => {
  const risk = category(prediction.pm25, durationHours, hour);
  const score = Math.min(100, Math.round(prediction.pm25 + durationHours * 5));
  return { risk, score };
};
