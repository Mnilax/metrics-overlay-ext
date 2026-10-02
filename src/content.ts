/**
 * Content script — triggers on X profile pages, extracts metrics, renders overlay.
 * Uses MutationObserver to handle SPA navigation.
 */

import { extractMetrics } from "./extract";
import { createPanel, removePanel } from "./panel";
import { profileHandle } from "./navigation";

const DEBOUNCE_MS = 1500;

let lastUrl = "";
let lastMetrics = "";
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function handlePageChange(refresh = false): void {
  const currentUrl = window.location.href;
  const changed = currentUrl !== lastUrl;
  if (!changed && !refresh) return;
  lastUrl = currentUrl;
  if (changed) {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = null;
    lastMetrics = "";
    removePanel();
  }
  if (!profileHandle(currentUrl)) {
    removePanel();
    return;
  }
  if (debounceTimer) return;

  // Wait for DOM to settle (X is an SPA, DOM updates async)
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    try {
      const metrics = extractMetrics();
      const signature = JSON.stringify(metrics);
      if (signature !== lastMetrics) {
        createPanel(metrics);
        lastMetrics = signature;
      }
    } catch (err) {
      console.warn("[XMO] Failed to extract metrics:", err);
    }
  }, DEBOUNCE_MS);
}

// Initial check
handlePageChange();

// Observe async profile data as well as SPA navigation. Identical metrics do not
// recreate the panel, so our own DOM mutations cannot trigger a render loop.
const observer = new MutationObserver(() => {
  handlePageChange(true);
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
  characterData: true,
});

// Fallback: popstate for back/forward
window.addEventListener("popstate", () => handlePageChange());
