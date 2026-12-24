const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
test("friend walk, pause, skip, private note and resume offline", async (t) => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" },
  );
  t.after(() => browser.close());
  const p = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(5000);
  const tap = (s) => p.locator(s).first().tap();
  const cmd = (c) => tap('[data-do="' + c + '"]');
  await p.context().setOffline(true);
  await p.goto(
    pathToFileURL(path.join(__dirname, "index.html")).href + "#Activity",
  );
  await tap(".pathPreview");
  await cmd("saveWalk");
  await cmd("editRoute:0");
  await cmd("start");
  await cmd("skip:cups");
  await cmd("pause");
  await p.waitForSelector("[data-screen=Paused]");
  await p.reload();
  await cmd("pause");
  await p.waitForSelector("[data-screen=Active]");
  await tap('.primary[href="#Log"]');
  await tap('.primary[data-do="log:books"]');
  await p.fill("#visitNote", "Keep private");
  await p.reload();
  assert.equal(await p.inputValue("#visitNote"), "Keep private");
  await tap('.primary[href="#Active"]');
  await cmd("finish");
  await cmd("walkDraft");
  await p.waitForSelector(".draftStop");
  assert.deepEqual(await p.evaluate(() => app.draft), ["books", "coast"]);
  assert(
    !(await p.evaluate(() =>
      JSON.stringify(app.notes).includes("Keep private"),
    )),
  );
  await tap('nav a[href="#Activity"]');
  await tap(".pathPreview");
  await cmd("follow:0");
  await p.waitForSelector("#clock");
  assert.equal(await p.evaluate(() => app.walkStats.friendAfterCompletion), 1);
  assert.deepEqual(errors, []);
});
