const assert = require("node:assert/strict"),
  R = require("./ranking.js");
const order = ["a", "b", "c", "d", "e", "x"];
const rows = Object.fromEntries(
  order.map((k) => [
    k,
    { category: "coffee", parentCategory: "food", tier: 2 },
  ]),
);
rows.e.tier = 1;
rows.d.parentCategory = "culture";
rows.d.category = "books";
rows.c.category = "tea";
const start = (visited) => R.start(order, rows, "x", new Set(visited));
assert.deepEqual(start(order).pool, ["a", "b"]);
assert.deepEqual(start("acd").pool, ["a", "c"]);
assert.deepEqual(start("ad").pool, ["a", "d"]);
assert.deepEqual(start("e").pool, []);
assert.equal(R.step(start("a"), "old").low, 1);
assert.deepEqual(R.step(R.step(start(order), "old"), "undo"), start(order));
assert.equal(R.insert(order, start(order), true)[1], "x");
assert.equal(R.insert(order, R.step(start(order), "tie"))[1], "x");
for (let size = 0; size < 100; size++) {
  const pool = Array.from({ length: size }, (_, i) => i);
  for (let pos = 0; pos <= size; pos++) {
    let s = { low: 0, high: size - 1, pool, history: [], key: "x" };
    while (s.low <= s.high) s = R.step(s, R.middle(s) < pos ? "old" : "new");
    assert.equal(R.insert([...pool, "x"], s)[pos], "x");
    assert(s.history.length <= Math.ceil(Math.log2(size + 1)));
    assert.equal(R.step(s, "new"), s);
  }
}
