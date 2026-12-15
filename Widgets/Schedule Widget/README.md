# Class Schedule

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-7D7AFF)
![Data](https://img.shields.io/badge/Data-Google%20Sheets%20(CSV)-30D158)
![Offline](https://img.shields.io/badge/Offline-last%20synced%20schedule-8E8E93)

<img width="60%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/schedule/schedule_showcase.png" alt="Schedule widget">

> Screenshots show the previous design. The widget now uses the repo's shared look: a card that follows light and dark mode, with an indigo accent.

Today's classes from a Google Sheet. The class that matters right now is shown big, with "Ends in 40 min" or "Starts in 1 hr 15 min" under it in the accent color. The rest of the day is listed underneath.

## What you need

- [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later)
- A Google account for the sheet. No API key.

## Setup

### 1. Make the sheet

Create a Google Sheet with this header row, spelled exactly like this:

| Day | Start | End | Title | Type | Section | Building | Location |
|---|---|---|---|---|---|---|---|
| Monday | 09:00 | 10:20 | Calculus I | Lecture | 01 | HH | 1102 |
| Monday | 13:30 | 15:20 | Physics | Lab | 03 | SC | B210 |
| Tuesday | 11:00 | 12:20 | Intro to CS | Lecture | 02 | LIB | 120 |

- **Day**: a day name (`Monday`) or a number from 0 to 6, where 0 is Sunday.
- **Start / End**: 24-hour time, `HH:MM`.
- **Title** is the only other column that has to be filled in. Type, Section, Building and Location are optional and show up as details.
- Don't put commas inside cells. The sheet is read as plain CSV.

### 2. Publish it as CSV

In Google Sheets: **File → Share → Publish to web**. Pick the tab with your classes, choose **Comma-separated values (.csv)** and press **Publish**. Copy the link. It looks like this:

```
https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?gid=0&single=true&output=csv
```

Anyone with this link can read the sheet, so leave out anything private.

### 3. Add the script

1. In Scriptable, tap **+**, paste in [`MyUniSchedule.js`](./MyUniSchedule.js) and name it `Schedule`.
2. Paste your link into `SHEET_URL` near the top.
3. Tap the play button. You should see today's classes. If you see "Add your sheet link", the link wasn't pasted in.
4. Long-press your Home Screen → **Edit → Add Widget → Scriptable**. Large shows the most.
5. Long-press the widget → **Edit Widget** and set **Script** to `Schedule`.

Changes to the sheet show up the next time the widget refreshes, about every 15 minutes.

## Widget parameter

| Parameter | Shows |
|---|---|
| *(empty)* | Today |
| `get fri` | Another day, marked "(preview)". Any day works: `get mon`, `get thursday`. |
| `full view` | Monday to Friday side by side. Use it on a large widget. |
| `test mon 10:30` | Pretends it's Monday at 10:30, to check how the widget looks during a class |

## Sizes

| Size | Content |
|---|---|
| Small | The day, the current or next class, its status and its start time |
| Medium | The same plus the location, and the next two classes |
| Large | The same plus up to five classes with type, section and room. Classes that are over are grayed out; the one in progress has its time in the accent color. |

When the day is done, the widget says "Done for the day". On a day with nothing in the sheet it says "No classes today".

## Lock Screen

- **Rectangular**: the day, the current or next class, and "Starts in 20 min · HH 1102".
- **Inline**: the class and its status on one line.

## Settings in the script

| Setting | Default | What it does |
|---|---|---|
| `SHEET_URL` | placeholder | Your published CSV link |
| `TAP_URL` | `""` | A link to open when you tap the widget, like your course portal. Empty opens Scriptable. |

## When something goes wrong

| The widget says | What to do |
|---|---|
| Add your sheet link | Paste your CSV link into `SHEET_URL` |
| Can't reach your sheet | No connection and nothing saved yet. Open the script once while online. |
| Offline · last updated Mon 9:41 AM | It couldn't reach the sheet, so it shows the last copy it saved (kept in iCloud Drive). |
| No classes today, but you have some | Check the Day column spelling and that the times are `HH:MM`. Run `test <day> <time>` to check. |

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
