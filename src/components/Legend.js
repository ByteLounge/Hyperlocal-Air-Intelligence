import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { RISK_COLORS } from "../ui/aqiUX";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const LegendItem = ({ color, label }) => (
  <View style={styles.item}>
    <View style={[styles.swatch, { backgroundColor: color }]} />
    <Text style={styles.text}>{label}</Text>
  </View>
);

const Legend = ({ variant = "detailed" }) => {
  // Map-friendly, non-technical labels.
  if (variant === "simple") {
    return (
      <View style={styles.container}>
        <LegendItem color={RISK_COLORS.GOOD} label="Safe" />
        <LegendItem color={RISK_COLORS.MODERATE} label="Caution" />
        <LegendItem color={RISK_COLORS.VERY_HIGH} label="Unsafe" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LegendItem color={RISK_COLORS.GOOD} label="Good" />
      <LegendItem color={RISK_COLORS.MODERATE} label="Moderate" />
      <LegendItem color={RISK_COLORS.HIGH} label="High" />
      <LegendItem color={RISK_COLORS.VERY_HIGH} label="Very high" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    paddingTop: SPACING.xs
  },
  item: { flexDirection: "row", alignItems: "center" },
  swatch: { width: 10, height: 10, borderRadius: 3, marginRight: 6 },
  text: { color: COLORS.textSecondary, ...TYPOGRAPHY.caption }
});

export default Legend;

