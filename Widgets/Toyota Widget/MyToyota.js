// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: #00C3FF; icon-glyph: magic;

// ─── Car Widget by @rushhiii ───
// A dashboard card for your car. Edit CAR below; the values are sample data.
// Sizes: small, medium, large (with a photo), and Lock Screen (rectangular, inline).

// ── Settings ──
const CAR = {
  brand: "Toyota",
  model: "Corolla",
  year: 2020,
  mileage: 23456,
  unit: "mi",          // "mi" or "km"
  fuel: "Gasoline",
  status: "Locked",    // "Locked" or "Unlocked"
  imageURL: "https://dbhdyzvm8lm25.cloudfront.net/stills_0640_png/MY2020/13478/13478_st0640_116.png",
};

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#FF453A", light: "#D70015" };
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

// Big number with a small unit after it.
function hsHero(stack, value, unit, font) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.bottomAlignContent();
  const v = hsText(row, value, font || HS.hero, HS.text, 1);
  v.minimumScaleFactor = 0.5;
  if (unit) {
    row.addSpacer(4);
    const u = row.addStack();
    u.setPadding(0, 0, 6, 0);
    hsText(u, unit, HS.unit, HS.secondary, 1);
  }
  return row;
}

// ── Layout ──
const family = config.widgetFamily || "large";
const widget = hsWidget(family);
const lockSymbol = CAR.status.toLowerCase() === "locked" ? "lock.fill" : "lock.open.fill";
const mileage = CAR.mileage.toLocaleString();
const caption = `${CAR.status} · ${CAR.fuel}`;

if (family === "accessoryInline") {
  hsText(widget, `${CAR.model} · ${mileage} ${CAR.unit} · ${CAR.status}`, HS.body, HS.text, 1);
} else if (family === "accessoryRectangular") {
  hsText(widget, `${CAR.brand} ${CAR.model}`.toUpperCase(), HS.eyebrow, Color.white(), 1);
  hsText(widget, `${mileage} ${CAR.unit}`, Font.boldSystemFont(22), Color.white(), 1);
  hsText(widget, caption, HS.caption, Color.white(), 1);
} else if (family === "accessoryCircular") {
  widget.addAccessoryWidgetBackground = true;
  const sym = SFSymbol.named(lockSymbol);
  sym.applyFont(Font.semiboldSystemFont(22));
  const img = widget.addImage(sym.image);
  img.centerAlignImage();
  img.tintColor = Color.white();
} else if (family === "small") {
  hsHeader(widget, CAR.brand, lockSymbol);
  widget.addSpacer();
  hsText(widget, `${CAR.model} ${CAR.year}`, HS.title, HS.text, 1);
  hsHero(widget, mileage, CAR.unit, HS.heroLong);
  widget.addSpacer(4);
  hsText(widget, caption, HS.caption, HS.secondary, 1);
} else if (family === "medium") {
  hsHeader(widget, CAR.brand, lockSymbol);
  widget.addSpacer();
  const row = widget.addStack();
  row.layoutHorizontally();
  row.bottomAlignContent();
  const left = row.addStack();
  left.layoutVertically();
  hsText(left, `${CAR.model} ${CAR.year}`, HS.title, HS.text, 1);
  hsHero(left, mileage, CAR.unit, HS.heroLong);
  row.addSpacer();
  const right = row.addStack();
  right.layoutVertically();
  addDetail(right, "Fuel", CAR.fuel);
  right.addSpacer(8);
  addDetail(right, "Status", CAR.status);
} else {
  hsHeader(widget, CAR.brand, lockSymbol);
  widget.addSpacer(8);
  const photo = await loadCarImage();
  if (photo) {
    const imgRow = widget.addStack();
    imgRow.addSpacer();
    const img = imgRow.addImage(photo);
    img.imageSize = new Size(300, 150);
    imgRow.addSpacer();
  }
  widget.addSpacer();
  hsText(widget, `${CAR.model} ${CAR.year}`, HS.title, HS.text, 1);
  hsHero(widget, mileage, CAR.unit);
  widget.addSpacer(12);
  const grid = widget.addStack();
  grid.layoutHorizontally();
  addDetail(grid, "Year", String(CAR.year));
  grid.addSpacer();
  addDetail(grid, "Fuel", CAR.fuel);
  grid.addSpacer();
  addDetail(grid, "Status", CAR.status);
}

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentLarge();
Script.complete();

// ── Helpers ──
function addDetail(stack, label, value) {
  const s = stack.addStack();
  s.layoutVertically();
  hsText(s, label.toUpperCase(), HS.eyebrow, HS.secondary, 1);
  s.addSpacer(2);
  hsText(s, value, HS.title, HS.text, 1);
}

// The photo is optional: if it can't load, the card simply has no picture.
async function loadCarImage() {
  try {
    const req = new Request(CAR.imageURL);
    req.timeoutInterval = 10;
    return await req.loadImage();
  } catch (e) {
    console.log(`Car image failed to load: ${e}`);
    return null;
  }
}
