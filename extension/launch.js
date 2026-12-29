const $ = (id) => document.getElementById(id);
const t = (key) => chrome.i18n.getMessage(key);
document.documentElement.lang = chrome.i18n.getUILanguage();
document.title = $("h").textContent = t("launchTitle");
for (const [id, key] of [["s1", "launchStep1"], ["s2", "launchStep2"], ["s3", "launchStep3"], ["copy", "copyCommand"], ["open", "openCs2"], ["hint", "launchHint"]]) $(id).textContent = t(key);

const id = new URLSearchParams(location.search).get("id");
const openGame = () => { location.href = "steam://run/730"; };
chrome.storage.local.get("jobs").then(({ jobs = [] }) => {
  const command = jobs.find((j) => j.id === id)?.command;
  if (!command) return;
  $("cmd").textContent = command;
  $("copy").onclick = async () => { await navigator.clipboard.writeText(command); $("copy").textContent = t("copied"); };
  openGame();
});
$("open").onclick = openGame;
