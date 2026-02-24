import React, { useEffect, useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useAQStore } from "../state/useAQStore";
import { RISK_COLORS, SOURCE_ICONS, riskFromPM25 } from "../ui/aqiUX";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const HomeScreen = ({ userLocation }) => {
  const { prediction, sources, exposure, loading, lastUpdated } = useAQStore();

  useEffect(() => {
    // Only kick off initialization once we have a usable location object.
    if (!prediction && !loading && userLocation && userLocation.latitude != null && userLocation.longitude != null) {
      useAQStore.getState().initialize(userLocation);
    }
  }, [prediction, loading, userLocation]);

  const pm25 = prediction?.prediction?.pm25 ?? 0;
  const overall = useMemo(() => riskFromPM25(pm25), [pm25]);

  const status = overall === "GOOD" ? "LOW" : overall === "MODERATE" ? "MODERATE" : "HIGH";
  const statusEmoji = status === "LOW" ? "✔" : status === "MODERATE" ? "⚠" : "❌";
  const statusColor = status === "LOW" ? RISK_COLORS.GOOD : status === "MODERATE" ? RISK_COLORS.MODERATE : RISK_COLORS.VERY_HIGH;

  if (loading || !prediction) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={COLORS.primary} />
        <Text style={styles.muted}>Loading air quality…</Text>
      </View>
    );
  }

  const causePairs = (sources?.paired || []).slice().sort((a, b) => (b.prob || 0) - (a.prob || 0));
  const likelyCauses = causePairs.slice(0, 3).map((p) => p.label);
  const actions =
    status === "LOW"
      ? ["✅ Safe to go outdoors", "🪟 Open windows if you like", "🚶 Short walks are okay"]
      : status === "MODERATE"
        ? ["😷 Wear a mask if stepping out", "🚶 Take breaks outdoors", "👶 Children/elderly: avoid busy roads"]
        : ["🏠 Avoid long outdoor exposure", "😷 Mask if you must go out", "🏃 Skip outdoor workouts today"];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Air near you</Text>
      <Text style={styles.subheader}>Is it safe right now?</Text>

      <View style={[styles.statusCard, { backgroundColor: `${statusColor}20`, borderColor: statusColor }]}>
        <Text style={styles.statusTitle}>Air status</Text>
        <Text style={[styles.statusValue, { color: statusColor }]}>
          {statusEmoji} {status} <Text style={styles.locationBracket}>  [Goa]</Text>
        </Text>
        <Text style={styles.statusHint}>
          {status === "LOW"
            ? "Feels okay for most people."
            : status === "MODERATE"
              ? "May irritate lungs today."
              : "Air may feel harsh today."}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Likely causes near you</Text>
        <View style={styles.causesRow}>
          {(likelyCauses.length ? likelyCauses : ["traffic", "construction", "waste"]).slice(0, 3).map((c) => (
            <View key={c} style={styles.causePill}>
              <Text style={styles.causeIcon}>{SOURCE_ICONS[c] || SOURCE_ICONS.mixed}</Text>
              <Text style={styles.causeText}>{c === "waste" ? "Waste burning" : c === "mixed" ? "Mixed" : c[0].toUpperCase() + c.slice(1)}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>What should I do?</Text>
        {actions.map((a) => (
          <Text key={a} style={styles.bullet}>
            {a}
          </Text>
        ))}
        {exposure?.risk ? (
          <Text style={styles.note}>
            {exposure.risk === "LOW"
              ? "Tip: Short outdoor time is usually fine."
              : exposure.risk === "MEDIUM"
                ? "Tip: Take it easy outdoors."
                : "Tip: Keep outdoor time short today."}
          </Text>
        ) : null}
      </View>

      <Text style={styles.footer}>Updated {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : "—"}</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.lg },
  header: { color: COLORS.textPrimary, ...TYPOGRAPHY.h1, marginBottom: 4 },
  subheader: { color: COLORS.textSecondary, ...TYPOGRAPHY.body, marginBottom: SPACING.md },

  statusCard: {
    borderRadius: 16,
    padding: SPACING.lg,
    borderWidth: 2,
    marginBottom: SPACING.md
  },
  statusTitle: { color: COLORS.textSecondary, ...TYPOGRAPHY.caption },
  statusValue: { marginTop: 6, ...TYPOGRAPHY.h1, letterSpacing: 0.5 },
  statusHint: { color: COLORS.textSecondary, marginTop: 6, ...TYPOGRAPHY.body },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md
  },
  cardTitle: { color: COLORS.textPrimary, ...TYPOGRAPHY.h3, marginBottom: SPACING.sm },
  causesRow: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm },
  causePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 999
  },
  causeIcon: { marginRight: 8, fontSize: 16 },
  causeText: { color: COLORS.textPrimary, ...TYPOGRAPHY.body },

  bullet: { color: COLORS.textPrimary, ...TYPOGRAPHY.body, marginBottom: 6 },
  note: { color: COLORS.textSecondary, ...TYPOGRAPHY.caption, marginTop: SPACING.xs },
  footer: { color: COLORS.textMuted, ...TYPOGRAPHY.caption, marginTop: SPACING.sm, marginBottom: SPACING.xl },
  muted: { color: COLORS.textSecondary, ...TYPOGRAPHY.body, marginTop: SPACING.sm },
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.background },
  locationBracket: { fontSize: 14, fontWeight: "500", opacity: 0.8, color: "#000000" }
});

export default HomeScreen;
