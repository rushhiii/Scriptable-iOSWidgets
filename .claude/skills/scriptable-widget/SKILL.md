---
name: scriptable-widget
description: Conventions and checklist for creating or changing a Scriptable iOS widget script in Widgets/ (ListWidget layout, small/medium/large sizes, widget parameters, network failure handling, caching, no hardcoded secrets). Use when writing, fixing, reviewing or adding a widget, or when a question is about the Scriptable API.
---

# Scriptable widget work

## 1. Know the runtime

- JavaScriptCore inside the Scriptable iOS app. Not Node and not a browser: no `require`/`import`, `fetch`, `window`, `document`, `setTimeout` loops or npm packages.
- The file is the body of an async function: top-level `await` and `return` are allowed.
- The first line is Scriptable's metadata comment. Keep it: `// icon-color: deep-purple; icon-glyph: sun;`
- Before using an API not already used in this repo, look it up with Context7: `query-docs` with library id `/websites/scriptable_app`. Don't guess method names or signatures.

## 2. Follow the house pattern

Read one or two existing widgets first (for example `Widgets/Weather Widget/MinimalWeather.js` and `Widgets/AQI Widget/OpenWeatherAQI.js`) and match their style:

- User settings as `UPPER_SNAKE_CASE` constants at the top, each with a comment. Placeholders for keys: `"YOUR_FREE_API_KEY"`.
- Colors as `new Color("#RRGGBB")` constants. Gradients via `LinearGradient`.
- Size-aware layout: branch on `config.widgetFamily` (`small`, `medium`, `large`; also `accessoryRectangular`, `accessoryCircular` and `accessoryInline` if lock screen is supported). Default to a sensible size when run in the app (`config.runsInWidget === false`).
- Read options from `args.widgetParameter`. Parse defensively and document the format in the README.
- End with:
  ```js
  if (config.runsInWidget) Script.setWidget(widget);
  else await widget.presentMedium(); // or the size the widget is designed for
  Script.complete();
  ```
- Set `widget.refreshAfterDate` when the data has a natural refresh interval.

## 3. Be reliable offline

- Wrap every `Request` in try/catch. On failure, show cached data or a clear message in the widget, never a blank or crashed widget.
- Cache with `FileManager.local()` (or `iCloud()` if the widget already uses it) and `fm.documentsDirectory()`.
- `Location.current()` can fail or be denied. Fall back to a configured location.

## 4. No secrets

- Never commit real keys or tokens. Use placeholders, widget parameters, or `Keychain.get/set` (with `Keychain.contains`).
- `Widgets/Countdown Widget/config.js` is private and gitignored. Do not read or recreate it with real values.

## 5. Check before handing back

1. `node scripts/check-widgets.mjs "<path to widget>.js"`: must pass.
2. Grep the diff for anything that looks like a real key (long hex/base64 strings, `sk-`, `ghp_`, `Bearer`).
3. Say plainly that the widget still has to be run in Scriptable on a device. List the sizes the user should test.

## New widget checklist (from .github/CONTRIBUTING.md)

- [ ] `Widgets/<Name> Widget/<Script>.js` with the metadata header
- [ ] `Widgets/<Name> Widget/README.md`: what it shows, setup, parameters, API keys needed, data format
- [ ] Screenshot(s) in `.assets/<name>/` (ask the user; you cannot take them)
- [ ] Docs page `docs-site/content/docs/widgets/<name>-widget.mdx`, with the format copied from a sibling page
- [ ] Entry in `docs-site/content/docs/widgets/index.mdx`, `docs-site/content/docs/changelog.mdx` and the root `README.md` widget lineup
- [ ] Commit message like `feat(<widget>): …` / `fix(<widget>): …`
