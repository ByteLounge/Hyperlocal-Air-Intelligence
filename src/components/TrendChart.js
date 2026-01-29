import React, { useMemo, useState } from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import Svg, { Polyline, Circle, G } from "react-native-svg";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const TrendChart = ({ data = [], color = "#22c55e", label, caption, rangeLabel = "Last few hours" }) => {
  const safeData = data || [];
  const [showTip, setShowTip] = useState(false);
  const values = useMemo(() => safeData.map((d) => d.value), [safeData]);
  if (safeData.length === 0) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const width = 280;
  const height = 120;

  const points = safeData.map((d, idx) => {
    const x = (idx / Math.max(safeData.length - 1, 1)) * width;
    const y = height - ((d.value - min) / Math.max(max - min, 1)) * height;
    return `${x},${y}`;
  });

  const lastPoint = points.length ? points.at(-1).split(",").map(Number) : [0, 0];
  const lastValue = values.at(-1);

  return (
    <View>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable onPress={() => setShowTip((v) => !v)} accessibilityRole="button">
        <Svg width={width} height={height}>
          <G>
            <Polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth="2.5" />
            <Circle cx={lastPoint[0]} cy={lastPoint[1]} r="4" fill={color} />
          </G>
        </Svg>
      </Pressable>
      {showTip ? (
        <Text style={styles.tip}>
          Tap again to hide • Latest: {lastValue}
        </Text>
      ) : null}
      <View style={styles.axis}>
        <Text style={styles.axisLabel}>{rangeLabel}</Text>
        <Text style={styles.axisLabel}>Tap for details</Text>
      </View>
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  label: { color: COLORS.textPrimary, marginBottom: SPACING.xs, ...TYPOGRAPHY.h3 },
  axis: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.xs
  },
  axisLabel: { color: COLORS.textSecondary, ...TYPOGRAPHY.caption },
  caption: { color: COLORS.textSecondary, marginTop: SPACING.xs, ...TYPOGRAPHY.caption },
  tip: { color: COLORS.textMuted, marginTop: SPACING.xs, ...TYPOGRAPHY.caption }
});

export default TrendChart;
