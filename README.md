<h1 align="center">Scriptable iOS Widgets</h1>

<p align="center">
  Sixteen free Home Screen and Lock Screen widgets for <a href="https://apps.apple.com/app/scriptable/id1405459188">Scriptable</a>.<br />
  One design, light and dark mode, and no API keys in the code.
</p>

<p align="center">
  <img alt="A Home Screen filled with the widgets from this collection" width="100%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/scriptable_mockup_wall_filled_new.png" />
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

> [!NOTE]
> The screenshots in this repo show the previous design. New ones are coming. The [playground](https://scriptablehub.vercel.app/#playground) shows the current look.

## The widgets

### No setup

Paste the script, add the widget, done.

| Widget | What it shows |
|---|---|
| [Time Progress](./Widgets/TimeProgress%20Widget) | How much of the day, week, month or year has passed, as a ring, a bar or dots. Eight modes. |
| [How Old Am I](./Widgets/Birthday%20Widget) | Your age to one decimal and the days until your next birthday |
| [Quote of the Day](./Widgets/Quote%20Widget/light%20version) | A daily quote from zenquotes.io |
| [Verse of the Day](./Widgets/Bible%20Verse%20Widget) | A Bible verse each day, by topic, in six translations. The King James text is built in, so it works offline. |
| [Bhagavad Gita](./Widgets/Gita%20Widget) | A Gita verse each day in Palatino, with the Sanskrit, and arrows on the widget to step through it. 43 verses built in; `all` reads all 701. |
| [Hindu Color Wear](./Widgets/HinduClrWear%20Widget) | The color to wear today, its planet, and why |
| [Car](./Widgets/Toyota%20Widget) | Mileage, fuel and lock status as a dashboard card. You type in the values. |

### A free API key

A couple of minutes to get a key, saved once in the Keychain.

| Widget | What it shows | Needs |
|---|---|---|
| [Weather](./Widgets/Weather%20Widget) | The weather in one sentence: "It's 18° now. Will be light rain." | OpenWeather key |
| [Air Quality + Temperature](./Widgets/AQI%20Widget) | The AQI with its level as the color, or the temperature | OpenWeather key |
| [GitHub Stats](./Widgets/GitHubStats%20Widget) | Your `@username`, streak, commits, stars and top languages, or your contribution graph | GitHub token |

### Your own data

Your events, classes or quotes, from a Google Sheet or a Notion database.

| Widget | What it shows | Reads from |
|---|---|---|
| [Countdowns](./Widgets/Countdown%20Widget) | Days until birthdays, anniversaries and dates | Google Sheets |
| [Countdowns for Notion](./Widgets/Countdown%20Widget/v2/NotionCountdowns-USAGE.md) | Countdowns or time since, a color per event, and buttons on the widget | Notion |
| [Countdowns v2](./Widgets/Countdown%20Widget/v2) | Countdowns plus Google Calendar events and reminders a week and a day before | Notion, Sheets and Calendar |
| [Class Schedule](./Widgets/Schedule%20Widget) | The class happening now or next, and the rest of your day | Google Sheets |
| [Quotes](./Widgets/Quote%20Widget) | A quote that fits the widget, from curated collections or your own sheet | Google Sheets |
| [Quotes for Notion](./Widgets/Quote%20Widget/NotionQuotes-USAGE.md) | Quotes you collect in Notion, with filters, presets and adding quotes from the widget | Notion |

Each folder has a README with the setup steps, every parameter, and what each message on the widget means.

## Install a widget

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188). It's free and needs iOS 17 or later.
2. Open a widget's folder above, open its `.js` file, and copy the code (**Copy raw file** on GitHub).
3. In Scriptable, tap **+**, paste, and name the script.
4. If the widget's README mentions a key or a link, add it now. Keys go in the Keychain, never in the script.
5. Tap the play button to preview it.
6. Long-press your Home Screen → **Edit** → **Add Widget** → **Scriptable**. Then long-press the widget → **Edit Widget**, choose your script, and set **When Interacting** to **Run Script**.

The [installation guide](https://scriptablehub.vercel.app/docs/installation) goes through this in more detail, including the Lock Screen.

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

Bug reports, fixes and new widgets are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md), the [code of conduct](./CODE_OF_CONDUCT.md) and the [security policy](./SECURITY.md).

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
