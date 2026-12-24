const modelKey = "odyssey.mobile.v2";
const app = readRecord(modelKey, {
  visits: ["cups", "books", "coast", "books"].map((place, i) => ({
    place,
    time: Date.now() - 86400000 * [1, 2, 3, 32][i],
  })),
  saved: [],
  ratings: { books: 3, cups: 2 },
  draft: [],
  notes: {},
  shared: [],
  minutes: 45,
  theme: "All",
  audience: "Only me",
});
const keys = Object.keys(venues);
const images = [
  "cups",
  "coast",
  "books",
  "gallery",
  "mira",
  "alex",
  "coffee",
  "lake",
];
const goals = ["Once was enough", "If nearby", "Worth a detour", "Plan a trip"];
const reasons = [
  "I’d try somewhere else.",
  "I’d stop if I passed it.",
  "I’d change my route for it.",
  "I’d make this the destination.",
];
const categories = {
  Thrifting: ["thrift", "swap"],
  Records: ["vinyl"],
  Workshops: ["press"],
  Coffee: ["cups", "espresso", "coffee"],
  Culture: ["books", "gallery"],
  Outdoors: ["coast", "ridge", "marsh", "lake"],
};
const localPicks = ["thrift", "vinyl", "press", "swap"];
const interests = [
  "All",
  "Local",
  "Coffee",
  "Culture",
  "Outdoors",
  "Thrifting",
  "Records",
  "Workshops",
];
const streets = {
  cups: "Ferry Lane",
  books: "Quay Street",
  coast: "North Ridge",
  gallery: "Museum Row",
  lake: "Lake Pier",
  marsh: "West Marsh",
  espresso: "Market Square",
  ridge: "Cedar Trail",
  coffee: "Ferry Lane",
  thrift: "Kite Alley",
  swap: "Market Square",
  vinyl: "Kite Alley",
  press: "Museum Row",
};
const allKeys = extendCatalog();
function suggestions() {
  if (app.theme === "Local") return localPicks;
  return categories[app.theme] || ["cups", "books", "coast", "gallery"];
}
const types = (k) =>
  locations[k]?.type ||
  Object.keys(categories).find((c) => categories[c].includes(k));
const titleOf = (k) => venues[k][0];
const placeLink = (k) => "Place/" + k;
const segment = (items, selected = 0) =>
  '<section class="segment">' +
  items
    .map(([s, to], i) =>
      to.startsWith("!")
        ? action(s, to.slice(1), i === selected ? "selected" : "")
        : jump(s, to, i === selected ? "selected" : ""),
    )
    .join("") +
  "</section>";
const row = (s, sub, to, key, cls = "") => {
  const text =
    (key ? picture(key) : "") +
    "<span>" +
    clean(s) +
    "<small>" +
    clean(sub) +
    "</small></span><b>›</b>";
  return to.startsWith("!")
    ? action(text, to.slice(1), "row " + cls)
    : jump(text, to, "row " + cls);
};
const placeRow = (k, to = placeLink(k), sub = types(k)) =>
  row(titleOf(k), sub, to, k);
const metrics = (a) =>
  '<section class="metrics">' +
  a
    .map(
      ([v, l]) =>
        "<span><small>" +
        clean(l) +
        "</small><strong>" +
        clean(v) +
        "</strong></span>",
    )
    .join("") +
  "</section>";
const hero = (k, to) =>
  to ? jump(picture(k), to, "hero") : picture(k, "hero");
const primary = (s, to) =>
  to.startsWith("!")
    ? action(s, to.slice(1), "primary")
    : jump(s, to, "primary");
const header = (s, to, label = "Back") =>
  "<header><h1>" +
  clean(s) +
  "</h1>" +
  (to ? jump(label, to) : "") +
  "</header>";
const pathKeys = ["cups", "books", "coast"];
function pathPreview(
  items = pathKeys,
  target = "Route",
  title = "Explore the walk",
) {
  const map = itineraryMap(items, { mini: true });
  const ends = [items[0], items.at(-1)]
    .filter((k, i) => !i || items.length > 1)
    .map(titleOf)
    .join(" → ");
  return jump(
    '<span class="pathThumb">' +
      map +
      "</span><span><strong>" +
      clean(title) +
      "</strong><small>" +
      clean(ends) +
      "</small></span><b>›</b>",
    target,
    "pathPreview",
  );
}
function collage(items) {
  return (
    '<section class="' +
    (items.length === 3 ? "collage" : "duo") +
    '">' +
    items.map((k) => jump(picture(k), placeLink(k))).join("") +
    "</section>"
  );
}
function shareFeed() {
  return pagedRows(
    "feed",
    app.shared.filter((j) => !(personal.edits[j.id]?.private ?? !j.friends)),
    (j) => pathPreview(j.photos, "Passport/Outing/" + j.id, j.title),
    8,
  );
}
function followingFeed() {
  return (
    shareFeed() +
    (app.blocked || app.removed
      ? row(
          "Find your people",
          "Add a friend to see their Odysseys",
          "People search",
        )
      : row(
          "Mira Chen",
          "Saturday · North Harbor",
          "Profile",
          "mira",
          "person",
        ) +
        "<h2>Coffee to the coast</h2>" +
        metrics([
          [km(tripDistance(pathKeys)), "Direct distance"],
          ["46 min", "Time out"],
          [3, "Stops"],
        ]) +
        collage(pathKeys) +
        '<section class="walkActions">' +
        action(
          app.liked ? "Appreciated ✓" : "Appreciate",
          "like",
          app.liked ? "chosen" : "",
        ) +
        action(
          app.routeSaved ? "Saved ✓" : "Save Odyssey",
          "saveWalk",
          app.routeSaved ? "chosen" : "",
        ) +
        jump("Message ↗", "Profile/Chat/0/cups") +
        "</section>" +
        "<p>That little field guide came in handy on the ridge. We even spotted a heron.</p>" +
        pathPreview()) +
    "<small class=endNote>You’re caught up</small>"
  );
}
function discover() {
  const matches = suggestions();
  return (
    header("Discover", "World", "Map") +
    jump("Search places or interests", "Search", "secondary") +
    '<section class="interests">' +
    interests
      .map((c) => action(c, "theme:" + c, app.theme === c ? "chosen" : ""))
      .join("") +
    "</section>" +
    (app.walk
      ? logPlan(app.plan, app.walk.logged || [])
      : photoLead(
          "lake",
          "Mystery walk",
          "Choose a mood and walking time",
          "Mystery",
        ) +
        row(
          app.selectedStops?.length ? "Resume planning" : "Plan a walk",
          app.selectedStops?.length
            ? app.selectedStops.map(titleOf).join(" → ")
            : "Choose your own stops",
          "Adventure",
        )) +
    (app.theme === "Local"
      ? "<h2>Local picks</h2><small>Independent shops and meetups in North Harbor</small>" +
        localPicks
          .map((k) => row(titleOf(k), venues[k][1], placeLink(k), k))
          .join("")
      : "") +
    (app.theme === "Local"
      ? ""
      : "<h2>" +
        (app.theme === "All" ? "Around Harbor Square" : app.theme) +
        "</h2><small>Estimated walk from Harbor Square · North Harbor</small>") +
    (app.theme === "Local" ? [] : matches)
      .map((k) =>
        placeRow(
          k,
          placeLink(k),
          types(k) + " · " + "~" + walkMinutes(k) + " min on foot",
        ),
      )
      .join("")
  );
}
function locationPage(k) {
  if (locations[k].type)
    return (
      header(types(k), "World/" + k, "Map") +
      quickPhoto(k) +
      "<h2>" +
      titleOf(k) +
      "</h2><p>" +
      streets[k] +
      "</p>" +
      placeRow(k, "Rating/" + k, goals[app.ratings[k]] || "Rate this place") +
      action(
        app.saved.includes(k) ? "Saved ✓" : "Want to Go",
        "save:" + k,
        "secondary",
      ) +
      (!app.walk ? jump("Plan a walk here", "Plan/" + k, "secondary") : "") +
      primary("Log a private visit", "!log:" + k)
    );

  const saved = app.saved.includes(k);
  const count = app.visits.filter((v) => v.place === k).length;
  return (
    header(types(k), "Discover", "Explore") +
    quickPhoto(k) +
    "<h2>" +
    titleOf(k) +
    "</h2><small>North Harbor · " +
    (count ? count + " visits" : "New to you") +
    "</small>" +
    (localPicks.includes(k)
      ? "<p>" +
        venues[k][1] +
        "</p><small>" +
        streets[k] +
        " · Local pick</small>"
      : app.blocked || app.removed
        ? ""
        : row("Mira Chen", "Shared a stop", "Profile", "mira", "person") +
          "<p>" +
          venues[k][1] +
          "</p>" +
          jump(
            "Ask Mira about this place",
            "Profile/Chat/" +
              journeys.find((j) => j.photos.includes(k)).id +
              "/" +
              k,
            "muted",
          )) +
    segment(
      [
        [saved ? "Saved ✓" : "Save place", "!save:" + k],
        ["Map", "World/" + k],
        app.draft.includes(k) || app.draft.length >= 3
          ? ["View draft", "Compose"]
          : ["Add to Odyssey", "!add:" + k],
      ],
      saved ? 0 : -1,
    ) +
    row(
      "Your take",
      goals[app.ratings[k]] || "Add a private recommendation",
      "Rating/" + k,
    ) +
    (!app.walk ? jump("Plan a walk here", "Plan/" + k, "secondary") : "") +
    primary(count ? "Log another visit" : "Log a private visit", "!log:" + k)
  );
}
function visitRows(list, log) {
  return (
    list
      .map((k) =>
        placeRow(
          k,
          log ? "!log:" + k : placeLink(k),
          types(k) +
            " · " +
            (log
              ? "Log privately"
              : goals[app.ratings[k]] || locations[k].area),
        ),
      )
      .join("") || "<p>No places found. Try another name.</p>"
  );
}
function searchPage() {
  return (
    header("Find a place", "Discover", "Cancel") +
    '<input id="lookup" type="search" aria-label="Find places" placeholder="Search place, city or interest"><section id="matches">' +
    visitRows(keys, false) +
    "</section>"
  );
}
function ratingReturn(k, route) {
  const origin = route.split("/")[2];
  if (origin === "Receipt") return "Receipt/" + k;
  return ["World", "Visited", "Picks", "Activity"].includes(origin)
    ? origin
    : placeLink(k);
}
function rating(k, shared, back = placeLink(k)) {
  const value = shared ? app.notes[k]?.rating : app.ratings[k];
  return (
    header("Your take", shared ? "Memory/" + k : back, "Done") +
    placeRow(k, placeLink(k), shared ? "Shown in this Odyssey" : "Only you") +
    "<h2>How far would you go back?</h2><p>What would you tell a friend with a free afternoon?</p>" +
    goals
      .map((g, i) =>
        action(
          '<span class="bars">' +
            goals
              .map(
                (_, n) =>
                  '<i class="' +
                  (i >= n ? "filled" : "") +
                  '" style="height:' +
                  (7 + 5 * n) +
                  'px"></i>',
              )
              .join("") +
            "</span><span>" +
            g +
            "<small>" +
            reasons[i] +
            "</small></span>",
          "rate:" + k + ":" + i,
          "choice " + (value === i ? "active" : ""),
        ),
      )
      .join("") +
    (!shared && value != null ? primary("View my ranking", "Picks") : "") +
    (value != null
      ? action("Clear recommendation", "rate:" + k + ":clear", "secondary")
      : "")
  );
}
function archive(route) {
  if (route === "Saved")
    return (
      header("Saved", "Activity", "Activity") +
      '<section class="activityPanel standaloneSaved">' +
      savedPanel() +
      "</section>"
    );
  if (route === "Favorites")
    return (
      header("Worth the trip", "Collections") +
      visitRows(
        allKeys.filter((k) => app.ratings[k] === 3),
        false,
      )
    );
  return (
    header("Visit history", "Passport") +
    metrics([
      [app.visits.length, "Visits"],
      [new Set(app.visits.map((v) => v.place)).size, "Places"],
      [app.saved.length, "Saved"],
    ]) +
    pagedRows(
      "visits",
      app.visits,
      (v) =>
        placeRow(
          v.place,
          placeLink(v.place),
          new Date(v.time).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          }) +
            " · " +
            (goals[app.ratings[v.place]] || "Only me") +
            (v.note ? " · " + v.note : ""),
        ),
      32,
      true,
    ) +
    jump("Manage visit history", "Privacy", "secondary")
  );
}
function odysseyTitle() {
  const stops = app.draft.map(titleOf);
  return (
    app.title?.trim() ||
    (stops.length > 1
      ? stops[0] + " to " + stops.at(-1)
      : stops[0] || "My Odyssey")
  );
}
function editor(preview) {
  if (preview && !app.draft.length)
    return (
      header("Review Odyssey", "Log", "Close") +
      collage(["books", "cups", "coast"]) +
      "<h2>Where did you go?</h2><p>Add your first stop to start an Odyssey. You can choose a cover and who sees it before sharing.</p>" +
      primary("Add a stop", "Compose")
    );

  return (
    header(
      preview ? "Review Odyssey" : "New Odyssey",
      preview ? "Compose" : "Log",
      preview ? "Edit" : "Close",
    ) +
    (preview
      ? "<h2>" +
        clean(odysseyTitle()) +
        "</h2><small>Only your selected photos, notes and recommendations are included. The route is illustrative.</small>"
      : '<label>Odyssey title<input id="tripName" maxlength="50" value="' +
        clean(app.title || "") +
        '" placeholder="Name your Odyssey"></label>') +
    (app.draft.length
      ? atlas(app.draft)
      : "<small>Choose up to three stops in the order you visited.</small>") +
    app.draft
      .map((k, i) => {
        const m = app.notes[k] || {};
        if (preview)
          return (
            row(
              i + 1 + " · " + titleOf(k),
              goals[m.rating] || streets[k],
              "Memory/" + k,
              m.photo || k,
            ) + (m.caption ? "<p>" + clean(m.caption) + "</p>" : "")
          );
        return (
          '<section class="draftStop">' +
          quickPhoto(k, true, true) +
          "<section>" +
          jump(i + 1 + " · " + titleOf(k), "Memory/" + k, "stopTitle") +
          jump(goals[m.rating] || "Rate stop", "Stop rating/" + k, "stopRate") +
          '<input aria-label="Caption for ' +
          titleOf(k) +
          '" data-caption="' +
          k +
          '" value="' +
          clean(m.caption || "") +
          '" maxlength="400" placeholder="Add a caption…"></section></section>' +
          '<section class="inline">' +
          (i ? action("Move up", "up:" + k, "muted") : "") +
          action("Remove stop", "remove:" + k, "muted") +
          "</section>"
        );
      })
      .join("") +
    (preview
      ? '<label>Audience<select id="audience">' +
        ["Only me", "Friends"]
          .map(
            (s) =>
              "<option " +
              (s === app.audience ? "selected" : "") +
              ">" +
              s +
              "</option>",
          )
          .join("") +
        "</select></label>" +
        primary(
          app.audience === "Friends" ? "Share Odyssey" : "Save Odyssey",
          "!publish",
        )
      : (app.draft.length ? primary("Review Odyssey", "Preview") : "") +
        (app.draft.length < 3
          ? "<h2>" +
            (app.draft.length ? "Next stop" : "Choose a stop") +
            "</h2>" +
            chooser("draft")
          : ""))
  );
}
function memory(k) {
  const note = app.notes[k] || {};
  return (
    header("Stop memory", "Compose", "Back") +
    quickPhoto(k, true) +
    "<h2>" +
    titleOf(k) +
    '</h2><label>Caption<textarea id="caption" rows="3" maxlength="400" placeholder="What made this stop memorable?">' +
    clean(note.caption || "") +
    "</textarea></label>" +
    row(
      "Shared recommendation",
      goals[note.rating] || "Optional",
      "Stop rating/" + k,
    ) +
    primary("Done", "Compose")
  );
}
function walk(route) {
  if (
    route === "Adventure" ||
    route === "Route preview" ||
    (!app.walk && route !== "Summary")
  )
    return walkPlanner();
  const walking = route === "Active" || route === "Paused";
  const stops = walking ? app.plan : app.finished.stops;
  const origin = walking ? app.walkOrigin : app.finished.origin;
  const logged = (walking ? app.walk.logged : app.finished.logged) || [];
  const elapsed = app.walk
    ? app.walk.elapsed + (app.walk.paused ? 0 : Date.now() - app.walk.start)
    : 0;
  return (
    header(
      route === "Summary"
        ? "Walk complete"
        : app.walk?.paused
          ? "Walk paused"
          : "Your walk",
      "Discover",
      "Close",
    ) +
    itineraryMap(stops, {
      origin,
      active: walking ? nextStop() : null,
    }) +
    (origin ? "<small>From " + clean(origin.name) + "</small>" : "") +
    walkLine(stops, logged, walking ? app.walk.skipped : app.finished.skipped) +
    directionLink(stops) +
    (walking
      ? '<strong class="counter" id="clock">' +
        clockText(elapsed) +
        "</strong><small>" +
        (app.walk.logged?.length || 0) +
        " of " +
        app.plan.length +
        " stops logged · Illustrated route</small>" +
        (nextStop()
          ? '<section class="walkStep"><h2>' +
            clean(titleOf(nextStop())) +
            "</h2>" +
            action("Skip stop", "skip:" + nextStop()) +
            "</section>" +
            primary("Log a stop", "Log")
          : primary("Finish walk", "!finish")) +
        '<section class="routeTools">' +
        action(app.walk.paused ? "Resume" : "Pause", "pause") +
        (nextStop() ? action("Finish", "finish") : "") +
        (app.walk.skipped?.length ? action("Undo skip", "unskip") : "") +
        "</section>"
      : metrics([
          [clockText(app.finished.elapsed), "Duration"],
          [stops.length, "Stops"],
          ["Private", "Audience"],
        ]) +
        (app.finished.skipped?.length === stops.length
          ? primary("Back to Discover", "Discover")
          : app.finished.imported
            ? app.draft.length
              ? primary("Resume your draft", "Compose")
              : primary("View my Odysseys", "Passport")
            : app.draft.length
              ? row(
                  "Resume your draft",
                  "Finish the current Odyssey before importing this walk",
                  "Compose",
                )
              : primary("Add memories", "!walkDraft"))) +
    stops
      .map((k) =>
        placeRow(
          k,
          placeLink(k),
          streets[k] + (logged.includes(k) ? " · Logged" : ""),
        ),
      )
      .join("")
  );
}
const clockText = (ms) =>
  [Math.floor(ms / 60000), Math.floor(ms / 1000) % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
setInterval(() => {
  const clock = document.querySelector("#clock");
  if (clock && app.walk && !app.walk.paused)
    clock.textContent = clockText(
      app.walk.elapsed + Date.now() - app.walk.start,
    );
}, 1000);
function otherPage(route) {
  const [name, up, ...parts] = flows[route] || flows.Discover;
  const [label, target] = up.split(">");
  return (
    header(name, target, label) +
    parts
      .map((part) => {
        const [type, ...rest] = part;
        const [val, to] = rest.join("").split(">");
        const [s, sub] = val.split("~");
        if (type === "#") return "<h2>" + s + "</h2>";
        if (type === ":") return "<p>" + s + "</p>";
        if (type === "!") return primary(s, to);
        if (type === "=")
          return segment(
            rest
              .join("")
              .split(";")
              .map((x) => x.split(">")),
            -1,
          );
        if (type === "M" || type === "W")
          return atlas(pathKeys, true, "", type === "W");
        if (type === "P" || type === "H") return hero(images[+s], to);
        if (type === "G") return collage([...s].map((x) => images[+x]));
        if (type === "%") {
          const v = val.split("~");
          return metrics([
            [v[0], v[1]],
            [v[2], v[3]],
            [v[4], v[5]],
          ]);
        }
        if (type === "?")
          return '<input aria-label="' + s + '" placeholder="' + s + '">';
        return row(
          s,
          sub || "",
          to,
          type === "@"
            ? s.startsWith("Mira")
              ? "mira"
              : "alex"
            : images[+type],
          type === "@" ? "person" : "",
        );
      })
      .join("")
  );
}
function renderMobile(route) {
  const [r, arg] = route.split("/");
  const previous = main.querySelector(".mobile");
  const sameScreen = previous?.dataset.screen === r;
  const oldOffset = previous?.scrollTop;
  const focusKey = document.activeElement?.dataset.do;
  const k = allKeys.includes(arg)
    ? arg
    : {
        Bookshop: "books",
        Gallery: "gallery",
        Viewpoint: "coast",
        "Book memory": "books",
      }[r] || "cups";
  const views = {
    Rank: () => comparisonArena(k),
    Picks: () => picksPage(arg === "Mira"),
    Duel: () =>
      duelPage(arg, route.endsWith("/Activity") ? "Activity" : "Picks"),
    Plan: () =>
      header("Your destination", placeLink(k)) +
      hero(k) +
      placeRow(k, placeLink(k), streets[k]) +
      (app.walk
        ? primary(
            "Continue current walk",
            app.walk.paused ? "Paused" : "Active",
          )
        : primary("Start this walk", "!plan:" + k) +
          (app.selectedStops?.length >= 3 && !app.selectedStops.includes(k)
            ? jump("Review full plan", "Adventure", "secondary")
            : action(
                app.selectedStops?.length
                  ? app.selectedStops.includes(k)
                    ? "Review plan"
                    : "Add to plan"
                  : "Choose more stops",
                "beginHere:" + k,
                "secondary",
              ))),
    Privacy: () =>
      header("Privacy", "Settings") +
      "<h2>Private by default</h2><p>Quick logs appear only in your history. Change who sees an Odyssey from its Edit menu.</p>" +
      jump("View my Passport as a friend", "Visitor", "secondary") +
      "<h2>Manage my Odysseys</h2>" +
      pagedRows("privacy", app.shared, (j) =>
        row(
          j.title,
          (personal.edits[j.id]?.private ?? !j.friends) ? "Only me" : "Friends",
          "Passport/Manage/" + j.id,
          j.photos[0],
        ),
      ) +
      (app.visits.length
        ? placeRow(
            app.visits.at(-1).place,
            "Delete visit",
            "Remove most recent visit",
          )
        : "<small>No recent visits</small>"),
    "Delete visit": () =>
      header("Remove visit", "Privacy", "Cancel") +
      (app.visits.length
        ? hero(app.visits.at(-1).place) +
          "<h2>" +
          titleOf(app.visits.at(-1).place) +
          "</h2><p>This removes the latest visit from the local history. Your other visits and Odyssey photos stay in Passport.</p>" +
          primary("Delete this visit", "!deleteVisit")
        : "<p>No visits to remove.</p>"),
    "Delete account": () =>
      header("Reset demo", "Settings", "Cancel") +
      "<h2>Clear your local changes?</h2><p>Your edits, messages, photos and visit changes in this prototype will be erased. The original sample Odysseys will return.</p>" +
      primary("Reset this demo", "!reset"),
    Account: () =>
      header("Create profile", "Welcome") +
      hero("lake") +
      '<label>Name<input id="displayName" maxlength="32" value="' +
      clean(personal.name) +
      '"></label><label>Username<input id="handle" maxlength="24" value="' +
      clean(personal.handle || "harborwalker") +
      '"></label><small>Local preview · Sample profile only</small>' +
      primary("Continue", "!account"),
    "Sign in": () =>
      header("Welcome back", "Welcome") +
      row(
        personal.name,
        "Use this local demo profile",
        "Activity",
        personal.avatar,
        "person",
      ) +
      primary("Continue to Activity", "Activity") +
      jump("Create a profile", "Account", "secondary"),
    Interests: () =>
      header("Interests", "Permission", "Skip") +
      collage(["cups", "books"]) +
      "<h2>What calls you outside?</h2>" +
      Object.keys(categories)
        .map((c) =>
          row(
            c,
            app.theme === c ? "Selected" : "Use for discovery",
            "!theme:" + c,
            categories[c][0],
          ),
        )
        .join("") +
      primary("Continue", "Permission"),
    Mystery: () => mysteryView(r),
    Clue: () => mysteryView(r),
    "Second clue": () => mysteryView(r),
    Reveal: () => mysteryView(r),
    Published: () =>
      app.shared.length
        ? header("Saved Odyssey", "Passport") +
          row(
            app.shared[0].title,
            "Open in Passport",
            "Passport/Outing/" + app.shared[0].id,
            app.shared[0].photos[0],
          )
        : editor(true),
    "Year in places": () =>
      header("Your year", "Passport") +
      hero("coast") +
      "<h2>North Harbor, remembered</h2>" +
      metrics([
        [app.visits.length, "Visits"],
        [new Set(app.visits.map((v) => v.place)).size, "Places"],
        [app.shared.length, "New Odysseys"],
      ]) +
      row("Your history", "Revisit the places you logged", "History") +
      primary("View your map", "World"),

    Activity: activity,
    Cheers: activity,
    Discover: discover,
    Log: logHome,
    Search: searchPage,
    World: () => worldScreen(),
    Visited: visitedScreen,
    Filters: () =>
      header("Map filters", "World") +
      ["All", ...Object.keys(categories)]
        .map((c) =>
          row(
            c,
            (mapModes.World?.filter || "All") === c
              ? "Selected"
              : "Show on map",
            "!filter:" + c,
          ),
        )
        .join("") +
      jump("District timeline", "Territory", "secondary"),
    Rating: () => rating(k, false, ratingReturn(k, route)),
    "Stop rating": () => rating(k, true),
    Route: () => routePage(arg),
    Insights: walkSummary,
    Receipt: () =>
      header(
        "Visit recorded",
        app.walk ? (app.walk.paused ? "Paused" : "Active") : "Log",
        "Done",
      ) +
      quickPhoto(k) +
      "<h2>" +
      titleOf(k) +
      "</h2><p>Only you · " +
      app.visits.filter((v) => v.place === k).length +
      (app.visits.filter((v) => v.place === k).length === 1
        ? " visit</p>"
        : " visits</p>") +
      (app.visits.at(-1)?.place === k
        ? '<label>Private note<input id="visitNote" maxlength="500" placeholder="Add a caption (optional)" value="' +
          clean(app.visits.at(-1).note || "") +
          '"></label>'
        : "") +
      row(
        "How far would you go back?",
        goals[app.ratings[k]] || "Optional private recommendation",
        "Rating/" + k + "/Receipt",
      ) +
      (app.walk
        ? primary("Continue walk", app.walk.paused ? "Paused" : "Active") +
          jump("See my map", "World/" + k, "secondary")
        : primary("See my map", "World/" + k)),
    Settings: settingsView,
    Identity: interestSummary,
    Welcome: startView,
    "First visit": () =>
      header("Welcome, " + personal.name.split(" ")[0], "Friends", "Friends") +
      photoLead(
        "coast",
        "Your first Odyssey",
        "Choose a starting point",
        "Discover",
      ) +
      row("Find friends", "See where your circle goes", "People search") +
      row("Explore World", "Browse places by city", "World") +
      primary("Log my first place", "Log"),
    Tracking: () =>
      header("Path recording", "Compose", "Cancel") +
      atlas(app.walk ? app.plan : app.selectedStops || []) +
      "<h2>Start a walk?</h2><p>This preview times your walk and connects selected stops. It doesn’t record GPS coordinates.</p>" +
      primary("Start walk", "!start") +
      jump("Use stops only", "Compose", "secondary"),
  };
  const social = friendsView(
    (app.blocked || app.removed) && r === "Route" ? "Friends" : r,
  );
  let html;
  if (social != null) html = social;
  else if (["Compose", "Order", "Preview"].includes(r))
    html = editor(r === "Preview");
  else if (["Memory", "Photo", "Book memory"].includes(r)) html = memory(k);
  else if (["Place", "Gallery", "Stop", "Bookshop", "Viewpoint"].includes(r))
    html = locationPage(k);
  else if (
    ["Adventure", "Active", "Paused", "Summary", "Route preview"].includes(r)
  )
    html = walk(r);
  else if (["Saved", "Favorites", "History"].includes(r)) html = archive(r);
  else html = views[r] ? views[r]() : otherPage(r);
  main.innerHTML =
    '<section class="mobile">' +
    html +
    "</section>" +
    passNav.replace('class="on"', "");
  const section = main.querySelector(".mobile");
  if (r === "World" || r === "Visited") mountWorld(r, arg);
  const updateActivity = section.querySelector(".activityHub")
    ? bindActivity(section)
    : null;
  if (social != null) bindFriends(section, r);
  finishScreen(section, r, social != null || updateActivity);
  if (sameScreen && !updateActivity) {
    section.style.animation = "none";
    if (!["Clue", "Rank", "Compose", "Adventure"].includes(r))
      section.scrollTop = oldOffset;
    if (focusKey)
      Array.from(section.querySelectorAll("button[data-do]"))
        .find((button) => button.dataset.do === focusKey)
        ?.focus({ preventScroll: true });
  }
  for (const option of section.querySelectorAll(".interests button"))
    option.setAttribute("aria-pressed", option.classList.contains("chosen"));
  const save = persistMobile;
  bindPhotos(section, save);
  bindChooser(section);
  section.onchange = (e) => {
    if (!["newOnly", "origin"].includes(e.target.id)) return;
    const origin = e.target.id === "origin";
    changeMystery(
      origin ? "from" : "fresh",
      origin ? e.target.value : e.target.checked,
    );
    save();
    renderMobile(route);
  };
  section.oninput = (e) => {
    const value = e.target.value;
    if (e.target.id === "lookup") {
      if (r === "Search")
        section.querySelector("#matches").innerHTML = visitRows(
          value.trim() ? matchPlaces(value) : keys,
          false,
        );
      return;
    }
    if (e.target.id === "audience") {
      app.audience = value;
      if (save()) renderMobile(route);
      return;
    }
    if (e.target.id === "visitNote" && app.visits.at(-1)?.place === k)
      app.visits.at(-1).note = value;
    else if (e.target.id === "tripName") app.title = value;
    else if (e.target.dataset.caption)
      (app.notes[e.target.dataset.caption] ??= {}).caption = value;
    else if (e.target.id === "caption") (app.notes[k] ??= {}).caption = value;
    else return;
    scheduleMobile();
  };
  if (r === "Search" && pendingQuery) {
    const input = section.querySelector("#lookup");
    input.value = pendingQuery;
    pendingQuery = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  section.onclick = (e) => {
    const control = e.target.closest("[data-do]");
    if (!control) return;
    const [cmd, v, n] = control.dataset.do.split(":");
    let next = route;
    const obsoletePhotos = [];
    switch (cmd) {
      case "vote":
        return vote(section, control, v, route);
      case "retry":
        next = startArena(v, "Picks");
        break;
      case "prefer":
        prefer(v, n);
        refreshRanks();
        next = route.endsWith("/Activity") ? "Activity" : "Picks";
        break;
      case "accept":
        app.accepted = true;
        next = "Accepted";
        break;
      case "disconnect":
        app.removed = !app.removed;
        next = "Friends";
        break;
      case "block":
        app.blocked = !app.blocked;
        app.removed = true;
        if (app.blocked) app.routeSaved = false;
        next = app.blocked ? "Blocked" : "Friends";
        break;
      case "deleteVisit":
        app.visits.pop();
        next = "History";
        break;
      case "reset":
        return resetRecords();
      case "account": {
        const name = section.querySelector("#displayName"),
          handle = section.querySelector("#handle");
        if (!name.value.trim()) return name.focus();
        if (!/^[a-zA-Z0-9_]+$/.test(handle.value)) {
          handle.setCustomValidity("Use letters, numbers or underscores.");
          handle.reportValidity();
          return;
        }
        personal.name = name.value.trim();
        personal.handle = handle.value;
        if (!writeRecord(passportKey, personal)) return;
        next = "Interests";
        break;
      }
      case "mystery":
        changeMystery(v, v === "limit" ? +n : n);
        break;
      case "resetMystery":
        app.mystery = {
          theme: "All",
          limit: 20,
          from: "",
          fresh: true,
          seen: [],
        };
        break;
      case "draw":
        next = drawMystery();
        break;
      case "saveRoute":
        app.savedRoutes = (app.savedRoutes || []).includes(+v)
          ? app.savedRoutes.filter((id) => id !== +v)
          : [...(app.savedRoutes || []), +v];
        break;
      case "follow":
      case "editRoute": {
        if (app.walk) return;
        const stops = journeys.find((j) => j.id === +v)?.photos;
        if (!stops || app.blocked || app.removed) return;
        if (cmd === "editRoute") {
          if (
            app.selectedStops?.length &&
            !confirm("Replace the stops in your current plan?")
          )
            return;
          app.selectedStops = [...stops];
          app.planSource = "friend";
          next = "Adventure";
        } else {
          beginWalk(stops, "friend");
          next = "Active";
        }
        break;
      }
      case "skip":
        if (!app.walk || v !== nextStop()) return;
        (app.walk.skipped ??= []).push(v);
        break;
      case "unskip":
        app.walk?.skipped?.pop();
        break;
      case "plan":
        if (app.walk) {
          next = app.walk.paused ? "Paused" : "Active";
          break;
        }
        const origin =
          r === "Reveal"
            ? {
                name: mysterySource(app.mystery),
                ll: app.mystery.from
                  ? locations[app.mystery.from].ll
                  : harborStart,
              }
            : null;
        beginWalk([v], r === "Reveal" ? "mystery" : "place", origin);
        next = "Active";
        break;
      case "theme":
        app.theme = v;
        changeMystery("theme", v);
        pickerSource.plan = v;
        break;
      case "pin":
        next = "World/" + v;
        break;
      case "place":
        next = placeLink(v);
        break;
      case "filter":
        app.mapType = v === "All" ? null : v;
        mapModes.World = {
          center: [47.611, -122.336],
          zoom: 13,
          ...mapModes.World,
          filter: v,
          pin: null,
          snap: 1,
        };
        next = "World";
        break;
      case "layer":
        app.savedLayer = v === "saved";
        next = "World";
        break;
      case "list":
        app.list = !app.list;
        break;
      case "save":
        app.saved = app.saved.includes(v)
          ? app.saved.filter((x) => x !== v)
          : [v, ...app.saved];
        break;
      case "saveWalk":
        app.routeSaved = !app.routeSaved;
        break;
      case "like":
        app.liked = !app.liked;
        break;
      case "maplog":
      case "log":
        section.inert = true;
        listPages.delete("visits");
        app.visits.push({ place: v, time: Date.now() });
        if (app.walk && (app.plan || pathKeys).includes(v)) {
          app.walk.skipped = app.walk.skipped?.filter((k) => k !== v) || [];
          const logged = (app.walk.logged ??= []);
          if (!logged.includes(v)) logged.push(v);
        }
        app.savedLayer = false;
        app.mapType = null;
        app.list = false;
        next = cmd === "maplog" ? "Rating/" + v + "/World" : "Receipt/" + v;
        break;
      case "rate": {
        const before = r === "Rating" ? revisitOrder() : null;
        const dest = r === "Rating" ? app.ratings : (app.notes[v] ??= {});
        const prop = r === "Rating" ? v : "rating";
        if (n === "clear") delete dest[prop];
        else dest[prop] = +n;
        if (r === "Rating") {
          if (n === "clear") {
            app.order = revisitOrder();
            refreshRanks();
          } else {
            section.inert = true;
            next = startArena(v, ratingReturn(v, route), before);
          }
        }
        break;
      }
      case "remove":
        app.draft = app.draft.filter((x) => x !== v);
        break;
      case "up": {
        const i = app.draft.indexOf(v);
        if (i > 0)
          [app.draft[i], app.draft[i - 1]] = [app.draft[i - 1], app.draft[i]];
        break;
      }
      case "add":
        if (!app.draft.includes(v) && app.draft.length < 3) app.draft.push(v);
        next = "Compose";
        break;
      case "publish":
        if (!app.draft.length) return;
        {
          const id = 9 + app.shared.length;
          for (const list of [
            "library",
            "feed",
            "PassportGrid",
            "PassportMap",
            "VisitorGrid",
            "VisitorMap",
            "privacy",
          ])
            listPages.delete(list);
          app.shared.unshift({
            id,
            title: odysseyTitle(),
            photos: [...app.draft],
            notes: Object.fromEntries(
              app.draft.map((x) => [x, app.notes[x] || {}]),
            ),
            friends: app.audience === "Friends",
            when: Date.now(),
          });
          app.title = "";
          app.draft = [];
          for (const note of Object.values(app.notes))
            if (note.photo) obsoletePhotos.push(note.photo);
          app.notes = {};
          app.audience = "Only me";
          next = "Passport/Outing/" + id;
          break;
        }
      case "beginHere": {
        const selected = (app.selectedStops ??= []);
        if (!selected.includes(v) && selected.length < 3) selected.push(v);
        pickerSource.plan = "Nearby";
        next = "Adventure";
        break;
      }
      case "pick": {
        const stops = (app.selectedStops ??= []);
        if (stops.length < 3 && !stops.includes(v)) stops.push(v);
        pickerSource.plan = "Nearby";
        break;
      }
      case "movePick": {
        const stops = app.selectedStops;
        const i = stops.indexOf(v);
        if (i > 0) [stops[i], stops[i - 1]] = [stops[i - 1], stops[i]];
        break;
      }
      case "dropPick":
        app.selectedStops = app.selectedStops.filter((x) => x !== v);
        break;
      case "start":
        if (app.walk) {
          next = app.walk.paused ? "Paused" : "Active";
          break;
        }
        if (!app.selectedStops?.length) {
          next = "Adventure";
          break;
        }
        beginWalk(app.selectedStops, app.planSource || "planner");
        delete app.planSource;
        app.selectedStops = [];
        next = "Active";
        break;
      case "pause":
        if (!app.walk) return;
        if (!app.walk.paused) app.walk.elapsed += Date.now() - app.walk.start;
        app.walk.paused = !app.walk.paused;
        app.walk.start = Date.now();
        next = app.walk.paused ? "Paused" : "Active";
        break;
      case "finish":
        if (!app.walk) return;
        app.finished = {
          stops: [...app.plan],
          skipped: app.walk.skipped || [],
          logged: app.walk.logged || [],
          origin: app.walkOrigin,
          elapsed:
            app.walk.elapsed +
            (app.walk.paused ? 0 : Date.now() - app.walk.start),
        };
        markWalk("finished");
        app.walkStats.firstFinished = true;
        delete app.walk;
        next = "Summary";
        break;
      case "walkDraft":
        if (!app.draft.length && app.finished && !app.finished.imported) {
          app.draft = app.finished.stops.filter(
            (k) => !app.finished.skipped?.includes(k),
          );
          app.finished.imported = true;
        }
        next = "Compose";
        break;
    }
    if (app.walk && !app.walkStats?.firstFinished)
      (app.walkStats ??= {}).stage = app.walk.paused
        ? "Paused"
        : (app.walk.logged?.length || 0) + " stops logged";
    if (!save()) {
      section.inert = false;
      return;
    }
    obsoletePhotos.forEach(discardUnused);
    if (next === route && updateActivity) updateActivity();
    else if (next === route) {
      renderMobile(route);
      bindReturn(route);
    } else {
      if (
        ["log", "place", "walkDraft"].includes(cmd) &&
        !(app.walk && cmd === "log")
      )
        enterDetail(next);
      location.hash = next;
    }
  };
}
