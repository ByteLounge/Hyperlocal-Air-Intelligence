import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS as THEME_COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const COLORS = {
  traffic: "#f97316",
  construction: "#22c55e",
  waste: "#e11d48",
  mixed: "#64748b"
};

const SourceChips = ({ pairs = [], showPercent = true }) => {
  return (
    <View style={styles.container}>
      {pairs.map((p) => (
        <View key={p.label} style={[styles.chip, { borderColor: COLORS[p.label] || "#64748b" }]}>
          <View style={[styles.dot, { backgroundColor: COLORS[p.label] || "#64748b" }]} />
          <Text style={styles.text}>
            {p.label}
            {showPercent ? ` · ${(p.prob * 100).toFixed(0)}%` : ""}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
    marginVertical: SPACING.sm
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    borderWidth: 1
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6
  },
  text: {
    color: THEME_COLORS.textPrimary,
    ...TYPOGRAPHY.caption
  }
});

export default SourceChips;
