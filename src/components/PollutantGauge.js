import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const BAR_BG = "#e5e7eb";

const PollutantGauge = ({ title, level, description, color, valueLabel, value, showValue }) => {
  const widthPct = level === "LOW" ? 33 : level === "MODERATE" ? 66 : 100;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.title}>{title}</Text>
        <Text style={[styles.level, { color }]}>{level}</Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.fill, { width: `${widthPct}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.desc}>{description}</Text>
      {showValue ? <Text style={styles.value}>{valueLabel}: {value}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, borderRadius: 14, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: SPACING.sm },
  title: { color: COLORS.textPrimary, ...TYPOGRAPHY.h3 },
  level: { fontWeight: "800" },
  bar: { height: 10, backgroundColor: BAR_BG, borderRadius: 6, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 6 },
  desc: { color: COLORS.textSecondary, marginTop: SPACING.sm, lineHeight: 18, ...TYPOGRAPHY.body },
  value: { color: COLORS.textMuted, marginTop: SPACING.xs, ...TYPOGRAPHY.caption }
});

export default PollutantGauge;

