import fallbackData from "../data/openaq_bangalore.json";

// Simple in-memory cache to stay friendly with OpenAQ rate limits
let stationsCache = { data: null, fetchedAt: 0 };
let measurementsCache = { key: null, data: null, fetchedAt: 0 };
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const OPENAQ_BASE = "https://api.openaq.org/v2";

const getHeaders = () => {
  const apiKey = process.env.OPENAQ_API_KEY;
  return apiKey
    ? {
        "X-API-Key": apiKey
      }
    : {};
};

const now = () => Date.now();

const isFresh = (entry) => !!entry.data && now() - entry.fetchedAt < CACHE_TTL_MS;

/**
 * Fetches Bangalore-only station metadata from OpenAQ.
 * Falls back to static open-source–derived JSON when network or API fails.
 */
export const getBangaloreStations = async () => {
  if (isFresh(stationsCache)) {
    return stationsCache.data;
  }

  try {
    const url = `${OPENAQ_BASE}/locations?city=Bangalore&limit=100&parameter[]=pm25&parameter[]=pm10&parameter[]=no2`;
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        ...getHeaders()
      }
    });
    if (!res.ok) {
      if (res.status === 410) throw new Error("OpenAQ 410 Gone");
      throw new Error(`OpenAQ locations failed with status ${res.status}`);
    }
    const json = await res.json();
    const stations = (json?.results || []).map((loc) => ({
      id: loc.id?.toString() ?? loc.location?.toLowerCase().replace(/\s+/g, "_"),
      name: loc.location,
      lat: loc.coordinates?.latitude ?? 12.9716,
      lon: loc.coordinates?.longitude ?? 77.5946
    }));
    stationsCache = { data: stations, fetchedAt: now() };
    return stations;
  } catch (e) {
    console.warn("OpenAQ fetch failed, using static dataset", e);
    const stations = (fallbackData.stations || []).map((s) => ({
      id: s.id,
      name: s.name,
      lat: s.lat,
      lon: s.lon
    }));
    stationsCache = { data: stations, fetchedAt: now() };
    return stations;
  }
};

/**
 * Fetches latest PM2.5 / PM10 / NO₂ measurements for Bangalore and groups
 * them into station objects with a small recent history window.
 *
 * Output format matches the existing app’s expectation:
 *   [{ id, name, lat, lon, history: [{ timestamp, pm25, pm10, no2 }, ...] }]
 */
export const getLatestMeasurements = async () => {
  // Default behavior remains Bangalore-centric for legacy callers.
  return getLatestMeasurementsNear();
};

/**
 * Fetches latest PM2.5 / PM10 / NO₂ measurements near a location in India.
 * Falls back to bundled Bangalore dataset when network/API fails.
 *
 * Options:
 * - latitude/longitude: center point
 * - radiusKm: search radius in km (OpenAQ supports radius in meters)
 */
export const getLatestMeasurementsNear = async ({ latitude, longitude, radiusKm = 50 } = {}) => {
  const key = latitude != null && longitude != null ? `${latitude.toFixed(3)},${longitude.toFixed(3)}:${radiusKm}` : "bangalore";
  if (isFresh(measurementsCache) && measurementsCache.key === key) {
    return measurementsCache.data;
  }

  try {
    // Pull latest measurements; we deliberately limit to keep payload small.
    const baseParams = `parameter[]=pm25&parameter[]=pm10&parameter[]=no2&limit=300&sort=desc&order_by=datetime`;
    const url =
      latitude != null && longitude != null
        ? `${OPENAQ_BASE}/measurements?country=IN&coordinates=${latitude},${longitude}&radius=${Math.round(radiusKm * 1000)}&${baseParams}`
        : `${OPENAQ_BASE}/measurements?city=Bangalore&${baseParams}`;
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        ...getHeaders()
      }
    });
    if (!res.ok) {
      // Explicitly handle 410 Gone by falling back immediately.
      if (res.status === 410) {
        throw new Error("OpenAQ 410 Gone");
      }
      throw new Error(`OpenAQ measurements failed with status ${res.status}`);
    }
    const json = await res.json();

    const grouped = {};
    (json?.results || []).forEach((m) => {
      const key = m.location || m.locationId?.toString();
      if (!key) return;

      if (!grouped[key]) {
        grouped[key] = {
          id: m.locationId?.toString() ?? key.toLowerCase().replace(/\s+/g, "_"),
          name: m.location,
          lat: m.coordinates?.latitude ?? 12.9716,
          lon: m.coordinates?.longitude ?? 77.5946,
          history: []
        };
      }

      const ts = m.date?.utc ?? m.date?.local ?? new Date().toISOString();
      let entry = grouped[key].history.find((h) => h.timestamp === ts);
      if (!entry) {
        entry = { timestamp: ts, pm25: 0, pm10: 0, no2: 0 };
        grouped[key].history.push(entry);
      }

      if (m.parameter === "pm25") entry.pm25 = m.value;
      if (m.parameter === "pm10") entry.pm10 = m.value;
      if (m.parameter === "no2") entry.no2 = m.value;
    });

    // Keep a compact recent window per station to remain mobile-friendly.
    const stations = Object.values(grouped).map((s) => ({
      ...s,
      history: s.history.slice(-24)
    }));

    measurementsCache = { key, data: stations, fetchedAt: now() };
    return stations;
  } catch (e) {
    console.warn("OpenAQ fetch failed, using static dataset", e);
    const stations =
      fallbackData.stations?.map((s) => ({
        id: s.id,
        name: s.name,
        lat: s.lat,
        lon: s.lon,
        history: s.history || []
      })) || [];
    measurementsCache = { key, data: stations, fetchedAt: now() };
    return stations;
  }
};

/**
 * Unified helper: prefer live OpenAQ; fallback to bundled static dataset.
 * Kept for readability at call sites.
 */
export const getMeasurements = () => getLatestMeasurements();

