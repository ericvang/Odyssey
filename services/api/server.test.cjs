const { test } = require("node:test");
const assert = require("node:assert/strict");
const { openService } = require("./server.cjs");
const { once } = require("node:events");
const { mkdtempSync, rmSync } = require("node:fs");
const path = require("node:path");
const { tmpdir } = require("node:os");
test("owner-only photos, retry, restart, mutual connections, privacy changes, block and delete", async (t) => {
  const dir = mkdtempSync(path.join(tmpdir(), "odyssey-"));
  let server;
  async function boot() {
    server = openService(path.join(dir, "beta.sqlite"));
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
  }
  await boot();
  t.after(async () => {
    server.close();
    await once(server, "close");
    rmSync(dir, { recursive: true, force: true });
  });
  async function api(p, user, method = "GET", data, status = 200) {
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/v1/" + p,
      {
        method,
        headers: user ? { Authorization: "Bearer " + user.token } : {},
        body: Buffer.isBuffer(data) ? data : JSON.stringify(data),
      },
    );
    assert.equal(r.status, status, p);
    return r.json();
  }
  const a = await api("accounts", null, "POST"),
    b = await api("accounts", null, "POST");
  const media = "photo:" + crypto.randomUUID();
  await api("photos/" + media, a, "PUT", Buffer.from([255, 216, 255, 217]));
  await api("photos/" + media, b, "GET", undefined, 404);
  const model = {
    visits: Array.from({ length: 71 }, (_, i) => ({ place: "books", time: i })),
    shared: [
      {
        id: 9,
        title: "hidden location",
        photos: ["books", "cups", "coast"],
        friends: true,
        notes: { books: { caption: "home", photo: media } },
      },
      { id: 10, title: "hidden", photos: ["coast"], friends: false },
    ],
  };
  let data = {
    rev: 0,
    operation: crypto.randomUUID(),
    state: { model, person: { edits: { 9: { hideEnds: true } } } },
  };
  await api("state", a, "PUT", data);
  await api("state", a, "PUT", data);
  await api(
    "state",
    a,
    "PUT",
    { ...data, operation: crypto.randomUUID() },
    409,
  );
  assert.equal((await api("visits?offset=50", a)).items.length, 21);
  assert.equal((await api("state", b)).state, null);
  server.close();
  await once(server, "close");
  await boot();
  assert.equal((await api("state", a)).rev, 1);
  const target = "people/" + a.id + "/";
  await api(target + "connect", b, "POST");
  await api(target + "trips", b, "GET", undefined, 404);
  await api("people/" + b.id + "/connect", a, "POST");
  const visible = await api(target + "trips", b);
  assert.deepEqual(visible.trips, [
    { id: 9, title: "Shared stops", stops: [{ place: "cups", caption: "" }] },
  ]);
  data.state.person.edits[9].private = true;
  await api("state", a, "PUT", {
    ...data,
    rev: 1,
    operation: crypto.randomUUID(),
  });
  assert.equal((await api(target + "trips", b)).trips.length, 0);
  await api(target + "report", b, "POST", { reason: "Spam" });
  await api(target + "block", b, "POST");
  await api(target + "trips", b, "GET", undefined, 404);
  await api("people/" + b.id + "/connect", a, "POST", undefined, 403);
  await api("account", a, "DELETE");
  await api("state", a, "GET", undefined, 401);
  await api("state", null, "GET", undefined, 401);
});
