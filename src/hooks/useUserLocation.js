import { useEffect, useState, useCallback } from "react";
import * as Location from "expo-location";

/**
 * Small hook that owns foreground location permission + current coordinate
 * for Bangalore-only inference. It never throws: consumers always get either
 * a best-effort location or an explanatory error string.
 */
export const useUserLocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const resolveToCityCenter = () => {
    // Graceful fallback for denied permission or GPS failure.
    setLocation({ latitude: 12.9716, longitude: 77.5946 });
  };

  const fetchLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied. Using Bangalore city center.");
        resolveToCityCenter();
        return;
      }
      const current = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude
      });
    } catch (e) {
      console.warn("Unable to read GPS; falling back to city center", e);
      setError("Unable to read GPS. Using Bangalore city center.");
      resolveToCityCenter();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  return {
    location,
    error,
    loading,
    loadingLocation: loading, // alias used by screens to avoid null access
    refreshLocation: fetchLocation
  };
};

export default useUserLocation;

