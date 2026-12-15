// icon-color: purple; icon-glyph: quote-right;

// ─── My Quotes (Google Sheets) by @rushhiii ───
// Shows a quote a day from a public Google Sheet, one tab per category.
// Widget parameter (all parts optional, comma-separated, any order):
//   category   myquotes, gita, test, zen, machiavelli, aurelius, fyodor, kafka
//   size       s, m or l: which quote lengths to pick from (defaults to the widget size)
//   row        a sheet row number, to always show that quote
// Example: "kafka, m"   or   "gita, 540"
// Sizes: small, medium, large, and Lock Screen (rectangular, inline).

// ── Settings ──
const defaultCategory = "machiavelli";
const SHEET_ID = "1amFMwf_j83eRLNOAWnqMNfA3ZyE6igqjZF_OrSNww84";
// The sheet can hold a font and background color for each quote (columns C and D).
// The house style ignores them; set this to true to use them again.
const USE_SHEET_COLORS = false;

const validSizes = ["s", "m", "l"];
const validCategories = ["myquotes", "gita", "test", "zen", "machiavelli", "aurelius", "fyodor", "kafka"];
const CATEGORY_NAMES = { myquotes: "My quotes", gita: "Gita", test: "Test", zen: "Zen", machiavelli: "Machiavelli", aurelius: "Aurelius", fyodor: "Dostoevsky", kafka: "Kafka" };

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#C8A27A", light: "#8A6A45" };
const HS = {
  accent: Color.dynamic(new Color(ACCENT.light), new Color(ACCENT.dark)),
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

// ── Parameters ──
const family = config.widgetFamily || "small";
const familySize = family === "medium" ? "m" : family === "large" ? "l" : "s";
const param = args.widgetParameter ? args.widgetParameter.trim().toLowerCase() : defaultCategory;
const parts = param.split(",");
let category = null;
let widgetSize = familySize;
let forcedIndex = null;
const unknown = [];

for (const p of parts) {
  const trimmed = p.trim();
  if (!trimmed) continue;
  if (validCategories.includes(trimmed)) category = trimmed;
  else if (validSizes.includes(trimmed)) widgetSize = trimmed;
  else if (!isNaN(parseInt(trimmed))) forcedIndex = parseInt(trimmed);
  else unknown.push(trimmed);
}
if (!category && !unknown.length) category = defaultCategory;

// ── Data ──
const fm = FileManager.iCloud();
const cachePath = category ? fm.joinPath(fm.documentsDirectory(), `.cache/myquotes-${category}-${widgetSize}.json`) : null;

function getColor(hex) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return null;
  try {
    return new Color(hex);
  } catch (_) {
    return null;
  }
}

// Same quote all day for a given size; different sizes show different quotes.
function getDailyIndex(length, sizeKey) {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const sizeOffset = { s: 1, m: 2, l: 3 };
  return (seed + sizeOffset[sizeKey]) % length;
}

function isQuoteTooLong(quote, author, sizeKey) {
  const length = `“${quote}”— ${author}`.length;
  if (sizeKey === "s") return length < 1 || length > 140;
  if (sizeKey === "m") return length <= 140 || length > 260;
  if (sizeKey === "l") return length <= 260;
  return false;
}

async function getQuoteFromSheet(rowNumber = null) {
  try {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${category}`;
    const req = new Request(url);
    req.timeoutInterval = 15;
    const raw = await req.loadString();
    const json = JSON.parse(raw.match(/google.visualization.Query.setResponse\((.+)\)/s)[1]);
    const rows = json.table.rows.map(r => r.c.map(c => (c ? c.v : "")));
    const usable = rows.filter(r => r[0] && r[1]);

    let row;
    if (rowNumber !== null && rowNumber >= 2) row = rows[rowNumber - 1];
    if (!row || !row[0]) {
      const fitting = usable.filter(([q, a]) => !isQuoteTooLong(q, a, widgetSize));
      row = fitting.length
        ? fitting[getDailyIndex(fitting.length, widgetSize)]
        : usable[getDailyIndex(usable.length, widgetSize)];
    }
    if (!row) throw new Error("The sheet tab has no quotes");

    const [quote, author, fontHex, bgHex] = row;
    const data = { quote, author, fontHex, bgHex };
    try {
      const dir = fm.joinPath(fm.documentsDirectory(), ".cache");
      if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
      fm.writeString(cachePath, JSON.stringify(data));
    } catch (e) {
      console.log(`Could not cache the quote: ${e}`);
    }
    return { ...data, stale: false };
  } catch (err) {
    console.log(`Sheet request failed: ${err}`);
    try {
      if (fm.fileExists(cachePath)) return { ...JSON.parse(fm.readString(cachePath)), stale: true };
    } catch (e) {
      console.log(`Quote cache unreadable: ${e}`);
    }
    return null;
  }
}

// ── Layout ──
const QUOTE_FONT = {
  small: Font.semiboldSystemFont(14),
  medium: Font.semiboldSystemFont(17),
  large: Font.semiboldSystemFont(22),
};

const widget = hsWidget(family);
const data = category ? await getQuoteFromSheet(forcedIndex) : null;

if (!data) {
  // Never blank: say what went wrong and what to do.
  const title = category ? "Can't reach the quote sheet" : `Unknown category "${unknown[0]}"`;
  const detail = category ? "Check your connection. Tap to try again." : `Use one of: ${validCategories.join(", ")}`;
  if (family === "accessoryInline") {
    hsText(widget, title, HS.body, HS.text, 1);
  } else if (family.startsWith("accessory")) {
    hsText(widget, title, HS.caption, Color.white(), 3);
  } else {
    hsHeader(widget, "Quote", "quote.opening");
    widget.addSpacer();
    hsText(widget, title, HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, detail, HS.caption, HS.secondary, 4);
    widget.addSpacer();
  }
} else if (family === "accessoryInline") {
  hsText(widget, `“${data.quote}”`, HS.body, HS.text, 1);
} else if (family.startsWith("accessory")) {
  const q = hsText(widget, `“${data.quote}”`, Font.semiboldSystemFont(13), Color.white(), 3);
  q.minimumScaleFactor = 0.7;
  if (data.author) hsText(widget, `— ${data.author}`, HS.caption, Color.white(), 1);
} else {
  const fontColor = USE_SHEET_COLORS ? getColor(data.fontHex) : null;
  const bgColor = USE_SHEET_COLORS ? getColor(data.bgHex) : null;
  if (bgColor) widget.backgroundColor = bgColor;

  hsHeader(widget, `Quote · ${CATEGORY_NAMES[category]}`, "quote.opening", fontColor);
  widget.addSpacer();
  const q = hsText(widget, `“${data.quote}”`, QUOTE_FONT[family] || QUOTE_FONT.medium, fontColor || HS.text, family === "large" ? 12 : 7);
  q.minimumScaleFactor = 0.6;
  widget.addSpacer();
  if (data.author || data.stale) {
    const caption = [data.author ? `— ${data.author}` : "", data.stale ? "offline" : ""].filter(Boolean).join(" · ");
    hsText(widget, caption, HS.caption, fontColor || HS.secondary, 1);
  }
}

// New quote at midnight.
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
tomorrow.setHours(0, 0, 0, 0);
widget.refreshAfterDate = tomorrow;

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentSmall();
Script.complete();
