import { create } from "zustand";
import { getLatestMeasurementsNear } from "../services/openAQService";
import { getAirQuality } from "../services/airQualityProvider";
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
  dataSource: "mock", // "openaq" | "cache" | "static" | "mock"
  dataSourceNote: null,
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
      // Use the robust airQualityProvider with 410 handling and fallback chain
      const [aqData, wind] = await Promise.all([
        getAirQuality({ latitude: safeLocation.latitude, longitude: safeLocation.longitude, radiusKm: 75 }),
        getWindData(safeLocation.latitude, safeLocation.longitude)
      ]);

      const stations = aqData.stations || [];
      const { dataSource, lastUpdated, note } = aqData.meta || {};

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
        lastUpdated: new Date().toISOString(),
        dataSource: dataSource || "unknown",
        dataSourceNote: note || null
      });
    } catch (e) {
      console.warn("Initialization failed", e);
      set({ 
        error: "Unable to refresh data, using cached mock data",
        dataSource: "mock",
        dataSourceNote: "Limited data available, showing best estimate"
      });
      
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
