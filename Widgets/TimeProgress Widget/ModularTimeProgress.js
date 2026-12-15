// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: purple; icon-glyph: hourglass-half;

// ─── Modular Time Progress by @rushhiii ───
// How much of the day, week, month or year has passed.
// Widget parameter (one of):
//   (empty)      Today, this week, this month and this year as bars
//   day          today, with a ring
//   week         this week, with a ring
//   weeknum      week number of the year, with a ring
//   weeknumdot   week number of the year, as a grid of 52 dots
//   month        this month, as a grid of days
//   year         this year: ring (small), bar (medium), 365 dots (large)
//   alarm        countdown to the next alarm in ALARMS
// Sizes: small, medium, large, and Lock Screen (circular, rectangular, inline).

// ── Settings ──
const ALARMS = ["9:00 PM", "5:30 AM"]; // used by the "alarm" mode, 12-hour times
const WEEK_STARTS_MONDAY = true;       // false to start weeks on Sunday

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#FFD60A", light: "#A05A00" };
const HS = {
  accent: Color.dynamic(new Color(ACCENT.light), new Color(ACCENT.dark)),
  accentDraw: new Color(ACCENT.dark),
  accentDim: Color.dynamic(new Color(ACCENT.light, 0.25), new Color(ACCENT.dark, 0.25)),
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

// Eyebrow label on the left; on the right an SF Symbol name or an image.
function hsHeader(stack, label, right, color) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  hsText(row, String(label).toUpperCase(), HS.eyebrow, color || HS.accent, 1);
  row.addSpacer();
  if (right instanceof Image) {
    const img = row.addImage(right);
    img.imageSize = new Size(26, 26);
  } else if (right) {
    const sym = SFSymbol.named(right);
    if (sym) {
      sym.applyFont(Font.semiboldSystemFont(13));
      const img = row.addImage(sym.image);
      img.imageSize = new Size(15, 15);
      img.tintColor = color || HS.accent;
    }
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

// Progress bar made of stacks, so it follows light and dark mode.
function hsBar(stack, progress, width, height = 6, fill = HS.accent, track = HS.track) {
  const bar = stack.addStack();
  bar.size = new Size(width, height);
  bar.cornerRadius = height / 2;
  bar.backgroundColor = track;
  bar.layoutHorizontally();
  const done = Math.max(0, Math.min(1, progress)) * width;
  if (done >= 1) {
    const f = bar.addStack();
    f.size = new Size(Math.max(done, height), height);
    f.cornerRadius = height / 2;
    f.backgroundColor = fill;
  }
  bar.addSpacer();
  return bar;
}

// Ring drawn as an image. DrawContext can't use light/dark colors, so the
// track is the accent at 25% opacity, which reads on both backgrounds.
function hsRing(progress, size, lineWidth, color) {
  const ctx = new DrawContext();
  ctx.size = new Size(size, size);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  const r = (size - lineWidth) / 2;
  const c = size / 2;
  ctx.setStrokeColor(new Color(color.hex, 0.25));
  ctx.setLineWidth(lineWidth);
  ctx.strokeEllipse(new Rect(c - r, c - r, r * 2, r * 2));
  ctx.setFillColor(color);
  const sweep = 360 * Math.max(0, Math.min(1, progress));
  for (let deg = 0; deg <= sweep; deg += 2) {
    const a = (deg - 90) * Math.PI / 180;
    ctx.fillEllipse(new Rect(c + r * Math.cos(a) - lineWidth / 2, c + r * Math.sin(a) - lineWidth / 2, lineWidth, lineWidth));
  }
  return ctx.getImage();
}

// ── Time maths ──
const DAY_MS = 86400000;
const now = new Date();
const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const isLeapYear = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const isLeapDay = now.getMonth() === 1 && now.getDate() === 29;

function dayInfo() {
  const hours = Math.floor((now - startOfToday) / 3600000);
  return {
    label: now.toLocaleDateString([], { weekday: "long" }),
    progress: (now - startOfToday) / DAY_MS,
    caption: `${hours}h of 24h passed`,
    short: "Today",
  };
}

function weekInfo() {
  const offset = WEEK_STARTS_MONDAY ? (now.getDay() + 6) % 7 : now.getDay();
  const start = new Date(startOfToday.getTime() - offset * DAY_MS);
  return {
    label: "This week",
    progress: (now - start) / (7 * DAY_MS),
    caption: `Day ${offset + 1} of 7`,
    short: "This week",
  };
}

function weekNumberInfo() {
  const oneJan = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now - oneJan) / DAY_MS);
  const week = Math.min(52, Math.ceil((oneJan.getDay() + 1 + days) / 7));
  return { label: `Week ${week}`, progress: week / 52, week, caption: `${week} of 52 weeks`, short: `Week ${week}` };
}

function monthInfo() {
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const day = now.getDate();
  return {
    label: now.toLocaleDateString([], { month: "long" }),
    progress: (day - 1 + (now - startOfToday) / DAY_MS) / daysInMonth,
    day,
    total: daysInMonth,
    caption: `${day} of ${daysInMonth} days`,
    short: "This month",
  };
}

function yearInfo() {
  const year = now.getFullYear();
  const start = new Date(year, 0, 1);
  const total = isLeapYear(year) ? 366 : 365;
  const day = Math.floor((startOfToday - start) / DAY_MS) + 1;
  return {
    label: String(year),
    progress: (now - start) / (total * DAY_MS),
    day,
    total,
    caption: isLeapDay ? `Leap day · ${day} of ${total}` : `${day} of ${total} days`,
    short: "This year",
  };
}

const pct = p => Math.floor(Math.max(0, Math.min(1, p)) * 100);

// ── Layouts ──
const family = config.widgetFamily || "small";
const mode = (args.widgetParameter || "").trim().toLowerCase();
const width = family === "small" ? 138 : 332;
const widget = hsWidget(family);

// Lock Screen: the same for every mode.
function lockScreen(info) {
  if (family === "accessoryInline") {
    hsText(widget, `${info.label} · ${pct(info.progress)}%`, HS.body, HS.text, 1);
  } else if (family === "accessoryCircular") {
    widget.addAccessoryWidgetBackground = true;
    const ring = widget.addStack();
    ring.size = new Size(76, 76);
    ring.backgroundImage = hsRing(info.progress, 76, 6, Color.white());
    ring.centerAlignContent();
    hsText(ring, `${pct(info.progress)}%`, Font.boldSystemFont(17), Color.white(), 1).minimumScaleFactor = 0.6;
  } else {
    hsText(widget, info.label.toUpperCase(), HS.eyebrow, Color.white(), 1);
    hsText(widget, `${pct(info.progress)}%`, Font.boldSystemFont(22), Color.white(), 1);
    widget.addSpacer(4);
    hsBar(widget, info.progress, 150, 5, Color.white(), new Color("#FFFFFF", 0.3));
  }
}

// Label, hero percentage and caption, with a ring in the corner (small)
// or a big ring on the right (medium and large).
function ringLayout(info, symbol) {
  if (family === "small") {
    hsHeader(widget, info.label, hsRing(info.progress, 26, 5, HS.accentDraw));
    widget.addSpacer();
    hsHero(widget, pct(info.progress), "%");
    widget.addSpacer(4);
    hsText(widget, info.caption, HS.caption, HS.secondary, 1);
    return;
  }
  hsHeader(widget, info.label, symbol);
  widget.addSpacer();
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  const left = row.addStack();
  left.layoutVertically();
  hsHero(left, pct(info.progress), "%");
  left.addSpacer(4);
  hsText(left, info.caption, HS.caption, HS.secondary, 1);
  row.addSpacer();
  const size = family === "large" ? 150 : 96;
  const img = row.addImage(hsRing(info.progress, size, family === "large" ? 16 : 11, HS.accentDraw));
  img.imageSize = new Size(size, size);
  widget.addSpacer();
}

// A grid of dots, one per unit; passed units are in the accent.
function dotGrid(stack, count, done, columns, dotSize, gap) {
  const grid = stack.addStack();
  grid.layoutVertically();
  grid.spacing = gap;
  const font = Font.systemFont(dotSize);
  for (let r = 0; r < Math.ceil(count / columns); r++) {
    const line = grid.addStack();
    line.layoutHorizontally();
    line.spacing = gap;
    for (let c = 0; c < columns; c++) {
      const i = r * columns + c + 1;
      if (i > count) break;
      const dot = line.addText("●");
      dot.font = font;
      dot.lineLimit = 1;
      dot.textColor = i <= done ? HS.accent : HS.accentDim;
    }
  }
  return grid;
}

function dotLayout(info, count, done) {
  hsHeader(widget, info.label, "circle.grid.3x3.fill");
  widget.addSpacer();
  if (family === "small") {
    // 52 weeks: 13 x 4.  A month: 11 x 3.
    dotGrid(widget, count, done, count > 31 ? 13 : 11, count > 31 ? 7 : 8, count > 31 ? 3 : 4);
    widget.addSpacer();
    hsHero(widget, pct(info.progress), "%", HS.heroLong);
    hsText(widget, info.caption, HS.caption, HS.secondary, 1);
    return;
  }
  // A year: 24 x 16 (large only).  52 weeks: 26 x 2.  A month: 16 x 2.
  const year = count > 300;
  const columns = year ? 24 : count > 31 ? 26 : 16;
  const dot = year ? 8 : count > 31 ? 8 : 11;
  dotGrid(widget, count, done, columns, dot, year || count > 31 ? 4 : 5);
  widget.addSpacer();
  const row = widget.addStack();
  row.layoutHorizontally();
  row.bottomAlignContent();
  hsHero(row, pct(info.progress), "%", HS.heroLong);
  row.addSpacer();
  const cap = row.addStack();
  cap.setPadding(0, 0, 6, 0);
  hsText(cap, info.caption, HS.caption, HS.secondary, 1);
}

// Bar layout for one period (year, medium).
function barLayout(info, symbol) {
  hsHeader(widget, info.label, symbol);
  widget.addSpacer();
  hsHero(widget, pct(info.progress), "%");
  widget.addSpacer(8);
  hsBar(widget, info.progress, width);
  widget.addSpacer(8);
  hsText(widget, info.caption, HS.caption, HS.secondary, 1);
}

// Default: four periods as bars.
function overview() {
  const periods = [dayInfo(), weekInfo(), monthInfo(), yearInfo()];
  if (family === "small") {
    periods.forEach((p, i) => {
      const row = widget.addStack();
      row.layoutHorizontally();
      hsText(row, p.short, HS.caption, HS.text, 1);
      row.addSpacer();
      hsText(row, `${pct(p.progress)}%`, Font.semiboldSystemFont(11), HS.secondary, 1);
      widget.addSpacer(4);
      hsBar(widget, p.progress, width, 5);
      if (i < periods.length - 1) widget.addSpacer();
    });
    return;
  }
  const dateText = now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  const head = widget.addStack();
  head.layoutHorizontally();
  hsText(head, "TIME PROGRESS", HS.eyebrow, HS.accent, 1);
  head.addSpacer();
  hsText(head, dateText, HS.caption, HS.secondary, 1);
  widget.addSpacer();
  periods.forEach((p, i) => {
    const row = widget.addStack();
    row.layoutHorizontally();
    row.bottomAlignContent();
    hsText(row, p.short, family === "large" ? HS.title : HS.body, HS.text, 1);
    row.addSpacer();
    hsText(row, `${pct(p.progress)}%`, family === "large" ? Font.boldSystemFont(22) : Font.semiboldSystemFont(13), HS.text, 1);
    widget.addSpacer(family === "large" ? 8 : 4);
    hsBar(widget, p.progress, width, family === "large" ? 6 : 5);
    if (i < periods.length - 1) widget.addSpacer();
  });
}

// Alarm: the next time in ALARMS and how long until it.
function nextAlarm() {
  const times = ALARMS.map(t => {
    const [time, ampm = ""] = t.trim().toUpperCase().split(" ");
    let [h, m] = time.split(":").map(Number);
    if (ampm === "PM" && h < 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;
    const d = new Date(startOfToday);
    d.setHours(h, m || 0, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    return d;
  }).filter(d => !isNaN(d.getTime())).sort((a, b) => a - b);
  return times[0] || null;
}

function alarmLayout() {
  const next = nextAlarm();
  if (!next) {
    hsHeader(widget, "Next alarm", "alarm.fill");
    widget.addSpacer();
    hsText(widget, "No alarms set", HS.title, HS.text, 1);
    hsText(widget, 'Add times to ALARMS, like "6:30 AM"', HS.caption, HS.secondary, 2);
    return;
  }
  const mins = Math.round((next - now) / 60000);
  const until = `in ${Math.floor(mins / 60)}h ${mins % 60}m`;
  const [clock, ampm] = next.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).split(" ");
  if (family === "accessoryInline") {
    hsText(widget, `Alarm ${clock} ${ampm} · ${until}`, HS.body, HS.text, 1);
  } else if (family.startsWith("accessory")) {
    if (family === "accessoryCircular") widget.addAccessoryWidgetBackground = true;
    const sym = SFSymbol.named("alarm.fill");
    sym.applyFont(Font.semiboldSystemFont(12));
    const img = widget.addImage(sym.image);
    img.tintColor = Color.white();
    if (family === "accessoryCircular") img.centerAlignImage();
    const t = hsText(widget, `${clock}`, Font.boldSystemFont(family === "accessoryCircular" ? 15 : 22), Color.white(), 1);
    if (family === "accessoryCircular") t.centerAlignText();
    if (family === "accessoryRectangular") hsText(widget, `${ampm} · ${until}`, HS.caption, Color.white(), 1);
  } else {
    hsHeader(widget, "Next alarm", "alarm.fill");
    widget.addSpacer();
    hsHero(widget, clock, ampm);
    widget.addSpacer(4);
    hsText(widget, until, HS.caption, HS.secondary, 1);
    if (family !== "small" && ALARMS.length > 1) {
      widget.addSpacer(8);
      hsText(widget, `All alarms: ${ALARMS.join(" · ")}`, HS.caption, HS.secondary, 1);
    }
  }
  widget.refreshAfterDate = new Date(Date.now() + 5 * 60000);
}

// ── Dispatcher ──
const modes = {
  day: () => [dayInfo(), info => ringLayout(info, "sun.max.fill")],
  week: () => [weekInfo(), info => ringLayout(info, "calendar")],
  weeknum: () => [weekNumberInfo(), info => ringLayout(info, "calendar")],
  weeknumdot: () => [weekNumberInfo(), info => dotLayout(info, 52, info.week)],
  month: () => [monthInfo(), info => dotLayout(info, info.total, info.day)],
  year: () => [yearInfo(), info =>
    family === "small" ? ringLayout(info)
      : family === "large" ? dotLayout(info, info.total, info.day)
      : barLayout(info, "calendar")],
};

if (mode === "alarm") {
  alarmLayout();
} else if (modes[mode]) {
  const [info, layout] = modes[mode]();
  if (family.startsWith("accessory")) lockScreen(info);
  else layout(info);
} else if (family.startsWith("accessory")) {
  lockScreen(yearInfo());
} else {
  if (mode && mode !== "default") console.log(`Unknown mode "${mode}"; showing the overview.`);
  overview();
}

// The numbers move all day; refresh every 15 minutes (alarm sets its own).
if (!widget.refreshAfterDate) widget.refreshAfterDate = new Date(Date.now() + 15 * 60000);

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentSmall();
Script.complete();
