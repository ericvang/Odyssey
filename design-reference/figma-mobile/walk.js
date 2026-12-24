// Only aggregate counters live on this device. No coordinates or names.
function markWalk(event) {
  const totals = (app.walkStats ??= {});
  totals[event] = (totals[event] || 0) + 1;
}
function nextStop() {
  return app.plan?.find(
    (k) => !app.walk?.logged?.includes(k) && !app.walk?.skipped?.includes(k),
  );
}
function beginWalk(stops, source, origin = null) {
  if (app.walk || !stops?.length) return;
  app.walkOrigin = origin;
  app.plan = [...stops];
  app.walk = {
    start: Date.now(),
    elapsed: 0,
    paused: false,
    logged: [],
    skipped: [],
    source,
  };
  markWalk("started");
  if (source === "friend") {
    if (app.walkStats.finished) markWalk("friendAfterCompletion");
    markWalk("friendStarts");
  }
}
function walkLine(stops, logged = [], skipped = []) {
  return (
    '<ol class="stopLine" aria-label="Stop order">' +
    stops
      .map((key, i) => {
        const status = logged.includes(key)
          ? "Logged"
          : skipped.includes(key)
            ? "Skipped"
            : "Stop " + (i + 1);
        return (
          '<li class="' +
          (logged.includes(key)
            ? "done"
            : skipped.includes(key)
              ? "skipped"
              : "") +
          '">' +
          jump(
            "<small>" + status + "</small>" + clean(titleOf(key)),
            placeLink(key),
          ) +
          "</li>"
        );
      })
      .join("") +
    "</ol>"
  );
}
function km(meters) {
  return meters < 1000
    ? Math.round(meters) + " m"
    : (meters / 1000).toFixed(1) + " km";
}
function tripDistance(stops) {
  return stops
    .slice(1)
    .reduce(
      (m, k, i) =>
        m + L.latLng(locations[stops[i]].ll).distanceTo(locations[k].ll),
      0,
    );
}
function routePage(id = "0") {
  const trip = journeys.find((j) => String(j.id) === id) || journeys[0];
  const stops = trip.photos;
  const saved =
    trip.id === 0 ? app.routeSaved : app.savedRoutes?.includes(trip.id);
  const approach = L.latLng(harborStart).distanceTo(locations[stops[0]].ll);
  return (
    header(trip.title, "Activity") +
    row(
      "Mira Chen",
      "North Harbor · Sample walk",
      "Profile",
      "mira",
      "person",
    ) +
    atlas(stops) +
    walkLine(stops) +
    metrics([
      [km(approach), "To stop 1"],
      [km(tripDistance(stops)), "Walk"],
      [stops.length, "Stops"],
    ]) +
    '<small class="distanceNote">From Harbor Square · Straight-line estimates. Dashes show stop order, not street directions.</small>' +
    (app.walk
      ? primary("Resume current walk", app.walk.paused ? "Paused" : "Active")
      : primary("Start this walk", "!follow:" + trip.id)) +
    '<section class="routeTools">' +
    action(
      saved ? "Saved ✓" : "Save Odyssey",
      trip.id ? "saveRoute:" + trip.id : "saveWalk",
    ) +
    (!app.walk ? action("Edit stops", "editRoute:" + trip.id) : "") +
    "</section>" +
    stops.map((k) => placeRow(k, placeLink(k), venues[k][1])).join("")
  );
}
function walkSummary() {
  const stats = app.walkStats || {};
  return (
    header("Walk activity", "Settings") +
    "<h2>On this device</h2>" +
    metrics([
      [stats.started || 0, "Started"],
      [stats.finished || 0, "Finished"],
      [stats.friendAfterCompletion || 0, "Friend retries"],
    ]) +
    "<p>Friend retries count walks from friends started after finishing a walk. These counts stay local.</p>" +
    (stats.firstFinished
      ? "<p>First walk finished.</p>"
      : stats.started
        ? "<p>First walk in progress. Last step: " +
          clean(stats.stage || "Started") +
          ".</p>"
        : "<p>No walks started yet.</p>")
  );
}
