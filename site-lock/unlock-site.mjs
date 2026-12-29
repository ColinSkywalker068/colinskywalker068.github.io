import { validateEncryptedFile, decryptFile } from "./lock-crypto.mjs";

const form = document.querySelector("#unlock");
const fieldset = form.querySelector("fieldset");
const passwordInput = document.querySelector("#password");
const reveal = document.querySelector("#reveal");
const status = document.querySelector("#status");
const gate = document.querySelector("#gate");
const reader = document.querySelector("#reader");
const lockButton = document.querySelector("#lock");
const frame = reader.querySelector("iframe");

let session;
let attempt = 0;
const usable = window.isSecureContext && !!globalThis.crypto?.subtle &&
  "serviceWorker" in navigator && "DecompressionStream" in window;

function displayPassword(visible) {
  passwordInput.type = visible ? "text" : "password";
  reveal.setAttribute("aria-pressed", String(visible));
}

reveal.addEventListener("click", () => displayPassword(passwordInput.type === "password"));

function matchReaderTheme() {
  try {
    const theme = localStorage.getItem("theme");
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  } catch {
    // Fall back to the device preference.
  }
}

function askWorker(worker, message) {
  return new Promise((resolve, reject) => {
    const { port1, port2 } = new MessageChannel();
    const timer = setTimeout(() => {
      port1.close();
      reject(new Error("The site viewer did not start."));
    }, 8000);
    port1.onmessage = event => {
      clearTimeout(timer);
      port1.close();
      if (typeof event.data === "string") resolve(event.data);
      else reject(new Error("The site viewer did not start."));
    };
    worker.postMessage(message, [port2]);
  });
}

function lock(moveFocus = false) {
  attempt++;
  if (session) {
    session.worker.postMessage({ type: "lock-site", token: session.token });
    session.bytes.fill(0);
    session = undefined;
  }
  frame.removeAttribute("src");
  reader.hidden = true;
  gate.hidden = false;
  document.title = "Private website";
  passwordInput.value = "";
  displayPassword(false);
  matchReaderTheme();
  fieldset.disabled = !usable;
  status.textContent = usable ? "" : "Open this page over HTTPS in a browser that supports site encryption.";
  if (moveFocus && usable) passwordInput.focus();
}

navigator.serviceWorker?.addEventListener("message", event => {
  if (session && event.data?.type === "restore-site" && event.data.token === session.token) {
    event.ports[0]?.postMessage(session.bytes);
  }
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (fieldset.disabled) return;
  fieldset.disabled = true;
  const currentAttempt = ++attempt;
  let password = passwordInput.value;
  passwordInput.value = "";
  displayPassword(false);
  status.textContent = "Unlocking…";
  let message = "The website couldn’t be opened. Try again.";
  let bytes;

  try {
    const response = await fetch("/site.enc", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to fetch encrypted site");
    const encrypted = new Uint8Array(await response.arrayBuffer());
    validateEncryptedFile(encrypted, "WEB1");
    message = "Incorrect password.";
    const compressed = await decryptFile(encrypted, password);
    password = "";
    message = "The website couldn’t be opened. Try again.";
    try {
      const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    } finally {
      compressed.fill(0);
    }

    await navigator.serviceWorker.register("/site-lock-worker.js", { scope: "/" });
    const { active: worker } = await navigator.serviceWorker.ready;
    if (currentAttempt !== attempt) return;

    const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
    const owner = await askWorker(worker, { type: "unlock-site", token, bytes });
    if (currentAttempt !== attempt) {
      worker.postMessage({ type: "lock-site", token });
      return;
    }

    const prefix = `/__site__/${owner}/${token}`;
    session = { worker, token, prefix, bytes };
    bytes = undefined;
    frame.src = prefix + location.pathname + location.search + location.hash;
    gate.hidden = true;
    reader.hidden = false;
    status.textContent = "";
    frame.focus();
  } catch {
    if (currentAttempt === attempt) status.textContent = message;
  } finally {
    password = "";
    bytes?.fill(0);
    if (currentAttempt === attempt) {
      fieldset.disabled = false;
      if (!session) passwordInput.focus();
    }
  }
});

frame.addEventListener("load", () => {
  if (!session) return;
  // Retain a way to relock even on a document without the site navigation.
  lockButton.hidden = false;
  try {
    const current = frame.contentWindow.location;
    if (!current.pathname.startsWith(session.prefix + "/")) return;
    history.replaceState(null, "", current.pathname.slice(session.prefix.length) + current.search + current.hash);
    document.title = frame.contentDocument.title || "Private website";
    const navLock = frame.contentDocument.querySelector("#nav-lock");
    if (navLock) {
      navLock.addEventListener("click", () => lock(true));
      lockButton.hidden = true;
    }

    for (const link of frame.contentDocument.links) {
      const url = new URL(link.href);
      if (/^https?:$/.test(url.protocol) && url.origin !== location.origin) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    }
  } catch {
    // A cross-origin destination remains governed by the outer page's CSP.
  }
});

lockButton.addEventListener("click", () => lock(true));
window.addEventListener("pagehide", () => lock());
lock();
