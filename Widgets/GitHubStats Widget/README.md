# GitHub Stats

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-BF5AF2)
![API](https://img.shields.io/badge/API-GitHub%20REST%20+%20GraphQL-8E8E93)
![Offline](https://img.shields.io/badge/Offline-last%20known%20stats-30D158)

<img width="70%" src="https://raw.githubusercontent.com/rushhiii/Scriptable-IOSWidgets/main/.assets/githubstats/githubstats_showcase.png" alt="GitHub Stats widget">

> Screenshots show the previous design. The widget now uses the repo's shared look by default: a card that follows light and dark mode, with a purple accent and your contribution streak as the big number. The older color themes are still there if you ask for one.

Your GitHub streak, commits, stars and top languages, or your contribution graph, on your Home Screen.

## What you need

- [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later)
- A GitHub personal access token. It's free and takes a minute.

## Setup

### 1. Make a token

1. On GitHub, go to **Settings → Developer settings → Personal access tokens → Tokens (classic)** ([direct link](https://github.com/settings/tokens)).
2. **Generate new token (classic)**. Give it a name like *Scriptable widget* and pick an expiration.
3. Tick `read:user`. That's enough for the profile stats and the contribution graph. Also tick `repo` if you want private repositories counted or the `views` stat.
4. **Generate token** and copy it. It starts with `ghp_`. GitHub only shows it once.

### 2. Save the token in your Keychain

The token never goes in the widget script. The easiest way is [SetupKeys](../_Shared/SetupKeys.js): add it to Scriptable, run it, pick the key and paste it. Or do it by hand:

In Scriptable, make a new script, paste this line with your token, run it once, then delete the script:

```js
Keychain.set("github_token", "ghp_your_token_here")
```

If you already use the shared [MasterConfig](../_Shared/README.md) script, put the token there instead. It saves it under the same name.

### 3. Add the widget

1. Tap **+**, paste in [`MyGitHubStats.js`](./MyGitHubStats.js) and name it `GitHub Stats`.
2. Change `username` on line 3 to your GitHub username. The widget shows it at the top as `@username`.
3. Tap the play button to check it.
4. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size, then **Edit Widget** and set **Script** to `GitHub Stats`.

## Sizes

| Size | Content |
|---|---|
| Small | Your current streak as the big number and this year's commits |
| Medium | The streak and longest streak on the left; stars, commits, repos, followers, pull requests and issues on the right |
| Large | The streak, six stats, and your top languages as one bar with a legend |

## Lock Screen

- **Circular**: the streak in days.
- **Rectangular**: the streak and this year's commits.
- **Inline**: "12-day streak · 480 commits".

## Widget parameter

Leave it empty for your profile stats. Otherwise, combine parts with commas.

### Contribution graph

`heatmap`, optionally followed by a graph theme: `heatmap, forestCalm`

| Size | Shows |
|---|---|
| Small | The last 9 weeks and your streak |
| Medium | The last 12 weeks, the streak and the total |
| Large | The last 19 weeks |

Graph themes: `light`, `dark`, `red`, `green`, `forestCalm`, `forestCanopy`, `cyberPurple`, `sunsetGold`, `nordBlueV1`, `nordBlueV2`, `sunsetDusk`, `earthyWarm`, `arcticIce`.

### One number (small widget)

`owner/repo, stat` shows one statistic as the big number, like `rushhiii/Scriptable-IOSWidgets, stars`.

| Stat | What it counts |
|---|---|
| `stars` | Stars on the repository |
| `views` | Views in the last 14 days. Needs the `repo` scope and push access to the repository. |
| `commits` | Your commits to the repository this year |
| `currstreak`, `longstreak` | Your current and longest streak |
| `contributions`, `allcommits` | Your contributions and your total commits |
| `repos`, `followers`, `following` | Profile counts |
| `issues`, `prs` | Issues and pull requests you opened |

### Color themes

The default look follows light and dark mode. To use one of the older gradient looks, add its name: `blue`, `gray`, `night`, `day`, `gitgreen`, `green`, `indigo`, `dark`, `light`. Example: `rushhiii/Scriptable-IOSWidgets, stars, night`.

## Offline

The widget saves the last stats it loaded. When it can't reach GitHub, it shows those with "Offline · saved data" (or "Offline · 1,234 contributions" on the graph). The one-number view needs a connection.

## When something goes wrong

| The widget says | What to do |
|---|---|
| Add your GitHub token | No token saved under `github_token`. Do step 2. |
| Can't load your GitHub stats | The token may have expired or been revoked. Make a new one and save it again. Check `username`. |
| Can't load your contributions | Same checks, for the graph view |
| You're offline. No saved contributions yet. | Open the script once while online so it can save data |

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
