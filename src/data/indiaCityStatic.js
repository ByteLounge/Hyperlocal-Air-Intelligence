// Lightweight static fallback dataset (city-level averages).
// Used only when live sources are unavailable (e.g., OpenAQ 410 Gone).

export const INDIA_CITY_STATIC = [
  { name: "Delhi", lat: 28.6139, lon: 77.209, pm25: 110, pm10: 180, no2: 55 },
  { name: "Mumbai", lat: 19.076, lon: 72.8777, pm25: 55, pm10: 95, no2: 35 },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946, pm25: 45, pm10: 80, no2: 25 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639, pm25: 75, pm10: 120, no2: 40 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707, pm25: 40, pm10: 75, no2: 20 },
  { name: "Hyderabad", lat: 17.385, lon: 78.4867, pm25: 55, pm10: 95, no2: 28 },
  { name: "Pune", lat: 18.5204, lon: 73.8567, pm25: 50, pm10: 85, no2: 25 },
  { name: "Ahmedabad", lat: 23.0225, lon: 72.5714, pm25: 70, pm10: 125, no2: 30 },
  { name: "Jaipur", lat: 26.9124, lon: 75.7873, pm25: 65, pm10: 115, no2: 28 },
  { name: "Lucknow", lat: 26.8467, lon: 80.9462, pm25: 80, pm10: 140, no2: 32 }
];

export const INDIA_REGIONAL_AVG = { pm25: 60, pm10: 100, no2: 30 };

