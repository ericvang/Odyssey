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
    Route: ["Saved", "Activity"],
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
    prior: history.state?.odyssey,
  };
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
let returning;
function bindReturn(route) {
  const pending = incoming;
  incoming = null;
  if (pending?.target === route) history.replaceState({ odyssey: pending }, "");
  if (returning?.current === route) {
    history.replaceState({ odyssey: returning.prior }, "");
    const field = main.querySelector("#lookup, #friendSearch");
    if (field && returning.query) {
      field.value = returning.query;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const el = main.querySelector(".mobile");
    if (el) el.scrollTop = returning.offset;
  }
  returning = null;
  const entry = history.state?.odyssey;
  if (!entry || entry.target !== route) return;
  const link = main.querySelector("header a");
  if (!link) return;
  link.href = "#" + entry.current;
  if (!["Done", "Close", "Cancel", "Exit"].includes(link.textContent))
    link.textContent = "‹ Back";
  link.onclick = () => {
    returning = entry;
  };
}
