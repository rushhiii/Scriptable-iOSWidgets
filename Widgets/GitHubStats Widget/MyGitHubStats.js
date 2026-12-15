// icon-color: deep-blue; icon-glyph: chalkboard-teacher;

const username = "rushhiii"; // replace with your github username
const HANDLE = `@${username}`; // shown as the label at the top of the widget
// GitHub token (classic, read-only scopes are enough), stored once in the Keychain:
//   Keychain.set("github_token", "ghp_...")   (the older key "github_token_here" also works)
const token = ["github_token", "github_token_here"]
  .filter(k => Keychain.contains(k))
  .map(k => Keychain.get(k).trim())[0] || "";
// const size = config.widgetFamily || "large";
// const size = config.widgetFamily || "medium";
const size = config.widgetFamily || "small";


const themePresets = {
  auto: Device.isUsingDarkAppearance()
    ? { colors: ["#000244", "#000233", "#000000"], locations: [0.0, 0.5, 1.0], head: "#ffffff", text: "#909692", acc: "#3094ff" }
    : { colors: ["#e6f2f1", "#bff2c2"], locations: [0, 1], head: "#000000", text: "#5a615c", acc: "#006edb" },



  // auto: Device.isUsingDarkAppearance()
  //   ? {
  //           colors: [
  //       "#E1F5FE", // Very light sky blue
  //       "#B3E5FC", // Soft cyan
  //       "#81D4FA", // True sky blue
  //       "#4FC3F7", // Deeper cyan
  //       "#29B6F6"  // iOS-like vibrant blue
  //     ],
  //     locations: [0.0, 0.25, 0.5, 0.75, 1.0],
  //     head: "#000000",        // dark title/icon
  //     text: "#32555f",         // bluish-gray text
  //     acc: "#007AFF"          // standard iOS accent blue

  //     // colors: ["#000244", "#000233", "#000000"],
  //     // locations: [0, 0.5, 1],
  //     // head: "#ffffff", text: "#909692", acc: "#ffffff"
  //   }
  //   : {
  //           colors: ["#000244", "#000233", "#000000"],
  //     locations: [0, 0.5, 1],
  //     head: "#ffffff", text: "#909692", acc: "#ffffff"

  //     // colors: [
  //     //   "#E1F5FE", // Very light sky blue
  //     //   "#B3E5FC", // Soft cyan
  //     //   "#81D4FA", // True sky blue
  //     //   "#4FC3F7", // Deeper cyan
  //     //   "#29B6F6"  // iOS-like vibrant blue
  //     // ],
  //     // locations: [0.0, 0.25, 0.5, 0.75, 1.0],
  //     // head: "#000000",        // dark title/icon
  //     // text: "#32555f",         // bluish-gray text
  //     // acc: "#007AFF"          // standard iOS accent blue
  //   },


  blue: {
    // colors: ["#0d1117", "#1E2838", "#1f6feb"],
    // locations: [1.0, 0.5, 0.0],
    // head: "#ffffff", text: "#c0c0c0", acc: "#58a6ff"
    colors: ["#0A0C1C", "#121C3C", "#263B73"],
    locations: [0, 0.5, 1],
    head: "#ffffff",
    text: "#c0c0c0",
    acc: "#8ac7ff"

  },
  gray: {
    colors: [
      "#202631", // Cloudy navy gray
      "#2D3440", // Muted slate
      "#3C4454", // Blue-gray storm cloud
      "#525D6F", // Electric gray blue
      "#7A8699"  // Lighter edge storm sky
    ],
    locations: [0.0, 0.25, 0.5, 0.75, 1.0],
    head: "#EAEAEA",       // soft lightning white
    text: "#C7CCD5",       // light gray
    acc: "#8AB4F8"         // stormy blue accent

  },
  night: {
    colors: [
      "#000000", // Pure black
      "#04050A", // Subtle hint of navy
      "#0A0F1A", // Faint cool midnight
      "#111827"  // Deep twilight blue-gray
    ],
    locations: [0.0, 0.4, 0.75, 1.0],
    head: "#ffffff",        // bright title/icon
    text: "#B0B8C0",        // soft gray text
    acc: "#42A5F5"
  },
  day: {
    colors: [
      "#E1F5FE", // Very light sky blue
      "#B3E5FC", // Soft cyan
      "#81D4FA", // True sky blue
      "#4FC3F7", // Deeper cyan
      "#29B6F6"  // iOS-like vibrant blue
    ],
    locations: [0.0, 0.25, 0.5, 0.75, 1.0],
    head: "#000000",        // dark title/icon
    text: "#32555f",         // bluish-gray text
    acc: "#007AFF"          // standard iOS accent blue

  },

  gitgreen: {
    colors: ["#defefa", "#bfffd1"],
    locations: [0, 1],
    head: "#000000", text: "#5a615c", acc: "#000000"
  },
  green: {
    colors: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
    locations: [0.0, 0.25, 0.5, 0.75, 1.0],
    head: "#0a0e27", // 0a0e27
    text: "#000000",
    acc: "#216e39"
  },
  indigo: {
    colors: ["#000244", "#000233", "#000000"],
    locations: [0, 0.5, 1],
    head: "#ffffff", text: "#909692", acc: "#ffffff"
  },
  dark: {
    colors: ["#101411", "#101411"],
    locations: [0, 1],
    head: "#ffffff", text: "#909692", acc: "#3094ff"
  },
  light: {
    colors: ["#ffffff", "#ffffff"],
    locations: [0, 1],
    head: "#000000", text: "#5a615c", acc: "#006edb"
  }
};

// const heatmapThemes = {

//   auto: Device.isUsingDarkAppearance()
//     ? {
//       bg: ["#0d1117", "#0d1117", "#0d1117"],
//       text: "#ffffff",
//       accent: "#56d364",
//       box: ["#2e2f37", "#196c2e", "#196c2e", "#2ea043", "#56d364"]
//     }
//     : {
//       bg: ["#ffffff", "#ffffff", "#ffffff"],
//       text: "#000000",
//       // accent: "#A0A0A0",
//       accent: size === "small" ? "#A0A0A0" : "#116329",
//       box: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"]

//     },
//   light: {
//     bg: ["#ffffff", "#ffffff", "#ffffff"],
//     text: "#000000",
//     // accent: "#A0A0A0",
//     accent: size === "small" ? "#A0A0A0" : "#116329",
//     box: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"]
//   },
//   dark: {
//     bg: ["#0d1117", "#0d1117", "#0d1117"],
//     text: "#ffffff",
//     accent: "#56d364",
//     box: ["#2e2f37", "#196c2e", "#196c2e", "#2ea043", "#56d364"]
//   },
//   red: {
//     bg: ["#1e1e1e", "#1e1e1e", "#1e1e1e"],
//     text: "#ffffff",
//     accent: "#fd4c56",
//     box: ["#3a2e30", "#5f2f31", "#ad3b39", "#ae3c3c", "#fd4c56"]
//   },
//   green: {
//     bg: ["#ebedf0", "#9be9a8", "#40c463"],
//     text: "#0a0e27",
//     accent: "#216e39",
//     box: ["#CACACA", "#9be9a8", "#40c463", "#30a14e", "#216e39"]
//   }
// };

const heatmapThemes = {
  auto: Device.isUsingDarkAppearance()
    ? {
      bg: ["#0d1117", "#0d1117", "#0d1117"],
      text: "#ffffff",
      accent: "#56d364",
      box: ["#2e2f37", "#196c2e", "#196c2e", "#2ea043", "#56d364"]
    }
    : {
      bg: ["#ffffff", "#ffffff", "#ffffff"],
      text: "#000000",
      accent: size === "small" ? "#A0A0A0" : "#116329",
      box: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"]
    },
  light: {
    bg: ["#ffffff", "#ffffff", "#ffffff"],
    text: "#000000",
    accent: size === "small" ? "#A0A0A0" : "#116329",
    box: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"]
  },
  dark: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#ffffff",
    accent: "#56d364",
    box: ["#2e2f37", "#196c2e", "#196c2e", "#2ea043", "#56d364"]
  },
  red: {
    bg: ["#1e1e1e", "#1e1e1e", "#1e1e1e"],
    text: "#ffffff",
    accent: "#fd4c56",
    box: ["#3a2e30", "#5f2f31", "#ad3b39", "#ae3c3c", "#fd4c56"]
  },
  green: {
    bg: ["#ebedf0", "#9be9a8", "#40c463"],
    text: "#0a0e27",
    accent: "#216e39",
    box: ["#CACACA", "#9be9a8", "#40c463", "#30a14e", "#216e39"]
  },
  // New themes added below
  forestCalm: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#e9f5db",
    accent: "#95d5b2",
    box: ["#0d1b1e", "#1b4332", "#2d6a4f", "#52b788", "#95d5b2"]
  },
  forestCanopy: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#f4a261",
    accent: "#80ffdb",
    box: ["#0d1b1e", "#1d3a3f", "#3a7d44", "#57cc99", "#80ffdb"]
  },
  cyberPurple: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#ffffff",
    accent: "#c77dff",
    box: ["#1a1a2e", "#4b0082", "#6a0dad", "#9b59b6", "#c77dff"]
  },
  sunsetGold: {
    bg: ["#000000", "#000000", "#000000"],
    text: "#ffffff",
    accent: "#fcd34d",
    box: ["#1a1a1a", "#a05a2c", "#e76f51", "#f4a261", "#fcd34d"]
  },
  nordBlueV1: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#00bfff",
    accent: "#ffd700",
    box: ["#1a1a2e", "#113f67", "#1c7293", "#00bfff", "#ffd700"]
  },
  nordBlueV2: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#c9d1d9",
    accent: "#43D0FF",
    box: ["#1a1a2e", "#113f67", "#1c7293", "#0086B3", "#43D0FF", "#ffd700"]
  },
  sunsetDusk: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#f9c74f",
    accent: "#ff8e9e",
    box: ["#1e1e2e", "#42275a", "#734b6d", "#b06ab3", "#ff8e9e"]
  },
  earthyWarm: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#7fb069",
    accent: "#fae588",
    box: ["#1a120b", "#3c2a21", "#9a5b13", "#d4a017", "#fae588"]
  },
  arcticIce: {
    bg: ["#0d1117", "#0d1117", "#0d1117"],
    text: "#ff6d00",
    accent: "#e0e1dd",
    box: ["#050505", "#1b263b", "#415a77", "#778da9", "#e0e1dd"]
  }
};


// ── House style (shared by every widget in this repo; only the accent changes) ──
// The "house" theme is the default. It follows the phone's light or dark mode.
const ACCENT = { dark: "#BF5AF2", light: "#8944AB" };
const dyn = (light, dark) => Color.dynamic(new Color(light), new Color(dark));
const HS = {
  accent: dyn(ACCENT.light, ACCENT.dark),
  text: dyn("#000000", "#FFFFFF"),
  secondary: dyn("#6C6C70", "#98989F"),
  track: dyn("#E5E5EA", "#2C2C2E"),
  pad: 16,
  eyebrow: Font.semiboldSystemFont(11),
  title: Font.semiboldSystemFont(15),
  body: Font.mediumSystemFont(13),
  caption: Font.mediumSystemFont(11),
  hero: Font.boldSystemFont(44),
  heroLong: Font.boldSystemFont(34),
  unit: Font.semiboldSystemFont(15),
};

themePresets.house = {
  colors: [dyn("#FFFFFF", "#1C1C1E"), dyn("#F2F2F7", "#0A0A0A")],
  locations: [0, 1],
  head: HS.text,
  text: HS.secondary,
  acc: HS.accent,
};
heatmapThemes.house = {
  bg: [dyn("#FFFFFF", "#1C1C1E"), dyn("#F8F8FA", "#131315"), dyn("#F2F2F7", "#0A0A0A")],
  text: HS.secondary,
  accent: HS.accent,
  box: [dyn("#EBEBF0", "#2C2C2E"), dyn("#E3C7F5", "#4B2A63"), dyn("#C99AEB", "#6E3A90"), dyn("#A066D3", "#9A4CC8"), dyn("#8944AB", "#BF5AF2")],
};
// "auto" used Device.isUsingDarkAppearance(), which doesn't work in widgets.
// It now means the house theme, which switches with light and dark mode.
themePresets.auto = themePresets.house;
heatmapThemes.auto = heatmapThemes.house;

// Theme values are hex strings, except the house theme's, which are Colors already.
function themeColor(value) {
  return value instanceof Color ? value : new Color(value);
}

function hsText(stack, value, font, color, lines) {
  const t = stack.addText(String(value));
  t.font = font;
  t.textColor = color || HS.text;
  if (lines) t.lineLimit = lines;
  return t;
}

// Big number with a small unit after it.
function hsHero(stack, value, unit, color, unitColor, font) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.bottomAlignContent();
  const v = hsText(row, value, font || HS.hero, color, 1);
  v.minimumScaleFactor = 0.5;
  if (unit) {
    row.addSpacer(4);
    const u = row.addStack();
    u.setPadding(0, 0, 6, 0);
    hsText(u, unit, HS.unit, unitColor, 1);
  }
  return row;
}

// Eyebrow label on the left; on the right the GitHub mark or a caption.
function hsHeader(stack, label, color, logoImg, right, rightColor) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  // "@handle" keeps its own case; other labels are upper case like every house-style eyebrow.
  const name = String(label);
  const l = hsText(row, name.startsWith("@") ? name : name.toUpperCase(), HS.eyebrow, color, 1);
  l.minimumScaleFactor = 0.7;
  row.addSpacer();
  if (right) hsText(row, right, HS.caption, rightColor, 1);
  else if (logoImg) {
    const img = row.addImage(logoImg);
    img.imageSize = new Size(16, 16);
    img.tintColor = color;
  }
  return row;
}

const langColors = {
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Java: "#b07219",
  PHP: "#4F5D95",
  HTML: "#e34c26",
  CSS: "#563d7c",
  TypeScript: "#2b7489",
  C: "#555555",
  "C++": "#f34b7d",
  "C#": "#178600",
  Go: "#00ADD8",
  Ruby: "#701516",
  Shell: "#89e051",
  Swift: "#ffac45",
  Kotlin: "#A97BFF",
  Rust: "#dea584",
  Dart: "#00B4AB"
};


// Cache configuration
const CACHE_DIR = ".cache";
const CACHE_FILE = "github_stats_cache.json";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// Cache management class
class CacheManager {
  constructor() {
    this.fm = FileManager.iCloud();
    this.cacheDir = this.fm.joinPath(this.fm.documentsDirectory(), CACHE_DIR);
    this.cacheFile = this.fm.joinPath(this.cacheDir, CACHE_FILE);
    console.log(`Cache directory path: ${this.cacheDir}`);
    console.log(`Cache file path: ${this.cacheFile}`);
    this.ensureCacheDir();
  }

  ensureCacheDir() {
    try {
      if (!this.fm.fileExists(this.cacheDir)) {
        console.log("Creating cache directory...");
        this.fm.createDirectory(this.cacheDir, true);
        console.log("Cache directory created successfully");
      } else {
        console.log("Cache directory already exists");
      }
    } catch (error) {
      console.error("Failed to create cache directory:", error);
    }
  }

  async saveCache(data) {
    try {
      console.log(`Attempting to save cache with data: ${Object.keys(data).join(', ')}`);
      
      // Ensure directory exists before writing
      this.ensureCacheDir();
      
      const cacheData = {
        timestamp: Date.now(),
        data: data
      };
      
      const jsonString = JSON.stringify(cacheData, null, 2);
      console.log(`Writing cache data, size: ${jsonString.length} characters`);
      
      this.fm.writeString(this.cacheFile, jsonString);
      
      // Download from iCloud to ensure it's available
      if (this.fm.fileExists(this.cacheFile)) {
        await this.fm.downloadFileFromiCloud(this.cacheFile);
        const fileSize = this.fm.fileSize(this.cacheFile);
        console.log(`Cache saved successfully! File size: ${fileSize} bytes`);
        
        // Also log the actual file location for verification
        console.log(`Cache file created at: ${this.cacheFile}`);
        
        // List files in cache directory to verify
        const cacheContents = this.fm.listContents(this.cacheDir);
        console.log(`Cache directory contents: ${cacheContents.join(', ')}`);
      } else {
        console.error("Cache file was not created!");
      }
    } catch (error) {
      console.error("Failed to save cache:", error);
      console.error(`Error details: ${error.message}`);
    }
  }

  async loadCache() {
    try {
      if (!this.fm.fileExists(this.cacheFile)) {
        console.log("No cache file found");
        return null;
      }

      // Download from iCloud first
      await this.fm.downloadFileFromiCloud(this.cacheFile);
      const cacheContent = this.fm.readString(this.cacheFile);
      const cacheData = JSON.parse(cacheContent);
      
      // Check if cache is still valid (within 24 hours)
      const isValid = (Date.now() - cacheData.timestamp) < CACHE_DURATION;
      
      if (!isValid) {
        console.log("Cache expired");
        return null;
      }

      console.log("Cache loaded successfully");
      return cacheData.data;
    } catch (error) {
      console.error("Failed to load cache:", error);
      return null;
    }
  }

  isCacheValid() {
    try {
      if (!this.fm.fileExists(this.cacheFile)) return false;
      
      const cacheContent = this.fm.readString(this.cacheFile);
      const cacheData = JSON.parse(cacheContent);
      
      return (Date.now() - cacheData.timestamp) < CACHE_DURATION;
    } catch (error) {
      return false;
    }
  }
}

// Initialize cache manager
const cacheManager = new CacheManager();

// Helper function to check internet connectivity
async function isOnline() {
  try {
    const req = new Request("https://www.google.com");
    req.timeoutInterval = 5; // 5 second timeout
    await req.load();
    return true;
  } catch (error) {
    console.log("No internet connection detected");
    return false;
  }
}

// console.log(token);

const rawParam = args.widgetParameter || "";

// const rawParam = args.widgetParameter || "rushhiii/Scriptable-IOSWidgets,prs";
// const rawParam = args.widgetParameter || "heatmap,forestCalm";
// const parts = rawParam.toLowerCase().split(",").map(s => s.trim());
const parts = rawParam.split(",").map(s => s.trim());

// With this improved version:
let isHeatmap = parts.includes("heatmap");
let repoPath = "";
let statType = "";
let themeParam = "";

// First pass - look for stat type and repo path
for (let part of parts) {
  if (part === "heatmap") continue;

  if (["stars", "commits", "views", "currstreak", "contributions", "allcommits", "repos", "longstreak", "followers", "following", "issues", "prs"].includes(part)) {
    statType = part;
  } else if (part.includes("/")) {
    repoPath = part;
  }
}

// Second pass - look for theme (prioritize heatmap themes if in heatmap mode)
for (let part of parts) {
  if (part === "heatmap") continue;

  if (isHeatmap && heatmapThemes[part]) {
    themeParam = part;
    break;
  } else if (!isHeatmap && themePresets[part]) {
    themeParam = part;
    break;
  }
}

// Default theme if none specified
if (!themeParam) {
  themeParam = "house";
}

// If heatmap and no valid theme found, default to "auto"
// if (isHeatmap && !heatmapThemes.hasOwnProperty(themeParam)) {
//   themeParam = "auto";
// }
// // If not heatmap and no valid theme found, default to "auto"
// if (!isHeatmap && !themePresets.hasOwnProperty(themeParam)) {
//   themeParam = "auto";
// }

// const themeParam = parts.find(p => p in themePresets) || "auto";


const UI = {
  small: { font: 12, headfont: 24, lineSpacing: 4, logo: 26, pad: 10 },
  medium: { font: 13, headfont: 24, lineSpacing: 5, logo: 38, pad: 14 },
  large: { font: 14, headfont: 26, lineSpacing: 6, logo: 55, pad: 16 }
}[size];

const now = new Date();
const year = now.getFullYear();
const shortyearLabel = `${year.toString().slice(-2)}`;
const thisYearStart = new Date(year, 0, 1).toISOString();
const today = now.toISOString();


// Heatmap-only themes have no stats colors; the house theme covers those parts.
const selectedTheme = themePresets[themeParam] || themePresets.house;
// const selectedTheme =
//   isHeatmap
//     ? (themeParam in heatmapThemes ? heatmapThemes[themeParam] : heatmapThemes.auto)
//     : (themeParam in themePresets ? themePresets[themeParam] : themePresets.auto);

// const selectedTheme = themePresets[themeParam.toLowerCase()] || themePresets.auto;

function getHeatmapColor(count) {
  const boxes = heatmapThemes[themeParam].box;
  if (count === 0) return themeColor(boxes[0]);
  if (count >= 20) return themeColor(boxes[4]);
  if (count >= 10) return themeColor(boxes[3]);
  if (count >= 5) return themeColor(boxes[2]);
  if (count >= 1) return themeColor(boxes[1]);
  return themeColor(boxes[0]);
}

// function createGradientBackground() {
//   // const colors = heatmapThemes[themeParam]?.bg || heatmapThemes.dark.bg;
//   const theme = heatmapThemes[themeParam].bg;
//   const gradient = new LinearGradient();
//   // gradient.colors = colors.map(c => new Color(c));
//   // gradient.colors = heatmapThemes.themeParam.bg.map(c => new Color(c));
//   gradient.colors = theme.map(c => new Color(c));
//   // gradient.locations = [1.0, 0.5, 0.0];
//   gradient.locations = [0.0, 0.5, 1.0];
//   return gradient;
// }

function createGradientBackground() {
  const theme = heatmapThemes[themeParam];
  const gradient = new LinearGradient();
  gradient.colors = theme.bg.map(themeColor);
  gradient.locations = [0.0, 0.5, 1.0];
  return gradient;
}



function makeGradient(theme) {
  const g = new LinearGradient();
  g.colors = theme.colors.map(themeColor);
  g.locations = theme.locations;
  return g;
}


// Dates for yearly contributions
// const now = new Date();
// const year = new Date().getFullYear();
// const shortyearLabel = `${year.toString().slice(-2)}`; // e.g., "25'"

// const thisYearStart = new Date(now.getFullYear(), 0, 1).toISOString();
// const today = now.toISOString();

// === GRAPHQL Query ===
const graphQLQuery = `
{
  user(login: "${username}") {
    contributionsThisYear: contributionsCollection(from: "${thisYearStart}", to: "${today}") {
      totalCommitContributions
    }
    contributionsAllTime: contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
    pullRequests(states: [OPEN, MERGED, CLOSED]) { totalCount }
    issues(states: [OPEN, CLOSED]) { totalCount }
    repositories(first: 100, isFork: false) {
      nodes {
        stargazerCount
        defaultBranchRef {
          target {
            ... on Commit {
              history { totalCount }
            }
          }
        }
      }
    }
  }
}`;
async function fetchGraphQLStats() {
  const online = await isOnline();
  
  // If offline, use cache immediately
  if (!online) {
    console.log("Offline mode - loading GraphQL stats from cache");
    const cachedData = await cacheManager.loadCache();
    if (cachedData && cachedData.ghStats) {
      console.log("✅ Using cached GraphQL stats (offline)");
      return cachedData.ghStats;
    }
    throw new Error("No internet connection and no valid cache available");
  }
  
  // If online, try to fetch fresh data
  try {
    console.log("🌐 Online mode - fetching fresh GraphQL stats");
    const req = new Request("https://api.github.com/graphql");
    req.method = "POST";
    req.headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    };
    req.body = JSON.stringify({ query: graphQLQuery });

    const json = await req.loadJSON();
    const user = json.data.user;

    const commits2025 = user.contributionsThisYear.totalCommitContributions;
    const totalContributions = user.contributionsAllTime.contributionCalendar.totalContributions;
    const totalPRs = user.pullRequests.totalCount;
    const totalIssues = user.issues.totalCount;
    const totalCommits = user.repositories.nodes.reduce((sum, repo) =>
      sum + (repo.defaultBranchRef?.target?.history?.totalCount || 0), 0);
    const totalStars = user.repositories.nodes.reduce((sum, repo) =>
      sum + (repo.stargazerCount || 0), 0);

    const allDays = user.contributionsAllTime.contributionCalendar.weeks.flatMap(w => w.contributionDays);
    const todayStr = new Date().toISOString().split("T")[0];

    let currentStreak = 0;
    for (let i = allDays.length - 1; i >= 0; i--) {
      const d = allDays[i];
      if (d.date === todayStr) continue;
      if (d.contributionCount > 0) currentStreak++;
      else break;
    }

    let longestStreak = 0, temp = 0;
    for (const d of allDays) {
      if (d.contributionCount > 0) {
        temp++;
        longestStreak = Math.max(temp, longestStreak);
      } else temp = 0;
    }

    const result = {
      commits2025,
      totalCommits,
      totalContributions,
      totalPRs,
      totalIssues,
      currentStreak,
      longestStreak,
      totalStars
    };

    console.log("✅ Fresh GraphQL stats fetched successfully");
    return result;
  } catch (error) {
    console.error("❌ Failed to fetch GraphQL stats:", error);
    // Try cache as fallback
    const cachedData = await cacheManager.loadCache();
    if (cachedData && cachedData.ghStats) {
      console.log("✅ Using cached GraphQL stats as fallback");
      return cachedData.ghStats;
    }
    throw error;
  }
}

async function fetchUserInfo() {
  const online = await isOnline();
  
  // If offline, use cache immediately
  if (!online) {
    console.log("Offline mode - loading user info from cache");
    const cachedData = await cacheManager.loadCache();
    if (cachedData && cachedData.userInfo) {
      console.log("✅ Using cached user info (offline)");
      return cachedData.userInfo;
    }
    throw new Error("No internet connection and no valid cache available");
  }
  
  // If online, try to fetch fresh data
  try {
    console.log("🌐 Online mode - fetching fresh user info");
    const req = new Request(`https://api.github.com/users/${username}`);
    req.headers = { Authorization: `Bearer ${token}` };
    const result = await req.loadJSON();
    console.log("✅ Fresh user info fetched successfully");
    return result;
  } catch (error) {
    console.error("❌ Failed to fetch user info:", error);
    const cachedData = await cacheManager.loadCache();
    if (cachedData && cachedData.userInfo) {
      console.log("✅ Using cached user info as fallback");
      return cachedData.userInfo;
    }
    throw error;
  }
}

// async function fetchTopLanguage() {
//   const req = new Request(`https://api.github.com/users/${username}/repos?per_page=100`);
//   req.headers = { Authorization: `Bearer ${token}` };
//   const data = await req.loadJSON();
//   const langCount = {};
//   for (let repo of data) {
//     const lang = repo.language;
//     if (lang) langCount[lang] = (langCount[lang] || 0) + 1;
//   }
//   return Object.entries(langCount).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
// }

// fetchTopLanguagesShortform
// async function fetchTopLanguage(limit = 8) {
//   const req = new Request(`https://api.github.com/users/${username}/repos?per_page=100`);
//   req.headers = { Authorization: `Bearer ${token}` };
//   const data = await req.loadJSON();

//   const langCount = {};
//   let total = 0;

//   for (let repo of data) {
//     const lang = repo.language;
//     if (lang) {
//       langCount[lang] = (langCount[lang] || 0) + 1;
//       total++;
//     }
//   }

//   // Sort and keep top N
//   const topLangs = Object.entries(langCount)
//     .sort((a, b) => b[1] - a[1])
//     .slice(0, limit);

//   // Shortform map
//   const shortMap = {
//     JavaScript: "JS",
//     TypeScript: "TS",
//     Python: "PY",
//     Java: "JAVA",
//     C: "C",
//     "C++": "CPP",
//     "C#": "CS",
//     HTML: "HTML",
//     CSS: "CSS",
//     PHP: "PHP",
//     Ruby: "RB",
//     Shell: "SH",
//     Go: "GO",
//     Kotlin: "KT",
//     Swift: "SW",
//     Rust: "RS",
//   };

//   // Format
//   return topLangs.map(([lang, count]) => {
//     const short = shortMap[lang] || lang.slice(0, 3).toUpperCase();
//     const percent = ((count / total) * 100).toFixed(0);
//     return `${short} ${percent}%`;
//   }).join(" | ");
// }

async function fetchTopLanguage(limit = 12) {
  const online = await isOnline();
  
  // If offline, use cache immediately
  if (!online) {
    console.log("Offline mode - loading top languages from cache");
    const cachedData = await cacheManager.loadCache();
    if (cachedData && cachedData.topLanguages) {
      console.log("✅ Using cached top languages (offline)");
      return cachedData.topLanguages;
    }
    throw new Error("No internet connection and no valid cache available");
  }
  
  // If online, try to fetch fresh data
  try {
    console.log("🌐 Online mode - fetching fresh top languages");
    let allRepos = [];
    let page = 1;
    let hasMore = true;
    
    while (hasMore) {
      const req = new Request(`https://api.github.com/user/repos?type=all&per_page=100&page=${page}`);
      req.headers = { Authorization: `Bearer ${token}` };
      const data = await req.loadJSON();
      
      if (data.length === 0) {
        hasMore = false;
      } else {
        allRepos = allRepos.concat(data);
        page++;
        if (page > 10) hasMore = false;
      }
    }

    const langCount = {};
    let total = 0;

    for (let repo of allRepos) {
      const lang = repo.language;
      if (lang) {
        langCount[lang] = (langCount[lang] || 0) + 1;
        total++;
      }
    }

    const shortMap = {
      JavaScript: "JS", TypeScript: "TS", Python: "PY", Java: "JAVA",
      C: "C", "C++": "CPP", "C#": "CS", HTML: "HTML", CSS: "CSS",
      PHP: "PHP", Ruby: "RB", Shell: "SH", Go: "GO", Kotlin: "KT",
      Swift: "SW", Rust: "RS", Dart: "DART"
    };

    const result = Object.entries(langCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([lang, count]) => {
        const short = shortMap[lang] || lang.slice(0, 3).toUpperCase();
        const percent = ((count / total) * 100).toFixed(2) + "%";
        return [short, percent, lang]; // ← return full info
      });

    console.log("✅ Fresh top languages fetched successfully");
    return result;
  } catch (error) {
    console.error("❌ Failed to fetch top languages:", error);
    const cachedData = await cacheManager.loadCache();
    if (cachedData && cachedData.topLanguages) {
      console.log("✅ Using cached top languages as fallback");
      return cachedData.topLanguages;
    }
    throw error;
  }
}


// async function fetchRepoStat(repoPath, statType) {

//   const baseUrl = `https://api.github.com/repos/${repoPath}`;
//   const headers = { Authorization: `Bearer ${token}` };

//   const req = new Request(baseUrl);
//   req.headers = headers;
//   const json = await req.loadJSON();
//   const ghStats = await fetchGraphQLStats();
//   const userInfo = await fetchUserInfo();


//   let statValue = 0;
//   let type = "";
//   if (statType === "stars") {
//     statValue = json.stargazers_count;
//     type = stars;
//   } else if (statType === "commits") {
//     // const commitsReq = new Request(`${baseUrl}/commits?per_page=1`);
//     // commitsReq.headers = headers;
//     // const commits = await commitsReq.loadJSON();
//     // const link = commitsReq.response.headers["link"];
//     // const lastPage = link?.match(/&page=(\d+)>; rel="last"/)?.[1];
//     // statValue = lastPage ? parseInt(lastPage) : commits.length;

//     statValue = ghStats.commits2025;
//     type = `${year} commits`;
//   } else if (statType === "views") {
//     const viewsReq = new Request(`${baseUrl}/traffic/views`);
//     viewsReq.headers = headers;
//     const views = await viewsReq.loadJSON();
//     statValue = views.count || 0;
//     type = "views";
//   } else if (statType === "currstreak") {
//     statValue = ghStats.currentStreak;
//     type = "current streak";
//   } else if (statType === "contributions") {
//     statValue = ghStats.totalContributions;
//     type = "contributions";
//   } else if (statType === "allcommits") {
//     statValue = ghStats.totalCommits;
//     type = "total commits";
//   } else if (statType === "repos") {
//     statValue = userInfo.public_repos;
//     type = "repos";
//   } else if (statType === "longstreak") {
//     statValue = ghStats.longestStreak;
//     type = "longest streak";
//   } else if (statType === "followers") {
//     statValue = userInfo.followers;
//     type = "Followers";
//   } else if (statType === "following") {
//     statValue = userInfo.following;
//     type = "Following";
//   } else if (statType === "prs") {
//     statValue = ghStats.totalPRs;
//     type = "PRs";
//   } else if (statType === "issues") {
//     statValue = ghStats.totalIssues;
//     type = "Total Issues";
//   }

//   return {
//     name: json.name,
//     statValue,
//     url: json.html_url,
//     type
//   };
// }

async function fetchRepoStat(repoPath, statType) {
  let json = {};
  let repoName = "";
  let repoUrl = "";

  if (repoPath) {
    const req = new Request(`https://api.github.com/repos/${repoPath}`);
    req.headers = { Authorization: `Bearer ${token}` };
    json = await req.loadJSON();
    repoName = json?.name || repoPath.split("/")[1];
    repoUrl = json?.html_url || `https://github.com/${repoPath}`;
  }

  const ghStats = await fetchGraphQLStats();
  // console.log(ghStats);
  // console.log("currentStreak:", ghStats?.currentStreak);

  const userInfo = await fetchUserInfo();

  // fallback display name
  const title = repoPath ? repoName : username;
  const link = repoPath ? repoUrl : `https://github.com/${username}`;

  // let value = 0;
  // let label = "";


  let statValue = 0;
  let type = "";
  if (statType === "stars") {
    statValue = json.stargazers_count;
    type = "stars";
  } else if (statType === "commits") {
    // const commitsReq = new Request(`${repoUrl}/commits?per_page=1`);
    // commitsReq.headers = headers;
    // const commits = await commitsReq.loadJSON();
    // const link = commitsReq.response.headers["link"];
    // const lastPage = link?.match(/&page=(\d+)>; rel="last"/)?.[1];
    // statValue = lastPage ? parseInt(lastPage) : commits.length;

    statValue = ghStats.commits2025;
    type = `${year} commits`;
  } else if (statType === "views") {
    // const viewsReq = new Request(`${repoUrl}/traffic/views`);
    // viewsReq.headers = headers;
    const viewsReq = new Request(`${baseUrl}/traffic/views`);
    viewsReq.headers = { Authorization: `Bearer ${token}` };

    const views = await viewsReq.loadJSON();
    statValue = views.count || 0;
    type = "views";
  } else if (statType === "currstreak") {
    statValue = ghStats.currentStreak;
    type = "current streak";
  } else if (statType === "contributions") {
    statValue = ghStats.totalContributions;
    type = "contributions";
  } else if (statType === "allcommits") {
    statValue = ghStats.totalCommits;
    type = "total commits";
  } else if (statType === "repos") {
    statValue = userInfo.public_repos;
    type = "repos";
  } else if (statType === "longstreak") {
    statValue = ghStats.longestStreak;
    type = "longest streak";
  } else if (statType === "followers") {
    statValue = userInfo.followers;
    type = "Followers";
  } else if (statType === "following") {
    statValue = userInfo.following;
    type = "Following";
  } else if (statType === "prs") {
    statValue = ghStats.totalPRs;
    type = "PRs";
  } else if (statType === "issues") {
    statValue = ghStats.totalIssues;
    type = "Total Issues";
  }

  // switch (statType) {
  //   case "views":
  //     value = json?.views?.count || 0;
  //     label = "Views";
  //     break;
  //   case "stars":
  //     value = json?.stargazers_count || 0;
  //     label = "Stars";
  //     break;
  //   case "commits":
  //     value = ghStats?.commits2025 || 0;
  //     label = "Commits";
  //     break;
  //   case "allcommits":
  //     value = ghStats?.totalCommits || 0;
  //     label = "Total Commits";
  //     break;
  //   case "currstreak":
  //     value = ghStats?.currentStreak || 0;
  //     label = "Current Streak";
  //     break;
  //   case "longstreak":
  //     value = ghStats?.longestStreak || 0;
  //     label = "Longest Streak";
  //     break;
  //   case "contributions":
  //     value = ghStats?.totalContributions || 0;
  //     label = "Contributions";
  //     break;
  //   case "repos":
  //     value = userInfo?.public_repos || 0;
  //     label = "Repositories";
  //     break;
  //   case "followers":
  //     value = userInfo?.followers || 0;
  //     label = "Followers";
  //     break;
  //   case "following":
  //     value = userInfo?.following || 0;
  //     label = "Following";
  //     break;
  //   case "issues":
  //     value = ghStats?.totalIssues || 0;
  //     label = "Issues";
  //     break;
  //   case "prs":
  //     value = ghStats?.totalPRs || 0;
  //     label = "Pull Requests";
  //     break;
  //   default:
  //     value = 0;
  //     label = "Unknown";
  // }

  // return { label, value, title, link };
  return {
    name: json.name,
    statValue,
    url: json.html_url,
    type
  };
}



// async function fetchHeatmapData() {
//   const now = new Date();
//   const fromDate = new Date(now);
//   fromDate.setDate(now.getDate() - 133);

//   const query = `{
//     user(login: "${username}") {
//       contributionsCollection(from: "${fromDate.toISOString()}", to: "${now.toISOString()}") {
//         totalCommitContributions
//         contributionCalendar {
//           totalContributions
//           weeks {
//             contributionDays {
//               contributionCount
//               date
//             }
//           }
//         }
//       }
//     }
//   }`;

//   const req = new Request("https://api.github.com/graphql");
//   req.method = "POST";
//   req.headers = {
//     Authorization: `Bearer ${token}`,
//     "Content-Type": "application/json"
//   };
//   req.body = JSON.stringify({ query });

//   const json = await req.loadJSON();
//   return json.data.user.contributionsCollection;
// }

async function fetchHeatmapData() {
  const online = await isOnline();
  
  // If offline, use cache immediately
  if (!online) {
    console.log("Offline mode - loading heatmap data from cache");
    const cachedData = await cacheManager.loadCache();
    if (cachedData && cachedData.heatmapData) {
      console.log("✅ Using cached heatmap data (offline)");
      return cachedData.heatmapData;
    }
    throw new Error("No internet connection and no valid cache available");
  }
  
  // If online, try to fetch fresh data
  try {
    console.log("🌐 Online mode - fetching fresh heatmap data");
    const now = new Date();
    const fromDate = new Date(now);
    fromDate.setDate(now.getDate() - 133); // ~19 weeks

    const query = `{
      user(login: "${username}") {
        contributionsCollection(from: "${fromDate.toISOString()}", to: "${now.toISOString()}") {
          totalCommitContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }`;

    const req = new Request("https://api.github.com/graphql");
    req.method = "POST";
    req.headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    };
    req.body = JSON.stringify({ query });

    const json = await req.loadJSON();
    const contribData = json.data.user.contributionsCollection;

    // calculate streak
    const allDays = contribData.contributionCalendar.weeks.flatMap(w => w.contributionDays);
    const todayStr = new Date().toISOString().split("T")[0];
    let currentStreak = 0;
    for (let i = allDays.length - 1; i >= 0; i--) {
      const d = allDays[i];
      if (d.date === todayStr) continue;
      if (d.contributionCount > 0) currentStreak++;
      else break;
    }

    const result = {
      ...contribData,
      currentStreak
    };

    console.log("✅ Fresh heatmap data fetched successfully");
    return result;
  } catch (error) {
    console.error("❌ Failed to fetch heatmap data:", error);
    const cachedData = await cacheManager.loadCache();
    if (cachedData && cachedData.heatmapData) {
      console.log("✅ Using cached heatmap data as fallback");
      return cachedData.heatmapData;
    }
    throw error;
  }
}

function calculateCurrentStreak(weeks) {
  const allDays = weeks.flatMap(w => w.contributionDays);
  const todayStr = new Date().toISOString().split("T")[0];

  let currentStreak = 0;
  for (let i = allDays.length - 1; i >= 0; i--) {
    const d = allDays[i];
    if (d.date === todayStr) continue;
    if (d.contributionCount > 0) currentStreak++;
    else break;
  }

  return currentStreak;
}

// Add error widget function
function createErrorWidget(message) {
  const widget = new ListWidget();
  widget.backgroundGradient = makeGradient(selectedTheme);
  widget.setPadding(HS.pad, HS.pad, HS.pad, HS.pad);
  const [title, ...rest] = String(message).split("\n");
  if (size.startsWith("accessory")) {
    hsText(widget, title, HS.caption, Color.white(), 3);
    return widget;
  }
  hsText(widget, HANDLE, HS.eyebrow, themeColor(selectedTheme.acc), 1);
  widget.addSpacer();
  hsText(widget, title, HS.title, themeColor(selectedTheme.head), 2);
  widget.addSpacer(4);
  const detail = rest.join(" ") || "Check your connection and the token in the Keychain. Tap to try again.";
  hsText(widget, detail, HS.caption, themeColor(selectedTheme.text), 3);
  widget.addSpacer();
  return widget;
}

// Loads heatmap data: fresh when online, else the cache. Returns { data, online }.
async function loadHeatmap() {
  const online = await isOnline();
  if (online) {
    try {
      const data = await fetchHeatmapData();
      const existingCache = await cacheManager.loadCache() || {};
      await cacheManager.saveCache({ ...existingCache, heatmapData: data, timestamp: Date.now() });
      return { data, online };
    } catch (error) {
      console.error("Failed to fetch heatmap data:", error);
    }
  }
  const cachedData = await cacheManager.loadCache();
  if (cachedData && cachedData.heatmapData) return { data: cachedData.heatmapData, online: false };
  throw new Error(online ? "Can't load your contributions" : "You're offline\nNo saved contributions yet. Tap to try again.");
}

// Contribution grid: one column per week, one cell per day.
function addHeatmapGrid(stack, weeks, box, gap) {
  const grid = stack.addStack();
  grid.layoutHorizontally();
  grid.spacing = gap;
  for (const week of weeks) {
    const col = grid.addStack();
    col.layoutVertically();
    col.spacing = gap;
    for (let d = 0; d < 7; d++) {
      const day = week.contributionDays[d];
      const cell = col.addStack();
      cell.size = new Size(box, box);
      cell.cornerRadius = Math.max(2, box / 5);
      cell.backgroundColor = day ? getHeatmapColor(day.contributionCount || 0) : new Color("#000000", 0);
    }
  }
  return grid;
}

// Heatmap, medium and large: streak on the left (medium) or on top (large), grid beside or below.
async function createHeatmapWidget() {
  try {
    const { data, online } = await loadHeatmap();
    const theme = heatmapThemes[themeParam];
    const accent = themeColor(theme.accent);
    const text = themeColor(theme.text);
    const head = theme === heatmapThemes.house ? HS.text : text;
    const weeks = data.contributionCalendar.weeks;
    const total = data.contributionCalendar.totalContributions;
    const streak = data.currentStreak;
    const caption = online
      ? `${formatNumber(total)} contributions · ${weeks.length} wks`
      : `Offline · ${formatNumber(total)} contributions`;

    const widget = new ListWidget();
    widget.backgroundGradient = createGradientBackground();
    widget.setPadding(HS.pad, HS.pad, HS.pad, HS.pad);
    widget.url = `https://github.com/${username}`;

    if (size === "large") {
      hsHeader(widget, HANDLE, accent, null, "GitHub", text);
      widget.addSpacer();
      hsHero(widget, streak, "day streak", head, text);
      widget.addSpacer(12);
      const row = widget.addStack();
      row.layoutHorizontally();
      row.addSpacer();
      addHeatmapGrid(row, weeks.slice(-19), 13, 4);
      row.addSpacer();
      widget.addSpacer(12);
      hsText(widget, caption, HS.caption, text, 1);
      return widget;
    }

    const row = widget.addStack();
    row.layoutHorizontally();
    const left = row.addStack();
    left.layoutVertically();
    left.size = new Size(116, 0);
    hsText(left, HANDLE, HS.eyebrow, accent, 1).minimumScaleFactor = 0.7;
    left.addSpacer();
    hsHero(left, streak, null, head, text);
    hsText(left, "day streak", HS.unit, text, 1);
    left.addSpacer();
    hsText(left, caption, HS.caption, text, 2);
    row.addSpacer();
    const right = row.addStack();
    right.layoutVertically();
    right.addSpacer();
    addHeatmapGrid(right, weeks.slice(-12), 14, 3);
    right.addSpacer();
    return widget;
  } catch (error) {
    console.error("Failed to create heatmap widget:", error);
    return createErrorWidget(error.message && error.message.includes("\n") ? error.message : "Can't load your contributions");
  }
}

// Heatmap, small: the last 9 weeks with the streak above.
async function createHeatmapSmallWidget() {
  try {
    const { data, online } = await loadHeatmap();
    const theme = heatmapThemes[themeParam];
    const accent = themeColor(theme.accent);
    const text = themeColor(theme.text);
    const widget = new ListWidget();
    widget.backgroundGradient = createGradientBackground();
    widget.setPadding(HS.pad, HS.pad, HS.pad, HS.pad);
    widget.url = `https://github.com/${username}`;
    hsHeader(widget, HANDLE, accent, null, `${data.currentStreak}-day streak`, text);
    widget.addSpacer();
    addHeatmapGrid(widget, data.contributionCalendar.weeks.slice(-9), 10, 3);
    widget.addSpacer();
    hsText(widget, online ? `${formatNumber(data.contributionCalendar.totalContributions)} contributions` : "Offline · saved data", HS.caption, text, 1);
    return widget;
  } catch (error) {
    console.error("Failed to create heatmap widget:", error);
    return createErrorWidget(error.message && error.message.includes("\n") ? error.message : "Can't load your contributions");
  }
}

// A small grid of labelled numbers.
function addStatGrid(stack, items, columns, headClr, textClr, colWidth) {
  for (let r = 0; r < Math.ceil(items.length / columns); r++) {
    const line = stack.addStack();
    line.layoutHorizontally();
    for (let c = 0; c < columns; c++) {
      const item = items[r * columns + c];
      const cell = line.addStack();
      cell.layoutVertically();
      cell.size = new Size(colWidth, 0);
      if (!item) continue;
      hsText(cell, item[0].toUpperCase(), HS.eyebrow, textClr, 1);
      hsText(cell, item[1], HS.title, headClr, 1);
    }
    if (r < Math.ceil(items.length / columns) - 1) stack.addSpacer(8);
  }
}

function renderSmallLayout(w, { userInfo, language, ghStats, repoStats, logoImg, headClr, textClr, accClr }, online) {
  if (repoStats) {
    hsHeader(w, repoPath ? repoStats.name : username, accClr, logoImg);
    w.addSpacer();
    hsHero(w, formatNumber(repoStats.statValue), null, headClr, textClr, HS.heroLong);
    w.addSpacer(4);
    hsText(w, repoStats.type, HS.caption, textClr, 1);
    return;
  }
  hsHeader(w, HANDLE, accClr, logoImg);
  w.addSpacer();
  hsHero(w, ghStats.currentStreak, "day streak", headClr, textClr);
  w.addSpacer(4);
  hsText(w, `${formatNumber(ghStats.commits2025)} commits in '${shortyearLabel}`, HS.caption, textClr, 1);
}

function renderMediumLayout(w, { userInfo, language, ghStats, logoImg, headClr, textClr, accClr }) {
  const row = w.addStack();
  row.layoutHorizontally();
  const left = row.addStack();
  left.layoutVertically();
  left.size = new Size(116, 0);
  hsText(left, HANDLE, HS.eyebrow, accClr, 1).minimumScaleFactor = 0.7;
  left.addSpacer();
  hsHero(left, ghStats.currentStreak, null, headClr, textClr);
  hsText(left, "day streak", HS.unit, textClr, 1);
  left.addSpacer();
  hsText(left, `Longest ${ghStats.longestStreak} days`, HS.caption, textClr, 1);
  row.addSpacer();
  const right = row.addStack();
  right.layoutVertically();
  right.addSpacer();
  addStatGrid(right, [
    ["Stars", formatNumber(ghStats.totalStars)],
    [`Commits '${shortyearLabel}`, formatNumber(ghStats.commits2025)],
    ["Repos", formatNumber(userInfo.public_repos)],
    ["Followers", formatNumber(userInfo.followers)],
    ["Pull requests", formatNumber(ghStats.totalPRs)],
    ["Issues", formatNumber(ghStats.totalIssues)],
  ], 2, headClr, textClr, 100);
  right.addSpacer();
}

function renderLargeLayout(w, { userInfo, language, ghStats, logoImg, headClr, textClr, accClr }) {
  hsHeader(w, HANDLE, accClr, logoImg);
  w.addSpacer();
  hsHero(w, ghStats.currentStreak, "day streak", headClr, textClr);
  hsText(w, `Longest ${ghStats.longestStreak} days · ${formatNumber(ghStats.totalContributions)} contributions`, HS.caption, textClr, 1);
  w.addSpacer(14);
  addStatGrid(w, [
    ["Stars", formatNumber(ghStats.totalStars)],
    [`Commits '${shortyearLabel}`, formatNumber(ghStats.commits2025)],
    ["All commits", formatNumber(ghStats.totalCommits)],
    ["Repos", formatNumber(userInfo.public_repos)],
    ["Followers", formatNumber(userInfo.followers)],
    ["Pull requests", formatNumber(ghStats.totalPRs)],
  ], 3, headClr, textClr, 110);
  w.addSpacer(14);

  const langs = (language || []).slice(0, 6);
  if (langs.length) {
    hsText(w, "TOP LANGUAGES", HS.eyebrow, textClr, 1);
    w.addSpacer(8);
    // One bar split by share; the remainder is the track.
    const barWidth = 332;
    const bar = w.addStack();
    bar.layoutHorizontally();
    bar.size = new Size(barWidth, 8);
    bar.cornerRadius = 4;
    bar.backgroundColor = HS.track;
    let used = 0;
    for (const [, percent, original] of langs) {
      const width = Math.floor(barWidth * (parseFloat(percent) || 0) / 100);
      if (width < 1 || used + width > barWidth) continue;
      const seg = bar.addStack();
      seg.size = new Size(width, 8);
      seg.backgroundColor = new Color(langColors[original] || "#8E8E93");
      used += width;
    }
    bar.addSpacer();
    w.addSpacer(8);
    const legend = w.addStack();
    legend.layoutHorizontally();
    for (let c = 0; c < 3; c++) {
      const col = legend.addStack();
      col.layoutVertically();
      col.size = new Size(110, 0);
      for (let r = 0; r < 2; r++) {
        const item = langs[c * 2 + r];
        if (!item) continue;
        const [short, percent, original] = item;
        const line = col.addStack();
        line.layoutHorizontally();
        line.centerAlignContent();
        hsText(line, "●", Font.systemFont(9), new Color(langColors[original] || "#8E8E93"), 1);
        line.addSpacer(4);
        hsText(line, `${short} ${Math.round(parseFloat(percent) || 0)}%`, HS.caption, headClr, 1);
        if (r === 0) col.addSpacer(4);
      }
    }
  }
  w.addSpacer();
}





// async function createHeatmapSmallWidget() {
//   const data = await fetchHeatmapData();
//   const weeks = data.contributionCalendar.weeks.slice(-7); // last 5 weeks
//   // const weeks = data.contributionCalendar.weeks.slice(-7).reverse();
//   const widget = new ListWidget();
//   widget.backgroundGradient = createGradientBackground();
//   widget.useDefaultPadding();
//   widget.addSpacer();

//   // === Header: Month + GitHub logo ===
//   const header = widget.addStack();
//   header.layoutHorizontally();
//   header.centerAlignContent();

//   const monthText = header.addText(`September`);
//   monthText.font = Font.semiboldSystemFont(UI.headfont - 6);
//   monthText.textColor = new Color(heatmapThemes[themeParam]?.text || "#ffffff");

//   header.addSpacer();

//   const logoImg = await new Request("https://i.imgur.com/MJzROGa.png").loadImage();
//   const logo = header.addImage(logoImg);
//   logo.imageSize = new Size(UI.logo - 1, UI.logo - 1);
//   logo.tintColor = new Color(heatmapThemes[themeParam].text);

//   widget.addSpacer(5);


//   // === Grid (7 columns for days, 5 rows for weeks) ===
// const days = ["S", "M", "T", "W", "T", "F", "S"];
// const displayWeeks = weeks;

// const grid = widget.addStack();
// grid.layoutHorizontally();
// grid.centerAlignContent();

// const boxSize = 18;
// const boxSpacing = 2;

// for (let d = 0; d < 7; d++) {
//   const col = grid.addStack();
//   col.layoutVertically();
//   col.spacing = boxSpacing;

//   // Add weekday initial at top of each column
//   const label = col.addText(days[d]);
//   label.font = Font.systemFont(UI.font - 2);
//   label.textColor = new Color(heatmapThemes[themeParam].accent);
//   label.centerAlignText();
//   // label.minimumScaleFactor = 0.7;

//   col.addSpacer(2);

//   // 5 weeks vertically
//   for (let w = 0; w < displayWeeks.length; w++) {
//     const day = displayWeeks[w]?.contributionDays[d];
//     const cell = col.addStack();
//     cell.size = new Size(boxSize, boxSize);
//     cell.backgroundColor = getHeatmapColor(day?.contributionCount || 0);
//     cell.cornerRadius = 2;
//   }

//   if (d < 6) grid.addSpacer(boxSpacing);
// }

//   widget.addSpacer();

//   return widget;
// }


function formatNumber(value) {
  value = parseInt(value);
  if (!value) return "0";
  if (value < 1000) return value.toString();
  const units = ["k", "m", "b", "t"];
  const order = Math.floor(Math.log10(value) / 3);
  const num = (value / Math.pow(1000, order)).toFixed(1).replace(/\.0$/, "");
  return num + units[order - 1];
}



async function createWidget() {
  // try {
    const online = await isOnline();
    let allData = {};

    if (online) {
      // When online, always try to fetch fresh data
      try {
        console.log("Fetching fresh data...");
        const userInfo = await fetchUserInfo();
        const language = await fetchTopLanguage();
        const ghStats = await fetchGraphQLStats();

        allData = { userInfo, language, ghStats };

        // Always save fresh data to cache when online
        console.log("Saving fresh data to cache...");
        console.log(`Data to cache - userInfo keys: ${Object.keys(userInfo).join(', ')}`);
        console.log(`Data to cache - language length: ${language.length}`);
        console.log(`Data to cache - ghStats keys: ${Object.keys(ghStats).join(', ')}`);
        
        await cacheManager.saveCache({
          userInfo,
          topLanguages: language,
          ghStats,
          timestamp: Date.now()
        });
        
        console.log("Fresh data cached successfully");
      } catch (error) {
        console.error("Failed to fetch fresh data:", error);
        // Try to load from cache as fallback
        const cachedData = await cacheManager.loadCache();
        if (cachedData) {
          allData = {
            userInfo: cachedData.userInfo,
            language: cachedData.topLanguages,
            ghStats: cachedData.ghStats
          };
          console.log("Using cached data as fallback");
        } else {
          throw error;
        }
      }
    } else {
      // When offline, try to load from cache
      console.log("Offline mode - loading from cache...");
      const cachedData = await cacheManager.loadCache();
      if (cachedData) {
        allData = {
          userInfo: cachedData.userInfo,
          language: cachedData.topLanguages,
          ghStats: cachedData.ghStats
        };
        console.log("Using cached data (offline)");
      } else {
        throw new Error("No internet connection and no cache available");
      }
    }

    const { userInfo, language, ghStats } = allData;

    // Skip repo stats in offline mode - only fetch when online and explicitly requested
    const showRepoStats = online && [
      "stars", "commits", "views", "currstreak", "contributions", 
      "allcommits", "repos", "longstreak", "followers", "following",
      "issues", "prs"
    ].includes(statType);

    const repoStats = showRepoStats ? await fetchRepoStat(repoPath, statType) : null;
    
    // Load logo from local .source folder (available offline)
    let logoImg = null;
    try {
      const fm = FileManager.iCloud();
      const logoPath = fm.joinPath(fm.joinPath(fm.documentsDirectory(), ".source"), "github_icon.png");
      
      // Try to download from iCloud first if it exists
      if (fm.fileExists(logoPath)) {
        await fm.downloadFileFromiCloud(logoPath);
        logoImg = fm.readImage(logoPath);
        console.log("✅ Loaded GitHub logo from local .source folder");
      } else {
        console.log("⚠️ GitHub logo not found in .source folder");
        logoImg = null;
      }
    } catch (error) {
      console.log("❌ Failed to load local logo:", error.message);
      logoImg = null;
    }

    const w = new ListWidget();
    if (!size.startsWith("accessory")) {
      w.backgroundGradient = makeGradient(selectedTheme);
      w.setPadding(HS.pad, HS.pad, HS.pad, HS.pad);
    }

    const headClr = themeColor(selectedTheme.head);
    const textClr = themeColor(selectedTheme.text);
    const accClr = themeColor(selectedTheme.acc);

    const data = { userInfo, language, ghStats, repoStats, logoImg, headClr, textClr, accClr };

    switch (size) {
      case "small": renderSmallLayout(w, data, online); break;
      case "medium": renderMediumLayout(w, data); break;
      case "large": renderLargeLayout(w, data); break;
      default: renderAccessoryLayout(w, data); break;
    }

    w.url = `https://github.com/${username}`;

    // Add offline indicator at bottom center if using cached data
    if (!online && !size.startsWith("accessory")) {
      w.addSpacer(4);
      hsText(w, "Offline · saved data", HS.caption, textClr, 1);
    }

    return w;
  // } catch (error) {
  //   console.error("Failed to create widget:", error);
  //   return createErrorWidget("Failed to load data\nCheck internet connection");
  // }
}






// const widget = await createWidget();
// const widget = isHeatmap
//   ? await createHeatmapWidget()
//   : await createWidget();
// if (!config.runsInWidget) await widget.presentSmall();
// if (!config.runsInWidget) await widget.presentMedium();
// if (!config.runsInWidget) await widget.presentLarge();
// Script.setWidget(widget);
// Script.complete();
// Test cache function - uncomment to test cache system
async function testCache() {
  console.log("=== TESTING CACHE SYSTEM ===");
  const testCacheManager = new CacheManager();
  
  // Show exact file system paths
  console.log(`Documents directory: ${testCacheManager.fm.documentsDirectory()}`);
  console.log(`Cache directory: ${testCacheManager.cacheDir}`);
  console.log(`Cache file: ${testCacheManager.cacheFile}`);
  
  const testData = {
    userInfo: { login: "test", followers: 100 },
    topLanguages: [["JS", "50%", "JavaScript"]],
    ghStats: { commits2025: 42, currentStreak: 5 }
  };
  
  console.log("Testing cache save...");
  await testCacheManager.saveCache(testData);
  
  console.log("Testing cache load...");
  const loadedData = await testCacheManager.loadCache();
  console.log(`Loaded data: ${loadedData ? "SUCCESS" : "FAILED"}`);
  
  if (loadedData) {
    console.log("Cache test passed!");
    try {
      console.log(`Loaded timestamp: ${new Date(loadedData.timestamp).toISOString()}`);
    } catch (dateError) {
      console.log(`Loaded timestamp (raw): ${loadedData.timestamp}`);
    }
  } else {
    console.log("Cache test failed!");
  }
  
  // Try to read the file manually to see if it exists
  try {
    if (testCacheManager.fm.fileExists(testCacheManager.cacheFile)) {
      await testCacheManager.fm.downloadFileFromiCloud(testCacheManager.cacheFile);
      const fileContent = testCacheManager.fm.readString(testCacheManager.cacheFile);
      console.log(`File exists and contains ${fileContent.length} characters`);
    } else {
      console.log("File does not exist in expected location");
    }
  } catch (error) {
    console.log(`Error reading file: ${error.message}`);
  }
}

// Uncomment the line below to test cache system
// await testCache();

// ===================================
// Lock Screen widgets, in a plain monochrome layout.
function renderAccessoryLayout(w, { ghStats }) {
  const streak = ghStats.currentStreak;
  if (size === "accessoryInline") {
    hsText(w, `${streak}-day streak · ${formatNumber(ghStats.commits2025)} commits`, HS.body, HS.text, 1);
  } else if (size === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    hsText(w, String(streak), Font.boldSystemFont(22), Color.white(), 1).centerAlignText();
    hsText(w, "days", Font.mediumSystemFont(10), Color.white(), 1).centerAlignText();
  } else {
    hsText(w, HANDLE, HS.eyebrow, Color.white(), 1);
    hsText(w, `${streak}-day streak`, Font.boldSystemFont(18), Color.white(), 1);
    hsText(w, `${formatNumber(ghStats.commits2025)} commits in '${shortyearLabel}`, HS.caption, Color.white(), 1);
  }
}

let widget;
try {
  if (!token) throw new Error("Add your GitHub token\nStore it in the Keychain as github_token");
  widget = isHeatmap && !size.startsWith("accessory")
    ? (size === "small" ? await createHeatmapSmallWidget() : await createHeatmapWidget())
    : await createWidget();
} catch (error) {
  console.error("GitHub widget failed:", error);
  const message = String(error.message || error);
  widget = createErrorWidget(message.includes("\n") ? message : "Can't load your GitHub stats");
}
widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000);

// if (!config.runsInWidget) await widget.presentSmall();
if (!config.runsInWidget && size === "small") await widget.presentSmall();
else if (!config.runsInWidget && size === "medium") await widget.presentMedium();
else if (!config.runsInWidget && size === "large") await widget.presentLarge();
Script.setWidget(widget);
Script.complete();

// // Update formatNumber if needed (already correct in your code)

// // Example for renderMediumLayout:
// function  renderMediumLayout(w, { userInfo, language, ghStats, logoImg, headClr, textClr, accClr }) {
//   w.setPadding(UI.pad, UI.pad, UI.pad, UI.pad);
//   w.addSpacer();



//   const header = w.addStack();
//   header.layoutHorizontally();
//   header.centerAlignContent();

//   const title = header.addText(`${username}'s GitHub Stats`);
//   title.font = Font.boldSystemFont(UI.headfont);
//   title.textColor = headClr;
//   title.minimumScaleFactor = 0.8;
//   title.lineLimit = 2;

//   header.addSpacer();

//   const logo = header.addImage(logoImg);
//   logo.imageSize = new Size(UI.logo, UI.logo);
//   logo.tintColor = headClr;

//   w.addSpacer();

//   // Only add row if value is not 0 or falsy
//   const addStatRow = (label, value, icon) => {
//     if (!value || value === 0) return;
//     const row = w.addStack();
//     row.layoutHorizontally();
//     // const iconImg = svgToImage(svgIcons[svgKey]);



//     const txt = row.addText(`${icon} ${label}: ${formatNumber(value)}`);
//     txt.font = Font.mediumSystemFont(UI.font);
//     txt.textColor = textClr;
//     txt.opacity = 1;
//     w.addSpacer(UI.lineSpacing);
//   };

//   addStatRow("Total Stars Earned", ghStats.totalStars, "⭐");
//   addStatRow(`Total Commits (${year})`, ghStats.commits2025, "🕒");
//   addStatRow("Total PRs", ghStats.totalPRs, "🔃");
//   addStatRow("Total Issues", ghStats.totalIssues, "❗");
//   addStatRow("Contributed to (last year)", ghStats.totalContributions, "📜");

//   //   addStatRow("Total Stars Earned", ghStats.totalStars, "⭐");
//   // addTo(col1, "Public Repos", userInfo.public_repos, "📦");
//   // addTo(col1, "Followers", userInfo.followers, "👥");
//   // addTo(col1, `Commits ('${year})`, ghStats.commits2025, "🕒");
//   // addTo(col1, "Total Commits", ghStats.totalCommits, "📜");
//   // addTo(col1, "Issues", ghStats.totalIssues, "❗");
//   // addTo(col1, "PRs", ghStats.totalPRs, "🔃");
//   // addTo(col1, "Streak", `${ghStats.currentStreak}d`, "🔥");
//   // addTo(col1, "Longest", `${ghStats.longestStreak}d`, "🏆");


//   w.addSpacer();
// }
