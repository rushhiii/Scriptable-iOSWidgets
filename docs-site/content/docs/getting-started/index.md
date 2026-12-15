---
title: Getting Started
description: What Scriptable is, how these widgets work, and which one to try first.
section: Start Here
order: 1
---

## What Scriptable is

[Scriptable](https://apps.apple.com/app/scriptable/id1405459188) is a free iOS app that runs small JavaScript programs on your iPhone or iPad. A script can draw a widget, and Scriptable puts that widget on your Home Screen or Lock Screen. There's no computer, no build step and no account involved: you paste the code into the app and it runs on your phone.

## How these widgets work

- **One file each.** Every widget is a single `.js` file. You copy it into Scriptable and give it a name.
- **Settings at the top.** If a widget needs something from you, like a sheet link or a username, it's a clearly marked line at the top of the file.
- **Keys in the Keychain.** API keys and tokens are saved once in the iOS Keychain, never in the script.
- **Parameters for variations.** The Parameter field in Edit Widget changes what a widget shows, like `week` instead of `day`.
- **Your data stays yours.** Widgets talk directly to the service they use (OpenWeather, GitHub, Google Sheets, Notion). Nothing goes through a server of ours.

## Which one first?

If you've never used Scriptable, start with one that needs no setup:

1. [Time Progress](/widgets/time-progress-widget): how much of the day is gone.
2. [How Old Am I](/widgets/birthday-widget): put your name and birthday in the parameter.
3. [Quote of the Day](/widgets/quote-light): a new quote every morning.

Then try one with your own data, like [Countdowns for Notion](/widgets/notion-countdowns) or [Class Schedule](/widgets/schedule-widget).

Ready? Follow [Installation](/installation).
