// icon-color: crimson; icon-glyph: quote-left;
// ============================================================
// SCRIPTABLE QUOTE WIDGET - Notion Database Integration
// ============================================================
// QUICK USAGE GUIDE
//
// SETUP
// 1. Install the shared MasterConfig script (see Widgets/_Shared/README.md).
// 2. Set PRIVATE.notion.quotesDatabaseId in MasterConfig and store the
//    Notion token with Keychain.set("notion_token", "..."). The quotes
//    data-source ID and control-page ID are optional.
// 3. Give the Notion integration read access to quote pages and their blocks,
//    and update access to the quotes database and control page. Insert access
//    is needed only for the add-quote command.
// 4. Add this script as a Scriptable widget and set its Widget Parameter.
//
// WIDGET FAMILIES
// • Home Screen small       - responsive short quote widget
// • Home Screen medium      - quote and optional page content
// • Home Screen large       - larger quote and optional page content
// • Home Screen extraLarge  - iPad-sized quote layout
// • Lock Screen inline      - one-line math-italic quote, max 25 characters
// • Lock Screen circular    - quote symbol and author/reference
// • Lock Screen rectangular - quoted text, up to four lines
//
// NORMAL BEHAVIOR
// The "all" preset is the automatic default for normal widget behavior.
// It is used when the Widget Parameter is empty and when no explicit mode is
// selected. Edit the "all" preset below to choose what should be excluded.
// Change DEFAULT_MODE_CATEGORY below the preset-file constants to use another
// preset as the normal baseline in the future.
// An explicit mode (for example, mode:songs) replaces the "all" preset.
// Each page may provide body-block quote variants before its first Divider.
// Home-screen fit uses Notion char_count for the title and normalized JS
// character counts for body variants; widgets use variants only after cache warm-up.
//
// DEFAULT MODE EXAMPLE
// The current "all" preset excludes song, movie, and series source types:
//   (empty parameter)        same as mode:all
//   source:book              mode:all + source:book
//   source:song              mode:all + source:song, so songs remain excluded
//   mode:songs                only the songs preset; songs are included
//   mode:songs,random         songs with random refresh
//
// Use mode:songs, not source:song, when you want to display songs. The
// source: filter narrows the current mode; it does not replace the mode.
//
// ADD A NEW QUOTE
// The add command creates a Notion page and temporarily displays it in the
// widget. Tapping the widget opens the created Notion page directly.
//
// Default template is Lines:
//   add, The path reveals itself only to those who move.
//
// Template aliases:
//   add lines, A line saved with the Lines template
//   add songs, These are song lyrics
//   add movies, This is a movie or series line
//   add quote, This is a standard quote
//
// The matching Notion templates are:
//   lines  -> Lines
//   songs  -> Song's lines (also matches Song’s lines)
//   movies -> Movie/shows lines
//   quote  -> Quote
//
// Exact template names are also accepted:
//   add Song's lines, A lyric
//   add Movie/shows lines, A scene
//
// Commas after the command are preserved as part of the quote:
//   add songs, First line, second line, third line
//
// The add flow:
// 1. Finds the requested template in the configured Notion data source.
// 2. Creates a page with the text as the Quote title.
// 3. Lets Notion calculate char_count.
// 4. Displays the new text temporarily.
// 5. Opens the new page when the widget is tapped.
// 6. Returns to normal quote behavior after the temporary state expires.
//
// Template aliases only select the Notion template during the add operation.
// They do not filter existing quotes and do not automatically set Source type.
// The selected Notion template or its automation must set Source type correctly.
//
// FILTERS
// Filters are placed in the first parameter section and can be combined with
// periods. Text values should not contain periods because periods separate
// filter segments.
//
// By author:
//   author:seneca
//   author:marcus aurelius
//   author:seneca|nietzsche
//
// By source type:
//   source:book
//   source:movie
//   source:book|poetry
//   source:poetry
//
// source: adds an inclusion filter to the current mode. With the default mode:
//   source:song              songs are still excluded by mode:all
// Use mode:songs to intentionally include songs.
//
// Search quote text:
//   search:remember
//
// Search page title:
//   title:my love
//
// Combine filters:
//   author:seneca.source:book.search:remember
//   author:rumi.source:poetry.title:love
//
// Include/exclude metadata:
//   excludeauthor:rumi|nietzsche
//   excludesource:movie|series
//   excludetitle:war|violence
//   place:india
//   excludeplace:india|iran
//   language:english
//   excludelanguage:hindi|urdu
//
// Checkbox filters:
//   show             - only pages where Show is checked
//   show:false       - only pages where Show is not checked
//   pin              - only pages where Pin is checked
//   pin:false        - only pages where Pin is not checked
//   personal         - only pages where Personal is checked
//   personal:false   - only pages where Personal is not checked
//
// PRESET MODES
// Presets combine filters into named categories. You define them yourself in
// .source/quotes/notion_presets.json; run the widget with the parameter
// "template" to generate a starter file listing your authors and source types.
// Only "all" (the default) works without a presets file. Example preset names:
//   mode:stoic
//   mode:poetic
//   mode:philosophy
//   mode:literature
//   mode:personal
//   mode:classic
//   mode:mystical
//   mode:anonymous
//   mode:songs
//   mode:movies
//   mode:books
//   mode:original
//   mode:wisdom
//   mode:dark
//   mode:romantic
//   mode:contemporary
//
// Examples:
//   mode:stoic
//   mode:all
//   mode:literature,random
//   mode:poetic,m
//   mode:movies,30min
//
// Presets are loaded from:
//   .source/quotes/notion_presets.json
// If the file is missing or does not contain the requested preset, the widget
// falls back to the "all" preset (everything except songs and Hindi quotes).
//
// REFRESH MODES
// Add a refresh value after a comma:
//   hourly
//   daily
//   random
//   15min
//   30min
//   2hr
//
// Examples:
//   mode:stoic,hourly
//   author:seneca,daily
//   source:book,random
//   mode:poetic,15min
//
// NAVIGATION
// Use a navigation command to select a quote that fits this widget's family
// and size. The command can be used alone or with the existing filters.
//   random       - choose a new fitting quote
//   randomquote  - choose a new fitting quote without changing refresh mode
//   next         - move to the next fitting quote
//   previous     - move to the previous fitting quote
//   prev         - alias for previous
//   next,5       - move forward 5 fitting quotes
//   next 5       - same as next,5
//   previous,5   - move backward 5 fitting quotes
//
// Examples:
//   next
//   next,5
//   next 12
//   previous,m
//   randomquote
//   mode:poetic,next
//   author:seneca,next
//
// LOOK
// By default the widget uses the repo's house style: a card that follows
// light/dark mode with a tan accent. Colors are opt-in:
//   theme:auto      - color the card by author, then by source type
//   theme:<name>    - a named palette, e.g. theme:roseDust, theme:sage,
//                     theme:indigoWaves (see COLOR_THEME_VARIANTS below)
//   theme:house     - the default house style
// Change ACTIVE_THEME_VARIANT below to pick a different default.
//
// SIZE PARAMETERS
// Home-screen sizes:
//   s   - small
//   m   - medium
//   l   - large
//   xl  - extra large/iPad
//
// Examples:
//   mode:stoic,s
//   mode:literature,m
//   mode:wisdom,l
//   mode:poetic,xl
//
// The Lock Screen family is selected by iOS and ignores home-screen size
// values. These are configured candidate limits, not guarantees against visual clipping:
//   accessoryInline      - quote count <= 25
//   accessoryCircular    - quote count 26-100 and attribution <= 32 for fallback candidates
//   accessoryRectangular - displayed quote length 26-100; author is not displayed
//
// SHARED QUOTE
//   shared
// Displays the quote selected on the shared control page.
//
//   set:12
// Selects quote index 12 as the shared quote for collaborators.
//
//   shared,15min
// Uses the shared quote and refreshes every 15 minutes.
//
// FORCED QUOTE INDEX
//   0
//   index:12
// Indexes the currently filtered quote list; it is not a database-wide index.
//
// Examples:
//   index:0
//   index:12,m
//   mode:stoic,index:4
//
// PAGE CONTENT
// Add page/content to include Notion page block content on home-screen
// widgets. It is not used for Lock Screen layouts.
//
//   page
//   content
//   page:true
//
// Examples:
//   author:seneca,page
//   mode:literature,m,page
//
// MAINTENANCE COMMANDS
//   sync      - synchronize preset metadata with the database
//   template  - generate a preset template file
//   list      - list available preset modes
//
// Examples:
//   sync
//   template
//   list
//
// COMPLETE EXAMPLES
//   (empty parameter)                         mode:all, normal rotating quote
//   mode:all                                  Default exclusions explicitly selected
//   mode:stoic                                Stoic preset
//   mode:literature,m,daily                   Medium daily literature quote
//   author:seneca.source:book                 Seneca book quotes
//   source:song                              Still excludes songs because mode:all is active
//   mode:songs                               Include song source types
//   search:remember,random                    Search and random refresh
//   excludeauthor:rumi|unknown               Exclude two authors
//   mode:poetic,m,page                       Poetic quote with page content
// Source types, Languages, and select/multi-select Places use exact normalized labels.
// Rich-text Places, search, title, and excluded-title filters use partial matching.
// `author:` matches display attribution, including Reference when Author is empty.
//   shared                                    Shared control-page quote
//   set:12                                    Set database quote 12 as shared
//   index:4                                   Use filtered-list index 4
//   add, A new line                          Add using Lines template
//   add songs, A new lyric                   Add using Song's lines
//   add movies, A new scene                  Add using Movie/shows lines
//   add quote, A standard quote              Add using Quote template
//
// ============================================================
// Features:
// • Responsive font sizing for all widget families (s/m/l/xl iPad)
// • House-style card; author/source colors and named palettes on request
// • Quote filtering by author, source type & keywords
// • Dynamic mode-based preset filtering (stoic, poetic, anonymous, etc.)
// • Presets stored in external JSON file for easy editing
// • Auto-sync presets with database (removes invalid authors/source types)
// • Daily, hourly, or random refresh modes
// • Intelligent size-aware quote selection
// • API Class for clean Notion integration
//
// Dynamic Preset Management:
// • Presets are stored in notion_presets.json (iCloud Documents)
// • Use "template" parameter to generate a preset template with available authors/source types
// • Use "sync" parameter to sync presets with database (removes invalid entries)
// • Use "list" parameter to list all available modes
// ============================================================

// ========== PRESET CONFIGURATION ==========
// Presets are stored in a separate JSON file for easy editing
// File location: .source/quotes/notion_presets.json in Scriptable folder
// To edit presets: run generatePresetTemplate() or manually edit the JSON file
const master = importModule("MasterConfig");
const PRESETS_FILE = ".source/quotes/notion_presets.json";
const PRESETS_DIR = ".source/quotes";
const ADD_STATE_FILE = ".cache/notion-quotes-add-state.json";
const NAVIGATION_STATE_FILE = ".cache/notion-quotes-navigation-state.json";
const QUOTE_CACHE_FILE = ".cache/notion-quotes-cache.json";
const QUOTE_VARIANT_CACHE_FILE = ".cache/notion-quote-variants-cache.json";
// Change this value to select the preset used for normal widgets when no
// explicit mode is included in the Widget Parameter.
const DEFAULT_MODE_CATEGORY = "all"; // excludes songs
const ADD_TEMPLATE_NAME = "Lines"; // defualt templet
const ADD_TEMPLATE_ALIASES = {
  lines: ["Lines"],
  songs: ["Song's lines", "Songs lines", "Songs"],
  movies: ["Movie/shows lines", "Movies lines", "Movies"],
  quote: ["Quote"],
  quotes: ["Quote"],
};

// Default presets (used ONLY if file ".source/quotes/notion_presets.json" doesn't exist)
const DEFAULT_PRESETS = {
  //   "all": {
  //   "authors": [],
  //   "sourceTypes": [],
  //   "excludeAuthors": [],
  //   "excludeSourceTypes": ["Song"],
  //   "excludeTitles": [],
  //   "excludePlaces": [],
  //   "excludeLanguages": ["Hindi"],
  //   "description": "Everything except excluded content"
  // }
};

// Load presets from file or use defaults
function loadPresets() {
  try {
    const fm = FileManager.iCloud();
    const presetsPath = fm.joinPath(fm.documentsDirectory(), PRESETS_FILE);

    // Ensure directory exists
    const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
    if (!fm.fileExists(dirPath)) {
      fm.createDirectory(dirPath);
      console.log("[PRESETS] Created directory:", dirPath);
    }

    if (fm.fileExists(presetsPath)) {
      const presetsData = fm.readString(presetsPath);
      const parsed = JSON.parse(presetsData);
      return parsed?.modes && typeof parsed.modes === "object"
        ? parsed.modes
        : parsed;
    } else {
      // Create default presets file
      fm.writeString(presetsPath, JSON.stringify(DEFAULT_PRESETS, null, 2));
      console.log("[PRESETS] Created default presets file:", presetsPath);
      return DEFAULT_PRESETS;
    }
  } catch (err) {
    console.error("[PRESETS] Error loading presets:", err.message);
    return DEFAULT_PRESETS;
  }
}

// Save presets to file
function savePresets(presets) {
  try {
    const fm = FileManager.iCloud();
    const presetsPath = fm.joinPath(fm.documentsDirectory(), PRESETS_FILE);

    // Ensure directory exists
    const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
    if (!fm.fileExists(dirPath)) {
      fm.createDirectory(dirPath);
    }

    fm.writeString(presetsPath, JSON.stringify(presets, null, 2));
    console.log("[PRESETS] Saved presets to:", presetsPath);
    return true;
  } catch (err) {
    console.error("[PRESETS] Error saving presets:", err.message);
    return false;
  }
}

function getAddState() {
  const fm = FileManager.iCloud();
  const path = fm.joinPath(fm.documentsDirectory(), ADD_STATE_FILE);
  if (!fm.fileExists(path)) return null;
  try {
    return JSON.parse(fm.readString(path));
  } catch (error) {
    console.warn("[ADD] Could not read add state:", error.message);
    return null;
  }
}

function saveAddState(state) {
  const fm = FileManager.iCloud();
  const path = fm.joinPath(fm.documentsDirectory(), ADD_STATE_FILE);
  const directory = fm.joinPath(fm.documentsDirectory(), ".cache");
  if (!fm.fileExists(directory)) fm.createDirectory(directory);
  fm.writeString(path, JSON.stringify(state));
}

let navigationStateCache = null;

function getNavigationStateData() {
  if (navigationStateCache) return navigationStateCache;

  const fm = FileManager.iCloud();
  const path = fm.joinPath(fm.documentsDirectory(), NAVIGATION_STATE_FILE);
  if (!fm.fileExists(path)) {
    navigationStateCache = {};
    return navigationStateCache;
  }
  try {
    const state = JSON.parse(fm.readString(path));
    navigationStateCache =
      state && typeof state === "object" && !Array.isArray(state) ? state : {};
  } catch (error) {
    console.warn(
      "[NAVIGATION] Could not read navigation state:",
      error.message,
    );
    navigationStateCache = {};
  }
  return navigationStateCache;
}

function getNavigationState(key) {
  return getNavigationStateData()[key] ?? null;
}

function saveNavigationStates(updates) {
  const fm = FileManager.iCloud();
  const path = fm.joinPath(fm.documentsDirectory(), NAVIGATION_STATE_FILE);
  const directory = fm.joinPath(fm.documentsDirectory(), ".cache");
  if (!fm.fileExists(directory)) fm.createDirectory(directory);
  const state = { ...getNavigationStateData(), ...updates };
  fm.writeString(path, JSON.stringify(state));
  navigationStateCache = state;
}

function saveNavigationState(key, value) {
  saveNavigationStates({ [key]: value });
}

// Load presets (run once at startup)
let PRESET_CATEGORIES = loadPresets();
let modeAuthorFilter = null;
let modeSourceFilter = null;
let modeExcludeAuthorFilter = null;
let modeExcludeSourceFilter = null;
let modeExcludeTitleFilter = null;
let modeExcludePlaceFilter = null;
let modeExcludeLanguageFilter = null;

function getPreset(modeName) {
  // return PRESET_CATEGORIES[modeName] || DEFAULT_PRESETS[modeName] || null;
  return (
    PRESET_CATEGORIES?.[modeName] ||
    DEFAULT_PRESETS[modeName] ||
    (modeName === DEFAULT_MODE_CATEGORY ? BASELINE_MODE_PRESET : null)
  );
}

const BASELINE_MODE_PRESET = {
  authors: [],
  sourceTypes: [],
  excludeAuthors: [],
  excludeSourceTypes: ["Song"],
  excludeTitles: [],
  excludePlaces: [],
  excludeLanguages: ["Hindi"],
  description: "Everything except excluded content",
};

function applyPresetFilters(preset) {
  modeAuthorFilter =
    preset.authors?.length > 0 ? preset.authors.join(",") : null;
  modeSourceFilter =
    preset.sourceTypes?.length > 0 ? preset.sourceTypes.join(",") : null;
  modeExcludeAuthorFilter =
    preset.excludeAuthors?.length > 0 ? preset.excludeAuthors.join("|") : null;
  modeExcludeSourceFilter =
    preset.excludeSourceTypes?.length > 0
      ? preset.excludeSourceTypes.join("|")
      : null;
  modeExcludeTitleFilter =
    preset.excludeTitles?.length > 0 ? preset.excludeTitles.join("|") : null;
  modeExcludePlaceFilter =
    preset.excludePlaces?.length > 0 ? preset.excludePlaces.join("|") : null;
  modeExcludeLanguageFilter =
    preset.excludeLanguages?.length > 0
      ? preset.excludeLanguages.join("|")
      : null;
}

// ========== NOTION API CLASS ==========
class NotionQuoteAPI {
  constructor(token, databaseId) {
    this.token = token;
    this.databaseId = databaseId;
    this.dataSourceId = null;
    this.baseUrl = "https://api.notion.com/v1";
    this.apiVersion = "2025-09-03";
  }

  // Build request headers
  // Build request headers
  getHeaders() {
    return {
      Authorization: `Bearer ${this.token}`,
      "Notion-Version": this.apiVersion,
      "Content-Type": "application/json",
    };
  }

  // Extract text from various Notion property types
  getPropertyValue(prop) {
    if (!prop) return "";

    if (prop.type === "quote" && Array.isArray(prop.title)) {
      return prop.title.map((t) => t.plain_text).join("");
    }
    if (prop.type === "rich_text" && Array.isArray(prop.rich_text)) {
      return prop.rich_text.map((t) => t.plain_text).join("");
    }
    if (prop.type === "select" && prop.select && prop.select.name) {
      return prop.select.name;
    }
    if (prop.type === "multi_select" && Array.isArray(prop.multi_select)) {
      return prop.multi_select.map((s) => s.name).join(", ");
    }
    if (prop.type === "date" && prop.date && prop.date.start) {
      return prop.date.start;
    }
    if (prop.type === "checkbox") {
      return prop.checkbox ? "true" : "false";
    }
    if (prop.type === "number") {
      return String(prop.number ?? "");
    }
    if (prop.type === "formula") {
      if (prop.formula?.type === "number") {
        return String(prop.formula.number ?? "");
      }
      if (prop.formula?.type === "string") {
        return prop.formula.string || "";
      }
    }
    if (prop.type === "url") {
      return prop.url || "";
    }
    if (prop.type === "email") {
      return prop.email || "";
    }
    if (prop.type === "phone_number") {
      return prop.phone_number || "";
    }

    return "";
  }

  // Extract all properties from a page for inspection
  getAllProperties(page) {
    const properties = {};
    for (const key in page.properties) {
      properties[key] = {
        type: page.properties[key].type,
        value: this.getPropertyValue(page.properties[key]),
      };
    }
    return properties;
  }

  // Find title property (quote field)
  getQuoteFromPage(page) {
    for (const key in page.properties) {
      const prop = page.properties[key];
      if (
        prop &&
        prop.type === "quote" &&
        Array.isArray(prop.title) &&
        prop.title.length > 0
      ) {
        return prop.title.map((t) => t.plain_text).join("");
      }
    }
    return "";
  }

  // Extract quote text from "Quote" title property
  getQuoteText(page) {
    if (!page.properties?.Quote?.title) return "";
    return page.properties.Quote.title
      .map((t) => t.plain_text)
      .join("")
      .replace(/\s+/g, " ")
      .trim();
  }

  getQuoteIdentity(page) {
    const configuredId = this.getPropertyValue(page.properties?.ID).trim();
    return configuredId || page.id || "";
  }

  getQuoteCharacterCount(page) {
    const value = page.properties?.char_count?.formula?.number;
    return Number.isFinite(value) ? value : this.getQuoteText(page).length;
  }

  // Extract author with fallback to Reference
  getAuthor(page) {
    const author = page.properties?.Author?.select?.name;

    // If author is selected (not empty), use it
    if (author && author.trim() !== "") {
      return author;
    }

    // Fallback to Reference property
    if (
      page.properties?.Reference?.rich_text &&
      page.properties.Reference.rich_text.length > 0
    ) {
      return page.properties.Reference.rich_text
        .map((t) => t.plain_text)
        .join("")
        .trim();
    }

    // Return blank if no author or reference
    return "";
  }

  // Extract Reference (source attribution)
  getReference(page) {
    if (!page.properties?.Reference?.rich_text) return "";
    return page.properties.Reference.rich_text
      .map((t) => t.plain_text)
      .join("")
      .trim();
  }

  getSourceTypes(page) {
    const property = page.properties?.["Source type"];
    if (property?.type === "select") {
      return property.select?.name ? [property.select.name] : [];
    }
    if (property?.type === "multi_select") {
      return (property.multi_select || [])
        .map((option) => option.name)
        .filter(Boolean);
    }
    return [];
  }

  // Extract Source Type (Quote, Series, Movie, Book, etc.)
  getSourceType(page) {
    return this.getSourceTypes(page).join(", ");
  }

  getPropertyText(page, propertyName) {
    const property = page.properties?.[propertyName];
    if (!property) return "";

    if (property.type === "select") return property.select?.name || "";
    if (property.type === "multi_select") {
      return (property.multi_select || [])
        .map((option) => option.name)
        .join(", ");
    }
    if (property.type === "rich_text") {
      return (property.rich_text || [])
        .map((text) => text.plain_text)
        .join("")
        .trim();
    }
    if (property.type === "title") {
      return (property.title || [])
        .map((text) => text.plain_text)
        .join("")
        .trim();
    }
    if (property.type === "checkbox")
      return property.checkbox ? "true" : "false";
    return "";
  }

  getPlace(page) {
    return this.getPropertyText(page, "Place");
  }

  getPlaceValues(page) {
    const property = page.properties?.Place;
    if (property?.type === "select") {
      return property.select?.name ? [property.select.name] : [];
    }
    if (property?.type === "multi_select") {
      return (property.multi_select || [])
        .map((option) => option.name)
        .filter(Boolean);
    }
    const value = this.getPlace(page);
    return value ? [value] : [];
  }

  getLanguage(page) {
    return this.getPropertyText(page, "Language");
  }

  getLanguageValues(page) {
    const property = page.properties?.Language;
    if (property?.type === "select") {
      return property.select?.name ? [property.select.name] : [];
    }
    if (property?.type === "multi_select") {
      return (property.multi_select || [])
        .map((option) => option.name)
        .filter(Boolean);
    }
    const value = this.getLanguage(page);
    return value ? [value] : [];
  }

  getBooleanProperty(page, propertyName) {
    return page.properties?.[propertyName]?.checkbox === true;
  }

  getPageProperty(page, propertyName) {
    return page?.properties?.[propertyName] || null;
  }

  async getControlPage() {
    const req = new Request(`${this.baseUrl}/pages/${this.controlPageId}`);
    req.method = "GET";
    req.headers = this.getHeaders();

    try {
      const response = await req.loadJSON();
      if (response?.object === "error" || response?.code) {
        throw new Error(
          `${response.code || "notion_error"}: ${response.message || "request failed"}`,
        );
      }
      return response;
    } catch (err) {
      console.error(
        `[SYNC] Control page error: ${err?.message || String(err) || "unknown error"}`,
      );
      return null;
    }
  }

  getControlQuoteId(controlPage) {
    const relation = this.getPageProperty(
      controlPage,
      "Shared Quote",
    )?.relation;
    if (Array.isArray(relation) && relation.length > 0) {
      return relation[0].id;
    }

    const richText = this.getPageProperty(
      controlPage,
      "Shared Quote ID",
    )?.rich_text;
    return (
      richText
        ?.map((text) => text.plain_text)
        .join("")
        .trim() || ""
    );
  }

  async setControlQuote(selectedPage, selectedIndex, knownControlPage = null) {
    const controlPage = knownControlPage || (await this.getControlPage());
    if (!controlPage) {
      throw new Error(
        "Control page could not be read. Check Notion integration access.",
      );
    }
    const currentRevision = this.getPageProperty(controlPage, "Revision")
      ?.number;
    const properties = {
      "Shared Quote": { relation: [{ id: selectedPage.id }] },
      "Shared Quote ID": {
        rich_text: [{ type: "text", text: { content: selectedPage.id } }],
      },
      "Shared Quote Index": { number: selectedIndex },
      "Last Changed By": { select: { name: "Scriptable" } },
      "Last Changed At": { date: { start: new Date().toISOString() } },
      Revision: { number: (currentRevision || 0) + 1 },
      "Sync Status": { select: { name: "Connected" } },
      "Sync Error": { rich_text: [] },
    };

    const req = new Request(`${this.baseUrl}/pages/${this.controlPageId}`);
    req.method = "PATCH";
    req.headers = this.getHeaders();
    req.body = JSON.stringify({ properties });
    const response = await req.loadJSON();
    if (response?.object === "error" || response?.code) {
      throw new Error(
        `${response.code || "notion_error"}: ${response.message || "request failed"}`,
      );
    }
    return response;
  }

  async updateCheckbox(pageId, propertyName, value) {
    const req = new Request(`${this.baseUrl}/pages/${pageId}`);
    req.method = "PATCH";
    req.headers = this.getHeaders();
    req.body = JSON.stringify({
      properties: {
        [propertyName]: { checkbox: value },
      },
    });
    const response = await req.loadJSON();
    if (response?.object === "error" || response?.code) {
      throw new Error(
        `${response.code || "notion_error"}: ${response.message || "checkbox update failed"}`,
      );
    }
    return response;
  }

  async createQuotePage(quoteText, templateName = ADD_TEMPLATE_NAME) {
    const text = String(quoteText || "").trim();
    if (!text)
      throw new Error("The add command requires non-empty quote text.");

    let template;
    if (this.dataSourceId) {
      const templatesRequest = new Request(
        `${this.baseUrl}/data_sources/${this.dataSourceId}/templates`,
      );
      templatesRequest.method = "GET";
      templatesRequest.headers = this.getHeaders();
      const templatesResponse = await templatesRequest.loadJSON();
      if (templatesResponse?.object === "error" || templatesResponse?.code) {
        throw new Error(
          `${templatesResponse.code || "notion_error"}: ${
            templatesResponse.message || "could not list data-source templates"
          }`,
        );
      }

      const normalizedName = templateName
        .trim()
        .toLowerCase()
        .replace(/[’']/g, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
      const candidateNames = ADD_TEMPLATE_ALIASES[normalizedName] || [
        templateName,
      ];
      const matchingTemplate = (templatesResponse.templates || []).find(
        (item) => {
          const itemName = item.name
            ?.trim()
            .toLowerCase()
            .replace(/[’']/g, "")
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
          return candidateNames.some((candidate) => {
            const normalizedCandidate = candidate
              .toLowerCase()
              .replace(/[’']/g, "")
              .replace(/[^a-z0-9]+/g, " ")
              .trim();
            return itemName === normalizedCandidate;
          });
        },
      );
      if (!matchingTemplate?.id) {
        throw new Error(
          `The "${templateName}" template was not found in the configured Notion data source.`,
        );
      }
      template = {
        type: "template_id",
        template_id: matchingTemplate.id,
      };
    }

    const req = new Request(`${this.baseUrl}/pages`);
    req.method = "POST";
    req.headers = this.getHeaders();
    req.body = JSON.stringify({
      parent: this.dataSourceId
        ? { data_source_id: this.dataSourceId }
        : { database_id: this.databaseId },
      properties: {
        Quote: {
          title: [{ type: "text", text: { content: text } }],
        },
      },
      ...(template ? { template } : {}),
    });

    const response = await req.loadJSON();
    if (response?.object === "error" || response?.code) {
      throw new Error(
        `${response.code || "notion_error"}: ${response.message || "page creation failed"}`,
      );
    }
    return response;
  }

  async setSharedQuote(pages, selectedPageId) {
    const sharedPages = pages.filter((page) =>
      this.getBooleanProperty(page, "Shared"),
    );
    const pagesToClear = sharedPages.filter(
      (page) => page.id !== selectedPageId,
    );

    for (const page of pagesToClear) {
      await this.updateCheckbox(page.id, "Shared", false);
    }

    const selectedPage = pages.find((page) => page.id === selectedPageId);
    if (selectedPage && !this.getBooleanProperty(selectedPage, "Shared")) {
      await this.updateCheckbox(selectedPage.id, "Shared", true);
    }
  }

  getRichText(block) {
    return (block?.rich_text || []).map((text) => text.plain_text).join("");
  }

  normalizeQuoteVariantText(text) {
    const normalized = String(text ?? "").replace(/\s+/g, " ").trim();
    const quotePairs = [
      ["“", "”"],
      ["‘", "’"],
      ['"', '"'],
      ["'", "'"],
    ];
    const pair = quotePairs.find(
      ([opening, closing]) =>
        normalized.startsWith(opening) &&
        normalized.endsWith(closing) &&
        normalized.length >= 2,
    );
    return pair ? normalized.slice(1, -1).trim() : normalized;
  }

  getBlockText(block) {
    if (!block?.type) return "";
    const blockData = block[block.type];
    if (!blockData) return "";

    if (Array.isArray(blockData.rich_text)) {
      return this.getRichText(blockData);
    }

    if (block.type === "child_page") return blockData.title || "";
    if (block.type === "child_database") return blockData.title || "";
    return "";
  }

  async fetchPageContent(pageId) {
    const content = [];
    let cursor = null;
    let hasMore = true;

    while (hasMore) {
      const query = cursor ? `?start_cursor=${encodeURIComponent(cursor)}` : "";
      const req = new Request(
        `${this.baseUrl}/blocks/${pageId}/children${query}`,
      );
      req.method = "GET";
      req.headers = this.getHeaders();

      try {
        const response = await req.loadJSON();
        for (const block of response.results || []) {
          const text = this.getBlockText(block).trim();
          if (text) content.push(text);
        }
        cursor = response.next_cursor;
        hasMore = !!cursor;
      } catch (err) {
        console.error("[API] Page content error:", err.message);
        break;
      }
    }

    return content.join("\n");
  }

  async fetchPageQuoteVariants(pageId) {
    const variants = [];
    let cursor = null;
    let hasMore = true;
    let foundDivider = false;

    while (hasMore && !foundDivider) {
      const query = cursor
        ? `?start_cursor=${encodeURIComponent(cursor)}`
        : "";
      const req = new Request(
        `${this.baseUrl}/blocks/${pageId}/children${query}`,
      );
      req.method = "GET";
      req.headers = this.getHeaders();

      const response = await req.loadJSON();
      if (response?.object === "error" || response?.code) {
        throw new Error(
          `${response.code || "notion_error"}: ${response.message || "request failed"}`,
        );
      }
      if (!Array.isArray(response.results)) {
        throw new Error("Notion block response did not include a results array.");
      }

      for (const block of response.results) {
        if (block?.type === "divider") {
          foundDivider = true;
          break;
        }

        const blockData = block?.[block.type];
        if (!Array.isArray(blockData?.rich_text)) continue;

        const text = this.normalizeQuoteVariantText(
          this.getRichText(blockData),
        );
        if (text) variants.push(text);
      }

      cursor = response.next_cursor;
      hasMore = !!cursor;
    }

    return { variants, foundDivider };
  }

  // Fetch quotes with optional filters
  async fetchQuotes(filters = {}) {
    const quotes = [];
    let cursor = null;
    let hasMore = true;
    let fetchError = null;

    console.log("[API] Fetching quotes...");

    while (hasMore) {
      const url = this.dataSourceId
        ? `${this.baseUrl}/data_sources/${this.dataSourceId}/query`
        : `${this.baseUrl}/search`;

      const body = this.dataSourceId
        ? {}
        : {
            filter: { value: "page", property: "object" },
            sort: { direction: "descending", timestamp: "last_edited_time" },
          };

      if (cursor) {
        body.start_cursor = cursor;
      }

      const req = new Request(url);
      req.method = "POST";
      req.headers = this.getHeaders();
      req.body = JSON.stringify(body);

      try {
        const response = await req.loadJSON();

        if (response?.object === "error" || response?.code) {
          throw new Error(
            `${response.code || "notion_error"}: ${response.message || "request failed"}`,
          );
        }

        if (!Array.isArray(response.results)) {
          throw new Error("Notion query response did not include a results array.");
        }

        // Filter for quotes in this database
        const dbQuotes = response.results.filter(
          (p) =>
            p.parent?.database_id === this.databaseId &&
            p.properties &&
            p.properties.Quote,
        );

        const knownIds = new Set(
          quotes.map((quote) => this.getQuoteIdentity(quote)).filter(Boolean),
        );
        quotes.push(
          ...dbQuotes.filter((quote) => {
            const identity = this.getQuoteIdentity(quote);
            if (!identity || knownIds.has(identity)) return false;
            knownIds.add(identity);
            return true;
          }),
        );
        console.log(
          `[API] Batch: Found ${dbQuotes.length} quotes (total: ${quotes.length})`,
        );

        cursor = response.next_cursor;
        hasMore = !!cursor;
      } catch (err) {
        console.error("[API] Error:", err.message);
        fetchError = err;
        break;
      }
    }

    if (!fetchError) {
      this.saveQuoteCache(quotes);
      console.log(`[API] Cached ${quotes.length} quotes for offline use.`);
      return quotes;
    }

    const cachedQuotes = this.loadQuoteCacheEntry()?.quotes || [];
    if (cachedQuotes.length > 0) {
      console.warn(
        `[OFFLINE] Query failed before completion; using ${cachedQuotes.length} cached quotes.`,
      );
      this.usedOfflineCache = true; // the widget adds "offline" to its caption
      return cachedQuotes;
    }

    throw new Error(
      `[API] Could not fetch the complete quote list and no cache is available: ${fetchError.message}`,
    );
  }

  getQuoteCachePath(fm) {
    return fm.joinPath(fm.documentsDirectory(), QUOTE_CACHE_FILE);
  }

  saveQuoteCache(quotes, savedAt = new Date().toISOString()) {
    const cache = JSON.stringify({
      savedAt,
      quotes,
    });
    for (const fm of [FileManager.local(), FileManager.iCloud()]) {
      try {
        const path = this.getQuoteCachePath(fm);
        const directory = fm.joinPath(fm.documentsDirectory(), ".cache");
        if (!fm.fileExists(directory)) fm.createDirectory(directory, true);
        fm.writeString(path, cache);
      } catch (error) {
        console.warn("[CACHE] Could not save quote cache:", error.message);
      }
    }
  }

  loadQuoteCacheEntry() {
    const managers = [FileManager.local(), FileManager.iCloud()];
    let bestCache = null;
    let bestSavedAt = -Infinity;
    for (const fm of managers) {
      const path = this.getQuoteCachePath(fm);
      try {
        if (!fm.fileExists(path)) continue;
        const cached = JSON.parse(fm.readString(path));
        const quotes = Array.isArray(cached)
          ? cached
          : Array.isArray(cached?.quotes)
            ? cached.quotes
            : null;
        if (!quotes) continue;
        const savedAt = Date.parse(cached?.savedAt);
        if (
          bestCache === null ||
          (Number.isFinite(savedAt) && savedAt > bestSavedAt)
        ) {
          bestCache = {
            quotes,
            savedAt:
              typeof cached?.savedAt === "string" ? cached.savedAt : null,
          };
          bestSavedAt = Number.isFinite(savedAt) ? savedAt : -Infinity;
        }
      } catch (error) {
        console.warn("[CACHE] Could not read quote cache:", error.message);
      }
    }
    return bestCache;
  }

  loadQuoteCache() {
    return this.loadQuoteCacheEntry()?.quotes || [];
  }

  loadLocalQuoteCache() {
    const fm = FileManager.local();
    const path = this.getQuoteCachePath(fm);
    try {
      if (!fm.fileExists(path)) return null;
      const cached = JSON.parse(fm.readString(path));
      if (Array.isArray(cached)) return { quotes: cached, savedAt: null };
      if (!Array.isArray(cached?.quotes)) return null;
      return {
        quotes: cached.quotes,
        savedAt: typeof cached.savedAt === "string" ? cached.savedAt : null,
      };
    } catch (error) {
      console.warn("[CACHE] Could not read local quote cache:", error.message);
      return null;
    }
  }

  getQuoteVariantCachePath(fm) {
    return fm.joinPath(fm.documentsDirectory(), QUOTE_VARIANT_CACHE_FILE);
  }

  loadQuoteVariantCache() {
    const entries = {};
    for (const fm of [FileManager.local(), FileManager.iCloud()]) {
      const path = this.getQuoteVariantCachePath(fm);
      try {
        if (!fm.fileExists(path)) continue;
        const cache = JSON.parse(fm.readString(path));
        if (
          cache?.version !== 1 ||
          !cache.entries ||
          typeof cache.entries !== "object" ||
          Array.isArray(cache.entries)
        ) {
          continue;
        }

        for (const [pageId, entry] of Object.entries(cache.entries)) {
          if (!Array.isArray(entry?.variants)) continue;
          const current = entries[pageId];
          const cachedAt = Date.parse(entry.cachedAt);
          const currentCachedAt = Date.parse(current?.cachedAt);
          if (
            !current ||
            (Number.isFinite(cachedAt) &&
              (!Number.isFinite(currentCachedAt) || cachedAt > currentCachedAt))
          ) {
            entries[pageId] = entry;
          }
        }
      } catch (error) {
        console.warn(
          "[VARIANTS] Could not read variant cache:",
          error.message,
        );
      }
    }
    return { version: 1, entries };
  }

  saveQuoteVariantCache(entries) {
    const cache = JSON.stringify({ version: 1, entries });
    let saved = 0;
    for (const fm of [FileManager.local(), FileManager.iCloud()]) {
      try {
        const path = this.getQuoteVariantCachePath(fm);
        const directory = fm.joinPath(fm.documentsDirectory(), ".cache");
        if (!fm.fileExists(directory)) fm.createDirectory(directory, true);
        fm.writeString(path, cache);
        saved += 1;
      } catch (error) {
        console.warn(
          "[VARIANTS] Could not save variant cache:",
          error.message,
        );
      }
    }
    if (!saved) {
      throw new Error(
        "[VARIANTS] Could not save the variant cache locally or to iCloud.",
      );
    }
  }

  async warmQuoteVariantCache(quotes) {
    const cache = this.loadQuoteVariantCache();
    const staleQuotes = quotes.filter((quote) => {
      const entry = cache.entries[quote.id];
      return (
        !entry ||
        entry.lastEditedTime !== String(quote.last_edited_time || "")
      );
    });
    let fetched = 0;

    try {
      for (const quote of staleQuotes) {
        const { variants } = await this.fetchPageQuoteVariants(quote.id);
        cache.entries[quote.id] = {
          lastEditedTime: String(quote.last_edited_time || ""),
          cachedAt: new Date().toISOString(),
          variants,
        };
        fetched += 1;

        if (fetched % 20 === 0 || fetched === staleQuotes.length) {
          this.saveQuoteVariantCache(cache.entries);
          console.log(
            `[VARIANTS] Warmed ${fetched}/${staleQuotes.length} stale pages ` +
              `(${quotes.length - staleQuotes.length + fetched}/${quotes.length} current).`,
          );
        }
      }
    } catch (error) {
      if (fetched % 20 !== 0) {
        try {
          this.saveQuoteVariantCache(cache.entries);
        } catch (saveError) {
          throw new Error(
            `[VARIANTS] Fetch failed: ${error.message}; saving progress also failed: ${saveError.message}`,
          );
        }
      }
      throw error;
    }

    const remaining = staleQuotes.length - fetched;
    console.log(
      `[VARIANTS] Cache warm complete: ${fetched} fetched; ` +
        `${quotes.length - remaining}/${quotes.length} current; ${remaining} remaining.`,
    );
    return {
      fetched,
      total: quotes.length,
      remaining,
    };
  }

  // Fetch all quotes without filters
  async fetchAllQuotes() {
    return await this.fetchQuotes({});
  }

  // Get raw database info for debugging
  async getDatabaseInfo() {
    const url = `${this.baseUrl}/databases/${this.databaseId}`;

    const req = new Request(url);
    req.method = "GET";
    req.headers = this.getHeaders();

    try {
      const response = await req.loadJSON();
      console.log("[API] Database info retrieved");
      return response;
    } catch (err) {
      console.error("[API] Failed to get database info:", err.message);
      return null;
    }
  }

  // Debug: Log all properties from first record
  async debugFirstRecord() {
    console.log("\n========== DATABASE DEBUG ==========");
    const quotes = await this.fetchAllQuotes();

    if (quotes.length > 0) {
      console.log("✅ Database connected successfully");
      console.log("Total quotes available:", quotes.length);
      console.log("\nFirst quote sample:");
      console.log("  Quote:", quotes[0].quote.substring(0, 60) + "...");
      console.log("  Author:", quotes[0].author);
      console.log("  Category:", quotes[0].category);
      console.log("  Language:", quotes[0].language);
      console.log("  Source Type:", quotes[0].sourceType);
      console.log("  Show:", quotes[0].show);
      console.log("  Personal:", quotes[0].personal);
      console.log("\n  All Properties:", Object.keys(quotes[0].allProperties));
    } else {
      console.log("⚠️ Database is empty or unreachable");
    }
  }

  // Fetch all unique authors from database
  async fetchAllAuthors() {
    const quotes = await this.fetchAllQuotes();
    const authors = new Set();

    for (const quote of quotes) {
      const author = this.getAuthor(quote);
      if (author && author.trim() !== "") {
        authors.add(author.toLowerCase());
      }
    }

    return Array.from(authors).sort();
  }

  // Fetch all unique source types from database
  async fetchAllSourceTypes() {
    const quotes = await this.fetchAllQuotes();
    const sourceTypes = new Set();

    for (const quote of quotes) {
      const sourceType = this.getSourceType(quote);
      if (sourceType && sourceType.trim() !== "") {
        sourceType.split(", ").forEach((st) => {
          if (st.trim() !== "") {
            sourceTypes.add(st.toLowerCase());
          }
        });
      }
    }

    return Array.from(sourceTypes).sort();
  }

  // Export database metadata for preset configuration
  async exportDatabaseMetadata() {
    const authors = await this.fetchAllAuthors();
    const sourceTypes = await this.fetchAllSourceTypes();

    return {
      authors,
      sourceTypes,
      timestamp: new Date().toISOString(),
    };
  }
}

// ========== WIDGET PARAMETERS ==========
// Parse widget parameters: "mode:category" or "author:name.source:type.search:string,size,refresh"
// Examples:
// - mode:stoic
// - mode:poetic
// - author:seneca (still uses the default "all" exclusions)
// - source:book
// - search:remember
// - title:my love
// - author:seneca.source:book.search:remember.title:love
// - excludesource:song
// - excludeauthor:rumi|nietzsche.excludesource:movie|series
// - author:seneca,l,random
// - shared (display the quote whose Shared checkbox is enabled)
// - set:12 (enable Shared on quote index 12 for everyone)
// - theme:roseDust (optional palette; theme:auto for author/source colors; default is the house style)
// Refresh: "hourly", "daily", "random", or an interval such as "15min" / "2hr"

const TEST_FAMILY = "large"; // "accessoryRectangular" "small", "medium", "large", or "extraLarge"
const TEST_MODE = "warm-variants"; // App-only: warms the full variant cache; widgets ignore this.
const TEST_VARIANT_ID = "404";
const TEST_WIDGET_ACTION_ID = "quote-next"; // In-app runs simulate tapping Next
const TEST_WIDGET_ACTION_IS_ON = true;
const TEST_NAVIGATION_CONTROLS = false; // Temporarily show Home Screen controls for theme testing
const TEST_THEME_PREVIEW = false; // Next/Previous cycles named palettes while testing
const inAppTestMode = config.runsInWidget ? null : TEST_MODE;

const param = String(args.widgetParameter || "")
  .trim()
  .replace(/^["']|["']$/g, "");
const themeVariantMatch = param.match(
  /(?:^|[,\.\s])theme\s*[:=]\s*([a-z0-9_-]+)(?=$|[,\.\s])/i,
);
const themeVariantParameter = themeVariantMatch?.[1] || null;
const navigationControlsMatch = param.match(
  /(?:^|[,\.\s])nav(?:\s*[:=]\s*(true|false|1|0))?(?=$|[,\.\s])/i,
);
const navigationControlsFromParameter =
  Boolean(navigationControlsMatch) &&
  !["false", "0"].includes(
    String(navigationControlsMatch?.[1] || "").toLowerCase(),
  );
const navigationControlsRequested =
  navigationControlsFromParameter || TEST_NAVIGATION_CONTROLS;
// Manual Scriptable-app preview only.
// Real Home Screen and Lock Screen widgets continue using iOS-provided values.
const family = config.widgetFamily;
const isIPad = Device.isPad();
const isIPhone = Device.isPhone();
const screen = Device.screenSize();
const screenScale = Device.screenScale();
const previewFamilySetting = TEST_FAMILY;
const presentationOverrideMatch = param.match(
  /(?:^|[,.])presentation(?:=|:)([^,.]+)(?:[,.]|$)/i,
);
const requestedPresentation =
  presentationOverrideMatch?.[1]?.trim().toLowerCase() || null;
// The suffix is an arbitrary widget-specific identifier; it is not parsed.
const lsswParameterMatch = param.match(/^lssw/i);
const isLsswParameter = Boolean(lsswParameterMatch);
const parameterWithoutLsswPrefix = isLsswParameter ? "" : param;
const previewFamilyMatch = !config.runsInWidget
  ? param.match(
      /(?:^|,)preview:(small|medium|large|extraLarge|inline|circular|rectangular)(?:,|$)/i,
    )
  : null;

const effectiveWidgetFamily =
  family ||
  (previewFamilyMatch?.[1]?.toLowerCase() === "inline"
    ? "accessoryInline"
    : previewFamilyMatch?.[1]?.toLowerCase() === "circular"
      ? "accessoryCircular"
      : previewFamilyMatch?.[1]?.toLowerCase() === "rectangular"
        ? "accessoryRectangular"
        : previewFamilyMatch?.[1] ||
          (!config.runsInWidget ? previewFamilySetting : null));

console.log("[CONTEXT]", {
  deviceType: isIPad ? "iPad" : isIPhone ? "iPhone" : "other",
  screenPoints: `${screen.width}x${screen.height}`,
  screenScale,
  widgetFamily: family,
  runsInWidget: config.runsInWidget,
  runsInAccessoryWidget: config.runsInAccessoryWidget,
  previewFamily: family === null ? effectiveWidgetFamily : null,
  locationOverride: null,
});

const defaultSize = (() => {
  if (family === "small") return "s";
  if (family === "medium") return "m";
  if (family === "large") return "l";
  if (family === "extraLarge") return "xl";
  // for in-app run
  if (effectiveWidgetFamily === "small") return "s";
  if (effectiveWidgetFamily === "medium") return "m";
  if (effectiveWidgetFamily === "large") return "l";
  if (effectiveWidgetFamily === "extraLarge") return "xl";
  return "s";
})();

const validSizes = ["s", "m", "l", "xl"];

function parseNonNegativeInteger(value) {
  if (!/^\d+$/.test(String(value).trim())) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function parseNavigationStep(value) {
  const parsed = parseNonNegativeInteger(value);
  if (parsed === null) {
    console.warn("[PARAM] Ignoring unsafe navigation step:", value);
    return 1;
  }
  return Math.max(1, parsed);
}

// -----
const addMatch = param.match(/^add(?:\s+([^,]+?))?\s*,\s*([\s\S]+)$/i);
const addTemplateName = addMatch?.[1]?.trim() || ADD_TEMPLATE_NAME;
const addQuoteText = addMatch ? addMatch[2].trim() : "";
const paramParts = parameterWithoutLsswPrefix.split(",");
const boundaryMode = inAppTestMode?.match(/^boundary:(min|max)$/)?.[1] || null;
const isLockScreenWidget = [
  "accessoryCircular",
  "accessoryRectangular",
  "accessoryInline",
  // ].includes(config.widgetFamily);   // normal
].includes(effectiveWidgetFamily); // for in app runs
const isIpadLockScreenQuotePresentation =
  effectiveWidgetFamily === "small" &&
  !isLockScreenWidget &&
  isIPad &&
  (requestedPresentation === "lssw" ||
    requestedPresentation === "ipadlockscreenquote");
console.log("[PRESENTATION]", {
  parameter: param,
  lssw: isLsswParameter,
  requested: requestedPresentation,
  resolved: isIpadLockScreenQuotePresentation
    ? "ipadLockScreenQuote"
    : "default",
});

let authorFilter = null;
let sourceFilter = null;
let searchFilter = null;
let titleFilter = null;
let excludeAuthorFilter = null;
let excludeSourceFilter = null;
let excludeTitleFilter = null;
let excludePlaceFilter = null;
let excludeLanguageFilter = null;
let placeFilter = null;
let languageFilter = null;
let showOnly = null;
let pinOnly = null;
let personalOnly = null;
let includePageContent = false;
let sharedMode = false;
let setSharedIndex = null;
let forcedIndex = null;
let sizeParam = defaultSize;
let refreshMode = "hourly";
let refreshMinutes = 60;
let modeCategory = null;
let debugAction = null; // "sync", "template", "list"
let navigationCommand = null;
let navigationStep = 1;
let sizeWasExplicitlySet = false;

// Parse first part (dot-separated filters)
const filterPart = paramParts[0] || "";
const allParameterSegments = paramParts.flatMap((part) => part.split("."));
const filterSegments = allParameterSegments;

// Apply the default preset unless the widget explicitly selects another mode.
const requestedMode = allParameterSegments
  .map((segment) => segment.trim().toLowerCase())
  .find((segment) => segment.startsWith("mode:"))
  ?.replace("mode:", "")
  .trim();
const suppliedMode = requestedMode || null;
const initialMode = suppliedMode || DEFAULT_MODE_CATEGORY;
const requestedPreset = getPreset(initialMode);
const initialPreset = requestedPreset || getPreset(DEFAULT_MODE_CATEGORY);
modeCategory = requestedPreset ? initialMode : DEFAULT_MODE_CATEGORY;
if (initialPreset) {
  applyPresetFilters(initialPreset);
  console.log(
    `[WIDGET] Applied ${suppliedMode ? "requested" : "default"} mode: ${modeCategory} - ${initialPreset.description}`,
  );
} else {
  console.error(
    `[WIDGET] Baseline mode is unavailable: ${DEFAULT_MODE_CATEGORY}`,
  );
}

for (const segment of filterSegments) {
  const trimmed = segment.trim().toLowerCase();

  if (trimmed.startsWith("mode:")) {
    const requestedCategory = trimmed.replace("mode:", "").trim();
    const selectedPreset = getPreset(requestedCategory);
    if (selectedPreset) {
      modeCategory = requestedCategory;
      applyPresetFilters(selectedPreset);
      console.log(
        `[WIDGET] Applied mode: ${modeCategory} - ${selectedPreset.description}`,
      );
    } else {
      modeCategory = DEFAULT_MODE_CATEGORY;
      applyPresetFilters(getPreset(DEFAULT_MODE_CATEGORY));
      console.warn(
        `[WIDGET] Unknown mode "${requestedCategory}"; using ${DEFAULT_MODE_CATEGORY}`,
      );
    }
  } else if (trimmed.startsWith("author:")) {
    authorFilter = trimmed.replace("author:", "").trim();
  } else if (trimmed.startsWith("source:")) {
    sourceFilter = trimmed.replace("source:", "").trim();
  } else if (trimmed.startsWith("search:")) {
    searchFilter = trimmed.replace("search:", "").trim();
  } else if (trimmed.startsWith("title:")) {
    titleFilter = trimmed.replace("title:", "").trim();
  } else if (trimmed.startsWith("excludeauthor:")) {
    const value = trimmed.replace("excludeauthor:", "").trim();
    excludeAuthorFilter = excludeAuthorFilter
      ? `${excludeAuthorFilter}|${value}`
      : value;
  } else if (trimmed.startsWith("excludesource:")) {
    const value = trimmed.replace("excludesource:", "").trim();
    excludeSourceFilter = excludeSourceFilter
      ? `${excludeSourceFilter}|${value}`
      : value;
  } else if (trimmed.startsWith("excludetitle:")) {
    const value = trimmed.replace("excludetitle:", "").trim();
    excludeTitleFilter = excludeTitleFilter
      ? `${excludeTitleFilter}|${value}`
      : value;
  } else if (trimmed.startsWith("excludeplace:")) {
    const value = trimmed.replace("excludeplace:", "").trim();
    excludePlaceFilter = excludePlaceFilter
      ? `${excludePlaceFilter}|${value}`
      : value;
  } else if (trimmed.startsWith("excludelanguage:")) {
    const value = trimmed.replace("excludelanguage:", "").trim();
    excludeLanguageFilter = excludeLanguageFilter
      ? `${excludeLanguageFilter}|${value}`
      : value;
  } else if (trimmed.startsWith("place:")) {
    placeFilter = trimmed.replace("place:", "").trim();
  } else if (trimmed.startsWith("language:")) {
    languageFilter = trimmed.replace("language:", "").trim();
  } else if (trimmed === "show" || trimmed === "show:true") {
    showOnly = true;
  } else if (trimmed === "hide" || trimmed === "show:false") {
    showOnly = false;
  } else if (trimmed === "pin" || trimmed === "pin:true") {
    pinOnly = true;
  } else if (trimmed === "pin:false") {
    pinOnly = false;
  } else if (trimmed === "personal" || trimmed === "personal:true") {
    personalOnly = true;
  } else if (trimmed === "personal:false") {
    personalOnly = false;
  } else if (trimmed === "shared") {
    sharedMode = true;
  } else if (trimmed.startsWith("set:")) {
    const sharedIndex = parseNonNegativeInteger(
      trimmed.replace("set:", ""),
    );
    if (sharedIndex !== null) {
      setSharedIndex = sharedIndex;
      sharedMode = true;
    } else {
      console.warn("[PARAM] Ignoring invalid shared quote index:", trimmed);
    }
  } else if (
    trimmed === "page" ||
    trimmed === "content" ||
    trimmed === "page:true"
  ) {
    includePageContent = true;
  } else if (trimmed.startsWith("index:")) {
    const parsedIndex = parseNonNegativeInteger(trimmed.replace("index:", ""));
    if (parsedIndex !== null) {
      forcedIndex = parsedIndex;
    } else {
      console.warn("[PARAM] Ignoring invalid filtered quote index:", trimmed);
    }
  } else if (/^\d+$/.test(trimmed)) {
    const parsedIndex = parseNonNegativeInteger(trimmed);
    if (parsedIndex !== null) {
      forcedIndex = parsedIndex;
    } else {
      console.warn("[PARAM] Ignoring unsafe filtered quote index:", trimmed);
    }
  } else if (/^next(?:\s+(\d+))?$/.test(trimmed)) {
    navigationCommand = "next";
    const match = trimmed.match(/^next(?:\s+(\d+))?$/);
    if (match?.[1]) navigationStep = parseNavigationStep(match[1]);
  } else if (/^(?:previous|prev)(?:\s+(\d+))?$/.test(trimmed)) {
    navigationCommand = "previous";
    const match = trimmed.match(/^(?:previous|prev)(?:\s+(\d+))?$/);
    if (match?.[1]) navigationStep = parseNavigationStep(match[1]);
  } else if (
    trimmed === "random" ||
    trimmed === "randomquote" ||
    trimmed === "new"
  ) {
    navigationCommand = "random";
  } else if (trimmed === "sync") {
    debugAction = "sync";
  } else if (trimmed === "template") {
    debugAction = "template";
  } else if (trimmed === "list") {
    debugAction = "list";
  }
}

// Parse remaining parts (size, mode, index)
for (let i = 1; i < paramParts.length; i++) {
  const part = paramParts[i].trim().toLowerCase();

  if (validSizes.includes(part)) {
    sizeParam = part;
    sizeWasExplicitlySet = true;
  } else if (/^next(?:\s+\d+)?$/.test(part)) {
    navigationCommand = "next";
    const match = part.match(/^next(?:\s+(\d+))?$/);
    if (match?.[1]) navigationStep = parseNavigationStep(match[1]);
  } else if (/^(?:previous|prev)(?:\s+\d+)?$/.test(part)) {
    navigationCommand = "previous";
    const match = part.match(/^(?:previous|prev)(?:\s+(\d+))?$/);
    if (match?.[1]) navigationStep = parseNavigationStep(match[1]);
  } else if (part === "randomquote" || part === "new") {
    navigationCommand = "random";
  } else if (part === "random" || part === "hourly" || part === "daily") {
    refreshMode = part;
    if (part === "random") navigationCommand = "random";
  } else if (/^\d+(m|min|mins|minute|minutes)$/.test(part)) {
    const intervalMinutes = parseInt(part, 10);
    if (intervalMinutes > 0 && Number.isSafeInteger(intervalMinutes)) {
      refreshMinutes = intervalMinutes;
      refreshMode = "interval";
    } else {
      console.warn(
        "[PARAM] Ignoring non-positive or unsafe refresh interval:",
        part,
      );
    }
  } else if (/^\d+(h|hr|hrs|hour|hours)$/.test(part)) {
    const intervalHours = parseInt(part, 10);
    const intervalMinutes = intervalHours * 60;
    if (
      intervalHours > 0 &&
      Number.isSafeInteger(intervalHours) &&
      Number.isSafeInteger(intervalMinutes)
    ) {
      refreshMinutes = intervalMinutes;
      refreshMode = "interval";
    } else {
      console.warn(
        "[PARAM] Ignoring non-positive or unsafe refresh interval:",
        part,
      );
    }
  } else if (/^\d+$/.test(part)) {
    const numericValue = parseNonNegativeInteger(part);
    if (numericValue !== null) {
      if (navigationCommand) {
        navigationStep = Math.max(1, numericValue);
      } else {
        forcedIndex = numericValue;
      }
    }
  }
}

const effectiveExcludeAuthorFilter = [
  modeExcludeAuthorFilter,
  excludeAuthorFilter,
]
  .filter(Boolean)
  .join("|");
const effectiveExcludeSourceFilter = [
  modeExcludeSourceFilter,
  excludeSourceFilter,
]
  .filter(Boolean)
  .join("|");
const effectiveExcludeTitleFilter = [
  modeExcludeTitleFilter,
  excludeTitleFilter,
]
  .filter(Boolean)
  .join("|");
const effectiveExcludePlaceFilter = [
  modeExcludePlaceFilter,
  excludePlaceFilter,
]
  .filter(Boolean)
  .join("|");
const effectiveExcludeLanguageFilter = [
  modeExcludeLanguageFilter,
  excludeLanguageFilter,
]
  .filter(Boolean)
  .join("|");

if (inAppTestMode === "fit") {
  debugAction = "fit";
}

const widgetActionId =
  args.widgetAction?.id ||
  (!config.runsInWidget ? TEST_WIDGET_ACTION_ID : null);
const widgetActionIsOn =
  args.widgetAction?.isOn ?? (!config.runsInWidget && TEST_WIDGET_ACTION_IS_ON);
const widgetActionCommands = {
  "quote-next": "next",
  "quote-prev": "previous",
  "quote-random": "random",
};
if (widgetActionCommands[widgetActionId]) {
  navigationCommand = widgetActionCommands[widgetActionId];
  navigationStep = 1;
} else if (widgetActionId === "pin-toggle") {
  navigationCommand = null;
  navigationStep = 1;
}

const detectedWidgetSize = defaultSize;
let widgetSize;
if (isLockScreenWidget) {
  // Lock Screen limits come from the accessory family, not home-screen sizes.
  widgetSize = "s";
} else if (sizeWasExplicitlySet) {
  widgetSize = sizeParam;
} else {
  widgetSize = detectedWidgetSize;
}

const ACTIVE_FONT = "palatino";
const THEME_MODE = "dark"; // "dark" or "light"
const TEXT_EFFECT = "none"; // "auto", "emboss", "glass", "engrave", or "none"
const FONT_PRESETS = Object.freeze({
  georgia: Object.freeze({
    regular: "Georgia",
    bold: "Georgia-Bold",
    italic: "Georgia-Italic",
  }),
  palatino: Object.freeze({
    regular: "Palatino-Roman",
    bold: "Palatino-Bold",
    italic: "Palatino-Italic",
  }),
  baskerville: Object.freeze({
    regular: "Baskerville",
    bold: "Baskerville-Bold",
    italic: "Baskerville-Italic",
  }),
  iowan: Object.freeze({
    regular: "IowanOldStyle-Roman",
    bold: "IowanOldStyle-Bold",
    italic: "IowanOldStyle-Italic",
  }),
  charter: Object.freeze({
    regular: "Charter-Roman",
    bold: "Charter-Bold",
    italic: "Charter-Italic",
  }),
  cochin: Object.freeze({
    regular: "Cochin",
    bold: "Cochin-Bold",
    italic: "Cochin-Italic",
  }),
  didot: Object.freeze({
    regular: "Didot",
    bold: "Didot-Bold",
    italic: "Didot-Italic",
  }),
  bodoni: Object.freeze({
    regular: "BodoniSvtyTwoITCTT-Book",
    bold: "BodoniSvtyTwoITCTT-Bold",
    italic: "BodoniSvtyTwoITCTT-BookIta",
  }),
  hoeflerText: Object.freeze({
    regular: "HoeflerText-Regular",
    bold: "HoeflerText-Black",
    italic: "HoeflerText-Italic",
  }),
  timesNewRoman: Object.freeze({
    regular: "TimesNewRomanPSMT",
    bold: "TimesNewRomanPS-BoldMT",
    italic: "TimesNewRomanPS-ItalicMT",
  }),
  savoyeLet: Object.freeze({
    regular: "SavoyeLetPlain",
    bold: "SavoyeLetPlain",
    italic: "SavoyeLetPlain",
  }),
  snellRoundhand: Object.freeze({
    regular: "SnellRoundhand",
    bold: "SnellRoundhand-Bold",
    italic: "SnellRoundhand",
  }),
  zapfino: Object.freeze({
    regular: "Zapfino",
    bold: "Zapfino",
    italic: "Zapfino",
  }),
});
const activeFontPreset = FONT_PRESETS[ACTIVE_FONT];
if (!activeFontPreset) {
  throw new Error(`[FONT] Unknown font preset: ${ACTIVE_FONT}`);
}
if (!["dark", "light"].includes(THEME_MODE)) {
  throw new Error(`[THEME] Unknown theme mode: ${THEME_MODE}`);
}
if (!["auto", "emboss", "glass", "engrave", "none"].includes(TEXT_EFFECT)) {
  throw new Error(`[THEME] Unknown text effect: ${TEXT_EFFECT}`);
}

const IPHONE_14_PRO_MAX_REFERENCE_TYPOGRAPHY = Object.freeze({
  s: Object.freeze({ quote: 11, author: 9 }),
  m: Object.freeze({ quote: 13, author: 11 }),
  l: Object.freeze({ quote: 15, author: 13 }),
  xl: Object.freeze({ quote: 17, author: 15 }),
});
const IPAD_TYPOGRAPHY_SCALE = 1.15;
const IPAD_LOCK_SCREEN_QUOTE_FONT_SIZE = 11;
const IPAD_LOCK_SCREEN_QUOTE_PADDING = 0;
const CONFIG = Object.freeze({
  characterLimits: Object.freeze({
    home: Object.freeze({
      s: Object.freeze({ min: 101, max: 150 }),
      m: Object.freeze({ min: 151, max: 280 }),
      l: Object.freeze({ min: 281, max: 650 }),
      xl: Object.freeze({ min: 300, max: 800 }),
    }),
    ipadLockScreen: Object.freeze({ min: 101, max: 270 }),
    accessory: Object.freeze({
      inlineMax: 25,
      circularAttributionMax: 32,
      rectangular: Object.freeze({ min: 26, max: 100 }),
      circularQuote: Object.freeze({ min: 26, max: 100 }),
    }),
  }),
});
let activeQuoteVariantEntries = null;
const LOCK_SCREEN_TEXT_SHADOW_COLOR = new Color("#000000", 0.65);
const LOCK_SCREEN_TEXT_SHADOW_RADIUS = 1;
const LSSW_SHARED_QUOTE_KEY = "NotionQuotes.lssw.sharedQuoteId";

function getLocalLsswQuoteId() {
  try {
    return Keychain.contains(LSSW_SHARED_QUOTE_KEY)
      ? Keychain.get(LSSW_SHARED_QUOTE_KEY)
      : "";
  } catch (error) {
    console.warn(`[SYNC] Could not read local lssw quote: ${error.message}`);
    return "";
  }
}

function saveLocalLsswQuoteId(quoteId) {
  try {
    Keychain.set(LSSW_SHARED_QUOTE_KEY, String(quoteId || ""));
  } catch (error) {
    console.warn(`[SYNC] Could not save local lssw quote: ${error.message}`);
  }
}

function getSizingProfile() {
  if (!isIPad) return "iphone-14-pro-max-reference";
  return "ipad-small-family";
}

function getTypographyProfile(sizeKey) {
  const reference =
    IPHONE_14_PRO_MAX_REFERENCE_TYPOGRAPHY[sizeKey] ||
    IPHONE_14_PRO_MAX_REFERENCE_TYPOGRAPHY.m;
  if (!isIPad) return reference;
  return {
    quote: Math.round(reference.quote * IPAD_TYPOGRAPHY_SCALE),
    author: Math.round(reference.author * IPAD_TYPOGRAPHY_SCALE),
  };
}

function makeQuoteFont(style, size) {
  const fontName = activeFontPreset[style];
  try {
    return new Font(fontName, size);
  } catch (error) {
    console.warn(
      `[FONT] Could not load ${fontName}; falling back to the system font: ${error.message}`,
    );
    if (style === "bold") return Font.boldSystemFont(size);
    if (style === "italic") return Font.italicSystemFont(size);
    return Font.systemFont(size);
  }
}

// let temptext = "If you forget everything else about me, please remember this. I walked down that street and I never looked back and I love you. I love you. I love you so much that I shall hate you for ever for today.";

function renderIpadLockScreenQuote(widget, quoteData) {
  widget.backgroundColor = new Color("#000000", 0);
  widget.setPadding(0, 0, 0, 0);
  const quoteStack = widget.addStack();
  // quoteStack.setPadding(
  //   IPAD_LOCK_SCREEN_QUOTE_PADDING,
  //   IPAD_LOCK_SCREEN_QUOTE_PADDING,
  //   IPAD_LOCK_SCREEN_QUOTE_PADDING,
  //   IPAD_LOCK_SCREEN_QUOTE_PADDING,
  // );
  const quoteText = quoteStack.addText(`“${quoteData.quote || ""}”`);
  // const quoteText = quoteStack.addText(`“${temptext}”`);
  quoteText.font = makeQuoteFont("bold", IPAD_LOCK_SCREEN_QUOTE_FONT_SIZE);
  quoteText.shadowColor = LOCK_SCREEN_TEXT_SHADOW_COLOR;
  quoteText.shadowRadius = LOCK_SCREEN_TEXT_SHADOW_RADIUS;
  // quoteText.lineLimit = 0;
}

console.log("[SIZING]", {
  profile: getSizingProfile(),
  widgetFamily: effectiveWidgetFamily,
  widgetSize,
  typography: getTypographyProfile(widgetSize),
});

// ========== NOTION CONFIGURATION ==========
const fm = FileManager.iCloud();
const NOTION_API_TOKEN = master.getSecret("notionToken");
const NOTION_DATABASE_ID = master.PRIVATE.notion.quotesDatabaseId;
const NOTION_QUOTES_DATA_SOURCE_ID = master.PRIVATE.notion.quotesDataSourceId;
const NOTION_CONTROL_PAGE_ID = master.PRIVATE.notion.controlPageId;

// Initialize API
const notionAPI = new NotionQuoteAPI(NOTION_API_TOKEN, NOTION_DATABASE_ID);
notionAPI.dataSourceId = NOTION_QUOTES_DATA_SOURCE_ID;
notionAPI.controlPageId = NOTION_CONTROL_PAGE_ID;

const REFRESH_INTERVAL = refreshMode;
const REFRESH_MINUTES = refreshMinutes;
const NAVIGATION_KEY = JSON.stringify([
  config.widgetFamily || effectiveWidgetFamily || "unknown",
  widgetSize,
  normalizeFilterValue(authorFilter),
  normalizeFilterValue(sourceFilter),
  normalizeFilterValue(searchFilter),
  normalizeFilterValue(titleFilter),
  normalizeFilterValue(modeCategory),
  forcedIndex,
  normalizeFilterValue(effectiveExcludeAuthorFilter),
  normalizeFilterValue(effectiveExcludeSourceFilter),
  normalizeFilterValue(effectiveExcludeTitleFilter),
  normalizeFilterValue(effectiveExcludePlaceFilter),
  normalizeFilterValue(effectiveExcludeLanguageFilter),
  normalizeFilterValue(placeFilter),
  normalizeFilterValue(languageFilter),
  showOnly,
  pinOnly,
  personalOnly,
  sharedMode,
]);
const PUBLISHED_QUOTE_KEY = "NotionQuotes.sharedQuoteId";

if (
  !widgetActionId &&
  refreshMode === "random" &&
  Number(getNavigationState(`${NAVIGATION_KEY}:until`)) > Date.now()
) {
  navigationCommand = null;
}

// ========== THEME SYSTEM ==========
// "house" = the repo's house style (default); "auto" = author/source colors;
// or the name of a palette below. A theme:<name> parameter overrides this.
const ACTIVE_THEME_VARIANT = "house";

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
};

function hsBackground() {
  const g = new LinearGradient();
  g.colors = [
    Color.dynamic(new Color("#FFFFFF"), new Color("#1C1C1E")),
    Color.dynamic(new Color("#F2F2F7"), new Color("#0A0A0A")),
  ];
  g.locations = [0, 1];
  return g;
}

function hsText(stack, value, font, color, lines) {
  const t = stack.addText(String(value));
  t.font = font;
  t.textColor = color || HS.text;
  if (lines) t.lineLimit = lines;
  return t;
}

// Eyebrow label on the left, quote mark on the right, in the accent color.
function hsHeader(stack, label, color) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  hsText(row, String(label).toUpperCase(), HS.eyebrow, color, 1);
  row.addSpacer();
  const sym = SFSymbol.named("quote.opening");
  if (sym) {
    sym.applyFont(Font.semiboldSystemFont(13));
    const img = row.addImage(sym.image);
    img.imageSize = new Size(15, 15);
    img.tintColor = color;
  }
  return row;
}

// The house card in theme form, so every renderer can treat it like a palette.
function getHouseTheme() {
  return {
    house: true,
    backgroundGradient: hsBackground(),
    fontColor: HS.text,
    referenceColor: HS.secondary,
    accentColor: HS.accent,
    glowColor: HS.accent,
    mode: "house",
  };
}
const COLOR_THEME_VARIANTS = Object.freeze({
  sage: { from: "#e6ede3", to: "#c9d8c5", verse: "#1f3a2a", ref: "#3f6350" },
  lavender: {
    from: "#eae6f4",
    to: "#cfc8e6",
    verse: "#2b2250",
    ref: "#54498a",
  },
  peach: { from: "#f8e8dc", to: "#efcdb5", verse: "#4a2a18", ref: "#7a4425" },
  sky: { from: "#e3eef7", to: "#c3d9ec", verse: "#17324d", ref: "#2f5a82" },
  rose: { from: "#f6e4e6", to: "#e8c3c8", verse: "#4a1f27", ref: "#7a3743" },
  saffron: {
    from: "#f6edcf",
    to: "#ebd9a0",
    verse: "#4a3a0c",
    ref: "#6e5410",
  },
  duskIndigo: {
    from: "#1e2233",
    to: "#3a3358",
    verse: "#f1ebdd",
    ref: "#b9a9d6",
  },
  moss: { from: "#1f2a24", to: "#34402f", verse: "#f2ebd3", ref: "#c9b26b" },
  ember: { from: "#2b211c", to: "#4a3226", verse: "#f6ebdd", ref: "#d9a066" },
  deepTeal: {
    from: "#14282b",
    to: "#264a4e",
    verse: "#eaf1ee",
    ref: "#8fc1b5",
  },
  roseClay: {
    from: "#33262b",
    to: "#453239",
    verse: "#c4aeb2",
    ref: "#bea5aa",
  },
  peacock: {
    from: "#17252b",
    to: "#294248",
    verse: "#e7eee9",
    ref: "#a8c0b9",
  },
  sageMist: {
    from: "#ddf1e7",
    to: "#b7dccc",
    verse: "#183a2d",
    ref: "#365f4c",
  },
  lavenderHaze: {
    from: "#e9eaf8",
    to: "#c9d0ec",
    verse: "#292e58",
    ref: "#48547f",
  },
  peachCream: {
    from: "#fbe5d6",
    to: "#f4cdb5",
    verse: "#4a2410",
    ref: "#4a2410",
  },
  skyPowder: {
    from: "#e7eff3",
    to: "#c8d7e0",
    verse: "#263a49",
    ref: "#40596b",
  },
  roseDust: {
    from: "#f5dfe4",
    to: "#e8c3cd",
    verse: "#4d1f2c",
    ref: "#4d1f2c",
  },
  midnightIndigo: {
    from: "#1b1b3a",
    to: "#2d2a55",
    verse: "#e8e6f5",
    ref: "#a9a4d6",
  },
  deepForest: {
    from: "#12261f",
    to: "#1f3d33",
    verse: "#e4efe8",
    ref: "#8dbba3",
  },
  warmSaffronDusk: {
    from: "#2b1d16",
    to: "#4a2e22",
    verse: "#f6e9dc",
    ref: "#d9a56b",
  },
  oceanSlate: {
    from: "#14232e",
    to: "#24404f",
    verse: "#e3eef3",
    ref: "#86b6c9",
  },
  plumEmber: {
    from: "#2a1830",
    to: "#4a2a4f",
    verse: "#f3e6f4",
    ref: "#c79bcb",
  },
  ribbonBlue: {
    stops: ["#002e37", "#005971", "#005775", "#0c4469", "#023974"],
    locations: [0, 0.2, 0.46, 0.73, 1],
    direction: "top",
    verse: "#eaf4fb",
    ref: "#a6d6f1",
  },
  tealGlow: {
    stops: ["#07131f", "#0c2940", "#10485a", "#0c3150", "#071724"],
    locations: [0, 0.28, 0.5, 0.76, 1],
    direction: "top",
    verse: "#e8f5f7",
    ref: "#9acbd3",
  },
  emberHorizon: {
    stops: ["#140e0c", "#2a130c", "#4e1f0c", "#35150e", "#150e0d"],
    locations: [0, 0.24, 0.52, 0.78, 1],
    direction: "top",
    verse: "#fff2e7",
    ref: "#e3b6a4",
  },
  indigoWaves: {
    stops: ["#0f0c29", "#24243e", "#302b63", "#24243e", "#0f0c29"],
    locations: [0, 0.24, 0.5, 0.76, 1],
    direction: "top",
    verse: "#f2f1ff",
    ref: "#b9b8e4",
  },
});
const normalizeThemeVariantKey = (name) =>
  String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const THEME_VARIANT_INDEX = new Map(
  Object.entries(COLOR_THEME_VARIANTS).map(([name, theme]) => [
    normalizeThemeVariantKey(name),
    theme,
  ]),
);
const COLOR_THEME_VARIANT_NAMES = Object.keys(COLOR_THEME_VARIANTS);
if (THEME_VARIANT_INDEX.size !== Object.keys(COLOR_THEME_VARIANTS).length) {
  throw new Error("[THEME] Duplicate normalized color theme variant key.");
}
if (
  !["auto", "house"].includes(ACTIVE_THEME_VARIANT) &&
  !THEME_VARIANT_INDEX.has(normalizeThemeVariantKey(ACTIVE_THEME_VARIANT))
) {
  throw new Error(
    `[THEME] Unknown active color theme: ${ACTIVE_THEME_VARIANT}`,
  );
}
const themePreviewActive = TEST_THEME_PREVIEW && !themeVariantParameter;
const themePreviewStateKey = `${NAVIGATION_KEY}:theme-preview-index`;
let themePreviewVariantName = null;
if (themePreviewActive) {
  const savedThemeIndex = Number(getNavigationState(themePreviewStateKey));
  let themeIndex =
    Number.isInteger(savedThemeIndex) &&
    savedThemeIndex >= 0 &&
    savedThemeIndex < COLOR_THEME_VARIANT_NAMES.length
      ? savedThemeIndex
      : 0;

  if (navigationCommand === "next") {
    themeIndex = (themeIndex + 1) % COLOR_THEME_VARIANT_NAMES.length;
  } else if (navigationCommand === "previous") {
    themeIndex =
      (themeIndex - 1 + COLOR_THEME_VARIANT_NAMES.length) %
      COLOR_THEME_VARIANT_NAMES.length;
  } else if (navigationCommand === "random") {
    themeIndex = Math.floor(Math.random() * COLOR_THEME_VARIANT_NAMES.length);
  }

  themePreviewVariantName = COLOR_THEME_VARIANT_NAMES[themeIndex];
  if (navigationCommand) {
    saveNavigationState(themePreviewStateKey, themeIndex);
  }
}

// Author-specific themes (mapped to individual authors)
const AUTHOR_THEMES = {
  unknown: { bg: "#1a1a1a", fg: "#a0a0a0" },
  tbd: { bg: "#1a1a2d", fg: "#c0c0c0" },
  "fyodor dostoevsky": { bg: "#2d1a2d", fg: "#d8a8d8" },
  "franz kafka": { bg: "#1a1a2e", fg: "#c9ada7" },
  "friedrich nietzsche": { bg: "#1a1a1a", fg: "#e8a8a8" },
  epictetus: { bg: "#2d1a1a", fg: "#ff9999" },
  "niccolò machiavelli": { bg: "#2d1a0a", fg: "#ff8c42" },
  "marcus aurelius": { bg: "#2d2d1a", fg: "#f4d48a" },
  plato: { bg: "#1a2d2d", fg: "#a8d8d8" },
  seneca: { bg: "#1a2d1a", fg: "#a0d8a0" },
  socrates: { bg: "#2d1a1a", fg: "#ffb3b3" },
  aristotle: { bg: "#1a1a1a", fg: "#e8d8a8" },
  "carl jung": { bg: "#1a1a2d", fg: "#b3d8ff" },
  "jane austen": { bg: "#2d1a2d", fg: "#ffc4e8" },
  "george macdonald": { bg: "#2d1f1a", fg: "#ffb380" },
  "leland val van de wall": { bg: "#1a2d2d", fg: "#80ffff" },
  "emperor fushimi": { bg: "#1a0f2d", fg: "#d4a5ff" },
  atticus: { bg: "#1a1a1a", fg: "#d4c5a9" },
  "jordan peterson": { bg: "#1a1a2d", fg: "#b3d8ff" },
  "robert browning": { bg: "#2d1a1a", fg: "#ffb3b3" },
  "shams tabrizi": { bg: "#2d1a2d", fg: "#ff9dff" },
  "j. michael straczynski": { bg: "#0a1a2d", fg: "#4db8ff" },
  "vladimir nabokov": { bg: "#1a1a1a", fg: "#e0b0d8" },
  "sylvia plath": { bg: "#2d1a1a", fg: "#ff8080" },
  "george orwell": { bg: "#1a1a1a", fg: "#d4d4d4" },
  "john steinbeck": { bg: "#2d1a1a", fg: "#ffc0a0" },
  "albert camus": { bg: "#1a1a1a", fg: "#e0e0e0" },
  nizariat: { bg: "#1a2d1a", fg: "#99ff99" },
  "kait rokowski": { bg: "#2d1a2d", fg: "#ff99cc" },
  rumi: { bg: "#10281c", fg: "#86e0a9" },
  kṛṣṇa: { bg: "#12183a", fg: "#8fa8ff" },
  "miyamoto musashi": { bg: "#14191d", fg: "#b4c4d0" },
  misattributed: { bg: "#1a1e1c", fg: "#b5c0ba" },
  tao: { bg: "#0f2f2a", fg: "#a0d8c0" },
  voltaire: { bg: "#2d2d1a", fg: "#ffff99" },
};

// Default themes for each source type (fallback if author not found)
const SOURCE_THEMES = {
  quote: { bg: "#1a1a1a", fg: "#ffffff" },
  book: { bg: "#1a2d1a", fg: "#a0e0a0" },
  movie: { bg: "#1a1a2d", fg: "#a0c8ff" },
  series: { bg: "#2d1a1a", fg: "#ffa0a0" },
  poem: { bg: "#2d1a2d", fg: "#e0a0ff" },
  song: { bg: "#2d2d1a", fg: "#ffe0a0" },
  insta: { bg: "#1a1a1a", fg: "#ff69b4" },
  "my thought": { bg: "#0f2f3a", fg: "#a0d8d8" },
  lines: { bg: "#1a1a1a", fg: "#c0c0c0" },
  saying: { bg: "#1a2d1a", fg: "#b8e6b8" },
  poetry: { bg: "#2d1a2d", fg: "#e8b0ff" },
  theory: { bg: "#1a1a1a", fg: "#d4a5a5" },
  phases: { bg: "#1c1b2e", fg: "#c3bfee" },
  prose: { bg: "#2a2118", fg: "#e6cfa8" },
  passage: { bg: "#1a2030", fg: "#a9bde0" },
  gītā: { bg: "#2d1d0b", fg: "#ffb454" },
};

// Default fallback theme
const DEFAULT_THEME = { bg: "#1a1a1a", fg: "#ffffff" };

// Responsive font sizing for all widget types
const FONT_SIZES = IPHONE_14_PRO_MAX_REFERENCE_TYPOGRAPHY;

// ========== UTILITY FUNCTIONS ==========
function getColor(hex) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return null;
  try {
    return new Color(hex);
  } catch (_) {
    return null;
  }
}

function hexToHsl(hex) {
  const value = parseInt(hex.slice(1), 16);
  const red = ((value >> 16) & 255) / 255;
  const green = ((value >> 8) & 255) / 255;
  const blue = (value & 255) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;

  if (delta) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    hue =
      max === red
        ? ((green - blue) / delta) % 6
        : max === green
          ? (blue - red) / delta + 2
          : (red - green) / delta + 4;
    hue = (hue * 60 + 360) % 360;
  }

  return [hue, saturation, lightness];
}

function hslToHex(hue, saturation, lightness) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const section = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const offset = lightness - chroma / 2;
  const [red, green, blue] =
    hue < 60
      ? [chroma, section, 0]
      : hue < 120
        ? [section, chroma, 0]
        : hue < 180
          ? [0, chroma, section]
          : hue < 240
            ? [0, section, chroma]
            : hue < 300
              ? [section, 0, chroma]
              : [chroma, 0, section];
  const toHex = (channel) =>
    Math.round((channel + offset) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function toTonal(theme) {
  const [hue, saturation] = hexToHsl(theme.fg);
  const backgroundSaturation = Math.min(saturation * 0.6, 0.45);
  const textSaturation = Math.min(saturation * 0.7, 0.55);
  return {
    stops: [
      hslToHex(hue, backgroundSaturation, 0.95),
      hslToHex(hue, backgroundSaturation, 0.86),
    ],
    locations: [0, 1],
    verse: hslToHex(hue, textSaturation, 0.14),
    ref: hslToHex(hue, textSaturation, 0.19),
    glow: hslToHex(hue, textSaturation, 0.6),
  };
}

function toGlassDark(theme) {
  const [backgroundHue, backgroundSaturation, backgroundLightness] = hexToHsl(
    theme.bg,
  );
  const [foregroundHue, foregroundSaturation] = hexToHsl(theme.fg);
  const textSaturation = Math.min(foregroundSaturation * 0.55, 0.5);
  const referenceSaturation = Math.min(foregroundSaturation * 0.6, 0.55);

  return {
    stops: [
      hslToHex(
        backgroundHue,
        backgroundSaturation,
        Math.min(backgroundLightness + 0.07, 0.26),
      ),
      theme.bg,
      hslToHex(
        backgroundHue,
        backgroundSaturation,
        Math.max(backgroundLightness - 0.04, 0.05),
      ),
    ],
    locations: [0, 0.5, 1],
    verse: hslToHex(foregroundHue, textSaturation, 0.86),
    ref: hslToHex(foregroundHue, referenceSaturation, 0.84),
    glow: hslToHex(foregroundHue, referenceSaturation, 0.65),
  };
}

function getRelativeLuminance(hex) {
  const [red, green, blue] = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const value = parseInt(channel, 16) / 255;
      return value <= 0.04045
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

function getColorContrastRatio(first, second) {
  const firstLuminance = getRelativeLuminance(first);
  const secondLuminance = getRelativeLuminance(second);
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  );
}

function adjustThemeTextColor(hex, backgroundStops) {
  const [hue, saturation, lightness] = hexToHsl(hex);
  const backgroundLuminance =
    backgroundStops.reduce(
      (total, background) => total + getRelativeLuminance(background),
      0,
    ) / backgroundStops.length;
  const direction = backgroundLuminance >= 0.5 ? -1 : 1;

  for (let step = 0; step <= 1000; step++) {
    const adjustedLightness = Math.max(
      0,
      Math.min(1, lightness + (direction * step) / 1000),
    );
    const candidate = hslToHex(hue, saturation, adjustedLightness);
    if (
      backgroundStops.every(
        (background) => getColorContrastRatio(candidate, background) >= 7.1,
      )
    ) {
      return candidate;
    }
  }

  throw new Error(`[THEME] Could not reach readable contrast for ${hex}.`);
}

function styleThemeText(element, theme) {
  const effect = theme.house
    ? "none"
    : TEXT_EFFECT === "auto"
      ? theme.mode === "dark"
        ? "emboss"
        : "engrave"
      : TEXT_EFFECT;

  if (effect === "engrave") {
    element.shadowColor = new Color("#ffffff", 0.85);
    element.shadowRadius = 0.5;
    element.shadowOffset = new Point(0, 1);
  } else if (effect === "emboss") {
    element.shadowColor = new Color("#000000", 0.55);
    element.shadowRadius = 1.5;
    element.shadowOffset = new Point(0, 1.5);
  } else if (effect === "glass") {
    element.shadowColor = new Color(theme.glowColor.hex, 0.4);
    element.shadowRadius = 8;
    element.shadowOffset = new Point(0, 0);
  } else {
    element.shadowColor = new Color("#000000", 0);
    element.shadowRadius = 0;
    element.shadowOffset = new Point(0, 0);
  }
}

// Get theme based on author, with fallback to source type, then default
function getNamedColorTheme(theme) {
  const backgroundStops = theme.stops || [theme.from, theme.to];
  const backgroundGradient = new LinearGradient();
  backgroundGradient.colors = backgroundStops.map((color) => new Color(color));
  backgroundGradient.locations =
    theme.locations ||
    backgroundStops.map((_, index) => index / (backgroundStops.length - 1));
  if (theme.direction === "top") {
    backgroundGradient.startPoint = new Point(0.5, 1);
    backgroundGradient.endPoint = new Point(0.5, 0);
  } else {
    backgroundGradient.startPoint = new Point(0, 0);
    backgroundGradient.endPoint = new Point(1, 1);
  }
  const averageBackgroundLuminance =
    backgroundStops.reduce(
      (total, background) => total + getRelativeLuminance(background),
      0,
    ) / backgroundStops.length;
  const fontColor = new Color(
    adjustThemeTextColor(theme.verse, backgroundStops),
  );
  const referenceColor = new Color(
    adjustThemeTextColor(theme.ref, backgroundStops),
  );

  return {
    backgroundGradient,
    fontColor,
    referenceColor,
    glowColor: referenceColor,
    mode: averageBackgroundLuminance >= 0.5 ? "light" : "dark",
  };
}

function getThemeForQuote(authorName, sourceType) {
  const requestedVariant =
    themeVariantParameter || themePreviewVariantName || ACTIVE_THEME_VARIANT;
  const normalizedVariant = normalizeThemeVariantKey(requestedVariant);
  if (!normalizedVariant || normalizedVariant === "house") return getHouseTheme();
  if (normalizedVariant !== "auto") {
    const colorTheme = THEME_VARIANT_INDEX.get(normalizedVariant);
    if (colorTheme) return withAccent(getNamedColorTheme(colorTheme));
    console.warn(
      `[THEME] Unknown color theme "${requestedVariant}"; using the house style.`,
    );
    return getHouseTheme();
  }

  const normalize = (value) =>
    String(value || "")
      .toLowerCase()
      .trim();
  const authorTheme = AUTHOR_THEMES[normalize(authorName)];
  const sourceTheme = String(sourceType || "")
    .split(",")
    .map(normalize)
    .map((source) => SOURCE_THEMES[source])
    .find(Boolean);
  const base = authorTheme || sourceTheme || DEFAULT_THEME;
  const palette = THEME_MODE === "dark" ? toGlassDark(base) : toTonal(base);
  const backgroundGradient = new LinearGradient();
  backgroundGradient.colors = palette.stops.map((stop) => new Color(stop));
  backgroundGradient.locations = palette.locations;
  backgroundGradient.startPoint = new Point(0, 0);
  backgroundGradient.endPoint = new Point(1, 1);
  return withAccent({
    backgroundGradient,
    fontColor: new Color(palette.verse),
    referenceColor: new Color(palette.ref),
    glowColor: new Color(palette.glow),
    mode: THEME_MODE,
  });
}

// Palettes use their reference color for the eyebrow label and the buttons.
function withAccent(theme) {
  return { ...theme, accentColor: theme.referenceColor };
}

// Card background and padding shared by every Home Screen layout.
function applyCardTheme(widget, theme) {
  widget.backgroundGradient = theme.backgroundGradient;
  widget.setPadding(HS.pad, HS.pad, HS.pad, HS.pad);
}

// Eyebrow text: "Quote", plus the first source type when the page has one.
function getQuoteEyebrow(quoteData) {
  if (quoteData.isTemporary) return "New quote";
  const source = String(quoteData.sourceType || "")
    .split(",")
    .map((value) => value.trim())
    .find(Boolean);
  return source ? `Quote · ${source}` : "Quote";
}

function getRepeatableIndex(length, sizeKey) {
  if (length === 0) return 0;

  // If random mode, just pick random
  if (REFRESH_INTERVAL === "random") {
    return Math.floor(Math.random() * length);
  }

  const intervalMinutes =
    REFRESH_INTERVAL === "daily" ? 1440 : Math.max(1, REFRESH_MINUTES);
  const seed = Math.floor(Date.now() / (intervalMinutes * 60000));

  const sizeOffset = { s: 1, m: 2, l: 3, xl: 4 };
  return (seed + (sizeOffset[sizeKey] || 1)) % length;
}

function isQuoteTooLong(quote, author, sizeKey, charCount = null) {
  const quoteLength = Number.isFinite(charCount) ? charCount : quote.length;
  const len = quoteLength + 4 + author.length;
  const constraints = CONFIG.characterLimits.home;
  const constraint =
    sizeKey === "s" && isIpadLockScreenQuotePresentation
      ? CONFIG.characterLimits.ipadLockScreen
      : constraints[sizeKey] || constraints.m;
  return len < constraint.min || len > constraint.max;
}

// ========== QUOTE SELECTION LOGIC ==========
function normalizeFilterValue(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function splitFilterValues(value) {
  return String(value ?? "")
    .split(/[,|;]/)
    .map(normalizeFilterValue)
    .filter(Boolean);
}

function matchesPlaceFilter(page, filterValue) {
  const property = page.properties?.Place;
  const normalizedFilter = normalizeFilterValue(filterValue);
  if (!normalizedFilter) return false;

  if (property?.type === "select" || property?.type === "multi_select") {
    return notionAPI
      .getPlaceValues(page)
      .some((value) => normalizeFilterValue(value) === normalizedFilter);
  }

  return normalizeFilterValue(notionAPI.getPlace(page)).includes(
    normalizedFilter,
  );
}

async function getQuoteFromNotion({
  forcedIndex = null,
  author = null,
  source = null,
  search = null,
  title = null,
}) {
  console.log(`[WIDGET] Size: ${widgetSize}`);
  console.log(
    `[WIDGET] Filters - Author: ${author || "none"}, Source: ${source || "none"}, Search: ${search || "none"}`,
  );

  // Keep navigation actions local; regular refreshes update this snapshot from Notion.
  let cachedQuoteSavedAt = null;
  let allQuotes;
  if (widgetActionId) {
    const cached = notionAPI.loadLocalQuoteCache();
    if (cached?.quotes.length) {
      const age = Date.now() - Date.parse(cached.savedAt);
      if (Number.isFinite(age) && age >= 0 && age <= 24 * 60 * 60 * 1000) {
        allQuotes = cached.quotes;
        cachedQuoteSavedAt = cached.savedAt;
        console.log(
          `[CACHE] Widget action using fresh local snapshot (${allQuotes.length} quotes).`,
        );
      } else {
        console.warn(
          "[CACHE] Local action snapshot is stale; refreshing quote data before continuing.",
        );
      }
    }
  }
  if (!allQuotes) {
    allQuotes = await notionAPI.fetchQuotes({});
    cachedQuoteSavedAt = notionAPI.loadQuoteCacheEntry()?.savedAt || null;
  }
  const sourceQuotes = allQuotes;

  if (!config.runsInWidget && inAppTestMode === "warm-variants") {
    const progress = await notionAPI.warmQuoteVariantCache(sourceQuotes);
    if (progress.remaining > 0) {
      return {
        quote:
          `Variant cache warming: ${progress.total - progress.remaining}/` +
          `${progress.total} pages ready; ${progress.remaining} remain. Run again.`,
        author: "",
        sourceType: "",
        reference: "",
      };
    }
    console.log("[VARIANTS] Cache is complete; continuing with normal selection.");
  }

  const variantCache = notionAPI.loadQuoteVariantCache();
  const variantsCacheComplete =
    sourceQuotes.length > 0 &&
    sourceQuotes.every((quote) => {
      const entry = variantCache.entries[quote.id];
      return (
        entry &&
        entry.lastEditedTime === String(quote.last_edited_time || "")
      );
    });
  activeQuoteVariantEntries = variantsCacheComplete
    ? variantCache.entries
    : null;
  if (!variantsCacheComplete) {
    console.warn(
      "[VARIANTS] Cache is incomplete or stale; using the original Quote title until it is warmed.",
    );
  }

  if (!config.runsInWidget && inAppTestMode === "variants") {
    const testRow = sourceQuotes.find(
      (quote) =>
        String(quote.properties?.ID?.unique_id?.number) === TEST_VARIANT_ID,
    );
    if (!testRow) {
      throw new Error(
        `Could not find Notion quote ID ${TEST_VARIANT_ID} in the quote cache.`,
      );
    }

    const { variants: bodyVariants, foundDivider } =
      await notionAPI.fetchPageQuoteVariants(testRow.id);
    const variants = [
      {
        text: notionAPI.getQuoteText(testRow),
        characterCount: notionAPI.getQuoteCharacterCount(testRow),
      },
      ...bodyVariants.map((text) => ({
        text,
        characterCount: text.length,
      })),
    ].filter((variant) => variant.text);

    console.log(
      `[VARIANT TEST] ID ${TEST_VARIANT_ID}: ${variants.length} candidates; ` +
        `${bodyVariants.length} non-empty body blocks before the first divider; ` +
        `divider ${foundDivider ? "found" : "not found"}.`,
    );
    variants.forEach((variant, index) => {
      console.log(
        `[VARIANT TEST] ${index + 1} (${variant.text.length} chars): ${variant.text}`,
      );
    });

    const attribution = getPageDisplayAttribution(testRow);
    const accessoryLimits = CONFIG.characterLimits.accessory;
    const familyFits = [
      {
        name: "small",
        fits: (variant) =>
          !isQuoteTooLong(
            variant.text,
            attribution,
            "s",
            variant.characterCount,
          ),
      },
      {
        name: "medium",
        fits: (variant) =>
          !isQuoteTooLong(
            variant.text,
            attribution,
            "m",
            variant.characterCount,
          ),
      },
      {
        name: "large",
        fits: (variant) =>
          !isQuoteTooLong(
            variant.text,
            attribution,
            "l",
            variant.characterCount,
          ),
      },
      {
        name: "extraLarge",
        fits: (variant) =>
          !isQuoteTooLong(
            variant.text,
            attribution,
            "xl",
            variant.characterCount,
          ),
      },
      {
        name: "accessoryInline",
        fits: (variant) =>
          variant.characterCount <= accessoryLimits.inlineMax,
      },
      {
        name: "accessoryRectangular",
        fits: (variant) =>
          variant.text.length >= accessoryLimits.rectangular.min &&
          variant.text.length <= accessoryLimits.rectangular.max,
      },
    ];

    for (const family of familyFits) {
      const eligible = variants
        .map((variant, index) => ({ ...variant, index: index + 1 }))
        .filter(family.fits);
      let selected = null;
      for (const variant of eligible) {
        if (!selected || variant.text.length > selected.text.length) {
          selected = variant;
        }
      }
      console.log(
        `[VARIANT FIT] ${family.name}: eligible ` +
          `${eligible.map((variant) => `#${variant.index}`).join(", ") || "none"}; ` +
          `selected ${selected ? `#${selected.index} (${selected.text.length} chars)` : "none"}.`,
      );
    }

    console.log(
      "[VARIANT FIT] accessoryCircular: uses the shared page's attribution; no quote variant is displayed.",
    );

    return {
      quote: `Variant scan complete for ID ${TEST_VARIANT_ID}. See the Scriptable log.`,
      charCount: notionAPI.getQuoteCharacterCount(testRow),
      author: notionAPI.getAuthor(testRow),
      reference: notionAPI.getReference(testRow),
      sourceType: notionAPI.getSourceType(testRow),
      pinned: notionAPI.getBooleanProperty(testRow, "Pin"),
      pageContent: "",
      url: testRow.url || "",
    };
  }

  if (!allQuotes.length) {
    console.error("[WIDGET] Database is empty!");
    return {
      quote: "No quotes available in database.",
      author: "",
    };
  }

  const previousQuoteId = getNavigationState(NAVIGATION_KEY);
  const pinActionQuote =
    widgetActionId === "pin-toggle"
      ? sourceQuotes.find((quote) => quote.id === previousQuoteId) || null
      : null;

  // Apply explicit and mode author filters as an intersection.
  const authorFilters = [modeAuthorFilter, author].filter(Boolean);
  if (authorFilters.length) {
    const authors = authorFilters.map(splitFilterValues);
    allQuotes = allQuotes.filter((q) => {
      const quoteAuthor = normalizeFilterValue(notionAPI.getAuthor(q));
      return authors.every((allowedAuthors) =>
        allowedAuthors.some((allowedAuthor) => quoteAuthor === allowedAuthor),
      );
    });
    console.log("[WIDGET] After author filter:", allQuotes.length, "quotes");
  }

  // Apply explicit and mode source filters as an intersection.
  const sourceFilters = [modeSourceFilter, source].filter(Boolean);
  if (sourceFilters.length) {
    const sources = sourceFilters.map(splitFilterValues);
    allQuotes = allQuotes.filter((q) => {
      const sourceTypes = notionAPI
        .getSourceTypes(q)
        .map(normalizeFilterValue);
      return sources.every((allowedSources) =>
        allowedSources.some((allowedSource) =>
          sourceTypes.includes(allowedSource),
        ),
      );
    });
    console.log("[WIDGET] After source filter:", allQuotes.length, "quotes");
  }

  // Apply search string filter if specified
  if (search) {
    const searchValue = normalizeFilterValue(search);
    allQuotes = allQuotes.filter((q) => {
      const quoteText = normalizeFilterValue(notionAPI.getQuoteText(q));
      return quoteText.includes(searchValue);
    });
    console.log("[WIDGET] After search filter:", allQuotes.length, "quotes");
  }

  if (title) {
    const titleQuery = normalizeFilterValue(title);
    allQuotes = allQuotes.filter((q) =>
      normalizeFilterValue(notionAPI.getQuoteText(q)).includes(titleQuery),
    );
    console.log("[WIDGET] After title filter:", allQuotes.length, "quotes");
  }

  const exclusionValues = (value) =>
    value
      .split(/[|;]/)
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

  if (effectiveExcludeAuthorFilter) {
    const excludedAuthors = exclusionValues(effectiveExcludeAuthorFilter).map(
      normalizeFilterValue,
    );
    allQuotes = allQuotes.filter((q) => {
      const authorName = normalizeFilterValue(notionAPI.getAuthor(q));
      return !excludedAuthors.some((value) => authorName === value);
    });
    console.log(
      `[WIDGET] After excluded-author filter: ${allQuotes.length} quotes`,
    );
  }

  if (effectiveExcludeSourceFilter) {
    const excludedSources = exclusionValues(
      effectiveExcludeSourceFilter,
    ).map(normalizeFilterValue);
    allQuotes = allQuotes.filter((q) => {
      const sourceTypes = notionAPI
        .getSourceTypes(q)
        .map(normalizeFilterValue);
      return !excludedSources.some((value) => sourceTypes.includes(value));
    });
    console.log(
      `[WIDGET] After excluded-source filter (${excludedSources.join(", ")}): ` +
        `${allQuotes.length} quotes`,
    );
  }

  if (effectiveExcludeTitleFilter) {
    const excludedTitles = exclusionValues(
      effectiveExcludeTitleFilter,
    ).map(normalizeFilterValue);
    allQuotes = allQuotes.filter((q) => {
      const quoteTitle = normalizeFilterValue(notionAPI.getQuoteText(q));
      return !excludedTitles.some((value) => quoteTitle.includes(value));
    });
  }

  if (placeFilter) {
    const places = splitFilterValues(placeFilter);
    allQuotes = allQuotes.filter((q) => {
      return places.some((value) => matchesPlaceFilter(q, value));
    });
  }

  if (effectiveExcludePlaceFilter) {
    const excludedPlaces = exclusionValues(
      effectiveExcludePlaceFilter,
    ).map(normalizeFilterValue);
    allQuotes = allQuotes.filter((q) => {
      return !excludedPlaces.some((value) => matchesPlaceFilter(q, value));
    });
  }

  if (languageFilter) {
    const languages = splitFilterValues(languageFilter);
    allQuotes = allQuotes.filter((q) => {
      const quoteLanguages = notionAPI
        .getLanguageValues(q)
        .map(normalizeFilterValue);
      return languages.some((value) => quoteLanguages.includes(value));
    });
  }

  if (effectiveExcludeLanguageFilter) {
    const excludedLanguages = exclusionValues(
      effectiveExcludeLanguageFilter,
    ).map(normalizeFilterValue);
    allQuotes = allQuotes.filter((q) => {
      const quoteLanguages = notionAPI
        .getLanguageValues(q)
        .map(normalizeFilterValue);
      return !excludedLanguages.some((value) =>
        quoteLanguages.includes(value),
      );
    });
  }

  if (showOnly !== null) {
    allQuotes = allQuotes.filter(
      (q) => notionAPI.getBooleanProperty(q, "Show") === showOnly,
    );
  }
  if (pinOnly !== null) {
    allQuotes = allQuotes.filter(
      (q) => notionAPI.getBooleanProperty(q, "Pin") === pinOnly,
    );
  }
  if (personalOnly !== null) {
    allQuotes = allQuotes.filter(
      (q) => notionAPI.getBooleanProperty(q, "Personal") === personalOnly,
    );
  }
  if (sharedMode) {
    const controlPage = await notionAPI.getControlPage();
    const sharedQuoteId = notionAPI.getControlQuoteId(controlPage);
    if (sharedQuoteId) {
      allQuotes = allQuotes.filter((q) => q.id === sharedQuoteId);
    } else {
      console.warn(
        "[SYNC] Control page has no Shared Quote; using legacy Shared checkbox",
      );
      allQuotes = allQuotes.filter((q) =>
        notionAPI.getBooleanProperty(q, "Shared"),
      );
    }
  }

  let lockScreenSharedQuote = null;
  if (
    isLockScreenWidget &&
    effectiveWidgetFamily === "accessoryCircular" &&
    !sharedMode
  ) {
    try {
      const controlPage = await notionAPI.getControlPage();
      const localLsswQuoteId = isLsswParameter ? getLocalLsswQuoteId() : "";
      const controlPageQuoteId = notionAPI.getControlQuoteId(controlPage);
      const sharedQuoteId = controlPageQuoteId || localLsswQuoteId;
      console.log(
        `[SYNC] Circular shared ID source: ${
          controlPageQuoteId ? "Notion control page" : "local fallback"
        }`,
      );
      lockScreenSharedQuote =
        sourceQuotes.find((quote) => quote.id === sharedQuoteId) || null;
      if (lockScreenSharedQuote) {
        if (!allQuotes.some((quote) => quote.id === lockScreenSharedQuote.id)) {
          allQuotes = [...allQuotes, lockScreenSharedQuote];
        }
        console.log(
          `[SYNC] Circular using shared quote ${lockScreenSharedQuote.id} ` +
            `(${getPageDisplayAttribution(lockScreenSharedQuote)})`,
        );
      } else if (isLsswParameter) {
        console.warn(
          `[SYNC] lssw quote was not found. Control ID: ${
            sharedQuoteId || "none"
          }`,
        );
      }
    } catch (error) {
      console.warn(
        `[SYNC] Could not read shared quote for Circular Lock Screen: ${
          error.message
        }`,
      );
    }
  }

  if (!allQuotes.length) {
    if (pinActionQuote) {
      console.warn(
        "[PIN] Current quote is outside the active filters; keeping it for this toggle.",
      );
    } else {
      console.warn("[WIDGET] No quotes match filters!");
      return {
        quote: "No quotes found with those filters.",
        author: "",
        sourceType: "",
        reference: "",
      };
    }
  }

  // Filter quotes that fit the widget size
  const quoteFitPredicate =
    effectiveWidgetFamily === "accessoryRectangular"
      ? (page) => fitsSynchronizedLockScreenQuote(page, "accessoryRectangular")
      : isLockScreenWidget && effectiveWidgetFamily !== "accessoryInline"
        ? (page) => fitsSynchronizedLockScreenQuote(page)
        : (page) => fitsCurrentWidgetQuote(page);
  let usable = allQuotes.filter(quoteFitPredicate);

  if (
    lockScreenSharedQuote &&
    !usable.some((quote) => quote.id === lockScreenSharedQuote.id)
  ) {
    usable = [...usable, lockScreenSharedQuote];
    console.log(
      "[SYNC] Circular keeping the shared quote despite its local fit filter.",
    );
  }

  if (!usable.length) {
    if (boundaryMode) {
      throw new Error(
        `[BOUNDARY] No quotes fit the ${effectiveWidgetFamily} limits.`,
      );
    }
    if (pinActionQuote) {
      usable = [pinActionQuote];
    } else if (effectiveWidgetFamily === "accessoryRectangular") {
      console.warn(
        "[WIDGET] No quote fits the Rectangular Lock Screen widget.",
      );
      return {
        quote: "No quote fits this Lock Screen widget.",
        author: "",
        sourceType: "",
        reference: "",
        noFit: true,
      };
    } else if (widgetSize === "s" && !isLockScreenWidget) {
      console.warn("[WIDGET] No quote fits the Small Home Screen widget.");
      return {
        quote: "No quote fits this Small widget.",
        author: "",
        sourceType: "",
        reference: "",
        noFit: true,
      };
    } else {
      console.warn("[WIDGET] No quote fits the selected widget limits.");
      return {
        quote: "No quote fits this widget.",
        author: "",
        sourceType: "",
        reference: "",
        noFit: true,
      };
    }
  } else {
    console.log("[WIDGET]", usable.length, "of", allQuotes.length, "fit size");
  }

  // Select quote (forced index or repeatable random)
  let row;
  const holdUntil = Number(getNavigationState(`${NAVIGATION_KEY}:until`)) || 0;
  const heldQuote = usable.find((quote) => quote.id === previousQuoteId);
  if (boundaryMode) {
    const sortedQuotes = [...usable].sort(
      (a, b) => getQuoteBoundaryMetric(a) - getQuoteBoundaryMetric(b),
    );
    row =
      boundaryMode === "min"
        ? sortedQuotes[0]
        : sortedQuotes[sortedQuotes.length - 1];
    console.log(`[BOUNDARY] ${boundaryMode}: ${row.id}`);
  } else if (lockScreenSharedQuote) {
    row = lockScreenSharedQuote;
    console.log("[SYNC] Circular reused the shared Lock Screen result");
  } else if (pinActionQuote) {
    row = pinActionQuote;
    console.log("[PIN] Keeping current quote for the toggle:", row.id);
  } else if (navigationCommand) {
    const previousIndex = usable.findIndex(
      (quote) => quote.id === previousQuoteId,
    );
    let selectedIndex;
    if (navigationCommand === "next") {
      selectedIndex =
        previousIndex < 0
          ? (navigationStep - 1) % usable.length
          : (previousIndex + navigationStep) % usable.length;
    } else if (navigationCommand === "previous") {
      selectedIndex =
        previousIndex < 0
          ? (usable.length - (navigationStep % usable.length)) % usable.length
          : (previousIndex - (navigationStep % usable.length) + usable.length) %
            usable.length;
    } else {
      if (usable.length === 1) {
        selectedIndex = 0;
      } else {
        do {
          selectedIndex = Math.floor(Math.random() * usable.length);
        } while (usable[selectedIndex].id === previousQuoteId);
      }
    }
    row = usable[selectedIndex];
    console.log(
      `[WIDGET] Navigation ${navigationCommand} ${navigationStep}: ${selectedIndex} of ${usable.length}`,
    );
  } else if (heldQuote && (widgetActionId || Date.now() < holdUntil)) {
    row = heldQuote;
    console.log("[WIDGET] Reusing held quote:", row.id);
  } else if (
    forcedIndex !== null &&
    forcedIndex >= 0 &&
    forcedIndex < allQuotes.length &&
    (isLockScreenWidget && effectiveWidgetFamily !== "accessoryInline"
      ? fitsSynchronizedLockScreenQuote(allQuotes[forcedIndex])
      : fitsCurrentWidgetQuote(allQuotes[forcedIndex]))
  ) {
    row = allQuotes[forcedIndex];
    console.log("[WIDGET] Using forced index:", forcedIndex);
  } else {
    const idx = getRepeatableIndex(usable.length, widgetSize);
    row = usable[idx];
    console.log(`[WIDGET] Using index: ${idx} of ${usable.length}`);
  }

  if (
    effectiveWidgetFamily === "accessoryRectangular" &&
    (!row || !fitsSynchronizedLockScreenQuote(row))
  ) {
    console.warn(
      "[WIDGET] Refusing to render a quote that fails the Rectangular fit limits.",
    );
    return {
      quote: "No quote fits this Lock Screen widget.",
      author: "",
      sourceType: "",
      reference: "",
      noFit: true,
    };
  }

  const navigationStateUpdates = {};
  if (!isLockScreenWidget || navigationCommand || widgetActionId) {
    navigationStateUpdates[NAVIGATION_KEY] = row.id;
  }
  if (widgetActionId) {
    navigationStateUpdates[`${NAVIGATION_KEY}:until`] =
      Date.now() + 60 * 60 * 1000;
  }
  if (Object.keys(navigationStateUpdates).length) {
    saveNavigationStates(navigationStateUpdates);
  }

  if (widgetActionId === "pin-toggle") {
    const pinValue = !!widgetActionIsOn;
    const response = await notionAPI.updateCheckbox(row.id, "Pin", pinValue);
    if (response?.object === "error" || response?.code) {
      throw new Error(
        `[PIN] Could not update Pin: ${
          response.message || response.code || "unknown error"
        }`,
      );
    }
    const cachedRow = sourceQuotes.find((quote) => quote.id === row.id);
    for (const quote of new Set([row, cachedRow].filter(Boolean))) {
      quote.properties = quote.properties || {};
      quote.properties.Pin = {
        ...(quote.properties.Pin || {}),
        checkbox: pinValue,
      };
    }
    notionAPI.saveQuoteCache(
      sourceQuotes,
      cachedQuoteSavedAt || new Date().toISOString(),
    );
  }

  console.log(
    `[WIDGET] Selected source: ${notionAPI.getSourceType(row) || "none"}, ` +
      `author: ${notionAPI.getAuthor(row) || "none"}, ` +
      `reference: ${notionAPI.getReference(row) || "none"}`,
  );

  const publishesLockScreenSelection =
    isLockScreenWidget && effectiveWidgetFamily === "accessoryRectangular";
  if (
    !sharedMode &&
    publishesLockScreenSelection &&
    !widgetActionId &&
    !inAppTestMode
  ) {
    try {
      const controlPage = await notionAPI.getControlPage();
      const publishedQuoteId = notionAPI.getControlQuoteId(controlPage);
      if (publishedQuoteId !== row.id) {
        const selectedIndex = sourceQuotes.findIndex(
          (quote) => quote.id === row.id,
        );
        if (selectedIndex < 0) {
          throw new Error(
            "The selected quote is missing from the unfiltered database result.",
          );
        }
        await notionAPI.setControlQuote(row, selectedIndex, controlPage);
        console.log("[SYNC] Published selected quote to control page");
      } else {
        console.log("[SYNC] Control page already points to the selected quote");
      }
      saveNavigationState(PUBLISHED_QUOTE_KEY, row.id);
      if (isLsswParameter) {
        saveLocalLsswQuoteId(row.id);
      }
    } catch (error) {
      if (isLsswParameter) {
        saveLocalLsswQuoteId(row.id);
      }
      console.error(
        `[SYNC] Could not publish selected quote: ${error?.message || String(error) || "unknown error"}`,
      );
    }
  }

  const pageContent = includePageContent
    ? await notionAPI.fetchPageContent(row.id)
    : "";
  const displayVariant = getBestQuoteVariant(
    row,
    effectiveWidgetFamily,
    widgetSize,
  );
  if (activeQuoteVariantEntries && displayVariant) {
    console.log(
      `[VARIANTS] Selected ${displayVariant.text.length}-character version for ${effectiveWidgetFamily}.`,
    );
  }

  return {
    quote: displayVariant?.text ?? notionAPI.getQuoteText(row),
    charCount:
      displayVariant?.characterCount ?? notionAPI.getQuoteCharacterCount(row),
    author: notionAPI.getAuthor(row),
    reference: notionAPI.getReference(row),
    sourceType: notionAPI.getSourceType(row),
    pinned: notionAPI.getBooleanProperty(row, "Pin"),
    pageContent,
    url: row.url || "",
  };
}

const MATH_ITALIC_UPPER = "𝑨𝑩𝑪𝑫𝑬𝑭𝑮𝑯𝑰𝑱𝑲𝑳𝑴𝑵𝑶𝑷𝑸𝑹𝑺𝑻𝑼𝑽𝑾𝑿𝒀𝒁";
const MATH_ITALIC_LOWER = "𝒂𝒃𝒄𝒅𝒆𝒇𝒈𝒉𝒊𝒋𝒌𝒍𝒎𝒏𝒐𝒑𝒒𝒓𝒔𝒕𝒖𝒗𝒘𝒙𝒚𝒛";

function isMediaSourceType(sourceType) {
  return String(sourceType || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .some((value) => ["song", "movie", "series"].includes(value));
}

function getDisplayAttribution(quoteData) {
  if (isMediaSourceType(quoteData.sourceType) && quoteData.reference) {
    return quoteData.reference;
  }
  const author = String(quoteData.author || "").trim();
  const placeholderAuthors = ["n/a", "na", "unknown", "tbd"];
  return placeholderAuthors.includes(author.toLowerCase())
    ? quoteData.reference || "Unknown"
    : author || quoteData.reference || "Unknown";
}

function getPageDisplayAttribution(page) {
  const sourceType = notionAPI.getSourceType(page);
  const reference = notionAPI.getReference(page);
  if (isMediaSourceType(sourceType) && reference) {
    return reference;
  }
  const author = notionAPI.getAuthor(page).trim();
  const placeholderAuthors = ["n/a", "na", "unknown", "tbd"];
  return placeholderAuthors.includes(author.toLowerCase())
    ? reference || "Unknown"
    : author || reference || "Unknown";
}

// const FONT_STYLES = {
//   boldItalic: {
//     upper: "𝑨𝑩𝑪𝑫𝑬𝑭𝑮𝑯𝑰𝑱𝑲𝑳𝑴𝑵𝑶𝑷𝑸𝑹𝑺𝑻𝑼𝑽𝑾𝑿𝒀𝒁",
//     lower: "𝒂𝒃𝒄𝒅𝒆𝒇𝒈𝒉𝒊𝒋𝒌𝒍𝒎𝒏𝒐𝒑𝒒𝒓𝒔𝒕𝒖𝒗𝒘𝒙𝒚𝒛"
//   },
//   italic: {
//     upper: "𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡",
//     lower: "𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻"
//   },
//   sans: {
//     upper: "𝖠𝖡𝖢𝖣𝖤𝖥𝖦𝖧𝖨𝖩𝖪𝖫𝖬𝖭𝖮𝖯𝖰𝖱𝖲𝖳𝖴𝖵𝖶𝖷𝖸𝖹",
//     lower: "𝖺𝖻𝖼𝖽𝖾𝖿𝗀𝗁𝗂𝗃𝗄𝗅𝗆𝗇𝗈𝗉𝗊𝗋𝗌𝗍𝗎𝗏𝗐𝗑𝗒𝗓"
//   },
//   smallCaps: {
//     upper: "ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻ",
//     lower: "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ"
//   }
// };

// function unicodeStyle(value) {
//   if (requestedStyle === "system") return String(value || "");
//   const styleName = requestedStyle === "mathItalic" ? "italic" : requestedStyle;
//   const style = FONT_STYLES[styleName] || FONT_STYLES.sans;
//   const upper = Array.from(style.upper);
//   const lower = Array.from(style.lower);
//   return String(value || "").split("").map(character => {
//     const upperIndex = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(character);
//     if (upperIndex >= 0) return upper[upperIndex] || character;
//     const lowerIndex = "abcdefghijklmnopqrstuvwxyz".indexOf(character);
//     if (lowerIndex >= 0) return lower[lowerIndex] || character;
//     return character;
//   }).join("");
// }

function mathItalic(value) {
  const upper = Array.from(MATH_ITALIC_UPPER);
  const lower = Array.from(MATH_ITALIC_LOWER);
  return String(value || "")
    .split("")
    .map((character) => {
      const upperIndex = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(character);
      if (upperIndex >= 0) return upper[upperIndex] || character;
      const lowerIndex = "abcdefghijklmnopqrstuvwxyz".indexOf(character);
      if (lowerIndex >= 0) return lower[lowerIndex] || character;
      return character;
    })
    .join("");
}

function getQuoteVariantCandidates(page) {
  const title = notionAPI.getQuoteText(page);
  const candidates = title
    ? [
        {
          text: title,
          characterCount: notionAPI.getQuoteCharacterCount(page),
        },
      ]
    : [];
  const cachedVariants = activeQuoteVariantEntries?.[page.id]?.variants || [];
  for (const text of cachedVariants) {
    if (typeof text === "string" && text) {
      candidates.push({ text, characterCount: text.length });
    }
  }
  return candidates;
}

function quoteVariantFits(page, candidate, family, sizeKey) {
  if (family === "accessoryInline") {
    return (
      candidate.characterCount <=
      CONFIG.characterLimits.accessory.inlineMax
    );
  }
  if (family === "accessoryRectangular") {
    const limits = CONFIG.characterLimits.accessory.rectangular;
    return (
      candidate.text.length >= limits.min &&
      candidate.text.length <= limits.max
    );
  }
  if (family === "accessoryCircular") return false;
  return !isQuoteTooLong(
    candidate.text,
    getPageDisplayAttribution(page),
    sizeKey,
    candidate.characterCount,
  );
}

function getBestQuoteVariant(
  page,
  family = effectiveWidgetFamily,
  sizeKey = widgetSize,
) {
  if (family === "accessoryCircular") return null;

  let best = null;
  for (const candidate of getQuoteVariantCandidates(page)) {
    if (
      quoteVariantFits(page, candidate, family, sizeKey) &&
      (!best || candidate.text.length > best.text.length)
    ) {
      best = candidate;
    }
  }
  return best;
}

function fitsLockScreenQuote(page, family = effectiveWidgetFamily) {
  if (family === "accessoryInline") {
    if (activeQuoteVariantEntries) {
      return Boolean(getBestQuoteVariant(page, family, "s"));
    }
    // for in-app runs
    return (
      notionAPI.getQuoteCharacterCount(page) <=
      CONFIG.characterLimits.accessory.inlineMax
    );
  }
  if (family === "accessoryCircular") {
    // for in-app runs
    const attribution = getPageDisplayAttribution(page);
    return (
      attribution.length <=
      CONFIG.characterLimits.accessory.circularAttributionMax
    );
  }
  if (family === "accessoryRectangular") {
    if (activeQuoteVariantEntries) {
      return Boolean(getBestQuoteVariant(page, family, "l"));
    }
    const charCount = notionAPI.getQuoteText(page).length;
    const limits = CONFIG.characterLimits.accessory.rectangular;
    return charCount >= limits.min && charCount <= limits.max;
  }
  return true;
}

function fitsSynchronizedLockScreenQuote(page, family = effectiveWidgetFamily) {
  if (family !== "accessoryCircular" && family !== "accessoryRectangular") {
    return fitsLockScreenQuote(page, family);
  }

  if (
    family === "accessoryRectangular" &&
    activeQuoteVariantEntries
  ) {
    return Boolean(getBestQuoteVariant(page, family, "l"));
  }

  const isRectangular = family === "accessoryRectangular";
  const charCount = isRectangular
    ? notionAPI.getQuoteText(page).length
    : notionAPI.getQuoteCharacterCount(page);
  const limits = isRectangular
    ? CONFIG.characterLimits.accessory.rectangular
    : CONFIG.characterLimits.accessory.circularQuote;
  const attribution = isRectangular ? "" : getPageDisplayAttribution(page);
  return (
    charCount >= limits.min &&
    charCount <= limits.max &&
    (isRectangular ||
      attribution.length <=
        CONFIG.characterLimits.accessory.circularAttributionMax)
  );
}

function fitsCurrentWidgetQuote(
  page,
  family = effectiveWidgetFamily,
  sizeKey = widgetSize,
  lockScreen = isLockScreenWidget,
) {
  if (lockScreen) return fitsLockScreenQuote(page, family);
  if (activeQuoteVariantEntries && family !== "accessoryCircular") {
    return Boolean(getBestQuoteVariant(page, family, sizeKey));
  }
  const quote = notionAPI.getQuoteText(page);
  const attribution = getPageDisplayAttribution(page);
  return !isQuoteTooLong(
    quote,
    attribution,
    sizeKey,
    notionAPI.getQuoteCharacterCount(page),
  );
}

function getQuoteBoundaryMetric(page) {
  const selectedVariant = activeQuoteVariantEntries
    ? getBestQuoteVariant(page)
    : null;
  const quoteCount =
    selectedVariant?.characterCount ?? notionAPI.getQuoteCharacterCount(page);
  if (effectiveWidgetFamily === "accessoryCircular") {
    return getPageDisplayAttribution(page).length;
  }
  if (effectiveWidgetFamily === "accessoryRectangular") {
    return selectedVariant?.text.length ?? notionAPI.getQuoteText(page).length;
  }
  if (effectiveWidgetFamily === "accessoryInline") {
    return quoteCount;
  }
  return quoteCount + 4 + getPageDisplayAttribution(page).length;
}

function shortenLockText(value, maxCharacters) {
  const text = String(value || "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length <= maxCharacters
    ? text
    : text.slice(0, maxCharacters).trimEnd();
}

function renderLockScreenWidget(widget, quoteData) {
  widget.url = quoteData.url || "";

  if (effectiveWidgetFamily === "accessoryRectangular" && !quoteData.noFit) {
    const quoteLength = String(quoteData.quote || "")
      .replace(/\s+/g, " ")
      .trim().length;
    const limits = CONFIG.characterLimits.accessory.rectangular;
    if (quoteLength < limits.min || quoteLength > limits.max) {
      console.warn(
        `[WIDGET] Refusing to render Rectangular quote with ${quoteLength} characters.`,
      );
      quoteData = {
        ...quoteData,
        quote: "No quote fits this Lock Screen widget.",
        noFit: true,
      };
    }
  }

  if (quoteData.noFit) {
    const message = widget.addText(quoteData.quote);
    message.font = Font.semiboldSystemFont(11);
    message.textColor = Color.white();
    message.shadowColor = LOCK_SCREEN_TEXT_SHADOW_COLOR;
    message.shadowRadius = LOCK_SCREEN_TEXT_SHADOW_RADIUS;
    message.lineLimit = 4;
    message.minimumScaleFactor = 0.8;
    return;
  }

  // if (config.widgetFamily === "accessoryInline") {
  if (effectiveWidgetFamily === "accessoryInline") {
    const quote = shortenLockText(
      quoteData.quote,
      CONFIG.characterLimits.accessory.inlineMax,
    );
    // const quote = shortenLockText("Time reveals all truths.", 25); //for testing
    const text = widget.addText(quote);
    text.font = makeQuoteFont("italic", 12);
    text.shadowColor = LOCK_SCREEN_TEXT_SHADOW_COLOR;
    text.shadowRadius = LOCK_SCREEN_TEXT_SHADOW_RADIUS;
    text.lineLimit = 1;
    return;
  }

  // if (config.widgetFamily === "accessoryCircular") {
  if (effectiveWidgetFamily === "accessoryCircular") {
    const stack = widget.addStack();
    stack.layoutVertically();
    stack.centerAlignContent();

    const attribution = quoteData.isTemporary
      ? quoteData.quote
      : getDisplayAttribution(quoteData);
    const author = shortenLockText(
      attribution,
      CONFIG.characterLimits.accessory.circularAttributionMax,
    );
    const leadingSpaces = " ".repeat(
      Math.min(Math.max(author.length - 3, 0), 5),
    );
    const mark = stack.addText(`${leadingSpaces}❝`);
    mark.font = Font.boldSystemFont(18);
    mark.textColor = Color.white();
    mark.shadowColor = LOCK_SCREEN_TEXT_SHADOW_COLOR;
    mark.shadowRadius = LOCK_SCREEN_TEXT_SHADOW_RADIUS;
    const label = stack.addText(author);
    label.font = makeQuoteFont("italic", author.length > 21 ? 9 : 10);
    label.textColor = Color.white();
    label.shadowColor = LOCK_SCREEN_TEXT_SHADOW_COLOR;
    label.shadowRadius = LOCK_SCREEN_TEXT_SHADOW_RADIUS;
    label.lineLimit = 3;
    label.centerAlignText();

    return;
  }

  const quote = widget.addText(`“${quoteData.quote || ""}”`);
  // const quote = widget.addText(`"And so I try to be kind to everything I see, and in everything I see, I see him."`);
  // const quote = widget.addText(`"If I held fate by the throat, I'd make it confess you were never meant to belong to anyone else."`);
  // const quote = widget.addText(`"If an injury has to be done to a man it should be so severe that his vengeance need not be feared."`);
  // const quote = widget.addText(`"kufsdjhgdfjhgliuhpgieudgjldfijgodfikjjhjkkbjhjfhfbskldfbkdjlf;oaifruihjfvb ,nv kjzhjlxhvbljhdbfjhjbljhjsd"`);
  quote.font = Font.semiboldSystemFont(11);
  quote.textColor = Color.white();
  quote.shadowColor = LOCK_SCREEN_TEXT_SHADOW_COLOR;
  quote.shadowRadius = LOCK_SCREEN_TEXT_SHADOW_RADIUS;
  quote.lineLimit = 4;
}

function setWidgetRefreshDate(widget) {
  if (REFRESH_INTERVAL === "hourly") {
    widget.refreshAfterDate = new Date(Date.now() + 3600000);
  } else if (REFRESH_INTERVAL === "daily") {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    widget.refreshAfterDate = tomorrow;
  } else if (REFRESH_INTERVAL === "random") {
    const randomMinutes = Math.floor(Math.random() * 25) + 5;
    widget.refreshAfterDate = new Date(Date.now() + randomMinutes * 60000);
  } else if (REFRESH_INTERVAL === "interval") {
    widget.refreshAfterDate = new Date(Date.now() + REFRESH_MINUTES * 60000);
  }
}

// ========== WIDGET CREATION ==========
async function createWidget() {
  const widget = new ListWidget();

  if (addQuoteText) {
    const existingAdd = getAddState();
    const addStateIsActive =
      existingAdd &&
      existingAdd.text === addQuoteText &&
      existingAdd.templateName?.toLowerCase() ===
        addTemplateName.toLowerCase() &&
      Date.now() - existingAdd.createdAt < 5 * 60 * 1000;
    if (
      !addStateIsActive &&
      existingAdd?.text === addQuoteText &&
      existingAdd?.templateName?.toLowerCase() === addTemplateName.toLowerCase()
    ) {
      return createNormalWidget();
    }

    const page = addStateIsActive
      ? { url: existingAdd.url, id: existingAdd.pageId }
      : await notionAPI.createQuotePage(addQuoteText, addTemplateName);
    const normalizedAddQuote = addQuoteText.replace(/\s+/g, " ").trim();
    const temporaryQuote = {
      quote: normalizedAddQuote,
      charCount: normalizedAddQuote.length,
      author: "",
      sourceType: "",
      pageContent: "",
      isTemporary: true,
      url:
        page.url ||
        `https://www.notion.so/${String(page.id || "").replace(/-/g, "")}`,
    };
    if (!addStateIsActive) {
      saveAddState({
        text: addQuoteText,
        templateName: addTemplateName,
        pageId: page.id || "",
        url: temporaryQuote.url,
        createdAt: Date.now(),
      });
    }

    if (isLockScreenWidget) {
      renderLockScreenWidget(widget, temporaryQuote);
    } else if (isIpadLockScreenQuotePresentation) {
      renderIpadLockScreenQuote(widget, temporaryQuote);
    } else {
      const theme = getThemeForQuote("", "");
      applyCardTheme(widget, theme);
      hsHeader(widget, getQuoteEyebrow(temporaryQuote), theme.accentColor);
      widget.addSpacer();
      const text = widget.addText(`“${temporaryQuote.quote}”`);
      text.font = makeQuoteFont("bold", getTypographyProfile(widgetSize).quote);
      text.textColor = theme.fontColor;
      styleThemeText(text, theme);
      text.lineLimit = 0;
      text.minimumScaleFactor = 0.7;
      widget.addSpacer();
      hsText(widget, "Saved to Notion · tap to open", HS.caption, theme.referenceColor, 1);
      if (temporaryQuote.url) widget.url = temporaryQuote.url;
    }

    widget.refreshAfterDate = new Date(Date.now() + 60 * 1000);
    console.log("[ADD] Created temporary quote page:", temporaryQuote.url);
    return widget;
  }

  return createNormalWidget();
}

async function createNormalWidget() {
  const widget = new ListWidget();

  // Fetch quote with filters
  const quoteData = await getQuoteFromNotion({
    forcedIndex,
    author: authorFilter,
    source: sourceFilter,
    search: searchFilter,
    title: titleFilter,
  });

  if (isLockScreenWidget) {
    renderLockScreenWidget(widget, quoteData);
    setWidgetRefreshDate(widget);
    return widget;
  }

  if (isIpadLockScreenQuotePresentation) {
    renderIpadLockScreenQuote(widget, quoteData);
    setWidgetRefreshDate(widget);
    return widget;
  }

  // House style by default; theme:auto or theme:<name> colors the card instead.
  const theme = getThemeForQuote(quoteData.author, quoteData.sourceType);
  applyCardTheme(widget, theme);
  const fontColor = theme.fontColor;

  // Get responsive font sizes
  const fontSizes = getTypographyProfile(widgetSize);
  const quoteFont = makeQuoteFont(
    "bold",
    isLockScreenWidget ? 11 : fontSizes.quote,
  );
  const authorFont = makeQuoteFont("italic", fontSizes.author);
  const offline = Boolean(notionAPI.usedOfflineCache);

  // Eyebrow: "QUOTE · BOOK" and a quote mark, in the accent color.
  hsHeader(widget, getQuoteEyebrow(quoteData), theme.accentColor);

  if (quoteData.noFit) {
    widget.addSpacer();
    const message = widget.addText(quoteData.quote);
    message.font = makeQuoteFont("regular", Math.max(10, fontSizes.quote - 2));
    message.textColor = fontColor;
    styleThemeText(message, theme);
    message.lineLimit = 2;
    message.minimumScaleFactor = 0.8;
    widget.addSpacer();
    setWidgetRefreshDate(widget);
    return widget;
  }

  if (quoteData.url) {
    widget.url = quoteData.url;
  }

  // Build widget layout
  const mainStack = widget.addStack();
  mainStack.layoutVertically();
  mainStack.addSpacer();

  // Quote
  const quoteStack = mainStack.addStack();
  quoteStack.layoutHorizontally();
  const quoteText = quoteStack.addText(`“${quoteData.quote}”`);

  quoteText.font = quoteFont;
  quoteText.textColor = fontColor;
  styleThemeText(quoteText, theme);
  quoteText.lineLimit = isLockScreenWidget
    ? effectiveWidgetFamily === "accessoryInline"
      ? 1
      : 3
    : 0;
  quoteText.minimumScaleFactor =
    widgetSize === "s" ? (navigationControlsRequested ? 0.65 : 0.75) : 0.8;

  if (quoteData.pageContent && !isLockScreenWidget) {
    mainStack.addSpacer(6);
    const contentText = mainStack.addText(quoteData.pageContent);
    contentText.font = makeQuoteFont(
      "regular",
      Math.max(9, fontSizes.quote - 2),
    );
    contentText.textColor = theme.house ? HS.secondary : fontColor;
    styleThemeText(contentText, theme);
    contentText.lineLimit =
      widgetSize === "s" ? (navigationControlsRequested ? 2 : 4) : 8;
  }

  mainStack.addSpacer();

  const attribution = getDisplayAttribution(quoteData);
  const caption = [
    themePreviewVariantName,
    attribution ? `— ${attribution}` : "",
    offline ? "offline" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const useNavigationControls =
    navigationControlsRequested &&
    typeof mainStack.addButton === "function" &&
    !quoteData.noFit;

  // Author caption, with optional previous/next buttons on either side
  if (useNavigationControls) {
    const controls = mainStack.addStack();
    controls.layoutHorizontally();
    controls.centerAlignContent();

    const buttonSize = widgetSize === "l" || widgetSize === "xl" ? 31 : 21;
    const addAction = (symbolName, accessibilityLabel, id) => {
      const button = controls.addStack();
      button.layoutHorizontally();
      button.size = new Size(buttonSize, buttonSize);
      button.cornerRadius = buttonSize / 2;
      button.backgroundColor = theme.house
        ? HS.track
        : new Color(theme.fontColor.hex, 0.1);
      button.centerAlignContent();
      button.addSpacer();

      const symbol = SFSymbol.named(symbolName);
      if (!symbol) {
        throw new Error(`[WIDGET] SF Symbol not found: ${symbolName}`);
      }
      symbol.applySemiboldWeight();
      const image = button.addImage(symbol.image);
      image.imageSize = new Size(8, 13);
      image.tintColor = theme.accentColor;
      image.centerAlignImage();
      button.addSpacer();
      button.setAction(accessibilityLabel, { id });
    };

    addAction("chevron.left", "Previous quote", "quote-prev");
    controls.addSpacer();

    const authorText = controls.addText(caption);
    authorText.font = authorFont;
    authorText.textColor = theme.referenceColor;
    styleThemeText(authorText, theme);
    authorText.lineLimit = 1;
    authorText.minimumScaleFactor = 0.6;
    authorText.centerAlignText();

    controls.addSpacer();
    addAction("chevron.right", "Next quote", "quote-next");
  } else if (caption && !isLockScreenWidget) {
    const authorText = mainStack.addText(caption);
    authorText.font = authorFont;
    authorText.textColor = theme.referenceColor;
    styleThemeText(authorText, theme);
    authorText.lineLimit = 1;
    authorText.minimumScaleFactor = 0.7;
  }

  // Set refresh time
  if (REFRESH_INTERVAL === "hourly") {
    widget.refreshAfterDate = new Date(Date.now() + 3600000);
  } else if (REFRESH_INTERVAL === "daily") {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    widget.refreshAfterDate = tomorrow;
  } else if (REFRESH_INTERVAL === "random") {
    const randomMinutes = Math.floor(Math.random() * 25) + 5;
    widget.refreshAfterDate = new Date(Date.now() + randomMinutes * 60000);
  } else if (REFRESH_INTERVAL === "interval") {
    widget.refreshAfterDate = new Date(Date.now() + REFRESH_MINUTES * 60000);
  }

  console.log(
    `[WIDGET] Created - Author: ${authorFilter || "none"}, Source: ${sourceFilter || "none"}, Size: ${widgetSize}`,
  );
  return widget;
}

// ========== UTILITY: LIST MODES ==========
function listAvailableModes() {
  console.log("\n========== AVAILABLE MODES ==========");
  for (const [key, preset] of Object.entries(PRESET_CATEGORIES)) {
    console.log(`  • ${key}: ${preset.description}`);
    console.log(`    Authors: ${preset.authors.join(", ") || "none"}`);
    console.log(`    Source types: ${preset.sourceTypes.join(", ") || "none"}`);
  }
  console.log("========================================\n");
}

// ========== UTILITY: GENERATE PRESET TEMPLATE ==========
async function generatePresetTemplate() {
  console.log("\n========== GENERATING PRESET TEMPLATE ==========");

  const metadata = await notionAPI.exportDatabaseMetadata();

  const template = {
    _metadata: {
      generatedAt: metadata.timestamp,
      totalAuthors: metadata.authors.length,
      totalSourceTypes: metadata.sourceTypes.length,
      instructions:
        "Edit this file to customize your presets. Add new modes or modify existing ones.",
    },
    _availableAuthors: metadata.authors,
    _availableSourceTypes: metadata.sourceTypes,
    modes: PRESET_CATEGORIES,
  };

  const fm = FileManager.iCloud();
  const templatePath = fm.joinPath(
    fm.documentsDirectory(),
    ".source/quotes/notion_presets_template.json",
  );

  // Ensure directory exists
  const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
  if (!fm.fileExists(dirPath)) {
    fm.createDirectory(dirPath);
  }

  fm.writeString(templatePath, JSON.stringify(template, null, 2));

  console.log("[TEMPLATE] Generated preset template:", templatePath);
  console.log(
    "[TEMPLATE] Found",
    metadata.authors.length,
    "authors and",
    metadata.sourceTypes.length,
    "source types",
  );
  console.log(
    "[TEMPLATE] Edit the template file to customize presets, then save as notion_presets.json",
  );

  return template;
}

// ========== UTILITY: SYNC PRESETS FROM DATABASE ==========
async function syncPresetsFromDatabase() {
  console.log("\n========== SYNCING PRESETS FROM DATABASE ==========");

  const metadata = await notionAPI.exportDatabaseMetadata();

  // Check if any authors in presets no longer exist in database
  const currentPresets = loadPresets();
  const updatedPresets = { ...currentPresets };

  let changes = false;

  for (const [modeName, preset] of Object.entries(updatedPresets)) {
    if (preset.authors && preset.authors.length > 0) {
      const validAuthors = preset.authors.filter((author) =>
        metadata.authors.includes(author.toLowerCase()),
      );

      if (validAuthors.length !== preset.authors.length) {
        console.log(
          `[SYNC] Mode "${modeName}": Removed ${preset.authors.length - validAuthors.length} invalid authors`,
        );
        updatedPresets[modeName].authors = validAuthors;
        changes = true;
      }
    }

    if (preset.sourceTypes && preset.sourceTypes.length > 0) {
      const validSourceTypes = preset.sourceTypes.filter((st) =>
        metadata.sourceTypes.includes(st.toLowerCase()),
      );

      if (validSourceTypes.length !== preset.sourceTypes.length) {
        console.log(
          `[SYNC] Mode "${modeName}": Removed ${preset.sourceTypes.length - validSourceTypes.length} invalid source types`,
        );
        updatedPresets[modeName].sourceTypes = validSourceTypes;
        changes = true;
      }
    }
  }

  if (changes) {
    savePresets(updatedPresets);
    PRESET_CATEGORIES = updatedPresets;
    console.log("[SYNC] Presets updated and saved");
  } else {
    console.log("[SYNC] All presets are valid, no changes needed");
  }

  return changes;
}

// ========== DEBUG UTILITIES ==========
async function testNotionToken() {
  console.log("\n========== TOKEN VALIDATION ==========");

  const url = "https://api.notion.com/v1/users/me";
  const req = new Request(url);
  req.method = "GET";
  req.headers = {
    Authorization: `Bearer ${NOTION_API_TOKEN}`,
    "Notion-Version": "2025-09-03",
  };

  try {
    const response = await req.loadJSON();
    console.log("[TOKEN] User info:", response);
    console.log("[TOKEN] ✅ Token is valid!");
    return true;
  } catch (err) {
    console.error("[TOKEN] ❌ Token validation failed:", err.message);
    return false;
  }
}

async function getDatabaseStructure() {
  console.log("\n========== DATABASE STRUCTURE ==========");
  console.log("Database ID:", NOTION_DATABASE_ID);

  const url = `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}`;
  const req = new Request(url);
  req.method = "GET";
  req.headers = {
    Authorization: `Bearer ${NOTION_API_TOKEN}`,
    "Notion-Version": "2025-09-03",
  };

  try {
    const response = await req.loadJSON();

    if (response.error) {
      console.error("[DB] Error:", response.error, response.message);
      return null;
    }

    console.log("[DB] ✅ Database found!");
    console.log("[DB] Title:", response.title || "N/A");
    console.log("[DB] Properties:");

    if (response.properties) {
      for (const propName in response.properties) {
        const prop = response.properties[propName];
        console.log(`  • ${propName} (${prop.type})`);
      }
    }

    const dbPath = fm.joinPath(
      fm.documentsDirectory(),
      ".source/quotes/notion_db_structure.json",
    );

    // Ensure directory exists
    const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
    if (!fm.fileExists(dirPath)) {
      fm.createDirectory(dirPath);
    }

    fm.writeString(dbPath, JSON.stringify(response, null, 2));
    console.log("[DB] Full structure saved to:", dbPath);

    return response;
  } catch (err) {
    console.error("[DB] Failed to get database:", err.message);
    return null;
  }
}

async function queryDatabaseRaw() {
  console.log("\n========== RAW DATABASE QUERY ==========");

  const url = `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`;
  const req = new Request(url);
  req.method = "POST";
  req.headers = {
    Authorization: `Bearer ${NOTION_API_TOKEN}`,
    "Notion-Version": "2025-09-03",
    "Content-Type": "application/json",
  };
  req.body = JSON.stringify({});

  try {
    const response = await req.loadJSON();

    console.log("[QUERY] Response received");
    console.log("[QUERY] Response type:", typeof response);
    console.log("[QUERY] Is array:", Array.isArray(response));
    console.log("[QUERY] Keys:", Object.keys(response).join(", "));

    if (response.error) {
      console.error("[QUERY] Error:", response.error, response.message);
      return null;
    }

    if (response.results) {
      console.log("[QUERY] ✅ Results found:", response.results.length);

      if (response.results.length > 0) {
        console.log("[QUERY] First page type:", response.results[0].object);
        console.log(
          "[QUERY] First page properties:",
          Object.keys(response.results[0].properties || {}).join(", "),
        );
      }
    } else {
      console.log(
        "[QUERY] ⚠️ No results property. Full response keys:",
        Object.keys(response),
      );
    }

    const queryPath = fm.joinPath(
      fm.documentsDirectory(),
      ".source/quotes/notion_query_response.json",
    );

    // Ensure directory exists
    const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
    if (!fm.fileExists(dirPath)) {
      fm.createDirectory(dirPath);
    }

    fm.writeString(queryPath, JSON.stringify(response, null, 2));
    console.log("[QUERY] Full response saved to:", queryPath);

    return response;
  } catch (err) {
    console.error("[QUERY] Exception:", err.message);
    return null;
  }
}

async function debugNotionAPI() {
  console.log("\n========== COMPREHENSIVE NOTION DEBUG ==========\n");
  console.log("[CONFIG] Token length: " + NOTION_API_TOKEN.length);
  console.log("[CONFIG] Database ID: " + NOTION_DATABASE_ID);

  // File for detailed output
  let debugLog = "========== COMPREHENSIVE NOTION DEBUG ==========\n\n";
  debugLog += "[CONFIG] Token length: " + NOTION_API_TOKEN.length + "\n";
  debugLog += "[CONFIG] Database ID: " + NOTION_DATABASE_ID + "\n";

  // Step 1: Validate token
  const tokenValid = await testNotionToken();
  if (!tokenValid) {
    console.error("\n❌ Cannot proceed - token is invalid!");
    debugLog += "\n❌ Token validation FAILED\n";
    const logPath = fm.joinPath(
      fm.documentsDirectory(),
      ".source/quotes/debug_full.txt",
    );

    // Ensure directory exists
    const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
    if (!fm.fileExists(dirPath)) {
      fm.createDirectory(dirPath);
    }

    fm.writeString(logPath, debugLog);
    return;
  }
  debugLog += "\n✅ Token validation PASSED\n";

  // Step 2: Get database structure
  const dbInfo = await getDatabaseStructure();
  if (!dbInfo) {
    console.error("\n❌ Cannot proceed - cannot access database!");
    debugLog += "❌ Database structure FAILED\n";
    const logPath = fm.joinPath(
      fm.documentsDirectory(),
      ".source/quotes/debug_full.txt",
    );

    // Ensure directory exists
    const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
    if (!fm.fileExists(dirPath)) {
      fm.createDirectory(dirPath);
    }

    fm.writeString(logPath, debugLog);
    return;
  }
  debugLog +=
    "✅ Database found: " +
    (dbInfo.title ? dbInfo.title[0].plain_text : "N/A") +
    "\n";

  // Step 3: Query database with proper error handling
  console.log("\n========== QUERY TEST (Direct) ==========");
  const testUrl = `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`;
  console.log("[DIRECT] URL: " + testUrl);
  debugLog += "\n========== QUERY TEST ==========\n";
  debugLog += "URL: " + testUrl + "\n";

  try {
    console.log("[DIRECT] Sending POST with empty body...");
    debugLog += "Sending POST request with empty body...\n";

    const req = new Request(testUrl);
    req.method = "POST";
    req.headers = {
      Authorization: "Bearer " + NOTION_API_TOKEN,
      "Notion-Version": "2025-09-03",
      "Content-Type": "application/json",
    };
    req.body = "{}"; // Send as string, not JSON.stringify

    const response = await req.loadJSON();

    debugLog += "Response received\n";
    console.log("[DIRECT] Response received");
    console.log("[DIRECT] Response keys: " + Object.keys(response).join(", "));
    debugLog += "Response keys: " + Object.keys(response).join(", ") + "\n";

    if (response.results) {
      console.log("[DIRECT] ✅ Results count: " + response.results.length);
      debugLog += "✅ Results count: " + response.results.length + "\n";
    } else if (response.error || response.code) {
      console.log("[DIRECT] ❌ Error: " + (response.code || response.error));
      console.log("[DIRECT] Message: " + response.message);
      debugLog += "❌ Error: " + (response.code || response.error) + "\n";
      debugLog += "Message: " + response.message + "\n";
    }

    // Save JSON
    const path = fm.joinPath(
      fm.documentsDirectory(),
      ".source/quotes/notion_direct_query.json",
    );

    // Ensure directory exists
    const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
    if (!fm.fileExists(dirPath)) {
      fm.createDirectory(dirPath);
    }

    fm.writeString(path, JSON.stringify(response, null, 2));
  } catch (err) {
    console.error("[DIRECT] Exception: " + err.message);
    debugLog += "❌ Exception: " + err.message + "\n";
  }

  // Step 4: Try fetching through API class
  console.log("\n========== API CLASS TEST ==========");
  debugLog += "\n========== API CLASS TEST ==========\n";
  try {
    const quotes = await notionAPI.fetchAllQuotes();
    console.log("[API] Quotes fetched: " + quotes.length);
    debugLog += "Quotes fetched: " + quotes.length + "\n";
    if (quotes.length > 0) {
      console.log(
        "[API] ✅ SUCCESS! First quote: " + quotes[0].quote.substring(0, 50),
      );
      debugLog +=
        "✅ SUCCESS! First quote: " + quotes[0].quote.substring(0, 50) + "\n";
    } else {
      console.log("[API] ⚠️ No quotes returned");
      debugLog += "⚠️ No quotes returned\n";
    }
  } catch (err) {
    console.error("[API] Error: " + err.message);
    debugLog += "❌ Error: " + err.message + "\n";
  }

  console.log("\n========== DEBUG COMPLETE ==========");
  debugLog += "\n========== DEBUG COMPLETE ==========\n";

  // Save full debug log
  const logPath = fm.joinPath(
    fm.documentsDirectory(),
    ".source/quotes/debug_full.txt",
  );

  // Ensure directory exists
  const dirPath = fm.joinPath(fm.documentsDirectory(), PRESETS_DIR);
  if (!fm.fileExists(dirPath)) {
    fm.createDirectory(dirPath);
  }

  fm.writeString(logPath, debugLog);
  console.log("Full debug log saved to .source/quotes/debug_full.txt");
}

async function logWidgetFitDebug() {
  const quotes = await notionAPI.fetchQuotes({});
  const variantCache = notionAPI.loadQuoteVariantCache();
  const variantsCacheComplete =
    quotes.length > 0 &&
    quotes.every((page) => {
      const entry = variantCache.entries[page.id];
      return (
        entry &&
        entry.lastEditedTime === String(page.last_edited_time || "")
      );
    });
  activeQuoteVariantEntries = variantsCacheComplete
    ? variantCache.entries
    : null;
  const homeFamilies = [
    ["small", "s"],
    ["medium", "m"],
    ["large", "l"],
    ["extraLarge", "xl"],
  ];

  for (const page of quotes) {
    const quote = notionAPI.getQuoteText(page);
    const quoteCount = notionAPI.getQuoteCharacterCount(page);
    const attribution = getPageDisplayAttribution(page);
    const effectiveLength = quoteCount + 4 + attribution.length;
    const eligibleFamilies = homeFamilies
      .filter(([family, sizeKey]) => {
        return Boolean(getBestQuoteVariant(page, family, sizeKey));
      })
      .map(([family]) => family);

    if (fitsCurrentWidgetQuote(page, "accessoryInline", "s", true)) {
      eligibleFamilies.push("accessoryInline");
    }
    if (fitsSynchronizedLockScreenQuote(page, "accessoryCircular")) {
      eligibleFamilies.push("accessoryCircular");
    }
    if (fitsSynchronizedLockScreenQuote(page, "accessoryRectangular")) {
      eligibleFamilies.push("accessoryRectangular");
    }

    console.log(
      JSON.stringify({
        id: page.id,
        quote: quote.slice(0, 30),
        quoteCount,
        attribution,
        effectiveLength,
        variantsEnabled: variantsCacheComplete,
        eligibleFamilies,
      }),
    );
  }
}

// ========== MAIN EXECUTION ==========

// Handle debug actions
if (debugAction === "sync") {
  await syncPresetsFromDatabase();
  Script.complete();
} else if (debugAction === "template") {
  await generatePresetTemplate();
  Script.complete();
} else if (debugAction === "list") {
  listAvailableModes();
  Script.complete();
} else if (debugAction === "fit") {
  if (!config.runsInWidget) {
    await logWidgetFitDebug();
  } else {
    console.warn('[FIT DEBUG] Set TEST_MODE = "fit" in the Scriptable app.');
  }
  Script.complete();
}

// Shared selection is stored in the database so every collaborator reads the same page.
if (setSharedIndex !== null) {
  const pages = await notionAPI.fetchAllQuotes();
  if (setSharedIndex < pages.length) {
    await notionAPI.setControlQuote(pages[setSharedIndex], setSharedIndex);
    saveNavigationState(PUBLISHED_QUOTE_KEY, pages[setSharedIndex].id);
    console.log("[SHARED] Selected quote index:", setSharedIndex);
  } else {
    console.warn("[SHARED] Index is outside the database:", setSharedIndex);
  }
}

// A failure with nothing cached shows a message instead of a blank widget.
function createErrorWidget(error) {
  const widget = new ListWidget();
  const detail = "Check your connection and the Notion token in MasterConfig.";
  if (isLockScreenWidget) {
    const text = widget.addText(
      effectiveWidgetFamily === "accessoryInline" ? "Can't reach Notion" : `Can't reach Notion. ${detail}`,
    );
    text.font = Font.semiboldSystemFont(11);
    text.textColor = Color.white();
    text.lineLimit = 3;
    text.minimumScaleFactor = 0.8;
  } else {
    const theme = getHouseTheme();
    applyCardTheme(widget, theme);
    hsHeader(widget, "Quote", theme.accentColor);
    widget.addSpacer();
    hsText(widget, "Can't reach Notion", HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, `${detail} Tap to try again.`, HS.caption, HS.secondary, 3);
    widget.addSpacer();
  }
  widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
  console.error(`[WIDGET] ${error.message}`);
  return widget;
}

let widget;
try {
  widget = await createWidget();
} catch (error) {
  widget = createErrorWidget(error);
}

// only for in-app script runs
if (!config.runsInWidget) {
  if (effectiveWidgetFamily === "accessoryInline") {
    await widget.presentAccessoryInline();
  } else if (effectiveWidgetFamily === "accessoryCircular") {
    await widget.presentAccessoryCircular();
  } else if (effectiveWidgetFamily === "accessoryRectangular") {
    await widget.presentAccessoryRectangular();
  } else if (effectiveWidgetFamily === "small") {
    await widget.presentSmall();
  } else if (effectiveWidgetFamily === "medium") {
    await widget.presentMedium();
  } else if (effectiveWidgetFamily === "large") {
    await widget.presentLarge();
  } else if (effectiveWidgetFamily === "extraLarge") {
    await widget.presentExtraLarge();

    // await widget.presentSmall();
    // await widget.presentMedium();
    // await widget.presentLarge();
    // if (effectiveWidgetFamily === )await widget.presentAccessoryInline();
    // await widget.presentAccessoryRectangular();
    // await widget.presentAccessoryCircular();
  } else {
    // if (isLockScreenWidget) {
    //       await widget.presentAccessoryRectangular();
    // }
    await widget.presentSmall();
  }
} else {
  Script.setWidget(widget);
}

Script.complete();

// CURRENT FILTER, CACHE, AND SYNC NOTES
//
// | Status | Location | Current behavior / remaining caveat |
// |---|---|---|
// | Fixed | mode and explicit exclusions |
// Preset exclusions and parameter exclusions are kept separately and combined after parsing, so parameter
// order cannot erase a requested exclusion. Mode and explicit author/source filters are intersected. |
// | Fixed | categorical filters |
// Source types, Languages, and select/multi-select Places match normalized whole labels. Rich-text Place
// values retain partial matching; quote search/title and text-based place filtering intentionally do too. |
// | Compatibility behavior | author filter |
// `getAuthor()` falls back to `Reference`, and `author:` continues using it so existing reference-only rows
// remain filterable. A reference can therefore match as an author when the Author property is empty. |
// | Documented behavior | `index:` and `set:` |
// `index:` indexes the filtered list; `set:` indexes the unfiltered fetched result and publishes that page.
// The fetched order is the order returned by Notion, not a permanent database identifier. |
// | Fixed | shared index metadata and publishing |
// Shared index metadata uses the unfiltered fetched list. Rectangular checks the current Notion control-page
// ID before publishing, rather than trusting only locally saved publication state. |
// | Fixed | navigation-state isolation |
// The navigation key includes family, size, all positive and negative filters, mode, boolean filters, and
// forced index, so an old one-hour held quote cannot override a newly configured index. |
// | Improved | filter normalization |
// Comparisons normalize compatibility forms, apostrophe/quote variants, and whitespace. Diacritics are not
// removed, to avoid treating distinct names as equal. |
// | Fixed | incomplete API pagination |
// A failed later page no longer saves/returns the partial result as complete. A prior cache is used if
// available; otherwise the fetch fails explicitly. A successful empty result replaces the old cache. |
// | Improved | action cache freshness |
// Widget actions refresh when their local snapshot is older than 24 hours. Offline fallback chooses the
// newest available local/iCloud snapshot by saved time but may still be stale. |
// | Fixed with explicit exception | Rectangular-to-Circular Lock Screen sync |
// Circular resolves the shared page by ID before its filter/fit fallbacks; Rectangular is the only widget
// family that publishes automatically. Explicit `set:` remains an intentional manual shared-quote override. |
// | Device-dependent | visual fit |
// Character thresholds cannot guarantee line fit across fonts, Unicode graphemes, and OS rendering. The
// Rectangular quote renderer has a four-line limit; verify its visual fit on-device. |
// | Added | body quote variants |
// Non-empty text blocks before the first Divider are cached per page edit time. Widgets use the longest
// fitting candidate only when every quote page has a current cache entry; otherwise title-only behavior remains. |
// | Data-dependent | stored character count |
// The Quote title uses Notion `char_count` when numeric; body variants use normalized JavaScript string length.
// If the Notion formula uses different normalization, the title count can differ from its displayed text. |
