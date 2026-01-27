import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useAQStore } from "../state/useAQStore";
import TrendChart from "../components/TrendChart";
import SourceChips from "../components/SourceChips";
import PollutantGauge from "../components/PollutantGauge";
import { RISK_COLORS, riskFromNO2, riskFromPM10, riskFromPM25 } from "../ui/aqiUX";

const buildTrend = (stations, key) => {
  const first = stations?.[0];
  if (!first || !first.history) return [];
  return first.history.slice(-6).map((row, idx) => ({ value: row[key], idx }));
};

const InsightsScreen = () => {
  const { stations, sources, prediction } = useAQStore();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const pm25Trend = buildTrend(stations, "pm25");
  const pm10Trend = buildTrend(stations, "pm10");

  const pm25 = prediction?.prediction?.pm25 ?? 0;
  const pm10 = prediction?.prediction?.pm10 ?? 0;
  const no2 = prediction?.prediction?.no2 ?? 0;

  const pm25Level = riskFromPM25(pm25);
  const pm10Level = riskFromPM10(pm10);
  const no2Level = riskFromNO2(no2);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Details & Tips</Text>
      <Text style={styles.subheader}>Simple breakdown of what’s affecting the air</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Likely pollution sources</Text>
        <SourceChips pairs={sources?.paired || []} />
        <Text style={styles.caption}>These are best-guess probabilities (not absolutes).</Text>
      </View>

      <PollutantGauge
        title="Fine dust (PM2.5)"
        level={pm25Level === "GOOD" ? "LOW" : pm25Level === "MODERATE" ? "MODERATE" : "HIGH"}
        color={RISK_COLORS[pm25Level] || "#94a3b8"}
        description={
          pm25Level === "GOOD"
            ? "Low levels — generally okay for outdoor activities."
            : pm25Level === "MODERATE"
              ? "Moderate — most people are fine; sensitive groups take breaks."
              : pm25Level === "HIGH"
                ? "High — may irritate lungs; reduce long outdoor time."
                : "Very high — avoid long outdoor activity."
        }
        valueLabel="PM2.5"
        value={pm25}
        showValue={showAdvanced}
      />

      <PollutantGauge
        title="Coarse dust (PM10)"
        level={pm10Level}
        color={pm10Level === "LOW" ? "#22c55e" : pm10Level === "MODERATE" ? "#fbbf24" : "#f97316"}
        description={
          pm10Level === "LOW"
            ? "Low dust — comfortable for most."
            : pm10Level === "MODERATE"
              ? "Some dust — masks help on busy roads."
              : "High dust — common near construction and traffic corridors."
        }
        valueLabel="PM10"
        value={pm10}
        showValue={showAdvanced}
      />

      <PollutantGauge
        title="Traffic gas (NO₂)"
        level={no2Level}
        color={no2Level === "LOW" ? "#22c55e" : no2Level === "MODERATE" ? "#fbbf24" : "#ef4444"}
        description={
          no2Level === "LOW"
            ? "Low traffic pollution signal."
            : no2Level === "MODERATE"
              ? "Moderate traffic signal — avoid long waits at junctions."
              : "High traffic signal — reduce time near major roads."
        }
        valueLabel="NO₂"
        value={no2}
        showValue={showAdvanced}
      />

      <View style={styles.card}>
        <Text style={styles.label}>Last few hours (trend)</Text>
        <TrendChart data={pm25Trend} color={RISK_COLORS[pm25Level] || "#22c55e"} label="PM2.5 trend" />
        <View style={styles.spacer} />
        <TrendChart data={pm10Trend} color="#a855f7" label="PM10 trend" />
        <Text style={styles.caption}>If the line is rising, air may worsen soon.</Text>
      </View>

      <View style={styles.card}>
        <Pressable onPress={() => setShowAdvanced((v) => !v)}>
          <Text style={styles.advanced}>{showAdvanced ? "Hide advanced info" : "Show advanced info"}</Text>
        </Pressable>
        {showAdvanced ? (
          <>
            <Text style={styles.label}>Model signals (advanced)</Text>
            <Text style={styles.meta}>PM2.5 / PM10: {(pm25 / Math.max(pm10 || 1, 1)).toFixed(2)}</Text>
            <Text style={styles.meta}>PM2.5 / NO₂: {(pm25 / Math.max(no2 || 1, 1)).toFixed(2)}</Text>
            <Text style={styles.caption}>
              More PM10 vs PM2.5 often suggests dust; higher NO₂ often suggests traffic. These are heuristics for explainability.
            </Text>
          </>
        ) : null}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1220", padding: 16 },
  header: { color: "#e2e8f0", fontSize: 20, fontWeight: "700", marginBottom: 6 },
  subheader: { color: "#94a3b8", marginBottom: 16 },
  card: { backgroundColor: "#0f172a", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#1f2937", marginBottom: 14 },
  label: { color: "#cbd5f5", fontWeight: "600", marginBottom: 8 },
  caption: { color: "#94a3b8", fontSize: 12, marginTop: 6 },
  meta: { color: "#e2e8f0", fontSize: 14, marginBottom: 4 },
  advanced: { color: "#93c5fd", fontWeight: "800" },
  spacer: { height: 8 }
});

export default InsightsScreen;
