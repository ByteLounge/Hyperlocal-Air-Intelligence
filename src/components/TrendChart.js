import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Polyline, Circle, G, Text as SvgText } from "react-native-svg";

const TrendChart = ({ data = [], color = "#22c55e", label }) => {
  if (!data || data.length === 0) return null;
  const values = data.map((d) => d.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const width = 260;
  const height = 120;

  const points = data.map((d, idx) => {
    const x = (idx / Math.max(data.length - 1, 1)) * width;
    const y = height - ((d.value - min) / Math.max(max - min, 1)) * height;
    return `${x},${y}`;
  });

  const lastPoint = points.length ? points[points.length - 1].split(",").map(Number) : [0, 0];

  return (
    <View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Svg width={width} height={height}>
        <G>
          <Polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth="2" />
          <Circle cx={lastPoint[0]} cy={lastPoint[1]} r="4" fill={color} />
          <SvgText x={lastPoint[0] - 12} y={lastPoint[1] - 8} fill="#cbd5f5" fontSize="10">
            {values[values.length - 1]}
          </SvgText>
        </G>
      </Svg>
      <View style={styles.axis}>
        <Text style={styles.axisLabel}>now</Text>
        <Text style={styles.axisLabel}>-3h</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  label: { color: "#cbd5f5", marginBottom: 6, fontWeight: "600" },
  axis: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4
  },
  axisLabel: { color: "#94a3b8", fontSize: 10 }
});

export default TrendChart;
