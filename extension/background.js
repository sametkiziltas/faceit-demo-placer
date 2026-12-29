// Example: 1-640d15fa-472f-4a1d-90a8-28373230d3ff-1-1.dem.zst
const DEMO = /\d+-([0-9a-f]{8})-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-(\d+)-\d+[^/\\?]*\.dem(?:\.zst|\.gz)?(?=$|[?#])/i;
const FOLDER = "FACEIT";
const t = (key, arg) => chrome.i18n.getMessage(key, arg);

function demoId(item) {
  for (const s of [item.url, item.finalUrl, item.filename]) {
    const m = s && DEMO.exec(s);
    if (m) return `faceit_${m[1].toLowerCase()}${Number(m[2]) > 1 ? `_m${m[2]}` : ""}`;
  }
  return null;
}

function fileId(path) {
  const name = path.split(/[\\/]/).pop();
  return demoId({ filename: name }) ?? (name.replace(/\.dem(\.zst|\.gz)?$/i, "").replace(/[^A-Za-z0-9_-]+/g, "_").slice(0, 60) || "demo");
}

// ---- Job list. Writes are queued so demos running together do not overwrite each other. ----
let queue = Promise.resolve();
function updateJob(id, patch) {
  const run = queue.then(async () => {
    const { jobs = [] } = await chrome.storage.local.get("jobs");
    const job = { ...jobs.find((j) => j.id === id), ...patch, id };
    await chrome.storage.local.set({ jobs: [job, ...jobs.filter((j) => j.id !== id)].slice(0, 15) });
    return job;
  });
  queue = run.catch(() => {});
  return run;
}
async function findJob(test) {
  const { jobs = [] } = await chrome.storage.local.get("jobs");
  return jobs.find(test);
}

// ---- Offscreen page: unpacks demos and reaches the clipboard, which a service worker cannot do. ----
let opening = null;
async function ensureWorker() {
  if (await chrome.offscreen.hasDocument()) return;
  opening ??= chrome.offscreen.createDocument({
    url: "worker.html",
    reasons: ["BLOBS", "CLIPBOARD"],
    justification: "Unpack the demo and copy the playdemo command",
  }).finally(() => { opening = null; });
  await opening;
}
async function toWorker(msg) {
  await ensureWorker();
  return chrome.runtime.sendMessage({ to: "worker", ...msg });
}
const copy = (text) => toWorker({ action: "copy", text }).then((r) => r?.ok === true, () => false);

// ---- Flow ----
const active = new Set();
async function start(id, url, originalId) {
  if (active.has(id)) return;
  active.add(id);
  const origin = `${new URL(url).origin}/*`;
  // blob: addresses come from add.html, for a file the user picked.
  if (!url.startsWith("blob:") && !(await chrome.permissions.contains({ origins: [origin] }))) {
    active.delete(id);
    await updateJob(id, { state: "permission", origin, url, time: Date.now() });
    badge("!", "#b26a00");
    notify(id, t("permissionTitle"), t("permissionText"));
    return;
  }
  await updateJob(id, { state: "working", url, originalId, percent: 0, error: null, time: Date.now() });
  // Hold Chrome's own download until we know that we can read the file ourselves.
  if (originalId) await chrome.downloads.pause(originalId).catch(() => {});
  try {
    await toWorker({ action: "unpack", id, url });
  } catch (e) {
    await fail(id, "unexpected", e.message);
  }
}

async function fail(id, code, detail) {
  active.delete(id);
  const job = await updateJob(id, { state: "error", error: t(`err_${code}`) || detail || code });
  if (job.originalId) await chrome.downloads.resume(job.originalId).catch(() => {});
  badge("!", "#c0392b");
  notify(id, t("failTitle"), job.error);
}

async function dropOriginal(id) {
  const job = await findJob((j) => j.id === id);
  if (!job?.originalId) return;
  const [item] = await chrome.downloads.search({ id: job.originalId });
  if (item?.state === "in_progress") {
    await chrome.downloads.cancel(item.id).catch(() => {});
    await chrome.downloads.erase({ id: item.id }).catch(() => {});
  }
  await updateJob(id, { originalId: null });
}

async function saveDemo(id, blobUrl) {
  try {
    const downloadId = await chrome.downloads.download({
      url: blobUrl, filename: `${FOLDER}/${id}.dem`, conflictAction: "overwrite", saveAs: false,
    });
    await updateJob(id, { downloadId, percent: 100 });
    // A small file can finish before its id is stored.
    const [item] = await chrome.downloads.search({ id: downloadId });
    if (item && item.state !== "in_progress") await saved(item);
  } catch (e) {
    await toWorker({ action: "release", id });
    await fail(id, "save_failed", e.message);
  }
}

async function saved(item) {
  const job = await findJob((j) => j.downloadId === item.id && j.state === "working");
  if (!job || finishing.has(job.id)) return;
  finishing.add(job.id);
  try {
    await toWorker({ action: "release", id: job.id });
    if (item.state !== "complete") return await fail(job.id, "save_failed");
    active.delete(job.id);
    const command = `playdemo "${item.filename}"`;
    await updateJob(job.id, { state: "ok", command, url: null, time: Date.now() });
    const copied = await copy(command);
    badge("✓", "#1f8a4c");
    const { autoLaunch = false } = await chrome.storage.local.get("autoLaunch");
    if (autoLaunch) await watch(job.id);
    else notify(job.id, t("readyTitle"), t(copied ? "readyCopied" : "readyType"), [{ title: t("watchNow") }]);
  } finally {
    finishing.delete(job.id);
  }
}
const finishing = new Set();

// Copies the command again, then opens the page that starts CS2.
async function watch(id) {
  const job = await findJob((j) => j.id === id);
  if (!job?.command) return;
  await copy(job.command);
  await chrome.tabs.create({ url: `launch.html?id=${encodeURIComponent(id)}` });
}

function badge(text, color) {
  chrome.action.setBadgeBackgroundColor({ color });
  chrome.action.setBadgeText({ text });
}
function notify(id, title, message, buttons = []) {
  chrome.notifications.create(id, { type: "basic", iconUrl: "icon.png", title, message, buttons });
}

// ---- Events ----
async function consider(item) {
  const url = item.finalUrl || item.url;
  if (!/^https?:/.test(url) || item.byExtensionId === chrome.runtime.id) return;
  const id = demoId(item);
  if (id) await start(id, url, item.id);
}
chrome.downloads.onCreated.addListener(consider);
chrome.downloads.onChanged.addListener(async (delta) => {
  if (!delta.state && !delta.filename) return;
  const [item] = await chrome.downloads.search({ id: delta.id });
  if (!item) return;
  if (item.byExtensionId === chrome.runtime.id) {
    if (delta.state && item.state !== "in_progress") await saved(item);
  } else if (delta.filename && !demoId({ url: item.url, finalUrl: item.finalUrl })) {
    await consider(item); // the name was only known once the download started
  }
});
chrome.notifications.onButtonClicked.addListener((id) => { chrome.notifications.clear(id); watch(id); });
chrome.notifications.onClicked.addListener((id) => { chrome.notifications.clear(id); watch(id); });

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.to !== "background") return;
  const actions = {
    // from worker.js
    reading: () => dropOriginal(msg.id),
    progress: () => updateJob(msg.id, { percent: msg.percent }),
    unpacked: () => saveDemo(msg.id, msg.blobUrl),
    failed: () => fail(msg.id, msg.code, msg.detail),
    // from popup.js
    watch: () => watch(msg.id),
    // from add.js
    add: () => start(fileId(msg.name), msg.url, null),
    // An already unpacked .dem from Chrome's download list can be played where it is.
    adopt: async () => {
      const [item] = await chrome.downloads.search({ id: msg.id });
      if (!item) return;
      const id = fileId(item.filename);
      await updateJob(id, { state: "ok", downloadId: item.id, command: `playdemo "${item.filename}"`, url: null, time: Date.now() });
      await watch(id);
    },
    retry: async () => {
      const job = await findJob((j) => j.id === msg.id);
      active.delete(msg.id);
      if (job?.url) await start(job.id, job.url, null);
    },
  };
  const id = msg.action === "add" ? fileId(msg.name) : msg.id;
  Promise.resolve(actions[msg.action]?.()).finally(() => reply({ id }));
  return true;
});
