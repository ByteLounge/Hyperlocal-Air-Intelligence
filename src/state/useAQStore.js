import { create } from "zustand";
import { getLatestMeasurements } from "../services/openAQService";
import { getWindData } from "../services/openWeatherService";
import { predictHyperlocalAQI, generateGridHeatmap } from "../ai/aqiPrediction";
import { attributePollutionSources } from "../ai/sourceAttribution";
import { computeExposureRisk } from "../ai/exposure";
import { buildInsights } from "../ai/insights";
import mockStations from "../data/mockStations.json";

export const useAQStore = create((set, get) => ({
  stations: mockStations,
  wind: null,
  grid: [],
  prediction: null,
  sources: null,
  exposure: null,
  insights: null,
  lastUpdated: null,
  loading: false,
  error: null,
  setError: (error) => set({ error }),

  initialize: async (userLocation) => {
    // Guard against null / undefined location. If we don't have a user fix yet,
    // fall back to Bangalore CBD so downstream AI + API calls never see null.
    const safeLocation =
      userLocation && userLocation.latitude != null && userLocation.longitude != null
        ? userLocation
        : { latitude: 12.9716, longitude: 77.5946 };

    set({ loading: true, error: null });
    try {
      // 1) Pull OpenAQ Bangalore measurements and OpenWeather wind; both have
      // in-module caching so they stay rate-limit safe and mobile friendly.
      const [stations, wind] = await Promise.all([
        getLatestMeasurements(),
        getWindData(safeLocation.latitude, safeLocation.longitude)
      ]);
      const predictionResult = predictHyperlocalAQI(safeLocation, stations, wind);
      const sources = attributePollutionSources(predictionResult.prediction, {
        hour: new Date().getHours(),
        wind,
        zoneId: "orr"
      });
      const exposure = computeExposureRisk(predictionResult.prediction, 1);
      const insights = buildInsights({
        prediction: predictionResult.prediction,
        sources,
        wind,
        hour: new Date().getHours()
      });
      const grid = generateGridHeatmap(stations);
      set({
        stations,
        wind,
        prediction: predictionResult,
        sources,
        exposure,
        insights,
        grid,
        lastUpdated: new Date().toISOString()
      });
    } catch (e) {
      console.warn("Initialization failed", e);
      set({ error: "Unable to refresh data, using cached mock data" });
      const wind = await getWindData(safeLocation.latitude, safeLocation.longitude);
      const predictionResult = predictHyperlocalAQI(safeLocation, mockStations, wind);
      const sources = attributePollutionSources(predictionResult.prediction, { hour: new Date().getHours(), wind });
      const exposure = computeExposureRisk(predictionResult.prediction, 1);
      const insights = buildInsights({
        prediction: predictionResult.prediction,
        sources,
        wind,
        hour: new Date().getHours()
      });
      const grid = generateGridHeatmap(mockStations);
      set({
        stations: mockStations,
        wind,
        prediction: predictionResult,
        sources,
        exposure,
        insights,
        grid,
        lastUpdated: new Date().toISOString()
      });
    } finally {
      set({ loading: false });
    }
  }
}));
