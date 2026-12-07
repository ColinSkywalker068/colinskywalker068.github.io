const viewer = document.getElementById("cv-viewer");
const fallback = document.getElementById("cv-fallback");
const status = document.getElementById("cv-viewer-status");

fallback.hidden = true;
status.hidden = false;
status.textContent = "Loading CV…";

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

async function renderCV() {
  const { GlobalWorkerOptions, getDocument, TextLayer } = await import("./pdfjs/pdf.min.mjs");
  GlobalWorkerOptions.workerSrc = new URL("./pdfjs/pdf.worker.min.mjs", import.meta.url).href;

  const documentTask = getDocument({
    url: viewer.dataset.pdf,
    disableWorkerRendering: true,
    useWasm: false,
  });
  const pages = document.createDocumentFragment();
  const resizeObserver = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      const scale = contentRect.width / Number(target.dataset.pageWidth);
      target.style.setProperty("--cv-page-scale", String(scale));
    }
  });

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

  viewer.append(pages);
  viewer.hidden = false;
  for (const sheet of viewer.children) resizeObserver.observe(sheet);
  status.hidden = true;
}

renderCV().catch(() => {
  status.textContent = "The PDF couldn’t be displayed. A text version is shown below.";
  fallback.hidden = false;
});
