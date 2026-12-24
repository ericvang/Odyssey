// One ordered list drives thumbnails, stop pins, and the Passport map.
// Use the same geographic projection and basemap as World.
function routeGeometry(coordinates) {
  const width = 352,
    height = 206;
  let zoom = 16,
    points,
    bounds;
  do {
    points = coordinates.map((ll) =>
      L.CRS.EPSG3857.latLngToPoint(L.latLng(ll), zoom),
    );
    bounds = L.bounds(points);
    const size = bounds.getSize();
    if ((size.x <= width - 76 && size.y <= height - 76) || zoom === 0) break;
    zoom--;
  } while (true);
  const corner = bounds
    .getCenter()
    .subtract([width / 2, height / 2])
    .round();
  const dots = points.map((p) => p.subtract(corner).round());
  const labels = [];
  for (const dot of dots) {
    // Separate coincident pins while keeping the actual coordinate anchored.
    let best = dot;
    search: for (let radius = 0; radius < 400; radius += 8) {
      for (let angle = 0; angle < 2 * Math.PI; angle += Math.PI / 12) {
        const pt = dot
          .add([Math.cos(angle) * radius, Math.sin(angle) * radius])
          .round();
        if (pt.x < 21 || pt.x > width - 21 || pt.y < 21 || pt.y > height - 29)
          continue;
        if (labels.every((other) => pt.distanceTo(other) >= 40)) {
          best = pt;
          break search;
        }
      }
    }
    labels.push(best);
  }
  return { width, height, zoom, corner, dots, labels };
}
function mapGraphic(view, drawLine, mini = false) {
  const { width, height, zoom, corner, dots, labels } = view;
  const tiles = [];
  for (let x = Math.floor(corner.x / 256); x * 256 < corner.x + width; x++) {
    for (let y = Math.floor(corner.y / 256); y * 256 < corner.y + height; y++) {
      if (y < 0 || y >= 2 ** zoom) continue;
      const tileX = (x + 2 ** zoom) % 2 ** zoom;
      tiles.push(
        `<image x="${x * 256 - corner.x}" y="${y * 256 - corner.y}" width="256" height="256" href="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${zoom}/${y}/${tileX}"/>`,
      );
    }
  }
  const path = dots.map((p) => p.x + "," + p.y).join(" ");
  return `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true" class="itinerary"><rect width="100%" height="100%" fill="#e9edf0"/>${tiles.join("")}
 ${drawLine && dots.length > 1 ? `<polyline points="${path}" fill="none" stroke="white" stroke-width="7"/><polyline points="${path}" fill="none" stroke="#dc4616" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>` : ""}
 ${dots.map(({ x, y }, i) => `<line x1="${x}" y1="${y}" x2="${mini ? x : labels[i].x}" y2="${mini ? y : labels[i].y}" stroke="#171719"/><circle cx="${x}" cy="${y}" r="${mini ? 12 : 4}" stroke="white" stroke-width="2" fill="#df481c"/>`).join("")}
 ${mini ? "" : '<text x="347" y="201" text-anchor="end" font-size="10" paint-order="stroke" stroke="white" stroke-width="3">Esri · HERE · Garmin · USGS · OpenStreetMap</text>'}</svg>`;
}
function itineraryMap(
  items,
  { trips, cmd = "place", active, origin, mini = false, drawLine = true } = {},
) {
  if (!items.length) return "";
  const coords = items.map((k) => locations[k].ll);
  if (origin) coords.unshift(origin.ll);
  const geometry = routeGeometry(coords);
  const graphic = mapGraphic(geometry, drawLine, mini);
  if (mini) return graphic;
  const pins = geometry.labels
    .map(({ x, y }, i) => {
      const style =
        'style="left:' +
        (100 * x) / geometry.width +
        "%;top:" +
        (100 * y) / geometry.height +
        '%"';
      if (origin && i === 0)
        return (
          '<span class="departure" ' + style + ' aria-label="Start"></span>'
        );
      const n = origin ? i - 1 : i,
        k = items[n];
      const id = trips ? trips[n].id : k;
      return (
        "<button " +
        style +
        ' aria-label="' +
        clean(trips ? trips[n].title : titleOf(k)) +
        '" class="pin ' +
        (k === active ? "active" : "") +
        '" data-do="' +
        cmd +
        ":" +
        id +
        '">' +
        (n + 1) +
        "</button>"
      );
    })
    .join("");
  return '<section class="atlas mapview">' + graphic + pins + "</section>";
}
function atlas(items, link = true, active = "", big = false) {
  return itineraryMap(items, {
    drawLine: link,
    active,
    cmd: big ? "pin" : "place",
  });
}
function directionLink(items) {
  if (items.some((k) => !locations[k].type || types(k) === "Cities"))
    return '<small class="mapKey">Sample stops · Lines show order only</small>';
  if (items.slice(1).some((k, i) => walkMinutes(k, items[i]) > 90))
    return '<small class="mapKey">Stop order · Long distances between places</small>';
  const coords = items.map((k) => locations[k].ll.join(","));
  const params = new URLSearchParams({
    api: 1,
    travelmode: "walking",
    destination: coords.at(-1),
  });
  if (coords.length > 1) params.set("origin", coords[0]);
  if (coords.length > 2) params.set("waypoints", coords.slice(1, -1).join("|"));
  return (
    '<a class="mapKey" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?' +
    clean(params.toString()) +
    '">Walking directions in Google Maps ↗</a>'
  );
}
