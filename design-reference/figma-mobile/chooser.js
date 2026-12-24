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
const pickerSource = { ...sessionView.sources };
function bindChooser(section) {
  const root = section.querySelector(".chooser");
  for (const btn of section.querySelectorAll(".planned button"))
    btn.setAttribute(
      "aria-label",
      (btn.textContent === "↑" ? "Move up " : "Remove ") +
        titleOf(btn.dataset.do.split(":")[1]),
    );
  if (!root) return;
  const mode = root.dataset.mode,
    log = mode === "log",
    plan = mode === "plan";
  const chosen = plan ? app.selectedStops || [] : log ? [] : app.draft;
  const from = chosen.at(-1);
  const nearby =
    from && plan
      ? {
          Nearby: {
            items: allKeys
              .filter(
                (x) => types(x) !== "Cities" && walkMinutes(x, from) <= 45,
              )
              .sort((a, b) => walkMinutes(a, from) - walkMinutes(b, from)),
            why:
              "Within about 45 min on foot from " +
              titleOf(from) +
              ", closest first.",
          },
        }
      : {};
  const options = { ...nearby, ...sourceOptions() };
  if (plan && !from && app.theme !== "All" && !options[pickerSource.plan])
    pickerSource.plan = app.theme;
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
    const available = pool.filter(
      (x) =>
        !chosen.includes(x) && (!plan || !from || walkMinutes(x, from) <= 45),
    );
    const display =
      log && !term && !expanded ? available.slice(0, 4) : available;
    const label = term
      ? available.length +
        (plan && from
          ? " results within walking range"
          : " results · All places")
      : options[source].why +
        (plan && from && source !== "Nearby"
          ? " Within about 45 min of " + titleOf(from) + "."
          : "");
    results.innerHTML =
      '<small class="reason">' +
      label +
      "</small>" +
      display
        .map((k) => {
          const meta =
            plan && from
              ? "~" + walkMinutes(k, from) + " min"
              : locations[k].type
                ? locations[k].area
                : streets[k];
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
          (plan && from
            ? "Nothing else here within 45 minutes. Try another list or change the previous stop."
            : term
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
    (app.finished && !app.finished.imported
      ? row(
          "Review completed walk",
          app.finished.stops.map(titleOf).join(" → "),
          "Summary",
        )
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
        (app.walk ? "See progress" : "Pick your stops") +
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

// Distances are estimates for this map, never a user's GPS location.
const harborStart = [47.611, -122.336];
function walkMinutes(k, from) {
  const meters = L.latLng(from ? locations[from].ll : harborStart).distanceTo(
    locations[k].ll,
  );
  return Math.max(1, Math.ceil(meters / 70));
}
function walkPlanner() {
  const stops = app.selectedStops || [];
  const active = app.walk;
  if (active)
    return (
      header("Your walk", "Discover", "Close") +
      logPlan(app.plan, active.logged || []) +
      primary("Continue walk", active.paused ? "Paused" : "Active")
    );
  return (
    header("Plan a walk", "Discover", "Close") +
    (stops.length
      ? '<section class="planned">' +
        stops
          .map(
            (x, i) =>
              "<section><b>" +
              (i + 1) +
              "</b><span>" +
              titleOf(x) +
              "<small>" +
              (i
                ? "About " +
                  walkMinutes(x, stops[i - 1]) +
                  " min from previous stop"
                : streets[x] + " · Start here") +
              "</small></span>" +
              (i ? action("↑", "movePick:" + x) : "") +
              action("×", "dropPick:" + x) +
              "</section>",
          )
          .join("") +
        "</section>" +
        primary(
          "Start walk · " +
            stops.length +
            (stops.length === 1 ? " stop" : " stops"),
          "!start",
        ) +
        "<small>Times are rough estimates between stops.</small>"
      : "<h2>Where do you want to start?</h2><p>Pick up to three stops in walking order. You can change the order before you start.</p>") +
    (stops.length < 3 ? chooser("plan") : "") +
    (!stops.length ? jump("Surprise me instead", "Mystery", "secondary") : "")
  );
}
