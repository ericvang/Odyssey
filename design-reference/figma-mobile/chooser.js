// Sources are explicit. A typed query searches the catalog, regardless of tab.
function sourceOptions() {
  const recent = [...new Set(app.visits.map((x) => x.place).reverse())];
  return {
    Recent: { items: recent, why: "Places you’ve logged, most recent first." },
    Saved: { items: app.saved, why: "Places you marked Want to Go or saved." },
    ...(app.theme !== "All"
      ? {
          [app.theme]: {
            items: suggestions(),
            why:
              "Your " +
              app.theme.toLowerCase() +
              " interest in Discover · North Harbor",
          },
        }
      : {}),
    Browse: {
      items: allKeys
        .filter((k) => types(k) !== "Cities")
        .sort((a, b) => titleOf(a).localeCompare(titleOf(b))),
      why: "All featured places, A–Z. Search to include cities.",
    },
  };
}
function matchPlaces(value) {
  const words = value.trim().toLowerCase().split(/\s+/);
  return allKeys
    .filter((k) => {
      const data = [
        titleOf(k),
        types(k),
        streets[k],
        locations[k].area,
        localPicks.includes(k) ? "local" : "",
      ]
        .join(" ")
        .toLowerCase();
      return words.every((word) => data.includes(word));
    })
    .sort(
      (a, b) =>
        Number(titleOf(b).toLowerCase().startsWith(words[0])) -
        Number(titleOf(a).toLowerCase().startsWith(words[0])),
    );
}
function chooser(mode) {
  return (
    '<section class="chooser" data-mode="' +
    mode +
    '"><input id="lookup" type="search" autocomplete="off" aria-label="Find places" placeholder="Search place, city or interest"><section class="sources"></section><section id="matches"></section></section>'
  );
}
const pickerSource = {};
function bindChooser(section) {
  const root = section.querySelector(".chooser");
  if (!root) return;
  const mode = root.dataset.mode,
    log = mode === "log",
    plan = mode === "plan";
  const chosen = plan ? app.selectedStops || [] : log ? [] : app.draft;
  const options = sourceOptions();
  let source = options[pickerSource[mode]]
    ? pickerSource[mode]
    : Object.keys(options).find((k) =>
        options[k].items.some((x) => !chosen.includes(x)),
      );
  let expanded = false;
  const field = root.querySelector("input"),
    tabs = root.querySelector(".sources"),
    results = root.querySelector("#matches");
  function showOptions() {
    const term = field.value.trim();
    tabs.hidden = !!term;
    tabs.innerHTML = Object.keys(options)
      .map(
        (s) =>
          '<button aria-pressed="' + (source === s) + '">' + s + "</button>",
      )
      .join("");
    const pool = term ? matchPlaces(term) : options[source].items;
    const available = pool.filter((x) => !chosen.includes(x));
    const display =
      log && !term && !expanded ? available.slice(0, 4) : available;
    const label = term
      ? available.length + " results · All places"
      : options[source].why;
    results.innerHTML =
      '<small class="reason">' +
      label +
      "</small>" +
      display
        .map((k) => {
          const meta = locations[k].type ? locations[k].area : streets[k];
          if (log)
            return (
              '<section class="logResult">' +
              jump(
                picture(k) +
                  "<span>" +
                  clean(titleOf(k)) +
                  "<small>" +
                  clean(types(k) + " · " + meta) +
                  "</small></span>",
                placeLink(k),
                "row",
              ) +
              action("Log", "log:" + k, "logHere") +
              "</section>"
            );
          const verb = "+";
          return action(
            picture(k) +
              "<span>" +
              clean(titleOf(k)) +
              "<small>" +
              clean(types(k) + " · " + meta) +
              "</small></span><b>" +
              verb +
              "</b>",
            (plan ? "pick:" : "add:") + k,
            "row candidate",
          );
        })
        .join("") +
      (available.length
        ? ""
        : "<p>" +
          (term
            ? "No other matches. Try a different name or city."
            : source === "Saved"
              ? "No more saved places. Save one in World or try Browse."
              : "No more places here. Try another list.") +
          "</p>") +
      (display.length < available.length
        ? action(
            "Show all " + available.length + " places",
            "expand",
            "secondary",
          )
        : "");
  }
  field.addEventListener("input", showOptions);
  tabs.onclick = (e) => {
    if (e.target.tagName === "BUTTON") {
      source = e.target.textContent;
      pickerSource[mode] = source;
      expanded = false;
      showOptions();
    }
  };
  results.onclick = (e) => {
    const button = e.target.closest('[data-do="expand"]');
    if (button) {
      e.stopPropagation();
      expanded = true;
      showOptions();
    }
  };
  showOptions();
}
function logHome() {
  const plan = app.walk ? app.plan || pathKeys : [];
  const done = app.walk?.logged || [];
  const next = plan.find((x) => !done.includes(x));
  return (
    header("Log a visit", "Privacy", "Only me") +
    (plan.length
      ? logPlan(plan, done) +
        (next
          ? primary("Log " + titleOf(next), "!log:" + next)
          : primary("Review this walk", "!finish"))
      : "") +
    '<section class="logLinks">' +
    jump(
      "<strong>" +
        (app.draft.length ? "Resume Odyssey" : "Connect stops") +
        "</strong><small>" +
        (app.draft.length
          ? app.draft.length + " in your draft"
          : "Choose up to 3") +
        "</small>",
      "Compose",
    ) +
    jump(
      "<strong>" +
        (app.walk ? "Your walk" : "Plan a walk") +
        "</strong><small>" +
        (app.walk ? "See progress" : "Choose a route") +
        "</small>",
      app.walk ? (app.walk.paused ? "Paused" : "Active") : "Adventure",
    ) +
    "</section>" +
    "<h2>" +
    (plan.length ? "Log another place" : "Where did you go?") +
    "</h2>" +
    chooser("log") +
    (!app.walk
      ? jump("Looking for ideas? Try a mystery walk →", "Mystery", "ideaLink")
      : "")
  );
}
