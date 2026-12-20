# Notion Countdowns: setup guide

Birthdays, anniversaries and events from your own Notion database, as countdowns ("12 days") or time since ("3 years") on your Home Screen and Lock Screen. Each event keeps its own color, the small widget has next and reset buttons, and you can add events to Notion from the widget.

No Google Sheets, Apps Script or calendar setup is needed. If you want Google Calendar events and reminders, use the full [Countdown v2 pipeline](./README.md) instead.

**Time:** about 15 minutes, once. **You need:** an iPhone with [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later) and a free Notion account.

## How the pieces connect

- The **database** holds your events.
- The **integration** is a key that lets Scriptable read that one database. Notion calls it the *Internal Integration Secret*.
- **MasterConfig** is a small script that holds your database ID, so you only enter it once for all the Notion widgets.
- The **Keychain** is the iPhone's secure storage. The key goes there, not in any script.

The widget asks MasterConfig which database to read, takes the key from the Keychain, and asks Notion for the rows. Notion only answers if the database is connected to the integration.

If you already set up [Notion Quotes](../../Quote%20Widget/NotionQuotes-USAGE.md), you have the integration, the Keychain entry and MasterConfig. Do Step 1 and Step 3, add `countdownDatabaseId` to MasterConfig, and go to Step 6.

## Checklist

- [ ] 1. A Notion database with `Title`, `Event Date` and `Active?`
- [ ] 2. An integration, and its secret copied
- [ ] 3. The database connected to the integration
- [ ] 4. The secret saved in the Keychain
- [ ] 5. `MasterConfig` installed with your database ID
- [ ] 6. `NotionCountdowns` installed and tested in the app
- [ ] 7. The widget added to your Home Screen

---

## Step 1: Create the Notion database

The quickest way: duplicate the [Birthday & Event Tracker template](https://beautiful-bite-555.notion.site/Birthday-Event-Tracker-Dashboard-Template-9a0c958408aa829c8347816dec999b18) (**Duplicate**, top right), then check that its columns match the table below.

To build it yourself:

1. In Notion, make a new page and pick **Table** (or type `/database` and choose **Database - Full page**). Name it *Countdowns*.
2. Rename the first column (the one with the "Aa" icon) to `Title`.
3. Click **+** at the end of the header row to add each column below. Pick the type, then name it exactly as shown, including capital letters and the `?`.

| Column | Type | Needed? | What it's for |
|---|---|---|---|
| `Title` | Title | Yes | The event name, like "Mom" or "Conference" |
| `Event Date` | Date | Yes | The date to count to or from. For birthdays, use the real birth date with the year, so the widget can show the age. |
| `Active?` | Checkbox | Yes | Only ticked rows appear in the widget |
| `Event Type` | Select | Recommended | `Birthday`, `Anniversary`, `Event`, `Since`, `Special Event` or `Ended`. Changes the wording, like "Mom's Birthday". |
| `Widget Emoji` | Text or Select | Optional | Picks the event's icon: 🎂 a cake, 🥂 a glass, ✈️ a plane, 🔱 sparkles, anything else a calendar. Without it, the icon comes from `Event Type`. The widget draws SF Symbols, not the emoji. |
| `Widget Clr` | Text, Select or Formula | Optional | The event's color, as a hex code like `#8e44ad`. When it's empty, the widget picks one from the event's name, so it stays the same every day. |
| `Widget TxtClr` | Text, Select or Formula | Optional | Text color on the small widget, as hex. White when it's empty. |
| `Aliases` | Text | Optional | Other names you can use to pick the event in the widget parameter |

4. Add a few rows and tick **Active?** on each.

**Only for the `add` command:** create a database template for each event type, named `Birthday`, `Anniversary`, `Event`, `Since`, `SpecialEvent` and `Ended` (click the arrow next to **New** → **+ New template**). At minimum create `Birthday`; it's used when a type has no template.

## Step 2: Create a Notion integration

1. Go to [notion.so/profile/integrations](https://www.notion.so/profile/integrations) and click **New integration**.
2. Name it *Scriptable*, pick the workspace your database is in, leave the type as **Internal**, and save.
3. Under **Capabilities**, keep **Read content** on. Turn on **Insert content** too if you'll use the `add` command.
4. Next to **Internal Integration Secret**, click **Show** and then **Copy**. It starts with `ntn_` (older ones start with `secret_`).

Treat this secret like a password: anyone who has it can read every page you connect to the integration.

## Step 3: Connect the database to the integration

The integration can't see anything until you let it in.

1. Open your *Countdowns* database as a full page.
2. Click **⋯** (top right) → **Connections** → search for *Scriptable* → **Confirm**.

If you skip this, the widget can't find the database and says it can't reach Notion.

## Step 4: Save the secret in the Keychain

The easiest way is [SetupKeys](../../_Shared/SetupKeys.js): add it to Scriptable, run it, pick the key and paste it. Or do it by hand:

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
https://www.notion.so/Countdowns-1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d?v=...
                                 └──────── database ID ─────────┘
```

If the link has the page name in front (`Countdowns-`), leave it out. Copy only the last 32 characters before `?v=`. If the link has `?p=` in it, you copied a row, not the database.

If you duplicated the template, the database is inside the dashboard page. Open the database itself (hover over its title and click the arrow, or **⋯ → Open as full page**) before copying the link.

**Install MasterConfig:**

1. In Scriptable, tap **+**, paste in [`MasterConfig.example.js`](../../_Shared/MasterConfig.example.js), and name the script exactly `MasterConfig`.
2. Find `countdownDatabaseId: "YOUR_COUNTDOWN_DATABASE_ID"` and paste your ID between the quotes.
3. Leave `countdownDataSourceId` as `""`. The widget finds it on its own.

More about MasterConfig: [`_Shared/README.md`](../../_Shared/README.md).

## Step 6: Install the widget and test it

1. In Scriptable, tap **+**, paste in [`NotionCountdowns.js`](./NotionCountdowns.js), and name it `NotionCountdowns`.
2. Tap the play button. You should see a list of your events.
   - If you see **Can't reach Notion** or **No active events**, go to [Troubleshooting](#troubleshooting).
3. Long-press your Home Screen → **Edit** → **Add Widget** → **Scriptable**, then pick a size.
4. Long-press the new widget → **Edit Widget**:
   - **Script:** `NotionCountdowns`
   - **When Interacting:** Run Script
   - **Parameter:** leave it empty for the next upcoming event, or use the options below.

The widget refreshes about once an hour; iOS decides the exact timing. Changes you make in Notion show up at the next refresh.

## Step 7: Choose what it shows (widget parameter)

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
| `age` | Also show the age someone is turning (birthdays and anniversaries) |
| `col` | A grid of cards instead of the list (medium/large widget) |
| `pg2`, `pg3`, … | Next page of the list or grid |
| `theme:ocean` | Gradient theme instead of the default look: `midnight`, `indigo-waves`, `ocean`, `teal-glow`, `ember-horizon`, `rose-dust`, `rose-gold`, `sunset`, `sage`, `forest`, `amethyst`, `glacier`, `nord`, `graphite`, `lavender`, `aurora`, or `daily` (a different theme each day) |
| `gradient:off` | A solid background instead of a gradient |

Every event has one color, used everywhere: its `Widget Clr`, or one of nine colors picked from its name.

- **Small:** a dark card tinted with the event's color. At the top, the event's icon and name ("Mom's Birthday"). In the middle, the count in large light type and "days left" under it. At the bottom, a repeat icon and the next date ("Sun, 27 Dec"), and the buttons. On the day itself it shows a party popper and "Today", or "You are 27" for a birthday.
- **Medium and large:** a list of 3 or 7 events. Each row has a bar in the event's color, the icon and name, the repeat icon and the full date, and the count on the right. The list follows light and dark mode.

With a `theme:`, the small widget and the list use the theme's gradient instead, and a palette button on the small widget tries the next theme for the rest of the day (only for events without a `Widget Clr`).

On the small widget, the arrow button shows the next event and the circular arrow goes back to the nearest one (iOS 17 or later). If Notion can't be reached, the widget shows the last events it loaded and says **Offline**.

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

Run the script in the Scriptable app first: errors are easier to see there than on the Home Screen.

| Problem | What to do |
|---|---|
| `Module not found: MasterConfig` | The shared script must be named exactly `MasterConfig`, with that capitalization. |
| **Can't reach Notion** on the card | Check, in this order: you're online; the secret is saved (Step 4); the database is connected to the integration (Step 3); the ID in `MasterConfig` is the database's ID, 32 characters (Step 5). |
| **No active events** | No row has **Active?** ticked, or the column isn't named exactly `Active?`. |
| An event doesn't appear | Tick **Active?** and set **Event Date**. |
| `unauthorized` in the log | The secret is wrong or was reset in Notion. Copy it again and redo Step 4. |
| `object_not_found` in the log | The integration can't see the database. Redo Step 3, or check that the ID is the database's and not a row's. |
| **Offline** at the top of the widget | Notion couldn't be reached, so it shows the last events it loaded. It fixes itself when you're back online. |
| The event's color isn't used | Use a full hex code like `#8e44ad` in `Widget Clr`. Color names such as `blue` aren't supported. |
| **Couldn't add the event** | The message shows what Notion said. Usually **Insert content** is off on the integration, or the `Birthday` template is missing. |
| The buttons do nothing | Set **When Interacting** to **Run Script** in Edit Widget. Buttons need iOS 17 or later. |

More options are described in the comment block at the top of the script.
