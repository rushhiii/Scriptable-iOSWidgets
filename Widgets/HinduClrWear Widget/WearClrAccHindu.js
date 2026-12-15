// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: orange; icon-glyph: tshirt;

// ─── Hindu Color Wear by @rushhiii ───
// Shows the traditional color to wear today, with its ruling deity and planet.
// Sizes: small, medium (the whole week), large (with the meaning), and Lock Screen.

const DAYS = [
  { day: "Sunday",    colorName: "Red",        color: "#FF0000", ruler: "Surya · Sun",     reason: "Red symbolizes energy, vitality, and power. It is associated with Surya (the Sun God), promoting leadership, strength, and the dispelling of negativity." },
  { day: "Monday",    colorName: "White",      color: "#FFFFFF", ruler: "Chandra · Moon",  reason: "White stands for peace, purity, and calmness. Monday is sacred to Lord Shiva, and wearing white invites mental clarity, emotional healing, and spiritual focus." },
  { day: "Tuesday",   colorName: "Orange-Red", color: "#FF4500", ruler: "Mangal · Mars",   reason: "Orange-Red embodies strength, passion, and courage. Tuesday is linked to Lord Hanuman, encouraging fearlessness, perseverance, and active energy." },
  { day: "Wednesday", colorName: "Green",      color: "#00A86B", ruler: "Budh · Mercury",  reason: "Green represents growth, prosperity, and renewal. Wednesday is ruled by Mercury (Budh), supporting wisdom, communication skills, and balanced thinking." },
  { day: "Thursday",  colorName: "Yellow",     color: "#FFD700", ruler: "Guru · Jupiter",  reason: "Yellow signifies knowledge, learning, and positivity. Thursday, governed by Jupiter (Guru), promotes wisdom, wealth, and spiritual development." },
  { day: "Friday",    colorName: "Light Blue", color: "#87CEFA", ruler: "Shukra · Venus",  reason: "Light Blue represents devotion, harmony, and beauty. Fridays are associated with Goddess Durga and Venus (Shukra), nurturing relationships, love, and creativity." },
  { day: "Saturday",  colorName: "Black",      color: "#000000", ruler: "Shani · Saturn",  reason: "Black symbolizes protection, discipline, and endurance. Saturday belongs to Shani (Saturn), wearing black helps absorb negativity and strengthen resilience." },
];

// ── House style (shared by every widget in this repo; here the accent is the day's color) ──
const HS = {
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

// Text in the day's color, unless that color would vanish into the background
// (white on the light card, black on the dark card).
function dayTextColor(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  const lum = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  const c = new Color(hex);
  return Color.dynamic(lum > 0.75 ? new Color("#6C6C70") : c, lum < 0.2 ? new Color("#98989F") : c);
}

// Round color swatch with a thin outline, so white and black still show.
function addSwatch(stack, hex, size) {
  const s = stack.addStack();
  s.size = new Size(size, size);
  s.cornerRadius = size / 2;
  s.backgroundColor = new Color(hex);
  s.borderColor = HS.track;
  s.borderWidth = 1;
  return s;
}

// ── Layout ──
const family = config.widgetFamily || "medium";
const todayIndex = new Date().getDay();
const today = DAYS[todayIndex];
const accent = dayTextColor(today.color);
const widget = hsWidget(family);

if (family === "accessoryInline") {
  hsText(widget, `${today.day} · wear ${today.colorName}`, HS.body, HS.text, 1);
} else if (family === "accessoryCircular") {
  widget.addAccessoryWidgetBackground = true;
  const sym = SFSymbol.named("tshirt.fill");
  sym.applyFont(Font.semiboldSystemFont(18));
  const img = widget.addImage(sym.image);
  img.centerAlignImage();
  img.tintColor = Color.white();
  const t = hsText(widget, today.colorName, Font.semiboldSystemFont(11), Color.white(), 1);
  t.centerAlignText();
  t.minimumScaleFactor = 0.6;
} else if (family === "accessoryRectangular") {
  hsText(widget, today.day.toUpperCase(), HS.eyebrow, Color.white(), 1);
  hsText(widget, today.colorName, Font.boldSystemFont(22), Color.white(), 1);
  hsText(widget, today.ruler, HS.caption, Color.white(), 1);
} else if (family === "small") {
  hsText(widget, today.day.toUpperCase(), HS.eyebrow, accent, 1);
  widget.addSpacer();
  addToday(widget, 44, Font.boldSystemFont(30));
  widget.addSpacer();
  hsText(widget, today.ruler, HS.caption, HS.secondary, 1);
} else if (family === "medium") {
  const row = widget.addStack();
  row.layoutHorizontally();
  const left = row.addStack();
  left.layoutVertically();
  hsText(left, today.day.toUpperCase(), HS.eyebrow, accent, 1);
  left.addSpacer();
  addToday(left, 36, Font.boldSystemFont(26));
  left.addSpacer();
  hsText(left, today.ruler, HS.caption, HS.secondary, 1);
  row.addSpacer(16);
  addWeek(row, 7);
} else {
  hsText(widget, today.day.toUpperCase(), HS.eyebrow, accent, 1);
  widget.addSpacer(12);
  addToday(widget, 44, Font.boldSystemFont(30));
  widget.addSpacer(8);
  hsText(widget, today.ruler, HS.caption, HS.secondary, 1);
  widget.addSpacer(12);
  const reason = hsText(widget, today.reason, HS.body, HS.text, 5);
  reason.minimumScaleFactor = 0.8;
  widget.addSpacer();
  addWeek(widget, 7);
}

// Refresh just after midnight, when the color changes.
const midnight = new Date();
midnight.setHours(24, 1, 0, 0);
widget.refreshAfterDate = midnight;

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();

// ── Helpers ──
function addToday(stack, swatchSize, font) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  addSwatch(row, today.color, swatchSize);
  row.addSpacer(12);
  const name = hsText(row, today.colorName, font, HS.text, 2);
  name.minimumScaleFactor = 0.6;
}

// The week starting today, one line per day; today is in full color.
function addWeek(stack, count) {
  const list = stack.addStack();
  list.layoutVertically();
  for (let i = 0; i < count; i++) {
    const d = DAYS[(todayIndex + i) % 7];
    const isToday = i === 0;
    const line = list.addStack();
    line.layoutHorizontally();
    line.centerAlignContent();
    addSwatch(line, d.color, 10);
    line.addSpacer(8);
    hsText(line, d.day.slice(0, 3), HS.caption, isToday ? HS.text : HS.secondary, 1);
    line.addSpacer(8);
    hsText(line, d.colorName, isToday ? Font.semiboldSystemFont(11) : HS.caption, isToday ? HS.text : HS.secondary, 1);
    if (i < count - 1) list.addSpacer(4);
  }
}
