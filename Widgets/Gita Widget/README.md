# Granthāgāra: Bhagavad Gita

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-D9A56B)
![API](https://img.shields.io/badge/API-none%20needed-30D158)
![Setup](https://img.shields.io/badge/Setup-30%20seconds-8E8E93)

A verse of the Bhagavad Gita each day, set in Palatino on a warm parchment card that turns to dusk in Dark Mode. Arrows on the widget step to the previous or next verse.

It needs no account, key or database. The script has 43 well-known verses built in, in Shri Purohit Swami's English translation (1935) with the Sanskrit, so the widget works offline. With the `all` parameter it reads the whole Gita, all 701 verses, from the free [vedicscriptures.github.io](https://vedicscriptures.github.io) API.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188). The arrows need iOS 17 or later.
2. In Scriptable, tap **+**, paste in [`Granthagara.js`](./Granthagara.js) and name it `Granthagara`.
3. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size.
4. Long-press the widget → **Edit Widget** and set **Script** to `Granthagara`. To use options, also fill in **Parameter** (see below).

Tapping the verse opens it on holy-bhagavad-gita.org, with the word-by-word meaning and commentary.

## The arrows

The arrows sit on each side of the reference.

- **›** shows the next verse, and **‹** the one before.
- With the built-in verses, the arrows go through all 43 in a mixed order. With `all`, they go through the Gita in order: 2.47, 2.48, 2.49.
- The next day starts again from that day's verse.
- `nobuttons` hides the arrows. A pinned verse, like `2.47`, never shows them.

## Widget parameter

Leave **Parameter** empty for one built-in verse a day. To change that, type one or more of these, separated by commas, in any order:

| Word | What it does |
|---|---|
| `2.47` | Always show this verse (chapter.verse). A verse that isn't built in loads once and is then saved. |
| `all` | Go through all 701 verses instead of the 43 built in. Needs a connection the first time each verse is shown. |
| `hourly` | A new verse every hour instead of every day |
| `sanskrit` | Show the Sanskrit verse above the English (medium and large) |
| `nobuttons` | Hide the previous and next arrows |
| `siva` | Swami Sivananda's translation instead of Purohit Swami's, for verses loaded from the API |
| `theme:<name>` | `auto` (the default), `parchment`, `dusk`, `sage`, `lavender`, `peach`, `sky`, `indigo`, `teal`, `ember` or `plum` |
| `lang:<name>` | Chapter names on the Lock Screen: `iast` (the default, like Sāṃkhya Yoga), `english`, `sanskrit` or `transliteration` |

Examples:

| Parameter | Result |
|---|---|
| *(empty)* | Today's verse, with arrows |
| `all, sanskrit` | A verse from anywhere in the Gita, with the Sanskrit |
| `2.47, theme:sage` | Always 2.47, on a sage green card |
| `hourly, nobuttons` | A new verse every hour, no arrows |

`auto` follows your phone: parchment in Light Mode, dusk in Dark Mode. The other themes stay the same in both.

A word the widget doesn't know shows "Unknown option", with the words it does know.

## Sizes

- **Small:** the verse, then the reference between the arrows.
- **Medium:** the verse in larger type, then "Bhagavad Gita 2.47" between the arrows. With `sanskrit`, the Sanskrit sits above it on two lines.
- **Large:** "Daily Wisdom" and the date at the top, then the Sanskrit (with `sanskrit`), the verse, the chapter's name, and the reference between the arrows.

Short verses get bigger type; long ones shrink to fit.

On the Lock Screen:

- **Circular:** the carved Om artwork, filling the circle. Set `OM_ART` at the top of the script to `"plain"` for a solid Om, or `"text"` for ॐ over the reference. The artwork is downloaded once from this repository ([`.assets/gita/`](https://github.com/rushhiii/Scriptable-iOSWidgets/tree/main/.assets/gita)) and kept on your phone; until it has been downloaded, the circle shows the text version.
- **Rectangular:** "Bhagavad Gita 2.47" and up to three lines of the verse.
- **Inline:** the reference and the chapter's name, like "2.47 · Sāṃkhya Yoga".

## Refresh and offline

The daily verse is the same all day and changes just after midnight. With `hourly`, it changes on the hour. iOS decides exactly when to redraw widgets, so a change can come a few minutes late.

The 43 built-in verses never need a connection. Verses loaded from the API are saved (the last 80), so they show offline too, with "offline" after the reference. If a verse from `all` can't load and isn't saved, the widget shows that day's built-in verse instead.

## Add your own verses

The built-in verses are in the `VERSES` list near the top of the script. Each line is the reference, the English and the Sanskrit:

```js
["3.30", "Surrender all thy actions to Me, ...", "मयि सर्वाणि कर्माणि ..."],
```

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii). Translation: Shri Purohit Swami, *The Geeta* (1935). Other translations and the Sanskrit are served by [vedicscriptures.github.io](https://vedicscriptures.github.io).
