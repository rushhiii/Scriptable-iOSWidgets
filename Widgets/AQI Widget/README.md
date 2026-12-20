# AQI + Temperature

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Lock%20Screen-0A84FF)
![API](https://img.shields.io/badge/API-OpenWeather%20(free)-FF9F0A)
![Offline](https://img.shields.io/badge/Offline-last%20known%20reading-30D158)

<img width="60%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/aqi/openweatheraqi_showcase.png" alt="AQI widget">

> Screenshots show the previous design. The widget now uses the repo's shared look: a card that follows light and dark mode, with the air-quality level as its accent color.

The air quality where you are, as a big US AQI number colored by level (Good, Moderate, Unhealthy…). Switch it to a temperature view with one word.

## What you need

- [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) on iPhone (iOS 17 or later)
- A free [OpenWeather](https://openweathermap.org/api) API key
- Location access for Scriptable

## Setup

### 1. Get an OpenWeather key

1. Create a free account at [openweathermap.org](https://openweathermap.org/api).
2. Open [API keys](https://home.openweathermap.org/api_keys) and copy your key.

> A new key can take a couple of hours to start working. Until then the widget says **Can't reach OpenWeather**.

### 2. Save the key in the Keychain

The easiest way is [SetupKeys](../_Shared/SetupKeys.js): add it to Scriptable, run it, pick the key and paste it. Or do it by hand:

In Scriptable, create a new script, paste this line with your key, run it once, then delete that script:

```js
Keychain.set("openweather_api_key", "your-key");
```

The key now lives in the iOS Keychain, not in the widget script, so you can share or screenshot the script safely. (You can also paste the key in place of `YOUR_API_HERE` at the top of the script. If both are set, the Keychain wins.)

The [Weather widget](../Weather%20Widget) uses the same Keychain entry, so you only do this once for both.

### 3. Add the script

1. In Scriptable, tap **+**, paste in [`OpenWeatherAQI.js`](./OpenWeatherAQI.js) and name it `AQI`.
2. Run it once and allow location access.

### 4. Add the widget

1. Long-press your Home Screen, tap **Edit → Add Widget**, choose **Scriptable** and pick Small or Medium.
2. Long-press the widget → **Edit Widget** and set **Script** to `AQI`.
3. Leave **Parameter** empty, or use one from the table below.

## Widget parameter

| Parameter | Shows |
|---|---|
| *(empty)* | Air quality, following light/dark mode |
| `temp` | Temperature instead of air quality |
| `dark` / `light` | Always dark or always light |
| `temp,dark` | Combine them with a comma |

## AQI levels

| AQI | Level |
|---|---|
| 0–50 | Good |
| 51–100 | Moderate |
| 101–150 | Unhealthy for sensitive groups |
| 151–200 | Unhealthy |
| 201–300 | Very unhealthy |
| 301+ | Hazardous |

The widget converts OpenWeather's pollutant readings to the US EPA scale.

## Lock Screen

Add a Scriptable widget to the Lock Screen and pick this script. Circular shows the AQI number, rectangular adds the level, PM2.5 and your city, and inline fits `AQI 42 · Good` into one line. With `temp`, they show the temperature and today's high and low.

## Sizes

- **Small:** the AQI number with its level, and your city.
- **Medium:** adds the PM2.5 and PM10 readings and the time of the reading.
- **`temp` view:** the temperature, today's high and low, and the range.

## Settings in the script

| Setting | Default | What it does |
|---|---|---|
| `REFRESH_MINUTES` | `30` | How often the widget asks for new data. iOS decides the exact time. |

## Troubleshooting

| You see | Fix |
|---|---|
| **Can't get your location** | Settings → Privacy & Security → Location Services → Scriptable → **While Using the App**. Run the script once in the app. |
| **Can't reach OpenWeather** | Check your connection and the key. New keys need a couple of hours. |
| **Offline · last known 14:05** | The phone was offline; it shows the last reading it got. It updates by itself. |

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
