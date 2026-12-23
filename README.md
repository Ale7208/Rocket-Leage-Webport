# Rocket League Webport

> An unofficial browser-based port of Rocket League. Play through a modern web browser without installing the original PC game.

## Play Online

**[Play Rocket League](https://rl-webport.pages.dev)**

This is the online build hosted by this repository. The hosted entry point loads the current game page from the project's public R2 storage.

## About This Repository

This repository contains a maintained copy of the webport originally published by [squidward5](https://github.com/squidward5/rl-webport), with changes and maintenance by [Ale7208](https://github.com/Ale7208).

The game runs in the browser using JavaScript and WebAssembly. It renders to a 16:9 canvas and downloads game data from the project's public R2 storage as it is needed.

The exact original Rocket League game version/build used by this port has not been confirmed.

## Requirements

- A modern web browser with JavaScript and WebAssembly enabled.
- WebGL 2 support. WebGPU is used when available; the game includes a WebGL 2 path for browsers without WebGPU.
- A device with sufficient memory and graphics performance.
- An Internet connection for the first download of game files and data.

Compatibility and performance vary by browser, operating system, graphics hardware and available memory. This repository does not claim verified compatibility with every desktop, phone or tablet.

## Controls

The currently confirmed input method is **keyboard and mouse**.

Gamepad/controller support has not been verified, so it is not listed as a supported control method.

## Resolution and Performance

The game uses a **1280 × 720** canvas by default in the standalone build. You can choose the render resolution through URL parameters:

| Parameter | Description |
|---|---|
| `?res=native` | Uses the browser window's size, accounting for device pixel ratio and limiting very large render targets. |
| `?res=1920x1080` | Sets a custom render resolution. Replace the dimensions with the resolution you want. |
| `?fps=1` | Shows the FPS and frame-time counter. |
| `?fps=0` | Hides the FPS counter. |

Example:

```
https://rl-webport.pages.dev/?res=native
```

You can also press **Ctrl + Shift + F** to toggle the FPS counter. The setting is remembered by the browser unless `?fps=1` or `?fps=0` overrides it.

If performance is poor, try a lower custom resolution, close other applications and make sure browser hardware acceleration is enabled.

## Available Builds and Files

| File | Purpose |
|---|---|
| `index.html` | Small hosted entry point. It fetches the current page from the project's R2 bucket. |
| `single-file.html` | Standalone HTML build using the cooperative-thread game build. |
| `single-file-lowmem.html` | Standalone low-memory variant. |
| `single-file-ultralow.html` | Standalone ultra-low-memory variant. |
| `assets/` | Repository-hosted static assets. All files are stored directly in this directory, without subdirectories. |

The standalone HTML files include the page and game loader, but the large game data files are still fetched from the public R2 storage when needed. They are not fully self-contained copies of every game asset.

The online page and standalone files may be updated independently. A local download or fork does not update automatically.

## Updating

The hosted version may receive updates independently of this repository.

To get the latest repository files, pull the latest changes or download the repository again. A downloaded copy or fork does not update automatically.

## Troubleshooting

**The game stays on the loading screen:** Check your Internet connection and reload the page. The game may still be downloading required files from R2.

**The game fails to start:** Update your browser and check that JavaScript, WebAssembly and WebGL 2 are available. WebGPU may improve rendering on supported browsers and devices.

**Low FPS or stuttering:** Try a lower resolution such as `?res=1280x720`, close background applications and check that hardware acceleration is enabled.

**The game displays an error while downloading files:** Reload the page and check your connection. Required game data is hosted remotely, so network or hosting problems can prevent the game from starting.

**Changes are not showing up:** Force a reload with Ctrl + F5. If the problem continues, clear the site's cached data and load the page again.

## Offline Mode and Limitations

The hosted page registers a Service Worker (cache-sw.js) that stores the app shell, live game page and requested game resources from the project's R2 bucket. It tries the network first while online and uses previously cached responses when offline. Byte-range requests are cached by their exact range, allowing the game to reuse data blocks it requested earlier. The standalone HTML builds retain their own Cache Storage mechanism.

- **No separate bootstrap page:** Unlike `index.html`, the standalone HTML files contain their own page and loader. This does not mean all game data is embedded in the HTML.
- **Data is downloaded on demand:** Game files are fetched from the project's R2 storage as the game needs them. The standalone builds can cache downloaded data blocks using the browser's Cache Storage when it is available in a secure context. The hosted page uses the Service Worker's separate offline cache.
- **Only cached data is available offline:** Data that has not been downloaded and cached cannot be loaded without an Internet connection. Visiting the page once does not necessarily download every game file. The hosted Service Worker caches exact Range responses; a different range that was never requested may still be unavailable offline.
- **Same browser and origin:** Cached data belongs to the browser profile and website origin that stored it. It is not automatically shared with another browser, device or copy of the page hosted on a different origin.
- **Browser storage limits:** Offline availability depends on the browser retaining its cache. Storage quotas, private browsing, low device storage or browser cleanup may prevent caching or remove cached data.
- **Online services:** Features that require remote services or network connections will not work offline.
- **Save data:** The game uses browser storage (IndexedDB) for its local save data. Clearing site data may also remove locally stored progress.

Offline play is therefore limited to game content that has already been downloaded and retained by the browser. It is not guaranteed to work fully offline on a fresh visit.

## Game Information

| Feature | Details |
|---|---|
| Name | Rocket League |
| Type | Unofficial browser webport |
| Platform | Web browser |
| Technologies | HTML, JavaScript, WebAssembly, WebGL 2 and WebGPU |
| Game version | Not confirmed |

## Credits and Disclaimer

- **Psyonix / Epic Games:** Creators and rights holders of the original Rocket League game and related assets.
- **squidward5:** Original webport project this repository is based on.
- **Ale7208:** Maintainer of this repository.

Rocket League and its related names, trademarks and assets belong to their respective rights holders. This is an unofficial, non-commercial fan project. It is not affiliated with, endorsed by or supported by Psyonix or Epic Games.
