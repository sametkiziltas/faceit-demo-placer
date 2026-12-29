import { Decompress } from "./vendor/fzstd.mjs";

const blobs = new Map();
const tell = (action, data) => chrome.runtime.sendMessage({ to: "background", action, ...data });
class Failure extends Error { constructor(code) { super(code); this.code = code; } }

// Returns a TransformStream that turns the compressed file into the plain demo.
// It goes by content, not by extension.
function unpacker(head) {
  if (head[0] === 0x28 && head[1] === 0xb5 && head[2] === 0x2f && head[3] === 0xfd) {
    let out;
    const zstd = new Decompress((chunk) => { if (chunk.length) out.enqueue(chunk.slice()); });
    return new TransformStream({
      transform(chunk, c) { out = c; zstd.push(chunk); },
      flush(c) { out = c; zstd.push(new Uint8Array(0), true); },
    });
  }
  if (head[0] === 0x1f && head[1] === 0x8b) return new DecompressionStream("gzip");
  return new TransformStream();
}

async function unpack(id, url) {
  const root = await navigator.storage.getDirectory();
  const name = `${id}.dem`;
  try {
    const res = await fetch(url, { credentials: "omit", cache: "no-store" }).catch(() => { throw new Failure("network"); });
    if (!res.ok) throw new Failure([401, 403, 404, 410].includes(res.status) ? "expired" : "network");
    await tell("reading", { id });

    const total = Number(res.headers.get("content-length"));
    const reader = res.body.getReader();
    let first = new Uint8Array(0);
    while (first.length < 8) {
      const { done, value } = await reader.read();
      if (done) throw new Failure("corrupt");
      const joined = new Uint8Array(first.length + value.length);
      joined.set(first); joined.set(value, first.length); first = joined;
    }

    let received = 0, lastTold = 0;
    const count = (n) => {
      received += n;
      // These messages also keep the service worker awake on slow connections.
      if (Date.now() - lastTold > 1000) {
        lastTold = Date.now();
        tell("progress", { id, percent: total ? Math.min(99, Math.floor((received / total) * 100)) : null });
      }
    };
    const source = new ReadableStream({
      start(c) { count(first.length); c.enqueue(first); },
      async pull(c) {
        let r;
        try { r = await reader.read(); } catch { throw new Failure("network"); }
        if (r.done) c.close(); else { count(r.value.length); c.enqueue(r.value); }
      },
      cancel: (reason) => reader.cancel(reason),
    });

    // Goes to disk, not memory: an unpacked demo is often over 300 MB.
    const handle = await root.getFileHandle(name, { create: true });
    const file = await handle.createWritable();
    try {
      await source.pipeThrough(unpacker(first)).pipeTo(file);
    } catch (e) {
      if (e instanceof Failure || e.name === "QuotaExceededError") throw e;
      throw new Failure("corrupt");
    }
    const demo = await handle.getFile();
    if ((await demo.slice(0, 7).text()) !== "PBDEMS2") throw new Failure("not_cs2");

    // Without a binary type Chrome renames the file to .txt.
    const blobUrl = URL.createObjectURL(demo.slice(0, demo.size, "application/octet-stream"));
    blobs.set(id, blobUrl);
    await tell("unpacked", { id, blobUrl });
  } catch (e) {
    await root.removeEntry(name).catch(() => {});
    await tell("failed", { id, code: e.name === "QuotaExceededError" ? "disk_full" : e.code ?? "unexpected", detail: e.message });
  }
}

async function release(id) {
  URL.revokeObjectURL(blobs.get(id));
  blobs.delete(id);
  const root = await navigator.storage.getDirectory();
  await root.removeEntry(`${id}.dem`).catch(() => {});
}

function copy(text) {
  const field = document.getElementById("t");
  field.value = text;
  field.select();
  return document.execCommand("copy");
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.to !== "worker") return;
  if (msg.action === "unpack") { unpack(msg.id, msg.url); reply({ ok: true }); }
  if (msg.action === "copy") reply({ ok: copy(msg.text) });
  if (msg.action === "release") { release(msg.id).then(() => reply({ ok: true })); return true; }
});
