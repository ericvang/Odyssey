// Run alongside journey.test.cjs with playwright-core and Chrome installed.
const { chromium } = require("playwright-core");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

test("local media, reload, stale tab and corrupt data recovery", async (t) => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" },
  );
  t.after(() => browser.close());
  const context = await browser.newContext();
  const p = await context.newPage();
  p.setDefaultTimeout(3500);
  const url = pathToFileURL(path.join(__dirname, "index.html")).href;
  await p.goto(url + "#Place/books");
  await p
    .locator(".quickPhoto input")
    .setInputFiles(path.join(__dirname, "../photos/books.jpg"));
  await p.waitForSelector("img[data-media]");
  await p.reload();
  await p.waitForFunction(
    () => document.querySelector("img[data-media]")?.naturalWidth > 0,
  );
  assert.equal(
    await p.evaluate(() => localStorage.getItem(modelKey).includes("base64")),
    false,
  );
  await p.evaluate(() => {
    app.placePhotos.books = document
      .createElement("canvas")
      .toDataURL("image/jpeg");
    app.notes.books = { photo: app.placePhotos.books };
    persistMobile();
  });
  await p.reload();
  await p.waitForFunction(() => app.placePhotos.books.startsWith("photo:"));
  assert.equal(
    await p.evaluate(() => app.notes.books.photo === app.placePhotos.books),
    true,
  );
  const other = await context.newPage();
  await other.goto(url + "#Compose");
  await p.goto(url + "#Compose");
  await p.fill("#tripName", "Persist on reload");
  await p.reload();
  assert.equal(await p.inputValue("#tripName"), "Persist on reload");
  await other.fill("#tripName", "Old version");
  await other.waitForSelector("#storageWarning", { timeout: 3500 });
  await p.reload();
  assert.equal(await p.inputValue("#tripName"), "Persist on reload");
  await p.evaluate(() => localStorage.setItem(modelKey, "broken"));
  await p.reload();
  await p.waitForSelector("#storageWarning");
  assert.equal(
    await p.evaluate(() => localStorage.getItem(modelKey)),
    "broken",
  );
});
