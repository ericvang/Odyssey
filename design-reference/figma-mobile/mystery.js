// Clues never contain the name, photo, or address of the hidden place.
const clues = {
  cups: "Watch the harbor through the window. Follow the scent of cardamom to the counter.",
  espresso: "Grab a counter seat and watch the market wake up over a tiny cup.",
  coffee:
    "Listen for the crackle of roasting beans. Take a bag home for tomorrow morning.",
  books: "Look beneath the stairs for a pocket guide to the world outside.",
  gallery: "Find the hand press. Leave with a print you made yourself.",
  coast: "Watch the ferries cross from high above the water.",
  lake: "Head for the pier where the water doubles the skyline.",
  ridge:
    "Climb above the tree line and listen for the sounds of the city below.",
  marsh: "Take the quiet path through the reeds. Keep an eye out for herons.",
  thrift:
    "Search the upstairs workwear rail. A repair table gives old finds another life.",
  vinyl:
    "Pick a sleeve from the staff bin and take it to the turntable in back.",
  press:
    "Roll ink across a plate and make a single-color print with local artists.",
  swap: "Bring a book or jacket. Leave with someone else’s favorite.",
};
function mysterySettings() {
  return (
    app.mystery || {
      theme: app.theme,
      from: "",
      limit: 20,
      fresh: true,
      seen: [],
    }
  );
}
function mysteryMatches(prefs) {
  const visited = new Set(app.visits.map((v) => v.place));
  const candidates =
    prefs.theme === "All"
      ? keys
      : prefs.theme === "Local"
        ? localPicks
        : categories[prefs.theme];
  return candidates.filter(
    (k) =>
      k !== prefs.from &&
      (!prefs.fresh || !visited.has(k)) &&
      walkMinutes(k, prefs.from) <= prefs.limit,
  );
}
function mysterySource(prefs) {
  return prefs.from ? titleOf(prefs.from) : "Harbor Square";
}
function mysterySetup() {
  const pref = mysterySettings();
  const count = mysteryMatches(pref).length;
  const choice = (v, label, prop) =>
    '<button aria-pressed="' +
    (pref[prop] === v) +
    '" data-do="mystery:' +
    prop +
    ":" +
    v +
    '">' +
    label +
    "</button>";
  return (
    header("Mystery walk", "Discover", "Exit") +
    '<section class="mysterySetup"><h2>What sounds good?</h2><p>Choose an interest. We’ll keep the stop hidden until you ask.</p>' +
    '<section class="moods">' +
    interests.map((x) => choice(x, x === "All" ? "Any" : x, "theme")).join("") +
    "</section>" +
    '<label>Starting point · North Harbor<select id="origin"><option value="">Harbor Square</option>' +
    keys
      .map(
        (k) =>
          '<option value="' +
          k +
          '" ' +
          (pref.from === k ? "selected" : "") +
          ">" +
          titleOf(k) +
          "</option>",
      )
      .join("") +
    "</select></label>" +
    '<h3>How far would you walk?</h3><section class="limits">' +
    [10, 20, 30, 60].map((n) => choice(n, n + " min", "limit")).join("") +
    "</section>" +
    '<label class="newOnly"><input type="checkbox" id="newOnly" ' +
    (pref.fresh ? "checked" : "") +
    "><span>Somewhere new<small>Hide places in my visit history</small></span></label>" +
    (count
      ? primary("Get a clue", "!draw") +
        '<small role="status">' +
        count +
        (count === 1 ? " match" : " matches") +
        " · Estimated time on foot, one way</small>"
      : '<p role="status">No match within ' +
        pref.limit +
        " minutes. Try a longer walk, another interest or a different starting point.</p>" +
        action("Reset filters", "resetMystery", "secondary")) +
    "</section>"
  );
}
function changeMystery(field, value) {
  app.mystery = { ...mysterySettings(), [field]: value, seen: [], key: null };
}
function drawMystery() {
  const p = (app.mystery = mysterySettings());
  const pool = mysteryMatches(p);
  if (!pool.length) return "Mystery";
  let options = pool.filter((k) => !p.seen.includes(k));
  if (!options.length) {
    options = pool.filter((k) => k !== p.key);
    p.seen = [];
  }
  if (!options.length) options = pool;
  p.key = options[Math.floor(Math.random() * options.length)];
  p.seen.push(p.key);
  return "Clue";
}
function mysteryCard(revealed) {
  const p = mysterySettings(),
    key = p.key;
  const pool = mysteryMatches(p);
  if (!key || !pool.includes(key)) return mysterySetup();
  const minutes = walkMinutes(key, p.from);
  const origin = mysterySource(p);
  const stamp =
    '<svg viewBox="0 0 340 130" aria-hidden="true"><circle fill="#ff622b" cx="241" cy="72" r="54"/>' +
    '<path fill="#48494c" d="M0 100Q68 8 147 81T340 64V130H0Z"/><path fill="#171719" d="M0 68Q48 109 113 94T230 95T340 63V130H0Z"/>' +
    '<path d="M48 102C83 60 104 122 156 71S236 71 252 44" fill="none" stroke="white" stroke-width="2" stroke-dasharray="4 5"/><circle cx="48" cy="102" r="5" fill="white"/><circle cx="252" cy="44" r="15" fill="white"/><text x="252" y="50" text-anchor="middle" font-weight="bold">?</text></svg>';
  return (
    header(
      revealed ? "Your destination" : "Your clue",
      "Mystery",
      "Edit choices",
    ) +
    '<section class="ticket">' +
    (revealed ? picture(key) : stamp) +
    "<section><small>" +
    types(key) +
    " · About " +
    minutes +
    " min on foot</small>" +
    (revealed
      ? "<h2>" +
        titleOf(key) +
        "</h2><p>" +
        streets[key] +
        " · North Harbor</p>"
      : "<h2>" + clues[key] + "</h2>") +
    "<footer>From " +
    origin +
    (p.fresh ? " · New to you" : "") +
    "</footer></section></section>" +
    (revealed
      ? primary("Start this walk", "!plan:" + key) +
        action(
          app.saved.includes(key) ? "Saved ✓" : "Save for later",
          "save:" + key,
          "secondary",
        )
      : primary("Reveal destination", "Reveal")) +
    (pool.length > 1
      ? action("Try another clue", "draw", "secondary")
      : "<p>Only one match. Edit your choices to see more.</p>") +
    jump("Exit mystery walk", "Discover", "ideaLink")
  );
}
function mysteryView(route) {
  if (app.walk)
    return (
      header("Mystery walk", "Discover", "Close") +
      logPlan(app.plan, app.walk.logged || []) +
      primary("Continue current walk", app.walk.paused ? "Paused" : "Active")
    );
  return route === "Mystery" ? mysterySetup() : mysteryCard(route === "Reveal");
}
