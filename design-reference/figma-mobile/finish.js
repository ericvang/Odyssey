// Align navigation with the section that owns each screen.
const sections = {
  Activity: ["Activity", "Route", "Saved", "Empty feed", "Cheers"],
  Discover: [
    "Discover",
    "Search",
    "Culture",
    "Gallery",
    "Bookshop",
    "Viewpoint",
    "Place",
    "Stop",
    "Adventure",
    "Active",
    "Paused",
    "Summary",
    "Route preview",
    "Tracking",
    "Plan",
    "Mystery",
    "Second clue",
    "Reveal",
    "Lens",
    "No results",
    "Loading",
    "API failure",
    "Denied",
    "Permission",
    "First visit",
  ],
  Log: [
    "Log",
    "Rank",
    "Rating",
    "Receipt",
    "Revisit",
    "Memory",
    "Book memory",
    "Photo",
    "Stop rating",
    "Preview",
    "Compose",
    "Published",
    "Order",
  ],
  World: [
    "World",
    "Visited",
    "Filters",
    "Territory",
    "Empty world",
    "Partial connectivity",
  ],
};
function finishScreen(section, route, social) {
  section.dataset.screen = route;
  const tab = social
    ? "Activity"
    : Object.keys(sections).find((t) => sections[t].includes(route)) ||
      "Passport";
  const active = main.querySelector('nav a[href="#' + tab + '"]');
  active?.classList.add("current");
  active?.setAttribute("aria-current", "page");
  const icons = {
    search: "M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3",
    map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16",
    offline: "M2 2l20 20M3 9l2-1m4-2q7-2 12 3M6 13l3-2m6 0 3 2m-8 4 2-1 2 1",
    alert: "M12 3 2 21h20zM12 10v4m0 3v.5",
    plus: "M12 5v14M5 12h14",
    done: "M4 12l5 5L20 6",
    camera: "M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  };
  function glyph(id) {
    return (
      '<svg class="glyph" aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      icons[id] +
      '"/></svg>'
    );
  }
  const top = section.querySelector(":scope > header");
  const link = top?.querySelector("a");
  if (link && ["Map", "Only me"].includes(link.textContent))
    link.insertAdjacentHTML(
      "afterbegin",
      glyph(link.textContent === "Map" ? "map" : "lock"),
    );
  const status = {
    Offline: "offline",
    "Sync failure": "offline",
    "API failure": "offline",
    "Partial connectivity": "offline",
    Expired: "lock",
    Privacy: "lock",
    Denied: "lock",
    "No results": "search",
    Loading: "search",
    "Empty world": "map",
    "Delete account": "alert",
    "Delete visit": "alert",
  }[route];
  if (status)
    top?.insertAdjacentHTML(
      "afterend",
      '<span class="statusMark">' + glyph(status) + "</span>",
    );
  for (const search of section.querySelectorAll(
    '#lookup,:scope > input:not([id]),:scope > a[href="#Search"].secondary',
  )) {
    if (search.tagName === "A") {
      search.classList.add("searchBar");
      search.insertAdjacentHTML("afterbegin", glyph("search"));
    } else {
      const label = document.createElement("label");
      label.className = "searchBar";
      search.replaceWith(label);
      label.innerHTML = glyph("search");
      label.append(search);
      if (!search.id) {
        search.onkeydown = (e) => {
          if (e.key === "Enter") {
            storeQuery(search.value);
          }
        };
      }
    }
  }
  for (const button of section.querySelectorAll(
    '.row[data-do^="add:"],.row[data-do^="theme:"]',
  )) {
    const theme = button.dataset.do.startsWith("theme:");
    if (theme) {
      button.setAttribute(
        "aria-pressed",
        button.dataset.do === "theme:" + app.theme,
      );
      if (button.getAttribute("aria-pressed") === "false") continue;
    }
    button.querySelector("b").innerHTML = glyph(theme ? "done" : "plus");
  }
  const photo = section.querySelector("#photo");
  if (photo) {
    photo.parentNode.classList.add("photoPicker");
    photo.parentNode.insertAdjacentHTML("afterbegin", glyph("camera"));
  }
  if (route === "Receipt")
    top?.querySelector("h1").insertAdjacentHTML("afterbegin", glyph("done"));
}
let pendingQuery = "";
function storeQuery(value) {
  pendingQuery = value.trim();
  location.hash = "Search";
}

function settingsView() {
  return (
    header("Settings", "Passport", "Passport") +
    row(
      personal.name,
      "@" + (personal.handle || "harborwalker") + " · Edit profile",
      "Passport/Edit",
      personal.avatar,
      "person",
    ) +
    "<h2>Passport</h2>" +
    row(
      "Privacy and history",
      "Review visits and Odyssey audiences",
      "Privacy",
    ) +
    row("Connections", "Friendship and visibility", "Trust") +
    row("My interests", "Based on your logged visits", "Identity") +
    "<h2>On this device</h2>" +
    row("Offline visits", "Preview the sync queue", "Offline") +
    row("Sign out", "Return to the sign-in screen", "Sign in") +
    row("Reset demo", "Review what will be removed", "Delete account") +
    jump("Try onboarding", "Welcome", "secondary")
  );
}
function interestSummary() {
  const counts = new Map();
  for (const { place } of app.visits) {
    const category = types(place);
    if (!counts.has(category)) counts.set(category, []);
    counts.get(category).push(place);
  }
  const sorted = [...counts].sort((a, b) => b[1].length - a[1].length);
  return (
    header("My interests", "Settings", "Settings") +
    (sorted.length
      ? hero(sorted[0][1].at(-1)) +
        "<h2>Where you spend time</h2><small>" +
        app.visits.length +
        " visits · Only you</small>" +
        sorted
          .map(([category, places]) =>
            row(
              category,
              places.length +
                (places.length === 1 ? " visit" : " visits") +
                " · Latest at " +
                titleOf(places.at(-1)),
              placeLink(places.at(-1)),
              places.at(-1),
            ),
          )
          .join("") +
        primary("View visit history", "History")
      : "<h2>Start with a place you know</h2><p>Your interests will take shape as you log visits.</p>" +
        primary("Log a visit", "Log"))
  );
}
function photoLead(key, title, subtitle, to) {
  return jump(
    picture(key) +
      "<span><strong>" +
      clean(title) +
      "</strong><small>" +
      clean(subtitle) +
      "</small></span><b aria-hidden='true'>→</b>",
    to,
    "photoLead",
  );
}
function startView() {
  return (
    header("Odyssey") +
    photoLead(
      "coast",
      "Explore your surroundings",
      "Find a place to start",
      "Discover",
    ) +
    "<h2>Make a day of it.</h2><p>Find a stop, follow a friend’s route, and keep the places you’d go back to in your Passport.</p>" +
    primary("Create my Passport", "Account") +
    jump("I have an account", "Sign in", "secondary")
  );
}
function logPlan(plan, done) {
  return jump(
    "<span><strong>" +
      (app.walk.paused ? "Paused walk" : "Your walk") +
      "</strong><small>" +
      done.length +
      " of " +
      plan.length +
      " stops logged</small></span><b>›</b><section>" +
      plan
        .map(
          (k) =>
            '<small class="' +
            (done.includes(k) ? "reached" : "") +
            '">' +
            titleOf(k) +
            "</small>",
        )
        .join("") +
      "</section>",
    app.walk.paused ? "Paused" : "Active",
    "walkProgress",
  );
}
