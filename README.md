# Rocket League Webport

## Play Online

**[Play Rocket League](https://rl-webport.pages.dev)**

This is the online build hosted by this repository.

An unofficial browser-based port of **Rocket League**. It runs the game through WebAssembly and renders it in a 16:9 game canvas.

This repository is based on [squidward5/rl-webport](https://github.com/squidward5/rl-webport), with this copy maintained by [Ale7208](https://github.com/Ale7208).

## Features

- Play Rocket League in a modern web browser.
- Multiplayer support is included in the upstream project.
- Player name selection before starting.
- Option to skip the intro and go directly to the main menu.
- A 1280 × 720 game canvas that adapts to the browser window.
- A single-file jsDelivr build is also provided.

## Running the webport

You can host this repository on a static web host that serves the project files without changing their paths.

- **Standard version:** Serve the repository and open `index.html`. Keep the `assets/` folder alongside `index.html`.
- **Single-file version:** Open [single-file.html](single-file.html). This build loads its required external resources from jsDelivr, so an Internet connection is needed to retrieve files that are not already cached by the browser.

Do not open the HTML file directly from a local `file://` path if the browser blocks required resource requests. Use a local development server or a static web host instead.

## Requirements and performance

- A modern browser with WebAssembly support.
- A device with sufficient memory and processing power to compile and run the game.
- A stable Internet connection for the initial resource downloads and online multiplayer features.

The game may take a while to compile, especially on low-end devices, school computers or systems with limited memory. Keep the tab open while it loads. Performance varies significantly depending on the browser and hardware; slower devices may experience long loading times, low frame rates or crashes.

A desktop or laptop is recommended. Mobile devices may not provide a reliable experience.

## Player name and account information

The start screen asks you to choose a player name. The project states that it does not ask for a password or Rocket League account credentials. Do not enter passwords or sensitive personal information.

## Disclaimer

This is an unofficial, non-commercial fan project. It is not affiliated with, endorsed by, sponsored by or connected to Psyonix or Epic Games.

Rocket League and all related names, logos and assets are trademarks and property of their respective owners. This project does not claim ownership of the original game.

## Credits

- **Psyonix / Epic Games** — original Rocket League game and intellectual property.
- **squidward5** — original `rl-webport` project and its implementation.
- **Ale7208** — this repository and its maintenance.
