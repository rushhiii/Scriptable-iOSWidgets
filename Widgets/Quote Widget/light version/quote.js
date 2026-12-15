// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-gray; icon-glyph: pen-nib;

// ─── Quote of the Day (light version) by @rushhiii ───
// Shows today's quote from zenquotes.io. No API key needed.
// Widget parameter (optional):
//   (empty)  follow the phone's light or dark mode
//   dark     always dark
//   light    always light
//   ipad     transparent background
// Sizes: small, medium, large, and Lock Screen (rectangular, inline).

const QUOTE_API_URL = "https://zenquotes.io/api/today";
const CACHE_FILE = "quote-light-cache.json";

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#C8A27A", light: "#8A6A45" };
const MODE = (args.widgetParameter || "").trim().toLowerCase();
// pick() returns the light or dark value, or a dynamic color that follows the phone.
const pick = (light, dark) =>
  MODE === "light" ? new Color(light) : MODE === "dark" ? new Color(dark) : Color.dynamic(new Color(light), new Color(dark));
const HS = {
  accent: pick(ACCENT.light, ACCENT.dark),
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
  if (MODE === "ipad") {
    w.backgroundColor = new Color("#000000", 0);
  } else {
    const g = new LinearGradient();
    g.colors = [pick("#FFFFFF", "#1C1C1E"), pick("#F2F2F7", "#0A0A0A")];
    g.locations = [0, 1];
    w.backgroundGradient = g;
  }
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
// Today's quote, cached so the widget still shows something offline.
async function getQuote() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), CACHE_FILE);
  try {
    const req = new Request(QUOTE_API_URL);
    req.timeoutInterval = 10;
    const res = await req.loadJSON();
    if (Array.isArray(res) && res[0] && res[0].q && res[0].a) {
      const data = { quote: res[0].q, author: res[0].a };
      fm.writeString(path, JSON.stringify(data));
      return { ...data, stale: false };
    }
  } catch (e) {
    console.log(`Quote request failed: ${e}`);
  }
  if (fm.fileExists(path)) {
    try {
      return { ...JSON.parse(fm.readString(path)), stale: true };
    } catch (e) {
      console.log(`Quote cache unreadable: ${e}`);
    }
  }
  return null;
}

// ── Layout ──
const family = config.widgetFamily || "medium";
const widget = hsWidget(family);
const data = await getQuote();

const QUOTE_FONT = {
  small: Font.semiboldSystemFont(15),
  medium: Font.semiboldSystemFont(19),
  large: Font.semiboldSystemFont(24),
};

if (family === "accessoryInline") {
  hsText(widget, data ? `“${data.quote}”` : "No quote yet", HS.body, HS.text, 1);
} else if (family.startsWith("accessory")) {
  if (data) {
    const q = hsText(widget, `“${data.quote}”`, Font.semiboldSystemFont(13), Color.white(), 3);
    q.minimumScaleFactor = 0.7;
    hsText(widget, `— ${data.author}`, HS.caption, Color.white(), 1);
  } else {
    hsText(widget, "Can't load today's quote", HS.caption, Color.white(), 2);
  }
} else {
  hsHeader(widget, family === "small" ? "Quote" : "Quote of the day", "quote.opening");
  widget.addSpacer();
  if (data) {
    const q = hsText(widget, `“${data.quote}”`, QUOTE_FONT[family] || QUOTE_FONT.medium, HS.text, family === "large" ? 10 : 6);
    q.minimumScaleFactor = 0.6;
    widget.addSpacer();
    const caption = data.stale ? `— ${data.author} · offline` : `— ${data.author}`;
    hsText(widget, caption, HS.caption, HS.secondary, 1);
  } else {
    // Never blank: say what went wrong and what to do.
    hsText(widget, "Can't reach zenquotes.io", HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, "Check your connection. Tap to try again.", HS.caption, HS.secondary, 2);
    widget.addSpacer();
  }
}

// A new quote each day; check a few times in case the first try was offline.
widget.refreshAfterDate = new Date(Date.now() + 3 * 60 * 60 * 1000);

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
