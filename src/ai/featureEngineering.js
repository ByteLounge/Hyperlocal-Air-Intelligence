import roadGrid from "../data/bangalore_road_density.json";

const normalize = (v, min, max) => {
  if (max - min === 0) return 0;
  return (v - min) / (max - min);
};

const scoreToNumeric = (score) => {
  switch (score) {
    case "HIGH":
      return 1;
    case "MEDIUM":
      return 0.6;
    case "LOW":
      return 0.2;
    default:
      return 0.5;
  }
};

const findRoadCell = (lat, lon) => {
  if (!roadGrid?.grid) return null;
  return (
    roadGrid.grid.find(
      (cell) =>
        lat >= cell.bbox.minLat &&
        lat <= cell.bbox.maxLat &&
        lon >= cell.bbox.minLon &&
        lon <= cell.bbox.maxLon
    ) || null
  );
};

/**
 * Builds a normalized feature vector for a single “situation” in Bangalore:
 *  - OpenAQ-derived pollutant levels
 *  - Time of day + weekday
 *  - Wind magnitude
 *  - Static road-density proxy from OpenStreetMap-derived grid
 *
 * This common representation is consumed by both prediction and clustering
 * modules so we keep the modelling assumptions in one place.
 */
export const buildFeatureVector = (
  { pm25, pm10, no2 },
  {
    timestamp = new Date().toISOString(),
    lat = 12.9716,
    lon = 77.5946,
    wind
  } = {}
) => {
  const date = new Date(timestamp);
  const hour = date.getHours();
  const weekday = date.getDay(); // 0 = Sunday

  const pmRatio = pm10 === 0 ? 0 : pm25 / pm10;
  const no2Ratio = no2 === 0 ? 0 : pm25 / Math.max(no2, 1);

  const timeOfDay = normalize(hour, 0, 23);
  const commute =
    hour >= 7 && hour <= 11 ? 0.9 : hour >= 17 && hour <= 21 ? 0.8 : 0.3;
  const weekdayFactor = weekday >= 1 && weekday <= 5 ? 0.8 : 0.5;

  const speed = wind?.speed ?? 0;
  const windNorm = normalize(speed, 0, 10);

  const cell = findRoadCell(lat, lon);
  const roadScore = scoreToNumeric(cell?.traffic_score);

  const vector = [
    normalize(pmRatio, 0.3, 1.5),
    normalize(no2Ratio, 0.3, 3),
    commute,
    weekdayFactor,
    roadScore,
    windNorm
  ];

  return {
    vector,
    meta: {
      pmRatio,
      no2Ratio,
      hour,
      weekday,
      roadScore,
      windSpeed: speed
    }
  };
};

