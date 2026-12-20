// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: teal; icon-glyph: magic;
//
// MasterConfig: shared settings module for the Notion-powered widgets in this repo
// (Notion Countdowns, Notion Quotes).
//
// Install:
//   1. Create a new script in Scriptable named exactly: MasterConfig
//   2. Paste this whole file into it.
//   3. Fill in the IDs in PRIVATE below.
//   4. Store your secrets in the iOS Keychain. The easiest way is the SetupKeys
//      script next to this one: run it and pick a key. Or run once, from any script:
//        Keychain.set("notion_token", "your-notion-integration-secret")
//      Optional, only for widgets that need them:
//        Keychain.set("openweather_api_key", "...")
//        Keychain.set("github_token", "...")
//
// Secrets never go in this file. Your filled-in MasterConfig holds personal IDs:
// keep it on your device and don't commit it (the repo's .gitignore blocks MasterConfig.js).

// Name used in widgets -> Keychain key it is stored under.
const SECRET_KEYS = {
  notion_token: "notion_token",
  notionToken: "notion_token",
  openWeatherApiKey: "openweather_api_key",
  openweather_api_key: "openweather_api_key",
  githubToken: "github_token",
  github_token: "github_token",
};

const PRIVATE = {
  notion: {
    // Required by Notion Countdowns: the 32-character ID in your database URL.
    countdownDatabaseId: "YOUR_COUNTDOWN_DATABASE_ID",
    // Optional: leave "" and the widget looks the data source up from the database.
    countdownDataSourceId: "",

    // Required by Notion Quotes.
    quotesDatabaseId: "YOUR_QUOTES_DATABASE_ID",
    // Optional: leave "" to use the database ID directly.
    quotesDataSourceId: "",
    // Optional: a Notion page used to sync quote presets. Leave "" to turn sync off.
    controlPageId: "",

    apiVersion: "2025-09-03",
  },
  github: {
    username: "YOUR_GITHUB_USERNAME",
  },
  weather: {
    units: "metric", // or "imperial"
  },
};

const PATHS = {
  source: ".source",
  cache: ".cache",
  images: ".source/png",
  quotePresets: ".source/quotes/notion_presets.json",
};

function getSecret(name) {
  const key =
    SECRET_KEYS[name] ||
    String(name)
      .replace(/([a-z])([A-Z])/g, "$1_$2")
      .toLowerCase();
  try {
    return Keychain.contains(key) ? Keychain.get(key).trim() : "";
  } catch (error) {
    return "";
  }
}

function requireSecret(name) {
  const value = getSecret(name);
  if (!value)
    throw new Error(`Missing Keychain secret: ${SECRET_KEYS[name] || name}`);
  return value;
}

function localFileManager() {
  return FileManager.local();
}

function iCloudFileManager() {
  return FileManager.iCloud();
}

function normalizedRelativePath(relativePath) {
  return String(relativePath || "")
    .replace(/^[/\\]+/, "")
    .replace(/\\/g, "/");
}

function pathFor(fm, relativePath) {
  const parts = normalizedRelativePath(relativePath).split("/").filter(Boolean);
  let path = fm.documentsDirectory();
  for (const part of parts) path = fm.joinPath(path, part);
  return path;
}

function ensureParentDirectory(fm, path) {
  const parent = path.substring(0, path.lastIndexOf("/"));
  if (parent && !fm.fileExists(parent)) fm.createDirectory(parent, true);
}

function readText(relativePath, options = {}) {
  const local = localFileManager();
  const iCloud = iCloudFileManager();
  const sourcePath = pathFor(iCloud, relativePath);
  const cachePath = pathFor(local, options.cachePath || relativePath);
  if (local.fileExists(cachePath)) return local.readString(cachePath);
  if (!iCloud.fileExists(sourcePath)) return null;

  const value = iCloud.readString(sourcePath);
  if (options.cache !== false) {
    ensureParentDirectory(local, cachePath);
    local.writeString(cachePath, value);
  }
  return value;
}

function readJSON(relativePath, fallback = null, options = {}) {
  try {
    const value = readText(relativePath, options);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

function readImage(relativePath, options = {}) {
  const local = localFileManager();
  const iCloud = iCloudFileManager();
  const sourcePath = pathFor(iCloud, relativePath);
  const cachePath = pathFor(local, options.cachePath || relativePath);
  if (local.fileExists(cachePath)) return Image.fromFile(cachePath);
  if (!iCloud.fileExists(sourcePath)) return null;

  const image = Image.fromFile(sourcePath);
  if (options.cache) {
    ensureParentDirectory(local, cachePath);
    local.writeImage(cachePath, image);
  }
  return image;
}

function writeCache(relativePath, value) {
  const fm = localFileManager();
  const path = pathFor(fm, relativePath);
  ensureParentDirectory(fm, path);
  fm.writeString(
    path,
    typeof value === "string" ? value : JSON.stringify(value),
  );
}

function cachePath(name) {
  return normalizedRelativePath(`${PATHS.cache}/${name}`);
}

module.exports = {
  SECRET_KEYS,
  PRIVATE,
  PATHS,
  getSecret,
  requireSecret,
  pathFor,
  readText,
  readJSON,
  readImage,
  writeCache,
  cachePath,
  localFileManager,
  iCloudFileManager,
};
