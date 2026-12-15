# Showcase images: design brief

Each widget page on the docs site opens with one showcase image. Until an image exists, the page shows a dashed placeholder with the file name it is waiting for. This brief says what to put in each image.

## Checklist

Tick each one off as you export it. When all are done, the docs have no placeholders left.

### Docs showcase images (`docs-site/public/showcase/`)

- [ ] `time-progress-widget.png`
- [ ] `birthday-widget.png`
- [ ] `quote-light.png`
- [ ] `bible-verse-widget.png`
- [ ] `gita-widget.png`
- [ ] `hindu-color-wear-widget.png`
- [ ] `toyota-widget.png`
- [ ] `weather-widget.png`
- [ ] `aqi-widget.png`
- [ ] `github-stats-widget.png`
- [ ] `notion-countdowns.png`
- [ ] `notion-quotes.png`
- [ ] `countdown-widget.png`
- [ ] `countdown-widget-v2.png`
- [ ] `schedule-widget.png`
- [ ] `quote-widget.png`

### Before you start

- [ ] Install the current Scriptable scripts on your iPhone and set each widget up with good-looking data (real birthdays, a full schedule day, quotes of different lengths).
- [ ] Set the matching wallpaper from `ios-walls/` on the phone, so the screenshots already have the right background.
- [ ] Take Home Screen and Lock Screen screenshots in dark mode (and light mode for Verse of the Day).
- [ ] Download an iPhone frame from Apple's Design Resources.

### After

- [ ] Rebuild the site and check each widget page.
- [ ] Optional: point the README pictures at the new images.
- [ ] Optional: replace the old screenshots in each widget's own README (`Widgets/*/README.md`) and remove its "previous design" note.

## How the site finds an image

- Save the image as `docs-site/public/showcase/<slug>.png`. The slugs are in the table below.
- The site checks for the file when it builds. Once the file is there, the placeholder is replaced; nothing else needs to change.
- After adding images, rebuild (`npm --prefix docs-site run build`) or restart the dev server to see them.

## The canvas

| | |
|---|---|
| Size | 2400 × 1350 px (16:9). The page shows it about 800 px wide, so this is 3× for sharp screens. |
| Format | PNG. Keep each file under about 1.5 MB; JPEG at 85 % quality is fine if a PNG is too big, but keep the `.png` name only for PNGs. |
| Corners | Square. The site rounds the corners and adds the border. |
| Safe area | Keep text and widgets 120 px in from every edge. |

## The look, the same for every image

1. **Background:** an iOS wallpaper from `ios-walls/`. Use the same set the README picture for that widget uses (listed below), so the README and the docs match. The Home Screen version goes behind the widgets and the Lock Screen version goes inside the phone.
2. **Widgets:** real screenshots from your iPhone, cut out with their rounded corners. Screenshot the Home Screen, then crop each widget. The playground on the website renders the same layouts if you need a stand-in.
3. **Left two-thirds:** the small and medium widget side by side, at the same scale as on the phone (small 510 × 510 px, medium 1080 × 510 px is a good size on this canvas). Put the large one below or instead of the medium when the table says so.
4. **Right third:** an iPhone frame showing the Lock Screen with the widget's circular and rectangular slots under the clock. Use the iPhone 17 or iPhone 18 frame from Apple's Design Resources (developer.apple.com/design/resources), which is free.
5. **Shadow:** one soft shadow under each widget: black, 35 % opacity, 40 px blur, 20 px down.
6. **No text on the image.** The page title and caption already say what it is, and text in images can't be translated or read by screen readers.
7. **Dark mode** for every image, unless the table says to show both.

## One row per widget

| Slug (file name) | Widget | Wallpaper (from `ios-walls/`) | What to show |
|---|---|---|---|
| `time-progress-widget` | Time Progress | iOS 26 Dusk, Dark | Small `day` ring, medium `year` dots, Lock Screen circular ring |
| `birthday-widget` | How Old Am I | iOS 27 Celosia, Dark | Small and medium, Lock Screen circular age ring |
| `quote-light` | Quote of the Day | iOS 26 Halo, Dark | Small and medium with a short quote, Lock Screen rectangular |
| `bible-verse-widget` | Verse of the Day | iOS 26 Sky, Dark | Medium and large, one verse in light and one in dark |
| `gita-widget` | Bhagavad Gita | iPhone 17 Pro Cosmic Orange | Large with the Sanskrit on, medium with the arrows visible |
| `hindu-color-wear-widget` | Hindu Color Wear | iPhone 17 Sage | Small for today and medium with the week list |
| `toyota-widget` | Car | iPhone Air Space Black | Small and medium |
| `weather-widget` | Weather | iOS 18 Azure, Dark | Small, medium and large; one sunny, one rainy |
| `aqi-widget` | Air Quality + Temperature | iPhone 16 Teal | Small AQI in "Good" and one in "Unhealthy", small temperature mode |
| `github-stats-widget` | GitHub Stats | iPhone 16 Ultramarine | Medium stats and large contribution graph, with your `@username` |
| `notion-countdowns` | Countdowns for Notion | iPhone 17 Mist Blue | Small with its event color and buttons, medium list, Lock Screen rectangular. Add a crop of the Notion database in a corner if it fits. |
| `notion-quotes` | Quotes for Notion | iOS 18 Yellow, Dark | Small, medium and large with quotes of different lengths |
| `countdown-widget` | Countdowns | iOS 18 Pink, Dark | Small single event and medium list |
| `countdown-widget-v2` | Countdowns v2 | iPhone 17 Pro Deep Blue | Medium with a calendar event and a reminder, small single event |
| `schedule-widget` | Class Schedule | iOS 18 Purple, Dark | Small "now" and medium day list, large week |
| `quote-widget` | Quotes | iOS 26 Shadow, Dark | Small, medium and large, each with a different category |

## In Affinity

1. **File → New**, 2400 × 1350 px, 72 DPI, RGB.
2. Place the wallpaper, set it to fill the canvas, and lock the layer.
3. Place each widget screenshot. If a screenshot has wallpaper around it, use a rounded rectangle (corner radius about 12 % of the widget's height) as a mask.
4. Add the shadow with **Layer → Layer Effects → Outer Shadow** using the values above.
5. **File → Export → PNG** into `docs-site/public/showcase/` with the slug as the name.

Save the `.afdesign` files outside the repo, or in `.assets/showcase-src/`, so the website only ships the PNGs.

## The README pictures

The README uses a different set of images: `.assets/previews/<slug>.jpg`, the small and medium sizes on a wallpaper. They were made from the playground. When your showcase images are done, you can point the README at them instead.
