// North Harbor is a fictional neighborhood positioned over Seattle for this demo.
const locations = {};
function extendCatalog() {
  const local = {
    cups: [47.605, -122.339],
    books: [47.61, -122.341],
    coast: [47.615, -122.351],
    lake: [47.635, -122.335],
    gallery: [47.609, -122.333],
    marsh: [47.647, -122.31],
    espresso: [47.613, -122.338],
    ridge: [47.627, -122.321],
    coffee: [47.602, -122.331],
    thrift: [47.615, -122.325],
    swap: [47.607, -122.32],
    vinyl: [47.619, -122.329],
    press: [47.608, -122.328],
  };
  for (const [k, ll] of Object.entries(local))
    locations[k] = { ll, area: "North Harbor" };
  function add(k, name, area, lat, lng, type, photo) {
    venues[k] = [name, "Explore " + name + " in " + area + "."];
    streets[k] = area;
    locations[k] = { ll: [lat, lng], area, type, photo };
  }
  cities.forEach(([name, country, lat, lng], i) =>
    add("city" + i, name, country, lat, lng, "Cities"),
  );
  const destinations = [
    ["Ueno Park", "Tokyo", 35.7156, 139.7745, "Outdoors", "ridge"],
    ["Meiji Jingu", "Tokyo", 35.6764, 139.6993, "Landmarks"],
    ["Yoyogi Park", "Tokyo", 35.6717, 139.6949, "Outdoors", "ridge"],
    ["Shimokitazawa", "Tokyo", 35.6615, 139.6669, "Thrifting", "thrift"],
    ["Kappabashi", "Tokyo", 35.7145, 139.7884, "Shopping"],
    ["Shinjuku Golden Gai", "Tokyo", 35.6941, 139.7048, "Nightlife"],
    ["Tsukiji Outer Market", "Tokyo", 35.6655, 139.7707, "Food"],
    ["Musée d’Orsay", "Paris", 48.86, 2.3266, "Culture", "gallery"],
    ["Jardin du Luxembourg", "Paris", 48.8462, 2.3372, "Outdoors", "ridge"],
    ["Tate Modern", "London", 51.5076, -0.0994, "Culture", "gallery"],
    ["Borough Market", "London", 51.5055, -0.091, "Food"],
    ["Central Park", "New York", 40.7829, -73.9654, "Outdoors", "lake"],
    ["The Met", "New York", 40.7794, -73.963, "Culture", "gallery"],
    ["Pike Place Market", "Seattle", 47.6094, -122.3417, "Food"],
    ["Seattle Art Museum", "Seattle", 47.6073, -122.3381, "Culture", "gallery"],
    [
      "Olympic Sculpture Park",
      "Seattle",
      47.6165,
      -122.3553,
      "Outdoors",
      "coast",
    ],
  ];
  destinations.forEach((d, i) => add("site" + i, ...d));
  Object.values(locations).forEach((place, i) => {
    place.score = (7.1 + ((i * 17 + 13) % 28) / 10).toFixed(1);
    place.trending = i % 4 === 0;
  });
  return Object.keys(locations);
}
function destinationImage(k, cls) {
  const {
    photo,
    ll: [lat, lng],
  } = locations[k];
  if (photo)
    return picture(photo, cls).replace(
      /alt="[^"]*"/,
      'alt="' + clean(titleOf(k)) + '"',
    );
  const x = Math.floor(((lng + 180) / 360) * 4096);
  const y = Math.floor(
    ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * 4096,
  );
  return (
    '<img loading="lazy" class="' +
    cls +
    '" src="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/12/' +
    y +
    "/" +
    x +
    '" onerror="this.onerror=null;this.src=\'../photos/coast.jpg\'" alt="' +
    clean(titleOf(k)) +
    '">'
  );
}
