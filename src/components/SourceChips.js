import React from "react";
import { View, Text, StyleSheet } from "react-native";

const COLORS = {
  traffic: "#f97316",
  construction: "#22c55e",
  waste: "#e11d48",
  mixed: "#64748b"
};

const SourceChips = ({ pairs = [] }) => {
  return (
    <View style={styles.container}>
      {pairs.map((p) => (
        <View key={p.label} style={[styles.chip, { borderColor: COLORS[p.label] || "#64748b" }]}>
          <View style={[styles.dot, { backgroundColor: COLORS[p.label] || "#64748b" }]} />
          <Text style={styles.text}>
            {p.label} · {(p.prob * 100).toFixed(0)}%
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
    gap: 8,
    marginVertical: 8
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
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
    color: "#e2e8f0",
    fontSize: 12
  }
});

export default SourceChips;
