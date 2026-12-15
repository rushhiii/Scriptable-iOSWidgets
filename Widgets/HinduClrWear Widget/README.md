# Hindu Color Wear

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-FF9F0A)
![Setup](https://img.shields.io/badge/Setup-1%20minute-30D158)
![Offline](https://img.shields.io/badge/Works-offline-8E8E93)

<img width="80%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/hinduclrwear/hinduclrwear_showcase.png" alt="Hindu Color Wear widget">

> Screenshots show the previous design. The widget now uses the repo's shared look: a card that follows light and dark mode, with the day's color as its accent.

The traditional color to wear today, with the day's ruling deity and planet. Everything is built in, so it needs no internet, account or setup.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. In Scriptable, tap **+**, paste in [`WearClrAccHindu.js`](./WearClrAccHindu.js) and name it `Color Wear`.
3. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size, then **Edit Widget** and set **Script** to `Color Wear`. No parameter needed.

The widget changes just after midnight.

## The colors

| Day | Color | Ruled by |
|---|---|---|
| Sunday | Red | Surya · Sun |
| Monday | White | Chandra · Moon |
| Tuesday | Orange-red | Mangal · Mars |
| Wednesday | Green | Budh · Mercury |
| Thursday | Yellow | Guru · Jupiter |
| Friday | Light blue | Shukra · Venus |
| Saturday | Black | Shani · Saturn |

## What each size shows

- **Small:** today's color as a swatch and its name, with the ruler.
- **Medium:** today on the left, the whole week on the right.
- **Large:** today, what the color means, and the week.
- **Lock Screen:** circular is a shirt symbol with the color; rectangular shows the day, color and ruler; inline is `Friday · wear Light Blue`.

## Make it your own

The `DAYS` list at the top of the script holds each day's color name, hex color, ruler and meaning. Edit it to follow your own tradition.

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
