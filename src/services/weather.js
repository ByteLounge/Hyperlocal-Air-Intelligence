const DEFAULT_WIND = {
  speed: 2.2,
  deg: 135,
  wind_x: Math.cos((135 * Math.PI) / 180),
  wind_y: Math.sin((135 * Math.PI) / 180)
};

export const fetchWind = async () => {
  const apiKey = process.env.OPENWEATHER_API_KEY || "";
  if (!apiKey) {
    return DEFAULT_WIND;
  }
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=12.9716&lon=77.5946&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed weather fetch");
    const json = await res.json();
    const speed = json.wind?.speed ?? DEFAULT_WIND.speed;
    const deg = json.wind?.deg ?? DEFAULT_WIND.deg;
    const wind_x = Math.cos((deg * Math.PI) / 180);
    const wind_y = Math.sin((deg * Math.PI) / 180);
    return { speed, deg, wind_x, wind_y };
  } catch (e) {
    console.warn("Falling back to mock wind", e);
    return DEFAULT_WIND;
  }
};
