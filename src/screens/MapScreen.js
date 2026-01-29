import React, { useMemo, useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, TextInput, ActivityIndicator } from "react-native";
import MapView, { Marker, Circle } from "react-native-maps";
import { DEFAULT_REGION } from "../constants/locations";
import { useAQStore } from "../state/useAQStore";
import Legend from "../components/Legend";
import { RISK_COLORS, SOURCE_ICONS, riskFromPM25 } from "../ui/aqiUX";
import { COLORS, SPACING, TYPOGRAPHY } from "../ui/theme";

const fillForRisk = (risk) => {
  const c = RISK_COLORS[risk] || "#94a3b8";
  // add alpha
  return `${c}55`;
};

const isInIndia = (lat, lon) => lat >= 6 && lat <= 37.5 && lon >= 68 && lon <= 97.5;

const MapScreen = ({ userLocation }) => {
  const { stations, grid, sources, prediction, dataSource, dataSourceNote } = useAQStore();
  const mapRef = React.useRef(null);
  const [region, setRegion] = React.useState(DEFAULT_REGION);
  
  // Debounce state: searchText is what user types, debouncedText triggers API
  const [searchText, setSearchText] = useState("");
  const [debouncedText, setDebouncedText] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(""); // Inline error message
  const [selectedStation, setSelectedStation] = useState(null);
  const [activeCity, setActiveCity] = useState(null);
  const [lastSearchedCity, setLastSearchedCity] = useState("");

  const dominant = sources?.dominant?.label || "mixed";
  const sourceIcon = SOURCE_ICONS[dominant] || SOURCE_ICONS.mixed;
  const overallRisk = useMemo(() => riskFromPM25(prediction?.prediction?.pm25 ?? 0), [prediction]);
  
  // Smart heatmap rendering: show heatmap only when zoomed in enough (latitudeDelta < 0.5)
  const showHeatmapDetail = region?.latitudeDelta < 0.5;
  const showStations = region?.latitudeDelta < 1.0;
  
  const circleRadius = useMemo(() => {
    // Scale overlay radius with zoom level for city-focused view
    const km = Math.max(2, Math.min(30, (region?.latitudeDelta || 1) * 2));
    return Math.round(km * 1000);
  }, [region]);

  // Debounce effect: delay API call until user stops typing
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedText(searchText.trim());
    }, 500);

    return () => clearTimeout(handler);
  }, [searchText]);

  // Trigger search only when debounced text changes and is valid
  useEffect(() => {
    if (!debouncedText || debouncedText.length < 3) {
      return;
    }

    // Ignore if searching the same city again
    if (debouncedText === lastSearchedCity) {
      return;
    }

    searchAndFocusCity(debouncedText);
  }, [debouncedText, lastSearchedCity]);

  // Separate function to handle the actual search logic
  const searchAndFocusCity = async (query) => {
    setSearching(true);
    setSearchError(""); // Clear previous errors
    setSelectedStation(null);

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query
      )}&countrycodes=in&limit=1`;

      const res = await fetch(url, {
        headers: {
          "User-Agent": "HyperlocalAQI-Hackathon/1.0",
          "Accept": "application/json"
        }
      });

      // Validate content-type before JSON parsing
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.warn("Invalid response content-type:", contentType);
        setSearchError("Search service returned invalid data");
        return;
      }

      if (!res.ok) {
        console.warn("Nominatim search failed:", res.status);
        setSearchError("Search service unavailable. Try again.");
        return;
      }

      let json;
      try {
        json = await res.json();
      } catch (parseErr) {
        console.warn("JSON parse error:", parseErr);
        setSearchError("Failed to parse search results");
        return;
      }

      const hit = json?.[0];

      if (!hit) {
        console.log("No results found for:", query);
        setSearchError(`No city found for "${query}"`);
        return;
      }

      // Safely extract latitude and longitude
      const latitude = Number(hit.lat);
      const longitude = Number(hit.lon);

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        console.warn("Invalid coordinates:", { latitude, longitude });
        setSearchError("Invalid coordinates. Try another city.");
        return;
      }

      // Validate location is in India
      if (!isInIndia(latitude, longitude)) {
        console.log("Location outside India:", { latitude, longitude });
        setSearchError("Location must be within India");
        return;
      }

      // City-focused zoom level
      const nextRegion = {
        latitude,
        longitude,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15
      };

      // Smoothly animate map to city
      if (mapRef.current) {
        mapRef.current.animateToRegion(nextRegion, 1000);
      } else {
        setRegion(nextRegion);
      }

      const cityName = hit.display_name || query;
      setActiveCity(cityName);
      setLastSearchedCity(debouncedText);
      setSearchText("");
      setSearchError(""); // Clear error on success

      // Fetch air quality for this city and render heatmap/AQI
      await useAQStore.getState().initialize({ latitude, longitude });
      console.log("Search successful for:", cityName);
    } catch (error) {
      console.warn("Search error:", error);
      setSearchError("Search unavailable. Check your connection.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        region={region}
        onRegionChangeComplete={(reg) => setRegion(reg)}
        showsUserLocation
        showsMyLocationButton
        onPress={() => setSelectedStation(null)}
      >
        {/* Heatmap grid – render only when zoomed in */}
        {showHeatmapDetail &&
          grid.map((cell) => (
            <Circle
              key={cell.id}
              center={{ latitude: cell.latitude, longitude: cell.longitude }}
              radius={circleRadius}
              strokeColor="transparent"
              fillColor={fillForRisk(riskFromPM25(cell.intensity))}
            />
          ))}

        {/* Monitoring stations – render only when zoomed in enough */}
        {showStations &&
          stations.map((s) => (
            <Marker
              key={s.id}
              coordinate={{ latitude: s.lat, longitude: s.lon }}
              title={s.name}
              description="Tap to view details"
              pinColor="#0ea5e9"
              onPress={() => setSelectedStation(s)}
            />
          ))}

        {/* User location marker */}
        {userLocation ? (
          <Marker
            coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
            title="You"
            description="Your location"
            pinColor="#22c55e"
          />
        ) : null}
      </MapView>

      {/* Bottom floating search bar */}
      <View style={styles.bottomSearchContainer}>
        <View style={styles.searchBar}>
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search city / district / state"
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            editable={!searching}
          />
          <Pressable
            style={[styles.searchBtn, searching && styles.searchBtnDisabled]}
            accessibilityRole="button"
            disabled={searching}
          >
            {searching ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={styles.searchBtnText}>Search</Text>
            )}
          </Pressable>
        </View>

        {/* Data source indicator from store */}
        {activeCity && dataSource && (
          <View style={styles.dataSourceHint}>
            <Text style={styles.dataSourceText}>
              Showing air quality for <Text style={styles.dataSourceBold}>{activeCity}</Text>
            </Text>
            {dataSource !== "openaq" && (
              <Text style={styles.dataSourceTime}>
                Source: {dataSource === "cache" ? "Recent data" : dataSource === "static" ? "Best estimate" : "Local data"}
              </Text>
            )}
            {dataSourceNote && <Text style={styles.dataSourceNote}>{dataSourceNote}</Text>}
          </View>
        )}

        {/* Inline search error message */}
        {searchError && (
          <View style={styles.errorHint}>
            <Text style={styles.errorText}>⚠️ {searchError}</Text>
          </View>
        )}
      </View>

      {/* Legend box – top right */}
      <View style={styles.legendBox}>
        <Text style={styles.legendTitle}>Map colors</Text>
        <Legend variant="simple" />
        <Text style={styles.legendHint}>
          {sourceIcon} Likely cause: {dominant}
        </Text>
        <Text style={styles.legendMeta}>Overall: {overallRisk.replace("_", " ")}</Text>
        <Text style={styles.zoomHint}>
          {showHeatmapDetail ? "✓ Heatmap active" : "Zoom in to see heatmap"}
        </Text>
      </View>

      {/* Station detail card */}
      {selectedStation ? (
        <View style={styles.stationCard}>
          <Text style={styles.stationTitle}>{selectedStation.name}</Text>
          <Text style={styles.stationSub}>
            Status:{" "}
            {riskFromPM25(selectedStation.history?.[selectedStation.history.length - 1]?.pm25 ?? 0).replace(
              "_",
              " "
            )}
          </Text>
          <Text style={styles.stationHint}>Pollutant levels:</Text>
          <Text style={styles.stationMeta}>
            PM2.5: {selectedStation.history?.[selectedStation.history.length - 1]?.pm25 ?? "-"} µg/m³
          </Text>
          <Text style={styles.stationMeta}>
            PM10: {selectedStation.history?.[selectedStation.history.length - 1]?.pm10 ?? "-"} µg/m³
          </Text>
          <Text style={styles.stationMeta}>
            NO₂: {selectedStation.history?.[selectedStation.history.length - 1]?.no2 ?? "-"} ppb
          </Text>
          <Pressable onPress={() => setSelectedStation(null)} style={styles.closeBtn} accessibilityRole="button">
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  
  /* Bottom floating search bar */
  bottomSearchContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
    paddingTop: SPACING.md,
    backgroundColor: "rgba(0,0,0,0.1)"
  },
  
  searchBar: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5
  },
  
  searchInput: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    color: COLORS.textPrimary,
    fontSize: 14
  },
  
  searchBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    justifyContent: "center",
    alignItems: "center"
  },
  
  searchBtnDisabled: {
    opacity: 0.7
  },
  
  searchBtnText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 12
  },
  
  dataSourceHint: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    backgroundColor: "rgba(248, 250, 252, 0.95)",
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
    borderRadius: 6
  },
  
  dataSourceText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    lineHeight: 16
  },
  
  dataSourceBold: {
    fontWeight: "700",
    color: COLORS.textPrimary
  },
  
  dataSourceTime: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2
  },
  
  dataSourceNote: {
    color: COLORS.primary,
    fontSize: 10,
    marginTop: 4,
    fontWeight: "500",
    fontStyle: "italic"
  },

  errorHint: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderLeftWidth: 3,
    borderLeftColor: "#ef4444",
    borderRadius: 6
  },

  errorText: {
    color: "#dc2626",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500"
  },

  /* Legend box – top right */
  legendBox: {
    position: "absolute",
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: "rgba(248, 250, 252, 0.95)",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.md,
    maxWidth: 200,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 3
  },
  
  legendTitle: {
    color: COLORS.textPrimary,
    ...TYPOGRAPHY.h3,
    marginBottom: 6
  },
  
  legendHint: {
    color: COLORS.textSecondary,
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.xs,
    textTransform: "capitalize"
  },
  
  legendMeta: {
    color: COLORS.textMuted,
    ...TYPOGRAPHY.caption,
    marginTop: 4
  },
  
  zoomHint: {
    color: COLORS.primary,
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.xs,
    fontWeight: "600"
  },

  /* Station detail card */
  stationCard: {
    position: "absolute",
    top: SPACING.md,
    left: SPACING.md,
    right: 220,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.md,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5
  },
  
  stationTitle: {
    color: COLORS.textPrimary,
    ...TYPOGRAPHY.h2
  },
  
  stationSub: {
    color: COLORS.textSecondary,
    ...TYPOGRAPHY.body,
    marginTop: 2
  },
  
  stationHint: {
    color: COLORS.textMuted,
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.xs
  },
  
  stationMeta: {
    color: COLORS.textPrimary,
    ...TYPOGRAPHY.body,
    marginTop: 4,
    fontSize: 13
  },
  
  closeBtn: {
    marginTop: SPACING.sm,
    alignSelf: "flex-start"
  },
  
  closeText: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: 12
  }
});

export default MapScreen;
