import AsyncStorage from "@react-native-async-storage/async-storage";
import { INDIA_CITY_STATIC, INDIA_REGIONAL_AVG } from "../data/indiaCityStatic";

const OPENAQ_BASE = "https://api.openaq.org/v2";
const CACHE_KEY = "aq:lastKnown";

const nowIso = () => new Date().toISOString();

const haversineKm = (a, b) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const isInIndia = (lat, lon) => lat >= 6 && lat <= 37.5 && lon >= 68 && lon <= 97.5;

const normalizeMeasurements = (results = []) => {
  const grouped = {};
  results.forEach((m) => {
    const key = m.location || m.locationId?.toString();
    if (!key) return;

    if (!grouped[key]) {
      grouped[key] = {
        id: m.locationId?.toString() ?? key.toLowerCase().replace(/\s+/g, "_"),
        name: m.location || "Station",
        lat: m.coordinates?.latitude ?? 0,
        lon: m.coordinates?.longitude ?? 0,
        history: []
      };
    }

    const ts = m.date?.utc ?? m.date?.local ?? nowIso();
    let entry = grouped[key].history.find((h) => h.timestamp === ts);
    if (!entry) {
      entry = { timestamp: ts, pm25: 0, pm10: 0, no2: 0 };
      grouped[key].history.push(entry);
    }
    if (m.parameter === "pm25") entry.pm25 = m.value;
    if (m.parameter === "pm10") entry.pm10 = m.value;
    if (m.parameter === "no2") entry.no2 = m.value;
  });

  return Object.values(grouped)
    .filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lon) && s.lat !== 0 && s.lon !== 0)
    .map((s) => ({ ...s, history: s.history.slice(-24) }));
};

const buildPseudoStations = ({ lat, lon, pm25, pm10, no2, namePrefix = "Estimate" }) => {
  const ts = nowIso();
  const base = { timestamp: ts, pm25, pm10, no2 };
  const offsets = [
    { dLat: 0.02, dLon: 0.02 },
    { dLat: 0.02, dLon: -0.02 },
    { dLat: -0.02, dLon: 0.02 },
    { dLat: -0.02, dLon: -0.02 }
  ];
  return offsets.map((o, i) => ({
    id: `${namePrefix.toLowerCase().replace(/\s+/g, "_")}_${i}`,
    name: `${namePrefix} ${i + 1}`,
    lat: lat + o.dLat,
    lon: lon + o.dLon,
    history: [base]
  }));
};

const getCache = async () => {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.stations || !parsed?.lastUpdated) return null;
    return parsed;
  } catch {
    return null;
  }
};

const setCache = async ({ stations, lastUpdated }) => {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ stations, lastUpdated }));
  } catch {
    // ignore caching errors
  }
};

const fetchOpenAQNear = async ({ latitude, longitude, radiusKm = 75 }) => {
  const params = new URLSearchParams();
  params.set("country", "IN");
  params.set("coordinates", `${latitude},${longitude}`);
  params.set("radius", `${Math.round(radiusKm * 1000)}`);
  params.set("limit", "300");
  params.set("sort", "desc");
  params.set("order_by", "datetime");
  params.append("parameter[]", "pm25");
  params.append("parameter[]", "pm10");
  params.append("parameter[]", "no2");

  const url = `${OPENAQ_BASE}/measurements?${params.toString()}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  return res;
};

const pickNearestStaticCity = ({ latitude, longitude }) => {
  let best = null;
  let bestD = Number.POSITIVE_INFINITY;
  INDIA_CITY_STATIC.forEach((c) => {
    const d = haversineKm({ lat: latitude, lon: longitude }, { lat: c.lat, lon: c.lon });
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  });
  return best;
};

/**
 * Primary provider used by the app.
 * Always returns a safe normalized shape:
 * {
 *   stations: [...],
 *   meta: { dataSource: "openaq" | "cache" | "static", lastUpdated: timestamp, note?: string }
 * }
 */
export const getAirQuality = async ({ latitude, longitude, radiusKm = 75 } = {}) => {
  const safeLat = Number.isFinite(latitude) ? latitude : 22.5937;
  const safeLon = Number.isFinite(longitude) ? longitude : 78.9629;

  // 1) Try OpenAQ first (explicit 410 handling)
  try {
    const res = await fetchOpenAQNear({ latitude: safeLat, longitude: safeLon, radiusKm });
    if (res.status === 410) {
      console.log("OpenAQ deprecated endpoint detected");
      // Do NOT retry; fall through to fallback chain.
    } else if (res.ok) {
      const json = await res.json();
      const stations = normalizeMeasurements(json?.results || []);
      if (stations.length > 0) {
        const lastUpdated = nowIso();
        await setCache({ stations, lastUpdated });
        return { stations, meta: { dataSource: "openaq", lastUpdated } };
      }
      // No stations returned -> fallback chain
    } else {
      // Non-OK -> fallback chain
    }
  } catch {
    // Network failure -> fallback chain
  }

  // 2) Cache fallback
  const cached = await getCache();
  if (cached?.stations?.length) {
    return {
      stations: cached.stations,
      meta: { dataSource: "cache", lastUpdated: cached.lastUpdated, note: "Limited data available, showing best estimate" }
    };
  }

  // 3) Static city-level fallback (nearest city)
  const nearest = pickNearestStaticCity({ latitude: safeLat, longitude: safeLon });
  if (nearest && isInIndia(safeLat, safeLon)) {
    const stations = buildPseudoStations({
      lat: nearest.lat,
      lon: nearest.lon,
      pm25: nearest.pm25,
      pm10: nearest.pm10,
      no2: nearest.no2,
      namePrefix: nearest.name
    });
    return {
      stations,
      meta: { dataSource: "static", lastUpdated: nowIso(), note: "Limited data available, showing best estimate" }
    };
  }

  // 4) Default regional average
  const stations = buildPseudoStations({
    lat: safeLat,
    lon: safeLon,
    pm25: INDIA_REGIONAL_AVG.pm25,
    pm10: INDIA_REGIONAL_AVG.pm10,
    no2: INDIA_REGIONAL_AVG.no2,
    namePrefix: "Regional estimate"
  });
  return {
    stations,
    meta: { dataSource: "static", lastUpdated: nowIso(), note: "Limited data available, showing best estimate" }
  };
};

