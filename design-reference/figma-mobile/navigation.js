// Keep navigation per tab. This is disposable UI state, never account data.
const sessionKey = "odyssey.navigation.v1";
function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(sessionKey)) || {};
  } catch {
    return {};
  }
}
const sessionView = readSession();
let resettingView = false;
function clearView() {
  resettingView = true;
  try {
    sessionStorage.removeItem(sessionKey);
  } catch {
    /* Session state may be disabled. */
  }
}
function rememberView() {
  if (resettingView) return;
  try {
    sessionStorage.setItem(
      sessionKey,
      JSON.stringify({
        maps: mapModes,
        tab: activityState.tab,
        pages: [...listPages],
        sources: pickerSource,
      }),
    );
  } catch {
    /* Navigation still works within the open document. */
  }
}
addEventListener("pagehide", rememberView);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) rememberView();
});
function resolveRoute() {
  let route;
  try {
    route = decodeURIComponent(location.hash.slice(1)) || "Activity";
  } catch {
    route = "";
  }
  const requested = route;
  const [name, key] = route.split("/");
  const known =
    Object.hasOwn(flows, name) ||
    [
      "Rank",
      "Picks",
      "Duel",
      "Plan",
      "Place",
      "Visited",
      "Clue",
      "Visitor",
      "Insights",
    ].includes(name);
  if (!known) route = "Discover";
  if (
    [
      "Place",
      "Plan",
      "Rating",
      "Receipt",
      "Memory",
      "Stop rating",
      "Rank",
      "Duel",
    ].includes(name) &&
    (key || ["Place", "Plan", "Rank", "Duel"].includes(name)) &&
    !allKeys.includes(key)
  )
    route = "Search";
  if (["Active", "Paused"].includes(name))
    route = app.walk ? (app.walk.paused ? "Paused" : "Active") : "Log";
  if (name === "Summary" && !app.finished) route = "Log";
  if (["Route", "Profile"].includes(name) && (app.removed || app.blocked))
    route = "Friends";
  if (route !== requested) history.replaceState(null, "", "#" + route);
  return route;
}
// Keep the calling list, its query and scroll offset on the detail history entry.
// Browser Back still works independently of the in-app close button.
let incoming;
function enterDetail(target) {
  const current = decodeURIComponent(location.hash.slice(1)) || "Activity";
  const source = current.split("/")[0];
  const destinations = {
    Place: [
      "Log",
      "Compose",
      "Preview",
      "Active",
      "Paused",
      "Summary",
      "Discover",
      "Search",
      "Activity",
      "Route",
      "History",
      "Picks",
      "Saved",
      "Favorites",
      "Identity",
    ],
    Plan: ["Place"],
    Receipt: ["Log", "Place", "Gallery", "Stop", "Viewpoint", "Bookshop"],
    Profile: ["Activity", "Friends", "Route", "People search", "Place"],
    Passport: ["Settings", "Activity", "Preview"],
    Memory: ["Compose", "Preview"],
    "Stop rating": ["Compose", "Memory"],
    Route: ["Saved", "Activity", "Profile"],
    Compose: ["Summary", "Log", "Activity"],
    Adventure: ["Discover", "Log"],
    Mystery: ["Log", "Discover"],
  };
  const [name, sub] = target.split("/");
  if (!destinations[name]?.includes(source)) return;
  if (name === "Passport" && !["Outing", "Edit"].includes(sub)) return;
  const container = main.querySelector(".mobile");
  incoming = {
    target,
    current,
    offset: container?.scrollTop || 0,
    query: container?.querySelector("#lookup, #friendSearch")?.value,
    tab: activityState.tab,
    panelOffset: container?.querySelector(".activityPanel")?.scrollTop,
  };
  // The entry we are leaving already owns its own return destination.
  history.replaceState({ ...history.state, view: incoming }, "");
}
document.addEventListener(
  "click",
  (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (
      !link ||
      link.closest("nav") ||
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey
    )
      return;
    enterDetail(decodeURIComponent(link.hash.slice(1)));
  },
  true,
);
function bindReturn(route) {
  const pending = incoming;
  incoming = null;
  if (pending?.target === route) history.replaceState({ odyssey: pending }, "");
  const view = history.state?.view;
  if (view?.current === route) {
    // Restore once so a subsequent inline re-render cannot undo new input.
    const state = { ...history.state };
    delete state.view;
    history.replaceState(state, "");
    const field = main.querySelector("#lookup, #friendSearch");
    if (field && view.query) {
      field.value = view.query;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const el = main.querySelector(".mobile");
    if (el) el.scrollTop = view.offset;
    const panel = main.querySelector(".activityPanel");
    if (panel && view.panelOffset != null) panel.scrollTop = view.panelOffset;
  }
  const entry = history.state?.odyssey;
  if (!entry || entry.target !== route) return;
  const link = main.querySelector("header a");
  if (!link) return;
  link.href = "#" + entry.current;
  if (!["Done", "Close", "Cancel", "Exit"].includes(link.textContent))
    link.textContent = "‹ Back";
  link.onclick = (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    incoming = null;
    history.back();
  };
}
