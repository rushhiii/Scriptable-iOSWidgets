#!/usr/bin/env node
// Builds the download package: every widget script, its setup guides, the
// SetupKeys script and the MasterConfig template, in one folder and one zip.
//
//   node scripts/build-package.mjs [version]
//
// Output: dist/Scriptable-iOS-Widgets-<version>/ and dist/Scriptable-iOS-Widgets.zip. The zip
// name has no version, so releases/latest/download/Scriptable-iOS-Widgets.zip always works.
// Only git-tracked files go in, so private or local files never ship.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'rushhiii/Scriptable-IOSWidgets';
const BLOB = `https://github.com/${REPO}/blob/main/`;
const TREE = `https://github.com/${REPO}/tree/main/`;
const RAW = `https://raw.githubusercontent.com/${REPO}/main/`;
const DOCS = 'https://scriptablehub.vercel.app/docs/widgets/';

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const version = process.argv[2] || process.env.PACKAGE_VERSION || git('describe', '--tags', '--always');
const NAME = `Scriptable-iOS-Widgets-${version}`;
const OUT = path.join(ROOT, 'dist', NAME);
const ZIP = path.join(ROOT, 'dist', 'Scriptable-iOS-Widgets.zip');

// One entry per widget. Paths are relative to Widgets/.
const GROUPS = [
  {
    title: 'No setup',
    intro: 'Add the script, add the widget, done.',
    widgets: [
      { name: 'Time Progress', page: 'time-progress-widget', scripts: ['TimeProgress Widget/ModularTimeProgress.js'], guides: ['TimeProgress Widget/README.md'] },
      { name: 'How Old Am I', page: 'birthday-widget', scripts: ['Birthday Widget/HowOldmi.js'], guides: ['Birthday Widget/README.md'] },
      { name: 'Quote of the Day', page: 'quote-light', scripts: ['Quote Widget/light version/quote.js'], guides: ['Quote Widget/light version/README.md'] },
      { name: 'Verse of the Day', page: 'bible-verse-widget', scripts: ['Bible Verse Widget/VerseOfTheDay.js'], guides: ['Bible Verse Widget/README.md'] },
      { name: 'Bhagavad Gita', page: 'gita-widget', scripts: ['Gita Widget/Granthagara.js'], guides: ['Gita Widget/README.md'] },
      { name: 'Hindu Color Wear', page: 'hindu-color-wear-widget', scripts: ['HinduClrWear Widget/WearClrAccHindu.js'], guides: ['HinduClrWear Widget/README.md'] },
      { name: 'Car', page: 'toyota-widget', scripts: ['Toyota Widget/MyToyota.js'], guides: ['Toyota Widget/README.md'], needs: 'Edit one block in the script' },
    ],
  },
  {
    title: 'A free API key',
    intro: 'Get a key, then run **SetupKeys** once to save it in your Keychain.',
    widgets: [
      { name: 'Weather', page: 'weather-widget', scripts: ['Weather Widget/MinimalWeather.js'], guides: ['Weather Widget/README.md'], needs: 'OpenWeather API key' },
      { name: 'Air Quality and Temperature', page: 'aqi-widget', scripts: ['AQI Widget/OpenWeatherAQI.js'], guides: ['AQI Widget/README.md'], needs: 'OpenWeather API key' },
      { name: 'GitHub Stats', page: 'github-stats-widget', scripts: ['GitHubStats Widget/MyGitHubStats.js'], guides: ['GitHubStats Widget/README.md'], needs: 'GitHub token' },
    ],
  },
  {
    title: 'Your own data',
    intro: 'Your events, classes or quotes, from a Google Sheet or a Notion database.',
    widgets: [
      { name: 'Countdowns', page: 'countdown-widget', scripts: ['Countdown Widget/MyCountdowns.js'], guides: ['Countdown Widget/README.md'], needs: 'A Google Sheet' },
      { name: 'Countdowns for Notion', page: 'notion-countdowns', scripts: ['Countdown Widget/v2/NotionCountdowns.js'], guides: ['Countdown Widget/v2/NotionCountdowns-USAGE.md', 'Countdown Widget/v2/NOTION_API_GUIDE.md'], needs: 'Notion token, MasterConfig' },
      {
        name: 'Countdowns v2', page: 'countdown-widget-v2', scripts: ['Countdown Widget/v2/MyCountdowns-v2.js'],
        guides: ['Countdown Widget/v2/README.md', 'Countdown Widget/v2/USAGE.md', 'Countdown Widget/v2/HOW_IT_WORKS.md'],
        extras: ['Countdown Widget/v2/apps-scripts/Code.gs', 'Countdown Widget/v2/apps-scripts/cleanup_events.gs', 'Countdown Widget/v2/apps-scripts/event_sync.gs'],
        needs: 'A Google Sheet and Apps Script',
      },
      { name: 'Class Schedule', page: 'schedule-widget', scripts: ['Schedule Widget/MyUniSchedule.js'], guides: ['Schedule Widget/README.md'], needs: 'A published Google Sheet' },
      { name: 'Quotes', page: 'quote-widget', scripts: ['Quote Widget/MyQuotes.js'], guides: ['Quote Widget/README.md'], needs: 'A Google Sheet' },
      { name: 'Quotes for Notion', page: 'notion-quotes', scripts: ['Quote Widget/NotionQuotes.js'], guides: ['Quote Widget/NotionQuotes-USAGE.md'], needs: 'Notion token, MasterConfig' },
    ],
  },
];

const SETUP = {
  name: 'Keys and MasterConfig',
  scripts: ['_Shared/SetupKeys.js'],
  template: ['_Shared/MasterConfig.example.js', 'MasterConfig.js'],
  guides: ['_Shared/README.md'],
};

// ---------------------------------------------------------------------------

const tracked = new Set(git('ls-files', '-z', 'Widgets').split('\0').filter(Boolean));
const need = (rel) => {
  const p = `Widgets/${rel}`;
  if (!tracked.has(p)) throw new Error(`Not tracked by git: ${p}`);
  return p;
};
const read = (repoPath) => fs.readFileSync(path.join(ROOT, repoPath), 'utf8');
const write = (rel, text) => {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text.replace(/\r\n/g, '\n'));
};

// Where each packaged script lands, so guides can link to the local copy.
const localScript = new Map();
const allScripts = [...GROUPS.flatMap((g) => g.widgets.flatMap((w) => w.scripts)), ...SETUP.scripts];
for (const rel of allScripts) {
  const base = path.posix.basename(rel);
  if ([...localScript.values()].includes(`Scriptable/${base}`)) throw new Error(`Two scripts named ${base}`);
  localScript.set(need(rel), `Scriptable/${base}`);
}
localScript.set(need(SETUP.template[0]), `Scriptable/${SETUP.template[1]}`);

// Guides link to each other's packaged copies too.
const guideFolder = (folder, rel) => `Guides/${folder}/${path.posix.basename(rel)}`;
for (const w of [SETUP, ...GROUPS.flatMap((g) => g.widgets)]) {
  for (const rel of w.guides) localScript.set(need(rel), guideFolder(w.name, rel));
}

const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');
const isDir = (repoPath) => [...tracked].some((t) => t.startsWith(`${repoPath}/`));

// Rewrite relative links in a guide. Scripts in the package link to the local
// copy; everything else links to GitHub, and images load from GitHub.
function rewriteLinks(text, sourcePath, guideOut) {
  const from = path.posix.dirname(sourcePath);
  const resolve = (target) => {
    if (/^([a-z]+:|#|\/)/i.test(target)) return null;
    const [file, hash] = target.split('#');
    let decoded;
    try { decoded = decodeURI(file); } catch { decoded = file; }
    const repoPath = path.posix.normalize(path.posix.join(from, decoded)).replace(/\/$/, '');
    return { repoPath, hash: hash ? `#${hash}` : '' };
  };
  const forLink = (target) => {
    const r = resolve(target);
    if (!r) return target;
    const local = localScript.get(r.repoPath);
    if (local) return encodePath(path.posix.relative(path.posix.dirname(guideOut), local));
    return (isDir(r.repoPath) ? TREE : BLOB) + encodePath(r.repoPath) + r.hash;
  };
  const forImage = (target) => {
    const r = resolve(target);
    return r ? RAW + encodePath(r.repoPath) : target;
  };
  // Images first: they always become absolute, so the link pass leaves them be.
  // A link label may hold one image, as in a badge: [![alt](img)](link).
  const target = String.raw`\(\s*(?:<([^>]+)>|([^)\s]+))((?:\s+"[^"]*")?)\s*\)`;
  const image = new RegExp(String.raw`!\[([^\]]*)\]` + target, 'g');
  const link = new RegExp(String.raw`(?<!!)\[((?:[^\[\]]|!\[[^\]]*\]\([^)]*\))*)\]` + target, 'g');
  return text
    .replace(image, (_, label, a, b, title) => `![${label}](${forImage(a || b)}${title})`)
    .replace(link, (_, label, a, b, title) => `[${label}](${forLink(a || b)}${title})`)
    .replace(/(<img\b[^>]*?\bsrc=")([^"]+)(")/gi, (_, a, t, b) => a + forImage(t) + b)
    .replace(/(<a\b[^>]*?\bhref=")([^"]+)(")/gi, (_, a, t, b) => a + forLink(t) + b);
}

function copyGuides(folder, guides) {
  for (const rel of guides) {
    const src = need(rel);
    const out = guideFolder(folder, rel);
    write(out, rewriteLinks(read(src), src, out));
  }
}

// ---------------------------------------------------------------------------

fs.rmSync(OUT, { recursive: true, force: true });
fs.rmSync(ZIP, { force: true });

for (const [src, local] of localScript) if (local.startsWith('Scriptable/')) write(local, read(src));
copyGuides(SETUP.name, SETUP.guides);

const rows = [];
for (const group of GROUPS) {
  rows.push(`### ${group.title}`, '', group.intro, '', '| Widget | Script | Needs | Guide |', '|---|---|---|---|');
  for (const w of group.widgets) {
    copyGuides(w.name, w.guides);
    for (const rel of w.extras || []) write(`Guides/${w.name}/${path.posix.relative(path.posix.dirname(w.guides[0]), rel)}`, read(need(rel)));
    const scripts = w.scripts.map((s) => `\`${path.posix.basename(s, '.js')}\``).join(', ');
    const guide = encodePath(`Guides/${w.name}/${path.posix.basename(w.guides[0])}`);
    rows.push(`| [${w.name}](${DOCS}${w.page}) | ${scripts} | ${w.needs || 'Nothing'} | [Setup](${guide}) |`);
  }
  rows.push('');
}

fs.copyFileSync(path.join(ROOT, 'LICENSE'), path.join(OUT, 'LICENSE'));
write('README.md', `# Scriptable iOS Widgets ${version}

Home Screen and Lock Screen widgets for the [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) app on iPhone and iPad. Every script, every setup guide, and two helpers: **SetupKeys**, which saves your API keys, and a **MasterConfig** template for the Notion widgets.

Full docs: [scriptablehub.vercel.app](https://scriptablehub.vercel.app/docs). Source: [github.com/${REPO}](https://github.com/${REPO}).

## What's inside

| Folder | What it holds |
|---|---|
| \`Scriptable/\` | Every widget script, plus \`SetupKeys\` and \`MasterConfig\`. These go on your phone. |
| \`Guides/\` | One folder per widget with its setup guide. |

## Install

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) from the App Store and open it once.
2. Copy the scripts you want from \`Scriptable/\` into **iCloud Drive › Scriptable**. Use the Files app on iPhone, Finder on a Mac, or iCloud for Windows. Each file shows up in Scriptable as a script with the same name.
   - Copying a file replaces a script with the same name. If you already edited one (your Car details, a Sheet URL, a filled-in \`MasterConfig\`), skip that file.
   - No iCloud? Open a file, copy its text, and paste it into a new script in Scriptable.
3. Run the script once in Scriptable to check it works. If it needs a key or a sheet, it tells you.
4. Long-press the Home Screen, tap **Edit › Add Widget**, pick **Scriptable** and a size. Then long-press the widget, tap **Edit Widget**, choose the script, and set **When Interacting** to **Run Script**.

## Keys and tokens

Weather and Air Quality need an OpenWeather API key, GitHub Stats a GitHub token, and the Notion widgets a Notion token. Keys live in your iPhone's Keychain, never in a script, so you can share or screenshot your scripts safely.

Run **SetupKeys** in Scriptable, pick a key, and paste it. **Get a key** opens the page where you make one. Run it again any time to see which keys are saved, or to replace or remove one.

## MasterConfig (Notion widgets only)

Countdowns for Notion and Quotes for Notion read your database IDs from one shared script, \`MasterConfig\`. Copy \`Scriptable/MasterConfig.js\`, keep the name exactly \`MasterConfig\`, and fill in the IDs under \`PRIVATE.notion\`. [Guides/Keys and MasterConfig](${encodePath('Guides/Keys and MasterConfig/README.md')}) has the details.

## Widgets

${rows.join('\n')}
Widgets run in Scriptable on iOS 17 or later. The light and dark look follows your phone.
`);

// Zip it: Info-ZIP where it exists (CI, most systems), else bsdtar (Windows).
const dist = path.join(ROOT, 'dist');
try {
  execFileSync('zip', ['-qrX', path.basename(ZIP), NAME], { cwd: dist, stdio: 'inherit' });
} catch {
  execFileSync('tar', ['-a', '-cf', path.basename(ZIP), NAME], { cwd: dist, stdio: 'inherit' });
}

const count = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1), 0);
console.log(`Built dist/${NAME}/ (${count(OUT)} files) and dist/${path.basename(ZIP)} (${Math.round(fs.statSync(ZIP).size / 1024)} KB)`);
