let arena;
function refreshRanks() {
  const order = revisitOrder();
  const records = {};
  for (const x of order) {
    const category = types(x);
    records[x] = {
      comparisonCount: 0,
      isCalibrated: true,
      ...app.ranks?.[x],
      tier: app.ratings[x],
      category,
      parentCategory:
        {
          Coffee: "Food",
          Food: "Food",
          Records: "Culture",
          Workshops: "Culture",
          Thrifting: "Shopping",
        }[category] || category,
    };
  }
  app.ranks = Ranking.recalculate(order, records);
}
function startArena(key, back) {
  // Retry from the reveal should still dismiss to the original entry point.
  if (arena?.key === key && location.hash === "#Rank/" + key) back = arena.back;
  app.order = app.order?.filter((x) => x !== key);
  app.order = revisitOrder();
  refreshRanks();
  arena = {
    ...Ranking.start(
      app.order,
      app.ranks,
      key,
      new Set(app.visits.map((v) => v.place)),
    ),
    back,
  };
  commitArena(arena.pool.length > 0);
  return "Rank/" + key;
}
function commitArena(skip) {
  const { key, history } = arena;
  app.order = Ranking.insert(app.order, arena, skip);
  refreshRanks();
  Object.assign(app.ranks[key], {
    comparisonCount: history.length,
    isCalibrated: !skip,
  });
}
function rankRevealSummary(key) {
  const order = revisitOrder(),
    i = order.indexOf(key);
  if (i < 0) return rating(key, false);
  const rank = app.ranks?.[key];
  const pending = rank?.isCalibrated === false;
  const back = arena?.key === key ? arena.back : "Picks";
  const sameTier = order.filter((x) => app.ratings[x] === app.ratings[key]);
  const start = Math.max(i - 1, 0);
  const label = pending ? "Provisional rank" : "Rank saved";
  const undo = !pending && arena?.key === key && arena.history.length;
  const detail = pending
    ? "Finish your comparisons anytime in Ranks."
    : sameTier.length === 1
      ? "Your first place in this tier · #1"
      : "#" +
        (sameTier.indexOf(key) + 1) +
        " of " +
        sameTier.length +
        " in this tier.";
  const neighbors = order
    .slice(start, i + 2)
    .map((x, offset) =>
      row(
        "#" + (start + offset + 1) + "   " + titleOf(x),
        goals[app.ratings[x]],
        placeLink(x),
        x,
        x === key ? "currentRank" : "",
      ),
    )
    .join("");
  return (
    '<section class="rankResult"><header><h1>' +
    label +
    "</h1>" +
    (undo
      ? action("Undo last choice", "vote:undo")
      : "<small>Only you</small>") +
    '</header><section class="reveal" role="status"><small>' +
    goals[app.ratings[key]] +
    "</small><strong>#" +
    (i + 1) +
    "</strong><h2>" +
    titleOf(key) +
    "</h2><p>" +
    detail +
    '</p></section><section class="neighbors"><small>Personal ranking · ' +
    order.length +
    (order.length === 1 ? " place" : " places") +
    "</small>" +
    neighbors +
    "</section>" +
    primary("Done", back) +
    "<footer>" +
    (pending ? action("Finish ranking", "retry:" + key, "secondary") : "") +
    jump("View full list", "Picks", "secondary") +
    "</footer></section>"
  );
}
function comparisonArena(key) {
  if (arena?.key !== key || arena.low > arena.high)
    return rankRevealSummary(key);
  const { pool, history } = arena;
  const other = pool[Ranking.middle(arena)];
  const total = Math.ceil(Math.log2(pool.length + 1));
  const card = (x, choice) =>
    action(
      picture(x) +
        "<span>" +
        titleOf(x) +
        "<small>" +
        types(x) +
        " · " +
        streets[x] +
        "</small></span>",
      "vote:" + choice,
      "contender",
    );
  return (
    '<section class="race"><header><b>Only you</b>' +
    action("Skip ranking for now", "vote:skip") +
    "</header><progress aria-label='Comparison progress' value='" +
    (history.length + 1) +
    "' max='" +
    total +
    "'></progress><small>Comparison " +
    (history.length + 1) +
    (total === 1 ? " of 1" : " of up to " + total) +
    " · " +
    goals[app.ratings[key]] +
    "</small><h1>Which would you go back to first?</h1>" +
    card(key, "new") +
    '<b class="versus">VS</b>' +
    card(other, "old") +
    "<footer>" +
    action("Too tough to call", "vote:tie", "secondary") +
    (history.length ? action("Undo", "vote:undo", "secondary") : "") +
    "</footer></section>"
  );
}
function vote(section, control, choice, route) {
  if (!arena || section.inert || !section.isConnected) return;
  const current = arena;
  section.inert = true;
  control.classList.add("chosen");
  navigator.vibrate?.(12);
  setTimeout(
    () => {
      if (
        !section.isConnected ||
        arena !== current ||
        decodeURIComponent(location.hash.slice(1)) !== route
      )
        return;
      if (choice === "skip") arena = { ...arena, high: -1 };
      else arena = Ranking.step(arena, choice);
      const reopened = choice === "undo" && current.low > current.high;
      if (arena.low > arena.high || reopened) {
        commitArena(reopened || choice === "skip");
        persistMobile();
      }
      history.replaceState({ ...history.state, comparison: arena }, "");
      renderMobile(route);
    },
    matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 190,
  );
}
