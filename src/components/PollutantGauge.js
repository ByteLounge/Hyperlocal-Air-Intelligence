import React from "react";
import { View, Text, StyleSheet } from "react-native";

const BAR_BG = "#111827";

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
  card: { backgroundColor: "#0f172a", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: "#1f2937", marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 },
  title: { color: "#e2e8f0", fontWeight: "700" },
  level: { fontWeight: "800" },
  bar: { height: 10, backgroundColor: BAR_BG, borderRadius: 6, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 6 },
  desc: { color: "#94a3b8", marginTop: 8, lineHeight: 18 },
  value: { color: "#cbd5f5", marginTop: 6, fontSize: 12 }
});

export default PollutantGauge;

