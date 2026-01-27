import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import HomeScreen from "./src/screens/HomeScreen";
import InsightsScreen from "./src/screens/InsightsScreen";
import MapScreen from "./src/screens/MapScreen";
import { useAQStore } from "./src/state/useAQStore";
import useUserLocation from "./src/hooks/useUserLocation";

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#0b1220",
    card: "#0f172a",
    text: "#e2e8f0",
    primary: "#3b82f6",
    border: "#1f2937"
  }
};

export default function App() {
  const { loading } = useAQStore();
  const { location, error: locError, loading: loadingLocation } = useUserLocation();

  // Location still resolving
  if (!location && (loading || loadingLocation)) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loading}>
          <ActivityIndicator color="#3b82f6" />
          <Text style={styles.text}>Getting your location…</Text>
          <StatusBar style="light" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // Location denied or unavailable after attempts
  if (!location && !loadingLocation) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loading}>
          <Text style={styles.text}>Location permission denied. Using city center.</Text>
          <StatusBar style="light" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: "#3b82f6",
            tabBarInactiveTintColor: "#94a3b8",
            tabBarStyle: { backgroundColor: "#0f172a", borderTopColor: "#1f2937" }
          }}
        >
          <Tab.Screen name="Home">{() => <HomeScreen userLocation={location} />}</Tab.Screen>
          <Tab.Screen name="Insights" component={InsightsScreen} />
          <Tab.Screen name="Map">{() => <MapScreen userLocation={location} />}</Tab.Screen>
        </Tab.Navigator>
        {locError ? (
          <View style={styles.banner}>
            <Text style={styles.text}>{locError}</Text>
          </View>
        ) : null}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: "#0b1220", alignItems: "center", justifyContent: "center" },
  text: { color: "#e2e8f0", marginTop: 8 },
  banner: {
    position: "absolute",
    bottom: 10,
    alignSelf: "center",
    backgroundColor: "#111827",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2937"
  }
});
