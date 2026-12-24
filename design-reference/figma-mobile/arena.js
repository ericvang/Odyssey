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
  const label = pending
    ? "Provisional rank"
    : arena?.key === key && !arena.pool.length
      ? "First in this tier"
      : "Rank saved";
  return (
    header(label, back, "Done") +
    '<section class="reveal" role="status"><small>' +
    goals[app.ratings[key]] +
    "</small><strong>#" +
    (i + 1) +
    "</strong><h2>" +
    titleOf(key) +
    "</h2><p>Out of " +
    order.length +
    " in your personal ranking</p></section>" +
    order
      .map((x, j) =>
        Math.abs(i - j) <= 1
          ? row(
              "#" + (j + 1) + "   " + titleOf(x),
              goals[app.ratings[x]],
              placeLink(x),
              x,
              x === key ? "currentRank" : "",
            )
          : "",
      )
      .join("") +
    primary("Done", back) +
    (pending ? action("Finish ranking", "retry:" + key, "secondary") : "") +
    jump("View full list", "Picks", "secondary")
  );
}
function comparisonArena(key) {
  if (arena?.key !== key || arena.low > arena.high)
    return rankRevealSummary(key);
  const { pool, history } = arena;
  const other = pool[Ranking.middle(arena)];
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
    "</header><small>Comparison " +
    (history.length + 1) +
    " of up to " +
    Math.ceil(Math.log2(pool.length + 1)) +
    " · " +
    goals[app.ratings[key]] +
    "</small><h1>Which would you go back to first?</h1>" +
    card(key, "new") +
    '<b class="versus">VS</b>' +
    card(other, "old") +
    action("Too tough to call", "vote:tie", "secondary") +
    (history.length ? action("Undo", "vote:undo", "secondary") : "") +
    "</section>"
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
      if (arena.low > arena.high) {
        commitArena(choice === "skip");
        localStorage.setItem(modelKey, JSON.stringify(app));
      }
      renderMobile(route);
    },
    matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 190,
  );
}
