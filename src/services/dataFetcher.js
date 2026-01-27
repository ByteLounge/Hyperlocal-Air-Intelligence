import mockStations from "../data/mockStations.json";

const normalizeOpenAQ = (items) => {
  const grouped = {};
  items.forEach((item) => {
    const name = item.location;
    if (!grouped[name]) {
      grouped[name] = {
        id: name.toLowerCase().replace(/\s+/g, "_"),
        name,
        lat: item.coordinates?.latitude || 12.9716,
        lon: item.coordinates?.longitude || 77.5946,
        history: []
      };
    }
    item.measurements.forEach((m) => {
      const entry = grouped[name].history.find((h) => h.timestamp === item.date.utc);
      if (!entry) {
        grouped[name].history.push({
          timestamp: item.date.utc,
          pm25: m.parameter === "pm25" ? m.value : 0,
          pm10: m.parameter === "pm10" ? m.value : 0,
          no2: m.parameter === "no2" ? m.value : 0
        });
      } else {
        if (m.parameter === "pm25") entry.pm25 = m.value;
        if (m.parameter === "pm10") entry.pm10 = m.value;
        if (m.parameter === "no2") entry.no2 = m.value;
      }
    });
  });
  return Object.values(grouped);
};

export const fetchStationData = async () => {
  try {
    const url =
      "https://api.openaq.org/v2/latest?city=Bengaluru&limit=50&parameter[]=pm25&parameter[]=pm10&parameter[]=no2";
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed OpenAQ");
    const json = await res.json();
    if (!json?.results) throw new Error("Malformed OpenAQ response");
    const normalized = json.results.map((item) => {
      const history = item.measurements?.map((m) => ({
        timestamp: m.lastUpdated,
        pm25: m.parameter === "pm25" ? m.value : 0,
        pm10: m.parameter === "pm10" ? m.value : 0,
        no2: m.parameter === "no2" ? m.value : 0
      }));
      const merged = history?.reduce(
        (acc, row) => ({
          timestamp: row.timestamp,
          pm25: acc.pm25 + (row.pm25 || 0),
          pm10: acc.pm10 + (row.pm10 || 0),
          no2: acc.no2 + (row.no2 || 0)
        }),
        { timestamp: new Date().toISOString(), pm25: 0, pm10: 0, no2: 0 }
      );
      return {
        id: item.locationId?.toString() || item.location.toLowerCase().replace(/\s+/g, "_"),
        name: item.location,
        lat: item.coordinates?.latitude || 12.9716,
        lon: item.coordinates?.longitude || 77.5946,
        history: merged ? [merged] : history || []
      };
    });
    return normalized;
  } catch (err) {
    console.warn("Falling back to mock stations", err);
    return mockStations;
  }
};
