<h1 align="center">Scriptable iOS Widgets</h1>

<p align="center">
  Sixteen free Home Screen and Lock Screen widgets for <a href="https://apps.apple.com/app/scriptable/id1405459188">Scriptable</a>.<br />
  One design, light and dark mode, and no API keys in the code.
</p>

<p align="center">
  <img alt="Scriptable iOS Widgets: a wall of the widgets in this collection, small, medium and large, in light and dark" width="100%" src="./.assets/previews/home-screen.jpg" />
</p>

<p align="center">
  <a href="https://scriptablehub.vercel.app"><img alt="Website" src="https://img.shields.io/badge/Website-scriptablehub.vercel.app-0A84FF?style=for-the-badge" /></a>
  <a href="https://github.com/rushhiii/Scriptable-IOSWidgets/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/rushhiii/Scriptable-IOSWidgets?style=for-the-badge&logo=github" /></a>
  <a href="https://github.com/rushhiii/Scriptable-IOSWidgets/commits/main"><img alt="Last Commit" src="https://img.shields.io/github/last-commit/rushhiii/Scriptable-IOSWidgets?style=for-the-badge&logo=git" /></a>
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/github/license/rushhiii/Scriptable-IOSWidgets?style=for-the-badge" /></a>
</p>

<p align="center">
  <a href="https://scriptablehub.vercel.app/#playground"><b>Try them in the playground</b></a>
  &nbsp;·&nbsp;
  <a href="#the-widgets">Widgets</a>
  &nbsp;·&nbsp;
  <a href="#install-a-widget">Install</a>
  &nbsp;·&nbsp;
  <a href="https://scriptablehub.vercel.app/docs/home">Docs</a>
  &nbsp;·&nbsp;
  <a href="https://scriptablehub.vercel.app/docs/changelog">Changelog</a>
</p>

Each widget is a single script you paste into Scriptable. They cover weather, air quality, countdowns, your class schedule, quotes, Bible and Gita verses, GitHub stats and more. Every widget:

- **follows your phone's light or dark mode**, with one accent color per widget;
- **reads the same at every size**: what it is at the top, the number or text that matters in the middle, the detail at the bottom;
- **works on the Lock Screen**, in the circular, rectangular and inline slots;
- **never goes blank**: offline, it shows the last thing it loaded, and when something is wrong it says what to fix;
- **keeps keys out of the code**: tokens go in the iOS Keychain, not in the script.

## The widgets

Sixteen widgets in three groups, by how much setup they need. Every picture is the widget's small and medium size on a real iOS wallpaper, and every widget also works on the Lock Screen. You can try each one, with your own settings, in the [playground](https://scriptablehub.vercel.app/#playground).

### No setup

Paste the script, add the widget, done.

#### [Time Progress](./Widgets/TimeProgress%20Widget)

<img alt="Time Progress widget, small and medium, on the iOS 26 Dusk wallpaper" width="100%" src="./.assets/previews/time-progress-widget.jpg" />

How much of the day, week, month or year has gone, as a ring, a bar or a grid of dots. One script with eight modes, picked with one word in the widget parameter.

**Needs:** nothing · [Setup guide](./Widgets/TimeProgress%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/time-progress-widget)

#### [How Old Am I](./Widgets/Birthday%20Widget)

<img alt="How Old Am I widget, small and medium, on the iOS 27 Celosia wallpaper" width="100%" src="./.assets/previews/birthday-widget.jpg" />

Your age to one decimal, a ring that fills up toward your next birthday, and how many days are left. Type your name and birthday into the widget parameter.

**Needs:** nothing · [Setup guide](./Widgets/Birthday%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/birthday-widget)

#### [Quote of the Day](./Widgets/Quote%20Widget/light%20version)

<img alt="Quote of the Day widget, small and medium, in light mode on a deep red gradient wallpaper" width="100%" src="./.assets/previews/quote-light.jpg" />

A new quote each day from zenquotes.io, sized to fit. The lightest script in the collection.

**Needs:** nothing · [Setup guide](./Widgets/Quote%20Widget/light%20version) · [Docs](https://scriptablehub.vercel.app/docs/widgets/quote-light)

#### [Verse of the Day](./Widgets/Bible%20Verse%20Widget)

<img alt="Verse of the Day widget, small and medium, on the iOS 26 Sky wallpaper" width="100%" src="./.assets/previews/bible-verse-widget.jpg" />

A Bible verse each day, by topic: hope, peace, strength, love, faith, wisdom or comfort. 42 King James verses are built in, so it works offline, and five more translations load free.

**Needs:** nothing · [Setup guide](./Widgets/Bible%20Verse%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/bible-verse-widget)

#### [Bhagavad Gita](./Widgets/Gita%20Widget)

<img alt="Bhagavad Gita widget, small and medium, on the iOS 27 Celosia wallpaper in peach" width="100%" src="./.assets/previews/gita-widget.jpg" />

A Gita verse each day in Palatino, with the Sanskrit if you want it. Arrows on the widget step to the previous or next verse without opening the app. 43 verses are built in; `all` reads all 701.

**Needs:** nothing · [Setup guide](./Widgets/Gita%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/gita-widget)

#### [Hindu Color Wear](./Widgets/HinduClrWear%20Widget)

<img alt="Hindu Color Wear widget, small and medium, on the iPhone 17 Sage wallpaper" width="100%" src="./.assets/previews/hindu-color-wear-widget.jpg" />

The color to wear today, its planet and why, with the whole week on the medium size. Works offline.

**Needs:** nothing · [Setup guide](./Widgets/HinduClrWear%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/hindu-color-wear-widget)

#### [Car](./Widgets/Toyota%20Widget)

<img alt="Car widget, small and medium, on the iPhone 18 Pro Silver wallpaper" width="100%" src="./.assets/previews/toyota-widget.jpg" />

Mileage, fuel and lock status as a dashboard card. You type in the values, so it works with any car.

**Needs:** nothing · [Setup guide](./Widgets/Toyota%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/toyota-widget)

### A free API key

A couple of minutes to get a key, saved once in the iOS Keychain.

#### [Weather](./Widgets/Weather%20Widget)

<img alt="Weather widget, small and medium, on the iOS 18 Azure wallpaper" width="100%" src="./.assets/previews/weather-widget.jpg" />

The weather in one sentence, like "It's 18° now. Will be light rain.", with the high, low, humidity and wind on the medium size. Uses your location.

**Needs:** a free OpenWeather key · [Setup guide](./Widgets/Weather%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/weather-widget)

#### [Air Quality + Temperature](./Widgets/AQI%20Widget)

<img alt="Air Quality widget, small and medium, on the iPadOS 27 wallpaper" width="100%" src="./.assets/previews/aqi-widget.jpg" />

The air quality index with its level as the color, from Good to Hazardous, or the temperature. Uses your location.

**Needs:** a free OpenWeather key · [Setup guide](./Widgets/AQI%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/aqi-widget)

#### [GitHub Stats](./Widgets/GitHubStats%20Widget)

<img alt="GitHub Stats widget, small and medium, on the iPhone 16 Ultramarine wallpaper" width="100%" src="./.assets/previews/github-stats-widget.jpg" />

Your `@username`, streak, commits, stars and top languages, or your contribution graph.

**Needs:** a GitHub token · [Setup guide](./Widgets/GitHubStats%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/github-stats-widget)

### Your own data

Your events, classes or quotes, from a Google Sheet or a Notion database.

#### [Countdowns for Notion](./Widgets/Countdown%20Widget/v2)

<img alt="Countdowns for Notion widget, small and medium, on the iPhone 17 Mist Blue wallpaper" width="100%" src="./.assets/previews/notion-countdowns.jpg" />

Days until, or days since, the events in your Notion database. Each event gets its own color and icon, and buttons on the widget jump to the next event and back.

**Needs:** Notion · [Setup guide](./Widgets/Countdown%20Widget/v2/NotionCountdowns-USAGE.md) · [Docs](https://scriptablehub.vercel.app/docs/widgets/notion-countdowns)

#### [Quotes for Notion](./Widgets/Quote%20Widget)

<img alt="Quotes for Notion widget, small and medium, on the iOS 18 Yellow wallpaper" width="100%" src="./.assets/previews/notion-quotes.jpg" />

The quotes you collect in Notion, with filters by author, tag or source, presets, and adding a quote from the widget.

**Needs:** Notion · [Setup guide](./Widgets/Quote%20Widget/NotionQuotes-USAGE.md) · [Docs](https://scriptablehub.vercel.app/docs/widgets/notion-quotes)

#### [Countdowns](./Widgets/Countdown%20Widget)

<img alt="Countdowns widget, small and medium, on the iOS 18 Pink wallpaper" width="100%" src="./.assets/previews/countdown-widget.jpg" />

Days until birthdays, anniversaries and other dates, as one big number or a list.

**Needs:** a Google Sheet · [Setup guide](./Widgets/Countdown%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/countdown-widget)

#### [Countdowns v2](./Widgets/Countdown%20Widget/v2)

<img alt="Countdowns v2 widget, small and medium, on a pale blue gradient wallpaper" width="100%" src="./.assets/previews/countdown-widget-v2.jpg" />

Countdowns plus your Google Calendar events, with reminders a week and a day before.

**Needs:** Notion or Sheets, and Calendar · [Setup guide](./Widgets/Countdown%20Widget/v2) · [Docs](https://scriptablehub.vercel.app/docs/widgets/countdown-widget-v2)

#### [Class Schedule](./Widgets/Schedule%20Widget)

<img alt="Class Schedule widget, small and medium, on the iPhone 17 Lavender wallpaper" width="100%" src="./.assets/previews/schedule-widget.jpg" />

The class happening now or next, where it is, and the rest of your day.

**Needs:** a Google Sheet · [Setup guide](./Widgets/Schedule%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/schedule-widget)

#### [Quotes](./Widgets/Quote%20Widget)

<img alt="Quotes widget, small and medium, on the iPhone Air Light Gold wallpaper" width="100%" src="./.assets/previews/quote-widget.jpg" />

A quote that fits the widget, from curated collections like Stoic, Zen or Gita, or from your own sheet.

**Needs:** a Google Sheet · [Setup guide](./Widgets/Quote%20Widget) · [Docs](https://scriptablehub.vercel.app/docs/widgets/quote-widget)

Each folder has a README with the setup steps, every parameter, and what each message on the widget means.

## Install a widget

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188). It's free and needs iOS 17 or later.
2. Open a widget's folder above, open its `.js` file, and copy the code (**Copy raw file** on GitHub).
3. In Scriptable, tap **+**, paste, and name the script.
4. If the widget's README mentions a key or a link, add it now. Keys go in the Keychain, never in the script: run [SetupKeys](./Widgets/_Shared/SetupKeys.js) once, pick the key and paste it.
5. Tap the play button to preview it.
6. Long-press your Home Screen → **Edit** → **Add Widget** → **Scriptable**. Then long-press the widget → **Edit Widget**, choose your script, and set **When Interacting** to **Run Script**.

The [installation guide](https://scriptablehub.vercel.app/docs/installation) goes through this in more detail, including the Lock Screen.

**Want them all?** Download [Scriptable-iOS-Widgets.zip](https://github.com/rushhiii/Scriptable-IOSWidgets/releases/latest/download/Scriptable-iOS-Widgets.zip) from the [latest release](https://github.com/rushhiii/Scriptable-IOSWidgets/releases/latest). It has every script, every setup guide, SetupKeys and a MasterConfig template. Copy the files in its `Scriptable` folder into **iCloud Drive › Scriptable** and they show up in the app.

## Connect Notion

The two Notion widgets share a one-time setup: a Notion database, an integration whose secret you save in the iOS Keychain, and a small `MasterConfig` script that holds your database IDs. It takes about fifteen minutes and is explained tap by tap:

- [Connect Notion](https://scriptablehub.vercel.app/docs/guides/connect-notion): the shared setup
- [Quotes for Notion setup guide](./Widgets/Quote%20Widget/NotionQuotes-USAGE.md)
- [Countdowns for Notion setup guide](./Widgets/Countdown%20Widget/v2/NotionCountdowns-USAGE.md)

## Scriptable 1.8

[Scriptable 1.8](https://scriptablehub.vercel.app/docs/scriptable-1-8) (November 2026) is a big update for widgets:

- **Buttons and switches** on a widget run your script without opening the app.
- **You choose what a tap does**: run the script, edit it, or open a link.
- **Built-in progress bars and rings**, and **transparent backgrounds**.
- **Folders** for your scripts, a **gallery** of ready-made widgets, and a better editor with code suggestions.

Every widget here is ready for it. Countdowns for Notion already has buttons for the next event and for going back to the nearest one. The full list of changes is in the [changelog](https://scriptablehub.vercel.app/docs/changelog).

## Resources

- [Scriptable documentation](https://scriptable.app/docs/): the official reference for every API these scripts use, like `ListWidget`, `Request` and `Keychain`
- [Scriptable on the App Store](https://apps.apple.com/app/scriptable/id1405459188)
- [What's new in Scriptable 1.8](https://scriptablehub.vercel.app/docs/scriptable-1-8)
- [Changelog](https://scriptablehub.vercel.app/docs/changelog) for this collection

## For developers

The website lives in [`docs-site`](./docs-site) (Next.js, React, Tailwind, TypeScript). Each widget page in `docs-site/content/docs/widgets/` mirrors that widget's README, so update both when a widget changes.

```bash
cd docs-site
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
```

To syntax-check the widget scripts the way Scriptable parses them:

```bash
node scripts/check-widgets.mjs
```

Widgets only truly run inside Scriptable on iOS, so test changes on a device.

| Folder | What's in it |
|---|---|
| [`Widgets/`](./Widgets) | One folder per widget, with the script and its README |
| [`Widgets/_Shared/`](./Widgets/_Shared) | `MasterConfig`, the shared settings for the Notion widgets |
| [`.assets/`](./.assets) | Screenshots and images |
| [`docs-site/`](./docs-site) | The website |

## Contributing

Bug reports, fixes and new widgets are welcome. See [CONTRIBUTING.md](./.github/CONTRIBUTING.md), the [code of conduct](./.github/CODE_OF_CONDUCT.md) and the [security policy](./.github/SECURITY.md).

## Contact

- Instagram: [@the.tirth12](https://www.instagram.com/the.tirth12)
- Email: [rushiofficial1205@gmail.com](mailto:rushiofficial1205@gmail.com)

## License

MIT. See [LICENSE](./LICENSE).

## Star history

<a href="https://star-history.com/#rushhiii/Scriptable-IOSWidgets&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=rushhiii/Scriptable-IOSWidgets&type=Date&theme=dark" />
    <img alt="Star history of rushhiii/Scriptable-IOSWidgets" width="100%" src="https://api.star-history.com/svg?repos=rushhiii/Scriptable-IOSWidgets&type=Date" />
  </picture>
</a>
