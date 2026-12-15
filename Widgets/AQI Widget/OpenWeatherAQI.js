// Variables used by Scriptable.
// icon-color: deep-green; icon-glyph: temperature-high;
"use strict";

/**
 * OpenWeather AQI + Temperature Widget for Scriptable
 * Adapted from Jason Snell's PurpleAir widget
 * Uses the OpenWeather Air Pollution API and Weather API (free plan).
 *
 * Parameters:
 * - "temp"       = Show temperature view
 * - "temp,dark"  = Temperature view, always dark
 * - "temp,light" = Temperature view, always light
 * - "dark"       = AQI view, always dark
 * - "light"      = AQI view, always light
 * - Leave empty for the AQI view, following the phone's light or dark mode
 *
 * Sizes: small, medium, and Lock Screen (circular, rectangular, inline).
 */

// OpenWeather API key: paste it in place of YOUR_API_HERE, or store it once in
// the Keychain so the script holds no secret:  Keychain.set("openweather_api_key", "your-key")
const API_KEY = Keychain.contains("openweather_api_key")
  ? Keychain.get("openweather_api_key").trim()
  : "YOUR_API_HERE";

const API_URL = "https://api.openweathermap.org/data/2.5/air_pollution";
const WEATHER_API_URL = "https://api.openweathermap.org/data/2.5/weather";
const CACHE_FILE = "openweather-aqi-cache.json";
const REFRESH_MINUTES = 30;

// Parse widget parameters
const params = (args.widgetParameter || "").toLowerCase().split(",").map(p => p.trim());
const showTemp = params.includes("temp");
const forceTheme = params.find(p => p === "light" || p === "dark") || null;

// ── House style (shared by every widget in this repo; here the accent is the AQI level color) ──
// pick() returns the light or dark value, or a dynamic color that follows the phone.
const pick = (light, dark) =>
  forceTheme === "light" ? new Color(light) : forceTheme === "dark" ? new Color(dark) : Color.dynamic(new Color(light), new Color(dark));
const HS = {
  text: pick("#000000", "#FFFFFF"),
  secondary: pick("#6C6C70", "#98989F"),
  track: pick("#E5E5EA", "#2C2C2E"),
  pad: 16,
  eyebrow: Font.semiboldSystemFont(11),
  title: Font.semiboldSystemFont(15),
  body: Font.mediumSystemFont(13),
  caption: Font.mediumSystemFont(11),
  hero: Font.boldSystemFont(44),
  heroLong: Font.boldSystemFont(34),
  unit: Font.semiboldSystemFont(15),
};

function hsWidget(family) {
  const w = new ListWidget();
  if (String(family || "").startsWith("accessory")) return w; // Lock Screen keeps the system background
  const g = new LinearGradient();
  g.colors = [pick("#FFFFFF", "#1C1C1E"), pick("#F2F2F7", "#0A0A0A")];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.setPadding(HS.pad, HS.pad, HS.pad, HS.pad);
  return w;
}

function hsText(stack, value, font, color, lines) {
  const t = stack.addText(String(value));
  t.font = font;
  t.textColor = color || HS.text;
  if (lines) t.lineLimit = lines;
  return t;
}

// Eyebrow label on the left, optional SF Symbol on the right.
function hsHeader(stack, label, symbol, labelColor, symbolColor) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  hsText(row, String(label).toUpperCase(), HS.eyebrow, labelColor || HS.secondary, 1);
  row.addSpacer();
  const sym = symbol ? SFSymbol.named(symbol) : null;
  if (sym) {
    sym.applyFont(Font.semiboldSystemFont(13));
    const img = row.addImage(sym.image);
    img.imageSize = new Size(15, 15);
    img.tintColor = symbolColor || labelColor || HS.secondary;
  }
  return row;
}

// Big number with a word or unit after it.
function hsHero(stack, value, unit, unitColor, font) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.bottomAlignContent();
  const v = hsText(row, value, font || HS.hero, HS.text, 1);
  v.minimumScaleFactor = 0.5;
  if (unit) {
    row.addSpacer(6);
    const u = row.addStack();
    u.setPadding(0, 0, 6, 0);
    const t = hsText(u, unit, HS.unit, unitColor || HS.secondary, 2);
    t.minimumScaleFactor = 0.7;
  }
  return row;
}

/**
 * AQI levels (US EPA). The level color is used for the level name and symbol,
 * not the whole background. `light` is a darker shade that reads on white.
 */
const LEVEL_ATTRIBUTES = [
  { threshold: 300, label: "Hazardous",                      dark: "#E0457B", light: "#9B1C3E", sfSymbol: "aqi.high" },
  { threshold: 200, label: "Very Unhealthy",                 dark: "#BF5AF2", light: "#8944AB", sfSymbol: "aqi.high" },
  { threshold: 150, label: "Unhealthy",                      dark: "#FF453A", light: "#D70015", sfSymbol: "aqi.high" },
  { threshold: 100, label: "Unhealthy for Sensitive Groups", dark: "#FF9F0A", light: "#C93400", sfSymbol: "aqi.medium" },
  { threshold: 50,  label: "Moderate",                       dark: "#FFD60A", light: "#A05A00", sfSymbol: "aqi.low" },
  { threshold: -20, label: "Good",                           dark: "#30D158", light: "#248A3D", sfSymbol: "aqi.low" },
];

function calculateLevel(aqi) {
  const level = Number(aqi) || 0;
  const found = LEVEL_ATTRIBUTES.find(({ threshold }) => level > threshold) || LEVEL_ATTRIBUTES[LEVEL_ATTRIBUTES.length - 1];
  return { ...found, level, color: pick(found.light, found.dark) };
}

// Temperature bands for the "temp" view: the accent follows how warm it is.
function tempColor(temp) {
  if (temp >= 35) return pick("#D70015", "#FF453A");
  if (temp >= 25) return pick("#C93400", "#FF9F0A");
  if (temp >= 15) return pick("#0071A4", "#40C8E0");
  return pick("#0040DD", "#64D2FF");
}

/**
 * Helper: Get latitude and longitude
 */
async function getLatLon() {
  try {
    const { latitude, longitude } = await Location.current();
    return { lat: latitude, lon: longitude };
  } catch (error) {
    console.log("Location error:", error);
    throw new Error("Can't get your location|Allow location access for Scriptable");
  }
}

async function getWeatherData(lat, lon) {
  const url = `${WEATHER_API_URL}?lat=${lat}&lon=${lon}&appid=${encodeURIComponent(API_KEY)}&units=metric`;
  const req = new Request(url);
  req.timeoutInterval = 10;
  const res = await req.loadJSON();
  if (Number(res.cod) === 401) throw new Error("API key not accepted|New keys can take a few hours to start working");
  if (!res.main) throw new Error("Invalid weather data received");
  return {
    temp: Math.round(res.main.temp),
    high: Math.round(res.main.temp_max),
    low: Math.round(res.main.temp_min),
    feels: Math.round(res.main.feels_like),
    city: res.name || "Unknown Location",
    description: res.weather?.[0]?.description || "Unknown",
  };
}

async function getAQIData(lat, lon) {
  const url = `${API_URL}?lat=${lat}&lon=${lon}&appid=${encodeURIComponent(API_KEY)}`;
  const req = new Request(url);
  req.timeoutInterval = 10;
  const res = await req.loadJSON();
  if (Number(res.cod) === 401) throw new Error("API key not accepted|New keys can take a few hours to start working");
  if (!res.list || !res.list[0]) throw new Error("Invalid AQI data received");
  const listItem = res.list[0];
  const pm2_5 = listItem.components?.pm2_5 || 0;
  const pm10 = listItem.components?.pm10 || 0;
  return {
    aqi: aqiFromPM(pm2_5),
    pm2_5: Math.round(pm2_5 * 10) / 10,
    pm10: Math.round(pm10 * 10) / 10,
    dt: listItem.dt || null,
  };
}

/**
 * Map PM2.5 to US AQI
 */
function aqiFromPM(pm) {
  if (isNaN(pm) || pm < 0) return 0;
  if (pm > 350.5) return calculateAQI(pm, 500.0, 401.0, 500.0, 350.5);
  if (pm > 250.5) return calculateAQI(pm, 400.0, 301.0, 350.4, 250.5);
  if (pm > 150.5) return calculateAQI(pm, 300.0, 201.0, 250.4, 150.5);
  if (pm > 55.5) return calculateAQI(pm, 200.0, 151.0, 150.4, 55.5);
  if (pm > 35.5) return calculateAQI(pm, 150.0, 101.0, 55.4, 35.5);
  if (pm > 12.1) return calculateAQI(pm, 100.0, 51.0, 35.4, 12.1);
  return calculateAQI(pm, 50.0, 0.0, 12.0, 0.0);
}

function calculateAQI(Cp, Ih, Il, BPh, BPl) {
  return Math.round(((Ih - Il) / (BPh - BPl)) * (Cp - BPl) + Il);
}

// Fetches fresh data and caches it; on failure returns the last good data marked stale.
async function loadData() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), CACHE_FILE);
  let cache = {};
  try {
    if (fm.fileExists(path)) cache = JSON.parse(fm.readString(path)) || {};
  } catch (e) {
    cache = {};
  }
  const key = showTemp ? "temp" : "aqi";
  try {
    if (!API_KEY || API_KEY === "YOUR_API_HERE") {
      throw new Error("Add your API key|Store it in the Keychain as openweather_api_key");
    }
    const { lat, lon } = await getLatLon();
    const weather = await getWeatherData(lat, lon);
    const aqi = showTemp ? null : await getAQIData(lat, lon);
    const data = { weather, aqi, time: Date.now() };
    cache[key] = data;
    fm.writeString(path, JSON.stringify(cache));
    return { data, stale: false };
  } catch (error) {
    console.log(`AQI widget error: ${error}`);
    if (cache[key]) return { data: cache[key], stale: true };
    // Our own errors carry "title|detail"; anything else is a network or API failure.
    const message = String(error.message || error);
    if (message.includes("|")) {
      const [title, detail] = message.split("|");
      return { error: { title, detail } };
    }
    return { error: { title: "Can't reach OpenWeather", detail: "Check the API key in the Keychain. Tap to try again." } };
  }
}

const timeText = t => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function addMessage(widget, family, error) {
  if (family === "accessoryInline") {
    hsText(widget, error.title, HS.body, HS.text, 1);
  } else if (family.startsWith("accessory")) {
    hsText(widget, error.title, HS.caption, Color.white(), 3);
  } else {
    hsHeader(widget, showTemp ? "Weather" : "Air quality", "exclamationmark.triangle.fill");
    widget.addSpacer();
    hsText(widget, error.title, HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, error.detail, HS.caption, HS.secondary, 3);
  }
}

function addTemperature(widget, family, data, stale) {
  const w = data.weather;
  const accent = tempColor(w.temp);
  const caption = stale ? `Offline · last known ${timeText(data.time)}` : `Feels like ${w.feels}° · ${timeText(data.time)}`;
  if (family === "accessoryInline") {
    hsText(widget, `${w.city} ${w.temp}° · H ${w.high}° L ${w.low}°`, HS.body, HS.text, 1);
  } else if (family === "accessoryCircular") {
    widget.addAccessoryWidgetBackground = true;
    hsText(widget, `${w.temp}°`, Font.boldSystemFont(22), Color.white(), 1).centerAlignText();
    hsText(widget, `${w.low}° ${w.high}°`, Font.mediumSystemFont(10), Color.white(), 1).centerAlignText();
  } else if (family === "accessoryRectangular") {
    hsText(widget, w.city.toUpperCase(), HS.eyebrow, Color.white(), 1);
    hsText(widget, `${w.temp}°`, Font.boldSystemFont(22), Color.white(), 1);
    hsText(widget, `H ${w.high}° · L ${w.low}°`, HS.caption, Color.white(), 1);
  } else {
    hsHeader(widget, w.city, "thermometer.medium", accent);
    widget.addSpacer();
    hsHero(widget, `${w.temp}°`, null);
    hsText(widget, `H ${w.high}° · L ${w.low}° · ${w.high - w.low}° range`, HS.body, HS.text, 1);
    widget.addSpacer(4);
    hsText(widget, caption, HS.caption, HS.secondary, 1);
  }
}

function addAQI(widget, family, data, stale) {
  const level = calculateLevel(data.aqi.aqi);
  const city = data.weather.city;
  const caption = stale ? `Offline · last known ${timeText(data.time)}` : `PM2.5 ${data.aqi.pm2_5} · ${city}`;
  // The long level name gets a short form where space is tight.
  const shortLabel = level.label === "Unhealthy for Sensitive Groups" ? "Unhealthy for some" : level.label;
  if (family === "accessoryInline") {
    hsText(widget, `AQI ${data.aqi.aqi} · ${shortLabel}`, HS.body, HS.text, 1);
  } else if (family === "accessoryCircular") {
    widget.addAccessoryWidgetBackground = true;
    hsText(widget, "AQI", Font.semiboldSystemFont(10), Color.white(), 1).centerAlignText();
    hsText(widget, String(data.aqi.aqi), Font.boldSystemFont(22), Color.white(), 1).centerAlignText();
  } else if (family === "accessoryRectangular") {
    hsText(widget, "AIR QUALITY", HS.eyebrow, Color.white(), 1);
    hsText(widget, `${data.aqi.aqi} · ${shortLabel}`, Font.boldSystemFont(18), Color.white(), 1);
    hsText(widget, `PM2.5 ${data.aqi.pm2_5} · ${city}`, HS.caption, Color.white(), 1);
  } else {
    hsHeader(widget, "Air quality", level.sfSymbol, HS.secondary, level.color);
    widget.addSpacer();
    hsHero(widget, String(data.aqi.aqi), family === "small" ? shortLabel : level.label, level.color);
    if (family !== "small") {
      hsText(widget, `PM2.5 ${data.aqi.pm2_5} · PM10 ${data.aqi.pm10}`, HS.body, HS.text, 1);
    }
    widget.addSpacer(4);
    hsText(widget, family === "small" || stale ? caption : `${city} · ${timeText(data.time)}`, HS.caption, HS.secondary, 1);
  }
}

async function run() {
  const family = config.widgetFamily || "small";
  const listWidget = hsWidget(family);
  const result = await loadData();

  if (result.error) addMessage(listWidget, family, result.error);
  else if (showTemp) addTemperature(listWidget, family, result.data, result.stale);
  else addAQI(listWidget, family, result.data, result.stale);

  listWidget.refreshAfterDate = new Date(Date.now() + REFRESH_MINUTES * 60 * 1000);

  if (config.runsInWidget) Script.setWidget(listWidget);
  else await listWidget.presentSmall();
  Script.complete();
}

await run();
