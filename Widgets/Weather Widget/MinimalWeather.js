// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: sun;

// ─── Minimal Weather by @rushhiii ───
// Says the weather in a sentence: "It's 18° now. Will be light rain."
// Sizes: small, medium, large, and Lock Screen (circular, rectangular, inline).

// OpenWeather API key (free plan): https://home.openweathermap.org/api_keys
// Either paste it in place of YOUR_FREE_API_KEY below, or store it once in the
// Keychain so the script holds no secret:  Keychain.set("openweather_api_key", "your-key")
const API_KEY = Keychain.contains("openweather_api_key")
  ? Keychain.get("openweather_api_key").trim()
  : "YOUR_FREE_API_KEY";
const WEATHER_UNITS = "metric"; // "imperial" for Fahrenheit
const CACHE_FILE = "minimal-weather-cache.json";
const REFRESH_MINUTES = 30;

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#FF9F0A", light: "#C93400" };
const HS = {
  accent: Color.dynamic(new Color(ACCENT.light), new Color(ACCENT.dark)),
  accentDraw: new Color(ACCENT.dark),
  text: Color.dynamic(new Color("#000000"), new Color("#FFFFFF")),
  secondary: Color.dynamic(new Color("#6C6C70"), new Color("#98989F")),
  track: Color.dynamic(new Color("#E5E5EA"), new Color("#2C2C2E")),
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
  g.colors = [
    Color.dynamic(new Color("#FFFFFF"), new Color("#1C1C1E")),
    Color.dynamic(new Color("#F2F2F7"), new Color("#0A0A0A")),
  ];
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
function hsHeader(stack, label, symbol, color) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  hsText(row, String(label).toUpperCase(), HS.eyebrow, color || HS.accent, 1);
  row.addSpacer();
  const sym = symbol ? SFSymbol.named(symbol) : null;
  if (sym) {
    sym.applyFont(Font.semiboldSystemFont(13));
    const img = row.addImage(sym.image);
    img.imageSize = new Size(15, 15);
    img.tintColor = color || HS.accent;
  }
  return row;
}

// ── Data ──
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), CACHE_FILE);

async function getLocation() {
  try {
    const loc = await Location.current();
    return { lat: loc.latitude, lon: loc.longitude };
  } catch (e) {
    console.log(`Location failed: ${e}`);
    return null;
  }
}

// Returns { weather } on success, or { error } with a message for the widget.
async function getWeather() {
  if (!API_KEY || API_KEY === "YOUR_FREE_API_KEY") {
    return { error: { title: "Add your API key", detail: "Store it in the Keychain as openweather_api_key" } };
  }
  const loc = await getLocation();
  if (!loc) return { error: { title: "Can't get your location", detail: "Allow location access for Scriptable" } };
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${loc.lat}&lon=${loc.lon}&appid=${encodeURIComponent(API_KEY)}&units=${WEATHER_UNITS}`;
    const req = new Request(url);
    req.timeoutInterval = 10;
    const res = await req.loadJSON();
    if (Number(res.cod) === 401) {
      return { error: { title: "API key not accepted", detail: "New keys can take a few hours to start working" } };
    }
    if (Number(res.cod) !== 200 || !res.main) throw new Error(res.message || `cod ${res.cod}`);
    const weather = {
      temp: Math.round(res.main.temp),
      feels: Math.round(res.main.feels_like),
      high: Math.round(res.main.temp_max),
      low: Math.round(res.main.temp_min),
      humidity: Math.round(res.main.humidity),
      wind: res.wind ? res.wind.speed : null,
      description: String(res.weather?.[0]?.description || "").toLowerCase(),
      icon: res.weather?.[0]?.icon || "01d",
      city: res.name || "Here",
      time: Date.now(),
    };
    fm.writeString(cachePath, JSON.stringify(weather));
    return { weather };
  } catch (e) {
    console.log(`Weather request failed: ${e}`);
    return { error: { title: "Can't reach OpenWeather", detail: "Check the API key in the Keychain. Tap to try again." } };
  }
}

function readCache() {
  try {
    return fm.fileExists(cachePath) ? JSON.parse(fm.readString(cachePath)) : null;
  } catch (e) {
    return null;
  }
}

// OpenWeather icon code → SF Symbol.
function symbolFor(icon) {
  const night = icon.endsWith("n");
  const map = {
    "01": night ? "moon.stars.fill" : "sun.max.fill",
    "02": night ? "cloud.moon.fill" : "cloud.sun.fill",
    "03": "cloud.fill",
    "04": "smoke.fill",
    "09": "cloud.drizzle.fill",
    "10": "cloud.rain.fill",
    "11": "cloud.bolt.rain.fill",
    "13": "snowflake",
    "50": "cloud.fog.fill",
  };
  return map[icon.slice(0, 2)] || "thermometer.medium";
}

const timeText = t => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const windText = w => {
  if (w == null) return "–";
  return WEATHER_UNITS === "imperial" ? `${Math.round(w)} mph` : `${Math.round(w * 3.6)} km/h`;
};

// The sentence, word by word in two colors, wrapped to the widget width.
// Scriptable can't mix colors in one text, so each word is its own text.
// The font shrinks (down to 14 pt) until the sentence fits in maxLines.
function addSentence(stack, parts, fontSize, maxWidth, maxLines) {
  const words = [];
  parts.forEach(p => String(p.text).split(" ").filter(Boolean).forEach(w => words.push({ w, color: p.color })));
  const wrap = size => {
    const charWidth = size * 0.52;
    const lines = [];
    let width = 0;
    words.forEach((item, i) => {
      const text = i === words.length - 1 ? item.w : `${item.w} `;
      const w = text.length * charWidth;
      // A trailing space at the end of a line takes no room.
      if (!lines.length || width + item.w.length * charWidth > maxWidth) {
        lines.push([]);
        width = 0;
      }
      lines[lines.length - 1].push({ text, color: item.color });
      width += w;
    });
    return lines;
  };
  let size = fontSize;
  let lines = wrap(size);
  while (lines.length > maxLines && size > 14) {
    size -= 1;
    lines = wrap(size);
  }
  const font = Font.boldSystemFont(size);
  lines.forEach((words, i) => {
    if (i) stack.addSpacer(2);
    const line = stack.addStack();
    line.layoutHorizontally();
    words.forEach(item => {
      const t = line.addText(item.text);
      t.font = font;
      t.textColor = item.color;
      t.lineLimit = 1;
      t.minimumScaleFactor = 0.8;
    });
  });
}

function sentenceParts(w) {
  const desc = w.description.replace(/[.\s]+$/, "") || "the same";
  return [
    { text: "It's", color: HS.secondary },
    { text: `${w.temp}°`, color: HS.text },
    { text: "now. Will be", color: HS.secondary },
    { text: `${desc}.`, color: HS.text },
  ];
}

// ── Layout ──
const family = config.widgetFamily || "small";
const widget = hsWidget(family);
const result = await getWeather();
const cached = result.weather ? null : readCache();
const w = result.weather || cached;
const stale = !result.weather && !!cached;

if (!w) {
  // Never blank: say what went wrong and how to fix it.
  const err = result.error;
  if (family === "accessoryInline") {
    hsText(widget, err.title, HS.body, HS.text, 1);
  } else if (family.startsWith("accessory")) {
    hsText(widget, err.title, HS.caption, Color.white(), 3);
  } else {
    hsHeader(widget, "Weather", "exclamationmark.triangle.fill");
    widget.addSpacer();
    hsText(widget, err.title, HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, err.detail, HS.caption, HS.secondary, 3);
  }
} else {
  const caption = stale
    ? `Offline · last known ${timeText(w.time)}`
    : `Feels like ${w.feels}° · ${timeText(w.time)}`;

  if (family === "accessoryInline") {
    hsText(widget, `${w.city} ${w.temp}° · ${w.description}`, HS.body, HS.text, 1);
  } else if (family === "accessoryCircular") {
    widget.addAccessoryWidgetBackground = true;
    const sym = SFSymbol.named(symbolFor(w.icon));
    sym.applyFont(Font.semiboldSystemFont(16));
    const img = widget.addImage(sym.image);
    img.centerAlignImage();
    img.tintColor = Color.white();
    hsText(widget, `${w.temp}°`, Font.boldSystemFont(18), Color.white(), 1).centerAlignText();
  } else if (family === "accessoryRectangular") {
    hsText(widget, w.city.toUpperCase(), HS.eyebrow, Color.white(), 1);
    hsText(widget, `${w.temp}° · ${w.description}`, Font.boldSystemFont(15), Color.white(), 2);
    hsText(widget, stale ? "Offline" : `Feels like ${w.feels}°`, HS.caption, Color.white(), 1);
  } else {
    hsHeader(widget, w.city, symbolFor(w.icon));
    widget.addSpacer();
    const parts = sentenceParts(w);

    if (family === "small") {
      addSentence(widget, parts, 19, 138, 4);
    } else {
      const row = widget.addStack();
      row.layoutHorizontally();
      row.bottomAlignContent();
      const left = row.addStack();
      left.layoutVertically();
      addSentence(left, parts, family === "large" ? 28 : 21, family === "large" ? 330 : 200, family === "large" ? 4 : 3);
      if (family === "medium") {
        row.addSpacer();
        addDetails(row);
      } else {
        widget.addSpacer();
        const grid = widget.addStack();
        grid.layoutHorizontally();
        addDetails(grid, true);
      }
    }
    widget.addSpacer();
    hsText(widget, caption, HS.caption, HS.secondary, 1);
  }
}

widget.refreshAfterDate = new Date(Date.now() + REFRESH_MINUTES * 60 * 1000);

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentSmall();
Script.complete();

// High/low, humidity and wind: a column in medium, a row in large.
function addDetails(stack, asRow) {
  const box = stack.addStack();
  if (asRow) box.layoutHorizontally(); else box.layoutVertically();
  const items = [
    ["High · low", `${w.high}° · ${w.low}°`],
    ["Humidity", `${w.humidity}%`],
    ["Wind", windText(w.wind)],
  ];
  items.forEach(([label, value], i) => {
    const s = box.addStack();
    s.layoutVertically();
    hsText(s, label.toUpperCase(), HS.eyebrow, HS.secondary, 1);
    hsText(s, value, HS.title, HS.text, 1);
    if (i < items.length - 1) {
      if (asRow) box.addSpacer(); else box.addSpacer(8);
    }
  });
}
