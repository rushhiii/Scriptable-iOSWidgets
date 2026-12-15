# Quotes

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-C8A27A)
![Data](https://img.shields.io/badge/Data-Google%20Sheets%20or%20Notion-30D158)
![Offline](https://img.shields.io/badge/Offline-last%20quote-8E8E93)

<img width="60%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/quotes/quote_m_1.png" alt="Quote widget">

> Screenshots show the previous design. The widgets now use the repo's shared look: a card that follows light and dark mode, with a warm tan accent and the quote as the main element.

There are three quote widgets in this folder. Pick one:

| Script | Quotes come from | Setup | Best for |
|---|---|---|---|
| [`MyQuotes.js`](./MyQuotes.js) | A Google Sheet, one tab per category | 1 minute with the included sheet, 10 with your own | Curated collections, like the Gita or Marcus Aurelius |
| [`NotionQuotes.js`](./NotionQuotes.js) | Your Notion database | About 15 minutes, [step-by-step guide](./NotionQuotes-USAGE.md) | Quotes you collect yourself, with filters and an add-from-widget action |
| [`light version/quote.js`](./light%20version/quote.js) | zenquotes.io | None | A daily quote with nothing to set up |

The rest of this page covers `MyQuotes.js`.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. In Scriptable, tap **+**, paste in [`MyQuotes.js`](./MyQuotes.js) and name it `Quotes`.
3. Tap the play button. You should see a quote from Machiavelli, the default category.
4. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size.
5. Long-press the widget → **Edit Widget**, set **Script** to `Quotes`, and set **Parameter** to a category if you want one (below).

It works right away with the shared sheet that's already in the script.

## Widget parameter

Up to three parts, separated by commas, in any order. All of them are optional.

| Part | Values | What it does |
|---|---|---|
| Category | `myquotes`, `gita`, `zen`, `machiavelli`, `aurelius`, `fyodor`, `kafka` | Which tab of the sheet to read |
| Length | `s`, `m`, `l` | Pick short, medium or long quotes. By default it matches the widget size. |
| Row | a number, like `540` | Always show the quote on that row of the sheet |

Examples: `kafka` · `gita, m` · `aurelius, 37`

Quotes are sorted by length so they fit: short is up to 140 characters (quote plus author), medium is 141 to 260, long is over 260. The quote changes at midnight. A small and a medium widget with the same category show different quotes.

## Sizes

All sizes have the same layout: a "QUOTE · CATEGORY" eyebrow with a quote mark, the quote, and "— Author" at the bottom. Larger sizes use a bigger font and allow more lines.

## Lock Screen

- **Rectangular**: the quote (up to three lines) and the author.
- **Inline**: the start of the quote on one line.

## Use your own sheet

1. Make a Google Sheet. Each tab is one category, and the tab name is what you type in the parameter, in lowercase (for example `stoics`).
2. Put the quote in column A and the author in column B. Row 1 is a header row.
3. **Share → General access → Anyone with the link → Viewer.** The widget can't read a private sheet.
4. Copy the sheet ID from its URL, the part between `/d/` and `/edit`:
   `https://docs.google.com/spreadsheets/d/`**`1amFMwf_j83e...Ww84`**`/edit`
5. In the script, paste it into `SHEET_ID`, add your tab names to `validCategories`, and (optionally) a display name to `CATEGORY_NAMES`.
6. Set `defaultCategory` to the tab you want when the parameter is empty.

## Settings in the script

| Setting | Default | What it does |
|---|---|---|
| `defaultCategory` | `"machiavelli"` | The category when the parameter is empty |
| `SHEET_ID` | the shared sheet | Which Google Sheet to read |
| `USE_SHEET_COLORS` | `false` | Columns C and D can hold a text and background color for each quote (like `#F5F5F5`). The shared look ignores them; set this to `true` to use them. |

## When something goes wrong

| The widget says | What to do |
|---|---|
| Can't reach the quote sheet | No connection and no saved quote yet, or the sheet isn't shared publicly |
| Unknown category "xyz" | The parameter has a word that isn't a category or a size. The widget lists the valid ones. |
| "offline" after the author | It couldn't reach the sheet and shows the last quote it saved |

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
