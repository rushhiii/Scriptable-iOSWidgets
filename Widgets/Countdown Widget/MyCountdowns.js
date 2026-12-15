// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-green; icon-glyph: clock;

// === CONFIG ===
const SHEET_API_URL = "https://script.google.com/macros/s/..../exec"; // YOUR API URL here

// === Fetch Data from Google Sheets Web App (instead of local JSON) ===
const req = new Request(SHEET_API_URL);

// === Local cache setup ===
const fm = FileManager.iCloud();
const dataDir = fm.joinPath(fm.documentsDirectory(), ".cache");
if (!fm.fileExists(dataDir)) fm.createDirectory(dataDir);

const dataPath = fm.joinPath(dataDir, "events_cache.json");

// Fetch data from online or fallback to local cache
async function loadEventData() {
  try {
    const req = new Request(SHEET_API_URL);
    const data = await req.loadJSON();
    fm.writeString(dataPath, JSON.stringify(data)); // update local cache
    return data;
  } catch (e) {
    if (fm.fileExists(dataPath)) {
      const data = JSON.parse(fm.readString(dataPath));
      return data;
    } else {
      throw new Error("No data available online or locally.");
    }
  }
}

// If the sheet can't be reached and there is no cache, the widget explains instead of crashing.
let loadError = null;
let events = [];
try {
  events = await loadEventData();
} catch (e) {
  loadError = e;
  console.log(`Could not load events: ${e}`);
}


// const events = await req.loadJSON();

const titleSuffixes = {
  "🎂": "'s Birthday",
  "🥂": "'s Anniversary",
  "🗓": "", // relationships
  "🔱": "",
  "default": ""
};

const ageSuffixMap = {
  "🎂": ["turning ", ""],
  "🥂": ["", " yrs together"],
  "🔱": ["", " yrs observed"],
  "🗓": ["", " yrs together"],
  "default": ["turning ", " years"]
};

const todaySuffixes = {
  "🎂": ["You are ", " 🥳"],
  "🥂": ["", " together 🥳"],
  "🗓": ["", " together 🥳"],
  "🔱": ["", " observed"],
  "default": ["", " 🥳"]
};


// === Parameter Handling for Small Widget ===
const param = args.widgetParameter ? args.widgetParameter.trim().toLowerCase() : null;
// Find the most recent upcoming event (soonest event)
let selectedEvent = events.reduce((closest, event) => {
  const daysToEvent = daysUntil(event.date);
  const daysToClosest = daysUntil(closest.date);
  return daysToEvent < daysToClosest ? event : closest;
}, events[0]);
let showAgeMode = false; // default off
let page = 1; // default page

if (param) {
  const parts = param.split(',').map(p => p.trim().toLowerCase());

  parts.forEach(p => {
    if (p.startsWith("pg")) {
      // Handle pagination (pg1, pg2, etc.)
      page = parseInt(p.slice(2)) || 1;
    } else if (p === "age") {
      // Activate age display mode
      showAgeMode = true;
    } else if (!isNaN(p)) {
      // Select event by numeric index
      const index = parseInt(p) - 1;
      if (index >= 0 && index < events.length) {
        selectedEvent = events[index];
      }
    } else {
      // Select event by matching name (case-insensitive)
      const match = events.find(e => e.name.toLowerCase().includes(p));
      if (match) selectedEvent = match;
    }
  });
}


// if (param && param !== "col") {
//   const parts = param.split(',').map(p => p.trim());
//   if (parts.includes("age")) showAgeMode = true;

//   const otherParam = parts.find(p => p !== "age");
//   if (otherParam) {
//     if (!isNaN(otherParam)) {
//       const index = parseInt(otherParam) - 1;
//       if (index >= 0 && index < events.length) {
//         selectedEvent = events[index];
//       }
//     } else {
//       const match = events.find(e => e.name.toLowerCase().includes(otherParam));
//       if (match) selectedEvent = match;
//     }
//   }
// }

// === Countdown Utils ===
function upcomingDateInCurrentYear(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // an event today still counts as upcoming
  const d = parseLocalDate(dateStr);
  let upcoming = new Date(today.getFullYear(), d.getMonth(), d.getDate());
  if (upcoming < today) {
    upcoming.setFullYear(today.getFullYear() + 1);
  }
  return upcoming;
}
events.sort((a, b) => upcomingDateInCurrentYear(a.date) - upcomingDateInCurrentYear(b.date));

// "YYYY-MM-DD" and "M/D/YYYY" are read as local dates. new Date("YYYY-MM-DD")
// reads UTC midnight, which is the evening before in the Americas.
function parseLocalDate(dateStr) {
  if (dateStr instanceof Date) return new Date(dateStr.getFullYear(), dateStr.getMonth(), dateStr.getDate());
  const s = String(dateStr).trim();
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  const us = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (us) return new Date(Number(us[3]), Number(us[1]) - 1, Number(us[2]));
  const d = new Date(s);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let eventDate = parseLocalDate(dateStr);
  eventDate.setFullYear(today.getFullYear());

  if (eventDate < today) {
    eventDate.setFullYear(today.getFullYear() + 1);
  }

  return Math.round((eventDate - today) / (1000 * 60 * 60 * 24));
}

function calculateAgeData(dateStr, today) {
  const birthDate = parseLocalDate(dateStr);
  const thisYearBday = new Date(birthDate);
  thisYearBday.setFullYear(today.getFullYear());
  thisYearBday.setHours(0, 0, 0, 0);

  const lastBday = new Date(thisYearBday);
  const nextBday = new Date(thisYearBday);
  nextBday.setFullYear(nextBday.getFullYear() + 1);

  const ageWhole = today.getFullYear() - birthDate.getFullYear();
  const ageDecimal = ageWhole + (today - lastBday) / (nextBday - lastBday);

  return { birthDate, thisYearBday, ageDecimal };
}

function formatDate(dateStr) {
  const d = parseLocalDate(dateStr);
  const df = new DateFormatter();
  df.dateFormat = "EEE, MMM d"; // e.g., Sat, Aug 23
  return df.string(d);
}

function formatCountdown(dateStr) {
  const days = daysUntil(dateStr);
  if (days < 0) return "Today!";
  if (days === 0) return "Today";
  return `${days} day${days > 1 ? 's' : ''} left`;
}

// === Helper Function to Create Text Elements ===


// === Widget Setup ===

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#40C8E0", light: "#0071A4" };
const HS = {
  accent: Color.dynamic(new Color(ACCENT.light), new Color(ACCENT.dark)),
  text: Color.dynamic(new Color("#000000"), new Color("#FFFFFF")),
  secondary: Color.dynamic(new Color("#6C6C70"), new Color("#98989F")),
  track: Color.dynamic(new Color("#E5E5EA"), new Color("#2C2C2E")),
  cell: Color.dynamic(new Color("#FFFFFF"), new Color("#2C2C2E")),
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

// ── Event helpers ──
const EVENT_KINDS = { "🎂": "Birthday", "🥂": "Anniversary", "🗓": "Together", "🔱": "Observance" };

function nextOccurrence(dateStr) {
  const d = parseLocalDate(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next = new Date(today.getFullYear(), d.getMonth(), d.getDate());
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  return next;
}

function eventTitle(e) {
  return `${e.name}${titleSuffixes[e.icon] || titleSuffixes["default"] || ""}`;
}

function eventKind(e) {
  return EVENT_KINDS[e.icon] || "Countdown";
}

// "turning 27", "5 yrs together" or, on the day, "You are 27 🥳".
function ageText(e) {
  const start = parseLocalDate(e.date);
  const next = nextOccurrence(e.date);
  const years = next.getFullYear() - start.getFullYear();
  if (!(years > 0)) return "";
  const [pre, post] = daysUntil(e.date) === 0
    ? (todaySuffixes[e.icon] || todaySuffixes["default"] || ["", ""])
    : (ageSuffixMap[e.icon] || ageSuffixMap["default"] || ["", ""]);
  return `${pre}${years}${post}`.trim();
}

const dayWord = n => (n === 1 ? "day" : "days");
const shortDate = e => formatDate(nextOccurrence(e.date));

// ── Layouts ──
const size = config.widgetFamily || "medium";
const widget = hsWidget(size);

function addMessage(title, detail) {
  if (size === "accessoryInline") {
    hsText(widget, title, HS.body, HS.text, 1);
  } else if (size.startsWith("accessory")) {
    hsText(widget, title, HS.caption, Color.white(), 3);
  } else {
    hsText(widget, "COUNTDOWNS", HS.eyebrow, HS.accent, 1);
    widget.addSpacer();
    hsText(widget, title, HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, detail, HS.caption, HS.secondary, 3);
    widget.addSpacer();
  }
}

// One event, big: small widgets and the Lock Screen.
function addSingle(e) {
  const days = daysUntil(e.date);
  const age = showAgeMode ? ageText(e) : "";
  if (size === "accessoryInline") {
    hsText(widget, days === 0 ? `${eventTitle(e)} today` : `${eventTitle(e)} in ${days} ${dayWord(days)}`, HS.body, HS.text, 1);
    return;
  }
  if (size === "accessoryCircular") {
    widget.addAccessoryWidgetBackground = true;
    hsText(widget, e.icon || "📅", Font.systemFont(12), Color.white(), 1).centerAlignText();
    const n = hsText(widget, days === 0 ? "Today" : String(days), Font.boldSystemFont(days === 0 ? 14 : 22), Color.white(), 1);
    n.centerAlignText();
    n.minimumScaleFactor = 0.6;
    if (days !== 0) hsText(widget, dayWord(days), Font.mediumSystemFont(10), Color.white(), 1).centerAlignText();
    return;
  }
  if (size === "accessoryRectangular") {
    hsText(widget, eventKind(e).toUpperCase(), HS.eyebrow, Color.white(), 1);
    hsText(widget, eventTitle(e), Font.boldSystemFont(15), Color.white(), 1);
    hsText(widget, days === 0 ? `Today${age ? ` · ${age}` : ""}` : `${days} ${dayWord(days)} · ${shortDate(e)}`, HS.caption, Color.white(), 1);
    return;
  }
  const head = widget.addStack();
  head.layoutHorizontally();
  head.centerAlignContent();
  hsText(head, eventKind(e).toUpperCase(), HS.eyebrow, HS.accent, 1);
  head.addSpacer();
  hsText(head, e.icon || "", Font.systemFont(15), HS.text, 1);
  widget.addSpacer();
  if (days === 0) hsHero(widget, "Today", null, HS.heroLong);
  else hsHero(widget, days, dayWord(days));
  const t = hsText(widget, eventTitle(e), HS.title, HS.text, 2);
  t.minimumScaleFactor = 0.7;
  widget.addSpacer(2);
  hsText(widget, age ? `${shortDate(e)} · ${age}` : shortDate(e), HS.caption, HS.secondary, 1);
}

// A list of upcoming events: medium (3) and large (7).
function addList(pageEvents, total) {
  const head = widget.addStack();
  head.layoutHorizontally();
  hsText(head, "UPCOMING", HS.eyebrow, HS.accent, 1);
  head.addSpacer();
  hsText(head, page > 1 ? `page ${page}` : `${pageEvents.length} of ${total}`, HS.caption, HS.secondary, 1);
  widget.addSpacer();
  pageEvents.forEach((e, i) => {
    const days = daysUntil(e.date);
    const row = widget.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    const left = row.addStack();
    left.layoutVertically();
    hsText(left, eventTitle(e), HS.title, HS.text, 1);
    const age = showAgeMode ? ageText(e) : "";
    hsText(left, age ? `${shortDate(e)} · ${age}` : shortDate(e), HS.caption, HS.secondary, 1);
    row.addSpacer(8);
    const right = row.addStack();
    right.layoutHorizontally();
    right.bottomAlignContent();
    if (days === 0) {
      hsText(right, "Today", Font.boldSystemFont(17), HS.accent, 1);
    } else {
      hsText(right, String(days), Font.boldSystemFont(22), HS.text, 1);
      const u = right.addStack();
      u.setPadding(0, 3, 3, 0);
      hsText(u, dayWord(days), Font.semiboldSystemFont(12), HS.secondary, 1);
    }
    if (i < pageEvents.length - 1) widget.addSpacer();
  });
  widget.addSpacer();
}

// "col": a grid of cards, 2 x 2 (medium) or 2 x 5 (large).
function addGrid(pageEvents, rows) {
  const gap = 8;
  const cellWidth = (332 - gap) / 2;
  const cellHeight = ((size === "large" ? 350 : 138) - gap * (rows - 1)) / rows;
  for (let r = 0; r < rows; r++) {
    const line = widget.addStack();
    line.layoutHorizontally();
    line.spacing = gap;
    for (let c = 0; c < 2; c++) {
      const e = pageEvents[r * 2 + c];
      const cell = line.addStack();
      cell.size = new Size(cellWidth, cellHeight);
      cell.layoutVertically();
      if (!e) continue;
      cell.backgroundColor = HS.cell;
      cell.cornerRadius = 12;
      cell.setPadding(8, 10, 8, 10);
      const days = daysUntil(e.date);
      const top = cell.addStack();
      top.layoutHorizontally();
      hsText(top, eventTitle(e), Font.semiboldSystemFont(13), HS.text, 1).minimumScaleFactor = 0.8;
      cell.addSpacer();
      const bottom = cell.addStack();
      bottom.layoutHorizontally();
      bottom.bottomAlignContent();
      hsText(bottom, shortDate(e), HS.caption, HS.secondary, 1);
      bottom.addSpacer(4);
      hsText(bottom, days === 0 ? "Today" : `${days} ${dayWord(days)}`, Font.boldSystemFont(13), HS.accent, 1);
    }
    if (r < rows - 1) widget.addSpacer(gap);
  }
}

if (loadError || !events) {
  addMessage("Can't load your events", "Check SHEET_API_URL and your connection. Tap to try again.");
} else if (!events.length) {
  addMessage("No events yet", "Add a row with a name and a date to your sheet.");
} else if (size === "small" || size.startsWith("accessory")) {
  addSingle(selectedEvent || events[0]);
} else if (param && param.includes("col")) {
  const rows = size === "large" ? 5 : 2;
  const start = (page - 1) * rows * 2;
  addGrid(events.slice(start, start + rows * 2), rows);
} else {
  const perPage = size === "large" ? 7 : 3;
  const start = (page - 1) * perPage;
  const pageEvents = events.slice(start, start + perPage);
  if (pageEvents.length) addList(pageEvents, events.length);
  else addMessage(`Nothing on page ${page}`, `You have ${events.length} events. Try pg1.`);
}

widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000); // refresh hourly
// For in-app runs (scrolling view)
if (config.runsInApp) {
  const table = new UITable();
  table.showSeparators = false;
  table.backgroundColor = Color.dynamic(new Color("#F2F2F7"), new Color("#0A0A0A"));

  for (const event of events) {
    const days = daysUntil(event.date);
    const row = new UITableRow();
    row.height = 80;
    row.backgroundColor = Color.dynamic(new Color("#FFFFFF"), new Color("#1C1C1E"));

    // Combine emoji and event details into a single left-aligned cell
    const leftText = `${event.icon}  ${event.icon === "🎂" ? event.name + "'s Birthday" : event.name}\n📅 ${formatDate(event.date)}`;
    const leftCell = row.addText(leftText);
    leftCell.titleFont = Font.semiboldSystemFont(16);
    leftCell.subtitleFont = Font.systemFont(13);
    leftCell.titleColor = HS.text;
    leftCell.subtitleColor = HS.secondary;
    leftCell.widthWeight = 0.7;
    leftCell.leftAligned();

    // Days left in a right-aligned cell
    const daysCell = row.addText(`${days}\ndays left`);
    daysCell.titleFont = Font.semiboldSystemFont(16);
    daysCell.subtitleFont = Font.systemFont(13);
    daysCell.titleColor = HS.accent;
    daysCell.subtitleColor = HS.secondary;
    daysCell.widthWeight = 0.3;
    daysCell.rightAligned();

    table.addRow(row);
  }

  await table.present();

  Script.complete();
} else {
  Script.setWidget(widget);
  Script.complete();
}
