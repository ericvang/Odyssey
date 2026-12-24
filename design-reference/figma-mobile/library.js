function libraryHead(title, label, to) {
  return (
    '<section class="libraryHead"><h2>' +
    clean(title) +
    "</h2>" +
    jump(label, to) +
    "</section>"
  );
}
function libraryTrip(trip) {
  const edit = personal.edits[trip.id];
  const cover = edit?.cover || trip.photos[0];
  const privateTrip =
    edit?.private ?? (trip.when ? !trip.friends : [1, 4].includes(trip.id));
  const date = trip.when
    ? new Date(trip.when).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : dates[trip.id];
  const stops = trip.photos.map((k) => clean(titleOf(k)));
  const summary =
    stops.length === 1 ? stops[0] : stops[0] + " → " + stops.at(-1);
  return jump(
    picture(trip.notes?.[cover]?.photo || cover) +
      "<span><small>" +
      date +
      " · " +
      (privateTrip ? "Only me" : "Friends") +
      " · " +
      stops.length +
      (stops.length === 1 ? " stop" : " stops") +
      "</small><strong>" +
      clean(trip.title) +
      "</strong><small>" +
      summary +
      "</small></span>",
    "Passport/Outing/" + trip.id,
    "libraryTrip",
  );
}
function myOdysseysPanel() {
  const trips = [...app.shared, ...journeys];
  const draft = app.draft.length > 0;
  return (
    libraryHead(
      trips.length + (trips.length === 1 ? " Odyssey" : " Odysseys"),
      draft ? "Resume draft" : "+ New Odyssey",
      "Compose",
    ) +
    (app.walk
      ? row(
          app.walk.paused ? "Walk paused" : "Walk in progress",
          "Return to your route",
          app.walk.paused ? "Paused" : "Active",
        )
      : "") +
    (draft
      ? row(odysseyTitle(), "Unpublished draft", "Compose", app.draft[0])
      : "") +
    pagedRows("library", trips, libraryTrip)
  );
}
function savedPanel() {
  const route = app.routeSaved && !app.blocked && !app.removed;
  const saved = app.saved.filter((k) => locations[k]);
  const otherRoutes =
    app.blocked || app.removed
      ? []
      : journeys.filter((j) => app.savedRoutes?.includes(j.id));
  if (!route && !saved.length && !otherRoutes.length)
    return (
      '<section class="emptyLibrary"><svg width="32" height="36" viewBox="0 0 32 36" aria-hidden="true"><path d="M6 31V7q0-3 3-3h14q3 0 3 3v24l-10-7Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><h2>Where to next?</h2><p>Save a friend’s Odyssey or tap Want to Go on the map to keep places here.</p>' +
      primary("Explore World", "World") +
      "</section>"
    );
  const places = saved
    .map((k) => {
      const where = locations[k].type ? locations[k].area : streets[k];
      const mark =
        '<svg width="19" height="22" viewBox="0 0 20 22" aria-hidden="true"><path fill="currentColor" d="M3 21V3Q3 1 5 1H15Q17 1 17 3V21L10 16Z"/></svg>';
      return (
        '<section class="libraryPlace">' +
        placeRow(
          k,
          placeLink(k),
          types(k) === "Cities" ? "City · " + where : types(k) + " · " + where,
        ) +
        '<button aria-label="Remove ' +
        clean(titleOf(k)) +
        ' from saved" data-do="save:' +
        k +
        '">' +
        mark +
        "</button></section>"
      );
    })
    .join("");
  return (
    (route
      ? libraryHead("Saved Odyssey", "View route", "Route") +
        pathPreview(pathKeys, "Route", "Coffee to the coast")
      : "") +
    otherRoutes
      .map((j) => pathPreview(j.photos, "Route/" + j.id, j.title))
      .join("") +
    libraryHead(
      saved.length === 1 ? "1 place" : saved.length + " places",
      "Explore World",
      "World",
    ) +
    (places || "<small>Tap Want to Go on the map to save a place.</small>")
  );
}
