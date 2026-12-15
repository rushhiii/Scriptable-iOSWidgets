// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-green; icon-glyph: clock;

// === CONFIG ===
const SHEET_API_URL = "YOU_SHEET_API_URL_HERE"; // looks like: https://script.google.com/macros/s/..../exe 

// HARD-CODED sheet settings: change these to lock the widget to a single tab
// Set HARDCODED_SHEET to the exact tab name (or numeric gid) you want always
// to fetch. If you don't want to override the spreadsheet id, leave the
// HARDCODED_SPREADSHEET_ID as null. This disables sheet selection via
// widget parameters so other widget features won't be affected.
const HARDCODED_SPREADSHEET_ID = "YOUR_SPREADSHEET_ID_HERE"; // or a string like "1S..." to lock spreadsheet
const HARDCODED_SHEET = "YOUR_SHEET_ID_HERE"; // the sheet tab inside your SPREADSHEET  

// Set to true to force-delete the per-sheet cache on startup (useful for testing)
const HARDCODED_FORCE_REFRESH = true;
// Notification/testing settings
// Hour (0-23) to schedule real notifications (week/day before). Default 9 AM local.
const HARDCODED_NOTIFY_HOUR = 9;
// TEST mode: set to true only for manual testing. Keep false for normal operation.
const HARDCODED_TEST_MODE = false;
// Prefer pulling data from the Apps Script web app (matches the URL you verified).
const USE_APPS_SCRIPT_WEBAPP = true;
// Set false to ignore args.widgetParameter and always use the hard-coded sheet.
const ALLOW_WIDGET_PARAM_OVERRIDES = false;

// Notification templates. Use placeholders: {icon}, {name}, {date} (ISO), {formattedDate} (human), {suffix}
// Default phrasing: week = "1 wk until {name}{suffix}", day = "Tomorrow: {name}{suffix}"
const NOTIFY_TITLE_WEEK = "{name}{suffix}";
const NOTIFY_BODY_WEEK = "1 wk until {name}{suffix}";
const NOTIFY_TITLE_DAY = "{name}{suffix}";
const NOTIFY_BODY_DAY = "1 day until {name}{suffix}";

// const NOTIFY_TITLE_WEEK = "1 wk until {name}{suffix}";
// const NOTIFY_BODY_WEEK = "{icon} {name}{suffix} is on {formattedDate}.";
// const NOTIFY_TITLE_DAY = "Tomorrow: {name}{suffix}";
// const NOTIFY_BODY_DAY = "{icon} {name}{suffix} — happening on {formattedDate}.";

// Test notification templates (so you can distinguish test notifications)
const NOTIFY_TITLE_TEST_WEEK = "TEST: {icon} {name} (1 week)";
const NOTIFY_BODY_TEST_WEEK = "TEST MODE — simulating 1-week reminder for {formattedDate}.";
const NOTIFY_TITLE_TEST_DAY = "TEST: {icon} {name} (1 day)";
const NOTIFY_BODY_TEST_DAY = "TEST MODE — simulating 1-day reminder for {formattedDate}.";

function renderTemplate(template, row) {
  if (!template) return '';
  const mapping = {
    icon: row.icon || '',
    name: row.name || '',
    date: row.date || '',
    formattedDate: (row.date ? formatDate(row.date) : ''),
    // suffix uses the same mapping as titles in the widget (falls back to empty)
    suffix: (typeof titleSuffixes !== 'undefined' && titleSuffixes[row.icon]) ? titleSuffixes[row.icon] : ''
  };
  return String(template).replace(/\{(\w+)\}/g, (_, key) => mapping.hasOwnProperty(key) ? mapping[key] : '');
}

function buildUrlWithParams(base, params = {}) {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  if (!query) return base;
  return base + (base.includes('?') ? '&' : '?') + query;
}

function normalizeEventRow(row) {
  if (!row || typeof row !== 'object') return null;

  const pick = (...keys) => {
    for (const key of keys) {
      if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') {
        return row[key];
      }
    }
    return null;
  };

  const name = pick('name', 'Name', 'Event Name');
  const date = pick('date', 'Date', 'Event Date');
  if (!name || !date) return null;

  const icon = pick('icon', 'Icon', 'Widget Emoji', 'Emoji') || '📅';
  const colorRaw = pick('color', 'Color', 'Widget Clr', 'Widget Color');
  const color = colorRaw ? String(colorRaw).trim() : null;

  const normalized = {
    name: String(name).trim(),
    date: String(date).trim(),
    icon: String(icon).trim() || '📅',
    color: color && color.length ? color : null
  };

  const passthroughKeys = ['notes', 'Notes', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
  for (const key of passthroughKeys) {
    if (row[key] !== undefined) {
      const targetKey = key.length === 1 ? key : key.toLowerCase();
      normalized[targetKey] = row[key];
    }
  }

  return normalized;
}

// === Fetch Data from Google Sheets Web App (instead of local JSON) ===
const req = new Request(SHEET_API_URL);

// === Local cache setup ===
const fm = FileManager.iCloud();
const dataDir = fm.joinPath(fm.documentsDirectory(), ".cache");
if (!fm.fileExists(dataDir)) fm.createDirectory(dataDir);

const dataPath = fm.joinPath(dataDir, "events_cache.json");

// Cleanup old schedule-related .txt files so we don't leave artifacts in Documents
try {
  const docs = fm.documentsDirectory();
  const items = fm.listContents(docs);
  for (const name of items) {
    // Remove legacy scheduling/text artifacts we previously wrote
    if (name.startsWith('schedule_log_') || name.startsWith('schedule_summary_')) {
      try { const p = fm.joinPath(docs, name); if (fm.fileExists(p)) fm.remove(p); } catch (e) { /* ignore */ }
    }
  }
} catch (e) {
  // ignore cleanup errors
}

// Note: removed verbose scheduling log helper to keep script lean. Use readable schedule file instead.

// Fetch data from the Google Sheets GViz endpoint for a single hard-coded tab.
// This bypasses the Apps Script webapp so the widget always reads the
// specified sheet/tab directly (the spreadsheet must be viewable).
async function loadEventData() {
  // Allow overriding the target sheet/tab and spreadsheet id via widget parameter.
  // Supported param forms (comma-separated): "tab=NAME", "sheet=NAME", "ss=SPREADSHEET_ID", "ssid=..."
  let effectiveSheet = HARDCODED_SHEET;
  let effectiveSSId = HARDCODED_SPREADSHEET_ID;
  if (ALLOW_WIDGET_PARAM_OVERRIDES) {
    try {
      const wp = (typeof args !== 'undefined' && args.widgetParameter) ? String(args.widgetParameter).trim() : '';
      if (wp) {
        const parts = wp.split(',').map(p => p.trim());
        parts.forEach(p => {
          const mTab = p.match(/^(?:tab|sheet)=(.+)$/i);
          const mSS = p.match(/^(?:ss|ssid|spreadsheet)=(.+)$/i);
          if (mTab) effectiveSheet = mTab[1];
          if (mSS) effectiveSSId = mSS[1];
        });
      }
    } catch (e) {
      // ignore param parsing errors and fall back to hard-coded values
    }
  } else if (config && config.runsInApp && typeof args !== 'undefined' && args.widgetParameter) {
    console.warn("Widget parameter detected but overrides are disabled. Clear the parameter or enable overrides.");
  }

  const safeSheet = effectiveSheet ? String(effectiveSheet).replace(/[^a-zA-Z0-9_-]/g, '_') : 'default';
  const cacheFile = fm.joinPath(dataDir, `events_cache_${safeSheet}.json`);

  // Force refresh helper for testing
  if (HARDCODED_FORCE_REFRESH && fm.fileExists(cacheFile)) {
    try { fm.remove(cacheFile); } catch (e) { /* ignore */ }
  }
  let rows = null;
  let lastFetchError = null;

  if (USE_APPS_SCRIPT_WEBAPP && SHEET_API_URL) {
    try {
      const webUrl = buildUrlWithParams(SHEET_API_URL, {
        sheet: effectiveSheet,
        ssid: effectiveSSId,
        cb: Date.now()
      });
      const webReq = new Request(webUrl);
      webReq.headers = { 'Cache-Control': 'no-cache', Pragma: 'no-cache' };
      const payload = await webReq.loadJSON();
      if (Array.isArray(payload)) rows = payload;
      else if (payload && Array.isArray(payload.events)) rows = payload.events;
      else if (payload && payload.data && Array.isArray(payload.data)) rows = payload.data;
      else throw new Error('Apps Script response is missing an events array.');
    } catch (err) {
      lastFetchError = err;
    }
  }

  if (!rows) {
    const isGid = !!(effectiveSheet && String(effectiveSheet).match(/^\d+$/));
    const ssId = effectiveSSId;
    let url = `https://docs.google.com/spreadsheets/d/${ssId}/gviz/tq?tqx=out:json`;
    if (effectiveSheet) {
      url += isGid ? `&gid=${encodeURIComponent(effectiveSheet)}` : `&sheet=${encodeURIComponent(effectiveSheet)}`;
    }
    url = buildUrlWithParams(url, { cb: Date.now() });

    try {
      const req = new Request(url);
      const txt = await req.loadString();
      const m = txt.match(/google\.visualization\.Query\.setResponse\(([\s\S]*?)\);?\s*$/);
      let jsonStr = null;
      if (m && m[1]) jsonStr = m[1];
      else jsonStr = txt.replace(/^\/\*[\s\S]*?\*\//, '').trim();

      const resp = JSON.parse(jsonStr);
      const table = resp.table || {};
      const cols = (table.cols || []).map((c, i) => (c.label && c.label.length) ? c.label : (c.id || `col${i}`));

      function normalizeCellValue(cell) {
        if (cell === null || cell === undefined) return null;

        if (typeof cell === 'object') {
          if (cell.hasOwnProperty('v')) return normalizeCellValue(cell.v);
          if (cell.hasOwnProperty('f')) return normalizeCellValue(cell.f);

          if (cell.year !== undefined && cell.month !== undefined && cell.day !== undefined) {
            const y = Number(cell.year);
            const m = Number(cell.month);
            const d = Number(cell.day);
            if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
              return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            }
          }

          if (cell instanceof Date) return cell.toISOString().slice(0, 10);

          try { return String(cell); } catch (e) { return null; }
        }

        if (typeof cell === 'string') {
          const s = cell.trim();
          const m = s.match(/(?:new\s*)?Date\s*\(\s*(\d{4})\s*,\s*(\d{1,2})\s*,\s*(\d{1,2})\s*\)/i);
          if (m) {
            const y = Number(m[1]);
            const mm = Number(m[2]);
            const d = Number(m[3]);
            if (!isNaN(y) && !isNaN(mm) && !isNaN(d)) {
              const monthOneBased = mm + 1;
              return `${y}-${String(monthOneBased).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            }
          }

          return s;
        }

        return cell;
      }

      rows = (table.rows || []).map(r => {
        const obj = {};
        for (let i = 0; i < cols.length; i++) {
          const raw = r.c && r.c[i] ? r.c[i] : null;
          const cellVal = raw ? normalizeCellValue(raw.v !== undefined ? raw.v : (raw.f !== undefined ? raw.f : raw)) : null;

          const colName = cols[i] || `col${i}`;

          if (colName && colName.toLowerCase().includes('date') && cellVal) {
            if (typeof cellVal === 'number') {
              if (cellVal > 1000000000000) {
                obj[colName] = new Date(cellVal).toISOString().slice(0, 10);
              } else {
                const excelBase = new Date(Date.UTC(1899, 11, 30));
                const dateObj = new Date(excelBase.getTime() + (cellVal * 24 * 60 * 60 * 1000));
                obj[colName] = dateObj.toISOString().slice(0, 10);
              }
            } else {
              const parsed = new Date(String(cellVal));
              if (!isNaN(parsed)) obj[colName] = parsed.toISOString().slice(0, 10);
              else {
                const m = String(cellVal).match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
                if (m) obj[colName] = `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
                else obj[colName] = String(cellVal);
              }
            }
          } else {
            obj[colName] = cellVal;
          }
        }
        return obj;
      });
    } catch (err) {
      lastFetchError = err;
    }
  }

  if (!rows) {
    if (fm.fileExists(cacheFile)) return JSON.parse(fm.readString(cacheFile));
    if (fm.fileExists(dataPath)) return JSON.parse(fm.readString(dataPath));
    if (lastFetchError) throw lastFetchError;
    throw new Error('No data available online or locally.');
  }

  const normalizedRows = [];
  for (const row of rows) {
    const norm = normalizeEventRow(row);
    if (norm) normalizedRows.push(norm);
  }
  rows = normalizedRows;
  if (!rows.length) {
    if (fm.fileExists(cacheFile)) return JSON.parse(fm.readString(cacheFile));
    throw new Error('Fetched data but none of the rows contained name/date columns.');
  }

  try {
    const scheduleFile = fm.joinPath(dataDir, `scheduled_notifications_${safeSheet}.json`);
    let prevScheduled = {};
    if (fm.fileExists(scheduleFile)) {
      try { prevScheduled = JSON.parse(fm.readString(scheduleFile)) || {}; } catch (e) { prevScheduled = {}; }
    }

    const newScheduled = {};
    const newScheduledReadable = {};
    const now = new Date();

    for (const row of rows) {
      if (!row || !row.date) continue;
      let nextOcc = null;
      try { nextOcc = upcomingDateInCurrentYear(row.date); } catch (e) { nextOcc = null; }
      if (!nextOcc || isNaN(nextOcc.getTime())) continue;

      const weekBefore = new Date(nextOcc);
      weekBefore.setDate(weekBefore.getDate() - 7);
      weekBefore.setHours(9, 0, 0, 0);

      const dayBefore = new Date(nextOcc);
      dayBefore.setDate(dayBefore.getDate() - 1);
      dayBefore.setHours(9, 0, 0, 0);

      const eid = `${safeSheet}||${String(row.name || '')}||${String(row.date || '')}`;
      newScheduled[eid] = { week: weekBefore.getTime(), day: dayBefore.getTime() };
      newScheduledReadable[eid] = { week: weekBefore.toISOString(), day: dayBefore.toISOString() };

      if (config && config.runsInApp) {
        try {
          if (weekBefore > now) {
            const prev = prevScheduled[eid] && prevScheduled[eid].week;
            if (!prev || prev !== weekBefore.getTime()) {
              const n1 = new Notification();
              n1.title = renderTemplate(NOTIFY_TITLE_WEEK, row);
              n1.body = renderTemplate(NOTIFY_BODY_WEEK, row);
              n1.userInfo = { id: eid, when: weekBefore.getTime() };
              n1.schedule(weekBefore);
            }
          }

          if (dayBefore > now) {
            const prevD = prevScheduled[eid] && prevScheduled[eid].day;
            if (!prevD || prevD !== dayBefore.getTime()) {
              const n2 = new Notification();
              n2.title = renderTemplate(NOTIFY_TITLE_DAY, row);
              n2.body = renderTemplate(NOTIFY_BODY_DAY, row);
              n2.userInfo = { id: eid, when: dayBefore.getTime() };
              n2.schedule(dayBefore);
            }
          } else {
            const msUntilEvent = nextOcc.getTime() - now.getTime();
            if (msUntilEvent > 0 && msUntilEvent <= 48 * 60 * 60 * 1000) {
              const prevD = prevScheduled[eid] && prevScheduled[eid].day;
              if (!prevD || prevD !== dayBefore.getTime()) {
                const nNow = new Notification();
                nNow.title = renderTemplate(NOTIFY_TITLE_DAY, row);
                nNow.body = renderTemplate(NOTIFY_BODY_DAY, row);
                nNow.userInfo = { id: eid, when: Date.now() };
                nNow.schedule(new Date(Date.now() + 5000));
              }
            }
          }
        } catch (e) {
          // ignore scheduling failure for this row
        }
      }
    }
    try { fm.writeString(scheduleFile, JSON.stringify(newScheduled, null, 2)); } catch (e) { /* ignore */ }
  } catch (e) {
    // ignore scheduling errors
  }

  fm.writeString(cacheFile, JSON.stringify(rows));
  try {
    const debugPath = fm.joinPath(dataDir, `parsed_events_${safeSheet}.json`);
    fm.writeString(debugPath, JSON.stringify(rows, null, 2));
  } catch (e) {
    // ignore debug write failures
  }

  return rows;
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
  "✈️": "",
  "default": ""
};

const ageSuffixMap = {
  "🎂": ["turning ", ""],
  "🥂": ["", " yrs together"],
  "🔱": ["", " yrs observed"],
  "🗓": ["", " yrs together"],
  "default": [" ", " "]
};

const todaySuffixes = {
  "🎂": ["You are ", " 🥳"],
  "🥂": ["", " together 🥳"],
  "🗓": ["", " together 🥳"],
  "🔱": ["", " observed"],
  "default": ["", ""]
};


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
  // Use parseLocalDate to avoid UTC parsing issues ("YYYY-MM-DD" parses as UTC)
  const d = parseLocalDate(dateStr);
  if (!d || isNaN(d.getTime())) return null;
  let upcoming = new Date(today.getFullYear(), d.getMonth(), d.getDate());
  if (upcoming < today) {
    upcoming.setFullYear(today.getFullYear() + 1);
  }
  return upcoming;
}
// Sort events by days until occurrence so today's events appear first in lists/grids
events.sort((a, b) => daysUntil(a.date) - daysUntil(b.date));

function parseLocalDate(dateStr) {
  if (!dateStr && dateStr !== 0) return null;
  if (dateStr instanceof Date) {
    const dd = new Date(dateStr);
    return new Date(dd.getFullYear(), dd.getMonth(), dd.getDate());
  }

  const s = String(dateStr).trim();

  // YYYY-MM-DD (ISO) -> treat as local date (avoid UTC shift)
  const mIso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (mIso) {
    const y = Number(mIso[1]);
    const mo = Number(mIso[2]) - 1;
    const day = Number(mIso[3]);
    return new Date(y, mo, day);
  }

  // MM/DD/YYYY or M/D/YYYY
  const mUS = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (mUS) {
    const mo = Number(mUS[1]) - 1;
    const day = Number(mUS[2]);
    const y = Number(mUS[3]);
    return new Date(y, mo, day);
  }

  // Fallback: parse with Date, then normalize to local Y/M/D
  const d = new Date(s);
  if (isNaN(d)) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let eventDate = parseLocalDate(dateStr);
  if (!eventDate || isNaN(eventDate.getTime())) {
    // If we can't parse the date, return a large number so it won't be chosen as next event
    return 99999;
  }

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

    // Days left in a right-aligned cell (show friendly "Today" text when appropriate)
    const friendly = formatCountdown(event.date);
    const daysCell = row.addText(`${friendly}`);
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
