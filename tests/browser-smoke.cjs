const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true, args: ["--enable-unsafe-webgpu"] });
  try {
    for (const build of ["single-file.html", "single-file-lowmem.html", "single-file-ultralow.html"]) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      const pageErrors = [];
      const consoleErrors = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
      try {
        const response = await page.goto("http://127.0.0.1:4173/" + build, {
          waitUntil: "domcontentloaded",
          timeout: 60_000
        });
        if (!response || !response.ok()) throw new Error(build + ": game page did not load successfully");
        await page.locator("#player-name").fill("CIPlayer");
        await page.locator("[data-play]").click();
        await page.waitForFunction(() => {
          return typeof window.Module === "object" &&
            typeof window.Module.uewSave === "string" &&
            typeof window.Module.uewImportSave === "function";
        }, null, { timeout: 180_000 });
        const imported = await page.evaluate(async () => {
          for (let attempt = 0; attempt < 600; attempt++) {
            try {
              await Module.uewImportSave([["__ci__/save-smoke.bin", "AQIDBA=="]]);
              return Array.from(FS.readFile(Module.uewSave + "/__ci__/save-smoke.bin"));
            } catch (error) {
              if (!error || error.message !== "save storage is not ready") throw error;
              await new Promise(resolve => setTimeout(resolve, 250));
            }
          }
          throw new Error("IDBFS did not become ready within 150 seconds");
        });
        if (imported.join(",") !== "1,2,3,4")
          throw new Error(build + ": browser save import returned unexpected bytes");
        if (pageErrors.length || consoleErrors.length)
          throw new Error(build + ": browser errors: " + [...pageErrors, ...consoleErrors].join(" | "));
        console.log("PASS: " + build + " started in Chromium and completed a real IDBFS save import.");
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
