const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true, args: ["--enable-unsafe-webgpu"] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  try {
    const response = await page.goto("http://127.0.0.1:4173/single-file.html", {
      waitUntil: "domcontentloaded",
      timeout: 60_000
    });
    if (!response || !response.ok()) throw new Error("Game page did not load successfully");
    await page.waitForFunction(() => {
      return typeof window.Module === "object" &&
        typeof window.Module.uewSave === "string" &&
        typeof window.Module.uewImportSave === "function";
    }, { timeout: 180_000 });
    await page.waitForFunction(() => document.querySelector("canvas"), { timeout: 60_000 });
    if (pageErrors.length) throw new Error("Browser runtime errors: " + pageErrors.join(" | "));
    console.log("PASS: game runtime initialized, save import API is available, and canvas was created.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
