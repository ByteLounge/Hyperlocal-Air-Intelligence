const seedPrototypes = [
  { label: "traffic", vector: [0.8, 0.6, 0.7, 0.2, 0.9, 0.3] },
  { label: "construction", vector: [0.7, 0.8, 0.3, 0.1, 0.6, 0.5] },
  { label: "waste", vector: [0.5, 0.4, 0.9, 0.7, 0.3, 0.2] },
  { label: "mixed", vector: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5] }
];

import { buildFeatureVector } from "./featureEngineering";

const cosineSimilarity = (a, b) => {
  const dot = a.reduce((acc, v, i) => acc + v * b[i], 0);
  const magA = Math.sqrt(a.reduce((acc, v) => acc + v * v, 0));
  const magB = Math.sqrt(b.reduce((acc, v) => acc + v * v, 0));
  if (magA === 0 || magB === 0) return 0;
  return dot / (magA * magB);
};

const kMeans = (data, k = 4, maxIter = 8) => {
  let centroids = seedPrototypes.slice(0, k).map((p) => [...p.vector]);
  for (let iter = 0; iter < maxIter; iter++) {
    const assignments = data.map((point) => {
      const sims = centroids.map((c) => cosineSimilarity(point, c));
      const bestIdx = sims.indexOf(Math.max(...sims));
      return { point, cluster: bestIdx };
    });
    const newCentroids = Array.from({ length: k }, () => Array(data[0].length).fill(0));
    const counts = Array.from({ length: k }, () => 0);
    assignments.forEach(({ point, cluster }) => {
      counts[cluster] += 1;
      point.forEach((v, idx) => {
        newCentroids[cluster][idx] += v;
      });
    });
    centroids = centroids.map((centroid, idx) => {
      if (counts[idx] === 0) return centroid;
      return centroid.map((v, j) => newCentroids[idx][j] / counts[idx]);
    });
  }
  return centroids;
};

const interpret = (vector, centroids) => {
  const sims = centroids.map((c) => cosineSimilarity(vector, c));
  const total = sims.reduce((acc, v) => acc + v, 0) || 1;
  const probs = sims.map((v) => v / total);
  const labels = seedPrototypes.map((p) => p.label);
  const paired = probs.map((p, idx) => ({ label: labels[idx], prob: Number(p.toFixed(2)) }));
  const dominant = paired.reduce((best, curr) => (curr.prob > best.prob ? curr : best), paired[0]);
  return { paired, dominant };
};

export const attributePollutionSources = (prediction, meta) => {
  const { vector } = buildFeatureVector(
    {
      pm25: prediction.pm25,
      pm10: prediction.pm10,
      no2: prediction.no2
    },
    {
      timestamp: meta?.timestamp ?? new Date().toISOString(),
      lat: meta?.lat ?? 12.9716,
      lon: meta?.lon ?? 77.5946,
      wind: meta?.wind
    }
  );
  const centroids = kMeans([vector]);
  return interpret(vector, centroids);
};
