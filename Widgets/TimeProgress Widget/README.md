# Modular Time Progress

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-FFD60A)
![Modes](https://img.shields.io/badge/Modes-8-FFD60A)
![Setup](https://img.shields.io/badge/Setup-1%20minute-30D158)

<img width="60%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/timeprogress/timeprogress_showcase.png" alt="Time Progress widget">

> Screenshots show the previous design. The widget now uses the repo's shared look: a card that follows light and dark mode, with a yellow accent.

How much of today, this week, this month or this year has already gone, as a ring, a bar or a grid of dots. One script, eight modes, picked with one word. It works offline and needs no account.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. In Scriptable, tap **+**, paste in [`ModularTimeProgress.js`](./ModularTimeProgress.js) and name it `Time Progress`.
3. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size.
4. Long-press the widget → **Edit Widget**, set **Script** to `Time Progress` and **Parameter** to a mode below (or leave it empty).

Add several widgets with different modes to build a little dashboard.

## Modes (widget parameter)

| Parameter | Shows |
|---|---|
| *(empty)* | Today, this week, this month and this year as four bars |
| `day` | Today, with a ring |
| `week` | This week, with a ring |
| `weeknum` | The week number of the year, with a ring |
| `weeknumdot` | The week number as a grid of 52 dots |
| `month` | This month as a grid of days |
| `year` | This year: a ring (small), a bar (medium) or 365 dots (large) |
| `alarm` | A countdown to the next time in `ALARMS` |

## Lock Screen

Every mode works on the Lock Screen too: circular is a ring with the percentage, rectangular adds the label, and inline fits it on one line. With no mode, the Lock Screen shows the year.

## Settings in the script

| Setting | Default | What it does |
|---|---|---|
| `ALARMS` | `["9:00 PM", "5:30 AM"]` | Times for the `alarm` mode, 12-hour format |
| `WEEK_STARTS_MONDAY` | `true` | `false` to start weeks on Sunday |

The widget refreshes about every 15 minutes (every 5 in `alarm` mode). iOS decides the exact timing.

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
