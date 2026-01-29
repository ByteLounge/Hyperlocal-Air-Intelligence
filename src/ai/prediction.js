const EARTH_RADIUS_KM = 6371;

const haversine = (a, b) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const weightedAverage = (station, pollutant) => {
  if (!station.history || station.history.length === 0) return null;
  const latest = station.history[station.history.length - 1][pollutant];
  const recent = station.history.slice(-3).reduce((acc, row) => acc + row[pollutant], 0) / Math.min(3, station.history.length);
  return latest * 0.6 + recent * 0.4;
};

const confidenceFromCoverage = (stationsUsed, avgDistanceKm) => {
  if (stationsUsed === 0) return "low";
  if (stationsUsed >= 4 && avgDistanceKm < 6) return "high";
  if (stationsUsed >= 2 && avgDistanceKm < 10) return "medium";
  return "low";
};

export const predictHyperlocalAQI = (userLocation, stations, wind) => {
  if (!userLocation || !stations || stations.length === 0) {
    return {
      prediction: { pm25: 0, pm10: 0, no2: 0 },
      confidence: "low",
      usedStations: []
    };
  }

  const contributions = [];
  stations.forEach((station) => {
    const dist = haversine(
      { lat: userLocation.latitude, lon: userLocation.longitude },
      { lat: station.lat, lon: station.lon }
    );
    const pm25 = weightedAverage(station, "pm25");
    const pm10 = weightedAverage(station, "pm10");
    const no2 = weightedAverage(station, "no2");
    if (pm25 !== null && pm10 !== null && no2 !== null) {
      // Weight: nearer stations + downwind impact
      const baseWeight = 1 / Math.max(dist + 0.5, 0.5);
      const windBoost =
        wind && wind.wind_x !== undefined && wind.wind_y !== undefined
          ? Math.max(
              0.4,
              0.4 +
                0.6 *
                  Math.max(
                    0,
                    (wind.wind_x * (userLocation.longitude - station.lon) +
                      wind.wind_y * (userLocation.latitude - station.lat)) /
                      Math.max(Math.abs(userLocation.longitude - station.lon) + Math.abs(userLocation.latitude - station.lat), 0.0001)
                  )
            )
          : 1;
      const weight = baseWeight * windBoost;
      contributions.push({
        stationId: station.id,
        dist,
        weight,
        pm25,
        pm10,
        no2
      });
    }
  });

  let totalWeight = contributions.reduce((acc, c) => acc + c.weight, 0);
  if (totalWeight === 0) totalWeight = 1;

  const aggregate = contributions.reduce(
    (acc, c) => {
      acc.pm25 += c.pm25 * c.weight;
      acc.pm10 += c.pm10 * c.weight;
      acc.no2 += c.no2 * c.weight;
      return acc;
    },
    { pm25: 0, pm10: 0, no2: 0 }
  );

  const prediction = {
    pm25: Math.round(aggregate.pm25 / totalWeight),
    pm10: Math.round(aggregate.pm10 / totalWeight),
    no2: Math.round(aggregate.no2 / totalWeight)
  };

  const avgDistance = contributions.reduce((acc, c) => acc + c.dist, 0) / Math.max(contributions.length, 1);
  const confidence = confidenceFromCoverage(contributions.length, avgDistance);

  return { prediction, confidence, usedStations: contributions };
};

const defaultBoundsFromStations = (stations) => {
  if (!stations || stations.length === 0) return null;
  let minLat = 90;
  let maxLat = -90;
  let minLon = 180;
  let maxLon = -180;
  stations.forEach((s) => {
    minLat = Math.min(minLat, s.lat);
    maxLat = Math.max(maxLat, s.lat);
    minLon = Math.min(minLon, s.lon);
    maxLon = Math.max(maxLon, s.lon);
  });
  // Expand slightly so the grid isn't too tight.
  const padLat = Math.max(0.05, (maxLat - minLat) * 0.25);
  const padLon = Math.max(0.05, (maxLon - minLon) * 0.25);
  return {
    minLat: minLat - padLat,
    maxLat: maxLat + padLat,
    minLon: minLon - padLon,
    maxLon: maxLon + padLon
  };
};

/**
 * Generates a PM2.5 grid for map heatmaps.
 * - No hardcoded city bounds.
 * - Provide explicit bounds for city-specific rendering.
 */
export const generateGridHeatmap = (stations, { bounds, gridSize = 6 } = {}) => {
  const b = bounds || defaultBoundsFromStations(stations);
  if (!b) return [];

  const latStep = (b.maxLat - b.minLat) / gridSize;
  const lonStep = (b.maxLon - b.minLon) / gridSize;

  const cells = [];
  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      const centerLat = b.minLat + latStep * (i + 0.5);
      const centerLon = b.minLon + lonStep * (j + 0.5);
      const pred = predictHyperlocalAQI(
        { latitude: centerLat, longitude: centerLon },
        stations,
        null
      );
      cells.push({
        id: `${i}-${j}`,
        latitude: centerLat,
        longitude: centerLon,
        intensity: pred.prediction.pm25,
        confidence: pred.confidence
      });
    }
  }
  return cells;
};
