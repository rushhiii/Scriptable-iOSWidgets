# Scriptable iOS Widgets

<p align="center">
  <img alt="Scriptable iOS Widgets" width="100%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/scriptable_mockup_wall_filled_new.png" />
</p>

<p align="center">
  <a href="https://scriptablehub.vercel.app"><img alt="Website" src="https://img.shields.io/badge/Website-scriptablehub.vercel.app-0A84FF?style=for-the-badge" /></a>
  <a href="https://github.com/rushhiii/Scriptable-IOSWidgets/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/rushhiii/Scriptable-IOSWidgets?style=for-the-badge&logo=github" /></a>
  <a href="https://github.com/rushhiii/Scriptable-IOSWidgets/commits/main"><img alt="Last Commit" src="https://img.shields.io/github/last-commit/rushhiii/Scriptable-IOSWidgets?style=for-the-badge&logo=git" /></a>
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/github/license/rushhiii/Scriptable-IOSWidgets?style=for-the-badge" /></a>
</p>

Fourteen free widgets for [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) on iPhone and iPad: weather, air quality, countdowns, your class schedule, quotes, GitHub stats and more. Each one is a single script you paste into the app.

They all share one design. The card follows light and dark mode, each widget has one accent color, and every size reads the same way: what it is at the top, the number that matters in the middle, the detail at the bottom. Most work on the Lock Screen, and when a widget is offline it shows the last thing it loaded instead of going blank.

**[Try every widget in the playground](https://scriptablehub.vercel.app/#playground)** · [Docs](https://scriptablehub.vercel.app/docs/home) · [Changelog](https://scriptablehub.vercel.app/docs/changelog)

The playground on the website is a live copy of each widget, with sample data. Change its parameter, size and light or dark mode, press its buttons, then copy the parameter for your own widget.

> Screenshots in this repo show the previous design. New ones are coming.

## New: Scriptable 1.8, and a new look

[Scriptable 1.8](https://scriptablehub.vercel.app/docs/scriptable-1-8) (November 2026) is a big update for widgets. Widgets can now have **buttons and switches** that run your script without opening the app. You can **choose what a tap does**: run the script, edit it, or open a link. There are built-in **progress bars and rings**, **transparent backgrounds**, a new **extra large portrait** size on iOS 27, **folders** for your scripts, a **gallery** of ready-made widgets, and a better editor with code suggestions.

To go with it, every widget here was redesigned (December 2026):

- One shared look in light and dark mode, with one accent color per widget.
- Lock Screen layouts for every widget.
- Clear messages instead of blank widgets, like "Add your sheet link" or "Can't reach Notion".
- Offline fallback: the last data the widget loaded, marked as offline.
- Buttons on **Countdowns for Notion**: next event, and back to the nearest one.

The full list is in the [changelog](https://scriptablehub.vercel.app/docs/changelog).

## The widgets

### No setup

| Widget | What it shows |
|---|---|
| [Time Progress](./Widgets/TimeProgress%20Widget) | How much of the day, week, month or year is gone, as a ring, a bar or dots. Eight modes. |
| [How Old Am I](./Widgets/Birthday%20Widget) | Your age to one decimal and the days until your next birthday |
| [Quote of the Day](./Widgets/Quote%20Widget/light%20version) | A daily quote from zenquotes.io |
| [Hindu Color Wear](./Widgets/HinduClrWear%20Widget) | The color to wear today, its planet, and why |
| [Car](./Widgets/Toyota%20Widget) | Mileage, fuel and lock status as a dashboard card. You type in the values. |

### A free API key

| Widget | What it shows | Needs |
|---|---|---|
| [Weather](./Widgets/Weather%20Widget) | The weather in one sentence: "It's 18° now. Will be light rain." | OpenWeather key |
| [Air Quality + Temperature](./Widgets/AQI%20Widget) | The AQI with its level as the color, or the temperature | OpenWeather key |
| [GitHub Stats](./Widgets/GitHubStats%20Widget) | Your streak, commits, stars and top languages, or your contribution graph | GitHub token |

### Your own data

| Widget | What it shows | Reads from |
|---|---|---|
| [Countdowns](./Widgets/Countdown%20Widget) | Days until birthdays, anniversaries and dates | Google Sheets |
| [Countdowns for Notion](./Widgets/Countdown%20Widget/v2/NotionCountdowns-USAGE.md) | Countdowns or time since, a color per event, and buttons on the widget | Notion |
| [Countdowns v2](./Widgets/Countdown%20Widget/v2) | Countdowns plus Google Calendar events and reminders a week and a day before | Notion, Sheets and Calendar |
| [Class Schedule](./Widgets/Schedule%20Widget) | The class happening now or next, and the rest of your day | Google Sheets |
| [Quotes](./Widgets/Quote%20Widget) | A quote that fits the widget, from curated collections or your own sheet | Google Sheets |
| [Quotes for Notion](./Widgets/Quote%20Widget/NotionQuotes-USAGE.md) | Quotes you collect in Notion, with filters, presets and adding quotes from the widget | Notion |

Each folder has a README with setup steps, every parameter, and what each message means.

## Install a widget

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188). It's free and needs iOS 17 or later.
2. Open a widget's folder above, open its `.js` file, and copy the code (**Copy raw file** on GitHub).
3. In Scriptable, tap **+**, paste, and name the script.
4. If the widget's README mentions a key or a link, add it now. Keys go in the Keychain, never in the script.
5. Tap the play button to preview it.
6. Long-press your Home Screen → **Edit** → **Add Widget** → **Scriptable**. Then long-press the widget → **Edit Widget**, choose your script, and set **When Interacting** to **Run Script**.

The [installation guide](https://scriptablehub.vercel.app/docs/installation) goes through this with more detail, including the Lock Screen.

## Connect Notion

The two Notion widgets share a one-time setup: a Notion database, an integration whose secret you save in the iOS Keychain, and a small `MasterConfig` script that holds your database IDs. It takes about fifteen minutes and is explained tap by tap:

- [Connect Notion](https://scriptablehub.vercel.app/docs/guides/connect-notion), the shared setup
- [Quotes for Notion setup guide](./Widgets/Quote%20Widget/NotionQuotes-USAGE.md)
- [Countdowns for Notion setup guide](./Widgets/Countdown%20Widget/v2/NotionCountdowns-USAGE.md)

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

## Project structure

- [`Widgets/`](./Widgets): one folder per widget, with the script and its README
- [`Widgets/_Shared/`](./Widgets/_Shared): `MasterConfig`, the shared settings for the Notion widgets
- [`.assets/`](./.assets): screenshots and images
- [`docs-site/`](./docs-site): the website

## Resources

- [Scriptable documentation](https://scriptable.app/docs/): the official reference for every API these scripts use, like `ListWidget`, `Request` and `Keychain`
- [Scriptable on the App Store](https://apps.apple.com/app/scriptable/id1405459188)
- [What's new in Scriptable 1.8](https://scriptablehub.vercel.app/docs/scriptable-1-8)
- [Changelog](https://scriptablehub.vercel.app/docs/changelog) for this collection

## Contributing

Bug reports, fixes and new widgets are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md), the [code of conduct](./CODE_OF_CONDUCT.md) and the [security policy](./SECURITY.md).

## Contact

- Instagram: [@the.tirth12](https://www.instagram.com/the.tirth12)
- Email: [rushiofficial1205@gmail.com](mailto:rushiofficial1205@gmail.com)

## License

MIT. See [LICENSE](./LICENSE).

<p align="center">
  <a href="https://starchart.cc/rushhiii/Scriptable-IOSWidgets">
    <img alt="Stargazers over time" src="https://starchart.cc/rushhiii/Scriptable-IOSWidgets.svg" />
  </a>
</p>
