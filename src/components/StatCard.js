import React from "react";
import { View, Text, StyleSheet } from "react-native";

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
    backgroundColor: "#0f172a",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3b82f6",
    marginBottom: 12
  },
  title: {
    color: "#cbd5f5",
    fontSize: 12,
    marginBottom: 6
  },
  value: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: 12
  }
});

export default StatCard;
