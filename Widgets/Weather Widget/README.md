# Minimal Weather

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-FF9F0A)
![API](https://img.shields.io/badge/API-OpenWeather%20(free)-FF9F0A)
![Offline](https://img.shields.io/badge/Offline-last%20known%20weather-30D158)

<img width="60%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/weather/weather_showcase_s.png" alt="Weather widget">

> Screenshots show the previous design. The widget now uses the repo's shared look: a card that follows light and dark mode, with an orange accent.

The weather as one sentence: **"It's 18° now. Will be light rain."** It finds where you are, so there is nothing to type.

## What you need

- [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later)
- A free [OpenWeather](https://openweathermap.org/api) API key
- Location access for Scriptable

## Setup

### 1. Get an OpenWeather key

1. Create a free account at [openweathermap.org](https://openweathermap.org/api).
2. Open [API keys](https://home.openweathermap.org/api_keys) and copy your key.

> A new key can take a couple of hours to start working.

### 2. Save the key in the Keychain

The easiest way is [SetupKeys](../_Shared/SetupKeys.js): add it to Scriptable, run it, pick the key and paste it. Or do it by hand:

In Scriptable, create a new script, paste this line with your key, run it once, then delete that script:

```js
Keychain.set("openweather_api_key", "your-key");
```

The script then holds no secret, so you can share or screenshot it safely. (You can also paste the key in place of `YOUR_FREE_API_KEY` at the top of the script. If both are set, the Keychain wins.) The [AQI widget](../AQI%20Widget) reads the same entry.

### 3. Add the script

1. In Scriptable, tap **+**, paste in [`MinimalWeather.js`](./MinimalWeather.js) and name it `Weather`.
2. Run it once and allow location access.

### 4. Add the widget

1. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size.
2. Long-press the widget → **Edit Widget**, set **Script** to `Weather`, and leave **Parameter** empty.

## What each size shows

- **Small:** your city, a weather symbol and the sentence.
- **Medium:** the sentence, plus high/low, humidity and wind.
- **Large:** a bigger sentence with the details in a row.
- **Lock Screen:** circular shows the symbol and temperature; rectangular shows the city, temperature, description and feels-like; inline is `Toronto 18° · light rain`.

## Settings in the script

| Setting | Default | What it does |
|---|---|---|
| `WEATHER_UNITS` | `"metric"` | `"imperial"` for Fahrenheit and mph |
| `REFRESH_MINUTES` | `30` | How often the widget asks for new weather. iOS decides the exact time. |

## Troubleshooting

| You see | Fix |
|---|---|
| **Can't get your location** | Settings → Privacy & Security → Location Services → Scriptable → **While Using the App**, then run the script once in the app. |
| **Can't reach OpenWeather** | Check your connection and the key. New keys need a couple of hours. |
| **Offline · last known 14:05** | The phone was offline, so it shows the last weather it got. It updates by itself. |

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
