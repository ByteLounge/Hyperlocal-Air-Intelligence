import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable } from "react-native";
import { useAQStore } from "../state/useAQStore";
import SourceChips from "../components/SourceChips";
import Legend from "../components/Legend";
import { RISK_COLORS, SOURCE_ICONS, adviceForRisk, headlineForRisk, riskFromPM25 } from "../ui/aqiUX";

const HomeScreen = ({ userLocation }) => {
  const { prediction, sources, exposure, insights, loading, lastUpdated } = useAQStore();
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    // Only kick off initialization once we have a usable location object.
    if (!prediction && !loading && userLocation && userLocation.latitude != null && userLocation.longitude != null) {
      useAQStore.getState().initialize(userLocation);
    }
  }, [prediction, loading, userLocation]);

  if (loading || !prediction) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#3b82f6" />
        <Text style={styles.label}>Loading air quality data…</Text>
      </View>
    );
  }

  const pm25 = prediction.prediction.pm25;
  const pm10 = prediction.prediction.pm10;
  const no2 = prediction.prediction.no2;

  const overall = useMemo(() => riskFromPM25(pm25), [pm25]);
  const overallColor = RISK_COLORS[overall] || "#94a3b8";
  const dominant = sources?.dominant?.label || "mixed";
  const icon = SOURCE_ICONS[dominant] || SOURCE_ICONS.mixed;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Bangalore Air Quality</Text>

      <View style={[styles.hero, { borderColor: overallColor }]}>
        <Text style={styles.heroTitle}>Overall air quality</Text>
        <Text style={[styles.heroValue, { color: overallColor }]}>{overall.replace("_", " ")}</Text>
        <Text style={styles.heroSubtitle}>{headlineForRisk(overall)}</Text>
        <Text style={styles.heroAdvice}>{adviceForRisk(overall)}</Text>
        <Legend />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Likely main cause nearby</Text>
        <Text style={styles.sourceText}>
          {icon} {dominant}
        </Text>
        <SourceChips pairs={sources?.paired || []} />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Next hour guidance</Text>
        <Text style={[styles.risk, exposure?.risk === "HIGH" ? styles.high : exposure?.risk === "MEDIUM" ? styles.medium : styles.low]}>
          {exposure?.risk === "LOW"
            ? "Safe for most"
            : exposure?.risk === "MEDIUM"
              ? "Take it easy outdoors"
              : "Avoid long outdoor time"}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>What you can do</Text>
        {insights?.recommendations?.map((r) => (
          <View key={r.text} style={styles.insight}>
            <Text style={styles.insightText}>{r.text}</Text>
            <Text style={styles.reason}>{r.reason}</Text>
          </View>
        ))}
      </View>

      <Pressable onPress={() => setShowAdvanced((v) => !v)} style={styles.advancedBtn}>
        <Text style={styles.advancedText}>{showAdvanced ? "Hide advanced info" : "Show advanced info"}</Text>
      </Pressable>

      {showAdvanced ? (
        <View style={styles.advancedCard}>
          <Text style={styles.advancedTitle}>Advanced (numbers)</Text>
          <Text style={styles.advancedLine}>PM2.5: {pm25}</Text>
          <Text style={styles.advancedLine}>PM10: {pm10}</Text>
          <Text style={styles.advancedLine}>NO₂: {no2}</Text>
          <Text style={styles.advancedLine}>Model confidence: {prediction?.confidence?.toUpperCase()}</Text>
        </View>
      ) : null}

      <Text style={styles.footer}>Updated: {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : "—"}</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1220", padding: 16 },
  header: { color: "#e2e8f0", fontSize: 20, fontWeight: "700", marginBottom: 4 },
  subheader: { color: "#94a3b8", marginBottom: 12 },
  hero: {
    backgroundColor: "#0f172a",
    padding: 14,
    borderRadius: 14,
    borderWidth: 2,
    marginTop: 8,
    marginBottom: 12
  },
  heroTitle: { color: "#cbd5f5", fontSize: 13, marginBottom: 6 },
  heroValue: { fontSize: 36, fontWeight: "800", letterSpacing: 0.5 },
  heroSubtitle: { color: "#e2e8f0", marginTop: 6, fontSize: 14, fontWeight: "600" },
  heroAdvice: { color: "#94a3b8", marginTop: 6, fontSize: 13, lineHeight: 18 },
  section: { marginVertical: 12 },
  label: { color: "#cbd5f5", fontSize: 13, marginBottom: 6 },
  sourceText: { color: "#e2e8f0", fontSize: 16, fontWeight: "700", marginBottom: 6, textTransform: "capitalize" },
  risk: { fontSize: 20, fontWeight: "700" },
  high: { color: "#ef4444" },
  medium: { color: "#fbbf24" },
  low: { color: "#22c55e" },
  insight: { backgroundColor: "#111827", padding: 10, borderRadius: 10, borderWidth: 1, borderColor: "#1f2937", marginBottom: 8 },
  insightText: { color: "#e2e8f0", fontWeight: "600" },
  reason: { color: "#94a3b8", fontSize: 12, marginTop: 4 },
  advancedBtn: { marginTop: 8, paddingVertical: 10 },
  advancedText: { color: "#93c5fd", fontWeight: "700" },
  advancedCard: { backgroundColor: "#0f172a", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#1f2937" },
  advancedTitle: { color: "#cbd5f5", fontWeight: "700", marginBottom: 6 },
  advancedLine: { color: "#94a3b8", marginBottom: 2 },
  footer: { color: "#475569", marginTop: 16, fontSize: 12 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0b1220" }
});

export default HomeScreen;
