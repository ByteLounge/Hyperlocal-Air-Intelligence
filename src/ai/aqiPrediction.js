// Thin wrapper around the existing distance + wind–weighted interpolator in
// `prediction.js`, augmented to also emit the engineered feature vector for
// the final hyperlocal estimate. This keeps the math explainable and JS-only.

import { predictHyperlocalAQI as basePredict, generateGridHeatmap } from "./prediction";
import { buildFeatureVector } from "./featureEngineering";

export const predictHyperlocalAQI = (userLocation, stations, wind) => {
  const core = basePredict(userLocation, stations, wind);

  const featureInput = {
    pm25: core.prediction.pm25,
    pm10: core.prediction.pm10,
    no2: core.prediction.no2
  };

  const { vector, meta } = buildFeatureVector(featureInput, {
    lat: userLocation?.latitude ?? 12.9716,
    lon: userLocation?.longitude ?? 77.5946,
    wind
  });

  return {
    ...core,
    features: vector,
    featureMeta: meta
  };
};

export { generateGridHeatmap };

