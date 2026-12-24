const activityTabs = ["Following", "My Odysseys", "Ranks", "Saved"];
const activityState = {
  tab: [0, 1, 2, 3].includes(sessionView.tab) ? sessionView.tab : 0,
  offsets: [0, 0, 0, 0],
  compare: false,
};
function activityBody() {
  switch (activityState.tab) {
    case 1:
      return myOdysseysPanel();
    case 2:
      return circlePanel();
    case 3:
      return savedPanel();
    default:
      return followingFeed();
  }
}
function activity() {
  const pending = !app.accepted && !app.declined;
  const people =
    '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.7"/><path d="M2 20v-1a7 5 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 6.5M18 14q4 1 4 6"/></svg>';
  return (
    '<section class="activityHub"><header><h1>Odyssey</h1>' +
    jump(
      people +
        "Friends" +
        (pending ? '<i aria-label="Pending request"></i>' : ""),
      "Friends",
      "circleLink",
    ) +
    '</header><section class="rail" role="tablist" aria-label="Activity">' +
    activityTabs
      .map(
        (label, i) =>
          '<button id="activity' +
          i +
          '" role="tab" aria-controls="feed" data-index="' +
          i +
          '">' +
          label +
          "</button>",
      )
      .join("") +
    '<i></i></section><section class="activityPanel" id="feed" role="tabpanel"></section></section>'
  );
}
function bindActivity(section) {
  const panel = section.querySelector(".activityPanel");
  const rail = section.querySelector(".rail");
  const tabs = Array.from(rail.querySelectorAll("button"));
  const line = rail.querySelector("i");
  function render(direction = 0) {
    const i = activityState.tab;
    tabs.forEach((t, j) => {
      t.setAttribute("aria-selected", j === i);
      t.tabIndex = i === j ? 0 : -1;
    });
    line.style.width = tabs[i].offsetWidth + "px";
    line.style.transform = "translateX(" + tabs[i].offsetLeft + "px)";
    panel.setAttribute("aria-labelledby", tabs[i].id);
    panel.innerHTML = activityBody();
    panel.scrollTop = activityState.offsets[i];
    if (direction && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.animate(
        [
          { opacity: 0.5, transform: "translateX(" + direction * 14 + "px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 180, easing: "ease-out" },
      );
    }
  }
  function select(next) {
    const current = activityState.tab;
    if (next === current) {
      panel.scrollTop = 0;
      return;
    }
    if (next < 0 || next >= tabs.length) return;
    activityState.offsets[current] = panel.scrollTop;
    activityState.tab = next;
    render(Math.sign(next - current));
  }
  rail.onclick = (e) => {
    if (e.target.matches("button")) select(+e.target.dataset.index);
  };
  rail.onkeydown = (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    select((activityState.tab + d + tabs.length) % tabs.length);
    tabs[activityState.tab].focus();
  };
  let touch;
  panel.ontouchstart = (e) => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  };
  panel.ontouchend = (e) => {
    if (!touch) return;
    const end = e.changedTouches[0],
      dx = end.clientX - touch.clientX;
    if (
      Math.abs(dx) > 66 &&
      Math.abs(dx) > 2 * Math.abs(end.clientY - touch.clientY)
    )
      select(activityState.tab - Math.sign(dx));
    touch = null;
  };
  panel.onscroll = () => {
    if (section.isConnected)
      activityState.offsets[activityState.tab] = panel.scrollTop;
  };
  panel.addEventListener("click", (e) => {
    const a = e.target.closest(".compareToggle");
    if (activityState.tab !== 2 || !a) return;
    e.preventDefault();
    activityState.compare = a.hash === "#Picks/Mira";
    activityState.offsets[2] = 0;
    render(activityState.compare ? 1 : -1);
  });
  bindCircle(panel, render);
  render();
  return () => {
    activityState.offsets[activityState.tab] = panel.scrollTop;
    render();
  };
}
