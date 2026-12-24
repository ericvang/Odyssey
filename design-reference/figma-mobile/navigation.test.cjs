const { chromium } = require("playwright-core");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

test("map → log → interrupted comparison → same pin and browser back through details", async (t) => {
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
  p.setDefaultTimeout(4500);
  await p.route(/^https?:/, (r) => r.abort());
  const url = pathToFileURL(path.join(__dirname, "index.html")).href + "#";
  const go = (name) => p.goto(url + name);
  const tap = (s) => p.locator(s).first().tap();
  await go("World/site0");
  await p.getByText("Unvisited Only", { exact: true }).tap();
  await tap('.windowList .row[data-key="site0"]');
  await tap('[data-do="maplog:site0"]');
  await tap('[data-do="rate:site0:2"]');
  await p.waitForSelector('[data-do="vote:tie"]');
  await p.reload();
  await tap('[data-do="vote:tie"]');
  await p.waitForSelector(".rankResult .primary");
  await p.reload();
  await tap(".rankResult .primary");
  await p.waitForSelector(".focused");
  assert.equal(await p.evaluate(() => mapModes.World.pin), "site0");
  assert.equal(await p.evaluate(() => mapModes.World.filter), "All");
  await p.reload();
  await p.waitForSelector(".results article");
  assert.equal(await p.evaluate(() => mapModes.World.pin), "site0");
  await go("Activity");
  await tap("#activity3");
  await p.reload();
  assert.equal(
    await p.locator("#activity3").getAttribute("aria-selected"),
    "true",
  );
  await go("Log");
  await p.fill("#lookup", "Tokyo");
  await tap('[href="#Place/site0"]');
  await p.waitForSelector("[data-screen=Place]");
  await p.goBack();
  await p.waitForSelector("#lookup");
  assert.equal(await p.inputValue("#lookup"), "Tokyo");
  await tap('[href="#Place/site0"]');
  await tap("header a");
  await p.waitForSelector("#lookup");
  await p.goBack();
  await p.waitForSelector("#activity3");
  await go("Place/unknown");
  await p.waitForSelector("[data-screen=Search]");
  await go("bad%ZZ");
  await p.waitForSelector("[data-screen=Discover]");
  await go("Summary");
  await p.waitForSelector("[data-screen=Log]");
  await go("Plan/site0");
  await tap('[data-do="plan:site0"]');
  await tap("[data-do=pause]");
  await p.waitForSelector("[data-screen=Paused]");
  await p.reload();
  await go("Active");
  await p.waitForSelector("[data-screen=Paused]");
  await tap("[data-do=finish]");
  await p.waitForSelector("[data-screen=Summary]");
  await go("Plan/site4");
  await tap('[data-do="plan:site4"]');
  await p.waitForSelector("[data-screen=Active]");
  await go("Log");
  await tap('[href="#Summary"]');
  await p.reload();
  assert.equal(
    await p.locator(".atlas .pin").getAttribute("data-do"),
    "place:site0",
  );
  await tap("[data-do=walkDraft]");
  await p.waitForSelector(".draftStop");
  assert.deepEqual(await p.evaluate(() => [app.draft, app.plan]), [
    ["site0"],
    ["site4"],
  ]);
  assert.deepEqual(errors, []);
});
