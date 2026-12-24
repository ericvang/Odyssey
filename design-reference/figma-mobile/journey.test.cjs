// Optional mobile smoke test. Requires playwright-core and a local Chrome
// installation. Run with node journey.test.cjs (set CHROME_PATH if needed).
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { test } = require("node:test");

test("search → choose stops → log → compare → share → reopen", async (t) => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" },
  );
  t.after(() => browser.close());
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  // No network or preexisting user data is needed for this flow.
  await p.route(/^https?:/, (route) => route.abort());
  const tap = (selector) => p.locator(selector).first().tap();
  const click = (label) => p.getByText(label, { exact: true }).first().tap();
  const cmd = (name) => tap('[data-do="' + name + '"]');
  const find = (query) => p.fill("#lookup", query);
  const back = () => tap("header a");
  const at = async (name) => {
    await p.waitForURL("**#" + name);
    await p.waitForSelector(
      name.startsWith("Passport/Outing/")
        ? ".pass .cover"
        : '[data-screen="' + name + '"]',
    );
  };
  await p.goto(pathToFileURL(path.join(__dirname, "index.html")).href + "#Log");
  await find("Tokyo");
  await tap('a[href="#Place/site0"]');
  await back();
  await at("Log");
  assert.equal(await p.inputValue("#lookup"), "Tokyo");
  await tap('nav a[href="#Discover"]');
  await tap('a[href="#Adventure"]');
  await find("Coffee");
  await cmd("pick:cups");
  await find("books");
  await cmd("pick:books");
  await cmd("start");
  await at("Active");
  assert.deepEqual(
    await p
      .locator(".atlas button")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("aria-label"))),
    ["Harbor Coffee", "Alder Books"],
  );
  await cmd("place:cups");
  await back();
  await at("Active");
  await click("Log a stop");
  await tap('.primary[data-do="log:cups"]');
  await tap('[href*="Rating/cups"]');
  await cmd("rate:cups:3");
  await cmd("vote:new");
  await tap(".rankResult .primary");
  await click("Continue walk");
  await at("Active");
  await click("Log a stop");
  await tap('.primary[data-do="log:books"]');
  await click("Continue walk");
  await tap("[data-do=finish]");
  await click("Add memories");
  await p.fill("#tripName", "A quiet morning");
  await p.fill("[data-caption=cups]", "Window spot");
  await tap(".stopRate");
  await cmd("rate:cups:2");
  await back();
  await at("Compose");
  await click("Review Odyssey");
  await tap('.row[href="#Memory/cups"]');
  await back();
  await at("Preview");
  await p.selectOption("#audience", "Friends");
  await click("Share Odyssey");
  await at("Passport/Outing/9");
  assert.equal(await p.locator(".stop").count(), 2);
  assert.equal(await p.locator(".stop p").first().innerText(), "Window spot");
  assert.equal(await p.evaluate(() => app.ratings.cups), 3);
  assert.equal(await p.evaluate(() => app.shared[0].notes.cups.rating), 2);
  assert(
    !(await p.locator("main").evaluate((m) => m.innerHTML.includes("NaN"))),
  );
  await tap('[data-do="stop:books"]');
  await tap('nav a[href="#Activity"]');
  await tap(".pathPreview");
  await at("Passport/Outing/9");
  await back();
  await at("Activity");
  await tap(".circleLink");
  await tap('.who[href="#Profile"]');
  await back();
  await at("Friends");
  assert.deepEqual(errors, []);
});
