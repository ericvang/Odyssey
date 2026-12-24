const { chromium } = require("playwright-core");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

test("large histories keep the DOM bounded and older, visible Odysseys accessible", async (t) => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" },
  );
  t.after(() => browser.close());
  const p = await browser.newPage({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route(/^https?:/, (r) => r.abort());
  const url = pathToFileURL(path.join(__dirname, "index.html")).href + "#";
  await p.goto(url + "Passport");
  await p.evaluate(() => {
    app.shared = Array.from({ length: 1000 }, (_, i) => ({
      id: 1008 - i,
      title: "Day " + i,
      photos: ["cups", "books"],
      notes: {},
      friends: i % 2 === 0,
      when: Date.now() - i * 86400000,
    }));
    app.visits = Array.from({ length: 10000 }, (_, i) => ({
      place: i % 2 ? "books" : "cups",
      time: Date.now() - 10000 + i,
    }));
    persistMobile();
  });
  await p.reload();
  assert.equal(await p.locator(".gallery button").count(), 24);
  await p.locator('[data-page=PassportGrid][data-to="1"]').tap();
  await p.waitForSelector('[data-do="open:984"]');
  await p.locator('[data-do="open:984"]').tap();
  await p.waitForSelector(".pass .cover");
  await p.locator("header a").first().tap();
  await p.waitForSelector('[data-do="open:984"]');
  await p.goto(url + "Visitor/Map");
  await p.waitForSelector(".pin");
  const pins = await p
    .locator(".pin")
    .evaluateAll((nodes) => nodes.map((n) => n.dataset.do));
  assert.deepEqual(
    pins,
    Array.from({ length: 12 }, (_, i) => "open:" + (1008 - 2 * i)),
  );
  await p.goto(url + "History");
  await p.waitForSelector("[data-page=visits]");
  assert.equal(await p.locator(".row").count(), 32);
  await p.goto(url + "Activity");
  await p.waitForSelector("[data-page=feed]");
  assert.equal(await p.locator(".pathPreview").count(), 9);
  await p.locator("#activity1").tap();
  assert.equal(await p.locator(".libraryTrip").count(), 24);
  await p.goto(url + "Passport/Outing/9");
  await p.waitForSelector(".pass .cover");
  assert.match(await p.locator("main").innerText(), /Day 999/);
  assert.deepEqual(errors, []);
});
