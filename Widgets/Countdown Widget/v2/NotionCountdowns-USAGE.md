# Notion Countdowns: setup guide

A Scriptable widget that reads birthdays, anniversaries and events straight from a Notion database. It shows countdowns ("12 days until…") or time since ("3 years since…") on the Home Screen and Lock Screen. You can also add new events from the widget parameter.

No Google Sheets, Apps Script or calendar setup is needed. For calendar reminders, use the full [Countdown v2 pipeline](./README.md) instead.

**You need:** an iPhone or iPad with [Scriptable](https://apps.apple.com/app/scriptable/id1405459188), and a free Notion account.

---

## Step 1: Create the Notion database

Create a full-page database in Notion with these properties. The names must match exactly, including capitals and the `?`.

| Property | Type | Required | What it's for |
|---|---|---|---|
| `Title` | Title | Yes | Event name, e.g. "Mom's birthday" |
| `Event Date` | Date | Yes | The date to count to or from. For birthdays, use the real birth date with its year. |
| `Active?` | Checkbox | Yes | Only checked rows appear in the widget. |
| `Event Type` | Select | Recommended | One of `Birthday`, `Anniversary`, `Event`, `Since`, `Special Event`, `Ended` |
| `Widget Emoji` | Text or Select | Optional | Icon shown on the widget, e.g. 🎂 |
| `Widget Clr` | Text, Select or Formula | Optional | Background color as hex, e.g. `#8e44ad` |
| `Widget TxtClr` | Text, Select or Formula | Optional | Text color as hex |
| `Aliases` | Text | Optional | Other names to select the event by in the widget parameter |

Add a few rows and tick **Active?** on each.

**Optional, only if you want the `add` command (Step 6):** create one database template per event type, named `Birthday`, `Anniversary`, `Event`, `Since`, `SpecialEvent` and `Ended`. At minimum create `Birthday`; it's the fallback for every type.

## Step 2: Create a Notion integration

1. Go to [notion.so/profile/integrations](https://www.notion.so/profile/integrations) and click **New integration**.
2. Name it (e.g. "Scriptable"), pick your workspace, and save.
3. Under **Capabilities**, keep **Read content** on. Turn on **Insert content** only if you'll use the `add` command.
4. Copy the **Internal Integration Secret**. You'll need it in Step 4.

## Step 3: Connect the database to the integration

Open your database as a full page, click **⋯** (top right) → **Connections** → find your integration → **Confirm**.

Without this step the widget gets "object not found" errors.

## Step 4: Install MasterConfig

This widget reads its settings from a shared script called `MasterConfig`.

1. Follow the [MasterConfig setup](../../_Shared/README.md). It walks you through creating the script and saving your Notion secret in the iOS Keychain.
2. In `MasterConfig`, set `countdownDatabaseId` to your database's ID. That's the 32-character string in the database URL, before `?v=`.
3. Leave `countdownDataSourceId` as `""`. The widget finds it automatically.

## Step 5: Add the widget

1. In Scriptable, tap **+**, paste in [`NotionCountdowns.js`](./NotionCountdowns.js), and name it `NotionCountdowns`.
2. Run it once in the app. You should see a preview of your next event. If you see an error, check [Troubleshooting](#troubleshooting).
3. Long-press your Home Screen → **Edit** → **Add Widget** → **Scriptable**, then pick a size.
4. Long-press the new widget → **Edit Widget**:
   - **Script:** `NotionCountdowns`
   - **When Interacting:** Run Script
   - **Parameter:** leave empty for the next upcoming event, or use the options below.

The widget refreshes about once an hour. iOS decides the exact timing.

## Step 6: Choose what it shows (widget parameter)

Options are comma-separated and case-insensitive. Combine them freely.

### Mode

| Parameter | Shows |
|---|---|
| *(empty)* or `countdown` | Days until the next event |
| `since` or `mode=since` | Time since an event (good for `Since` and `Ended` types) |

### Pick an event

| Parameter | Shows |
|---|---|
| `3` | The 3rd event in the list |
| `gym` | The event whose title or alias contains "gym" |

### Display options

| Parameter | Effect |
|---|---|
| `.days` `.weeks` `.months` `.years` `.hours` `.minutes` | Unit for since mode (also `wk`, `mo`, `yr`, `hr`, `min`) |
| `age` | Show age instead of days, for birthdays (small widget) |
| `col` | Grid of several events (medium/large widget) |
| `pg2`, `pg3`, … | Next page of the grid |
| `theme:ocean` | Color theme: `midnight`, `indigo-waves`, `ocean`, `teal-glow`, `ember-horizon`, `rose-dust`, `rose-gold`, `sunset`, `sage`, `forest`, `amethyst`, `glacier`, `nord`, `graphite`, `lavender`, `aurora`, or `daily` (a different theme each day, the default) |
| `gradient:off` | Solid background instead of a gradient |

An event's own `Widget Clr` overrides the theme.

### Lock Screen

Add a Scriptable widget to the Lock Screen, then use one of these layouts:

| Parameter | Layout |
|---|---|
| `topbar,5` | Inline text above the clock, 5th event |
| `since.circular.gym` | Circular, time since "gym" |
| `since.rect.streak` | Rectangular, time since "streak" |

### Examples

```
since,work anniversary
countdown,3
col,pg2
since.weeks.habit
theme:sunset,2
mode=since.rectangular.birthday
```

### Add an event from the widget

Set the parameter to an `add` command and run the widget once. The event is created in Notion and shown straight away; tapping the widget opens the new Notion page. Afterwards, set the parameter back to normal.

```
add, My birthday y 2006 m 5 d 12
add bday, Mom y 1971 m 11 d 8
add anni, Our anniversary y 2020 m 8 d 21
add event, Conference m 5 d 12
add since, Started project y 2024 m 1 d 3
```

- The comma after `add` (or `add <type>`) is required.
- Types: `bday`, `anni`/`ani`, `event`/`evt`, `since`, `special`, `end`/`ended`. The default is Birthday.
- `y`, `m`, `d` can come in any order. A missing part uses today's value.
- This needs **Insert content** on the integration, and the templates from Step 1.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Module not found: MasterConfig` | The shared script must be named exactly `MasterConfig`. See [Step 4](#step-4-install-masterconfig). |
| `unauthorized` or empty widget | The Notion secret isn't in the Keychain. Run `Keychain.set("notion_token", "…")` again. |
| `object_not_found` | The database isn't connected to the integration ([Step 3](#step-3-connect-the-database-to-the-integration)), or the database ID is wrong. |
| An event doesn't appear | Tick **Active?** and make sure **Event Date** is set. |
| Colors are ignored | Use full hex values like `#8e44ad` in `Widget Clr`. |
| `Notion template "Birthday" was not found` | Create a database template named `Birthday` (only needed for `add`). |

More options are described in the comment block at the top of the script.
