const $ = (id) => document.getElementById(id);
const t = (key, arg) => chrome.i18n.getMessage(key, arg);
chrome.action.setBadgeText({ text: "" });
document.documentElement.lang = chrome.i18n.getUILanguage();
$("title").textContent = t("name");
$("status").textContent = t("checking");
$("delText").textContent = t("deleteOriginal");
$("support").textContent = `☕ ${t("support")}`;

function el(tag, text, cls) {
  const n = document.createElement(tag);
  n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

async function render() {
  const { demos = [], deleteOriginal = true } = await chrome.storage.local.get(["demos", "deleteOriginal"]);
  $("del").checked = deleteOriginal;
  $("list").replaceChildren(...(demos.length ? demos.map(row) : [el("li", t("empty"))]));
}

function row(d) {
  const li = document.createElement("li");
  const info = document.createElement("div");
  const when = new Date(d.time).toLocaleString([], { dateStyle: "short", timeStyle: "short" });
  const btn = document.createElement("button");
  if (d.state === "ok") {
    info.append(el("code", d.command), el("small", when));
    if (d.warning) info.append(el("small", d.warning));
    btn.textContent = t("copy");
    btn.onclick = async () => { await navigator.clipboard.writeText(d.command); btn.textContent = t("copied"); };
  } else {
    info.append(el("span", d.file));
    info.append(d.state === "error" ? el("small", d.error, "bad") : el("small", t("working")));
    btn.textContent = t("retry");
    btn.onclick = () => chrome.runtime.sendMessage({ action: "retry", path: d.path });
  }
  li.append(info, btn);
  return li;
}

$("del").onchange = (e) => chrome.storage.local.set({ deleteOriginal: e.target.checked });
chrome.storage.onChanged.addListener(render);
render();
chrome.runtime.sendMessage({ action: "ping" }).then((r) => {
  $("status").textContent = r.ok ? t("target", r.dir) : r.error;
  $("status").classList.toggle("bad", !r.ok);
});
