import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const StatCard = ({ title, value, subtitle, accent }) => {
  return (
    <View style={[styles.card, { borderColor: accent || "#3b82f6" }]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.value, { color: accent || "#3b82f6" }]}>{value}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    padding: SPACING.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md
  },
  title: {
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    ...TYPOGRAPHY.caption
  },
  value: {
    ...TYPOGRAPHY.h2,
    marginBottom: 4
  },
  subtitle: {
    color: COLORS.textSecondary,
    ...TYPOGRAPHY.caption
  }
});

export default StatCard;
