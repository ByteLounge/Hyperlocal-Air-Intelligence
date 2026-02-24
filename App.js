import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";
import HomeScreen from "./src/screens/HomeScreen";
import InsightsScreen from "./src/screens/InsightsScreen";
import MapScreen from "./src/screens/MapScreen";
import CommunityScreen from "./src/screens/CommunityScreen";
import ActionScreen from "./src/screens/ActionScreen";
import { useAQStore } from "./src/state/useAQStore";
import useUserLocation from "./src/hooks/useUserLocation";
import { COLORS } from "./src/ui/theme";

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.background,
    card: COLORS.card,
    text: COLORS.textPrimary,
    primary: COLORS.primary,
    border: COLORS.border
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
          <ActivityIndicator color={COLORS.primary} />
          <Text style={styles.text}>Getting your location…</Text>
          <StatusBar style="dark" />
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
          <StatusBar style="dark" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="dark" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textSecondary,
            tabBarStyle: { backgroundColor: COLORS.card, borderTopColor: COLORS.border },
            tabBarIcon: ({ color, size }) => {
              let iconName;
              if (route.name === "Home") {
                iconName = "home";
              } else if (route.name === "Insights") {
                iconName = "analytics";
              } else if (route.name === "Map") {
                iconName = "map";
              } else if (route.name === "Community") {
                iconName = "people";
              } else if (route.name === "Action") {
                iconName = "alert-circle";
              }
              return <Ionicons name={iconName} size={size} color={color} />;
            }
          })}
        >
          <Tab.Screen name="Home">{() => <HomeScreen userLocation={location} />}</Tab.Screen>
          <Tab.Screen name="Insights" component={InsightsScreen} />
          <Tab.Screen name="Map">{() => <MapScreen userLocation={location} />}</Tab.Screen>
          <Tab.Screen name="Community" component={CommunityScreen} />
          <Tab.Screen name="Action" component={ActionScreen} />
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
  loading: { flex: 1, backgroundColor: COLORS.background, alignItems: "center", justifyContent: "center" },
  text: { color: COLORS.textPrimary, marginTop: 8 },
  banner: {
    position: "absolute",
    bottom: 10,
    alignSelf: "center",
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border
  }
});
