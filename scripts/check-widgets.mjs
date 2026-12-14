#!/usr/bin/env node
// Syntax-check Scriptable widget scripts the way Scriptable runs them:
// each file is the body of an async function, so top-level `await` and
// `return` are valid. Parses only; nothing is executed.
//
// Usage: node scripts/check-widgets.mjs            (all Widgets/**/*.js)
//        node scripts/check-widgets.mjs <file> ...  (specific files)

import fs from "node:fs";
import path from "node:path";

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

function findWidgets(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : findWidgets(full);
    // config.js holds private, gitignored settings: never read it.
    return entry.name.endsWith(".js") && entry.name !== "config.js" ? [full] : [];
  });
}

const files = process.argv.length > 2 ? process.argv.slice(2) : findWidgets("Widgets");
let failed = 0;

for (const file of files) {
  try {
    new AsyncFunction(fs.readFileSync(file, "utf8"));
    console.log(`OK    ${file}`);
  } catch (err) {
    failed++;
    console.log(`FAIL  ${file}\n      ${err.name}: ${err.message}`);
  }
}

console.log(`\n${files.length - failed}/${files.length} passed`);
process.exit(failed ? 1 : 0);
