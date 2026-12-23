# Rocket League Webport

## Play Online

**[Play Rocket League](https://rl-webport.pages.dev)**

This is the online build maintained in this repository's upstream project.

An unofficial browser-based port of **Rocket League**. It runs the game through WebAssembly and renders it in a 16:9 game canvas.

This repository is based on [squidward5/rl-webport](https://github.com/squidward5/rl-webport), with this copy maintained by [Ale7208](https://github.com/Ale7208).

## Files

- `index.html` and `single-file-jsdelivr.html` are small bootstraps. They fetch the current page from the port's R2 bucket (`live/page.html`) on every visit.
- `single-file.html`, `single-file-lowmem.html` and `single-file-ultralow.html` are standalone pages. The game code and data load from R2.
- `assets/` contains repository-hosted static media, grouped by type: icons, fonts, images, video and audio worklet code.
- `r2-gz-c21/` is a legacy WebAssembly payload. It intentionally remains at its historical path because older jsDelivr-served pages may still request that exact URL; moving it would break those pages. New runtime payloads are served from R2.
- The standalone HTML builds inline their splash logo and audio worklet code. They do not load the repository media files by relative paths.

Unofficial fan project, not affiliated with Psyonix or Epic Games. It never asks for a password or account details.
