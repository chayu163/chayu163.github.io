# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`chayu163.github.io` — personal site for `chayu` (independent developer, maintainer of cs2-cfg / kz_transfer). Served via **GitHub Pages from the `main` branch** (no build, no framework, no JS bundler). Push to `main` = deploy.

## Files

| File | Role |
|---|---|
| `index.html` | Production page (Bento layout). The only page GitHub Pages serves at `/`. |
| `style.css` | Single stylesheet. Defines the design tokens (color, type, spacing, motion) — change here, not in HTML. |
| `design.html` | Internal design canvas with 3 variations (Linear / Editorial / Bento) switchable via top tabs. **Not deployed** to the site root (no nav link from `index.html`). Used for design review only. |
| `serve.ps1` | PowerShell HttpListener local preview server (Windows). Use this on Windows. |
| `README.md` | Public-facing readme; mentions a `../preview-server.js` that **does not exist in this repo** — see "Local preview" below. |

`script.js` was removed; the site is now **zero-JS**.

## Design system (live in `style.css` :root)

- **Type**: Inter Variable (CDN: `https://rsms.me/inter/inter.css`) + JetBrains Mono (system fallback). Modular scale 12/14/16/20/28/40/64. Spacing 4/8/12/16/24/32/48/64/96.
- **Color**: `oklch` warm-neutral ramp (hue 70, slight yellow chroma) + warm-orange accent (hue 50). Light mode via `prefers-color-scheme`. No blue.
- **Motion**: `cubic-bezier(.2,.7,.2,1)`, 180–320ms. Reveal-on-load via `.rise` class with `.rise--1`…`.rise--6` stagger delays (80ms steps, 8px translateY). Hover: `translateY(-2px)` on cards, scaleX underline on `.link`. All gated by `prefers-reduced-motion: reduce`.
- **A11y**: 44px hit targets, `:focus-visible` outline, semantic HTML, WCAG AA contrast on accent.

When changing colors, edit the `:root` and the `@media (prefers-color-scheme: light)` block together. The Bento `design.html` carries the same tokens — keep both in sync.

## Local preview

README's `node ../preview-server.js` command references a file that **does not exist** in this repo or its parent. On Windows, use the actual server:

```powershell
pwsh -File .\serve.ps1 -Port 8080
# open http://127.0.0.1:8080/
```

`serve.ps1` serves from the current directory, sets correct MIME types for `.html`/`.css`/`.svg`/`.js`, and returns 404 for missing files. It is **not** in `.gitignore` and **is** tracked (commit it on first add).

## Git conventions

- Branch: `main` only. No PRs, no staging.
- Recent commit style (see `git log`): `content: …` or `init: …` — short lowercase prefix, Chinese copy is fine, no scope required.
- Deploy: `git push origin main`. GitHub Pages rebuilds automatically. Allow ~1 min for the CDN.

## Boundaries

- **No build step.** Do not introduce a bundler, transpiler, package.json, or `node_modules/`. The site is plain static files so it stays deployable by drag-drop to any static host, not just GH Pages.
- **No tracking, no network calls at runtime.** The only external request is the Inter Variable CSS from `rsms.me` (loaded once, cached). Do not add analytics, fonts from Google, or any third-party script.
- **No decorative JS.** Custom cursors, parallax backgrounds, fake typing animations, etc. are explicitly out — that's the pattern that was removed in this rewrite.
- **Do not edit `design.html` to match production changes** unless the user asks. It's a design-review artifact; `index.html` is canonical.
