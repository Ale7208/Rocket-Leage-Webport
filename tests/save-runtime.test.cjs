const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const files = ["single-file.html", "single-file-lowmem.html", "single-file-ultralow.html"];
const startMarker = "// include: D:/ports/rocket league/runtime_fast/web/uew_save.js";
const endMarker = "// end include: D:/ports/rocket league/runtime_fast/web/uew_save.js";

function makeHarness(source, options = {}) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, "save module markers exist");
  const moduleSource = source.slice(start, end + endMarker.length);
  const disk = new Map([["/save/existing.bin", Uint8Array.from([1, 2, 3])]]);
  const dirs = new Set(["/", "/save"]);
  const syncErrors = [];
  let ready = false;
  let largestAtobInput = 0;
  const FS = {
    mkdir(p) { if (dirs.has(p) || disk.has(p)) throw new Error("EEXIST"); dirs.add(p); },
    mkdirTree(p) {
      let current = "";
      for (const part of p.split("/").filter(Boolean)) {
        current += "/" + part;
        dirs.add(current);
      }
    },
    mount() {},
    syncfs(populate, callback) {
      if (!populate && syncErrors.length) callback(syncErrors.shift());
      else callback(null);
    },
    stat(p) {
      if (dirs.has(p)) return { mode: 0x4000 };
      if (disk.has(p)) return { mode: 0x8000 };
      throw new Error("ENOENT: " + p);
    },
    isDir(mode) { return (mode & 0x4000) === 0x4000; },
    analyzePath(p) { return { exists: dirs.has(p) || disk.has(p) }; },
    readFile(p) {
      if (!disk.has(p)) throw new Error("ENOENT: " + p);
      return disk.get(p).slice();
    },
    writeFile(p, data) { disk.set(p, Uint8Array.from(data)); },
    unlink(p) { if (!disk.delete(p)) throw new Error("ENOENT"); },
    rmdir(p) {
      if ([...disk.keys()].some(k => k.startsWith(p + "/")) ||
          [...dirs].some(k => k !== p && k.startsWith(p + "/"))) throw new Error("ENOTEMPTY");
      dirs.delete(p);
    },
    readdir(p) {
      const prefix = p === "/" ? "/" : p + "/";
      const names = new Set();
      for (const key of [...disk.keys(), ...dirs]) {
        if (!key.startsWith(prefix) || key === p) continue;
        const rest = key.slice(prefix.length);
        if (rest && !rest.includes("/")) names.add(rest);
      }
      return [".", "..", ...names];
    }
  };
  const Module = { uewSave: "/save" };
  const context = {
    Module, FS, IDBFS: {}, window: {}, document: { visibilityState: "visible" },
    addRunDependency() {}, removeRunDependency() {}, addEventListener() {},
    setInterval() { return 1; }, clearInterval() {}, err() {},
    atob(value) { largestAtobInput = Math.max(largestAtobInput, value.length); return Buffer.from(value, "base64").toString("binary"); },
    console, Promise, Uint8Array, Map, Object, Error
  };
  vm.runInNewContext(moduleSource, context, { filename: "uew_save.js" });
  Module.preRun[0]();
  ready = true;
  return {
    Module, FS, disk, syncErrors,
    get largestAtobInput() { return largestAtobInput; },
    ready
  };
}

for (const filename of files) {
  test(filename + ": imports nested files and decodes large data in bounded chunks", async () => {
    const source = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
    const h = makeHarness(source);
    const bytes = Uint8Array.from({ length: 220_000 }, (_, i) => i % 251);
    const b64 = Buffer.from(bytes).toString("base64");
    const count = await h.Module.uewImportSave([["nested/profile.bin", b64]]);
    assert.equal(count, 1);
    assert.deepEqual(Buffer.from(h.disk.get("/save/nested/profile.bin")), Buffer.from(bytes));
    assert.ok(h.largestAtobInput <= 64 * 1024, "atob never receives the entire Base64 file");
  });

  test(filename + ": restores existing data when IDBFS commit fails", async () => {
    const source = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
    const h = makeHarness(source);
    h.syncErrors.push(new Error("simulated IndexedDB write failure"));
    await assert.rejects(
      h.Module.uewImportSave([["existing.bin", Buffer.from([9, 8, 7]).toString("base64")]]),
      /simulated IndexedDB write failure/
    );
    assert.deepEqual([...h.disk.get("/save/existing.bin")], [1, 2, 3]);
  });
}

test("all standalone builds use the same bounded import/export implementation", () => {
  const sources = files.map(file => fs.readFileSync(path.join(__dirname, "..", file), "utf8"));
  for (const source of sources) {
    assert.match(source, /const chunkSize = 64 \* 1024/);
    assert.match(source, /Module\.uewImportSave\(entries\)/);
    assert.match(source, /new Blob\(parts, \{ type: "application\/json" \}\)/);
    assert.doesNotMatch(source, /const prepared = entries\.map/);
  }
});
