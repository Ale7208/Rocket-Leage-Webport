# Rocket League Webport

## Play Online

**[Play Rocket League](https://rl-webport.pages.dev)**

This is the online build maintained in this repository's upstream project.

An unofficial browser-based port of **Rocket League**. It runs the game through WebAssembly and renders it in a 16:9 game canvas.

This repository is based on [squidward5/rl-webport](https://github.com/squidward5/rl-webport), with this copy maintained by [Ale7208](https://github.com/Ale7208).

## Files

- `index.html` and `single-file-jsdelivr.html` are small bootstraps. They fetch the current page from the port's R2 bucket (`live/page.html`) on every visit.
- `single-file.html`, `single-file-lowmem.html` and `single-file-ultralow.html` are standalone pages. The game code and data load from R2.
- `assets/` contains every repository-hosted static asset directly at its root: media files and the 14 legacy `game.wasm.N.gz` chunks. There are no subdirectories inside `assets/`.
- The active HTML files in this repository do not consume the legacy `r2-gz-c21/` paths. Cloudflare Pages redirects keep those old URLs working on the Pages domain after the move.
- A public mirror was found with its own copies of the legacy chunks; its relative paths resolve within that mirror and are not consumers of this repository's asset URLs. jsDelivr does not process Cloudflare Pages redirects, so any page that directly pins this repository's old jsDelivr paths must update those URLs.

Unofficial fan project, not affiliated with Psyonix or Epic Games. It never asks for a password or account details.
