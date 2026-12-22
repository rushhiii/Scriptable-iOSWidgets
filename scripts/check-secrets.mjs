#!/usr/bin/env node
// Fail if a tracked file holds something that looks like a real API key,
// token or password. Widgets must read keys from widget parameters,
// Keychain or a gitignored config.js instead.
//
// Usage: node scripts/check-secrets.mjs             (every tracked file)
//        node scripts/check-secrets.mjs --staged    (files staged for commit)
//        node scripts/check-secrets.mjs <file> ...  (specific files)
//
// A line that is a deliberate example can end with the comment `secrets-ok`.

import { execFileSync } from "node:child_process";
import fs from "node:fs";

const RULES = [
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_\-]{35}\b/],
  ["GitHub token", /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ["OpenAI or Anthropic key", /\bsk-(proj-|ant-)?[A-Za-z0-9_\-]{32,}\b/],
  ["Slack token", /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ["Stripe live key", /\b[sr]k_live_[A-Za-z0-9]{20,}\b/],
  ["Notion token", /\b(secret_[A-Za-z0-9]{43}|ntn_[A-Za-z0-9]{40,})\b/],
  ["Telegram bot token", /\b\d{8,10}:AA[A-Za-z0-9_\-]{33}\b/],
  ["Discord webhook", /discord(?:app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_\-]{20,}/],
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["JSON Web Token", /\beyJ[A-Za-z0-9_\-]{10,}\.eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}/],
  ["OpenWeather key in a URL", /[?&]appid=[0-9a-f]{32}\b/i],
  ["Password in a URL", /\b[a-z][a-z0-9+.\-]*:\/\/[^\s/:@"'`$]+:[^\s/@"'`${}]{4,}@/i],
];

// A key-like name given a long, random-looking string literal.
const ASSIGNMENT =
  /(api[_-]?key|apikey|secret|token|passw(or)?d|auth[_-]?key|client[_-]?secret|private[_-]?key)\w*["']?\s*[:=]\s*["'`]([A-Za-z0-9_\-+/=.]{20,})["'`]/i;
const PLACEHOLDER = /your|example|placeholder|dummy|sample|xxxx|<[^>]*>|_here\b/i;
const SKIP_FILE = /(^|\/)(package-lock\.json|bun\.lock|yarn\.lock|pnpm-lock\.yaml)$|\.(png|jpe?g|gif|webp|ico|svg|pdf|zip|woff2?|ttf|otf|mp4|mov)$/i;

function entropy(s) {
  const counts = {};
  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;
  return Object.values(counts).reduce((sum, n) => sum - (n / s.length) * Math.log2(n / s.length), 0);
}

function mask(s) {
  return s.length <= 10 ? "****" : `${s.slice(0, 6)}…${s.slice(-2)}`;
}

function scanLine(line) {
  if (/secrets-ok/.test(line)) return null;
  for (const [name, re] of RULES) {
    const m = line.match(re);
    if (m) return [name, m[0]];
  }
  const m = line.match(ASSIGNMENT);
  if (m && !PLACEHOLDER.test(m[3]) && entropy(m[3]) > 3.5 && /\d/.test(m[3]) && /[a-z]/i.test(m[3])) {
    return ["Hardcoded secret", m[3]];
  }
  return null;
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).split("\0").filter(Boolean);
}

const argv = process.argv.slice(2);
const files = argv[0] === "--staged"
  ? git("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z")
  : argv.length ? argv : git("ls-files", "-z");

let findings = 0;
for (const file of files) {
  if (SKIP_FILE.test(file) || !fs.existsSync(file)) continue;
  const buf = fs.readFileSync(file);
  if (buf.length > 2_000_000 || buf.includes(0)) continue;
  buf.toString("utf8").split(/\r?\n/).forEach((line, i) => {
    const hit = scanLine(line);
    if (hit) {
      findings++;
      console.log(`${file}:${i + 1}  ${hit[0]}: ${mask(hit[1])}`);
    }
  });
}

if (findings) {
  console.log(`\n${findings} possible secret(s). Move them to a widget parameter, Keychain or a gitignored config.js.`);
  console.log("If a line is a deliberate example, end it with the comment `secrets-ok`.");
  process.exit(1);
}
console.log(`No secrets found in ${files.length} file(s).`);
