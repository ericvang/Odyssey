const Ranking = (() => {
  function start(order, records, key, visited) {
    const target = records[key];
    const tier = order.filter(
      (x) => x !== key && visited.has(x) && records[x].tier === target.tier,
    );
    const exact = tier.filter((x) => records[x].category === target.category);
    const broad = tier.filter(
      (x) => records[x].parentCategory === target.parentCategory,
    );
    // Prefer the closest available match. Widen only when necessary.
    const pool = exact.length >= 2 ? exact : broad.length >= 2 ? broad : tier;
    return { key, pool, low: 0, high: pool.length - 1, history: [] };
  }
  const middle = (s) => Math.floor((s.low + s.high) / 2);
  function step(s, choice) {
    if (choice === "undo" && s.history.length) {
      return { ...s, ...s.history.at(-1), history: s.history.slice(0, -1) };
    }
    if (s.low > s.high || !["new", "old", "tie"].includes(choice)) return s;
    const mid = middle(s);
    const history = [...s.history, { low: s.low, high: s.high }];
    if (choice === "tie") return { ...s, history, low: mid + 1, high: mid };
    return {
      ...s,
      history,
      ...(choice === "new" ? { high: mid - 1 } : { low: mid + 1 }),
    };
  }
  function insert(order, s, skip = false) {
    const rest = order.filter((k) => k !== s.key);
    if (!s.pool.length) return order.slice();
    const pos = skip ? Math.floor(s.pool.length / 2) : s.low;
    const index =
      pos === s.pool.length
        ? rest.indexOf(s.pool.at(-1)) + 1
        : rest.indexOf(s.pool[pos]);
    return rest.toSpliced(index, 0, s.key);
  }
  function recalculate(order, records) {
    return Object.fromEntries(
      order.map((x, i) => [x, { ...records[x], rankIndex: i + 1 }]),
    );
  }
  return { start, middle, step, insert, recalculate };
})();
if (typeof module !== "undefined") module.exports = Ranking;
