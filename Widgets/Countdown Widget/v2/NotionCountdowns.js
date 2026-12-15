// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: teal; icon-glyph: calendar;

// === WIDGET PARAM QUICK GUIDE ===
// Parameters are comma-separated and case-insensitive. Spaces are optional
// around commas. The widget only loads Notion rows where Active? is checked.
//
// Modes:
// - since | mode=since | mode since
// - countdown | mode=countdown
// - If no mode is supplied, countdown mode is used.
//
// Lock Screen display override (for accessory widgets):
// - .topbar | .circular | .rect | .rectangular
//
// Since-unit override (for since mode):
// - .days | .weeks | .months | .years | .hours | .minutes
//   (also: wk/wks, mo, yr/yrs, hr/hrs, min/mins)
//
// Event selection:
// - number = 1-based index (e.g., 3 selects 3rd event)
// - text = name/alias match (case-insensitive)
// - Selection can be combined with a mode and Lock Screen layout.
//
// Other:
// - age = age display (small widget)
// - pg1/pg2/... = page for grid view
// - col = grid view (medium/large)
//
// Look:
// - By default the widget uses the repo's house style: a card that follows
//   light/dark mode. On the small widget the event's Notion "Widget Clr" is
//   the accent color (teal when the event has none).
// - theme:<name> = use a gradient theme instead: midnight, indigo-waves,
//   ocean, teal-glow, ember-horizon, rose-dust, rose-gold, sunset, sage,
//   forest, amethyst, glacier, nord, graphite, lavender, aurora.
// - theme:daily = rotate through the gradient themes each day. With a theme
//   set, the small widget shows a palette button to try the next theme.
// - gradient:off = with a theme, use a solid background
//
// Examples:
// - since,work anniversary
// - mode=since.circular.gym
// - since.weeks.habit
// - countdown,3
// - col,pg2
// - mode=since.rectangular.birthday
//
// Add a new active Notion event:
// - add, My birthday y 2006 m 5 d 12
// - add bday, Mom y 1971 m 11 d 8
// - add ani, Our anniversary y 2020 m 8 d 21
// - add anni, Our anniversary y 2020 m 8 d 21
// - add event, Conference m 5 d 12
// - add evt, Conference m 5 d 12
// - add since, Started project y 2024 m 1 d 3
// - add special, Graduation y 2026 m 6
// - add end, Finished treatment y 2025 m 12 d 1
// - add ended, Finished treatment y 2025 m 12 d 1
// - The comma after add/type is required.
// - Type defaults to Birthday when omitted.
// - Supported types: Birthday, Anniversary, Event, Since, Special Event, Ended.
// - Shortcuts: bday, ani/anni, evt/event, since, special, end/ended.
// - Date tokens are y year, m month, d day, in any order.
// - Missing date tokens use today's corresponding value.
// - Invalid calendar dates are rejected.
// - After adding, the new event is shown immediately and the widget opens
//   its Notion page when tapped. The next refresh returns to normal selection.
//
// Lock Screen examples (accessory widgets):
// - since.{wks/yrs/hrs/min/mo}.{circular/topbar/rect}.event_name 
// - topbar,5            (inline/top bar, 5th event)
// - since.rect.streak   (rectangular lock screen since + name match)

// === CONFIG ===

// === FILEMANAGER INIT (needed globally) ===
const master = importModule("MasterConfig");
const fm = FileManager.iCloud();

// === NOTION CONFIG ===
const NOTION_TOKEN = master.getSecret("notionToken");
const NOTION_DATABASE_ID = master.PRIVATE.notion.countdownDatabaseId;
const NOTION_DATA_SOURCE_ID = master.PRIVATE.notion.countdownDataSourceId;
const NOTION_PROPERTY_MAP = {
    name: "Title",
    date: "Event Date",
    eventType: "Event Type",
    icon: "Widget Emoji",
    color: "Widget Clr",
    widgetTextColor: "Widget TxtClr",
    aliases: "Aliases",
    active: "Active?"
};


// Helper: Get data_source_id from database_id
async function getDataSourceId(databaseId, notionToken) {
    const url = `https://api.notion.com/v1/databases/${databaseId}`;
    const req = new Request(url);
    req.method = "GET";
    req.headers = {
        "Authorization": "Bearer " + notionToken,
        "Notion-Version": "2025-09-03"
    };
    const res = await req.loadJSON();
    return res.data_sources && res.data_sources.length ? res.data_sources[0].id : null;
}

// Fetch events from Notion data source (API v2025-09-03)
async function fetchNotionEvents() {
    const query = async (url) => {
        const request = new Request(url);
        request.method = "POST";
        request.headers = {
            "Authorization": "Bearer " + NOTION_TOKEN,
            "Notion-Version": "2025-09-03",
            "Content-Type": "application/json"
        };
        request.body = JSON.stringify({ page_size: 100 });
        const response = await request.loadJSON();
        if (response?.object === "error" || response?.code) {
            throw new Error(`${response.code || "notion_error"}: ${response.message || "event query failed"}`);
        }
        return response;
    };
    let dataSourceId = NOTION_DATA_SOURCE_ID;
    try {
        const resolvedDataSourceId = await getDataSourceId(
            NOTION_DATABASE_ID,
            NOTION_TOKEN
        );
        if (resolvedDataSourceId) dataSourceId = resolvedDataSourceId;
    } catch (error) {
        console.warn("[NOTION] Could not resolve the database data source:", error.message);
    }
    if (!dataSourceId) {
        throw new Error("No countdown data source ID is configured or available.");
    }
    const response = await query(
        `https://api.notion.com/v1/data_sources/${dataSourceId}/query`
    );
    return mapNotionEvents(response);
}

function mapNotionEvents(response) {
    const rows = Array.isArray(response?.results) ? response.results : [];
    const mappedEvents = rows
        .map(page => mapNotionPageToEvent(page))
        .filter(event => event.active === true && event.date);
    console.log(
        `[NOTION] Returned ${rows.length} rows, ${mappedEvents.length} active events`
    );
    if (rows.length > 0 && mappedEvents.length === 0) {
        console.warn(
            "[NOTION] First row properties:",
            Object.keys(rows[0].properties || {}).join(", ")
        );
    }
    return mappedEvents;
}

// Map a Notion page to the event row format
function mapNotionPageToEvent(page) {
    const props = page.properties || {};
    function getProp(key) {
        const notionKey = NOTION_PROPERTY_MAP[key];
        if (props[notionKey]) return props[notionKey];
        const normalizedKey = notionKey.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
        const matchingKey = Object.keys(props).find(
            propertyName => propertyName.trim().toLowerCase().replace(/[^a-z0-9]/g, "") === normalizedKey
        );
        return matchingKey ? props[matchingKey] : null;
    }
        // Title: always use the Notion page's title property (type: title, which is the page name)
        let name = "";
        // Find the first property of type 'title' in the page's properties
        let foundTitle = null;
        for (const key in page.properties) {
            const prop = page.properties[key];
            if (prop && prop.type === "title" && Array.isArray(prop.title) && prop.title.length > 0) {
                foundTitle = prop.title.map(t => t.plain_text).join("");
                break;
            }
        }
        if (foundTitle && foundTitle.trim().length > 0) {
            name = foundTitle;
        } else {
            // fallback to mapped property if present
            const titleProp = getProp("name");
            if (titleProp && titleProp.title && titleProp.title.length > 0) {
                name = titleProp.title.map(t => t.plain_text).join("");
            } else if (titleProp && titleProp.rich_text && titleProp.rich_text.length > 0) {
                name = titleProp.rich_text.map(t => t.plain_text).join("");
            }
        }
        // Fallback: use Notion page id if name is still empty
        if (!name || name.trim().length === 0) {
                name = page.id ? `Untitled (${page.id.slice(-6)})` : "Untitled";
        }
    // Date
    let date = "";
    const dateProp = getProp("date");
    if (dateProp && dateProp.date && dateProp.date.start) {
        date = dateProp.date.start;
    }
    // Icon
    let icon = "";
    const iconProp = getProp("icon");
    if (iconProp && iconProp.rich_text && iconProp.rich_text.length > 0) {
        icon = iconProp.rich_text.map(t => t.plain_text).join("");
    } else if (iconProp && iconProp.select && iconProp.select.name) {
        icon = iconProp.select.name;
    }
    // Color (support select, formula, or rich_text)
    let color = "";
    const colorProp = getProp("color");
    if (colorProp && colorProp.rich_text && colorProp.rich_text.length > 0) {
        color = colorProp.rich_text.map(t => t.plain_text).join("");
    } else if (colorProp && colorProp.select && colorProp.select.name) {
        color = colorProp.select.name;
    } else if (colorProp && colorProp.formula && colorProp.formula.string) {
        color = colorProp.formula.string;
    }
    // Widget Text Color (support select, formula, or rich_text)
    let widgetTextColor = "";
    const widgetTextColorProp = getProp("widgetTextColor");
    if (widgetTextColorProp && widgetTextColorProp.rich_text && widgetTextColorProp.rich_text.length > 0) {
        widgetTextColor = widgetTextColorProp.rich_text.map(t => t.plain_text).join("");
    } else if (widgetTextColorProp && widgetTextColorProp.select && widgetTextColorProp.select.name) {
        widgetTextColor = widgetTextColorProp.select.name;
    } else if (widgetTextColorProp && widgetTextColorProp.formula && widgetTextColorProp.formula.string) {
        widgetTextColor = widgetTextColorProp.formula.string;
    }
    // Aliases
    let aliases = "";
    const aliasesProp = getProp("aliases");
    if (aliasesProp && aliasesProp.rich_text && aliasesProp.rich_text.length > 0) {
        aliases = aliasesProp.rich_text.map(t => t.plain_text).join("");
    }
    // Event Type
    let eventType = "";
    const eventTypeProp = getProp("eventType");
    if (eventTypeProp && eventTypeProp.select && eventTypeProp.select.name) {
        eventType = eventTypeProp.select.name;
    }
    const activeProp = getProp("active");
    const active = activeProp && typeof activeProp.checkbox === "boolean"
        ? activeProp.checkbox
        : String(activeProp?.select?.name || activeProp?.formula?.string || "")
            .trim()
            .toLowerCase() === "true";
    // Mode (derived from eventType or explicit property)
    let mode = null;
    if (eventType && eventType.toLowerCase().includes("since")) mode = "since";
    if (eventType && eventType.toLowerCase().includes("countdown")) mode = "countdown";
    // Compose normalized event row
    return {
        name,
        date,
        icon,
        color,
        widgetTextColor,
        aliases,
        eventType,
        active,
        mode
    };
}
const TEST_PRESENT_SMALL_WIDGET_IN_APP = true; // Set false to restore the in-app event list.
const COUNTDOWN_THEMES = Object.freeze({
    midnight: { stops: ["#07101F", "#102441", "#193B62"], accent: "#A8DDF2" },
    "indigo-waves": { stops: ["#0F0C29", "#24243E", "#302B63"], accent: "#B9B8E4" },
    ocean: { stops: ["#061A2B", "#0B4565", "#128C9E"], accent: "#9CECF0" },
    "teal-glow": { stops: ["#07131F", "#0C2940", "#10485A"], accent: "#9ACBD3" },
    "ember-horizon": { stops: ["#140E0C", "#2A130C", "#4E1F0C"], accent: "#F2B69A" },
    "rose-dust": { stops: ["#22101F", "#51243D", "#8C4966"], accent: "#F4C4D7" },
    "rose-gold": { stops: ["#1E1720", "#51354D", "#A86573"], accent: "#FFD6C7" },
    sunset: { stops: ["#24102B", "#762F51", "#C05B52"], accent: "#FFD0A1" },
    sage: { stops: ["#101E1B", "#28453C", "#5E8069"], accent: "#C9DDB8" },
    forest: { stops: ["#071B17", "#103B30", "#27705A"], accent: "#A9E0C5" },
    amethyst: { stops: ["#15102A", "#3B2A64", "#7551A1"], accent: "#DCC8FF" },
    glacier: { stops: ["#0A1B2A", "#1D4661", "#4F8395"], accent: "#C7F0F5" },
    nord: { stops: ["#101820", "#263746", "#52677A"], accent: "#D2E0EC" },
    graphite: { stops: ["#101113", "#25282E", "#414953"], accent: "#D5D9E0" },
    lavender: { stops: ["#1B1530", "#44345F", "#806A9E"], accent: "#E7D7FF" },
    aurora: { stops: ["#071B24", "#123D48", "#315B5A"], accent: "#B9F2D5" }
});

// ── House style (shared by every widget in this repo; only the accent changes) ──
// The small widget and the Lock Screen use the event's Notion "Widget Clr" as
// the accent when it has one. A theme:<name> parameter swaps the card for one
// of the gradient themes above.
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


// A short message in place of the events: errors, empty database, empty page.
function addMessage(target, family, title, detail) {
    if (family === "accessoryInline") {
        hsText(target, title, HS.body, HS.text, 1);
    } else if (String(family).startsWith("accessory")) {
        hsText(target, title, HS.caption, Color.white(), 3);
    } else {
        hsText(target, "COUNTDOWNS", HS.eyebrow, HS.accent, 1);
        target.addSpacer();
        hsText(target, title, HS.title, HS.text, 2);
        target.addSpacer(4);
        hsText(target, detail, HS.caption, HS.secondary, 3);
        target.addSpacer();
    }
}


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

function normalizeModeValue(raw) {
    if (!raw && raw !== 0) return null;
    const v = String(raw).trim().toLowerCase();
    if (!v) return null;
    if (v.includes("since") || v.includes("ended") || v.includes("past")) return "since";
    if (v.includes("count") || v.includes("upcoming")) return "countdown";
    return null;
}

function normalizeActiveValue(raw) {
    if (raw === undefined || raw === null) return null;
    if (typeof raw === "boolean") return raw;
    const v = String(raw).trim().toLowerCase();
    if (v === "true" || v === "yes" || v === "1" || v === "active") return true;
    if (v === "false" || v === "no" || v === "0" || v === "inactive") return false;
    return null;
}

const ADD_EVENT_TYPES = [
    { name: "Birthday", templateName: "Birthday", aliases: ["birthday", "bday"] },
    { name: "Anniversary", templateName: "Anniversary", aliases: ["anniversary", "anni", "ani"] },
    { name: "Event", templateName: "Event", aliases: ["event", "evt"] },
    { name: "Since", templateName: "Since", aliases: ["since"] },
    { name: "Special Event", templateName: "SpecialEvent", aliases: ["special event", "special"] },
    { name: "Ended", templateName: "Ended", aliases: ["ended", "end"] }
];

function parseAddEventParameter(parameter) {
    const match = String(parameter || "").trim().match(/^add(?:\s+([^,]+))?\s*,\s*(.+)$/i);
    if (!match) return null;

    const typeText = (match[1] || "").trim().toLowerCase();
    const type = ADD_EVENT_TYPES.find(item => item.aliases.includes(typeText));
    let body = match[2].trim();
    const dateParts = {};

    body = body.replace(/\b([ymd])\s*(\d{1,4})\b/gi, (_, unit, value) => {
        dateParts[unit.toLowerCase()] = Number(value);
        return "";
    }).replace(/\s+/g, " ").trim();

    const today = new Date();
    const year = dateParts.y || today.getFullYear();
    const month = dateParts.m || today.getMonth() + 1;
    const day = dateParts.d || today.getDate();
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        throw new Error("The add event date is invalid.");
    }
    if (!body) throw new Error("The add event command requires an event name.");

    return {
        name: body,
        date: `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        eventType: type ? type.name : "Birthday"
    };
}

async function createNotionEvent(event) {
    // The data source ID is optional in MasterConfig: look it up when it is not set.
    const dataSourceId = NOTION_DATA_SOURCE_ID || await getDataSourceId(NOTION_DATABASE_ID, NOTION_TOKEN);
    if (!dataSourceId) throw new Error("Could not find the Notion data source for this database.");
    const templateRequest = new Request(`https://api.notion.com/v1/data_sources/${dataSourceId}/templates`);
    templateRequest.method = "GET";
    templateRequest.headers = {
        "Authorization": "Bearer " + NOTION_TOKEN,
        "Notion-Version": "2025-09-03"
    };
    const templateResponse = await templateRequest.loadJSON();
    const templateName = ADD_EVENT_TYPES.find(type => type.name === event.eventType)?.templateName;
    const templates = templateResponse.templates || [];
    const template = templates.find(item =>
        item.name === templateName
    );
    const selectedTemplate = template || templates.find(item => item.name === "Birthday");
    if (!selectedTemplate) {
        throw new Error('Notion template "Birthday" was not found.');
    }
    if (!template) console.warn(`Template "${templateName}" was not found; using "Birthday".`);

    const req = new Request("https://api.notion.com/v1/pages");
    req.method = "POST";
    req.headers = {
        "Authorization": "Bearer " + NOTION_TOKEN,
        "Notion-Version": "2025-09-03",
        "Content-Type": "application/json"
    };
    req.body = JSON.stringify({
        parent: { data_source_id: dataSourceId },
        template: {
            type: "template_id",
            template_id: selectedTemplate.id
        },
        properties: {
            Title: { title: [{ type: "text", text: { content: event.name } }] },
            "Event Date": { date: { start: event.date } },
            "Event Type": { select: { name: event.eventType } },
            "Active?": { checkbox: true }
        }
    });
    const response = await req.loadJSON();
    if (response?.object === "error" || response?.code) {
        throw new Error(`${response.code || "notion_error"}: ${response.message || "event creation failed"}`);
    }
    return response;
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
    const eventType = pick('event type', 'Event Type', 'Type');
    const modeRaw = pick('mode', 'Mode', 'Countdown Mode', 'Event Mode', 'Since Mode');
    const activeRaw = pick('active?', 'Active?', 'Active', 'active');
    const aliasesRaw = pick('aliases', 'Aliases', 'Alias');
    const textColorRaw = pick('widget txtclr', 'Widget TxtClr', 'Widget Text Color', 'Text Color', 'TxtClr');
    const normalizedMode = normalizeModeValue(modeRaw || eventType);
    const normalizedActive = normalizeActiveValue(activeRaw);
    const color = colorRaw ? String(colorRaw).trim() : null;

    const normalized = {
        name: String(name).trim(),
        date: String(date).trim(),
        icon: String(icon).trim() || '📅',
        color: color && color.length ? color : null
    };

    if (eventType) normalized.eventType = String(eventType).trim();
    if (normalizedMode) normalized.mode = normalizedMode;
    if (normalizedActive !== null) normalized.active = normalizedActive;
    if (aliasesRaw) normalized.aliases = String(aliasesRaw).trim();
    if (textColorRaw) normalized.widgetTextColor = String(textColorRaw).trim();

    const passthroughKeys = ['notes', 'Notes', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
    for (const key of passthroughKeys) {
        if (row[key] !== undefined) {
            const targetKey = key.length === 1 ? key : key.toLowerCase();
            normalized[targetKey] = row[key];
        }
    }

    normalized.url = row.url || "";
    return normalized;
}


// === Notion-Only Data Source ===
const rawWidgetParameter = args.widgetParameter ? args.widgetParameter.trim() : "";
const gradientModeMatch = rawWidgetParameter.match(
    /(?:^|[,\.\s])gradient\s*[:=]\s*(on|off|true|false|1|0|solid|gradient)(?=$|[,\.\s])/i
);
const gradientModeParameter = gradientModeMatch ? gradientModeMatch[1].toLowerCase() : null;
const gradientBackgroundEnabled = !["off", "false", "0", "solid"].includes(gradientModeParameter);
const parameterWithoutGradientMode = rawWidgetParameter
    .replace(/(?:^|[,\.\s])gradient\s*[:=]\s*(?:on|off|true|false|1|0|solid|gradient)(?=$|[,\.\s])/gi, " ")
    .replace(/^[,\.\s]+|[,\.\s]+$/g, "")
    .trim();
const addEventRequest = parseAddEventParameter(parameterWithoutGradientMode);
let createdEventPage = null;
let addError = null;
if (addEventRequest) {
    try {
        createdEventPage = await createNotionEvent(addEventRequest);
        console.log("[ADD] Created active event:", createdEventPage.url || createdEventPage.id);
    } catch (error) {
        addError = error.message;
        console.warn("[ADD] Could not create the event:", error.message);
    }
}

// The last good copy of the events, shown with "Offline" when Notion can't be reached.
const cacheFm = FileManager.local();
const cachePath = cacheFm.joinPath(cacheFm.documentsDirectory(), "notion-countdowns-cache.json");
let events = null;
let loadError = null;
let offline = false;
try {
    events = await fetchNotionEvents();
    try {
        cacheFm.writeString(cachePath, JSON.stringify({ time: Date.now(), events }));
    } catch (error) {
        console.warn("[CACHE] Could not save events:", error.message);
    }
} catch (error) {
    loadError = error.message;
    console.warn("[NOTION] Could not load events:", error.message);
    try {
        if (cacheFm.fileExists(cachePath)) {
            events = JSON.parse(cacheFm.readString(cachePath)).events;
            offline = Array.isArray(events) && events.length > 0;
        }
    } catch (cacheError) {
        console.warn("[CACHE] Could not read cached events:", cacheError.message);
    }
}
if (createdEventPage && Array.isArray(events)) {
    events = [{
        ...addEventRequest,
        active: true,
        url: createdEventPage.url || ""
    }, ...events.filter(event => event.name !== addEventRequest.name)];
}
function setWidgetTarget(widget) {
    if (createdEventPage && createdEventPage.url) widget.url = createdEventPage.url;
    Script.setWidget(widget);
}
if (addError || !Array.isArray(events) || events.length === 0) {
    const family = config.widgetFamily || "small";
    const messageWidget = hsWidget(family);
    if (addError) {
        addMessage(messageWidget, family, "Couldn't add the event", `Notion said: ${addError}`);
    } else if (loadError) {
        addMessage(messageWidget, family, "Can't reach Notion", "Check your connection and the Notion token in MasterConfig. Tap to try again.");
    } else {
        addMessage(messageWidget, family, "No active events", "Tick Active? on a row in your Notion countdown database.");
    }
    if (config.runsInWidget) {
        setWidgetTarget(messageWidget);
    } else {
        await messageWidget.presentSmall();
    }
    Script.complete();
    return;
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
    "🎂": ["You are ", ""],
    "🥂": ["", " together"],
    "🗓": ["", " together"],
    "🔱": ["", " observed"],
    "default": ["", ""]
};


function getSFSymbolImage(name) {
    try {
        const symbol = SFSymbol.named(name);
        return symbol ? symbol.image : null;
    } catch (error) {
        return null;
    }
}

// A round tap target in the widget (iOS 17+). Without a color it uses the
// house track and accent; with one, a soft circle of that color.
function addWidgetAction(container, symbolName, accessibilityLabel, id, size, color) {
    const button = container.addStack();
    button.layoutHorizontally();
    button.size = new Size(size, size);
    button.cornerRadius = size / 2;
    button.backgroundColor = color ? new Color(color.hex, 0.2) : HS.track;
    button.centerAlignContent();
    button.addSpacer();
    const tint = color || HS.accent;
    const symbolImage = getSFSymbolImage(symbolName);
    if (symbolImage) {
        const image = button.addImage(symbolImage);
        image.imageSize = new Size(Math.round(size * 0.45), Math.round(size * 0.45));
        image.tintColor = tint;
        image.centerAlignImage();
    } else {
        const fallbackSymbol = symbolName === "paintpalette"
            ? "•"
            : symbolName === "arrow.counterclockwise"
                ? "↺"
                : "›";
        const fallback = button.addText(fallbackSymbol);
        fallback.font = Font.semiboldSystemFont(size * 0.6);
        fallback.textColor = tint;
        fallback.centerAlignText();
    }
    button.addSpacer();
    button.setAction(accessibilityLabel, { id });
}

function getNormalizedColorHex(value) {
    if (!value) return null;
    const raw = String(value).trim();
    // Scriptable reads only hex colors; a name such as "blue" falls back to the default.
    if (!/^#?(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(raw)) {
        console.warn(`[COLOR] "${raw}" is not a hex color; using the default accent.`);
        return null;
    }
    try {
        const hex = String(new Color(raw).hex || "").replace(/^#/, "");
        if (/^[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(hex)) return `#${hex.slice(0, 6)}`;
        console.warn("[COLOR] Unsupported Notion event color format; using the default accent.");
        return null;
    } catch (error) {
        console.warn("[COLOR] Could not parse Notion event color; using the default accent:", error.message);
        return null;
    }
}

function blendHexColor(colorHex, targetHex, targetWeight) {
    const color = colorHex.slice(1);
    const target = targetHex.slice(1);
    const channels = [0, 2, 4].map(index => {
        const sourceValue = parseInt(color.slice(index, index + 2), 16);
        const targetValue = parseInt(target.slice(index, index + 2), 16);
        return Math.round(sourceValue * (1 - targetWeight) + targetValue * targetWeight)
            .toString(16)
            .padStart(2, "0");
    });
    return `#${channels.join("")}`;
}

// Themed small widget: a dark gradient made from the event's color.
function getEventGradientColors(eventColor, fallbackStops) {
    const colorHex = getNormalizedColorHex(eventColor);
    if (!colorHex) return fallbackStops;
    const deepNavy = "#08111F";
    return [
        blendHexColor(colorHex, deepNavy, 0.72),
        blendHexColor(colorHex, deepNavy, 0.48),
        blendHexColor(colorHex, deepNavy, 0.3)
    ];
}

// The event's Notion color as an accent that stays readable on the light and
// the dark card: very dark colors are lifted in dark mode, very light ones
// deepened in light mode. Returns null when the event has no usable color.
function getEventAccent(event) {
    const hex = getNormalizedColorHex(event && event.color);
    if (!hex) return null;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const onDark = luma < 0.3 ? blendHexColor(hex, "#FFFFFF", 0.45) : hex;
    const onLight = luma > 0.6 ? blendHexColor(hex, "#000000", 0.4) : hex;
    return Color.dynamic(new Color(onLight), new Color(onDark));
}

// === Parameter Handling for Small Widget ===
const themeVariantMatch = rawWidgetParameter.match(
    /(?:^|[,\.\s])theme\s*[:=]\s*([a-z0-9_-]+)(?=$|[,\.\s])/i
);
const themeVariantParameter = themeVariantMatch ? themeVariantMatch[1].toLowerCase() : null;
const param = rawWidgetParameter
    .replace(/(?:^|[,\.\s])theme\s*[:=]\s*[a-z0-9_-]+(?=$|[,\.\s])/gi, " ")
    .replace(/(?:^|[,\.\s])gradient\s*[:=]\s*(?:on|off|true|false|1|0|solid|gradient)(?=$|[,\.\s])/gi, " ")
    .replace(/^[,\.\s]+|[,\.\s]+$/g, "")
    .trim()
    .toLowerCase() || null;
// Find the most recent upcoming event (soonest event)
let selectedEvent = events.reduce((closest, event) => {
    const daysToEvent = daysUntil(event.date);
    const daysToClosest = daysUntil(closest.date);
    return daysToEvent < daysToClosest ? event : closest;
}, events[0]);
let showAgeMode = false; // default off
let page = 1; // default page
let sinceMode = false;
let selectionSpecified = false;
let sinceUnitOverride = null;
let lockDisplayType = null;
let modeExplicit = false;

function isSinceEvent(event) {
    // Ensure both 'since' and 'ended' events are included in since mode
    if (!event) return false;
    // Check both possible fields for robustness
    const type = event.eventType || event.type || "";
    return event.mode === "since" || type.toLowerCase() === "ended";
}

function daysSince(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = parseLocalDate(dateStr);
    if (!eventDate || isNaN(eventDate.getTime())) return -99999;
    eventDate.setHours(0, 0, 0, 0);
    return Math.round((today - eventDate) / (1000 * 60 * 60 * 24));
}

function formatDurationFromDays(days) {
    const absDays = Math.abs(days);
    if (absDays >= 1000) {
        let months = absDays / 30.44;
        let unit = "month";
        let value = months;
        if (months >= 12) {
            value = months / 12;
            unit = "year";
        }
        return { valueText: value.toFixed(2), unit };
    }
    return { valueText: String(absDays), unit: "day" };
}

function buildDurationLabel(days, mode) {
    const { valueText, unit } = formatDurationFromDays(days);
    const isSingular = Number(valueText) === 1;
    const unitLabel = isSingular ? unit : `${unit}s`;
    const suffix = mode === "since" ? "since" : "left";
    return { valueText, unitLabel, suffix, isSingular };
}

function buildSinceLabel(days, unitOverride) {
    const absDays = Math.abs(days);
    let unit = unitOverride;
    let value = absDays;

    if (unit) {
        if (unit === "minutes" || unit === "mins" || unit === "min") value = absDays * 24 * 60;
        else if (unit === "hours" || unit === "hrs" || unit === "hr") value = absDays * 24;
        else if (unit === "weeks" || unit === "wk" || unit === "wks") value = absDays / 7;
        else if (unit === "months" || unit === "mo" || unit === "m") value = absDays / 30.44;
        else if (unit === "years" || unit === "yrs" || unit === "yr" || unit === "y") value = absDays / 365.25;
    } else {
        const fallback = formatDurationFromDays(absDays);
        unit = fallback.unit;
        value = Number(fallback.valueText);
    }


    const valueText = unit === "days" ? String(Math.round(value)) : value.toFixed(2);
    const normalizedUnit =
        unit === "mins" || unit === "min" ? "minutes" :
            unit === "hrs" || unit === "hr" ? "hours" :
                unit === "yrs" || unit === "yr" ? "years" :
                    unit === "mo" || unit === "m" ? "months" :
                        unit === "wk" || unit === "wks" ? "weeks" :
                            unit;
    const decimalUnits = ["weeks", "months", "years"];
    let normalizedValueText = valueText;
    if (!decimalUnits.includes(normalizedUnit)) {
        normalizedValueText = String(Math.round(value));
    } else if (normalizedValueText.endsWith(".00")) {
        normalizedValueText = normalizedValueText.slice(0, -3);
    }
    const isSingular = Number(normalizedValueText) === 1;
    const singularUnit = normalizedUnit.replace(/s$/, "");
    const pluralUnit = normalizedUnit.endsWith("s") ? normalizedUnit : `${normalizedUnit}s`;
    const unitLabel = isSingular ? singularUnit : pluralUnit;
    return { valueText: normalizedValueText, unitLabel };
}

function getEventDisplayMode(event) {
    // Force ended events to always use since mode layout
    if (!event) return "countdown";
    const type = event.eventType || event.type || "";
    if (event.mode === "since" || type.toLowerCase() === "ended") return "since";
    return "countdown";
}

function getEventDisplayDays(event) {
    const displayMode = getEventDisplayMode(event);
    return displayMode === "since" ? daysSince(event.date) : daysUntil(event.date);
}

function getEventDisplayName(event, inSinceMode) {
    if (!inSinceMode && event && event.mode === "since" && event.aliases) return event.aliases;
    return event.name;
}

function matchesEventName(event, token) {
    if (!event || !token) return false;
    const t = String(token).trim().toLowerCase();
    if (!t) return false;
    if (event.name && event.name.trim().toLowerCase().includes(t)) return true;
    if (event.aliases && event.aliases.trim().toLowerCase().includes(t)) return true;
    return false;
}

function getSearchTerms(token) {
    const typeAliases = new Map(
        ADD_EVENT_TYPES.flatMap(type => type.aliases.map(alias => [alias, type.name.toLowerCase()]))
    );
    const terms = String(token)
        .toLowerCase()
        .replace(/[&+,]/g, " ")
        .split(/\s+/)
        .map(term => term.trim())
        .filter(Boolean);

    return {
        terms: terms.filter(term => term !== "and" && !typeAliases.has(term)),
        type: terms.map(term => typeAliases.get(term)).find(Boolean) || null
    };
}

function findEventByName(eventsToSearch, token) {
    if (!token) return null;
    const normalizedToken = String(token).trim().toLowerCase();
    if (!normalizedToken) return null;

    const exactMatch = eventsToSearch.find(event =>
        (event.name && event.name.trim().toLowerCase() === normalizedToken) ||
        (event.aliases && event.aliases.trim().toLowerCase() === normalizedToken)
    );
    if (exactMatch) return exactMatch;

    const search = getSearchTerms(normalizedToken);
    if (search.terms.length > 0) {
        const rankedMatches = eventsToSearch
            .map((event, index) => {
                const name = String(event.name || "").toLowerCase();
                const aliases = String(event.aliases || "").toLowerCase();
                const searchableName = `${name} ${aliases}`;
                const allTermsMatch = search.terms.every(term => searchableName.includes(term));
                if (!allTermsMatch) return null;

                const eventType = String(event.eventType || event.type || "").toLowerCase();
                const typeScore = search.type && eventType.includes(search.type) ? 100 : 0;
                const exactTermScore = search.terms.reduce(
                    (score, term) => score + (name.split(/\s+/).includes(term) ? 10 : 0),
                    0
                );
                return {
                    event,
                    score: typeScore + exactTermScore + search.terms.length,
                    index
                };
            })
            .filter(Boolean)
            .sort((a, b) => b.score - a.score || a.index - b.index);

        if (rankedMatches.length > 0) return rankedMatches[0].event;
    }

    return eventsToSearch.find(event => matchesEventName(event, normalizedToken)) || null;
}

function parseModeAndDisplayToken(token) {
    const t = token.toLowerCase();
    let mode = null;
    let display = null;
    let unit = null;
    let name = null;

    if (t.startsWith("mode since")) mode = "since";
    if (t.startsWith("mode=since")) mode = "since";
    if (t.startsWith("since")) mode = "since";
    if (t.startsWith("mode countdown")) mode = "countdown";
    if (t.startsWith("mode=countdown")) mode = "countdown";
    if (t.startsWith("countdown")) mode = "countdown";

    const parts = t.split(".");
    if (parts.length > 1) {
        const nameParts = [];
        for (const part of parts.slice(1)) {
            if (part === "topbar" || part === "circular" || part === "rect" || part === "rectangular") display = part === "rect" ? "rectangular" : part;
            if (part === "days" || part === "weeks" || part === "wk" || part === "wks" || part === "months" || part === "mo" || part === "years" || part === "yr" || part === "yrs" || part === "hours" || part === "hrs" || part === "hr" || part === "minutes" || part === "min") unit = part;
            if (part !== "topbar" && part !== "circular" && part !== "rect" && part !== "rectangular" && part !== "days" && part !== "weeks" && part !== "wk" && part !== "wks" && part !== "months" && part !== "mo" && part !== "years" && part !== "yr" && part !== "yrs" && part !== "hours" && part !== "hrs" && part !== "hr" && part !== "minutes" && part !== "min") {
                nameParts.push(part);
            }
        }
        if (nameParts.length) name = nameParts.join(" ");
    }

    return { mode, display, unit, name };
}

function normalizeHexColor(value) {
    if (!value && value !== 0) return null;
    let s = String(value).trim();
    if (!s) return null;
    if (!s.startsWith("#") && /^[0-9a-fA-F]{6}$/.test(s)) s = `#${s}`;
    return s;
}

function getEventTextColor(event) {
    if (event && event.widgetTextColor) {
        const hex = normalizeHexColor(event.widgetTextColor);
        if (hex) {
            try { return new Color(hex); } catch (e) { /* ignore */ }
        }
    }
    return Color.white();
}

if (param) {
    const parts = param.split(',').map(p => p.trim().toLowerCase());
    sinceMode = parts.some(p => {
        if (p === "since" || p === "mode=since" || p === "mode since") return true;
        if (p.startsWith("mode since.") || p.startsWith("mode=since.") || p.startsWith("since.")) return true;
        const parsed = parseModeAndDisplayToken(p);
        return parsed.mode === "since";
    });

    parts.forEach(p => {
        if (p.startsWith("pg")) {
            // Handle pagination (pg1, pg2, etc.)
            page = parseInt(p.slice(2)) || 1;
            return;
        }
        if (p === "age") {
            // Activate age display mode
            showAgeMode = true;
            return;
        }
        if (p === "since" || p === "mode=since" || p === "mode since") {
            modeExplicit = true;
            return;
        }
        const parsed = parseModeAndDisplayToken(p);
        if (parsed.mode) {
            sinceMode = parsed.mode === "since";
            modeExplicit = true;
            if (parsed.display) lockDisplayType = parsed.display;
            if (parsed.unit) sinceUnitOverride = parsed.unit;
            if (parsed.name) {
                selectionSpecified = true;
                if (sinceMode) {
                    const sinceEvents = events.filter(isSinceEvent).filter(e => daysSince(e.date) >= 0);
                    const match = findEventByName(sinceEvents, parsed.name);
                    if (match) selectedEvent = match;
                } else {
                    const match = findEventByName(events, parsed.name);
                    if (match) selectedEvent = match;
                }
            }
            return;
        }
        if (!parsed.mode && parsed.display) {
            lockDisplayType = parsed.display;
            if (parsed.name) {
                selectionSpecified = true;
                const match = findEventByName(events, parsed.name);
                if (match) selectedEvent = match;
            }
            return;
        }
        if (p.startsWith("mode since.") || p.startsWith("mode=since.") || p.startsWith("since.")) {
            const unit = p.split(".").pop();
            if (unit) sinceUnitOverride = unit;
            modeExplicit = true;
            return;
        }

        if (!isNaN(p)) {
            // Select event by numeric index
            const index = parseInt(p) - 1;
            selectionSpecified = true;
            if (sinceMode) {
                const sinceEvents = events.filter(isSinceEvent).filter(e => daysSince(e.date) >= 0);
                if (index >= 0 && index < sinceEvents.length) selectedEvent = sinceEvents[index];
            } else if (index >= 0 && index < events.length) {
                selectedEvent = events[index];
            }
            return;
        }

        // Select event by matching name (case-insensitive)
        selectionSpecified = true;
        if (sinceMode) {
            const sinceEvents = events.filter(isSinceEvent).filter(e => daysSince(e.date) >= 0);
            const match = findEventByName(sinceEvents, p);
            if (match) selectedEvent = match;
        } else {
            const match = findEventByName(events, p);
            if (match) selectedEvent = match;
        }
    });
}

if (lockDisplayType && !modeExplicit) {
    sinceMode = false;
}

    if (sinceMode && selectionSpecified) {
        // Include 'ended' events in since mode selection
        const sinceFallback = events.filter(e => isSinceEvent(e)).filter(e => getEventDisplayDays(e) >= 0);
        if (!selectedEvent || !isSinceEvent(selectedEvent)) {
            if (sinceFallback.length) selectedEvent = sinceFallback[0];
        }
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

const widgetActionKey = `Countdowns.selectedEvent.${sinceMode ? "since" : "countdown"}.${param || "default"}`;
// Themes are opt-in: without theme:<name> the widget uses the house style.
const themeStateKey = `Countdowns.theme.${param || "default"}`;
const themeDate = new Date();
const themeDateKey = `${themeDate.getFullYear()}-${String(themeDate.getMonth() + 1).padStart(2, "0")}-${String(themeDate.getDate()).padStart(2, "0")}`;
const countdownThemeNames = Object.keys(COUNTDOWN_THEMES);
const normalizeThemeName = name => String(name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const findThemeName = name => countdownThemeNames.find(themeName =>
    normalizeThemeName(themeName) === normalizeThemeName(name)
);
const getDailyThemeName = () => {
    const dayOfYear = Math.floor(
        (Date.UTC(themeDate.getFullYear(), themeDate.getMonth(), themeDate.getDate()) -
            Date.UTC(themeDate.getFullYear(), 0, 1)) / 86400000
    );
    return countdownThemeNames[dayOfYear % countdownThemeNames.length];
};
const requestedThemeName = findThemeName(themeVariantParameter);
const isDailyThemeRequest = themeVariantParameter === "daily" || themeVariantParameter === "auto";
const themedMode = Boolean(requestedThemeName || isDailyThemeRequest);
if (themeVariantParameter && !themedMode) {
    console.warn(`[THEME] Unknown countdown theme "${themeVariantParameter}"; using the house style.`);
}
let activeThemeName = requestedThemeName || getDailyThemeName();
if (themedMode && Keychain.contains(themeStateKey)) {
    // A theme picked with the palette button lasts until the end of the day.
    const [storedThemeName, storedDateKey] = Keychain.get(themeStateKey).split("|");
    if (storedDateKey === themeDateKey && COUNTDOWN_THEMES[storedThemeName]) {
        activeThemeName = storedThemeName;
    }
}
if (themedMode && args.widgetAction?.id === "theme-next") {
    const currentThemeIndex = countdownThemeNames.indexOf(activeThemeName);
    activeThemeName = countdownThemeNames[(currentThemeIndex + 1) % countdownThemeNames.length];
    Keychain.set(themeStateKey, `${activeThemeName}|${themeDateKey}`);
}
const activeCountdownTheme = themedMode ? COUNTDOWN_THEMES[activeThemeName] : null;
const getEventKey = event => `${event.name}|${event.date}`;
const actionEvents = sinceMode
    ? events.filter(isSinceEvent).sort((a, b) => getEventDisplayDays(b) - getEventDisplayDays(a))
    : events;
let interactiveEventSelectionApplied = false;

if (args.widgetAction?.id === "reset-event" && !selectionSpecified) {
    if (Keychain.contains(widgetActionKey)) Keychain.remove(widgetActionKey);
    selectedEvent = actionEvents[0] || selectedEvent;
} else if (args.widgetAction?.id === "next-event" && actionEvents.length > 0) {
    const currentKey = Keychain.contains(widgetActionKey)
        ? Keychain.get(widgetActionKey)
        : getEventKey(selectedEvent);
    const currentIndex = actionEvents.findIndex(event => getEventKey(event) === currentKey);
    const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % actionEvents.length;
    Keychain.set(widgetActionKey, getEventKey(actionEvents[nextIndex]));
    selectedEvent = actionEvents[nextIndex];
    interactiveEventSelectionApplied = true;
} else if (!selectionSpecified && Keychain.contains(widgetActionKey)) {
    const storedKey = Keychain.get(widgetActionKey);
    const storedEvent = actionEvents.find(event => getEventKey(event) === storedKey);
    if (storedEvent) {
        selectedEvent = storedEvent;
        interactiveEventSelectionApplied = true;
    }
}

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

    let ageWhole = today.getFullYear() - birthDate.getFullYear();
    // If birthday hasn't occurred yet this year, subtract 1
    if (
        today.getMonth() < birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())
    ) {
        ageWhole -= 1;
    }
    // Calculate last and next birthday
    let lastBday = new Date(birthDate);
    lastBday.setFullYear(today.getFullYear());
    if (
        today.getMonth() < birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())
    ) {
        lastBday.setFullYear(today.getFullYear() - 1);
    }
    let nextBday = new Date(lastBday);
    nextBday.setFullYear(lastBday.getFullYear() + 1);
    const ageDecimal = ageWhole + (today - lastBday) / (nextBday - lastBday);

    return { birthDate, thisYearBday, ageDecimal };
}

function formatDate(dateStr) {
    const d = parseLocalDate(dateStr);
    const df = new DateFormatter();
    df.dateFormat = "EEE, MMM d, YYYY"; // e.g., Sat, Aug 23
    return df.string(d);
}

function formatCountdown(dateStr) {
    const days = daysUntil(dateStr);
    if (days < 0) return "Today!";
    if (days === 0) return "Today";
    const display = buildDurationLabel(days, "countdown");
    return `${display.valueText} ${display.unitLabel} ${display.suffix}`;
}

function applyWidgetGradient(target, colors) {
    if (!gradientBackgroundEnabled || typeof LinearGradient === "undefined" || typeof Point === "undefined") return;
    const topToBottomColors = colors.slice().reverse();
    const gradient = new LinearGradient();
    gradient.colors = topToBottomColors.map(color => new Color(color));
    gradient.locations = topToBottomColors.map((_, index) => index / (topToBottomColors.length - 1));
    gradient.startPoint = new Point(0.5, 0);
    gradient.endPoint = new Point(0.5, 1);
    target.backgroundGradient = gradient;
}

// House card, or with theme:<name> a card in the theme's gradient (stops).
function makeWidget(family, stops) {
    if (!stops || String(family || "").startsWith("accessory")) return hsWidget(family);
    const w = new ListWidget();
    w.backgroundColor = new Color(stops[0]);
    applyWidgetGradient(w, stops);
    w.setPadding(HS.pad, HS.pad, HS.pad, HS.pad);
    return w;
}

// Themes are dark, so their text is light: the event's "Widget TxtClr" or white.
function useThemeColors(textColor) {
    const text = textColor || Color.white();
    HS.text = text;
    HS.secondary = new Color(text.hex, 0.7);
    HS.track = new Color(text.hex, 0.16);
    HS.cell = new Color("#FFFFFF", 0.1);
    HS.accent = new Color(activeCountdownTheme.accent);
}

// ── Event text ──
function eventTitle(event) {
    const displayName = getEventDisplayName(event, sinceMode) || "Untitled Event";
    const suffix = displayName === event.name ? (titleSuffixes[event.icon] || titleSuffixes["default"] || "") : "";
    return `${displayName}${suffix}`;
}

// What to show for one event: hero value and unit, and whether it is today.
// Ended events always count up ("since").
function eventDisplay(event) {
    let mode = sinceMode ? getEventDisplayMode(event) : "countdown";
    const type = String(event.eventType || event.type || "").toLowerCase();
    if (type === "ended") mode = "since";
    const days = mode === "since" ? daysSince(event.date) : daysUntil(event.date);
    const label = mode === "since" ? buildSinceLabel(days, sinceUnitOverride) : buildDurationLabel(days, mode);
    return {
        mode,
        days,
        isToday: mode === "countdown" && days === 0,
        value: label.valueText,
        unit: label.unitLabel
    };
}

function eventKind(event, display) {
    const type = String(event.eventType || "").trim();
    if (type) return type.toUpperCase();
    return display.mode === "since" ? "SINCE" : "COUNTDOWN";
}

function shortDate(dateStr, withYear) {
    const df = new DateFormatter();
    df.dateFormat = withYear ? "d MMM yyyy" : "EEE, d MMM";
    const date = dateStr instanceof Date ? dateStr : parseLocalDate(dateStr);
    return date ? df.string(date) : "";
}

function longDate(date) {
    const df = new DateFormatter();
    df.dateFormat = "EEE, MMM d, yyyy";
    return df.string(date);
}

function nextOccurrence(dateStr) {
    const d = parseLocalDate(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!d) return today;
    const next = new Date(today.getFullYear(), d.getMonth(), d.getDate());
    if (next < today) next.setFullYear(today.getFullYear() + 1);
    return next;
}

// "turning 27", "5 yrs together" or, on the day, "You are 27". Upcoming ages
// show only with the "age" parameter; the age on the day always shows.
function ageText(event, display) {
    if (display.mode !== "countdown") return "";
    if (!display.isToday && !showAgeMode) return "";
    const start = parseLocalDate(event.date);
    if (!start) return "";
    const years = nextOccurrence(event.date).getFullYear() - start.getFullYear();
    if (!(years > 0)) return "";
    const [pre, post] = display.isToday
        ? (todaySuffixes[event.icon] || todaySuffixes["default"])
        : (ageSuffixMap[event.icon] || ageSuffixMap["default"]);
    return `${pre}${years}${post}`.replace(/\s+/g, " ").trim();
}

function eventCaption(event, display) {
    if (display.mode === "since") return `since ${shortDate(event.date, true)}`;
    const age = ageText(event, display);
    const date = shortDate(nextOccurrence(event.date));
    return age ? `${date} · ${age}` : date;
}

// ── Layout ──
// Every event has one color: its Notion "Widget Clr", or else a color from
// EVENT_PALETTE picked by its name, so an event keeps the same color on every
// refresh and in every size. The small widget is a dark card tinted with that
// color; the list marks each row with a bar in that color.
const EVENT_PALETTE = ["#E5484D", "#D6409F", "#8E4EC6", "#3E63DD", "#0091FF", "#12A594", "#30A46C", "#F76B15", "#FFB224"];
const CARD_BASE = "#0B0B0F";

function eventHex(event) {
    const own = getNormalizedColorHex(event && event.color);
    if (own) return own;
    const key = String((event && event.name) || "");
    let hash = 0;
    for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    return EVENT_PALETTE[hash % EVENT_PALETTE.length];
}

// Gradient stops, bottom first (as applyWidgetGradient expects): near-black
// at the bottom, the event color coming through at the top.
function eventCardStops(event) {
    const hex = eventHex(event);
    return [blendHexColor(hex, CARD_BASE, 0.74), blendHexColor(hex, CARD_BASE, 0.52), blendHexColor(hex, CARD_BASE, 0.34)];
}

// SF Symbol for an event: from its Notion icon, else from its type.
function eventSymbol(event) {
    const byIcon = { "🎂": "birthday.cake", "🥂": "wineglass", "🗓": "calendar", "🔱": "sparkles", "✈️": "airplane", "📅": "calendar" };
    if (event && byIcon[event.icon]) return byIcon[event.icon];
    const type = String((event && (event.eventType || event.type)) || "").toLowerCase();
    if (type.includes("birth")) return "birthday.cake";
    if (type.includes("anniv")) return "wineglass";
    if (type.includes("holiday") || type.includes("festival")) return "sparkles";
    if (type.includes("trip") || type.includes("travel") || type.includes("flight")) return "airplane";
    if (type === "since" || type === "ended") return "hourglass";
    return "calendar";
}

function addSymbol(stack, name, size, color) {
    const image = getSFSymbolImage(name);
    if (!image) return null;
    const img = stack.addImage(image);
    img.imageSize = new Size(size, size);
    img.tintColor = color;
    return img;
}

// The repeat icon and the next date, or the calendar icon and the start date.
function addDateLine(stack, event, display, size, color, withYear) {
    const line = stack.addStack();
    line.layoutHorizontally();
    line.centerAlignContent();
    addSymbol(line, display.mode === "since" ? "calendar" : "repeat", size, color);
    line.addSpacer(4);
    const text = display.mode === "since"
        ? `Since ${shortDate(event.date, true)}`
        : (withYear ? longDate(nextOccurrence(event.date)) : shortDate(nextOccurrence(event.date)));
    const t = hsText(line, text, Font.systemFont(size), color, 1);
    t.minimumScaleFactor = 0.7;
    return line;
}

// "Today" or "You are 27" with a party popper.
function addCelebration(stack, event, display, size, color) {
    const row = stack.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    addSymbol(row, "party.popper", size, color);
    row.addSpacer(5);
    const t = hsText(row, ageText(event, display) || "Today", Font.semiboldSystemFont(size), color, 1);
    t.minimumScaleFactor = 0.6;
    return row;
}

const size = config.runsInApp && TEST_PRESENT_SMALL_WIDGET_IN_APP ? "small" : config.widgetFamily;
const isAccessory = String(config.widgetFamily || "").startsWith("accessory");

function presentWidget(widget) {
    if (config.runsInApp && TEST_PRESENT_SMALL_WIDGET_IN_APP && !isAccessory) {
        return widget.presentSmall();
    }
    setWidgetTarget(widget);
}

if (isAccessory) {
    if (sinceMode && !selectionSpecified) {
        const sinceEvents = events
            .filter(isSinceEvent)
            .filter(e => getEventDisplayDays(e) >= 0)
            .sort((a, b) => getEventDisplayDays(b) - getEventDisplayDays(a));
        if (sinceEvents.length) selectedEvent = sinceEvents[0];
    } else if (!sinceMode && !selectionSpecified) {
        const upcomingEvents = events.filter(e => !isSinceEvent(e));
        if (upcomingEvents.length) {
            selectedEvent = upcomingEvents.reduce((closest, event) =>
                daysUntil(event.date) < daysUntil(closest.date) ? event : closest
            , upcomingEvents[0]);
        }
    }
    if (!selectedEvent) {
        const fallback = sinceMode ? events.filter(isSinceEvent) : events;
        if (fallback.length) selectedEvent = fallback[0];
    }

    const family = config.widgetFamily;
    const lockWidget = hsWidget(family);
    const event = selectedEvent;
    const white = Color.white();
    if (!event) {
        addMessage(lockWidget, family, "No events", "");
    } else {
        const display = eventDisplay(event);
        const name = getEventDisplayName(event, sinceMode);
        if (family === "accessoryInline") {
            const value = display.mode === "countdown"
                ? (display.isToday ? "Today" : `${display.days}d left`)
                : `${display.value} ${display.unit}`;
            hsText(lockWidget, `${value} · ${name}`, HS.body, HS.text, 1);
        } else if (family === "accessoryCircular") {
            lockWidget.addAccessoryWidgetBackground = true;
            const top = lockWidget.addStack();
            top.addSpacer();
            addSymbol(top, display.isToday ? "party.popper" : eventSymbol(event), 12, white);
            top.addSpacer();
            const n = hsText(lockWidget, display.isToday ? "Today" : display.value, Font.semiboldSystemFont(display.isToday ? 14 : 22), white, 1);
            n.centerAlignText();
            n.minimumScaleFactor = 0.5;
            if (!display.isToday) hsText(lockWidget, display.unit, Font.mediumSystemFont(10), white, 1).centerAlignText();
        } else {
            const head = lockWidget.addStack();
            head.layoutHorizontally();
            head.centerAlignContent();
            addSymbol(head, eventSymbol(event), 13, white);
            head.addSpacer(4);
            const t = hsText(head, eventTitle(event), Font.boldSystemFont(15), white, 1);
            t.minimumScaleFactor = 0.7;
            if (display.isToday) {
                addCelebration(lockWidget, event, display, 15, white);
            } else {
                const unit = display.mode === "countdown" ? `${display.unit} left` : display.unit;
                hsText(lockWidget, `${display.value} ${unit}`, Font.semiboldSystemFont(15), white, 1);
            }
            addDateLine(lockWidget, event, display, 11, white, false);
        }
    }
    setWidgetTarget(lockWidget);
    Script.complete();
    return;
}

if (size === "small") {
    if (sinceMode && !selectionSpecified && !interactiveEventSelectionApplied) {
        // In since mode, show the event that started longest ago.
        const sinceEvents = events
            .filter(e => isSinceEvent(e))
            .sort((a, b) => getEventDisplayDays(b) - getEventDisplayDays(a));
        if (sinceEvents.length) selectedEvent = sinceEvents[0];
    }

    const event = selectedEvent;
    const display = eventDisplay(event);
    const eventColorHex = getNormalizedColorHex(event.color);
    const text = getEventTextColor(event);
    const soft = new Color(text.hex, 0.75);
    const widget = new ListWidget();
    const stops = activeCountdownTheme
        ? getEventGradientColors(eventColorHex, activeCountdownTheme.stops)
        : eventCardStops(event);
    widget.backgroundColor = new Color(stops[0]);
    applyWidgetGradient(widget, stops);
    widget.setPadding(14, 15, 12, 15);

    // Icon and title
    const head = widget.addStack();
    head.layoutHorizontally();
    head.centerAlignContent();
    addSymbol(head, eventSymbol(event), 19, text);
    head.addSpacer(7);
    const title = hsText(head, eventTitle(event), Font.boldSystemFont(15), text, 2);
    title.minimumScaleFactor = 0.6;

    // The count
    widget.addSpacer();
    if (display.isToday) {
        addCelebration(widget, event, display, 20, text);
    } else {
        const n = hsText(widget, display.value, Font.lightSystemFont(44), text, 1);
        n.minimumScaleFactor = 0.5;
        const unit = display.mode === "countdown" ? `${display.unit} left` : display.unit;
        hsText(widget, unit, Font.systemFont(16), text, 1).minimumScaleFactor = 0.7;
        const age = ageText(event, display);
        if (age) hsText(widget, age, Font.mediumSystemFont(12), soft, 1).minimumScaleFactor = 0.7;
    }
    widget.addSpacer();

    // Date and buttons
    const bottomRow = widget.addStack();
    bottomRow.layoutHorizontally();
    bottomRow.centerAlignContent();
    if (offline) hsText(bottomRow, "Offline", Font.mediumSystemFont(12), soft, 1);
    else addDateLine(bottomRow, event, display, 12, soft, false);

    // Tap targets: next event, back to the default event, and (themes only) next theme.
    const showThemeControl =
        themedMode &&
        !eventColorHex &&
        !(createdEventPage && createdEventPage.url);
    const showEventControl = !selectionSpecified && actionEvents.length > 1;
    const defaultActionEventKey = actionEvents.length > 0 ? getEventKey(actionEvents[0]) : null;
    const storedActionEventKey = Keychain.contains(widgetActionKey)
        ? Keychain.get(widgetActionKey)
        : null;
    const showResetControl =
        showEventControl &&
        storedActionEventKey !== null &&
        storedActionEventKey !== defaultActionEventKey;
    if (
        typeof bottomRow.setAction === "function" &&
        (showThemeControl || showEventControl || showResetControl)
    ) {
        bottomRow.addSpacer();
        const buttons = [];
        if (showThemeControl) buttons.push(["paintpalette", "Change countdown theme", "theme-next"]);
        if (showResetControl) buttons.push(["arrow.counterclockwise", "Back to the next event", "reset-event"]);
        if (showEventControl) buttons.push(["chevron.right", "Next countdown event", "next-event"]);
        buttons.forEach(([symbol, label, id], i) => {
            if (i > 0) bottomRow.addSpacer(5);
            addWidgetAction(bottomRow, symbol, label, id, 20, text);
        });
    }

    widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000); // refresh hourly
    await presentWidget(widget);
    Script.complete();
    return;
}

if (activeCountdownTheme) useThemeColors(Color.white());
const widget = makeWidget(size, activeCountdownTheme ? activeCountdownTheme.stops : null);
if (!activeCountdownTheme) widget.setPadding(14, 14, 14, 16);

// A list of events, medium (3) and large (7): a bar in the event's color,
// icon and title, the date, and the count on the right.
function addList(pageEvents) {
    const rowHeight = size === "large" ? 40 : 36;
    pageEvents.forEach((event, i) => {
        const display = eventDisplay(event);
        const row = widget.addStack();
        row.layoutHorizontally();
        row.centerAlignContent();

        const bar = row.addStack();
        bar.size = new Size(4, rowHeight);
        bar.cornerRadius = 2;
        bar.backgroundColor = new Color(eventHex(event));
        row.addSpacer(10);

        const left = row.addStack();
        left.layoutVertically();
        const top = left.addStack();
        top.layoutHorizontally();
        top.centerAlignContent();
        addSymbol(top, eventSymbol(event), 16, HS.text);
        top.addSpacer(6);
        const t = hsText(top, eventTitle(event), Font.mediumSystemFont(16), HS.text, 1);
        t.minimumScaleFactor = 0.75;
        left.addSpacer(3);
        if (offline && i === 0) hsText(left, "Offline", Font.systemFont(12), HS.secondary, 1);
        else addDateLine(left, event, display, 12, HS.secondary, true);

        row.addSpacer(8);
        const right = row.addStack();
        right.layoutVertically();
        right.size = new Size(64, rowHeight);
        right.centerAlignContent();
        const line1 = right.addStack();
        line1.addSpacer();
        if (display.isToday) {
            addCelebration(line1, event, { ...display, isToday: true }, 14, HS.accent);
        } else {
            const n = hsText(line1, display.value, Font.semiboldSystemFont(20), HS.text, 1);
            n.minimumScaleFactor = 0.6;
            const line2 = right.addStack();
            line2.addSpacer();
            const unit = display.mode === "countdown" ? `${display.unit} left` : display.unit;
            hsText(line2, unit, Font.systemFont(12), HS.secondary, 1).minimumScaleFactor = 0.7;
        }
        if (i < pageEvents.length - 1) widget.addSpacer();
    });
}

// "col": a grid of cards, 2 x 2 (medium) or 2 x 5 (large), each tinted with
// its event's color.
function addGrid(pageEvents, rows) {
    const gap = 8;
    const cellWidth = (332 - gap) / 2;
    const cellHeight = ((size === "large" ? 350 : 138) - gap * (rows - 1)) / rows;
    for (let r = 0; r < rows; r++) {
        const line = widget.addStack();
        line.layoutHorizontally();
        line.spacing = gap;
        for (let c = 0; c < 2; c++) {
            const event = pageEvents[r * 2 + c];
            const cell = line.addStack();
            cell.size = new Size(cellWidth, cellHeight);
            cell.layoutVertically();
            if (!event) continue;
            const display = eventDisplay(event);
            const white = Color.white();
            const soft = new Color("#FFFFFF", 0.75);
            const stops = eventCardStops(event);
            cell.backgroundColor = new Color(stops[0]);
            applyWidgetGradient(cell, stops);
            cell.cornerRadius = 12;
            cell.setPadding(8, 10, 8, 10);
            const top = cell.addStack();
            top.layoutHorizontally();
            top.centerAlignContent();
            addSymbol(top, eventSymbol(event), 12, white);
            top.addSpacer(5);
            hsText(top, eventTitle(event), Font.semiboldSystemFont(13), white, 1).minimumScaleFactor = 0.75;
            cell.addSpacer();
            const bottom = cell.addStack();
            bottom.layoutHorizontally();
            bottom.bottomAlignContent();
            const date = display.mode === "since" ? shortDate(event.date, true) : shortDate(nextOccurrence(event.date));
            hsText(bottom, date, Font.systemFont(11), soft, 1).minimumScaleFactor = 0.7;
            bottom.addSpacer(4);
            const value = display.isToday ? "Today" : `${display.value} ${display.unit}`;
            hsText(bottom, value, Font.semiboldSystemFont(14), white, 1).minimumScaleFactor = 0.7;
        }
        if (r < rows - 1) widget.addSpacer(gap);
    }
}

// Since mode lists only since and ended events; the list shows the most recent
// first and the grid the longest-running first.
const listEvents = sinceMode
    ? events.filter(isSinceEvent).sort((a, b) => getEventDisplayDays(a) - getEventDisplayDays(b))
    : events;
const gridEvents = sinceMode
    ? events.filter(isSinceEvent).sort((a, b) => getEventDisplayDays(b) - getEventDisplayDays(a))
    : events;
const useGrid = Boolean(param && param.includes("col"));
const perPage = useGrid ? (size === "large" ? 10 : 4) : (size === "large" ? 7 : 3);
const sourceEvents = useGrid ? gridEvents : listEvents;
const pageEvents = sourceEvents.slice((page - 1) * perPage, page * perPage);
if (!pageEvents.length) {
    addMessage(widget, size, sourceEvents.length ? `Nothing on page ${page}` : "No since events",
        sourceEvents.length ? `You have ${sourceEvents.length} events. Try pg1.` : "Add a Since or Ended event in Notion.");
} else if (useGrid) {
    addGrid(pageEvents, size === "large" ? 5 : 2);
} else {
    addList(pageEvents, sourceEvents.length);
}

widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000); // refresh hourly
// For in-app runs (scrolling view)
if (config.runsInApp) {
    const table = new UITable();
    table.showSeparators = false;
    table.backgroundColor = Color.dynamic(new Color("#F2F2F7"), new Color("#0A0A0A"));

    for (const event of events) {
        const display = eventDisplay(event);
        const row = new UITableRow();
        row.height = 80;
        row.backgroundColor = Color.dynamic(new Color("#FFFFFF"), new Color("#1C1C1E"));

        // Combine emoji and event details into a single left-aligned cell
        const leftText = `${event.icon || "📅"}  ${eventTitle(event)}\n${eventCaption(event, display)}`;
        const leftCell = row.addText(leftText);
        leftCell.titleFont = Font.semiboldSystemFont(16);
        leftCell.subtitleFont = Font.systemFont(13);
        leftCell.titleColor = HS.text;
        leftCell.subtitleColor = HS.secondary;
        leftCell.widthWeight = 0.7;
        leftCell.leftAligned();

        // Days left (or since) in a right-aligned cell
        const daysCell = row.addText(display.isToday ? "Today" : `${display.value}\n${display.unit}`);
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
    setWidgetTarget(widget);
    Script.complete();
}
