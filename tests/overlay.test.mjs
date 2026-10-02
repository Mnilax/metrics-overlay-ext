import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { buildSync } from "esbuild";
import { JSDOM } from "jsdom";

async function loadSource(name) {
  const result = buildSync({
    entryPoints: [fileURLToPath(new URL(`../src/${name}.ts`, import.meta.url))],
    bundle: true, write: false, format: "esm", platform: "browser",
  });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
}

function useDOM(html = "") {
  const dom = new JSDOM(html, { url: "https://x.com/alice" });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.MutationObserver = dom.window.MutationObserver;
  return dom;
}

test("profile routes accept queries and tabs but exclude global routes", async () => {
  const { profileHandle } = await loadSource("navigation");
  for (const url of ["https://x.com/alice?lang=en", "https://twitter.com/alice/media", "https://x.com/alice/"]) {
    assert.equal(profileHandle(url), "alice");
  }
  for (const url of ["https://x.com/home", "https://x.com/search?q=alice", "https://x.com/i", "https://x.com/alice/status/123", "https://evil.test/alice"]) {
    assert.equal(profileHandle(url), null);
  }
});

test("hostile metric text stays text and collapse/restore still works", async () => {
  const dom = useDOM();
  const attach = dom.window.HTMLElement.prototype.attachShadow;
  let shadow;
  dom.window.HTMLElement.prototype.attachShadow = function (opts) {
    shadow = attach.call(this, opts);
    return shadow;
  };
  const { createPanel, removePanel } = await loadSource("panel");
  const payload = '<img src="https://evil.test/tracker" onerror="alert(1)">';
  createPanel({ followers: payload, following: "10", posts: "n/a", joinDate: payload,
    displayName: "Alice", handle: "@alice", verified: true, activityScore: payload });
  assert.equal(shadow.querySelector("[data-metric=followers]").textContent, payload);
  assert.equal(shadow.querySelector("img"), null);
  assert.equal(shadow.querySelectorAll(".badge").length, 1);
  shadow.querySelector(".toggle").click();
  assert.equal(shadow.querySelector(".panel").classList.contains("collapsed"), true);
  shadow.querySelector(".tab-btn").click();
  assert.equal(shadow.querySelector(".panel").classList.contains("collapsed"), false);
  removePanel();
  assert.equal(document.getElementById("xmo-metrics-panel"), null);
  dom.window.close();
});

test("followers and verification belong to the current profile", async () => {
  const dom = useDOM(`<div data-testid="UserName"><span>Alice</span></div>
    <a href="/alice/verified_followers">12K Followers</a><a href="/alice/following">123 Following</a>
    <a href="/other/followers">999 Followers</a><div data-testid="icon-verified"></div>`);
  const { extractMetrics } = await loadSource("extract");
  assert.equal(extractMetrics().followers, "12K");
  assert.equal(extractMetrics().following, "123");
  assert.equal(extractMetrics().verified, false);
  dom.window.close();
});

test("late profile data refreshes without recreating unchanged panels", async (t) => {
  const dom = useDOM('<div data-testid="UserJoinDate">Joined January 2020</div>');
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const observers = [];
  globalThis.MutationObserver = class extends dom.window.MutationObserver {
    constructor(callback) {
      super(callback);
      observers.push(this);
    }
  };
  const attach = dom.window.HTMLElement.prototype.attachShadow;
  let shadow;
  dom.window.HTMLElement.prototype.attachShadow = function (opts) {
    shadow = attach.call(this, opts);
    return shadow;
  };
  await loadSource("content");
  t.mock.timers.tick(1500);
  const first = document.getElementById("xmo-metrics-panel");
  assert.ok(first);
  await Promise.resolve();
  t.mock.timers.tick(1500);
  assert.equal(document.getElementById("xmo-metrics-panel"), first);
  document.querySelector('[data-testid="UserJoinDate"]').textContent = "Joined February 2021";
  await Promise.resolve();
  t.mock.timers.tick(1500);
  assert.equal(shadow.querySelector("[data-metric=joinDate]").textContent, "February 2021");
  dom.window.history.pushState({}, "", "/home");
  dom.window.dispatchEvent(new dom.window.PopStateEvent("popstate"));
  assert.equal(document.getElementById("xmo-metrics-panel"), null);
  for (const observer of observers) observer.disconnect();
  dom.window.close();
});

test("manifest refers only to shipped assets", () => {
  const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8"));
  for (const path of [...Object.values(manifest.icons || {}), ...manifest.content_scripts.flatMap(s => [...s.js, ...s.css])]) {
    assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), `missing asset: ${path}; run build first`);
  }
});
