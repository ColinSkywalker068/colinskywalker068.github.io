import { decryptCV, validateEncryptedCV } from "./cv-crypto.mjs";

const viewer = document.getElementById("cv-viewer");
const form = document.getElementById("cv-unlock");
const controls = form.querySelector("fieldset");
const passwordInput = document.getElementById("cv-password");
const lockButton = document.getElementById("cv-lock");
const status = document.getElementById("cv-viewer-status");

let generation = 0;
const resizeObserver = new ResizeObserver(entries => {
  for (const { target, contentRect } of entries) {
    const scale = contentRect.width / Number(target.dataset.pageWidth);
    target.style.setProperty("--cv-page-scale", String(scale));
  }
});

function createPage(number, viewport) {
  const sheet = document.createElement("div");
  sheet.className = "cv-pdf-page";
  sheet.setAttribute("role", "group");
  sheet.setAttribute("aria-label", `Page ${number}`);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const layer = document.createElement("div");
  layer.className = "textLayer";
  layer.style.width = `${viewport.width}px`;
  layer.style.height = `${viewport.height}px`;
  sheet.append(canvas, layer);
  return { sheet, canvas, layer };
}

async function renderCV(bytes) {
  const { GlobalWorkerOptions, getDocument, TextLayer } = await import("./pdfjs/pdf.min.mjs");
  GlobalWorkerOptions.workerSrc = new URL("./pdfjs/pdf.worker.min.mjs", import.meta.url).href;

  const documentTask = getDocument({
    data: bytes,
    isEvalSupported: false,
    disableWorkerRendering: true,
    useWasm: false,
  });
  const pages = document.createDocumentFragment();
  try {
    const pdf = await documentTask.promise;
    const resolution = Math.max(2, Math.min(window.devicePixelRatio, 3));

    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const viewport = page.getViewport({ scale: 1 });
      const { sheet, canvas, layer } = createPage(number, viewport);
      sheet.dataset.pageWidth = viewport.width;
      canvas.width = Math.ceil(viewport.width * resolution);
      canvas.height = Math.ceil(viewport.height * resolution);

      const textLayer = new TextLayer({ textContentSource: page.streamTextContent(), container: layer, viewport });
      await Promise.all([
        page.render({ canvas, viewport, transform: [resolution, 0, 0, resolution, 0, 0] }).promise,
        textLayer.render(),
      ]);
      pages.append(sheet);
    }
  } finally {
    await documentTask.destroy();
  }

  return pages;
}

function lockCV(moveFocus) {
  generation++;
  resizeObserver.disconnect();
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
    validateEncryptedCV(encrypted);
    message = "Incorrect password.";
    pdfBytes = await decryptCV(encrypted, password);
    password = "";
    if (request !== generation) return;

    message = "The PDF couldn’t be displayed. Try again.";
    const pages = await renderCV(pdfBytes);
    if (request !== generation) return;

    viewer.append(pages);
    viewer.hidden = false;
    for (const sheet of viewer.children) resizeObserver.observe(sheet);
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
