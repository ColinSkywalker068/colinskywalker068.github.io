const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

function openPage({ preference, saved, blocked = false }) {
  const filters = { dark: preference === "dark", light: preference === "light" };
  const values = new Map(saved ? [["theme", saved]] : []);
  const attributes = {};
  const events = {};
  const control = {
    addEventListener(name, listener) { events[name] = listener; },
    setAttribute(name, value) { this[name] = value; },
  };
  const context = vm.createContext({
    localStorage: {
      getItem(key) { if (blocked) throw Error("blocked"); return values.get(key); },
      setItem(key, value) { if (blocked) throw Error("blocked"); values.set(key, value); },
    },
    window: {
      matchMedia(query) {
        const mode = query.includes("dark") ? "dark" : "light";
        return { matches: filters[mode], addEventListener() {} };
      },
    },
    document: {
      documentElement: { setAttribute(name, value) { attributes[name] = value; } },
      getElementById(id) { return id === "light-toggle" ? control : id.startsWith("highlight_theme_") ? {} : null; },
      querySelector() { return null; },
      getElementsByTagName() { return []; }, getElementsByClassName() { return []; },
      addEventListener(name, listener) { if (name === "DOMContentLoaded") listener(); },
    },
  });
  const js = readFileSync("assets/js/theme.js", "utf8");
  vm.runInContext(js + "\ninitTheme();", context);
  return { attributes, values, click: () => events.click() };
}

test("first visit follows the system and falls back to night", () => {
  for (const [preference, expected] of [["dark", "dark"], ["light", "light"], [undefined, "dark"]]) {
    assert.equal(openPage({ preference }).attributes["data-theme"], expected);
  }
});

test("the button switches on the first click and saves the manual choice", () => {
  const page = openPage({ preference: "light" });
  page.click();
  assert.equal(page.attributes["data-theme"], "dark");
  assert.equal(page.values.get("theme"), "dark");
  page.click();
  assert.equal(page.attributes["data-theme"], "light");
  assert.equal(openPage({ preference: "dark", saved: "light" }).attributes["data-theme"], "light");
});

test("blocked browser storage still allows switching", () => {
  const page = openPage({ preference: "dark", blocked: true });
  assert.equal(page.attributes["data-theme"], "dark");
  page.click();
  assert.equal(page.attributes["data-theme"], "light");
});
