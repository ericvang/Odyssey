// Metadata stays compatible with the original local preview. New images live
// in a separate store and are loaded only when a visible image needs them.
const snapshots = new Map();
const unreadable = new Set();
const failedWrites = new Set();
function storageWarning(message) {
  let note = document.getElementById("storageWarning");
  if (!note) {
    note = document.createElement("aside");
    note.id = "storageWarning";
    note.setAttribute("role", "alert");
    document.body.append(note);
  }
  note.textContent = message;
}
function readRecord(key, defaults) {
  try {
    const raw = localStorage.getItem(key);
    snapshots.set(key, raw);
    if (raw === null) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      throw Error();
    for (const [field, fallback] of Object.entries(defaults)) {
      if (!(field in parsed)) continue;
      if (
        parsed[field] === null ||
        typeof parsed[field] !== typeof fallback ||
        Array.isArray(parsed[field]) !== Array.isArray(fallback)
      )
        throw Error();
    }
    return { ...defaults, ...parsed };
  } catch {
    unreadable.add(key);
    storageWarning(
      "Couldn’t read local data. Showing a preview. Your stored record won’t be overwritten.",
    );
    return defaults;
  }
}
function writeRecord(key, value) {
  if (unreadable.has(key)) return false;
  try {
    if (localStorage.getItem(key) !== snapshots.get(key)) {
      failedWrites.add(key);
      storageWarning(
        "This preview changed in another tab. Reload before editing. Your latest change hasn’t been saved.",
      );
      return false;
    }
    const raw = JSON.stringify(value);
    if (raw !== snapshots.get(key)) {
      localStorage.setItem(key, raw);
      snapshots.set(key, raw);
    }
    failedWrites.delete(key);
    if (!unreadable.size && !failedWrites.size)
      document.querySelector("#storageWarning")?.remove();
    return true;
  } catch {
    failedWrites.add(key);
    storageWarning("Not saved. Check available browser storage and try again.");
    return false;
  }
}
let saveTimer;
function persistMobile() {
  clearTimeout(saveTimer);
  saveTimer = null;
  return writeRecord(modelKey, app);
}
function scheduleMobile() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persistMobile, 180);
}
function flushEdits() {
  if (saveTimer) persistMobile();
}
addEventListener("pagehide", flushEdits);
addEventListener("hashchange", flushEdits);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flushEdits();
});
let mediaDB;
function openMedia() {
  return (mediaDB ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("odyssey.photos.v1", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  }));
}
async function mediaOp(mode, run) {
  const db = await openMedia();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", mode);
    const req = run(tx.objectStore("photos"));
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => reject(tx.error);
  });
}
async function storeImage(blob) {
  const key = "photo:" + crypto.randomUUID();
  await mediaOp("readwrite", (s) => s.put(blob, key));
  return key;
}
function storeCanvas(canvas, quality) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(Error("Image conversion failed")),
      "image/jpeg",
      quality,
    ),
  ).then(storeImage);
}
async function discardUnused(key) {
  if (!key?.startsWith("photo:")) return;
  try {
    if (
      [modelKey, passportKey].some((id) =>
        localStorage.getItem(id)?.includes(key),
      )
    )
      return;
    await mediaOp("readwrite", (s) => s.delete(key));
  } catch {
    /* Keep the image if its references cannot be checked. */
  }
}
async function resetRecords() {
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    await mediaOp("readwrite", (s) => s.clear());
    localStorage.removeItem(passportKey);
    localStorage.removeItem(modelKey);
    clearView();
    location.replace("#Welcome");
    location.reload();
  } catch {
    storageWarning("Reset couldn’t finish. Check browser storage and retry.");
  }
}
const visibleImages = new IntersectionObserver(
  (entries) => {
    for (const { target: img, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      visibleImages.unobserve(img);
      mediaOp("readonly", (s) => s.get(img.dataset.media))
        .then((blob) => {
          if (!blob) throw Error();
          if (img.isConnected) img.src = URL.createObjectURL(blob);
        })
        .catch(() => {
          img.alt = "Photo unavailable";
        });
    }
  },
  { rootMargin: "200px" },
);
function forImages(node, fn) {
  if (node.nodeType !== 1) return;
  if (node.matches("img[data-media]")) fn(node);
  node.querySelectorAll("img[data-media]").forEach(fn);
}
new MutationObserver((changes) => {
  for (const change of changes) {
    change.removedNodes.forEach((n) =>
      forImages(n, (img) => {
        visibleImages.unobserve(img);
        if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
      }),
    );
    change.addedNodes.forEach((n) =>
      forImages(n, (img) => visibleImages.observe(img)),
    );
  }
}).observe(document.querySelector("main"), { childList: true, subtree: true });

// Migrate only the image fields, and only replace references once IndexedDB
// has committed. The previous data URL remains readable on a failed migration.
async function migratePictures() {
  const refs = [];
  function collect(record, field) {
    const value = record?.[field];
    if (
      typeof value === "string" &&
      value.startsWith("data:image/jpeg;base64,")
    )
      refs.push({ record, field, value });
  }
  collect(personal, "avatar");
  for (const key of Object.keys(app.placePhotos || {}))
    collect(app.placePhotos, key);
  for (const notes of [app.notes, ...app.shared.map((j) => j.notes)]) {
    for (const note of Object.values(notes || {})) collect(note, "photo");
  }
  if (!refs.length) return;
  const stored = new Map();
  try {
    for (const { value } of refs) {
      if (stored.has(value)) continue;
      const bytes = Uint8Array.from(atob(value.split(",")[1]), (c) =>
        c.charCodeAt(0),
      );
      stored.set(
        value,
        await storeImage(new Blob([bytes], { type: "image/jpeg" })),
      );
    }
    for (const { record, field, value } of refs)
      if (record[field] === value) record[field] = stored.get(value);
    if (refs.some((r) => r.record === personal)) savePersonal();
    if (refs.some((r) => r.record !== personal)) persistMobile();
  } catch {
    stored.forEach(discardUnused);
    // Older previews can still use the original inline images.
  }
}
