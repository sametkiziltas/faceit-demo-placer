const $ = (id) => document.getElementById(id);
const t = (key, arg) => chrome.i18n.getMessage(key, arg);
const tell = (action, id) => chrome.runtime.sendMessage({ to: "background", action, id });
chrome.action.setBadgeText({ text: "" });
document.documentElement.lang = chrome.i18n.getUILanguage();
$("title").textContent = t("name");
$("autoText").textContent = t("autoLaunch");
$("support").textContent = `☕ ${t("support")}`;
$("folder").textContent = t("showFolder");
$("add").textContent = t("addFile");
$("add").onclick = () => chrome.tabs.create({ url: "add.html" });
$("oldTitle").textContent = t("earlier");

function el(tag, text, cls) {
  const n = document.createElement(tag);
  n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function button(label, onclick) {
  const b = el("button", label);
  b.onclick = () => onclick(b);
  return b;
}

async function render() {
  const { jobs = [], autoLaunch = false } = await chrome.storage.local.get(["jobs", "autoLaunch"]);
  $("auto").checked = autoLaunch;
  $("list").replaceChildren(...(jobs.length ? jobs.map(row) : [el("li", t("empty"))]));
  await renderEarlier(jobs);
  const last = jobs.find((j) => j.state === "ok" && j.downloadId);
  $("folder").hidden = !last;
  $("folder").onclick = () => chrome.downloads.show(last.downloadId);
}

// Demos that Chrome downloaded before, or that this extension did not handle.
async function renderEarlier(jobs) {
  const items = await chrome.downloads.search({ filenameRegex: "\\.dem(\\.zst|\\.gz)?$", state: "complete", orderBy: ["-startTime"], limit: 50 });
  const known = new Set(jobs.map((j) => j.command));
  const paths = new Set();
  const rows = [];
  for (const item of items) {
    if (!item.exists || paths.has(item.filename) || known.has(`playdemo "${item.filename}"`)) continue;
    paths.add(item.filename);
    const file = item.filename.split(/[\\/]/).pop();
    const li = document.createElement("li");
    const info = document.createElement("div");
    info.append(el("strong", file), el("small", new Date(item.startTime).toLocaleString([], { dateStyle: "short", timeStyle: "short" })));
    li.append(info, /\.dem$/i.test(file)
      ? button(t("watch"), () => tell("adopt", item.id))
      : button(t("prepare"), () => chrome.tabs.create({ url: `add.html?file=${encodeURIComponent(file)}` })));
    rows.push(li);
    if (rows.length === 8) break;
  }
  $("oldTitle").hidden = !rows.length;
  $("old").replaceChildren(...rows);
}

function row(j) {
  const li = document.createElement("li");
  const info = document.createElement("div");
  info.append(el("strong", j.id));
  li.append(info);
  if (j.state === "ok") {
    info.append(el("small", new Date(j.time).toLocaleString([], { dateStyle: "short", timeStyle: "short" })));
    li.append(
      button(t("copy"), async (b) => { await navigator.clipboard.writeText(j.command); b.textContent = t("copied"); }),
      button(t("watch"), () => tell("watch", j.id)),
    );
  } else if (j.state === "permission") {
    info.append(el("small", t("permissionNeeded", new URL(j.url).hostname)));
    // permissions.request must be called directly from the click.
    li.append(button(t("allow"), async () => {
      if (await chrome.permissions.request({ origins: [j.origin] })) tell("retry", j.id);
    }));
  } else if (j.state === "error") {
    info.append(el("small", j.error, "bad"));
    li.append(button(t("retry"), () => tell("retry", j.id)));
  } else {
    info.append(el("small", j.percent == null ? t("working") : `${t("working")} ${j.percent}%`));
    if (Date.now() - j.time > 30000) li.append(button(t("retry"), () => tell("retry", j.id)));
  }
  return li;
}

$("auto").onchange = (e) => chrome.storage.local.set({ autoLaunch: e.target.checked });
chrome.storage.onChanged.addListener(render);
render();
