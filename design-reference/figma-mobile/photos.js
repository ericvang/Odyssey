function quickPhoto(key, draft = false, compact = false) {
  const src = draft ? app.notes[key]?.photo : app.placePhotos?.[key];
  const caption = src ? "Replace" : "Add photo";
  const camera =
    '<svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle cx="12" cy="13" r="4"/></svg>';
  return (
    '<section class="quickPhoto ' +
    (compact ? "compact" : "") +
    '" data-photo="' +
    key +
    '" data-scope="' +
    (draft ? "draft" : "private") +
    '">' +
    picture(src || key) +
    '<section class="photoTools"><label>' +
    camera +
    caption +
    '<input type="file" accept="image/*" aria-label="' +
    caption +
    " for " +
    titleOf(key) +
    '"></label>' +
    (src
      ? '<button type="button" data-remove aria-label="Remove photo for ' +
        titleOf(key) +
        '">×</button>'
      : "") +
    "</section>" +
    (draft && !src && app.placePhotos?.[key]
      ? '<button class="reuse" type="button" data-reuse>' +
        picture(app.placePhotos[key]) +
        "Use my photo</button>"
      : "") +
    '<small role="status">' +
    (src ? (draft ? "Added to draft" : "Only you") : "") +
    "</small></section>"
  );
}
async function readPhoto(file) {
  const bmp = await createImageBitmap(file);
  try {
    const c = document.createElement("canvas");
    const scale = Math.min(1, 960 / Math.max(bmp.width, bmp.height));
    c.width = Math.max(1, Math.round(bmp.width * scale));
    c.height = Math.max(1, Math.round(bmp.height * scale));
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return storeCanvas(c, 0.77);
  } finally {
    bmp.close();
  }
}
function bindPhotos(section, save) {
  async function update(box, file, reuse = false) {
    const { photo: key, scope } = box.dataset;
    const draft = scope === "draft";
    const status = box.querySelector("small");
    const input = box.querySelector("input");
    if (input.disabled) return;
    input.disabled = true;
    status.textContent = file ? "Adding…" : "Removing…";
    try {
      const url = reuse
        ? app.placePhotos[key]
        : file
          ? await readPhoto(file)
          : null;
      if (!box.isConnected) return discardUnused(url);
      const record = draft ? (app.notes[key] ??= {}) : (app.placePhotos ??= {});
      const prop = draft ? "photo" : key;
      const before = record[prop];
      if (url) record[prop] = url;
      else delete record[prop];
      try {
        if (!save()) throw Error("Save failed");
      } catch (error) {
        if (before) record[prop] = before;
        else delete record[prop];
        discardUnused(url);
        throw error;
      }
      discardUnused(before);
      box.outerHTML = quickPhoto(key, draft, box.classList.contains("compact"));
    } catch (error) {
      status.textContent =
        error.name === "QuotaExceededError"
          ? "Storage full. Remove a photo and retry."
          : error.message === "Save failed"
            ? "Photo not saved."
            : "Couldn’t open photo. Try a JPEG.";
      input.value = "";
      input.disabled = false;
    }
  }
  section.addEventListener("change", (e) => {
    const box = e.target.closest(".quickPhoto");
    if (box && e.target.files?.length) update(box, e.target.files[0]);
  });
  section.addEventListener("click", (e) => {
    const reuse = e.target.closest("[data-reuse]");
    if (reuse) update(reuse.closest(".quickPhoto"), null, true);

    const button = e.target.closest(".quickPhoto [data-remove]");
    if (button) update(button.closest(".quickPhoto"), null);
  });
}
