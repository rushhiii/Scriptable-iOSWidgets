// icon-color: teal; icon-glyph: birthday-cake;

// ─── How Old Am I by @rushhiii ───
// Shows someone's age in years, with a ring for the time until their next birthday.
// Widget parameter: "Name, Mon DD YYYY", for example "Sam, Jan 1 2000".
// Sizes: small, medium, and Lock Screen (circular, rectangular, inline).

// ── Settings ──
const DEFAULT_PARAM = "Sam, Jan 1 2000"; // used when the widget has no parameter
const LIFE_EXPECTANCY_YEARS = 80;        // used for the "% of life" figure in medium

// ── House style (shared by every widget in this repo; only the accent changes) ──
const ACCENT = { dark: "#FF375F", light: "#D30F45" };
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
    const x = c + r * Math.cos(a);
    const y = c + r * Math.sin(a);
    ctx.fillEllipse(new Rect(x - lineWidth / 2, y - lineWidth / 2, lineWidth, lineWidth));
  }
  return ctx.getImage();
}

// ── Data ──
const family = config.widgetFamily || "small";
const [rawName = "", rawDate = ""] = String(args.widgetParameter || DEFAULT_PARAM).split(",").map(s => s.trim());
const name = rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : "Me";
const birth = new Date(rawDate);

const widget = hsWidget(family);

if (isNaN(birth.getTime())) {
  // Never blank: explain the parameter format.
  if (family.startsWith("accessory")) {
    hsText(widget, "Set a birthday", HS.caption, HS.text, 2);
  } else {
    hsText(widget, "BIRTHDAY", HS.eyebrow, HS.accent, 1);
    widget.addSpacer();
    hsText(widget, "Can't read the date", HS.title, HS.text, 2);
    widget.addSpacer(4);
    hsText(widget, 'Set the parameter to "Name, Jan 1 2000"', HS.caption, HS.secondary, 3);
  }
} else {
  const DAY = 86400000;
  const strip = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const today = strip(new Date());
  const birthday = strip(birth);

  let next = new Date(today.getFullYear(), birthday.getMonth(), birthday.getDate());
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  const daysToBirthday = Math.round((next - today) / DAY);
  const last = new Date(next.getFullYear() - 1, next.getMonth(), next.getDate());
  const yearProgress = (today - last) / (next - last);

  const daysLived = Math.floor((today - birthday) / DAY);
  const years = (daysLived / 365.25).toFixed(1);
  const lifeShare = Math.min(100, Math.round(daysLived / (LIFE_EXPECTANCY_YEARS * 365.25) * 100));
  const nextText = daysToBirthday === 0 ? "Happy birthday!" : `Next birthday in ${daysToBirthday} day${daysToBirthday === 1 ? "" : "s"}`;
  const label = `${name}'s life`;

  if (family === "accessoryInline") {
    hsText(widget, `${name} · ${years} yrs`, HS.body, HS.text, 1);
  } else if (family === "accessoryCircular") {
    widget.addAccessoryWidgetBackground = true;
    const ring = widget.addStack();
    ring.layoutVertically();
    ring.centerAlignContent();
    ring.backgroundImage = hsRing(yearProgress, 76, 6, Color.white());
    ring.size = new Size(76, 76);
    const t = hsText(ring, years, Font.boldSystemFont(18), Color.white(), 1);
    t.minimumScaleFactor = 0.6;
    t.centerAlignText();
  } else if (family === "accessoryRectangular") {
    hsText(widget, label.toUpperCase(), HS.eyebrow, Color.white(), 1);
    hsText(widget, `${years} yrs`, Font.boldSystemFont(22), Color.white(), 1);
    hsText(widget, nextText, HS.caption, Color.white(), 1);
  } else {
    // Header: label left, ring right.
    const head = widget.addStack();
    head.layoutHorizontally();
    head.centerAlignContent();
    hsText(head, label.toUpperCase(), HS.eyebrow, HS.accent, 1);
    head.addSpacer();
    const ringImg = head.addImage(hsRing(yearProgress, 26, 5, HS.accentDraw));
    ringImg.imageSize = new Size(26, 26);

    widget.addSpacer();

    if (family === "small") {
      hsHero(widget, years, "yrs");
      widget.addSpacer(4);
      hsText(widget, nextText, HS.caption, HS.secondary, 2);
    } else {
      const row = widget.addStack();
      row.layoutHorizontally();
      row.bottomAlignContent();
      const left = row.addStack();
      left.layoutVertically();
      hsHero(left, years, "yrs");
      hsText(left, nextText, HS.caption, HS.secondary, 1);
      row.addSpacer();
      const right = row.addStack();
      right.layoutVertically();
      const stat = (value, caption) => {
        const s = right.addStack();
        s.layoutVertically();
        hsText(s, value, HS.title, HS.text, 1).rightAlignText();
        hsText(s, caption, HS.caption, HS.secondary, 1).rightAlignText();
        right.addSpacer(8);
      };
      stat(daysLived.toLocaleString(), "days lived");
      stat(`${lifeShare}%`, `of ${LIFE_EXPECTANCY_YEARS} years`);
    }
  }

  // Refresh just after midnight so the numbers roll over.
  const tomorrow = new Date(today.getTime() + DAY);
  widget.refreshAfterDate = new Date(tomorrow.getTime() + 60000);
}

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentSmall();
Script.complete();
