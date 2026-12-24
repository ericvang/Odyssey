const mapModes = {};
for (const mode of ["World", "Visited"]) {
  const saved = sessionView.maps?.[mode];
  if (!saved || !Number.isFinite(saved.zoom) || ![0, 1, 2].includes(saved.snap))
    continue;
  const ll = saved.center;
  if (Array.isArray(ll) && ll.length === 2 && ll.every(Number.isFinite))
    mapModes[mode] = saved;
}
let disposeWorld;
function visitedScreen() {
  return worldScreen(true);
}
function worldScreen(visited = false) {
  return (
    '<section class="globe">' +
    segment(
      [
        ["Explore World", "World"],
        ["My Visited", "Visited"],
      ],
      +visited,
    ) +
    '<section class="find"><input type="search" aria-label="Search map" placeholder="Search cities, places or interests"><button aria-label="Cancel search">Cancel</button></section><section class="suggest"></section><section class="chips"></section><section id="earth" aria-label="Place map"></section><button class="area">Search this area</button><button class="planet">Worldwide</button><button class="emptyMap" hidden>No places here · Zoom out</button><section class="tray"><button class="grip" aria-label="Resize place list"></button><section class="results"></section></section></section>'
  );
}
function mountWorld(mode, target) {
  const visited = mode === "Visited";
  const seen = new Set(
    app.visits.map((x) => x.place).filter((k) => locations[k]),
  );
  const state = (mapModes[mode] ??= {
    center:
      visited && locations[app.visits.at(-1)?.place]
        ? locations[app.visits.at(-1).place].ll
        : [47.611, -122.336],
    zoom: visited ? 13 : 14,
    filter: "All",
    snap: 1,
  });
  // A logged selection is no longer eligible for the "Unvisited Only" filter.
  if (state.pin && seen.has(state.pin) && state.filter === "Unvisited Only")
    state.filter = "All";
  if (allKeys.includes(target)) {
    Object.assign(state, {
      center: locations[target].ll,
      zoom: 13,
      filter: "All",
      pin: target,
      snap: 1,
    });
    history.replaceState(null, "", "#" + mode);
  }
  const el = document.querySelector(".globe");
  const $ = (s) => el.querySelector(s);
  const tray = $(".tray"),
    results = $(".results"),
    area = $(".area");
  const search = $(".find input"),
    suggest = $(".suggest");
  function dismiss() {
    el.classList.remove("searching");
    search.value = "";
    search.blur();
  }
  function matches() {
    el.classList.add("searching");
    const q = search.value.toLowerCase().trim();
    const options = allKeys.filter(
      (k) =>
        (!visited || seen.has(k)) &&
        [titleOf(k), types(k), streets[k], locations[k].area].some((text) =>
          text.toLowerCase().includes(q),
        ),
    );
    options.sort(
      (a, b) =>
        Number(titleOf(b).toLowerCase() === q) -
        Number(titleOf(a).toLowerCase() === q),
    );
    suggest.innerHTML =
      "<small>" +
      (q
        ? "Search results"
        : visited
          ? "Your places"
          : "Explore destinations") +
      "</small>" +
      options
        .slice(0, 25)
        .map((k) =>
          row(
            titleOf(k),
            types(k) + " · " + locations[k].area,
            "!find:" + k,
            k,
          ),
        )
        .join("") +
      (options.length
        ? ""
        : "<p>No matching places. Try a city or a category.</p>");
  }
  search.onfocus = search.oninput = matches;
  search.onkeydown = (e) => {
    if (e.key === "Escape") dismiss();
    if (e.key === "Enter") suggest.querySelector("button")?.click();
  };
  $(".find button").onclick = dismiss;
  suggest.onclick = (e) => {
    const key = e.target.closest("button")?.dataset.do.split(":")[1];
    if (!key) return;
    e.stopPropagation();
    dismiss();
    state.filter = "All";
    drawChips();
    select(key);
  };
  const map = L.map("earth", {
    attributionControl: false,
    zoomControl: false,
    minZoom: 1,
    maxZoom: 18,
    worldCopyJump: true,
    zoomAnimation: false,
  }).setView(state.center, state.zoom);
  L.control.zoom({ position: "topright" }).addTo(map);
  const tiles = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    { maxZoom: 18 },
  ).addTo(map);
  tiles.on("tileerror", () => el.classList.add("offline"));
  const markers = L.layerGroup().addTo(map);
  const order = revisitOrder();
  let timer,
    keysInView = [],
    last = map.getCenter();
  disposeWorld = () => {
    clearTimeout(timer);
    map.off("moveend");
    map.remove();
    disposeWorld = null;
  };
  const animated = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  function snap(n) {
    state.snap = n;
    tray.dataset.snap = n;
    $(".grip").setAttribute(
      "aria-label",
      ["Expand list", "Show full list", "Collapse list"][n],
    );
  }
  function setView(center, zoom) {
    map.setView(center, zoom, { animate: animated });
  }
  function eligible(k) {
    if (visited && !seen.has(k)) return false;
    const f = state.filter;
    return (
      f === "All" ||
      f === types(k) ||
      (f === "Trending" && locations[k].trending) ||
      (f === "Top Rated" && locations[k].score >= 9) ||
      (f === "Unvisited Only" && !seen.has(k)) ||
      (f === "Want to Go" && app.saved.includes(k))
    );
  }
  function drawChips() {
    const filters = [
      "All",
      "Trending",
      "Top Rated",
      ...(visited ? [] : ["Unvisited Only"]),
      "Want to Go",
      ...new Set(allKeys.map(types)),
    ];
    $(".chips").innerHTML = filters
      .map(
        (f) =>
          '<button aria-pressed="' +
          (f === state.filter) +
          '">' +
          f +
          "</button>",
      )
      .join("");
    $(".chips")
      .querySelector("[aria-pressed=true]")
      .scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  $(".chips").onclick = (e) => {
    if (e.target.tagName !== "BUTTON") return;
    state.filter = e.target.textContent;
    state.pin = null;
    drawChips();
    load();
  };
  function select(k) {
    resize(1);
    state.pin = k;
    const z = types(k) === "Cities" ? 11 : Math.max(15, map.getZoom());
    const animate = animated && map.getZoom() === z;
    map.setView(locations[k].ll, z, { animate });
    if (!animate) load();
    else list();
  }
  function cluster() {
    markers.clearLayers();
    const groups = [];
    for (const k of keysInView) {
      const pt = map.latLngToContainerPoint(locations[k].ll);
      const group = groups.find(
        (g) =>
          k !== state.pin &&
          g.items[0] !== state.pin &&
          map.getZoom() < 18 &&
          pt.distanceTo(g.pt) < 42,
      );
      if (group) group.items.push(k);
      else groups.push({ pt, items: [k] });
    }
    for (const { items } of groups) {
      const k = items.includes(state.pin) ? state.pin : items[0];
      const many = items.length > 1;
      const saved = app.saved.includes(k);
      const rank = order.indexOf(k) + 1;
      const label = many
        ? items.length
        : seen.has(k)
          ? rank
            ? "#" + rank
            : "✓"
          : saved
            ? "★"
            : categoryIcon(types(k));
      const style = many
        ? "group"
        : seen.has(k)
          ? "been"
          : saved
            ? "star"
            : "new";
      const marker = L.marker(locations[k].ll, {
        zIndexOffset: state.pin === k ? 1000 : 0,
        title: many ? items.length + " places" : titleOf(k),
        icon: L.divIcon({
          className: "spot " + style + (state.pin === k ? " focused" : ""),
          html: String(label),
          iconSize: [36, 36],
        }),
      }).addTo(markers);
      marker.on("click", () => {
        if (!many) return select(k);
        state.pin = null;
        const bounds = L.latLngBounds(items.map((x) => locations[x].ll));
        setView(
          bounds.getCenter(),
          Math.min(
            18,
            Math.max(
              map.getZoom() + 1,
              map.getBoundsZoom(bounds, false, [70, 70]),
            ),
          ),
        );
      });
    }
  }
  function preview(k) {
    const rank = order.indexOf(k) + 1;
    return (
      "<article>" +
      picture(k) +
      '<section><button class="close" aria-label="Close preview">×</button><h2>' +
      titleOf(k) +
      "</h2><small>" +
      types(k) +
      " · " +
      locations[k].area +
      "</small><small>" +
      locations[k].score +
      " / 10 sample" +
      (rank ? " · Your rank #" + rank : "") +
      "</small></section></article><footer>" +
      (seen.has(k)
        ? jump(
            rank ? "Re-rank / Edit" : "Rate visit",
            "Rating/" + k + "/" + mode,
            "primary",
          )
        : action("Log & Rank", "maplog:" + k, "primary")) +
      '<button class="bookmark">' +
      (app.saved.includes(k) ? "Saved ✓" : "Want to Go") +
      "</button></footer>"
    );
  }
  function list() {
    results.scrollTop = 0;
    results.innerHTML = state.pin
      ? preview(state.pin)
      : "<h2>" + keysInView.length + " places in view</h2>";
    if (!keysInView.length)
      results.innerHTML +=
        "<p>No places found here yet. Zoom out or try another filter.</p>";
    results.innerHTML +=
      '<small class="credit">Esri, HERE, Garmin, USGS, OpenStreetMap · Demo data</small>';
    const remaining = keysInView.filter((k) => k !== state.pin);
    const list = document.createElement("section");
    list.className = "windowList";
    results.append(list);
    list.style.height = remaining.length * 84 + "px";
    let previous = -1;
    function batch() {
      const first = Math.max(
        0,
        Math.floor((results.scrollTop - list.offsetTop) / 84) - 3,
      );
      if (previous === first) return;
      previous = first;
      list.style.paddingTop = first * 84 + "px";
      list.innerHTML = remaining
        .slice(first, first + 16)
        .map(
          (k) =>
            '<button class="row" data-key="' +
            k +
            '">' +
            picture(k) +
            "<span>" +
            titleOf(k) +
            "<small>" +
            types(k) +
            " · " +
            locations[k].area +
            "</small></span><b>" +
            locations[k].score +
            "</b></button>",
        )
        .join("");
    }
    results.onscroll = batch;
    batch();
  }
  function load() {
    clearTimeout(timer);
    last = map.getCenter();
    area.hidden = true;
    const bounds = map.getBounds();
    keysInView = allKeys.filter(
      (k) => eligible(k) && bounds.contains(locations[k].ll),
    );
    if (!keysInView.includes(state.pin)) state.pin = null;
    keysInView.sort((a, b) =>
      state.filter === "Top Rated"
        ? locations[b].score - locations[a].score
        : last.distanceTo(locations[a].ll) - last.distanceTo(locations[b].ll),
    );
    $(".emptyMap").hidden = !!keysInView.length;
    cluster();
    list();
  }
  function resize(n) {
    snap(n);
    if (n < 2) {
      map.invalidateSize({ pan: true, animate: false });
      load();
    }
  }
  const grip = $(".grip");
  let startY,
    dragged = false;
  grip.onpointerdown = (e) => {
    dragged = false;
    startY = e.clientY;
    grip.setPointerCapture(e.pointerId);
  };
  grip.onpointermove = (e) => {
    if (startY != null)
      tray.style.transform =
        "translateY(" +
        Math.max(-350, Math.min(350, e.clientY - startY)) +
        "px)";
  };
  grip.onpointerup = (e) => {
    const dy = e.clientY - startY;
    startY = null;
    tray.style.transform = "";
    dragged = Math.abs(dy) >= 14;
    if (dragged) resize(Math.max(0, Math.min(2, state.snap - Math.sign(dy))));
  };
  grip.onpointercancel = () => {
    startY = null;
    tray.style.transform = "";
  };
  grip.onclick = (e) => {
    if (!dragged || !e.detail) resize((state.snap + 1) % 3);
  };
  results.onclick = (e) => {
    const key = e.target.closest("[data-key]")?.dataset.key;
    if (key) {
      select(key);
    }
    if (e.target.closest(".close")) {
      state.pin = null;
      cluster();
      list();
    }
    if (e.target.closest(".bookmark")) {
      const k = state.pin;
      app.saved = app.saved.includes(k)
        ? app.saved.filter((x) => x !== k)
        : [k, ...app.saved];
      persistMobile();
      load();
    }
  };
  $(".planet").onclick = () => {
    state.pin = null;
    setView([21, 0], 1);
  };
  $(".emptyMap").onclick = () => {
    if (map.getZoom() > 1) map.zoomOut(2);
    else {
      state.filter = "All";
      drawChips();
      load();
    }
  };
  area.onclick = load;
  map.on("movestart", () => clearTimeout(timer));
  map.on("moveend", () => {
    state.center = [map.getCenter().lat, map.getCenter().lng];
    state.zoom = map.getZoom();
    area.hidden =
      map.latLngToContainerPoint(last).distanceTo(map.getSize().divideBy(2)) <
      65;
    clearTimeout(timer);
    results.innerHTML = '<section class="skeleton"></section>';
    timer = setTimeout(load, 300);
  });
  snap(state.snap);
  map.invalidateSize();
  drawChips();
  load();
}
function categoryIcon(category) {
  const path =
    {
      Coffee:
        "M4 5h13v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z M17 7h2a3 3 0 0 1 0 6h-2M4 22h14",
      Outdoors: "M2 19l8-14 5 9 3-5 5 10z M7 11l3 2 3-2",
      Culture: "M2 8l10-6 10 6z M5 11v8m7-8v8m7-8v8M2 22h20",
      Thrifting: "M8 4l-6 4 3 5 2-1v9h10v-9l2 1 3-5-6-4a4 4 0 0 1-8 0z",
      Food: "M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3q-5 4-4 11h4",
      Records: "M12 2a10 10 0 1 1-.01 0M12 9a3 3 0 1 1-.01 0",
    }[category] || "M12 22Q-3 7 12 2Q27 7 12 22M12 7a3 3 0 1 1-.01 0";
  return (
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="' +
    path +
    '"/></svg>'
  );
}
