# Hyperlocal Air Intelligence

> Transform raw air quality data into actionable health insights with hyperlocal precision across India

![GitHub](https://img.shields.io/badge/license-MIT-blue)
![React Native](https://img.shields.io/badge/React%20Native-v0.72-61dafb)
![Expo](https://img.shields.io/badge/Expo-SDK%2050-000020)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E)

## Overview

**Hyperlocal Air Intelligence** is a sophisticated air quality analysis system that empowers users across India to understand local air pollution in simple, actionable terms. We convert complex raw data and pollutant numbers into intuitive visual representations, color-coded heatmaps, and personalized health recommendations specific to your location.

Whether you're planning outdoor activities, monitoring long-term exposure risks, or understanding pollution patterns in your area, Hyperlocal Air Intelligence provides the insights you need to make informed health decisions.

## 🎯 Key Features

- **Real-time Hyperlocal Air Quality Data** – Access accurate PM2.5, PM10, and NO₂ measurements for any location across India
- **Intelligent Predictions** – Distance-weighted interpolation from nearby monitoring stations with confidence metrics
- **Source Attribution** – Unsupervised ML identifies pollution sources: traffic, construction, waste burning, or mixed origins
- **Health Risk Scoring** – Personalized exposure risk assessment (LOW/MEDIUM/HIGH) based on pollutant levels, time, and duration
- **Color-Coded Heatmaps** – Interactive map overlays showing air quality variations across neighborhoods and regions
- **Actionable Recommendations** – Location-specific, time-aware health suggestions and warnings
- **Trend Analysis** – Track pollutant patterns and understand seasonal variations
- **Live Location Tracking** – See real-time measurements from monitoring stations near you
- **Offline Resilience** – Works seamlessly with fallback mock data when network is unavailable

## 📱 Screenshots

<img width="1080" height="2392" alt="Screenshot_20260224-212001" src="https://github.com/user-attachments/assets/eec23af3-4087-49ee-8387-b2891db3b15e" />

<img width="1080" height="2392" alt="Screenshot_20260224-212015" src="https://github.com/user-attachments/assets/c3cb86cb-b2d6-41c9-ad26-d972d6ee8343" />

![Screenshot_20260224-212040](https://github.com/user-attachments/assets/681d769d-15e6-4a29-a1e7-999f31de6ffc)

<img width="1080" height="2392" alt="Screenshot_20260224-212049" src="https://github.com/user-attachments/assets/eee3a2ff-7721-4183-bf9f-ce4d9a3c3c92" />

<img width="1080" height="2392" alt="Screenshot_20260224-212055" src="https://github.com/user-attachments/assets/a2ac72cc-ace3-459c-96d4-e2ac0cbe9c79" />


## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo Go app (iOS/Android)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/Hyperlocal-Air-Intelligence.git
cd Hyperlocal-Air-Intelligence

# Install dependencies
npm install

# Start the development server
npm start
```

Follow the on-screen instructions to scan the QR code with Expo Go on your mobile device.

### Environment Setup

Create a `.env` file in the project root:

```env
OPENWEATHER_API_KEY=your_api_key_here
```

Optional environment variables:
- `OPENWEATHER_API_KEY` – For real-time wind data (fallback to mock data if not provided)

## 📊 Data Sources & APIs

We leverage India's most reliable air quality and weather data sources:

| Data Source | Purpose | Endpoint |
|---|---|---|
| **OpenAQ API** | Real-time air quality measurements (PM2.5, PM10, NO₂) | Global air quality database |
| **OpenWeather API** | Wind speed and direction for pollution transport modeling | Weather patterns |
| **OpenStreetMaps** | Geographic boundaries and location mapping | Map rendering |
| **Traffic & Road Data** | Traffic density patterns for source attribution | Bangalore city database |

## 🧠 AI & ML Capabilities

All machine learning is performed **locally in JavaScript** without external ML libraries—ensuring transparency and explainability.

### Hyperlocal AQI Prediction
- Distance-weighted interpolation from nearby stations
- Wind-aware pollutant transport modeling
- Confidence scoring based on station coverage and measurement distances
- Output: PM2.5, PM10, NO₂ concentrations with confidence metrics

### Source Attribution (Unsupervised K-Means Clustering)
Identifies pollution sources using:
- Time-of-day patterns
- Day-of-week seasonality
- Pollutant ratios (PM2.5/PM10)
- Wind vector characteristics
- Road density proxies

Maps clusters to probable sources:
- 🚗 **Traffic** – Peak during rush hours, correlated with high roads
- 🏗️ **Construction** – Sudden spikes, high PM10/PM2.5 ratios
- 🔥 **Waste Burning** – Evening/night peaks, geographic patterns
- 🌀 **Mixed Sources** – Complex, multi-factor pollution

### Exposure Risk Scoring
Combines predicted PM2.5 levels with:
- Time of day and outdoor activity patterns
- Duration of exposure
- Vulnerable populations (children, elderly, respiratory conditions)

Outputs: **LOW** / **MEDIUM** / **HIGH** risk with actionable guidance

### Health Recommendations Engine
Generates location and time-aware suggestions:
- "Good air quality – Perfect for outdoor jogging today"
- "Avoid ORR between 7–10 AM due to peak traffic pollution"
- "Air quality improving – Better outdoor conditions expected by evening"
- "Use N95 masks if you must venture outdoors"

## 🗂️ Project Architecture

### File Structure
```
Hyperlocal-Air-Intelligence/
├── App.js                              # Main navigation & initialization
├── src/
│   ├── ai/                             # ML/AI modules
│   │   ├── prediction.js               # Hyperlocal AQI prediction engine
│   │   ├── sourceAttribution.js        # Pollution source identification
│   │   ├── exposure.js                 # Health risk scoring
│   │   ├── insights.js                 # Actionable recommendations
│   │   └── featureEngineering.js       # Data preprocessing
│   ├── components/                     # Reusable UI components
│   │   ├── CausePieChart.js           # Source visualization
│   │   ├── TrendChart.js              # Pollutant trends
│   │   ├── PollutantGauge.js          # Gauge displays
│   │   ├── StatCard.js                # Statistics cards
│   │   └── Legend.js                  # Chart legends
│   ├── screens/                        # App screens
│   │   ├── HomeScreen.js              # Main dashboard
│   │   ├── InsightsScreen.js          # Detailed analysis
│   │   ├── MapScreen.js               # Interactive heatmap
│   │   ├── ActionScreen.js            # Health recommendations
│   │   └── CommunityScreen.js         # Community insights
│   ├── services/                       # External API integrations
│   │   ├── openAQService.js           # OpenAQ API wrapper
│   │   ├── openWeatherService.js      # Weather API wrapper
│   │   ├── dataFetcher.js             # Data aggregation
│   │   └── airQualityProvider.js      # Data provider abstraction
│   ├── state/                          # State management
│   │   └── useAQStore.js              # Zustand store
│   ├── hooks/                          # Custom React hooks
│   │   └── useUserLocation.js         # Location management
│   ├── data/                           # Static datasets
│   │   ├── bangalore_boundary.json    # Geographic bounds
│   │   ├── road_density.json          # Traffic patterns
│   │   ├── openaq_bangalore.json      # Sample air quality data
│   │   └── mockStations.json          # Fallback mock data
│   ├── constants/                      # App constants
│   │   └── locations.js               # City-specific constants
│   └── ui/                             # Styling & theme
│       ├── theme.js                   # Design tokens
│       └── aqiUX.js                   # UX utilities
└── package.json                        # Dependencies
```

### State Management
**Zustand** is used for centralized, efficient state management:
- Real-time air quality data
- User location and preferences
- Cached predictions and insights
- ML model states

### Screens Overview

| Screen | Purpose |
|--------|---------|
| **Home** | Real-time hyperlocal AQI, dominant pollution source, exposure risk, and top recommendations |
| **Insights** | Deep dive into source probabilities, pollutant trends, and explainable risk factors |
| **Map** | Interactive color-coded heatmap, station locations, and hotspot visualization |
| **Actions** | Personalized health recommendations and location-specific safety guidelines |
| **Community** | Discover air quality patterns across different areas and neighborhoods |

## 📈 Understanding the Data

### AQI Calculation
Air Quality Index (AQI) is derived from concentrations of primary pollutants:
- **PM2.5** (Fine Particulate Matter) – Particles ≤2.5μm, deepest lung penetration
- **PM10** (Coarse Particulate Matter) – Particles ≤10μm, upper airway irritation
- **NO₂** (Nitrogen Dioxide) – Traffic-related gas, respiratory irritant

### Color Coding
- 🟢 **Green (0-50)** – Good air quality, safe for all activities
- 🟡 **Yellow (51-100)** – Moderate, sensitive groups should limit outdoor exposure
- 🟠 **Orange (101-200)** – Unhealthy for sensitive groups, general caution
- 🔴 **Red (201-300)** – Unhealthy, avoid prolonged outdoor exposure
- 🟣 **Purple (301+)** – Hazardous, stay indoors with air purification

## 🔧 Technical Stack

- **Framework:** React Native with Expo
- **State Management:** Zustand
- **Maps:** react-native-maps
- **Charts:** Victory Native
- **API Clients:** Axios
- **Location Services:** Expo Location
- **Styling:** React Native StyleSheet

## 🌍 Geographic Coverage

Currently optimized for **India** with focus on major metropolitan areas like Bangalore. The architecture is modular and easily extendable to other regions—simply update geographic bounds, hotspot lists, and traffic patterns.

### Scaling to New Cities
1. Update `src/constants/locations.js` with city bounds and coordinates
2. Modify `src/data/` with city-specific static data (road density, boundaries)
3. Update heuristics in `src/ai/insights.js` for location-specific patterns
4. Reuse all AI modules and prediction engines—no model retraining needed

## ⚙️ Advanced Features

### Offline Resilience
- Bundled mock data ensures the app remains fully functional without network
- Graceful fallbacks to cached data when APIs are unavailable
- Automatic retry logic with exponential backoff

### Performance Optimization
- Efficient state management with Zustand
- Memoized computations for expensive AI operations
- Debounced API calls to prevent rate limiting
- Grid-based heatmap generation for fast rendering

### Explainability
Every prediction and recommendation includes:
- Confidence metrics
- Source probabilities with percentages
- Supporting data points (recent measurements, wind patterns)
- Uncertainty quantification

## 📝 Usage Examples

### Get Hyperlocal AQI for Your Location
```javascript
const store = useAQStore();
store.fetchDataForLocation(13.0827, 80.2707); // Bangalore coordinates
const { aqi, confidence } = store.prediction;
console.log(`AQI: ${aqi} (Confidence: ${confidence}%)`);
```

### Understand Pollution Sources
```javascript
const { sourceAttribution } = store;
// Output: { traffic: 45%, construction: 30%, waste: 15%, mixed: 10% }
```

### Get Health Recommendations
```javascript
const recommendations = store.getRecommendations();
// Output: Array of actionable, location-specific health tips
```

## 🤝 Contributing

We welcome contributions from data scientists, developers, and air quality enthusiasts!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow React and React Native best practices
- Write clean, well-commented code
- Test your changes locally via Expo Go
- Update documentation for significant changes
- Commit message format: `[Type] Brief description` (e.g., `[Feature] Add UV index prediction`)

## 📄 License

This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenAQ** – For providing freely accessible global air quality data
- **OpenWeather** – For weather and wind data
- **OpenStreetMap** – For mapping and geographic data
- **React Native & Expo Community** – For excellent tooling and support

## 📞 Support & Contact

- **Issues:** Report bugs on [GitHub Issues](https://github.com/yourusername/Hyperlocal-Air-Intelligence/issues)
- **Discussions:** Join our [GitHub Discussions](https://github.com/yourusername/Hyperlocal-Air-Intelligence/discussions)
- **Email:** contact@hyperlocal-air-intelligence.com

## 🔮 Roadmap

- [ ] Expand geographic coverage to more Indian cities
- [ ] Integrate real-time traffic flow monitoring
- [ ] Add pollen and allergen data
- [ ] Implement machine learning model for long-term trend prediction
- [ ] Community crowdsourcing of local air quality observations
- [ ] Health impact assessment (estimated hospital visits, medication needs)
- [ ] Voice-based recommendations and alerts
- [ ] Integration with wearable devices for personalized exposure tracking
- [ ] Web platform (React web version)
- [ ] API for third-party developers

---

**Made with ❤️ for cleaner air in India**
