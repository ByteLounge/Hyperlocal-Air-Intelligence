import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const COLOR_BY_LABEL = {
  traffic: "#f97316",
  construction: "#22c55e",
  waste: "#e11d48",
  other: "#64748b"
};

const polarToCartesian = (cx, cy, r, angleDeg) => {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180.0;
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
};

const describeArc = (cx, cy, r, startAngle, endAngle) => {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
};

const normalizeSlices = (pairs = []) => {
  const base = (pairs || [])
    .filter((p) => p && p.label && typeof p.prob === "number")
    .map((p) => ({ label: p.label, value: Math.max(0, p.prob) }));

  const total = base.reduce((s, a) => s + a.value, 0);
  const clamped = total > 0 ? base.map((b) => ({ ...b, value: b.value / total })) : [];

  const known = clamped
    .filter((s) => ["traffic", "construction", "waste"].includes(s.label))
    .reduce((s, a) => s + a.value, 0);
  const other = Math.max(0, 1 - known);

  const merged = [
    { label: "traffic", value: clamped.find((s) => s.label === "traffic")?.value ?? 0 },
    { label: "construction", value: clamped.find((s) => s.label === "construction")?.value ?? 0 },
    { label: "waste", value: clamped.find((s) => s.label === "waste")?.value ?? 0 },
    { label: "other", value: other }
  ].filter((s) => s.value > 0.001);

  return merged;
};

const prettyLabel = (k) => (k === "waste" ? "Waste burning" : k === "other" ? "Other" : k[0].toUpperCase() + k.slice(1));

const CausePieChart = ({ pairs = [] }) => {
  const [selected, setSelected] = useState(null);
  const slices = useMemo(() => normalizeSlices(pairs), [pairs]);

  const size = 170;
  const r = 70;
  const cx = size / 2;
  const cy = size / 2;

  let angle = 0;

  return (
    <View>
      <Pressable onPress={() => setSelected(null)} accessibilityRole="button">
        <Svg width={size} height={size}>
          <G>
            {slices.map((s) => {
              const start = angle;
              const sweep = s.value * 360;
              const end = angle + sweep;
              angle = end;
              const fill = COLOR_BY_LABEL[s.label] || COLOR_BY_LABEL.other;
              return (
                <Path
                  key={s.label}
                  d={describeArc(cx, cy, r, start, end)}
                  fill={fill}
                  opacity={selected && selected !== s.label ? 0.35 : 1}
                  onPress={() => setSelected((cur) => (cur === s.label ? null : s.label))}
                />
              );
            })}
          </G>
        </Svg>
      </Pressable>

      <View style={styles.legend}>
        {slices.map((s) => (
          <Pressable key={s.label} onPress={() => setSelected((cur) => (cur === s.label ? null : s.label))} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: COLOR_BY_LABEL[s.label] || COLOR_BY_LABEL.other }]} />
            <Text style={styles.legendText}>{prettyLabel(s.label)}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.tip}>
        {selected
          ? `${prettyLabel(selected)} • ${(Math.round((slices.find((s) => s.label === selected)?.value ?? 0) * 100) || 0)}%`
          : "Tap a color to see details"}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  legend: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm, justifyContent: "center", marginTop: SPACING.sm },
  legendItem: { flexDirection: "row", alignItems: "center", paddingVertical: 2, paddingHorizontal: 4, borderRadius: 8 },
  swatch: { width: 10, height: 10, borderRadius: 3, marginRight: 6 },
  legendText: { color: COLORS.textSecondary, ...TYPOGRAPHY.caption },
  tip: { marginTop: SPACING.sm, textAlign: "center", color: COLORS.textMuted, ...TYPOGRAPHY.caption }
});

export default CausePieChart;

