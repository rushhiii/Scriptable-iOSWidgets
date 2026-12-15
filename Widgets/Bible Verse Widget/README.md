# Verse of the Day

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-409CFF)
![API](https://img.shields.io/badge/API-none%20needed-30D158)
![Setup](https://img.shields.io/badge/Setup-30%20seconds-8E8E93)

A Bible verse each day on your Home Screen or Lock Screen. You can stick to one topic, like hope or comfort, or get a new verse at every refresh.

It needs no account, key or sheet. The script has 42 verses built in, from the King James Version, so the widget works offline. Five other translations can load from [bible-api.com](https://bible-api.com), which is free and needs no key.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. In Scriptable, tap **+**, paste in [`VerseOfTheDay.js`](./VerseOfTheDay.js) and name it `Verse of the Day`.
3. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size.
4. Long-press the widget → **Edit Widget** and set **Script** to `Verse of the Day`. To use options, also fill in **Parameter** (see below).

Tapping the widget opens the verse on Bible Gateway.

## Widget parameter

Leave **Parameter** empty for one verse a day from every topic. To change that, type one or more of these words, separated by commas, in any order:

| Word | What it does |
|---|---|
| `hope`, `peace`, `strength`, `love`, `faith`, `wisdom`, `comfort` | Only verses on that topic |
| `random` | A different verse every time the widget refreshes, instead of one per day |
| `kjv` | King James Version. This is the default, and it's built in. |
| `bsb`, `web`, `asv`, `bbe`, `darby` | Berean Standard Bible, World English Bible, American Standard Version, Bible in Basic English or Darby. These load from bible-api.com. |
| `dark`, `light` | Always dark or always light. Without one, the widget follows your phone. |

Examples:

| Parameter | Result |
|---|---|
| *(empty)* | Today's verse, King James Version |
| `hope` | Today's verse about hope |
| `random, web` | A new verse at each refresh, World English Bible |
| `comfort, bbe, dark` | Today's verse about comfort, Bible in Basic English, always dark |

A word the widget doesn't know shows "Unknown option", with the words it does know.

## Sizes

- **Small:** "VERSE" at the top, then the verse, then the reference and translation, like "Psalm 46:1 · KJV".
- **Medium:** the same, with bigger type. The label reads "VERSE OF THE DAY", or "VERSE · HOPE" when you pick a topic.
- **Large:** the verse in large type, the reference in the accent color, and the translation's full name.

Short verses get bigger type, so each one fills its card. Long verses shrink to fit.

On the Lock Screen:

- **Circular:** the book and chapter, like "PSA" over "46:1".
- **Rectangular:** the reference and up to three lines of the verse.
- **Inline:** the reference, then the start of the verse.

## Add your own verses

The verses are in the `VERSES` list near the top of the script, grouped by topic. To add one, put a line like this under a topic:

```js
["Micah 6:8", "He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?"],
```

To add a topic, add a new group with its own name, like `grace: [ ... ],`. You can then use that name as a parameter. Write references the way bible-api.com reads them, like `1 John 4:19` or `Psalm 23:1`, so other translations still load.

## Refresh and offline

The daily verse is the same all day, and changes just after midnight. Every day goes through all the verses in a mixed order, so you see each one before any comes back. With `random`, the verse changes about every three hours. You can change this with `REFRESH_HOURS` at the top of the script.

The King James text is built in, so it never needs a connection. Other translations are saved after they load. When the widget is offline it shows the saved text, or the King James text, with "offline" after the reference.

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii). Scripture text: King James Version (public domain), and the translations served by [bible-api.com](https://bible-api.com).
