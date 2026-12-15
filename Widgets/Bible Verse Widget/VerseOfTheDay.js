// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: blue; icon-glyph: book-open;

// ─── Verse of the Day by @rushhiii ───
// A Bible verse each day on your Home Screen or Lock Screen.
// No setup and no API key: the King James text is built in, so it works offline.
//
// Widget parameter (optional). Combine words with commas, in any order:
//   hope, peace, strength, love, faith, wisdom, comfort   only verses on that topic
//   random                                                a new verse at every refresh
//   kjv, bsb, web, asv, bbe, darby                        the translation (kjv is built in;
//                                                         the others load from bible-api.com)
//   dark, light                                           always dark or always light
// Examples:  hope      random, web      comfort, bbe, dark
// Sizes: small, medium, large, and Lock Screen (circular, rectangular, inline).

// ── Settings ──
const TRANSLATION = "kjv"; // used when the parameter names no translation
const REFRESH_HOURS = 3; // how often the widget checks in; the daily verse changes at midnight
const CACHE_FILE = "verse-of-the-day-cache.json";

// ── Verses ──
// Seven topics, six verses each. King James Version (public domain),
// exactly as bible-api.com returns it. Add your own as ["Book 1:2", "Text"].
const VERSES = {
  hope: [
    ["Jeremiah 29:11", "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end."],
    ["Romans 15:13", "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost."],
    ["Isaiah 40:31", "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint."],
    ["Psalm 31:24", "Be of good courage, and he shall strengthen your heart, all ye that hope in the LORD."],
    ["Romans 8:28", "And we know that all things work together for good to them that love God, to them who are the called according to his purpose."],
    ["Lamentations 3:22-23", "It is of the LORD’S mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness."],
  ],
  peace: [
    ["John 14:27", "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid."],
    ["Isaiah 26:3", "Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee."],
    ["Psalm 4:8", "I will both lay me down in peace, and sleep: for thou, LORD, only makest me dwell in safety."],
    ["Matthew 11:28", "Come unto me, all ye that labour and are heavy laden, and I will give you rest."],
    ["2 Thessalonians 3:16", "Now the Lord of peace himself give you peace always by all means. The Lord be with you all."],
    ["Colossians 3:15", "And let the peace of God rule in your hearts, to the which also ye are called in one body; and be ye thankful."],
  ],
  strength: [
    ["Philippians 4:13", "I can do all things through Christ which strengtheneth me."],
    ["Joshua 1:9", "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest."],
    ["Isaiah 41:10", "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness."],
    ["Psalm 46:1", "God is our refuge and strength, a very present help in trouble."],
    ["2 Corinthians 12:9", "And he said unto me, My grace is sufficient for thee: for my strength is made perfect in weakness. Most gladly therefore will I rather glory in my infirmities, that the power of Christ may rest upon me."],
    ["Isaiah 40:29", "He giveth power to the faint; and to them that have no might he increaseth strength."],
  ],
  love: [
    ["John 3:16", "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."],
    ["1 John 4:19", "We love him, because he first loved us."],
    ["1 John 4:8", "He that loveth not knoweth not God; for God is love."],
    ["John 15:13", "Greater love hath no man than this, that a man lay down his life for his friends."],
    ["Romans 5:8", "But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us."],
    ["1 Corinthians 16:14", "Let all your things be done with charity."],
  ],
  faith: [
    ["Hebrews 11:1", "Now faith is the substance of things hoped for, the evidence of things not seen."],
    ["Proverbs 3:5-6", "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths."],
    ["2 Corinthians 5:7", "(For we walk by faith, not by sight:)"],
    ["Ephesians 2:8", "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:"],
    ["Mark 9:23", "Jesus said unto him, If thou canst believe, all things are possible to him that believeth."],
    ["Romans 10:17", "So then faith cometh by hearing, and hearing by the word of God."],
  ],
  wisdom: [
    ["James 1:5", "If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him."],
    ["Proverbs 1:7", "The fear of the LORD is the beginning of knowledge: but fools despise wisdom and instruction."],
    ["Psalm 119:105", "Thy word is a lamp unto my feet, and a light unto my path."],
    ["Proverbs 16:3", "Commit thy works unto the LORD, and thy thoughts shall be established."],
    ["Proverbs 4:23", "Keep thy heart with all diligence; for out of it are the issues of life."],
    ["Colossians 3:23", "And whatsoever ye do, do it heartily, as to the Lord, and not unto men;"],
  ],
  comfort: [
    ["Psalm 23:1", "The LORD is my shepherd; I shall not want."],
    ["Matthew 5:4", "Blessed are they that mourn: for they shall be comforted."],
    ["Psalm 34:18", "The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit."],
    ["Revelation 21:4", "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away."],
    ["Psalm 147:3", "He healeth the broken in heart, and bindeth up their wounds."],
    ["Deuteronomy 31:8", "And the LORD, he it is that doth go before thee; he will be with thee, he will not fail thee, neither forsake thee: fear not, neither be dismayed."],
  ],
};

const TRANSLATIONS = {
  kjv: "King James Version",
  web: "World English Bible",
  asv: "American Standard Version",
  bsb: "Berean Standard Bible",
  bbe: "Bible in Basic English",
  darby: "Darby Translation",
};
// Bible Gateway codes, for the link a tap opens. The others open the KJV there.
const GATEWAY = { kjv: "KJV", web: "WEB", asv: "ASV", darby: "DARBY" };

// ── Parameter ──
const words = (args.widgetParameter || "")
  .toLowerCase()
  .split(/[,\s]+/)
  .filter(Boolean);
const OPTIONS = {
  topic: words.find(w => VERSES[w]) || "",
  random: words.includes("random"),
  translation: words.find(w => TRANSLATIONS[w]) || TRANSLATION,
  mode: words.find(w => w === "dark" || w === "light") || "",
};
const unknown = words.filter(w => !VERSES[w] && !TRANSLATIONS[w] && !["random", "dark", "light"].includes(w));

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#409CFF", light: "#0040DD" };
// pick() returns the light or dark value, or a dynamic color that follows the phone.
const pick = (light, dark) =>
  OPTIONS.mode === "light"
    ? new Color(light)
    : OPTIONS.mode === "dark"
      ? new Color(dark)
      : Color.dynamic(new Color(light), new Color(dark));
const HS = {
  accent: pick(ACCENT.light, ACCENT.dark),
  text: pick("#000000", "#FFFFFF"),
  secondary: pick("#6C6C70", "#98989F"),
  pad: 16,
  eyebrow: Font.semiboldSystemFont(11),
  title: Font.semiboldSystemFont(15),
  body: Font.mediumSystemFont(13),
  caption: Font.mediumSystemFont(11),
};

function hsWidget(family) {
  const w = new ListWidget();
  if (String(family || "").startsWith("accessory")) return w; // Lock Screen keeps the system background
  const g = new LinearGradient();
  g.colors = [pick("#FFFFFF", "#1C1C1E"), pick("#F2F2F7", "#0A0A0A")];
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
function hsHeader(stack, label, symbol) {
  const row = stack.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  hsText(row, String(label).toUpperCase(), HS.eyebrow, HS.accent, 1);
  row.addSpacer();
  const sym = symbol ? SFSymbol.named(symbol) : null;
  if (sym) {
    sym.applyFont(Font.semiboldSystemFont(13));
    const img = row.addImage(sym.image);
    img.imageSize = new Size(15, 15);
    img.tintColor = HS.accent;
  }
  return row;
}

// ── Choosing the verse ──
// The daily verse is the same all day and steps through the list in a
// shuffled order (11 shares no factor with 6 or 42, so every verse comes up).
function chooseVerse(now) {
  const list = OPTIONS.topic
    ? VERSES[OPTIONS.topic].map(v => [...v, OPTIONS.topic])
    : Object.entries(VERSES).flatMap(([topic, vs]) => vs.map(v => [...v, topic]));
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  const index = OPTIONS.random ? Math.floor(Math.random() * list.length) : (day * 11 + 5) % list.length;
  const [ref, text, topic] = list[index];
  return { ref, text, topic };
}

// Other translations load from bible-api.com and are cached, so a verse you
// have seen before still shows offline. Without either, the built-in KJV shows.
async function translate(verse) {
  const t = OPTIONS.translation;
  if (t === "kjv") return { ...verse, translation: "kjv", offline: false };

  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), CACHE_FILE);
  let cache = {};
  try {
    if (fm.fileExists(path)) cache = JSON.parse(fm.readString(path));
  } catch (e) {
    console.log(`Verse cache unreadable: ${e}`);
  }
  const key = `${t}|${verse.ref}`;

  try {
    const req = new Request(`https://bible-api.com/${encodeURIComponent(verse.ref)}?translation=${t}`);
    req.timeoutInterval = 10;
    const res = await req.loadJSON();
    // Some translations put a psalm's heading in <...> or {...}; drop it.
    const text = String(res && res.text ? res.text : "")
      .replace(/<[^>]*>|\{[^}]*\}/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text) {
      cache[key] = text;
      fm.writeString(path, JSON.stringify(cache));
      return { ...verse, text, translation: t, offline: false };
    }
  } catch (e) {
    console.log(`bible-api.com request failed: ${e}`);
  }
  if (cache[key]) return { ...verse, text: cache[key], translation: t, offline: true };
  return { ...verse, translation: "kjv", offline: true };
}

// ── Layout ──
const family = config.widgetFamily || "medium";
const now = new Date();
const widget = hsWidget(family);
const verse = await translate(chooseVerse(now));
const code = verse.translation.toUpperCase();
widget.url = `https://www.biblegateway.com/passage/?search=${encodeURIComponent(verse.ref)}&version=${GATEWAY[verse.translation] || "KJV"}`;

// Bigger type for shorter verses, so each one fills its card.
function verseFont(size, length) {
  const steps = {
    small: [15, 13, 12],
    medium: [19, 16, 14],
    large: [26, 22, 19],
  }[size] || [16, 14, 13];
  const pt = length <= 80 ? steps[0] : length <= 140 ? steps[1] : steps[2];
  return Font.semiboldSystemFont(pt);
}

// "1 John" → "1JO", "Psalm" → "PSA", for the round Lock Screen widget.
const bookCode = ref => {
  const book = ref.replace(/\s+\d+:[\d-]+$/, "");
  return book.replace(/^(\d)\s+/, "$1").slice(0, 3).toUpperCase();
};
const chapterVerse = ref => (ref.match(/\d+:[\d-]+$/) || [""])[0];

if (unknown.length) {
  // Never blank: say what was wrong and what works.
  if (family.startsWith("accessory")) {
    hsText(widget, `Unknown option "${unknown[0]}"`, HS.caption, Color.white(), 2);
  } else {
    hsHeader(widget, "Verse", "book.fill");
    widget.addSpacer();
    hsText(widget, `Unknown option "${unknown[0]}"`, HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, `Try a topic (${Object.keys(VERSES).join(", ")}), random, or a translation (${Object.keys(TRANSLATIONS).join(", ")}).`, HS.caption, HS.secondary, 4);
    widget.addSpacer();
  }
} else if (family === "accessoryInline") {
  hsText(widget, `${verse.ref} · ${verse.text}`, HS.body, HS.text, 1);
} else if (family === "accessoryCircular") {
  widget.addAccessoryWidgetBackground = true;
  const book = hsText(widget, bookCode(verse.ref), Font.semiboldSystemFont(11), Color.white(), 1);
  book.centerAlignText();
  const cv = hsText(widget, chapterVerse(verse.ref), Font.boldSystemFont(16), Color.white(), 1);
  cv.minimumScaleFactor = 0.6;
  cv.centerAlignText();
} else if (family === "accessoryRectangular") {
  hsText(widget, verse.ref.toUpperCase(), HS.eyebrow, Color.white(), 1);
  const t = hsText(widget, verse.text, Font.semiboldSystemFont(13), Color.white(), 3);
  t.minimumScaleFactor = 0.7;
} else {
  const topic = verse.topic.charAt(0).toUpperCase() + verse.topic.slice(1);
  const label = family === "small" ? "Verse" : OPTIONS.topic ? `Verse · ${topic}` : "Verse of the day";
  hsHeader(widget, label, "book.fill");
  widget.addSpacer();
  const lines = { small: 8, medium: 5, large: 12 }[family] || 6;
  const t = hsText(widget, verse.text, verseFont(family, verse.text.length), HS.text, lines);
  t.minimumScaleFactor = 0.5;
  widget.addSpacer();
  const offline = verse.offline ? " · offline" : "";
  if (family === "large") {
    hsText(widget, verse.ref, HS.title, HS.accent, 1);
    widget.addSpacer(2);
    hsText(widget, `${TRANSLATIONS[verse.translation]}${offline}`, HS.caption, HS.secondary, 1);
  } else {
    hsText(widget, `${verse.ref} · ${code}${offline}`, HS.caption, HS.secondary, 1);
  }
}

// Check in every few hours, and right after midnight for the next day's verse.
const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 1);
const later = new Date(now.getTime() + REFRESH_HOURS * 3600000);
widget.refreshAfterDate = OPTIONS.random || later < midnight ? later : midnight;

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
