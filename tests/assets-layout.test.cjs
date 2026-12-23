const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const mappings = [
  ["favicon.ico", "assets/icons/favicon.ico"],
  ["fonts/clarity-city-var.woff2", "assets/fonts/clarity-city-var.woff2"],
  ["port-by.mp4", "assets/video/port-by.mp4"],
  ["rocketwasm-logo.png", "assets/images/rocketwasm-logo.png"],
  ["uew-out.js", "assets/audio/uew-out.js"],
];

test("all static assets are stored under assets/", () => {
  for (const [, destination] of mappings) {
    const target = path.join(root, destination);
    assert.ok(fs.existsSync(target), `missing ${destination}`);
    assert.ok(fs.statSync(target).isFile(), `${destination} is not a file`);
  }
});

test("old root-level asset paths are absent", () => {
  for (const [oldPath] of mappings)
    assert.ok(!fs.existsSync(path.join(root, oldPath)), `legacy path still exists: ${oldPath}`);
});

test("Cloudflare Pages redirects preserve previous public asset URLs", () => {
  const redirects = fs.readFileSync(path.join(root, "_redirects"), "utf8");
  for (const [oldPath, destination] of mappings) {
    assert.ok(redirects.includes("/" + oldPath + " "), `missing redirect for /${oldPath}`);
    assert.ok(redirects.includes("/" + destination), `missing destination for ${destination}`);
  }
});

test("active HTML has no references to removed root-level asset paths", () => {
  const htmlFiles = ["index.html", "single-file-jsdelivr.html", "single-file.html",
    "single-file-lowmem.html", "single-file-ultralow.html"];
  for (const file of htmlFiles) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    for (const [oldPath] of mappings) {
      const escaped = oldPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const reference = new RegExp(`["'\\x60](?:\\./)?${escaped}(?:["'?#\\x60])`);
      assert.doesNotMatch(source, reference, `${file} references ${oldPath}`);
    }
  }
});
