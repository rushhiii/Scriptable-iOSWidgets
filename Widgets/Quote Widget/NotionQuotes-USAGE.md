# Notion Quotes: setup guide

Show quotes from your own Notion database on your Home Screen and Lock Screen. The widget picks a quote that fits each widget size, can filter by author or source, and can add new quotes to Notion for you.

If you'd rather use a Google Sheet, see the [Quote widget README](./README.md). For a quote with no setup at all, use the [light version](./light%20version/README.md).

**Time:** about 15 minutes, once. **You need:** an iPhone with [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later) and a free Notion account. A computer makes steps 1 to 3 easier, but the Notion app works too.

## How the pieces connect

- The **database** holds your quotes.
- The **integration** is a key that lets Scriptable read that one database. Notion calls it the *Internal Integration Secret*.
- **MasterConfig** is a small script that holds your database ID, so you only enter it once for all the Notion widgets.
- The **Keychain** is the iPhone's secure storage. The key goes there, not in any script.

The widget asks MasterConfig which database to read, takes the key from the Keychain, and asks Notion for the rows. Notion only answers if the database is connected to the integration.

## Checklist

- [ ] 1. A Notion database with a `Quote` column
- [ ] 2. An integration, and its secret copied
- [ ] 3. The database connected to the integration
- [ ] 4. The secret saved in the Keychain
- [ ] 5. `MasterConfig` installed with your database ID
- [ ] 6. `NotionQuotes` installed and tested in the app
- [ ] 7. The widget added to your Home Screen

---

## Step 1: Create the Notion database

1. In Notion, make a new page and pick **Table** (or type `/database` and choose **Database - Full page**). Name it *Quotes*.
2. Rename the first column (the one with the "Aa" icon) to `Quote`. This is the only column you need.
3. To add more columns, click **+** at the end of the header row, pick the type, and name it exactly as below. Names must match, including capital letters.

| Column | Type | Needed? | What it's for |
|---|---|---|---|
| `Quote` | Title | Yes | The quote text |
| `Author` | Select | Recommended | Who said it. Used by `author:` filters, and for colors with `theme:auto`. |
| `Reference` | Text | Optional | Where it's from. Shown when `Author` is empty. |
| `Source type` | Select or Multi-select | Optional | Like `Book`, `Poetry`, `Movie`, `Song`. Used by `source:` filters. |
| `Language` | Select, Multi-select or Text | Optional | Used by `language:` filters |
| `Place` | Select, Multi-select or Text | Optional | Used by `place:` filters |
| `Show`, `Pin`, `Personal` | Checkbox | Optional | Used by the `show`, `pin` and `personal` filters |
| `char_count` | Formula: `length(prop("Quote"))` | Recommended | Lets the widget find quotes that fit each size faster |

4. Add a few quotes, one per row.

By default the widget skips quotes whose **Source type** is `Song` or whose **Language** is `Hindi`. Use `mode:songs` to show songs, or change `BASELINE_MODE_PRESET` in the script.

## Step 2: Create a Notion integration

1. Go to [notion.so/profile/integrations](https://www.notion.so/profile/integrations) and click **New integration**.
2. Name it *Scriptable*, pick the workspace your database is in, leave the type as **Internal**, and save.
3. Under **Capabilities**, keep **Read content** on. Turn on **Insert content** too if you want to add quotes from the widget.
4. Next to **Internal Integration Secret**, click **Show** and then **Copy**. It starts with `ntn_` (older ones start with `secret_`).

Treat this secret like a password: anyone who has it can read every page you connect to the integration.

## Step 3: Connect the database to the integration

The integration can't see anything until you let it in.

1. Open your *Quotes* database as a full page.
2. Click **⋯** (top right) → **Connections** → search for *Scriptable* → **Confirm**.

If you skip this, the widget can't find the database and says it can't reach Notion.

## Step 4: Save the secret in the Keychain

The easiest way is [SetupKeys](../_Shared/SetupKeys.js): add it to Scriptable, run it, pick the key and paste it. Or do it by hand:

1. In Scriptable, tap **+** to make a new script.
2. Paste this, with your secret between the quotes:
   ```js
   Keychain.set("notion_token", "ntn_your_secret_here")
   ```
3. Tap the play button once. Nothing visible happens; that's expected.
4. Delete this script. The secret stays in the Keychain.

## Step 5: Install MasterConfig with your database ID

**Find the database ID.** Copy a link to the database:

- On a computer: open the database as a full page and copy the address from the browser.
- On iPhone: open the database, tap **⋯** or **Share**, then **Copy link**.

The link looks like one of these. The ID is the 32 letters and numbers just before the `?`:

```
https://www.notion.so/yourname/1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d?v=...
https://www.notion.so/Quotes-1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d?v=...
                             └──────── database ID ─────────┘
```

If the link has the page name in front (`Quotes-`), leave it out. Copy only the last 32 characters before `?v=`. If the link has a `?p=` or `#` part, you copied a row, not the database. Go back to the database itself.

**Install MasterConfig:**

1. In Scriptable, tap **+**, paste in [`MasterConfig.example.js`](../_Shared/MasterConfig.example.js), and name the script exactly `MasterConfig`.
2. Find `quotesDatabaseId: "YOUR_QUOTES_DATABASE_ID"` and paste your ID between the quotes.
3. Leave `quotesDataSourceId` and `controlPageId` as `""`. They're only for the optional features at the end of this guide.

More about MasterConfig: [`_Shared/README.md`](../_Shared/README.md).

## Step 6: Install the widget and test it

1. In Scriptable, tap **+**, paste in [`NotionQuotes.js`](./NotionQuotes.js), and name it `NotionQuotes`.
2. Tap the play button. You should see one of your quotes on a card.
   - If you see **Can't reach Notion**, go to [Troubleshooting](#troubleshooting).
3. Long-press your Home Screen → **Edit** → **Add Widget** → **Scriptable**, then pick a size.
4. Long-press the new widget → **Edit Widget**:
   - **Script:** `NotionQuotes`
   - **Parameter:** leave it empty for a new quote every hour, or use the options below.

New quotes you add in Notion show up the next time the widget refreshes.

## Step 7: Choose what it shows (widget parameter)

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

### Look

By default the widget uses the same look as the other widgets in this repo: a card that follows light and dark mode, with a tan accent. Colors are optional:

| Parameter | Effect |
|---|---|
| `theme:auto` | Color the card by author, then by source type |
| `theme:sage` | A named palette, e.g. `sage`, `lavender`, `peach`, `sky`, `rose`, `saffron`, `roseDust`, `indigoWaves` (full list in `COLOR_THEME_VARIANTS` in the script) |

If Notion can't be reached, the widget shows a quote from the last list it loaded and adds **offline** after the author.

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

Run the script in the Scriptable app first: errors are easier to see there than on the Home Screen.

| Problem | What to do |
|---|---|
| `Module not found: MasterConfig` | The shared script must be named exactly `MasterConfig`, with that capitalization. |
| **Can't reach Notion** on the card | Check, in this order: you're online; the secret is saved (Step 4); the database is connected to the integration (Step 3); the ID in `MasterConfig` is the database's ID, 32 characters (Step 5). |
| `unauthorized` in the log | The secret is wrong or was reset in Notion. Copy it again and redo Step 4. |
| `object_not_found` in the log | The integration can't see the database. Redo Step 3, or check that the ID is the database's and not a row's. |
| The card says **offline** after the author | Notion couldn't be reached, so it's showing a quote from the last list it loaded. It fixes itself when you're back online. |
| Songs don't show | Songs are skipped by default. Use `mode:songs`. |
| `Unknown mode` in the log | That preset isn't in your presets file. See [presets](#optional-presets-named-modes). |
| Long quotes never appear on small widgets | That's expected: the widget only picks quotes that fit. Use a larger size. |
| A filter shows nothing | Check the column names match exactly (`Author`, `Source type`), and that the value matches what's in Notion. |

The full list of options is in the comment block at the top of the script.
