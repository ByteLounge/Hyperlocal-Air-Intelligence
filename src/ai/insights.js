import { HOTSPOTS } from "../constants/locations";

const formatRecommendation = (text, reason) => ({ text, reason });

export const buildInsights = ({ prediction, sources, wind, hour }) => {
  const recs = [];
  const pm25 = prediction.pm25;
  const pm10 = prediction.pm10;
  const no2 = prediction.no2;

  const peakTraffic = hour >= 7 && hour <= 10;
  const eveningPeak = hour >= 17 && hour <= 20;
  const windy = (wind?.speed ?? 0) > 3;
  const dominant = sources?.dominant?.label || "mixed";

  if (peakTraffic && dominant === "traffic") {
    recs.push(
      formatRecommendation(
        "Avoid ORR and Silk Board during 7-10 AM; pick inner roads.",
        "Traffic cluster with high PM2.5/NO2 ratio"
      )
    );
  }

  if (eveningPeak && dominant === "traffic") {
    recs.push(
      formatRecommendation(
        "Shift outdoor tasks after 9 PM; traffic plume eases with wind shift.",
        "Evening commute and forecasted dispersal"
      )
    );
  }

  if (pm10 > pm25 * 1.5) {
    recs.push(
      formatRecommendation(
        "Construction dust likely near Whitefield/ORR—use masks if outside.",
        "PM10 >> PM2.5 signature"
      )
    );
  }

  if (dominant === "waste") {
    recs.push(
      formatRecommendation(
        "Possible biomass burning—avoid early morning jogs near open grounds.",
        "Elevated PM2.5 vs NO2"
      )
    );
  }

  if (windy) {
    recs.push(
      formatRecommendation(
        "Wind >3 m/s may improve air after sunset—ventilate after 9 PM.",
        "Dispersion benefit from higher wind"
      )
    );
  }

  if (pm25 < 50 && pm10 < 80) {
    recs.push(
      formatRecommendation(
        "Air cleaner than usual now—outdoor activities safer for the next hour.",
        "Low particulate load"
      )
    );
  }

  if (recs.length === 0) {
    recs.push(
      formatRecommendation(
        "Stay on inner roads; keep sessions short until levels drop.",
        "Mixed sources with moderate load"
      )
    );
  }

  return {
    recommendations: recs.slice(0, 4),
    hotspots: HOTSPOTS
  };
};
