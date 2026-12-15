# How Old Am I

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Lock%20Screen-FF375F)
![Setup](https://img.shields.io/badge/Setup-1%20minute-30D158)
![No account](https://img.shields.io/badge/API-none-8E8E93)

<img width="60%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/birthday/birthday_showcase.png" alt="Birthday widget">

> Screenshots show the previous design. The widget now uses the repo's shared look: a card that follows light and dark mode, with a pink accent.

Someone's age to one decimal ("20.6 yrs"), with a small ring that fills up toward their next birthday. No account, no API key, nothing to set up beyond one line.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. In Scriptable, tap **+**, paste in [`HowOldmi.js`](./HowOldmi.js) and name it `Birthday`.
3. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, pick Small or Medium.
4. Long-press the widget → **Edit Widget**:
   - **Script:** `Birthday`
   - **Parameter:** a name and a birth date, like `Sam, Jan 1 2000`

## Widget parameter

`Name, Mon DD YYYY`: the name, a comma, then the date with a short month name.

| Parameter | Shows |
|---|---|
| `Sam, Jan 1 2000` | "Sam's life" |
| `mom, Nov 8 1971` | "Mom's life" (the first letter is capitalised for you) |
| *(empty)* | The sample, `Sam, Jan 1 2000` |

Add one widget per person, each with its own parameter.

## What each size shows

- **Small:** age in years, the ring, and "Next birthday in 42 days".
- **Medium:** adds days lived and the share of an 80-year life.
- **Lock Screen:** circular is the ring with the age inside; rectangular shows the name, age and days to the birthday; inline is `Sam · 20.6 yrs`.

On the day itself, the caption says **Happy birthday!**

## Settings in the script

| Setting | Default | What it does |
|---|---|---|
| `DEFAULT_PARAM` | `"Sam, Jan 1 2000"` | Used when the widget has no parameter |
| `LIFE_EXPECTANCY_YEARS` | `80` | The life length behind the medium widget's percentage |

## Troubleshooting

| You see | Fix |
|---|---|
| **Can't read the date** | Use the format `Name, Jan 1 2000`: a comma after the name and a short month name. |

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
