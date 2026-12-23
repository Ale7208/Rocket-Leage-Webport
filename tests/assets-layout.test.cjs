const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const assetsDir = path.join(root, "assets");
const mediaFiles = [
  "favicon.ico",
  "clarity-city-var.woff2",
  "port-by.mp4",
  "rocketwasm-logo.png",
  "uew-out.js",
];
const wasmParts = Array.from({ length: 14 }, (_, index) => `game.wasm.${index}.gz`);
const assetFiles = [...mediaFiles, ...wasmParts];
const oldPaths = [
  ["favicon.ico", "favicon.ico"],
  ["fonts/clarity-city-var.woff2", "clarity-city-var.woff2"],
  ["port-by.mp4", "port-by.mp4"],
  ["rocketwasm-logo.png", "rocketwasm-logo.png"],
  ["uew-out.js", "uew-out.js"],
  ...wasmParts.map((file) => [`r2-gz-c21/${file}`, file]),
];

test("every repository asset is directly inside assets/", () => {
  const entries = fs.readdirSync(assetsDir, { withFileTypes: true });
  assert.ok(entries.every((entry) => entry.isFile()), "assets/ must not contain subdirectories");
  assert.deepEqual(entries.map((entry) => entry.name).sort(), [...assetFiles].sort());

  for (const file of assetFiles) {
    const target = path.join(assetsDir, file);
    assert.ok(fs.statSync(target).isFile(), `missing assets/${file}`);
  }
});

test("all previous asset locations have been removed", () => {
  for (const [oldPath] of oldPaths) {
    assert.ok(!fs.existsSync(path.join(root, oldPath)), `legacy path still exists: ${oldPath}`);
  }
});

test("Cloudflare Pages redirects every previous public asset URL", () => {
  const redirects = fs.readFileSync(path.join(root, "_redirects"), "utf8");
  for (const [oldPath, destination] of oldPaths) {
    assert.ok(
      redirects.includes(`/${oldPath} /assets/${destination} 301`),
      `missing redirect for /${oldPath}`,
    );
  }
});

test("active HTML does not reference the removed legacy wasm directory", () => {
  const htmlFiles = [
    "index.html",
    "single-file-jsdelivr.html",
    "single-file.html",
    "single-file-lowmem.html",
    "single-file-ultralow.html",
  ];

  for (const file of htmlFiles) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /r2-gz-c21\//, `${file} still consumes r2-gz-c21/`);
  }
});
