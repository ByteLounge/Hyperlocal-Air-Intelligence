# 🗺️ Map Screen Feature Guide

## User Interface Layout

```
┌─────────────────────────────────────────────────────┐
│                   Map View                          │
│                                                      │
│     ┌──────────────────────────────────┐             │
│     │  Legend Box (Top Right)          │             │
│     │  ├─ Map colors                   │             │
│     │  ├─ Green/Yellow/Red indicators  │             │
│     │  ├─ Likely cause: [Wind/etc]     │             │
│     │  └─ ✓ Heatmap active            │             │
│     └──────────────────────────────────┘             │
│                                                      │
│  🟢 [You]          🔵 [Station A]                   │
│                    🔵 [Station B]                   │
│     Heatmap Grid (Green/Yellow/Red circles)         │
│     (Visible only when zoomed in)                   │
│                                                      │
│  ┌─────────────────────────────────────┐            │
│  │  Station A                      [X]  │            │
│  │  Status: Moderate                    │            │
│  │  Pollutant levels:                   │            │
│  │  PM2.5: 45 µg/m³                     │            │
│  │  PM10: 85 µg/m³                      │            │
│  │  NO₂: 52 ppb                         │            │
│  │  Close                               │            │
│  └─────────────────────────────────────┘            │
│                                                      │
└──────────┬────────────────────────────────────────┬─┘
           │                                        │
        [Search Bar at Bottom]              [Device Bottom]
        
┌──────────────────────────────────────────────────────┐
│  [Search city / district...]           [🔍 Search]  │
│                                                      │
│  Showing air quality for *Mumbai*                    │
│  Source: openaq                                      │
└──────────────────────────────────────────────────────┘
```

---

## Search Flow

### Step 1: User Taps Search Bar
```
┌────────────────────────────────────┐
│ [Enter city name...]  [🔍 Search]  │
│                                    │
│ (Cursor in input field)            │
└────────────────────────────────────┘
```

### Step 2: User Types City Name
```
┌────────────────────────────────────┐
│ [Delhi            ]   [🔍 Search]  │
│                                    │
│ (Input shows query)                │
└────────────────────────────────────┘
```

### Step 3: User Taps Search or Hits "Return"
```
┌────────────────────────────────────┐
│ [Delhi            ]   [⏳ Searching]│
│                                    │
│ (Spinner shows during API call)    │
└────────────────────────────────────┘
```

### Step 4: Results Found
```
┌────────────────────────────────────┐
│ [Delhi            ]   [🔍 Search]  │
│                                    │
│ Showing air quality for Delhi      │
│ Source: openaq                     │
└────────────────────────────────────┘

↓ Map animates smoothly (1 second)

┌──────────────────────────────────┐
│  Map zoomed to Delhi center       │
│  latitudeDelta: 0.15              │
│  (City-level detail view)         │
└──────────────────────────────────┘
```

---

## Zoom Behavior

### Level 1: Zoomed Out (latitudeDelta ≈ 3.0)
```
Shows:
- ✅ Legend box
- ✅ User location (green pin)
- ❌ Heatmap grid (hidden for performance)
- ❌ Station markers (hidden)

Condition: latitudeDelta < 0.5? No
           latitudeDelta < 1.0? No
```

### Level 2: City-Level View (latitudeDelta ≈ 0.5)
```
Shows:
- ✅ Legend box
- ✅ User location (green pin)
- ✅ Heatmap grid (visible!)
- ❌ Station markers (still hidden)

Condition: latitudeDelta < 0.5? Yes ✓
           latitudeDelta < 1.0? Yes ✓
```

### Level 3: Detailed View (latitudeDelta ≈ 0.1)
```
Shows:
- ✅ Legend box ("✓ Heatmap active")
- ✅ User location (green pin)
- ✅ Heatmap grid (detailed)
- ✅ Station markers (visible!)

Condition: latitudeDelta < 0.5? Yes ✓
           latitudeDelta < 1.0? Yes ✓
```

---

## Heatmap Color Meanings

```
🟢 GREEN
├─ PM2.5 < 35 µg/m³
├─ Air Quality: Good
└─ Risk Level: LOW

🟡 YELLOW
├─ PM2.5 35-75 µg/m³
├─ Air Quality: Moderate
└─ Risk Level: MODERATE

🔴 RED
├─ PM2.5 > 75 µg/m³
├─ Air Quality: Poor
└─ Risk Level: HIGH

⚫ GRAY
├─ No data / Unknown
├─ Confidence: Low
└─ Risk Level: UNKNOWN
```

---

## Data Source Indicators

### Live OpenAQ Data
```
┌────────────────────────────────────┐
│ Showing air quality for *Bangalore* │
│ Source: openaq                     │
│ (Last updated: Now)                │
└────────────────────────────────────┘

Icon: 🔵 (Live, real-time)
Color: Bright, normal
```

### Cached Data (Fallback)
```
┌────────────────────────────────────┐
│ Showing air quality for *Mumbai*    │
│ Source: Recent data                │
│ Limited data available, showing     │
│ best estimate                      │
└────────────────────────────────────┘

Icon: 🟡 (Cached, slightly older)
Color: Normal, with note
```

### Static Dataset (Offline)
```
┌────────────────────────────────────┐
│ Showing air quality for *Pune*      │
│ Source: Best estimate              │
│ Limited data available, showing     │
│ best estimate                      │
└────────────────────────────────────┘

Icon: ⚪ (Estimated, statistical)
Color: Normal, with italic note
```

---

## Error Scenarios

### City Not Found
```
User: Searches "Paris"
App:  Geocodes with Nominatim
Result: No match in India

Alert:
╔═══════════════════════════════════╗
║  Location must be within India.   ║
║  Please try another city.         ║
║                          [OK]     ║
╚═══════════════════════════════════╝

Map: Unchanged (doesn't jump)
```

### Invalid Coordinates
```
Result: API returns null/NaN coordinates

Alert:
╔═══════════════════════════════════╗
║  Invalid coordinates.             ║
║  Please try another search.       ║
║                          [OK]     ║
╚═══════════════════════════════════╝

Map: Unchanged
```

### Network Failure
```
User: Searches city (no internet)
App:  Tries Nominatim → Fails
      Falls back to AsyncStorage cache

Display:
┌────────────────────────────────────┐
│ [                   ]   [🔍 Search]│
│                                    │
│ Showing air quality for *Last Loc* │
│ Source: Recent data (Cached)       │
│ Limited data available, showing     │
│ best estimate                      │
└────────────────────────────────────┘
```

---

## Station Detail Card

### When Opened
```
Tap any station marker → Card appears at top-left

┌──────────────────────────────────┐
│ Station Name                  [X] │
│ Status: Moderate                 │
│ Pollutant levels:                │
│ PM2.5: 45 µg/m³                  │
│ PM10: 85 µg/m³                   │
│ NO₂: 52 ppb                      │
│ [Close]                          │
└──────────────────────────────────┘

Position: Top-left (doesn't cover legend)
Width: Left 2/3 of screen
```

### When Closed
- Tap [Close] button
- Or tap elsewhere on map
- Card slides away smoothly

---

## Performance Optimizations

### Heatmap Grid
```
Algorithm:
1. Check latitudeDelta
2. If latitudeDelta < 0.5:
   - Render ALL grid cells
   - Calculate circle radius dynamically
   - Color based on PM2.5
3. If latitudeDelta ≥ 0.5:
   - Skip rendering (return empty)
   - Saves 100+ DOM operations

Result: Smooth zoom, no lag
```

### Station Markers
```
Algorithm:
1. Check latitudeDelta
2. If latitudeDelta < 1.0:
   - Render all station pins
3. If latitudeDelta ≥ 1.0:
   - Skip rendering
   - Declutters zoomed-out view

Result: Clean interface at any zoom
```

---

## Animation Details

### Map Region Animation
```
Duration: 1000ms (1 second)
Type: Smooth (eased)
Start: Current region
End: City center, latitudeDelta 0.15

Motion:
├─ 0ms:   Current position
├─ 250ms: 25% toward target
├─ 500ms: 50% toward target
├─ 750ms: 75% toward target
└─ 1000ms: Exact target position

Result: Seamless, professional feel
```

### Search Input Clear
```
Trigger: After successful search
Animation: Fade out (text disappears)
Duration: Immediate
Purpose: Signal that search was processed
```

---

## Accessibility

✅ **Touch Targets**
- Search button: 44pt minimum
- Station markers: 40pt touch area
- Close button: 36pt minimum

✅ **Labels**
- Input: `placeholder="Search city / district / state"`
- Buttons: `accessibilityRole="button"`
- Icons: Descriptive tooltips on long-press

✅ **Color Contrast**
- Green vs. white: WCAG AA ✓
- Red vs. white: WCAG AA ✓
- Blue pins vs. green map: WCAG AA ✓

✅ **Screen Reader Support**
- All interactive elements labeled
- Semantic HTML structure in web version
- Meaningful alt text for icons

---

## Known Limitations & Design Decisions

### Why Search Bar at Bottom?
- ✅ Doesn't cover map (the main content)
- ✅ Natural thumb reach for mobile users
- ✅ Above keyboard when input active
- ✅ Easy to access from anywhere on map

### Why Hide Heatmap When Zoomed Out?
- ✅ Performance: 100+ fewer circles to render
- ✅ Clarity: Prevents visual clutter
- ✅ UX: Focus on overall region, not grid
- ✅ UX: User can zoom to see detail

### Why 1-Second Animation?
- ✅ Fast enough to feel responsive
- ✅ Slow enough to track motion
- ✅ Standard for navigation
- ✅ Smooth on most devices

### Why Nominatim for Search?
- ✅ Free, open-source
- ✅ No API key required
- ✅ Good India coverage
- ✅ Returns bounding box data

---

## Future Enhancements

Possible additions without breaking current architecture:

```js
// Favorite cities
+ Save searched cities
+ Quick-access chips below search

// Historical data
+ Compare air quality trends
+ Time-slider for past 7 days

// Alerts
+ Notify when pollution exceeds threshold
+ Personalized for user's home location

// Detailed insights
+ Pollution source breakdown
+ Health recommendations
+ Pollen & UV levels

// Multi-city comparison
+ Side-by-side view
+ Correlation analysis
```

All features would integrate seamlessly with the robust data provider!
