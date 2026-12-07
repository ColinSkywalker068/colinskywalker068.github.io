const sessions = new Map();
const restores = new Map();
const decoder = new TextDecoder();
const encoder = new TextEncoder();
const protectedPath = /^\/__site__\/([\w-]+)\/([0-9a-f]{32})(\/.*)$/;
const placeholder = "/__site__/__session__";

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

function unpack(bytes) {
  const end = 4 + new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
  const index = JSON.parse(decoder.decode(bytes.subarray(4, end)));
  return { files: new Map(index.map(([path, type, offset, length]) => [path, { type, offset: offset + end, length }])), bytes };
}

self.addEventListener("message", event => {
  const { type, token, bytes } = event.data || {};
  if (!event.source?.id || !/^[0-9a-f]{32}$/.test(token)) return;
  const key = `${event.source.id}/${token}`;

  if (type === "unlock-site") {
    try {
      sessions.set(key, unpack(bytes));
      event.ports[0]?.postMessage(event.source.id);
    } catch {
      event.ports[0]?.postMessage(null);
    }
  } else if (type === "lock-site") {
    sessions.get(key)?.bytes.fill(0);
    sessions.delete(key);
  }
});

function restore(owner, token) {
  return new Promise(resolve => {
    const { port1, port2 } = new MessageChannel();
    const timer = setTimeout(() => {
      port1.close();
      resolve(null);
    }, 3500);
    port1.onmessage = event => {
      clearTimeout(timer);
      port1.close();
      try { resolve(unpack(event.data)); } catch { resolve(null); }
    };
    owner.postMessage({ type: "restore-site", token }, [port2]);
  });
}

async function serve(ownerId, token, path) {
  const sessionKey = `${ownerId}/${token}`;
  let pack = sessions.get(sessionKey);
  if (!pack) {
    const owner = await self.clients.get(ownerId);
    if (!owner) return new Response("Website locked", { status: 423 });

    if (!restores.has(sessionKey)) restores.set(sessionKey, restore(owner, token));
    pack = await restores.get(sessionKey);
    restores.delete(sessionKey);
    if (!pack) return new Response("Website locked", { status: 423 });
    sessions.set(sessionKey, pack);
  }
  const file = pack.files.get(path) || pack.files.get(path.replace(/\/?$/, "/index.html"));
  const entry = file || pack.files.get("/404.html");
  if (!entry) return new Response("Page not found", { status: 404 });

  const { type, offset, length } = entry;
  let body = pack.bytes.subarray(offset, offset + length);
  if (/^(text\/|application\/(javascript|json|xml|atom\+xml))/.test(type)) {
    body = encoder.encode(decoder.decode(body).replaceAll(placeholder, `/__site__/${sessionKey}`));
  }
  return new Response(body, {
    status: file ? 200 : 404,
    headers: { "Content-Type": type, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const match = protectedPath.exec(url.pathname);
  if (match) event.respondWith(serve(match[1], match[2], decodeURIComponent(match[3])));
});
