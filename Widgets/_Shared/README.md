# MasterConfig (shared settings)

Some widgets in this repo load their settings from one shared Scriptable module called `MasterConfig`. That way you set your Notion token and database IDs once, not in every widget.

**Used by:** [Notion Countdowns](../Countdown%20Widget/v2) and [Notion Quotes](../Quote%20Widget).

This folder also has [`SetupKeys.js`](./SetupKeys.js), a small script that saves your API keys and tokens in the iOS Keychain. Run it once in the Scriptable app and pick a key: the Notion token, the OpenWeather API key (Weather and Air Quality) or the GitHub token (GitHub Stats). Run it again later to see which keys are saved, replace one or remove one.

## Setup

1. In Scriptable, create a new script and name it exactly **`MasterConfig`**.
2. Paste in the contents of [`MasterConfig.example.js`](./MasterConfig.example.js).
3. Fill in the IDs under `PRIVATE.notion`:
   - `countdownDatabaseId`: required for Notion Countdowns.
   - `quotesDatabaseId`: required for Notion Quotes.
   - Leave the optional IDs as `""` unless you know you need them.
4. Save your Notion integration secret in the iOS Keychain. The easiest way is [SetupKeys](./SetupKeys.js): add it to Scriptable, run it, pick **Notion token** and paste it. Or paste this into a new script, run it once, then delete that script:
   ```js
   Keychain.set("notion_token", "your-notion-integration-secret");
   ```
5. In Notion, share each database with your integration (open the database, then **⋯ → Connections**).

## Finding a database ID

Open the database as a full page. The ID is the 32-character string in the URL, before any `?v=`:

```
https://www.notion.so/workspace/1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d?v=...
                                └────────── database ID ──────────┘
```

## Notes

- Secrets stay in the Keychain, never in the script, so you can share or screenshot your widget scripts safely.
- Your filled-in `MasterConfig` contains personal IDs. Keep it on your device. If you put it in a copy of this repo, `.gitignore` already blocks `MasterConfig.js` from being committed.
- If a widget shows "Module not found: MasterConfig", the script name in step 1 doesn't match exactly.
