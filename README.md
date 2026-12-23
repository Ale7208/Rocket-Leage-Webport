# rl-webport
my third webport. this game was a dream to make, took a week and a day to optimize, fix bugs, and remove unnecessary things, as well as adding multiplayer support.

## Files

- `index.html` and `single-file-jsdelivr.html` are a small bootstrap. They fetch the current page from the port's R2 bucket (`live/page.html`) on every visit and run it in place, so a copy of either file never needs updating when the game is rebuilt.
- `single-file.html`, `single-file-lowmem.html` and `single-file-ultralow.html` are standalone pages (they play when opened from disk). The game code and data load from R2. The low-memory and ultra-low files use smaller pruned builds for 4 GB and 2 GB devices.
- `r2-gz-c21/` holds the older build's code parts, kept for copies of the page that still point here through jsDelivr. The favicon, font, logo and `uew-out.js` are used by pages through the `favicon-v1`, `font-v1` and `media-v1` tags; don't delete those tags.

Unofficial fan project, not affiliated with Psyonix or Epic Games. It never asks for a password or account details.
