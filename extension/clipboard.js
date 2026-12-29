// Service workers cannot reach the clipboard, so this offscreen page does the copy.
chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.action !== "copy") return;
  const t = document.getElementById("t");
  t.value = msg.text;
  t.select();
  reply({ ok: document.execCommand("copy") });
});
