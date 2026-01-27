import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { RISK_COLORS } from "../ui/aqiUX";

const LegendItem = ({ color, label }) => (
  <View style={styles.item}>
    <View style={[styles.swatch, { backgroundColor: color }]} />
    <Text style={styles.text}>{label}</Text>
  </View>
);

const Legend = () => {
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
    gap: 10,
    paddingTop: 6
  },
  item: { flexDirection: "row", alignItems: "center" },
  swatch: { width: 10, height: 10, borderRadius: 3, marginRight: 6 },
  text: { color: "#cbd5f5", fontSize: 12 }
});

export default Legend;

