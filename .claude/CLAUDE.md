# Scriptable iOS Widgets

Home-screen widgets for the [Scriptable](https://scriptable.app) iOS app, plus a Next.js docs site at scriptablehub.vercel.app.

## Layout

- `Widgets/<Name> Widget/` — one folder per widget: the `.js` script, a `README.md`, and sometimes `v2/` or Google Apps Script `.gs` files. `Widgets/_Requests/` holds widgets built for user requests.
- `.assets/<widget>/` — screenshots and badges referenced by READMEs and docs.
- `docs-site/` — Next.js 16 + React 19 + Tailwind 3 + TypeScript. Widget pages live in `docs-site/content/docs/widgets/*.mdx`; changelog in `docs-site/content/docs/changelog.mdx`.
- `codebase-ai.mjs` (with the root `package.json`), `graphify-out/`, `.code-review-graph/` — local tooling, not part of the product and not in git (see `.gitignore`).
- Community files (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`) live in `.github/`; this file lives in `.claude/`. The repo root is kept short so the README shows high on GitHub.

## Commands

| What | Command |
|---|---|
| Syntax-check widgets (as Scriptable parses them) | `node scripts/check-widgets.mjs [file ...]` |
| Docs site lint (what CI runs) | `npm --prefix docs-site run lint` |
| Docs site typecheck | `npm --prefix docs-site run typecheck` |
| Docs site build | `npm --prefix docs-site run build` |
| Docs site dev server | `npm --prefix docs-site run dev` (http://localhost:3000/docs) |

There are no unit tests. Widgets can only truly run inside Scriptable on iOS. Say so instead of claiming a widget "works" after only a syntax check.

## Scriptable rules

- Scripts run in JavaScriptCore inside Scriptable, not Node or a browser: no `require`/`import`, no `fetch`, no DOM, no npm packages. Use Scriptable globals (`ListWidget`, `Request`, `FileManager`, `Location`, `Keychain`, `config`, `args`, `Script`).
- Each script is the body of an async function: top-level `await` is fine.
- Keep the first-line header comment (`// icon-color: …; icon-glyph: …;`) — Scriptable reads it.
- Check the Scriptable API with Context7 (library id `/websites/scriptable_app`) before using an API you have not seen in this repo.
- Use the `scriptable-widget` skill when creating or changing a widget.

## Secrets

Never hardcode API keys or tokens. Use placeholders like `"YOUR_FREE_API_KEY"`, widget parameters, or `Keychain`. `.env*`, `pvt/`, `.vercel/` and `Widgets/Countdown Widget/config.js` are private and blocked from reading.

## Contributor conventions and existing AI rules

@../.github/CONTRIBUTING.md
@../.github/copilot-instructions.md

## Claude Code setup

Installed on 2026-12-14. Update this list when you change the setup.

| Item | Where | Notes |
|---|---|---|
| This file | `.claude/CLAUDE.md` (committed) | Imports CONTRIBUTING and the Copilot rules instead of copying them. |
| Skill `scriptable-widget` | `.claude/skills/scriptable-widget/` (committed) | Widget conventions, API lookup, new-widget checklist. |
| Agents `widget-planner`, `widget-implementer`, `widget-reviewer`, `docs-sync` | `.claude/agents/` (committed) | Each has only the tools it needs. |
| Permissions | `.claude/settings.json` (committed) | Allows checks, docs-site lint/typecheck/build and read-only git. Denies secrets, `pvt/` and `git push`. |
| Widget syntax checker | `scripts/check-widgets.mjs` (committed) | Parse-only; no code is run. |
| Context7 MCP | user scope (already installed) | Scriptable docs: `/websites/scriptable_app`. |
| `typescript-lsp` plugin | user scope | Needs `npm i -g typescript-language-server typescript`. |
| `playwright` plugin | local scope (`.claude/settings.local.json`, not committed) | Browser checks of the docs site. Runs `npx @playwright/mcp@latest`. |
| `sales`, `finance` plugins turned off | local scope | Off in this repo only. |
| `code-review-graph`, `graphify` MCP | local scope (`~/.claude.json`) | Override `.mcp.json` to use `.venv\Scripts\python.exe` (Python 3.14; graphifyy 0.9.x, code-review-graph 2.3.x). |
| `vercel` plugin | user scope | Official Vercel plugin for the docs-site deploy. Adds session-start hooks and sends usage telemetry unless `VERCEL_PLUGIN_TELEMETRY=off`. |

To update:
- Plugins: `/plugin` → Marketplaces → update, or `claude plugin update <name>@claude-plugins-official`.
- MCP servers: `/mcp` to view or sign in, `claude mcp list` to check health.
- Skill and agents: edit the files under `.claude/`.
- Graph tools: if `.venv` breaks, recreate it with `python -m venv --clear .venv`, then `.venv\Scripts\python.exe -m pip install graphifyy code-review-graph`. Don't use `scripts/bootstrap-graphify.ps1` for this: it overwrites `.mcp.json`, `.github/copilot-instructions.md` and `.gitignore`.
