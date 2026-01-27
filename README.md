# Bangalore Hyperlocal Air Intelligence (Expo Go)

An Expo Go–compatible React Native demo that delivers hyperlocal, explainable air-quality intelligence for Bangalore (PM2.5, PM10, NO₂) without any custom native modules or on-field sensors.

## Running (Expo Go)
```bash
npm install
npm start
```
Scan the QR in Expo Go. Platform stays within Expo’s managed workflow—no native builds required.

## Data Sources
- **Air quality:** OpenAQ (city=Bengaluru) with graceful fallback to `src/data/mockStations.json`.
- **Wind:** OpenWeather API (set `OPENWEATHER_API_KEY` in env); otherwise uses a mocked wind vector.
- **Static context:** Road density proxies in `src/data/roadDensity.json`; Bangalore-only bounds in `src/constants/locations.js`.

## AI / ML Logic (all JS, explainable)
- **Hyperlocal AQI prediction:** `src/ai/prediction.js`  
  - Distance-weighted interpolation from nearby stations, wind-aware weighting.  
  - Outputs PM2.5/PM10/NO₂ + confidence (coverage + average distance).
- **Source attribution (unsupervised):** `src/ai/sourceAttribution.js`  
  - K-Means with cosine similarity over proxy features: time-of-day, day-of-week, PM ratios, wind vector, road density.  
  - Maps clusters to probabilities for traffic / construction / waste / mixed.
- **Exposure risk scoring:** `src/ai/exposure.js`  
  - Uses predicted PM2.5, hour-of-day, and duration → LOW/MEDIUM/HIGH + score.
- **Actionable insights:** `src/ai/insights.js`  
  - Bangalore-specific heuristics tied to inferred sources, wind shifts, and ratios (e.g., “Avoid ORR between 7–10 AM”).
- **Heat grid for maps:** `generateGridHeatmap` builds a Bangalore-only grid for `react-native-maps` overlays.

## Why Bangalore-only?
Focusing on a single city lets us harden heuristics around local wind corridors (e.g., ORR), known hotspots (Silk Board, Hebbal, Whitefield), and typical commuting peaks. This yields more relevant source attribution and insights than a generic citywide AQI feed.

## Screens
- **Home:** Hyperlocal AQI, dominant source, exposure risk, recommendations.
- **Insights:** Source probabilities, pollutant trends, ratio-based explainability.
- **Map:** Bangalore-bounded map with grid heat overlay, stations, and hotspots.

## Scaling to Other Cities
Swap the bounds, hotspot list, and road-density priors; reuse the AI modules and grid generator. Optional future inputs (e.g., ESP32 sensors) can simply append more stations to `stations` in the Zustand store—no model changes needed.

## File Tour
- `App.js` — Navigation + location bootstrap (Expo Location).
- `src/state/useAQStore.js` — Central state, ingestion, AI pipeline orchestration.
- `src/services/dataFetcher.js` — OpenAQ fetch + mock fallback.
- `src/services/weather.js` — Wind fetch + vectorization.
- `src/ai/*` — Prediction, attribution, exposure, and insights engines.
- `src/screens/*` — Home, Insights, Map UI.
- `src/components/*` — Small UI helpers (cards, chips, chart).

## Notes
- All computations are JS-only; no TensorFlow or native ML libs.
- If network calls fail, the app remains demoable via bundled mock data.
- Keep within Bangalore bounds; Map screen clamps region to avoid panning elsewhere.

## UI

<img width="1080" height="2392" alt="Screenshot_20260127-214749" src="https://github.com/user-attachments/assets/fffa3838-ed3f-4b2a-9742-139502e70eed" />


<img width="1080" height="2392" alt="Screenshot_20260127-214801" src="https://github.com/user-attachments/assets/7a000981-fc6d-4718-ab4f-0a5162462f3e" />


![Screenshot_20260127-214811](https://github.com/user-attachments/assets/4b2606f2-eefd-4c34-9848-575b0343e821)


