// Centralized light theme for the app UI.
// Keep risk colors in `src/ui/aqiUX.js` unchanged.

export const COLORS = {
  // Base surfaces
  background: "#ffffff",
  card: "#f8fafc",
  border: "#e5e7eb",

  // Text
  textPrimary: "#0f172a",
  textSecondary: "#475569",
  textMuted: "#64748b",

  // Accents
  primary: "#2563eb",
  focusRing: "#93c5fd",

  // Map overlays / translucency helpers
  overlay: "rgba(15, 23, 42, 0.08)",
  shadow: "rgba(15, 23, 42, 0.10)"
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24
};

export const TYPOGRAPHY = {
  h1: { fontSize: 22, fontWeight: "800" },
  h2: { fontSize: 18, fontWeight: "800" },
  h3: { fontSize: 15, fontWeight: "700" },
  body: { fontSize: 14, fontWeight: "500" },
  caption: { fontSize: 12, fontWeight: "500" }
};

