// Keep explicit revisit choices independent of the recommendation scale.
function revisitOrder() {
  const rated = allKeys.filter((k) => Number.isInteger(app.ratings[k]));
  const order = (app.order || []).filter((k) => rated.includes(k));
  for (const k of rated.sort((a, b) => app.ratings[b] - app.ratings[a])) {
    if (order.includes(k)) continue;
    const i = order.findIndex((x) => app.ratings[x] < app.ratings[k]);
    order.splice(i < 0 ? order.length : i, 0, k);
  }
  return order;
}
function prefer(first, other) {
  const order = revisitOrder();
  const a = order.indexOf(first),
    b = order.indexOf(other);
  if (a < 0 || b < 0) return;
  if (a > b) order.splice(b, 0, ...order.splice(a, 1));
  app.order = order;
}
function picksPage(friend, embedded = false) {
  const mine = revisitOrder();
  const connected = !app.blocked && !app.removed;
  friend = friend && connected;
  const notes = {
    cups: "The window seat and a warm cardamom bun.",
    gallery: "Pull your own print on the hand press.",
    books: "Start under the stairs for field guides.",
  };
  const list = friend ? Object.keys(notes) : mine;
  const pending = [...new Set(app.visits.map((v) => v.place))].find(
    (k) => !mine.includes(k),
  );
  const origin = embedded ? "/Activity" : "";
  const tabs =
    embedded && connected
      ? jump(
          picture(friend ? "alex" : "mira") +
            (friend ? "Back to my ranks" : "Compare with Mira") +
            "<b>›</b>",
          friend ? "Picks" : "Picks/Mira",
          "compareToggle",
        )
      : connected
        ? segment(
            [
              ["Only me", "Picks"],
              ["Mira’s picks", "Picks/Mira"],
            ],
            +friend,
          )
        : "";
  const shared = mine.filter((k) => list.includes(k));
  const favorite = list.find((k) => shared.includes(k));
  const insight =
    shared.length < 2
      ? "North Harbor with Mira"
      : favorite === shared[0]
        ? "You both put " + titleOf(favorite) + " first among shared picks"
        : "Mira prefers " +
          titleOf(favorite) +
          ". You’d revisit " +
          titleOf(shared[0]) +
          " first.";
  const rows = list
    .map((k, i) => {
      const rank = mine.indexOf(k) + 1;
      const sub = friend ? notes[k] : goals[app.ratings[k]];
      const caption = friend && rank ? "Your #" + rank + " · " + sub : sub;
      return (
        '<section class="pick">' +
        jump(
          "<em>" +
            String(i + 1).padStart(2, "0") +
            "</em>" +
            picture(k) +
            "<span>" +
            titleOf(k) +
            "<small>" +
            caption +
            "</small></span>",
          placeLink(k),
          "pickPlace",
        ) +
        (friend
          ? action(
              app.saved.includes(k) ? "Saved ✓" : "Save",
              "save:" + k,
              "pickLink",
            )
          : jump(
              app.ranks?.[k]?.isCalibrated === false
                ? "Finish ranking"
                : i < 2
                  ? "Edit"
                  : "Compare",
              app.ranks?.[k]?.isCalibrated === false
                ? "Rank/" + k
                : i < 2
                  ? "Rating/" + k + origin
                  : "Duel/" + k + origin,
              "pickLink",
            )) +
        "</section>"
      );
    })
    .join("");
  return (
    (embedded
      ? ""
      : header(
          friend ? "Mira’s ranking" : "Your ranking",
          friend ? "Profile" : "Passport",
          "Passport",
        )) +
    tabs +
    (friend
      ? "<h2>" + clean(insight) + "</h2>"
      : "<h2>Where you’d return first</h2>") +
    rows +
    (!friend && mine.length > 1
      ? primary("Choose your top spot", "Duel/" + mine[1] + origin)
      : "") +
    (!friend && pending
      ? row(
          "Rank " + titleOf(pending),
          "Visited · No recommendation yet",
          "Rating/" + pending + origin,
          pending,
        )
      : "") +
    (!friend && !pending && !mine.length
      ? row(
          "Find your first place",
          "Rate a visit to start ranking",
          "Discover",
        )
      : "") +
    (friend ? row("See saved places", "Plan your next Odyssey", "Saved") : "")
  );
}
function duelPage(k, back = "Picks") {
  const list = revisitOrder(),
    i = list.indexOf(k);
  if (i < 1) return picksPage(false);
  const pair = [list[i - 1], k];
  return (
    header("Head to head", back, "Cancel") +
    "<h2>Which would you revisit first?</h2><p>Pick the place for spot #" +
    i +
    ". Your recommendations stay the same.</p>" +
    pair
      .map((x, j) =>
        action(
          picture(x) +
            "<span>" +
            titleOf(x) +
            "<small>" +
            goals[app.ratings[x]] +
            "</small></span>",
          "prefer:" + x + ":" + pair[1 - j],
          "duel",
        ),
      )
      .join("")
  );
}
