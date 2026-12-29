const $ = (id) => document.getElementById(id);
const t = (key, arg) => chrome.i18n.getMessage(key, arg);
document.documentElement.lang = chrome.i18n.getUILanguage();
document.title = $("h").textContent = t("addTitle");
$("text").textContent = t("addText");
$("file").textContent = new URLSearchParams(location.search).get("file") ?? "";
$("watch").textContent = t("watchNow");

let current = null;
async function show() {
  const { jobs = [] } = await chrome.storage.local.get("jobs");
  const job = jobs.find((j) => j.id === current);
  if (!job) return;
  $("status").textContent = { ok: t("readyTitle"), error: job.error }[job.state] ?? `${t("working")} ${job.percent ?? 0}%`;
  $("watch").hidden = job.state !== "ok";
}
async function add(file) {
  if (!file) return;
  $("file").textContent = file.name;
  if (!/\.dem(\.zst|\.gz)?$/i.test(file.name)) { $("status").textContent = t("err_not_cs2"); return; }
  current = null;
  $("watch").hidden = true;
  $("status").textContent = t("working");
  // The extension reads the file through this address, so the page has to stay open meanwhile.
  const { id } = await chrome.runtime.sendMessage({ to: "background", action: "add", name: file.name, url: URL.createObjectURL(file) });
  current = id;
  show();
}

$("pick").onchange = (e) => { add(e.target.files[0]); e.target.value = ""; };
addEventListener("dragover", (e) => { e.preventDefault(); $("drop").classList.add("over"); });
addEventListener("dragleave", () => $("drop").classList.remove("over"));
addEventListener("drop", (e) => { e.preventDefault(); $("drop").classList.remove("over"); add(e.dataTransfer.files[0]); });
$("watch").onclick = () => chrome.runtime.sendMessage({ to: "background", action: "watch", id: current });
chrome.storage.onChanged.addListener(show);
