// Simple in-memory cache keyed by rounded lat/lon to avoid hammering OpenWeather.
const windCache = {};
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const convertWindToVector = (deg) => {
  const rad = (deg * Math.PI) / 180;
  return {
    wind_x: Math.cos(rad),
    wind_y: Math.sin(rad)
  };
};

const DEFAULT_WIND = {
  speed: 2.5,
  deg: 135,
  ...convertWindToVector(135)
};

const cacheKeyFor = (lat, lon) => {
  const rLat = Math.round(lat * 10) / 10;
  const rLon = Math.round(lon * 10) / 10;
  return `${rLat},${rLon}`;
};

const isFresh = (entry) => !!entry && Date.now() - entry.fetchedAt < CACHE_TTL_MS;

/**
 * Fetches wind speed and direction for a given location using OpenWeather,
 * and converts direction into (wind_x, wind_y) unit vector features.
 *
 * Falls back to a static Bangalore-typical wind profile when offline or misconfigured.
 */
export const getWindData = async (lat, lon) => {
  const key = cacheKeyFor(lat, lon);
  const cached = windCache[key];
  if (isFresh(cached)) return cached.data;

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    // No key configured → deterministic, demo-friendly default.
    windCache[key] = { data: DEFAULT_WIND, fetchedAt: Date.now() };
    return DEFAULT_WIND;
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`OpenWeather failed with status ${res.status}`);
    const json = await res.json();
    const speed = json.wind?.speed ?? DEFAULT_WIND.speed;
    const deg = json.wind?.deg ?? DEFAULT_WIND.deg;
    const vec = convertWindToVector(deg);
    const data = { speed, deg, ...vec };
    windCache[key] = { data, fetchedAt: Date.now() };
    return data;
  } catch (e) {
    console.warn("OpenWeather wind fetch failed; using default wind", e);
    windCache[key] = { data: DEFAULT_WIND, fetchedAt: Date.now() };
    return DEFAULT_WIND;
  }
};

