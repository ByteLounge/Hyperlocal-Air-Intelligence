import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import MapView, { Marker, Circle } from "react-native-maps";
import { HOTSPOTS, BANGALORE_BOUNDS, DEFAULT_REGION } from "../constants/locations";
import { useAQStore } from "../state/useAQStore";
import Legend from "../components/Legend";
import { RISK_COLORS, SOURCE_ICONS, riskFromPM25 } from "../ui/aqiUX";

const clampRegion = (region) => {
  const lat = Math.min(Math.max(region.latitude, BANGALORE_BOUNDS.minLat), BANGALORE_BOUNDS.maxLat);
  const lon = Math.min(Math.max(region.longitude, BANGALORE_BOUNDS.minLon), BANGALORE_BOUNDS.maxLon);
  return { ...region, latitude: lat, longitude: lon };
};

const fillForRisk = (risk) => {
  const c = RISK_COLORS[risk] || "#94a3b8";
  // add alpha
  return `${c}55`;
};

const MapScreen = ({ userLocation }) => {
  const { stations, grid, sources, prediction } = useAQStore();
  const [region, setRegion] = React.useState(DEFAULT_REGION);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const dominant = sources?.dominant?.label || "mixed";
  const sourceIcon = SOURCE_ICONS[dominant] || SOURCE_ICONS.mixed;
  const overallRisk = useMemo(() => riskFromPM25(prediction?.prediction?.pm25 ?? 0), [prediction]);

  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFill}
        region={region}
        onRegionChangeComplete={(reg) => setRegion(clampRegion(reg))}
        showsUserLocation
        showsMyLocationButton
      >
        {grid.map((cell) => (
          <Circle
            key={cell.id}
            center={{ latitude: cell.latitude, longitude: cell.longitude }}
            radius={800}
            strokeColor="transparent"
            fillColor={fillForRisk(riskFromPM25(cell.intensity))}
          />
        ))}

        {stations.map((s) => (
          <Marker
            key={s.id}
            coordinate={{ latitude: s.lat, longitude: s.lon }}
            title={s.name}
            description={
              showAdvanced
                ? `PM2.5: ${s.history?.[s.history.length - 1]?.pm25 ?? "-"}`
                : `Air quality: ${riskFromPM25(s.history?.[s.history.length - 1]?.pm25 ?? 0).replace("_", " ")}`
            }
            pinColor="#22d3ee"
          />
        ))}

        {HOTSPOTS.map((h) => (
          <Marker
            key={h.id}
            coordinate={{ latitude: h.latitude, longitude: h.longitude }}
            title={`${sourceIcon} ${h.name}`}
            description={`Air quality: ${overallRisk.replace("_", " ")} • Likely: ${dominant}`}
            pinColor="#ef4444"
          />
        ))}

        {userLocation ? (
          <Marker
            coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
            title="You"
            description="AI-estimated location"
            pinColor="#22c55e"
          />
        ) : null}
      </MapView>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>Bangalore map · Colors show air quality</Text>
        <Legend />
        <Pressable onPress={() => setShowAdvanced((v) => !v)} style={styles.advancedBtn}>
          <Text style={styles.advancedText}>{showAdvanced ? "Hide advanced" : "Advanced info"}</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  banner: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    backgroundColor: "#0b1220cc",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2937"
  },
  bannerText: { color: "#e2e8f0", fontSize: 12, fontWeight: "700" },
  advancedBtn: { marginTop: 6 },
  advancedText: { color: "#93c5fd", fontWeight: "800", fontSize: 12 }
});

export default MapScreen;
