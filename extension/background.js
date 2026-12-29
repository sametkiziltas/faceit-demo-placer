const HOST = "com.faceit_demo.yerlestirici";
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const DEMO_EXT = /\.dem(\.zst|\.gz)?$/i;
// Example: 1-640d15fa-472f-4a1d-90a8-28373230d3ff-1-1.dem.zst
const FACEIT_NAME = new RegExp(`^\\d+-${UUID}-\\d+-\\d+.*\\.dem(\\.zst|\\.gz)?$`, "i");

function isFaceitDemo(item) {
  const name = item.filename.split(/[\\/]/).pop();
  if (!DEMO_EXT.test(name)) return false;
  if (FACEIT_NAME.test(name)) return true;
  return [item.url, item.finalUrl, item.referrer].some((u) => {
    try { return new URL(u).hostname.includes("faceit"); } catch { return false; }
  });
}

// Serialise writes so demos finishing together do not overwrite each other.
let queue = Promise.resolve();
function save(entry) {
  queue = queue.then(async () => {
    const { demos = [] } = await chrome.storage.local.get("demos");
    const rest = demos.filter((d) => d.path !== entry.path);
    await chrome.storage.local.set({ demos: [entry, ...rest].slice(0, 15) });
  });
  return queue;
}

const t = (key, arg) => chrome.i18n.getMessage(key, arg);
const errorText = (r) => t(`err_${r.code}`) || r.detail || r.code;

async function callHelper(msg) {
  try {
    return await chrome.runtime.sendNativeMessage(HOST, msg);
  } catch (e) {
    if (/not found|forbidden/i.test(e.message)) return { ok: false, code: "no_helper" };
    if (/exited|communicating/i.test(e.message)) return { ok: false, code: "helper_crashed" };
    return { ok: false, code: "unexpected", detail: e.message };
  }
}

// Only one offscreen document can exist at a time, so copies are queued.
let copying = Promise.resolve();
function copyText(text) {
  const run = async () => {
    try {
      await chrome.offscreen.createDocument({
        url: "clipboard.html", reasons: ["CLIPBOARD"], justification: "Copy the playdemo command",
      });
      return (await chrome.runtime.sendMessage({ action: "copy", text }))?.ok === true;
    } catch {
      return false;
    } finally {
      await chrome.offscreen.closeDocument().catch(() => {});
    }
  };
  copying = copying.then(run);
  return copying;
}

async function processDemo(path) {
  const entry = { path, file: path.split(/[\\/]/).pop(), time: Date.now() };
  await save({ ...entry, state: "working" });
  const { deleteOriginal = true } = await chrome.storage.local.get("deleteOriginal");
  const result = await callHelper({ action: "place", path, deleteOriginal });
  if (result.ok) {
    const command = `playdemo ${result.name}`;
    await save({ ...entry, state: "ok", command, warning: result.warning && t(`warn_${result.warning}`) });
    chrome.action.setBadgeBackgroundColor({ color: "#1f8a4c" });
    chrome.action.setBadgeText({ text: "✓" });
    const copied = await copyText(command);
    notify(t("readyTitle"), t(copied ? "readyCopied" : "readyType", command));
  } else {
    await save({ ...entry, state: "error", error: errorText(result) });
    chrome.action.setBadgeBackgroundColor({ color: "#c0392b" });
    chrome.action.setBadgeText({ text: "!" });
    notify(t("failTitle"), errorText(result));
  }
}

function notify(title, message) {
  chrome.notifications.create({ type: "basic", iconUrl: "icon.png", title, message });
}

chrome.downloads.onChanged.addListener(async (delta) => {
  if (delta.state?.current !== "complete") return;
  const [item] = await chrome.downloads.search({ id: delta.id });
  if (item && isFaceitDemo(item)) await processDemo(item.filename);
});

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.action === "retry") {
    processDemo(msg.path).then(() => reply({}));
    return true;
  }
  if (msg.action === "ping") {
    callHelper({ action: "ping" }).then((r) => reply(r.ok ? r : { ok: false, error: errorText(r) }));
    return true;
  }
});
