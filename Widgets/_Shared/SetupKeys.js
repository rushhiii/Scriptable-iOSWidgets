// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-gray; icon-glyph: key;
//
// SetupKeys: saves the API keys and tokens the widgets need in this iPhone's
// Keychain, so no widget script ever holds a secret.
//
// Run it in the Scriptable app (not as a widget). Pick a key, paste it, tap
// Save. Run it again any time to check which keys are saved, replace one or
// remove one. Each key is used only by the widgets listed under it.

const KEYS = [
  {
    key: "notion_token",
    name: "Notion token",
    usedBy: "Countdowns for Notion, Quotes for Notion",
    hint: "Your integration's secret. It starts with ntn_ or secret_.",
    url: "https://www.notion.so/profile/integrations",
  },
  {
    key: "openweather_api_key",
    name: "OpenWeather API key",
    usedBy: "Weather, Air Quality",
    hint: "The free key from your OpenWeather account. A new key can take an hour to start working.",
    url: "https://home.openweathermap.org/api_keys",
  },
  {
    key: "github_token",
    name: "GitHub token",
    usedBy: "GitHub Stats",
    hint: "A fine-grained or classic token. Read-only access to public data is enough.",
    url: "https://github.com/settings/personal-access-tokens",
  },
];

function savedValue(key) {
  try {
    return Keychain.contains(key) ? Keychain.get(key) : "";
  } catch (error) {
    return "";
  }
}

// Shows only the last four characters, enough to tell two keys apart.
function keyStatus(key) {
  const value = savedValue(key);
  if (!value) return "Not set";
  return value.length > 8 ? `Saved, ends in ${value.slice(-4)}` : "Saved";
}

async function editKey(entry) {
  const saved = !!savedValue(entry.key);
  const alert = new Alert();
  alert.title = entry.name;
  alert.message = `${keyStatus(entry.key)}.\nUsed by ${entry.usedBy}.\n\n${entry.hint}`;
  alert.addSecureTextField(saved ? "Paste a new key to replace it" : "Paste the key", "");
  alert.addAction("Save");
  alert.addAction("Get a key");
  if (saved) alert.addDestructiveAction("Remove");
  alert.addCancelAction("Back");

  const choice = await alert.presentAlert();
  if (choice === 0) {
    const value = alert.textFieldValue(0).trim();
    if (!value) {
      await notice("Nothing saved", "The field was empty. Paste the key, then tap Save.");
      return;
    }
    Keychain.set(entry.key, value);
    await notice("Saved", `${entry.name} is saved. ${entry.usedBy} will use it at their next refresh.`);
  } else if (choice === 1) {
    Safari.open(entry.url);
  } else if (saved && choice === 2) {
    Keychain.remove(entry.key);
    await notice("Removed", `${entry.name} is removed from this iPhone.`);
  }
}

async function notice(title, message) {
  const alert = new Alert();
  alert.title = title;
  alert.message = message;
  alert.addAction("OK");
  await alert.presentAlert();
}

async function main() {
  if (config.runsInWidget) {
    const widget = new ListWidget();
    widget.addText("Open SetupKeys in the Scriptable app to save your keys.");
    Script.setWidget(widget);
    return;
  }

  while (true) {
    const menu = new Alert();
    menu.title = "Widget keys";
    menu.message = "Saved in this iPhone's Keychain. Only these widgets read them; no script holds a key.";
    for (const entry of KEYS) menu.addAction(`${entry.name}: ${keyStatus(entry.key)}`);
    menu.addCancelAction("Done");

    const choice = await menu.presentAlert();
    if (choice < 0) break;
    await editKey(KEYS[choice]);
  }
}

await main();
Script.complete();
