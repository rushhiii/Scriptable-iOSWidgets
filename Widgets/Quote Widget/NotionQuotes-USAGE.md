# Notion Quotes: setup guide

A Scriptable widget that shows quotes from your own Notion database. It picks a quote that fits each widget size, colors it by author, and works on the Home Screen (small to iPad extra-large) and the Lock Screen. You can filter by author or source, step through quotes, and add new quotes from the widget parameter.

For a Google Sheets version, see the [Quote widget README](./README.md).

**You need:** an iPhone or iPad with [Scriptable](https://apps.apple.com/app/scriptable/id1405459188), and a free Notion account.

---

## Step 1: Create the Notion database

Create a full-page database in Notion. Only `Quote` is required; the other properties unlock filters.

| Property | Type | Required | What it's for |
|---|---|---|---|
| `Quote` | Title | Yes | The quote text |
| `Author` | Select | Recommended | Who said it. Drives `author:` filters and per-author colors. |
| `Reference` | Text | Optional | Source or attribution. Shown when `Author` is empty. |
| `Source type` | Select or Multi-select | Optional | e.g. `Book`, `Poetry`, `Movie`, `Song`. Drives `source:` filters. |
| `Language` | Select, Multi-select or Text | Optional | For `language:` filters |
| `Place` | Select, Multi-select or Text | Optional | For `place:` filters |
| `Show`, `Pin`, `Personal` | Checkbox | Optional | For `show`, `pin`, `personal` filters |
| `char_count` | Formula: `length(prop("Quote"))` | Recommended | Lets the widget quickly pick quotes that fit each size |

Add a few quotes.

> By default the widget skips quotes whose **Source type** is `Song` or whose **Language** is `Hindi`. Use `mode:songs` to show songs, or edit `BASELINE_MODE_PRESET` in the script.

## Step 2: Create a Notion integration

1. Go to [notion.so/profile/integrations](https://www.notion.so/profile/integrations) and click **New integration**.
2. Name it (e.g. "Scriptable"), pick your workspace, and save.
3. Under **Capabilities**, keep **Read content** on. Turn on **Insert content** if you want to add quotes from the widget.
4. Copy the **Internal Integration Secret**. You'll need it in Step 4.

## Step 3: Connect the database to the integration

Open your database as a full page, click **⋯** → **Connections** → find your integration → **Confirm**.

## Step 4: Install MasterConfig

This widget reads its settings from a shared script called `MasterConfig`.

1. Follow the [MasterConfig setup](../_Shared/README.md). It walks you through creating the script and saving your Notion secret in the iOS Keychain.
2. In `MasterConfig`, set `quotesDatabaseId` to your database's ID. That's the 32-character string in the database URL, before `?v=`.
3. Leave `quotesDataSourceId` and `controlPageId` as `""` unless you need the advanced features below.

## Step 5: Add the widget

1. In Scriptable, tap **+**, paste in [`NotionQuotes.js`](./NotionQuotes.js), and name it `NotionQuotes`.
2. Run it once in the app to check that a quote appears.
3. Long-press your Home Screen → **Edit** → **Add Widget** → **Scriptable**, then pick a size.
4. Long-press the new widget → **Edit Widget**:
   - **Script:** `NotionQuotes`
   - **Parameter:** leave empty for a quote that changes every hour, or use the options below.

## Step 6: Choose what it shows (widget parameter)

Sections are separated by commas. Filters inside the first section are joined with periods.

### Filters

| Parameter | Shows |
|---|---|
| `author:seneca` | Quotes by Seneca (`author:seneca\|rumi` for several) |
| `source:book` | Only that source type |
| `search:remember` | Quotes containing "remember" |
| `title:love` | Quotes whose title contains "love" |
| `excludeauthor:rumi` | Everything except Rumi (also `excludesource:`, `excludetitle:`, `excludeplace:`, `excludelanguage:`) |
| `language:english`, `place:india` | Filter by those properties |
| `pin`, `show`, `personal` | Only quotes with that checkbox ticked (`pin:false` for the opposite) |
| `author:seneca.source:book` | Combine filters with periods |

### Refresh

| Parameter | Quote changes |
|---|---|
| *(empty)* or `hourly` | Every hour |
| `daily` | Once a day |
| `random` | At random intervals |
| `15min`, `30min`, `2hr` | At that interval |

### Size and navigation

| Parameter | Effect |
|---|---|
| `s`, `m`, `l`, `xl` | Force a layout size (`xl` for iPad) |
| `next`, `previous` | Step to the next or previous fitting quote |
| `next,5` | Jump 5 quotes ahead |
| `randomquote` | Pick a new fitting quote now, keeping the refresh setting |
| `index:4` | The 5th quote in the current filtered list |
| `page` | Also show the Notion page's content (Home Screen only) |

### Lock Screen

Add a Scriptable widget to the Lock Screen with this script. iOS picks the layout from the slot:
- **Inline:** quotes up to 25 characters
- **Circular:** a quote symbol with the author
- **Rectangular:** up to four lines of quote

### Examples

```
author:seneca,daily
source:poetry,m
search:courage,random
mode:songs
next,5
```

## Optional: presets (named modes)

Presets save filter combinations under a name, such as `mode:stoic` or `mode:books`.

1. Set the parameter to `template` and run the widget once. It writes `.source/quotes/notion_presets_template.json` to your Scriptable iCloud folder (Files app → iCloud Drive → Scriptable). The file lists your authors and source types.
2. Edit it, then save it as `.source/quotes/notion_presets.json`. Each mode can set `authors`, `sourceTypes`, `excludeAuthors`, `excludeSourceTypes`, `excludeTitles`, `excludePlaces` and `excludeLanguages`.
3. Use `mode:<name>` in the parameter. Run with `list` to see all modes, or `sync` to drop authors and source types that no longer exist.

Without a presets file, only the default `all` mode exists.

## Optional: add quotes from the widget

Set the parameter to an `add` command and run the widget once. The quote is created in Notion and shown straight away; tapping the widget opens the new page.

```
add, The path reveals itself only to those who move.
add quote, A standard quote
add songs, A song lyric
```

- This needs **Insert content** on the integration.
- To apply Notion templates (`Lines`, `Quote`, `Song's lines`, `Movie/shows lines`), set `quotesDataSourceId` in MasterConfig. Without it, quotes are added with no template.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Module not found: MasterConfig` | The shared script must be named exactly `MasterConfig`. |
| No quotes, or `unauthorized` | Save the secret again with `Keychain.set("notion_token", "…")`, and check the database ID. |
| `object_not_found` | Connect the database to the integration ([Step 3](#step-3-connect-the-database-to-the-integration)). |
| Songs don't show | Songs are excluded by default. Use `mode:songs`. |
| `Unknown mode` in the log | That preset isn't in your presets file. See [presets](#optional-presets-named-modes). |
| Long quotes never appear on small widgets | Expected: the widget only picks quotes that fit. Use a larger size. |

The full list of options is in the comment block at the top of the script.
