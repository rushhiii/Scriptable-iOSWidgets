# Countdowns

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-40C8E0)
![Data](https://img.shields.io/badge/Data-Google%20Sheets-30D158)
![Offline](https://img.shields.io/badge/Offline-last%20synced%20events-8E8E93)

<img width="60%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/countdown/countdown_m.PNG" alt="Countdown widget">

> Screenshots show the previous design. The widget now uses the repo's shared look: a card that follows light and dark mode, with a teal accent and the number of days as the big number.

Days until the birthdays, anniversaries and dates you care about, read from a Google Sheet. Events repeat every year, so you add each one once.

## Which version?

| Version | Data | Extras |
|---|---|---|
| **v1**, this page: [`MyCountdowns.js`](./MyCountdowns.js) | Google Sheet through a small Apps Script | The simplest setup |
| **v2**: [`v2/MyCountdowns-v2.js`](./v2/MyCountdowns-v2.js) | Google Sheet | Reminders a week and a day before, sync from Google Calendar. [Guide](./v2/README.md) |
| **Notion**: [`v2/NotionCountdowns.js`](./v2/NotionCountdowns.js) | Your Notion database | A color per event, next and reset buttons on the widget, add events from Shortcuts. [Guide](./v2/NotionCountdowns-USAGE.md) |

## Setup

### 1. Make the sheet

Create a Google Sheet with these columns in row 1:

| name | date | icon |
|---|---|---|
| Mom | 1975-09-25 | 🎂 |
| Sam & Alex | 2019-06-14 | 🥂 |
| Graduation | 2027-05-20 | |

- **date** is the original date, `YYYY-MM-DD`. For a birthday, use the birth year so the widget can show the age.
- **icon** is optional. Four icons change how the event is described:

| Icon | Shown as | With `age` |
|---|---|---|
| 🎂 | Mom's Birthday | turning 52 |
| 🥂 | Sam & Alex's Anniversary | 6 yrs together |
| 🗓 | Together | 6 yrs together |
| 🔱 | Observance | 6 yrs observed |

Any other icon, or none, is a plain countdown. A fourth `color` column from older setups is ignored now; every event uses the teal accent.

### 2. Turn the sheet into a link Scriptable can read

1. In the sheet, open **Extensions → Apps Script**.
2. Delete what's there and paste this:

   ```js
   function doGet() {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
     const rows = sheet.getDataRange().getValues();
     const events = [];
     for (let i = 1; i < rows.length; i++) {
       const [name, date, icon = ""] = rows[i];
       if (!name || !date) continue;
       const formatted = date instanceof Date
         ? Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd")
         : date;
       events.push({ name, date: formatted, icon });
     }
     return ContentService.createTextOutput(JSON.stringify(events))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```

3. **Deploy → New deployment**. Click the gear next to "Select type" and pick **Web app**.
4. Set **Execute as** to *Me* and **Who has access** to *Anyone*. Press **Deploy** and allow access when Google asks.
5. Copy the **Web app URL**. It ends in `/exec`.

Open that URL in a browser to check it: you should see your events as text, like `[{"name":"Mom","date":"1975-09-25","icon":"🎂"}]`.

"Anyone" means anyone with the link can read the names and dates in this sheet. The link is long and random, but don't put anything secret in it.

### 3. Add the script

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. Tap **+**, paste in [`MyCountdowns.js`](./MyCountdowns.js) and name it `Countdowns`.
3. Paste your Web app URL into `SHEET_API_URL` on line 6.
4. Tap the play button. You should see a scrollable list of your events.
5. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size, then **Edit Widget** and set **Script** to `Countdowns`.

When you add rows to the sheet later, the widget picks them up within the hour. You don't need to deploy again. You only deploy again if you change the Apps Script code: **Deploy → Manage deployments → Edit → New version**.

## Widget parameter

Combine parts with commas, like `mom, age` or `col, pg2`.

| Part | What it does |
|---|---|
| *(empty)* | Small: the next event. Medium and large: a list of what's coming up. |
| a name, like `mom` | Small: show that event. Partial names work. |
| a number, like `3` | Small: show the third row of the sheet |
| `age` | Add the age or the number of years, like "turning 52" |
| `col` | Medium and large: a grid of cards instead of a list |
| `pg2`, `pg3` … | Medium and large: the next page of events |

## Sizes

| Size | Content |
|---|---|
| Small | One event: what kind it is, the days left as the big number, the name and the date |
| Medium | List: 3 events, or grid: 4 |
| Large | List: 7 events, or grid: 10 |

On the day of an event, the number becomes "Today".

## Lock Screen

- **Circular**: the icon and the number of days.
- **Rectangular**: the kind of event, the name, and the days and date.
- **Inline**: "Mom's Birthday in 12 days".

The Lock Screen uses the same parameter as the small size.

## When something goes wrong

| The widget says | What to do |
|---|---|
| Can't load your events | Check `SHEET_API_URL` and your connection. Open the Web app URL in a browser to see if it works. |
| No events yet | The sheet has no row with both a name and a date |
| Nothing on page 3 | You asked for a page past the end. Use `pg1`. |
| Wrong day by one | Make sure the date column is a real date or `YYYY-MM-DD` text. |

If the sheet can't be reached, the widget shows the last events it saved.

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
