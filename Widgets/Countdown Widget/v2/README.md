# Countdowns v2: Notion, Sheets and Calendar

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-40C8E0)
![Data](https://img.shields.io/badge/Data-Notion%20→%20Sheets%20→%20Calendar-30D158)
![Reminders](https://img.shields.io/badge/Reminders-week%20and%20day%20before-8E8E93)

![Countdown widget v2](https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/countdown/countdown_v2_showcasee.png)

> Screenshots show the previous design. The widget now uses the repo's shared look: a card that follows light and dark mode, with a teal accent and the days left as the big number.

A birthday and event tracker that lives in Notion, is copied into a Google Sheet, puts each event on your Google Calendar, and shows the countdowns on your Home Screen. The widget also sends its own reminder a week before and a day before each event.

## Pick the right setup

This folder has two widgets. Most people want the second one.

| | **MyCountdowns-v2** (this page) | **NotionCountdowns** |
|---|---|---|
| Reads from | A Google Sheet, kept in sync with Notion | Notion directly |
| Google Calendar events | Yes, through Apps Script | No |
| Phone reminders | Yes, a week and a day before | No |
| Buttons on the widget | No | Next event and reset |
| A color per event | No | Yes, from a Notion column |
| Setup time | About 45 minutes | About 15 minutes |
| Guide | below | [NotionCountdowns setup guide](./NotionCountdowns-USAGE.md) |

If you don't need calendar events, use **NotionCountdowns**.

## How the pieces connect

```
Notion database  →  Google Sheet (tab "Main")  →  Apps Script  →  Google Calendar
                                                       ↓
                                              JSON link  →  Scriptable widget  →  reminders on your phone
```

- **Notion** is where you add and edit events.
- **Google Sheets** holds a copy, kept in sync by the Addsync add-on.
- **Apps Script** (inside the sheet) creates the calendar events and serves the list to the widget as a link.
- **The widget** reads that link, shows the countdowns, and schedules the reminders.

## Setup

### 1. Get the Notion database

Duplicate the [Birthday & Event Tracker template](https://beautiful-bite-555.notion.site/Birthday-Event-Tracker-Dashboard-Template-9a0c958408aa829c8347816dec999b18) into your workspace (**Duplicate**, top right). Add a few events.

![Notion dashboard](https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/countdown/notion-dashboard.png)

### 2. Copy it into a Google Sheet

1. Make a Google Sheet, for example *Countdowns*, and name its first tab `Main`.
2. Install the Addsync add-on: **Extensions → Add-ons → Get add-ons**, then search for *Addsync*.
3. In Addsync, create a connection from your Notion database to the `Main` tab and map these fields:
   Event Name, Event Date, Event Type, Owner Timezone, All Day?, Exact Local Time, Relative Reminders, Notes, Active?, Widget Emoji, Widget Clr.
4. Start with one-way sync (Notion to Sheets). Turn on "sync back" later only if you want edits in the sheet to go back to Notion.

The widget itself only needs **Event Name**, **Event Date** and **Widget Emoji**. The other columns are for the calendar events. [USAGE.md](./USAGE.md) explains each column.

### 3. Add the Apps Script

1. In the sheet, open **Extensions → Apps Script**.
2. Add three files and paste in the code from [`apps-scripts/`](./apps-scripts/):

   | File | What it does |
   |---|---|
   | [`Code.gs`](./apps-scripts/Code.gs) | Serves the event list to the widget |
   | [`event_sync.gs`](./apps-scripts/event_sync.gs) | Creates and updates the Google Calendar events |
   | [`cleanup_events.gs`](./apps-scripts/cleanup_events.gs) | Optional. Deletes every event the tracker created, if you want to start over. |

3. In `event_sync.gs`, set `CALENDAR_ID` to `primary` or the ID of a calendar you made for this (Google Calendar → the calendar's settings → **Integrate calendar → Calendar ID**).
4. Select `setupTriggers` in the function menu and press **Run** once. Allow access when Google asks. From then on, editing the sheet updates the calendar.
5. **Deploy → New deployment → Web app**. Set **Execute as** to *Me* and **Who has access** to *Anyone*. Press **Deploy** and copy the URL that ends in `/exec`.

Open that URL in a browser to check it. You should see your events as text.

### 4. Add the widget

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. Tap **+**, paste in [`MyCountdowns-v2.js`](./MyCountdowns-v2.js) and name it `Countdowns v2`.
3. Fill in the settings at the top:

   | Setting | What to put |
   |---|---|
   | `SHEET_API_URL` | The `/exec` link from step 3 |
   | `HARDCODED_SPREADSHEET_ID` | The ID in your sheet's URL, between `/d/` and `/edit` |
   | `HARDCODED_SHEET` | `Main`, or the tab's number after `gid=` in the URL |

4. Tap the play button. The first run asks to send notifications; allow it to get the reminders.
5. Add a Scriptable widget to your Home Screen and set **Script** to `Countdowns v2`.

## Widget parameter

The same as the [v1 widget](../README.md#widget-parameter): a name or number to pick the event on small, `age` for "turning 30", `col` for a grid, and `pg2` for the next page. Combine them with commas.

## Sizes

| Size | Content |
|---|---|
| Small | The next event, with the days left as the big number |
| Medium | List: 3 events, or grid (`col`): 4 |
| Large | List: 7 events, or grid (`col`): 10 |
| Lock Screen | Circular, rectangular and inline |

## Reminders

Each time the widget refreshes, it schedules two notifications for every upcoming event: a week before and a day before, at 9 AM. It remembers what it scheduled, so you don't get duplicates.

| Setting | Default | What it does |
|---|---|---|
| `HARDCODED_NOTIFY_HOUR` | `9` | Hour of the day for reminders, 0 to 23 |
| `NOTIFY_TITLE_WEEK`, `NOTIFY_BODY_WEEK` | "1 wk until {name}" | Text of the week-before reminder |
| `NOTIFY_TITLE_DAY`, `NOTIFY_BODY_DAY` | "1 day until {name}" | Text of the day-before reminder |
| `HARDCODED_TEST_MODE` | `false` | `true` sends test reminders a few seconds after a run |

You can use `{name}`, `{icon}`, `{formattedDate}` and `{suffix}` (like "'s Birthday") in the text.

Google Calendar can also remind you about the same events. Pick one source and turn off the other's notifications so you don't get each reminder twice.

## When something goes wrong

| Problem | What to do |
|---|---|
| "Can't load your events" | Open the `/exec` link in a browser. If it shows an error, deploy the Apps Script again. Check that `HARDCODED_SHEET` matches the tab. |
| "No events yet" | The sheet has no row with both a name and a date. Check that Addsync ran. |
| Dates are a day off | Make sure **Event Date** is a date column in Notion and Owner Timezone is filled in. |
| Calendar events don't appear | Run `setupTriggers` again and check `CALENDAR_ID`. Look at **Executions** in Apps Script for errors. |
| Edits in Notion don't show up | Addsync runs on a schedule. Run it by hand from the add-on, or wait for the next sync. |

More detail: [USAGE.md](./USAGE.md) for daily use and the columns, [HOW_IT_WORKS.md](./HOW_IT_WORKS.md) for the developer view.

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
