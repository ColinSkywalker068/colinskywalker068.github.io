import { decryptFile, validateEncryptedFile } from "./lock-crypto.mjs";
import { renderCV, observeCV } from "./cv-render.mjs";

const viewer = document.getElementById("cv-viewer");
const form = document.getElementById("cv-unlock");
const controls = form.querySelector("fieldset");
const passwordInput = document.getElementById("cv-password");
const lockButton = document.getElementById("cv-lock");
const status = document.getElementById("cv-viewer-status");

let generation = 0;
let resizeObserver;

function lockCV(moveFocus) {
  generation++;
  resizeObserver?.disconnect();
  viewer.replaceChildren();
  viewer.hidden = true;
  lockButton.hidden = true;
  form.hidden = false;
  form.reset();
  controls.disabled = !window.isSecureContext || !globalThis.crypto?.subtle;
  status.textContent = controls.disabled ? "Open this page over HTTPS to unlock the CV." : "";
  if (moveFocus && !controls.disabled) passwordInput.focus();
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (controls.disabled) return;

  const request = ++generation;
  let password = passwordInput.value;
  let pdfBytes;
  let message = "The CV couldn’t be opened. Try again.";
  controls.disabled = true;
  passwordInput.value = "";
  status.textContent = "Unlocking CV…";

  try {
    const response = await fetch(viewer.dataset.encryptedPdf, { cache: "no-store" });
    if (!response.ok) throw new Error("CV request failed");

    const encrypted = new Uint8Array(await response.arrayBuffer());
    validateEncryptedFile(encrypted, "CV01");
    message = "Incorrect password.";
    pdfBytes = await decryptFile(encrypted, password);
    password = "";
    if (request !== generation) return;

    message = "The PDF couldn’t be displayed. Try again.";
    const pages = await renderCV(pdfBytes);
    if (request !== generation) return;

    viewer.append(pages);
    viewer.hidden = false;
    resizeObserver = observeCV(viewer);
    form.hidden = true;
    lockButton.hidden = false;
    status.textContent = "";
    lockButton.focus();
  } catch {
    if (request === generation) status.textContent = message;
  } finally {
    password = "";
    if (pdfBytes?.byteLength) pdfBytes.fill(0);
    if (request === generation) {
      controls.disabled = false;
      if (!form.hidden) passwordInput.focus();
    }
  }
});

lockButton.addEventListener("click", () => lockCV(true));
window.addEventListener("pagehide", () => lockCV(false));
lockCV(false);
