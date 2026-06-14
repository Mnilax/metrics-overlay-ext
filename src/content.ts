/**
 * Content script — triggers on X profile pages, extracts metrics, renders overlay.
 * Uses MutationObserver to handle SPA navigation.
 */

import { extractMetrics } from "./extract";
import { createPanel, removePanel } from "./panel";

const PROFILE_PATTERN = /^https?:\/\/(x|twitter)\.com\/([A-Za-z0-9_]+)\/?$/;
const DEBOUNCE_MS = 1500;

let lastUrl = "";
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function isProfilePage(): boolean {
  return PROFILE_PATTERN.test(window.location.href);
}

function handlePageChange(): void {
  const currentUrl = window.location.href;
  if (currentUrl === lastUrl) return;
  lastUrl = currentUrl;

  if (debounceTimer) clearTimeout(debounceTimer);

  if (!isProfilePage()) {
    removePanel();
    return;
  }

  // Wait for DOM to settle (X is an SPA, DOM updates async)
  debounceTimer = setTimeout(() => {
    try {
      const metrics = extractMetrics();
      createPanel(metrics);
    } catch (err) {
      console.warn("[XMO] Failed to extract metrics:", err);
    }
  }, DEBOUNCE_MS);
}

// Initial check
handlePageChange();

// SPA navigation detection via MutationObserver on <title>
const observer = new MutationObserver(() => {
  handlePageChange();
});

observer.observe(document.querySelector("title") || document.head, {
  childList: true,
  subtree: true,
  characterData: true,
});

// Fallback: popstate for back/forward
window.addEventListener("popstate", handlePageChange);
