// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-purple; icon-glyph: calendar-alt;

// ─── Class Schedule by @rushhiii ───
// Shows today's classes from a Google Sheet published as CSV, with a countdown
// to the next one. Sheet columns: Day, Start, End, Title, Type, Section, Building, Location
// (Day is a name like "Monday" or a number 0-6 with 0 = Sunday; Start and End are 24-hour "HH:MM").
// Widget parameter (optional):
//   (empty)          today
//   get <day>        another day, for example "get fri"
//   full view        Monday to Friday side by side (best in large)
//   test <day> <HH:MM>  pretend it is that day and time, for example "test mon 10:30"
// Sizes: small, medium, large, and Lock Screen (rectangular, inline).

// ── Settings ──
const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/......./pub?output=csv"; // YOUR_SHEET_URL
const TAP_URL = ""; // optional: a link to open when you tap the widget, like your course portal
const CACHE_FOLDER = ".cache";
const CACHE_FILE = "schedule_cache.json";

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#7D7AFF", light: "#3634A3" };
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

// Eyebrow label on the left, a caption on the right.
function hsHeader(stack, label, right) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  hsText(row, String(label).toUpperCase(), HS.eyebrow, HS.accent, 1);
  row.addSpacer();
  if (right) hsText(row, right, HS.caption, HS.secondary, 1);
  return row;
}

function hsDivider(stack, width) {
  const line = stack.addStack();
  line.size = new Size(width, 1);
  line.backgroundColor = HS.track;
}

// ── Parameters ──
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAY_SHORT = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
const param = (args.widgetParameter || "").trim().toLowerCase();
const family = config.widgetFamily || "large";

let now = new Date();
let dayIndex = now.getDay();
let otherDay = false;

if (param.startsWith("test ")) {
  const [, d, t] = param.split(/\s+/);
  if (d && DAY_SHORT.hasOwnProperty(d.slice(0, 3))) dayIndex = DAY_SHORT[d.slice(0, 3)];
  if (/^\d{1,2}:\d{2}$/.test(t || "")) {
    const [h, m] = t.split(":").map(Number);
    now = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
  }
} else if (param.startsWith("get ")) {
  const d = (param.split(/\s+/)[1] || "").slice(0, 3);
  if (DAY_SHORT.hasOwnProperty(d)) {
    dayIndex = DAY_SHORT[d];
    otherDay = dayIndex !== now.getDay();
  }
}
const fullView = param.startsWith("full view");
const dayName = DAY_NAMES[dayIndex];
const nowMinutes = now.getHours() * 60 + now.getMinutes();

// ── Data ──
const fm = FileManager.iCloud();
const cacheDir = fm.joinPath(fm.documentsDirectory(), CACHE_FOLDER);
const cachePath = fm.joinPath(cacheDir, CACHE_FILE);

function parseCSV(csv) {
  const rows = csv.trim().split(/\r?\n/).map(row => row.split(","));
  const header = rows.shift().map(h => h.trim());
  return rows.map(row => {
    const obj = {};
    header.forEach((h, i) => { obj[h] = row[i] ? row[i].trim() : ""; });
    if (/^[0-6]$/.test(obj.Day)) obj.Day = DAY_NAMES[Number(obj.Day)];
    return obj;
  }).filter(o => o.Start && o.End && o.Day);
}

// Returns { schedule, updated, stale } or { error }.
async function getSchedule() {
  if (SHEET_URL.includes(".......")) {
    return { error: { title: "Add your sheet link", detail: "Paste your published CSV link into SHEET_URL" } };
  }
  try {
    const req = new Request(SHEET_URL);
    req.timeoutInterval = 10;
    const schedule = parseCSV(await req.loadString());
    try {
      if (!fm.fileExists(cacheDir)) fm.createDirectory(cacheDir, true);
      fm.writeString(cachePath, JSON.stringify({ data: schedule, timestamp: Date.now() }));
    } catch (e) {
      console.log(`Could not cache the schedule: ${e}`);
    }
    return { schedule, updated: Date.now(), stale: false };
  } catch (e) {
    console.log(`Schedule request failed: ${e}`);
  }
  try {
    if (fm.fileExists(cachePath)) {
      if (!fm.isFileDownloaded(cachePath)) await fm.downloadFileFromiCloud(cachePath);
      const cached = JSON.parse(fm.readString(cachePath));
      return { schedule: cached.data || [], updated: cached.timestamp, stale: true };
    }
  } catch (e) {
    console.log(`Schedule cache unreadable: ${e}`);
  }
  return { error: { title: "Can't reach your sheet", detail: "Check your connection. Tap to try again." } };
}

// ── Helpers ──
const toMinutes = hhmm => {
  const [h, m] = String(hhmm).split(":").map(Number);
  return h * 60 + (m || 0);
};
const clock = mins => new Date(2000, 0, 1, Math.floor(mins / 60), mins % 60)
  .toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const duration = mins => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h && m ? `${h} hr ${m} min` : h ? `${h} hr` : `${m} min`;
};
const where = c => [c.Building, c.Location].filter(Boolean).join(" ");
const kind = c => [c.Type, c.Section ? `Sec ${c.Section}` : ""].filter(Boolean).join(" · ");

function classesFor(schedule, name) {
  return schedule
    .filter(c => (c.Day || "").toLowerCase() === name.toLowerCase())
    .sort((a, b) => toMinutes(a.Start) - toMinutes(b.Start));
}

// The class that matters now: the one in progress, else the next one.
function focus(classes) {
  if (otherDay) return { cls: classes[0], status: classes[0] ? `First class at ${clock(toMinutes(classes[0].Start))}` : "" };
  const current = classes.find(c => nowMinutes >= toMinutes(c.Start) && nowMinutes < toMinutes(c.End));
  if (current) return { cls: current, status: `Ends in ${duration(toMinutes(current.End) - nowMinutes)}`, live: true };
  const next = classes.find(c => nowMinutes < toMinutes(c.Start));
  if (next) return { cls: next, status: `Starts in ${duration(toMinutes(next.Start) - nowMinutes)}` };
  return { cls: null, status: "Done for the day" };
}

// One class as a row: time on the left, title and details on the right.
function addClassRow(stack, c, compact) {
  const past = !otherDay && nowMinutes >= toMinutes(c.End);
  const live = !otherDay && nowMinutes >= toMinutes(c.Start) && !past;
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  const time = row.addStack();
  time.size = new Size(compact ? 58 : 64, 0);
  hsText(time, clock(toMinutes(c.Start)), HS.caption, live ? HS.accent : HS.secondary, 1);
  time.addSpacer();
  row.addSpacer(8);
  const col = row.addStack();
  col.layoutVertically();
  hsText(col, c.Title, compact ? HS.body : HS.title, past ? HS.secondary : HS.text, 1);
  if (!compact) hsText(col, [kind(c), where(c)].filter(Boolean).join(" · "), HS.caption, HS.secondary, 1);
  row.addSpacer();
}

// ── Layout ──
const widget = hsWidget(family);
const result = await getSchedule();

if (result.error) {
  if (family === "accessoryInline") {
    hsText(widget, result.error.title, HS.body, HS.text, 1);
  } else if (family.startsWith("accessory")) {
    hsText(widget, result.error.title, HS.caption, Color.white(), 3);
  } else {
    hsHeader(widget, "Schedule");
    widget.addSpacer();
    hsText(widget, result.error.title, HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, result.error.detail, HS.caption, HS.secondary, 3);
    widget.addSpacer();
  }
} else if (fullView && !family.startsWith("accessory")) {
  // Monday to Friday, one column each.
  const row = widget.addStack();
  row.layoutHorizontally();
  for (let d = 1; d <= 5; d++) {
    const col = row.addStack();
    col.layoutVertically();
    hsText(col, DAY_NAMES[d].slice(0, 3).toUpperCase(), HS.eyebrow, d === new Date().getDay() ? HS.accent : HS.secondary, 1);
    col.addSpacer(8);
    const classes = classesFor(result.schedule, DAY_NAMES[d]);
    if (!classes.length) hsText(col, "Free", HS.caption, HS.secondary, 1);
    classes.forEach(c => {
      hsText(col, clock(toMinutes(c.Start)), HS.caption, HS.secondary, 1);
      const t = hsText(col, c.Title, Font.semiboldSystemFont(11), HS.text, 2);
      t.minimumScaleFactor = 0.8;
      col.addSpacer(6);
    });
    col.addSpacer();
    if (d < 5) row.addSpacer();
  }
} else {
  const classes = classesFor(result.schedule, dayName);
  const f = focus(classes);
  const count = `${classes.length} class${classes.length === 1 ? "" : "es"}`;
  const label = otherDay ? `${dayName} (preview)` : dayName;

  if (family === "accessoryInline") {
    hsText(widget, f.cls ? `${f.cls.Title} · ${f.status}` : classes.length ? f.status : "No classes today", HS.body, HS.text, 1);
  } else if (family.startsWith("accessory")) {
    hsText(widget, label.toUpperCase(), HS.eyebrow, Color.white(), 1);
    hsText(widget, f.cls ? f.cls.Title : classes.length ? f.status : "No classes", Font.boldSystemFont(15), Color.white(), 2);
    if (f.cls) hsText(widget, `${f.status}${where(f.cls) ? ` · ${where(f.cls)}` : ""}`, HS.caption, Color.white(), 1);
  } else {
    hsHeader(widget, family === "small" ? label.slice(0, 3) + (otherDay ? " (preview)" : "") : label, count);
    widget.addSpacer(family === "large" ? 12 : 8);

    if (!classes.length) {
      widget.addSpacer();
      hsText(widget, otherDay ? `No classes on ${dayName}` : "No classes today", HS.title, HS.text, 2);
      widget.addSpacer();
    } else {
      // The class that matters now, big.
      const featured = f.cls || classes[classes.length - 1];
      const title = hsText(widget, featured.Title, family === "small" ? Font.boldSystemFont(17) : Font.boldSystemFont(22), f.cls ? HS.text : HS.secondary, 2);
      title.minimumScaleFactor = 0.7;
      widget.addSpacer(2);
      const statusLine = [f.status, f.cls && family !== "small" ? where(f.cls) : ""].filter(Boolean).join(" · ");
      hsText(widget, statusLine, Font.semiboldSystemFont(family === "small" ? 11 : 13), HS.accent, 2);
      if (family === "small") {
        widget.addSpacer();
        if (f.cls) hsText(widget, `${clock(toMinutes(f.cls.Start))} · ${where(f.cls) || kind(f.cls)}`, HS.caption, HS.secondary, 1);
      } else {
        widget.addSpacer(family === "large" ? 12 : 8);
        if (family === "large") {
          hsDivider(widget, 332);
          widget.addSpacer(12);
          classes.slice(0, 5).forEach((c, i) => {
            addClassRow(widget, c, false);
            if (i < Math.min(classes.length, 5) - 1) widget.addSpacer(10);
          });
          if (classes.length > 5) {
            widget.addSpacer(6);
            hsText(widget, `+${classes.length - 5} more`, HS.caption, HS.secondary, 1);
          }
        } else {
          // Medium: the next two classes after the featured one.
          const after = classes.filter(c => toMinutes(c.Start) > toMinutes(featured.Start)).slice(0, 2);
          after.forEach((c, i) => {
            addClassRow(widget, c, true);
            if (i < after.length - 1) widget.addSpacer(4);
          });
        }
        widget.addSpacer();
      }
    }
    if (result.stale) {
      const updated = new Date(result.updated).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
      hsText(widget, `Offline · last updated ${updated}`, HS.caption, HS.secondary, 1);
    }
  }
}

if (TAP_URL) widget.url = TAP_URL;
widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentLarge();
Script.complete();
