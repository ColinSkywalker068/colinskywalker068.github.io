import { renderCV, observeCV } from "./cv-render.mjs";

const viewer = document.getElementById("cv-viewer");
const status = document.getElementById("cv-viewer-status");
status.textContent = "Loading CV…";

try {
  const response = await fetch(viewer.dataset.authorizedPdf, { cache: "no-store" });
  if (!response.ok) throw new Error("Failed to load CV");
  viewer.append(await renderCV(new Uint8Array(await response.arrayBuffer())));
  viewer.hidden = false;
  observeCV(viewer);
  status.textContent = "";
} catch {
  status.textContent = "The CV couldn’t be displayed. Reload this page to try again.";
}
