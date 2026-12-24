const circleState = {
  mine: false,
  sample: true,
  city: "All cities",
  category: "All activities",
  place: null,
  person: null,
  scroll: 0,
};
const miraPicks = {
  cups: "The window seat and a warm cardamom bun.",
  gallery: "Pull your own print on the hand press.",
  books: "Start under the stairs for field guides.",
};
// Stable, synthetic shared lists for exercising large-circle navigation offline.
function sampleCircle() {
  const first =
    "Kai Ava Ben Lucia Jin Amara Leo June Miles Yuki Noah Nina Maya Liam Omar Priya Ella Finn Ravi Sofia".split(
      " ",
    );
  const last = "Tan Silva Park Diaz Lee Adams Shah Nguyen Sato Jones".split(
    " ",
  );
  const places = [...keys, ...allKeys.filter((k) => k.startsWith("site"))];
  let seed = 7231;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: 200 }, (_, i) => {
    const picks = places
      .map((k, j) => ({
        k,
        value:
          random() +
          0.28 * Math.cos(j * 3.3) +
          (k === "cups" || k === "books" ? 0.14 : 0),
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4 + Math.floor(random() * 9))
      .map((x) => x.k);
    return {
      id: "demo" + i,
      name: first[i % 20] + " " + last[Math.floor(i / 20)],
      picks,
    };
  });
}
let demoCircle;
function circleMembers() {
  const members = [];
  if (!app.blocked && !app.removed)
    members.push({
      id: "mira",
      name: "Mira Chen",
      picks: Object.keys(miraPicks),
    });
  if (app.accepted)
    members.push({
      id: "sam",
      name: "Sam Rivera",
      picks: ["books", "coast", "cups", "vinyl"],
    });
  if (circleState.sample)
    members.push(
      ...(demoCircle ??= sampleCircle()).slice(0, 200 - members.length),
    );
  return members;
}
function aggregatePicks(members) {
  const groups = new Map();
  for (const member of members) {
    const picks = [...new Set(member.picks)];
    picks.forEach((k, i) => {
      if (!groups.has(k)) groups.set(k, { k, votes: [], sum: 0 });
      const group = groups.get(k);
      group.sum += 1 - i / Math.max(1, picks.length - 1);
      group.votes.push({ member, rank: i + 1 });
    });
  }
  // Two mid-list votes dampen single-review outliers.
  return [...groups.values()]
    .map((g) => ({ ...g, score: (1 + g.sum) / (2 + g.votes.length) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.votes.length - a.votes.length ||
        a.k.localeCompare(b.k),
    );
}
function circleFilter(key, options) {
  return (
    '<select aria-label="' +
    options[0] +
    '" data-filter="' +
    key +
    '">' +
    options
      .map(
        (v) =>
          "<option " +
          (v === circleState[key] ? "selected" : "") +
          ">" +
          clean(v) +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
function circlePanel() {
  const s = circleState;
  const controls =
    '<section class="rankMode">' +
    ["My Circle", "My Rankings"]
      .map(
        (label, i) =>
          '<button data-circle="mode:' +
          i +
          '" aria-pressed="' +
          (+s.mine === i) +
          '">' +
          label +
          "</button>",
      )
      .join("") +
    "</section>";
  if (s.mine) return controls + picksPage(activityState.compare, true);
  const members = circleMembers();
  const groups = aggregatePicks(members);
  const unique = (fn) => [...new Set(groups.map((g) => fn(g.k)))].sort();
  const city = (k) => locations[k].area;
  const cities = ["All cities", ...unique(city)],
    categories = ["All activities", ...unique(types)];
  if (!cities.includes(s.city)) s.city = cities[0];
  if (!categories.includes(s.category)) s.category = categories[0];
  const matches = (k) =>
    (s.city === cities[0] || city(k) === s.city) &&
    (s.category === categories[0] || types(k) === s.category);
  const list = groups.filter((g) => matches(g.k));
  const mine = revisitOrder().filter(matches);
  const personal = (k) =>
    mine.includes(k) ? "You #" + (mine.indexOf(k) + 1) : "Unranked";
  const selected = list.find((g) => g.k === s.place);
  const person = selected?.votes.find((v) => v.member.id === s.person)?.member;
  const back =
    '<button class="rankBack" data-circle="back">‹ &nbsp; ' +
    (person ? titleOf(selected.k) : "Circle rankings") +
    "</button>";
  if (person)
    return (
      controls +
      back +
      "<h2>" +
      person.name +
      " & you</h2><small>Shared picks · " +
      s.city +
      " · " +
      s.category +
      "</small>" +
      person.picks
        .filter(matches)
        .map((k, i) =>
          row(
            "#" + (i + 1) + "  " + titleOf(k),
            personal(k) + " · " + types(k),
            placeLink(k),
            k,
          ),
        )
        .join("") +
      (person.id === "mira"
        ? jump("Message Mira", "Profile/Chat", "secondary")
        : "")
    );
  if (selected) {
    const { k, votes } = selected;
    const sorted = votes.slice().sort((a, b) => a.rank - b.rank);
    return (
      controls +
      back +
      row(
        titleOf(k),
        "Circle #" + (list.indexOf(selected) + 1) + " · " + personal(k),
        "World/" + k,
        k,
      ) +
      "<h2>Ranked by " +
      votes.length +
      (votes.length === 1 ? " friend" : " friends") +
      '</h2><small>Tap a friend to compare. Numbers show their overall ranks.</small><input id="rankSearch" placeholder="Find a friend" aria-label="Find a friend">' +
      sorted
        .map(
          ({ member: m, rank }) =>
            '<button class="voter" data-circle="person:' +
            m.id +
            '">' +
            (m.id === "mira"
              ? picture("mira")
              : "<b>" +
                m.name
                  .split(" ")
                  .map((x) => x[0])
                  .join("") +
                "</b>") +
            "<span>" +
            m.name +
            "</span>#" +
            rank +
            " &nbsp; ›</button>",
        )
        .join("") +
      '<p hidden id="noVoters">No matching friends.</p>'
    );
  }
  return (
    controls +
    '<section class="rankFilters">' +
    circleFilter("city", cities) +
    circleFilter("category", categories) +
    "</section>" +
    '<section class="rankMeta"><strong>' +
    list.length +
    ' places</strong><button data-circle="sample">' +
    (s.sample ? "200 friends · Demo" : "Connections only") +
    " ⇄</button></section>" +
    (list.length
      ? list
          .map(
            ({ k, votes }, i) =>
              '<button class="consensus" data-circle="place:' +
              k +
              '"><em>' +
              (i + 1) +
              "</em>" +
              picture(k) +
              "<span>" +
              titleOf(k) +
              "<small>" +
              types(k) +
              " · " +
              city(k) +
              "</small><small>" +
              votes.length +
              (votes.length === 1 ? " friend" : " friends") +
              " ranked</small></span>" +
              (mine.includes(k)
                ? "<b>" + personal(k) + "</b>"
                : '<i aria-hidden="true">›</i>') +
              "</button>",
          )
          .join("")
      : "<p>No shared rankings here yet.</p>" +
        jump("Find friends", "Friends", "secondary")) +
    '<details class="rankMethod"><summary>How circle rankings work</summary><p>Each friend contributes once per place. Higher positions on their shared list count more. We average relative positions with two midpoint votes to soften small samples. Filters narrow the list. Your private ranks are shown separately.</p></details>'
  );
}
function bindCircle(panel, render) {
  const s = circleState;
  function refresh(offset = 0) {
    activityState.offsets[2] = offset;
    render();
  }
  panel.addEventListener("change", (e) => {
    const field = e.target.dataset.filter;
    if (!field) return;
    s[field] = e.target.value;
    refresh();
  });
  panel.addEventListener("input", (e) => {
    if (e.target.id !== "rankSearch") return;
    const q = e.target.value.toLowerCase().trim();
    for (const button of panel.querySelectorAll(".voter"))
      button.hidden = !button
        .querySelector("span")
        .textContent.toLowerCase()
        .includes(q);
    panel.querySelector("#noVoters").hidden = !!panel.querySelector(
      ".voter:not([hidden])",
    );
  });
  panel.addEventListener("click", (e) => {
    const button = e.target.closest("[data-circle]");
    if (!button) return;
    const [cmd, v] = button.dataset.circle.split(":");
    if (cmd === "mode") {
      s.mine = v === "1";
      activityState.compare = false;
      s.place = s.person = null;
    }
    if (cmd === "sample") s.sample = !s.sample;
    if (cmd === "place") {
      s.scroll = panel.scrollTop;
      s.place = v;
    }
    if (cmd === "person") {
      s.peopleScroll = panel.scrollTop;
      s.person = v;
    }
    if (cmd === "back") {
      if (s.person) {
        s.person = null;
        return refresh(s.peopleScroll);
      }
      s.place = null;
      return refresh(s.scroll);
    }
    refresh();
  });
}
