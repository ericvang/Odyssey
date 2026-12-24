// Window the expensive part of each list, especially map tiles and pin layout.
// Privacy and sorting must be applied before slicing.
const listPages = new Map(
  Array.isArray(sessionView.pages)
    ? sessionView.pages.filter(
        (row) => Array.isArray(row) && Number.isInteger(row[1]) && row[1] >= 0,
      )
    : [],
);
function pageSlice(key, source, size = 24, newestLast = false) {
  const count = source.length;
  const last = Math.max(0, Math.ceil(count / size) - 1);
  const page = Math.min(listPages.get(key) || 0, last);
  const start = page * size;
  const end = Math.min(count, start + size);
  const items = newestLast
    ? source.slice(count - end, count - start).reverse()
    : source.slice(start, end);
  const button = (label, n) =>
    `<button type="button" data-page="${key}" data-to="${n}" ${n < 0 || n > last ? "disabled" : ""}>${label}</button>`;
  const controls = last
    ? `<section class="listPages" aria-label="Browse entries">${button("‹ Newer", page - 1)}<span>${start + 1}–${end} of ${count}</span>${button("Older ›", page + 1)}</section>`
    : "";
  return { items, controls };
}
function pagedRows(key, source, render, size, newestLast) {
  const { items, controls } = pageSlice(key, source, size, newestLast);
  return items.map(render).join("") + controls;
}
document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-page]");
  if (!button || button.disabled) return;
  const { page, to } = button.dataset;
  listPages.set(page, Number(to));
  if (button.closest(".activityPanel"))
    activityState.offsets[activityState.tab] = 0;
  if (button.closest(".pass")) scrollPositions.delete(page);
  show();
  const panel =
    main.querySelector(".activityPanel,.pass") || main.querySelector(".mobile");
  if (page !== "chat") panel.scrollTop = 0;
  panel.tabIndex = -1;
  panel.focus({ preventScroll: true });
});
