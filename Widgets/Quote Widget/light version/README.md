# Quote of the Day (light version)

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-C8A27A)
![API](https://img.shields.io/badge/API-zenquotes.io%20(no%20key)-30D158)
![Setup](https://img.shields.io/badge/Setup-30%20seconds-8E8E93)

Today's quote from [zenquotes.io](https://zenquotes.io), in the repo's shared look. No account, no key, no sheet. If you want to pick your own quotes, use [MyQuotes or NotionQuotes](../README.md) instead.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. In Scriptable, tap **+**, paste in [`quote.js`](./quote.js) and name it `Quote of the Day`.
3. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size.
4. Long-press the widget → **Edit Widget** and set **Script** to `Quote of the Day`.

## Widget parameter

| Parameter | Look |
|---|---|
| *(empty)* | Follows your phone's light or dark mode |
| `dark` | Always dark |
| `light` | Always light |
| `ipad` | Transparent background, for wallpapers where a card looks too heavy |

## Sizes

Every size shows a "QUOTE OF THE DAY" eyebrow (just "QUOTE" on small), the quote, and the author. Larger sizes use a bigger font and allow more lines.

On the Lock Screen, **rectangular** shows the quote and author and **inline** shows the start of the quote.

## Refresh and offline

zenquotes.io gives one quote per day. The widget checks about every three hours, so a failed check early in the day doesn't leave yesterday's quote up for long. When it's offline it shows the last quote it saved, with "offline" after the author.

| The widget says | What to do |
|---|---|
| Can't reach zenquotes.io | No connection and no saved quote yet. Open the script once while online. |

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii). Quotes from [zenquotes.io](https://zenquotes.io).
