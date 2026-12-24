// Single-process local beta. Expose via a trusted HTTPS origin only.
const { createServer } = require("node:http");
const { DatabaseSync } = require("node:sqlite");
const { randomUUID, randomBytes, createHash } = require("node:crypto");
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const root = path.resolve(__dirname, "../../design-reference");
const hash = (value) => createHash("sha256").update(value).digest("hex");
const fail = (status) => {
  throw Object.assign(Error(), { status });
};
const uuid = /^[0-9a-f-]{36}$/;
function visibleTrip(trip, edits) {
  const edit = edits?.[trip.id];
  if ((edit?.private ?? !trip.friends) !== false) return [];
  const hidden = edit?.hideEnds ?? trip.hideEnds;
  const stops = hidden ? trip.photos.slice(1, -1) : trip.photos;
  if (!stops.length) return [];
  // Never send the raw private document or a private media identifier.
  return [
    {
      id: trip.id,
      title: hidden ? "Shared stops" : String(trip.title).slice(0, 100),
      stops: stops.map((place) => ({
        place,
        caption: String(trip.notes?.[place]?.caption || "").slice(0, 500),
        rating: trip.notes?.[place]?.rating,
      })),
    },
  ];
}
async function body(req, limit = 6 * 1024 * 1024) {
  let length = 0;
  const parts = [];
  for await (const chunk of req) {
    length += chunk.length;
    if (length > limit) fail(413);
    parts.push(chunk);
  }
  return Buffer.concat(parts);
}
async function json(req) {
  const data = await body(req);
  try {
    return JSON.parse(data.toString());
  } catch {
    fail(400);
  }
}
async function asset(url, res) {
  const file = url === "/" ? "figma-mobile/index.html" : url.slice(1);
  if (
    !/^(?:figma-mobile\/(?:vendor\/|tokyo\/)?[\w.-]+\.(?:js|css|html|jpg|png|svg)|photos\/[\w-]+\.jpg)$/.test(
      file,
    )
  )
    fail(404);
  const bytes = await readFile(path.join(root, file)).catch(() => fail(404));
  res.setHeader(
    "Content-Type",
    {
      js: "text/javascript",
      css: "text/css",
      html: "text/html",
      jpg: "image/jpeg",
      png: "image/png",
      svg: "image/svg+xml",
    }[path.extname(file).slice(1)],
  );
  res.end(bytes);
}
function openService(file) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON;
 CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY, digest TEXT UNIQUE, rev INTEGER DEFAULT 0, data TEXT, operation TEXT);
 CREATE TABLE IF NOT EXISTS photos(owner TEXT REFERENCES accounts(id) ON DELETE CASCADE, id TEXT, bytes BLOB, PRIMARY KEY(owner,id));
 CREATE TABLE IF NOT EXISTS edges(owner TEXT REFERENCES accounts(id) ON DELETE CASCADE, target TEXT REFERENCES accounts(id) ON DELETE CASCADE, state TEXT, PRIMARY KEY(owner,target));
 CREATE TABLE IF NOT EXISTS reports(owner TEXT REFERENCES accounts(id) ON DELETE CASCADE, target TEXT REFERENCES accounts(id) ON DELETE CASCADE, reason TEXT, PRIMARY KEY(owner,target));
 CREATE TABLE IF NOT EXISTS visits(owner TEXT REFERENCES accounts(id) ON DELETE CASCADE, pos INTEGER, data TEXT, PRIMARY KEY(owner,pos));`);
  const server = createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "DENY");
    const send = (value) => res.end(JSON.stringify(value));
    try {
      const url = new URL(req.url, "http://localhost"),
        { pathname } = url;
      const method = req.method;
      if (!pathname.startsWith("/v1/")) {
        if (method !== "GET") fail(405);
        if (pathname === "/") {
          res.writeHead(302, { Location: "/figma-mobile/index.html" });
          return res.end();
        }
        return await asset(pathname, res);
      }
      if (
        req.headers.origin &&
        new URL(req.headers.origin).host !== req.headers.host
      )
        fail(403);
      if (method === "POST" && pathname === "/v1/accounts") {
        const id = randomUUID(),
          token = randomBytes(32).toString("base64url");
        db.prepare("INSERT INTO accounts(id,digest) VALUES(?,?)").run(
          id,
          hash(token),
        );
        return send({ id, token, rev: 0 });
      }
      const token =
        req.headers.authorization?.match(/^Bearer ([\w-]{43})$/)?.[1];
      const user =
        token &&
        db
          .prepare("SELECT id,rev FROM accounts WHERE digest=?")
          .get(hash(token));
      if (!user) fail(401);
      const { id } = user;
      const raw = () =>
        db.prepare("SELECT data FROM accounts WHERE id=?").get(id)?.data;
      const chunks = (after, limit) =>
        db
          .prepare(
            "SELECT data FROM visits WHERE owner=? AND pos>=? ORDER BY pos LIMIT ?",
          )
          .all(id, after, limit)
          .map((v) => JSON.parse(v.data));
      if (method === "DELETE" && pathname === "/v1/account") {
        db.prepare("DELETE FROM accounts WHERE id=?").run(id);
        return send({ deleted: true });
      }
      if (method === "GET" && pathname === "/v1/account") return send(user);
      if (method === "GET" && pathname === "/v1/visits") {
        const offset = Number(url.searchParams.get("offset") || 0);
        if (!Number.isSafeInteger(offset) || offset < 0) fail(400);
        return send({ rev: user.rev, items: chunks(offset, 50) });
      }
      if (pathname === "/v1/state" && method === "GET") {
        const state = JSON.parse(raw() || "null");
        if (state) delete state.model.visits;
        return send({ ...user, state });
      }
      if (pathname === "/v1/state" && method === "PUT") {
        const { rev, state, operation } = await json(req);
        if (
          !uuid.test(operation) ||
          !Array.isArray(state?.model?.visits) ||
          !Array.isArray(state.model.shared) ||
          !state.person
        )
          fail(400);
        const current = db
          .prepare("SELECT rev,operation FROM accounts WHERE id=?")
          .get(id);
        if (!current) fail(401);
        if (current.operation === operation) return send({ rev: current.rev });
        if (current.rev !== rev) fail(409);
        const encoded = JSON.stringify(state);
        const refs = new Set(encoded.match(/photo:[a-f0-9-]{36}/g) || []);
        for (const ref of refs)
          if (
            !db
              .prepare("SELECT 1 FROM photos WHERE owner=? AND id=?")
              .get(id, ref)
          )
            fail(422);
        db.exec("BEGIN IMMEDIATE");
        try {
          db.prepare(
            "UPDATE accounts SET rev=rev+1,data=?,operation=? WHERE id=?",
          ).run(encoded, operation, id);
          db.prepare("DELETE FROM visits WHERE owner=?").run(id);
          const insert = db.prepare("INSERT INTO visits VALUES(?,?,?)");
          state.model.visits.forEach((v, i) =>
            insert.run(id, i, JSON.stringify(v)),
          );
          for (const item of db
            .prepare("SELECT id FROM photos WHERE owner=?")
            .all(id)) {
            if (!refs.has(item.id))
              db.prepare("DELETE FROM photos WHERE owner=? AND id=?").run(
                id,
                item.id,
              );
          }
          db.exec("COMMIT");
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
        return send({ rev: rev + 1 });
      }
      const media = pathname.match(/^\/v1\/photos\/(photo:[a-f0-9-]{36})$/);
      if (media) {
        const key = media[1];
        if (method === "PUT") {
          const bytes = await body(req, 2 * 1024 * 1024);
          if (bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255)
            fail(400);
          db.prepare("INSERT OR IGNORE INTO photos VALUES(?,?,?)").run(
            id,
            key,
            bytes,
          );
          return send({ stored: true });
        }
        const photo = db
          .prepare("SELECT bytes FROM photos WHERE owner=? AND id=?")
          .get(id, key);
        if (!photo) fail(404);
        res.setHeader("Content-Type", "image/jpeg");
        return res.end(photo.bytes);
      }
      const peer = pathname.match(
        /^\/v1\/people\/([a-f0-9-]{36})\/(connect|block|remove|report|trips)$/,
      );
      if (peer) {
        const [, target, action] = peer;
        if (
          id === target ||
          !db.prepare("SELECT 1 FROM accounts WHERE id=?").get(target)
        )
          fail(404);
        const edge = (a, b) =>
          db
            .prepare("SELECT state FROM edges WHERE owner=? AND target=?")
            .get(a, b)?.state;
        if (method === "POST" && action === "report") {
          const { reason } = await json(req);
          if (
            !["Spam", "Harassment", "Impersonation", "Other"].includes(reason)
          )
            fail(400);
          db.prepare("INSERT OR REPLACE INTO reports VALUES(?,?,?)").run(
            id,
            target,
            reason,
          );
          return send({ recorded: true });
        }
        if (method === "POST" && action === "remove") {
          db.prepare("DELETE FROM edges WHERE owner=? AND target=?").run(
            id,
            target,
          );
          return send({ removed: true });
        }
        if (method === "POST" && ["connect", "block"].includes(action)) {
          if (
            action === "connect" &&
            [edge(id, target), edge(target, id)].includes("block")
          )
            fail(403);
          db.prepare("INSERT OR REPLACE INTO edges VALUES(?,?,?)").run(
            id,
            target,
            action,
          );
          if (action === "block")
            db.prepare(
              "DELETE FROM edges WHERE owner=? AND target=? AND state='connect'",
            ).run(target, id);
          return send({
            connected:
              edge(id, target) === "connect" && edge(target, id) === "connect",
          });
        }
        if (action === "trips" && method === "GET") {
          if (edge(id, target) !== "connect" || edge(target, id) !== "connect")
            fail(404);
          const doc = JSON.parse(
            db.prepare("SELECT data FROM accounts WHERE id=?").get(target)
              .data || "null",
          );
          const trips = (doc?.model.shared || []).flatMap((trip) =>
            visibleTrip(trip, doc.person.edits),
          );
          return send({ trips: trips.slice(0, 50) });
        }
      }
      fail(404);
    } catch (error) {
      res.statusCode = error.status || 500;
      send({ error: res.statusCode });
    }
  });
  server.on("close", () => db.close());
  return server;
}
module.exports = { openService };
if (require.main === module) {
  process.umask(0o077);
  const server = openService(
    process.env.ODYSSEY_DB ||
      path.join(require("node:os").homedir(), ".odyssey-beta.sqlite"),
  );
  server.listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
    console.log("Odyssey available on localhost port", server.address().port),
  );
}
