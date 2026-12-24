const modelKey = "odyssey.mobile.v2";
const app = JSON.parse(localStorage.getItem(modelKey) || "null") || {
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
};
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
const allKeys=extendCatalog()
function suggestions() {
  if (app.theme === "Local") return localPicks;
  return categories[app.theme] || ["cups", "books", "coast", "gallery"];
}
const types = (k) => locations[k]?.type ||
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
const points = [
  [18, 75],
  [44, 48],
  [72, 25],
  [28, 23],
  [59, 70],
  [83, 58],
  [12, 35],
  [49, 17],
  [89, 30],
  [30, 57],
  [57, 33],
  [81, 77],
  [11, 15],
];
function walkingPath(coords) {
  if (coords.length < 2) return "";
  const route = coords
    .flatMap(([x, y], i) => {
      if (!i) return [[x, y]];
      const [a, b] = coords[i - 1];
      const mid = (a + x) / 2;
      return [
        [mid, b - 2],
        [mid + 2, y + 3],
        [x, y],
      ];
    })
    .map(([x, y]) => [x * 3.6, y * 2].join(","))
    .join(" ");
  return [7, 4]
    .map(
      (width) =>
        `<polyline points="${route}" fill="none" stroke="${width === 7 ? "white" : "#e54c19"}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join("");
}
function pathPreview(
  items = pathKeys,
  target = "Route",
  title = "Explore the walk",
) {
  const coords = items.map((k) => points[keys.indexOf(k)]);
  const dots = coords
    .map(
      ([x, y], i) =>
        `<circle cx="${x * 3.6}" cy="${y * 2}" r="12" fill="${i === 0 ? "#e54c19" : "#161616"}" stroke="white" stroke-width="3"/>`,
    )
    .join("");
  const map = baseMap.replace("</svg>", walkingPath(coords) + dots + "</svg>");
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
function atlas(items, link = true, active = "", big = false) {
  const coords = items.map((k) => points[keys.indexOf(k)]);
  const line = link ? walkingPath(coords) : "";
  const svg = baseMap
    .replace("</svg>", line + "</svg>")
    .replace("viewBox=", 'preserveAspectRatio="none" viewBox=')
    .replace("#a6c9cc", "#b9d7ed");
  return (
    '<section class="atlas ' +
    (big ? "big" : "") +
    '">' +
    svg +
    items
      .map(
        (k, i) =>
          '<button data-do="' +
          (big ? "pin:" : "place:") +
          k +
          '" aria-label="' +
          titleOf(k) +
          '" style="left:' +
          coords[i][0] +
          "%;top:" +
          coords[i][1] +
          '%" class="' +
          (active === k ? "active" : "") +
          '">' +
          (i + 1) +
          "</button>",
      )
      .join("") +
    "</section>"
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
  return app.shared
    .filter((j) => !(personal.edits[j.id]?.private ?? !j.friends))
    .map((j) => pathPreview(j.photos, "Passport/Outing/" + j.id, j.title))
    .join("");
}
function activity() {
  return (
    header("Odyssey", "Friends", "Friends") +
    segment([
      ["Following", "Activity"],
      ["My Odysseys", "Passport"],
      ["Ranks", "Picks"],
      ["Saved", "Saved"],
    ]) +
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
          ["2.4 km", "Distance"],
          ["46 min", "Walking"],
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
    "<small>You’re caught up · Local prototype</small>"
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
    (app.theme === "Local"
      ? "<h2>Around the neighborhood</h2><small>North Harbor · Neighborhood picks</small>" +
        localPicks
          .map((k) => row(titleOf(k), venues[k][1], placeLink(k), k))
          .join("") +
        primary("Plan a local walk", "!localWalk")
      : "") +
    (app.walk
      ? row(
          "Continue your walk",
          "Return to the active Odyssey",
          app.walk.paused ? "Paused" : "Active",
          "lake",
        )
      : "") +
    hero(app.theme === "All" ? "lake" : matches[0], "Mystery") +
    row("Mystery walk", "Start with a clue · Reveal when ready", "Mystery") +
    row("Plan an Odyssey", "Choose time and interests", "Adventure") +
    (app.theme === "Local" ? "" : "<h2>Within walking distance</h2>") +
    (app.theme === "Local" ? [] : matches)
      .map((k) =>
        placeRow(
          k,
          placeLink(k),
          types(k) + " · " + (5 + keys.indexOf(k) * 2) + " min away",
        ),
      )
      .join("")
  );
}
function locationPage(k) {
 if(locations[k].type)return header(types(k),"World/"+k,"Map")+hero(k)+"<h2>"+titleOf(k)+"</h2><p>"+streets[k]+"</p>"+placeRow(k,"Rating/"+k,goals[app.ratings[k]]||"Rate this place")+action(app.saved.includes(k)?"Saved ✓":"Want to Go","save:"+k,"secondary")+primary("Log a private visit","!log:"+k)

  const saved = app.saved.includes(k);
  const count = app.visits.filter((v) => v.place === k).length;
  return (
    header(types(k), "Discover", "Explore") +
    hero(k) +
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
        ["Add to walk", "!add:" + k],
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
            (log ? "Log privately" : goals[app.ratings[k]] || locations[k].area),
        ),
      )
      .join("") || "<p>No places found. Try another name.</p>"
  );
}
function logPage(search) {
  const plan = app.walk ? app.plan || pathKeys : [];
  const done = app.walk?.logged || [];
  const remaining = plan.filter((x) => !done.includes(x));
  const preferred = [
    ...new Set([...remaining, ...app.saved, ...suggestions(), ...keys]),
  ];
  const first = preferred[0];
  const reason = remaining.length
    ? "Next on your walk"
    : plan.length
      ? "All planned stops logged"
      : app.saved.includes(first)
        ? "From your saved places"
        : app.theme === "All"
          ? "Suggested nearby"
          : "Based on your interest in " + app.theme.toLowerCase();
  const input =
    '<input id="lookup" aria-label="Find places" placeholder="Search by place, street or interest">';
  if (search)
    return (
      header("Find a place", "Discover", "Cancel") +
      input +
      '<section id="matches">' +
      visitRows(keys, false) +
      "</section>"
    );
  return (
    header("Log a visit", "Privacy", "Only me") +
    (plan.length
      ? row(
          app.walk.paused ? "Paused walk" : "Your walk",
          done.length +
            " of " +
            plan.length +
            " stops logged · " +
            plan.map(titleOf).join(" → "),
          app.walk.paused ? "Paused" : "Active",
        )
      : "") +
    input +
    '<section id="matches"><small>' +
    reason +
    "</small>" +
    (plan.length && !remaining.length
      ? primary("Review this walk", "!finish")
      : '<section class="logFocus">' +
        picture(first) +
        "<section><h2>" +
        titleOf(first) +
        "</h2><small>" +
        streets[first] + (locations[first].type?"":" · North Harbor")+"</small><small>" +
        types(first) +
        "</small></section></section>" +
        primary("Log " + titleOf(first) + " privately", "!log:" + first)) +
    "<h2>Other places</h2>" +
    preferred
      .slice(1, 4)
      .map((x) => placeRow(x, "!log:" + x, streets[x] + " · Log privately"))
      .join("") +
    "</section>" +
    row(
      "Connect several stops",
      "Build an Odyssey with photos and a route",
      "Compose",
      "lake",
    ) +
    (app.walk ? "" : jump("Start a walk", "Adventure", "secondary")) +
    "<small>Sample locations · No live GPS</small>"
  );
}
function rating(k, shared) {
  const value = shared ? app.notes[k]?.rating : app.ratings[k];
  return (
    header("Your take", shared ? "Memory/" + k : placeLink(k), "Done") +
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
    action("Clear recommendation", "rate:" + k + ":clear", "secondary")
  );
}
function world(selected) {
  const list = app.savedLayer
    ? app.saved
    : [...new Set(app.visits.map((v) => v.place))];
  const items = list.filter((k) => !app.mapType || types(k) === app.mapType);
  const pin = items.includes(selected) ? selected : items[0];
  return (
    header("World", "Filters", "Filters") +
    segment(
      [
        ["Visited", "!layer:visited"],
        ["Saved", "!layer:saved"],
        [app.list ? "Show map" : "Show list", "!list"],
      ],
      app.savedLayer ? 1 : 0,
    ) +
    (!app.list ? atlas(items, false, pin, true) : "") +
    "<small>North Harbor · " +
    items.length +
    " places · Illustrated map</small>" +
    (pin
      ? placeRow(pin, placeLink(pin), goals[app.ratings[pin]] || types(pin))
      : "<p>No places in this layer.</p>") +
    items
      .filter((k) => k !== pin)
      .map((k) => placeRow(k))
      .join("") +
    row("District history", "Timeline and territory", "Territory")
  );
}
function archive(route) {
  if (route === "Saved")
    return (
      header("Saved", "World", "Map") +
      (app.routeSaved
        ? pathPreview(pathKeys, "Route", "Coffee to the coast")
        : "") +
      (app.saved.length
        ? visitRows(app.saved, false)
        : "<p>Tap Save place on a stop to keep it here.</p>") +
      primary("Find a place", "Discover")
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
    app.visits
      .slice()
      .reverse()
      .map((v) =>
        placeRow(
          v.place,
          placeLink(v.place),
          new Date(v.time).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          }) +
            " · " +
            (goals[app.ratings[v.place]] || "Only me"),
        ),
      )
      .join("") +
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
    (app.draft.length ? atlas(app.draft) : "<p>Select your first stop.</p>") +
    app.draft
      .map((k, i) => {
        const m = app.notes[k] || {};
        return (
          row(
            i + 1 + " · " + titleOf(k),
            goals[m.rating] || "Add a recommendation",
            "Memory/" + k,
            m.photo || k,
          ) +
          (m.caption ? "<p>" + clean(m.caption) + "</p>" : "") +
          (preview
            ? ""
            : '<section class="inline">' +
              (i ? action("Move up", "up:" + k, "muted") : "") +
              action("Remove", "remove:" + k, "muted") +
              "</section>")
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
          ? "<h2>Add a stop</h2>" +
            keys
              .filter((k) => !app.draft.includes(k))
              .map((k) => placeRow(k, "!add:" + k, "Add to Odyssey"))
              .join("")
          : ""))
  );
}
function memory(k) {
  const note = app.notes[k] || {};
  return (
    header("Stop memory", "Compose", "Back") +
    hero(note.photo || k) +
    "<h2>" +
    titleOf(k) +
    '</h2><label>Choose a photo<input id="photo" type="file" accept="image/*"></label><label>Caption<textarea id="caption" rows="3" maxlength="400" placeholder="What made this stop memorable?">' +
    clean(note.caption || "") +
    "</textarea></label>" +
    row(
      "Shared recommendation",
      goals[note.rating] || "Optional",
      "Stop rating/" + k,
    ) +
    primary("Save stop", "Compose")
  );
}
function walk(route) {
  const walking = route === "Active" || route === "Paused";
  const elapsed = app.walk
    ? app.walk.elapsed + (app.walk.paused ? 0 : Date.now() - app.walk.start)
    : 0;
  return (
    header(
      route === "Summary"
        ? "Walk complete"
        : walking
          ? "Your walk"
          : "Plan a walk",
      "Discover",
      "Close",
    ) +
    atlas(app.plan || pathKeys) +
    (walking
      ? '<strong class="counter" id="clock">' +
        clockText(elapsed) +
        "</strong><small>Session timer · Simulated walking path</small>" +
        segment([
          [app.walk?.paused ? "Resume" : "Pause", "!pause"],
          ["Log a stop", "Log"],
          ["Finish", "!finish"],
        ])
      : route === "Summary"
        ? metrics([
            [clockText(app.elapsed || 0), "Duration"],
            [(app.plan || pathKeys).length, "Stops"],
            ["Private", "Audience"],
          ]) + primary("Add memories", "!walkDraft")
        : "<h2>Time outside</h2>" +
          segment(
            [15, 30, 45, 60].map((n) => [n + " min", "!minutes:" + n]),
            [15, 30, 45, 60].indexOf(app.minutes),
          ) +
          primary("Start walk", "!start")) +
    (app.plan || pathKeys)
      .map((k) =>
        placeRow(
          k,
          placeLink(k),
          streets[k] + (app.walk?.logged?.includes(k) ? " · Logged" : ""),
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
function clue(reveal, second) {
  const pool =
    suggestions().length === 1
      ? [
          ...suggestions(),
          ...localPicks.filter((k) => !suggestions().includes(k)),
        ]
      : suggestions();
  const stop = pool[(app.clue ?? (second ? 1 : 0)) % pool.length];
  return (
    header(reveal ? "Destination" : "Mystery walk", "Discover", "Exit") +
    hero(reveal ? stop : "lake") +
    "<h2>" +
    (reveal ? titleOf(stop) : "Your clue") +
    "</h2><p>" +
    venues[stop][1] +
    "</p>" +
    metrics([
      [keys.indexOf(stop) * 2 + 5 + " min", "On foot"],
      ["1", "Stop"],
      [types(stop), "Interest"],
    ]) +
    primary(
      reveal ? "Choose this walk" : "Reveal destination",
      reveal ? "!plan:" + stop : "Reveal",
    ) +
    action("Skip this place", "skip", "secondary")
  );
}
function renderMobile(route) {
  const [r, arg] = route.split("/");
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
    Duel: () => duelPage(arg),
    Plan: () =>
      header("Your destination", "Discover") +
      hero(k) +
      placeRow(k, placeLink(k), streets[k] + " · North Harbor") +
      primary("Start this walk", "!plan:" + k),
    Friends: () =>
      header("Friends", "People search", "Find people") +
      (app.accepted
        ? row(
            "Sam Rivera",
            "Friends · Connected today",
            "Accepted",
            "alex",
            "person",
          )
        : "<h2>Requests</h2>" +
          row("Sam Rivera", "Wants to connect", "!accept", "alex", "person") +
          action("Accept request", "accept", "secondary")) +
      "<h2>My circle</h2>" +
      (app.blocked || app.removed
        ? row("Manage connections", "Mira is no longer connected", "Trust")
        : row(
            "Mira Chen",
            "View Passport · " + journeys.length + " Odysseys",
            "Profile",
            "mira",
            "person",
          ) + primary("Message Mira", "Profile/Chat")),
    Trust: () =>
      header("Connection", "Friends") +
      row(
        "Mira Chen",
        app.blocked ? "Blocked" : app.removed ? "Disconnected" : "Friends",
        "Friends",
        "mira",
        "person",
      ) +
      row(
        app.blocked ? "Unblock Mira" : "Block Mira",
        "Manage visibility on this device",
        "!block",
      ) +
      row(
        app.removed ? "Reconnect in demo" : "Remove friendship",
        "Shared Odysseys are for friends only",
        "!disconnect",
      ) +
      row("Report profile", "Simulate a private report", "Report"),
    Privacy: () =>
      header("Privacy", "Settings") +
      "<h2>Private by default</h2><p>Quick logs appear only in your history. Change who sees an Odyssey from its Edit menu.</p>" +
      jump("View my Passport as a friend", "Visitor", "secondary") +
      "<h2>Manage my Odysseys</h2>" +
      app.shared
        .map((j) =>
          row(
            j.title,
            (personal.edits[j.id]?.private ?? !j.friends)
              ? "Only me"
              : "Friends",
            "Passport/Manage/" + j.id,
            j.photos[0],
          ),
        )
        .join("") +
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
    Mystery: () => clue(false, false),
    "Second clue": () => clue(false, true),
    Reveal: () => clue(true, false),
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
    Log: () => logPage(false),
    Search: () => logPage(true),
    World: () => world(arg),
    Filters: () =>
      header("Map filters", "World") +
      ["All", ...Object.keys(categories)]
        .map((c) =>
          row(
            c,
            (app.mapType || "All") === c ? "Selected" : "Show on map",
            "!filter:" + c,
          ),
        )
        .join("") +
      jump("District timeline", "Territory", "secondary"),
    Rating: () => rating(k, false),
    "Stop rating": () => rating(k, true),
    Route: () =>
      header("Coffee to the coast", "Activity") +
      row("Mira Chen", "Saturday morning", "Profile", "mira", "person") +
      atlas(pathKeys) +
      metrics([
        ["2.4 km", "Distance"],
        ["46 min", "Walking"],
        ["3", "Stops"],
      ]) +
      pathKeys
        .map((x, i) =>
          placeRow(x, placeLink(x), "Stop " + (i + 1) + " · " + types(x)),
        )
        .join("") +
      primary(
        app.routeSaved ? "Remove from saved" : "Save Odyssey",
        "!saveWalk",
      ),
    Receipt: () =>
      header("Visit recorded", "Activity", "Done") +
      hero(k) +
      "<h2>" +
      titleOf(k) +
      "</h2><p>Only you · " +
      app.visits.filter((v) => v.place === k).length +
      (app.visits.filter((v) => v.place === k).length === 1
        ? " visit</p>"
        : " visits</p>") +
      row(
        "How far would you go back?",
        goals[app.ratings[k]] || "Optional private recommendation",
        "Rating/" + k + "/Receipt",
      ) +
      (app.walk
        ? primary("Continue walk", app.walk.paused ? "Paused" : "Active")
        : "") +
      primary("See my map", "World/" + k),
    Settings: () =>
      otherPage("Settings") + jump("Try onboarding", "Welcome", "secondary"),
    "People search": () =>
      header("Find friends", "Friends") +
      '<input id="people" placeholder="Search username"><section id="matches">' +
      row("Mira Chen", "@mirawalks", "Profile", "mira", "person") +
      "</section>",
  };
  let html;
  if ((app.blocked || app.removed) && r === "Route") html = views.Friends();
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
  const tab = [
    "Rank",
    "Rating",
    "Receipt",
    "Memory",
    "Preview",
    "Compose",
  ].includes(r)
    ? "Log"
    : ["Route", "Place", "Saved"].includes(r)
      ? "Activity"
      : ["Search", "Adventure", "Mystery", "Active"].includes(r)
        ? "Discover"
        : r;
  main
    .querySelector(
      'nav a[href="#' + (Object.hasOwn(flows, tab) ? tab : "Passport") + '"]',
    )
    ?.classList.add("current");
  function save() {
    localStorage.setItem(modelKey, JSON.stringify(app));
  }
  section.oninput = (e) => {
    const value = e.target.value;
    if (e.target.id === "lookup")
      document.querySelector("#matches").innerHTML = visitRows(
        allKeys.filter((x) =>
          (
            titleOf(x) +
            " " +
            types(x) +
            " " +
            streets[x] +
            (localPicks.includes(x) ? " local" : "")
          )
            .toLowerCase()
            .includes(value.toLowerCase()),
        ),
        r === "Log",
      );
    if (e.target.id === "people")
      document.querySelector("#matches").innerHTML =
        "mira chen @mirawalks".includes(value.toLowerCase())
          ? row("Mira Chen", "@mirawalks", "Profile", "mira", "person")
          : "<p>No matches.</p>";
    if (e.target.id === "tripName") app.title = value;
    if (e.target.id === "caption") (app.notes[k] ??= {}).caption = value;
    if (e.target.id === "audience") {
      app.audience = value;
      renderMobile(route);
    }
    save();
  };
  section.onchange = async (e) => {
    if (e.target.id !== "photo" || !e.target.files.length) return;
    try {
      const bmp = await createImageBitmap(e.target.files[0]);
      const c = document.createElement("canvas");
      const scale = Math.min(1, 800 / Math.max(bmp.width, bmp.height));
      c.width = bmp.width * scale;
      c.height = bmp.height * scale;
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      (app.notes[k] ??= {}).photo = c.toDataURL("image/jpeg", 0.75);
      save();
      if (section.isConnected) renderMobile(route);
    } catch {
      e.target.insertAdjacentHTML(
        "afterend",
        "<small>Photo unavailable. Try a smaller file.</small>",
      );
    }
  };
  section.onclick = (e) => {
    const control = e.target.closest("[data-do]");
    if (!control) return;
    const [cmd, v, n] = control.dataset.do.split(":");
    let next = route;
    switch (cmd) {
      case "vote":
        return vote(section, control, v, route);
      case "retry":
        next = startArena(v, "Picks");
        break;
      case "prefer":
        prefer(v, n);
        refreshRanks();
        next = "Picks";
        break;
      case "localWalk":
        app.plan = localPicks.slice(0, 3);
        app.minutes = 45;
        next = "Adventure";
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
        localStorage.removeItem(passportKey);
        localStorage.removeItem(modelKey);
        location.replace("#Welcome");
        location.reload();
        return;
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
        savePersonal();
        next = "Interests";
        break;
      }
      case "skip":
        app.clue = (app.clue ?? (r === "Second clue" ? 1 : 0)) + 1;
        next = "Mystery";
        break;
      case "plan":
        app.plan = [v];
        app.walk = { start: Date.now(), elapsed: 0, paused: false };
        next = "Active";
        break;
      case "theme":
        app.theme = v;
        app.clue = 0;
        if (!app.walk)
          app.plan = suggestions().slice(0, Math.min(3, app.minutes / 15));
        break;
      case "pin":
        next = "World/" + v;
        break;
      case "place":
        next = placeLink(v);
        break;
      case "filter":
        app.mapType = v === "All" ? null : v;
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
      case "log":
        app.visits.push({ place: v, time: Date.now() });
        if (app.walk && (app.plan || pathKeys).includes(v)) {
          const logged = (app.walk.logged ??= []);
          if (!logged.includes(v)) logged.push(v);
        }
        app.savedLayer = false;
        app.mapType = null;
        app.list = false;
        next = "Receipt/" + v;
        break;
      case "rate": {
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
            next = startArena(
              v,
              route.endsWith("/Receipt")
                ? "Receipt/" + v
                : ["World", "Visited"].includes(route.split("/")[2])
                  ? route.split("/")[2]
                  : placeLink(v),
            );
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
          app.shared.unshift({
            id,
            title: odysseyTitle(),
            photos: [...app.draft],
            notes: Object.fromEntries(
              app.draft.map((x) => [x, app.notes[x] || {}]),
            ),
            friends: app.audience === "Friends",
            x: 30 + (id % 4) * 15,
            y: 20 + (id % 3) * 18,
            when: Date.now(),
          });
          app.title = "";
          app.draft = [];
          app.notes = {};
          app.audience = "Only me";
          next = "Passport/Outing/" + id;
          break;
        }
      case "minutes":
        app.minutes = +v;
        app.plan = suggestions().slice(0, Math.min(3, +v / 15));
        break;
      case "start":
        app.walk = { elapsed: 0, start: Date.now(), paused: false };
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
        if (app.walk)
          app.elapsed =
            app.walk.elapsed +
            (app.walk.paused ? 0 : Date.now() - app.walk.start);
        delete app.walk;
        next = "Summary";
        break;
      case "walkDraft":
        app.draft = [...(app.plan || pathKeys)];
        next = "Compose";
        break;
    }
    save();
    if (next === route) renderMobile(route);
    else location.hash = next;
  };
}
