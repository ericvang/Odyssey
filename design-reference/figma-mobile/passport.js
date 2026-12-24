const passportKey = "odyssey.passport.v1";
const personal = JSON.parse(localStorage.getItem(passportKey) || "null") || {
  name: "Alex Rivera",
  bio: "Walking the long way home. Always looking for a good bookstore and a window seat.",
  avatar: "alex",
  edits: {},
  messages: [],
};
const venues = {
  cups: [
    "Harbor Coffee",
    "The window seat is worth the wait. We shared a cardamom bun.",
  ],
  books: [
    "Alder Books",
    "Found a tiny field guide on the shelf beneath the stairs.",
  ],
  coast: ["Fern Lookout", "We made it just in time to watch the ferry cross."],
  lake: ["Mirror Lake", "First boat out. The whole inlet was still."],
  gallery: [
    "Quay Print House",
    "Tried the hand press and brought a print home.",
  ],
  marsh: ["West Marsh", "A quiet morning along the edge of the water."],
  espresso: ["Square Espresso", "The counter faces the market. Come early."],
  ridge: ["Cedar Ridge", "We stopped here to listen to the woods."],
  coffee: ["Ferry Lane Roasters", "Picked up beans for the weekend."],
};
const journeys = [
  ["Coffee to the coast", "cups books coast", 18, 69],
  ["First light on the lake", "lake marsh", 72, 23],
  ["In the stacks", "books coffee", 43, 48],
  ["Prints on the quay", "gallery espresso", 64, 64],
  ["Out on the ridge", "ridge marsh", 33, 18],
  ["Last ferry home", "coast cups", 85, 49],
  ["A quiet Sunday", "espresso books", 50, 79],
  ["West of the inlet", "marsh ridge", 12, 32],
  ["Market morning", "coffee gallery", 55, 27],
].map(([title, photos, x, y], id) => ({
  title,
  photos: photos.split(" "),
  x,
  y,
  id,
}));
const clean = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const picture = (key, cls = "") =>
  '<img class="' +
  cls +
  '" src="' +
  (key.startsWith("data:image/jpeg;base64,")
    ? clean(key)
    : "../photos/" + key + ".jpg") +
  '" alt="' +
  (venues[key]?.[0] || "Portrait") +
  '">';
const action = (text, key, cls = "") =>
  '<button type="button" class="' +
  cls +
  '" data-do="' +
  key +
  '">' +
  text +
  "</button>";
const jump = (text, key, cls = "") =>
  '<a class="' + cls + '" href="#' + key + '">' + text + "</a>";
const lock =
  '<span class="lock" aria-label="Only me"><svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="9" width="12" height="9" rx="2"/><path d="M6 9V6a4 4 0 0 1 8 0v3"/></svg></span>';
const passNav = pages.Passport.match(/<nav>.*?<\/nav>/s)[0].replace(
  'href="#Passport"',
  'class="on" href="#Passport"',
);
const baseMap =
  pages.World.match(/<svg class="routeMap".*?<\/svg>/s)[0]
    .split('<path d="M62 154')[0]
    .replace(
      /aria-label="[^"]*"/,
      'aria-label="Illustrated outing locations"',
    ) + "</svg>";
function savePersonal() {
  localStorage.setItem(passportKey, JSON.stringify(personal));
}
function renderPassport(route) {
  const [mode, screen = "Grid", index, context] = route.split("/");
  if (!["Passport", "Profile", "Visitor"].includes(mode)) return false;
  const owner = mode === "Passport",
    mira = mode === "Profile";
  const person = mira
    ? {
        name: "Mira Chen",
        bio: "Saturday walks, small galleries and very good coffee. North Harbor on foot.",
        avatar: "mira",
      }
    : personal;
  const visible = journeys
    .map((j) => ({
      ...j,
      cover: j.photos[0],
      private: !mira && [1, 4].includes(j.id),
      ...(!mira && personal.edits[j.id]),
    }))
    .filter((j) => owner || !j.private);
  const outing = visible.find((j) => j.id === Number(index));
  const go = (dest) => (location.hash = mode + "/" + dest);
  const back = () =>
    jump("‹ Back", mode + "/" + (context === "Map" ? "Map" : "Grid"));
  const header = (left, title, right = "") =>
    "<header>" +
    left +
    "<strong>" +
    clean(title) +
    "</strong>" +
    right +
    "</header>";
  const listing = (j, i) =>
    action(
      picture(j.cover) +
        "<span>" +
        clean(j.title) +
        "<small>" +
        j.photos.length +
        " stops · " +
        (j.private ? "Only me" : "Friends") +
        "</small></span>›",
      "open:" + j.id,
      "listing",
    );
  const stopContext =
    outing && outing.photos.includes(context) ? context : null;
  let html = "";
  if (screen === "Edit" && owner) {
    html =
      header(back(), "Edit profile") +
      '<form id="editPerson">' +
      picture(personal.avatar, "portrait") +
      '<label>Profile photo<input name="avatar" type="file" accept="image/*"></label><label>Name<input required maxlength="32" name="name" value="' +
      clean(personal.name) +
      '"></label><label>Bio<textarea rows="4" maxlength="160" name="bio">' +
      clean(personal.bio) +
      '</textarea></label><button class="primary full">Save changes</button></form>';
  } else if (screen === "Manage" && owner && outing) {
    html =
      header(jump("‹ Back", mode + "/Outing/" + index), "Edit Odyssey") +
      "<h1>" +
      outing.title +
      '</h1><form id="editTrip"><label>Cover photo</label><section class="choices">' +
      outing.photos
        .map(
          (key) =>
            '<button type="button" aria-pressed="' +
            (key === outing.cover) +
            '" data-do="cover:' +
            key +
            '">' +
            picture(key) +
            "</button>",
        )
        .join("") +
      '</section><label>Who can see this Odyssey?<select name="audience"><option value="friends">Friends</option><option value="private" ' +
      (outing.private ? "selected" : "") +
      '>Only me</option></select></label><button class="primary full">Save Odyssey</button></form>';
  } else if (screen === "Outing" && outing) {
    html =
      header(
        back(),
        person.name,
        owner ? jump("Edit", mode + "/Manage/" + index) : "",
      ) +
      picture(outing.cover, "cover") +
      "<h1>" +
      outing.title +
      "</h1><small>" +
      outing.photos.length +
      " stops · " +
      (outing.private ? "Only me" : "Friends") +
      '</small><section class="mapview">' +
      baseMap.replace(
        "</svg>",
        '<polyline points="' +
          outing.photos
            .map((_, i) => [(22 + i * 27) * 3.6, (72 - i * 21) * 2].join(","))
            .join(" ") +
          '" fill="none" stroke="#b54122" stroke-width="4"/></svg>',
      ) +
      outing.photos
        .map(
          (key, i) =>
            '<button class="pin" style="left:' +
            (22 + i * 27) +
            "%;top:" +
            (72 - i * 21) +
            '%" data-do="stop:' +
            key +
            '">' +
            (i + 1) +
            "</button>",
        )
        .join("") +
      "</section>" +
      outing.photos
        .map(
          (key, i) =>
            '<section class="stop" id="stop-' +
            key +
            '">' +
            picture(key) +
            "<h2>" +
            (i + 1) +
            " · " +
            venues[key][0] +
            "</h2><small>" +
            ["Worth a detour", "Plan a trip", "If nearby"][i] +
            "</small><p>" +
            venues[key][1] +
            "</p>" +
            (mira
              ? jump(
                  "Ask Mira about this stop",
                  mode + "/Chat/" + index + "/" + key,
                )
              : "") +
            "</section>",
        )
        .join("");
  } else if (screen === "Chat" && mira) {
    html =
      header(
        outing ? jump("‹ Back", "Profile/Outing/" + index) : back(),
        "Mira Chen",
      ) +
      '<small class="hint">Demo chat · Messages stay in this browser.</small>' +
      personal.messages
        .map(
          (m) =>
            '<section class="bubble">' +
            (m.place
              ? jump(
                  picture(m.place) + "<span>" + venues[m.place][0] + "</span>",
                  "Profile/Outing/" + m.id,
                  "listing",
                )
              : "") +
            "<p>" +
            clean(m.body) +
            "</p></section>",
        )
        .join("") +
      (stopContext
        ? "<small>Asking about " +
          venues[stopContext][0] +
          " · " +
          outing.title +
          "</small>"
        : "") +
      '<form class="chat"><input name="body" maxlength="600" required aria-label="Message" placeholder="Write a message"><button class="primary">Send</button></form>';
  } else {
    const map = screen === "Map";
    html =
      header(
        owner
          ? jump("Friends", "Friends")
          : jump("‹ Back", mira ? "Activity" : "Passport"),
        owner ? "Passport" : mira ? "Passport" : "Friend view",
        owner
          ? jump("Settings", "Settings")
          : mira
            ? jump("More", "Trust")
            : jump("Exit", "Passport"),
      ) +
      '<section class="identity">' +
      picture(person.avatar, "portrait") +
      "<section><h1>" +
      clean(person.name) +
      "</h1><small>" +
      (mira ? "@mirawalks" : "@harborwalker") +
      " · North Harbor</small></section></section><p>" +
      clean(person.bio) +
      '</p><section class="buttons">' +
      (owner
        ? jump("Edit profile", "Passport/Edit", "primary") +
          jump("View as friend", "Visitor")
        : mira
          ? jump("Message", "Profile/Chat", "primary") +
            jump("Friends", "Friends")
          : jump("Return to my Passport", "Passport", "primary")) +
      "</section>" +
      '<section class="tabs"><button data-do="grid" aria-pressed="' +
      !map +
      '">Odysseys</button><button data-do="map" aria-pressed="' +
      map +
      '">Map</button><span class="count">' +
      visible.length +
      " outings</span></section>" +
      (map
        ? '<section class="mapview">' +
          baseMap +
          visible
            .map(
              (j, i) =>
                '<button aria-label="' +
                j.title +
                '" class="pin" style="left:' +
                j.x +
                "%;top:" +
                j.y +
                '%" data-do="open:' +
                j.id +
                '">' +
                (i + 1) +
                "</button>",
            )
            .join("") +
          "</section>" +
          visible.map(listing).join("")
        : '<section class="gallery">' +
          visible
            .map(
              (j) =>
                '<button aria-label="' +
                j.title +
                (j.private ? " · Only me" : "") +
                '" data-do="open:' +
                j.id +
                '">' +
                picture(j.cover) +
                (j.private ? lock : "") +
                "</button>",
            )
            .join("") +
          "</section>") +
      (owner
        ? '<section class="buttons">' +
          jump("My visits", "History") +
          jump("Collections", "Collections") +
          jump("My year", "Year in places") +
          "</section>"
        : "");
  }
  main.innerHTML = '<section class="pass">' + html + "</section>" + passNav;
  const panel = main.querySelector(".pass");
  if (screen === "Chat") panel.scrollTop = panel.scrollHeight;
  panel.onclick = (e) => {
    const b = e.target.closest("[data-do]");
    if (!b) return;
    const [key, value] = b.dataset.do.split(":");
    if (key === "open") go("Outing/" + value + "/" + screen);
    if (key === "grid") go("Grid");
    if (key === "map") go("Map");
    if (key === "stop")
      document
        .getElementById("stop-" + value)
        ?.scrollIntoView({ block: "nearest" });
    if (key === "cover")
      panel
        .querySelectorAll(".choices button")
        .forEach((n) => n.setAttribute("aria-pressed", n === b));
  };
  panel.onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target,
      data = new FormData(form);
    const previous = JSON.stringify(personal);
    try {
      if (form.id === "editPerson" && owner) {
        const name = data.get("name").trim();
        if (!name) return form.elements.name.focus();
        const photo = data.get("avatar");
        if (photo.size) {
          const bitmap = await createImageBitmap(photo),
            canvas = document.createElement("canvas");
          canvas.width = canvas.height = 256;
          const size = Math.min(bitmap.width, bitmap.height);
          canvas
            .getContext("2d")
            .drawImage(
              bitmap,
              (bitmap.width - size) / 2,
              (bitmap.height - size) / 2,
              size,
              size,
              0,
              0,
              256,
              256,
            );
          bitmap.close();
          personal.avatar = canvas.toDataURL("image/jpeg", 0.82);
        }
        personal.name = name;
        personal.bio = data.get("bio").trim();
        savePersonal();
        go("Grid");
      } else if (form.id === "editTrip" && owner && outing) {
        personal.edits[index] = {
          cover: form
            .querySelector("[aria-pressed=true]")
            .dataset.do.split(":")[1],
          private: data.get("audience") === "private",
        };
        savePersonal();
        go("Outing/" + index);
      } else if (mira && screen === "Chat") {
        const body = data.get("body").trim();
        if (!body) return;
        personal.messages.push({ body, place: stopContext, id: index });
        savePersonal();
        renderPassport(route);
      }
    } catch {
      Object.assign(personal, JSON.parse(previous));
      form.insertAdjacentHTML(
        "beforeend",
        "<small>Could not save. Check the photo or available browser storage.</small>",
      );
    }
  };
  return true;
}
