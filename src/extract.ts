/**
 * Extract profile metrics from X DOM.
 * Graceful degradation — returns "n/a" when selectors change.
 */

export interface ProfileMetrics {
  displayName: string;
  handle: string;
  followers: string;
  following: string;
  posts: string;
  joinDate: string;
  verified: boolean;
  activityScore: string; // "high" | "medium" | "low" | "n/a"
}

function safeText(selector: string): string {
  try {
    const el = document.querySelector(selector);
    return el?.textContent?.trim() || "n/a";
  } catch {
    return "n/a";
  }
}

function parseCount(text: string): number {
  if (!text || text === "n/a") return 0;
  const cleaned = text.replace(/,/g, "").toLowerCase();
  const match = cleaned.match(/([\d.]+)\s*([kmb])?/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  const suffix = match[2];
  if (suffix === "k") return num * 1000;
  if (suffix === "m") return num * 1_000_000;
  if (suffix === "b") return num * 1_000_000_000;
  return num;
}

function estimateActivity(posts: string, joinDate: string): string {
  const postCount = parseCount(posts);
  if (postCount === 0) return "n/a";
  // Rough estimate: >10k posts = high, >1k = medium, else low
  if (postCount > 10000) return "high";
  if (postCount > 1000) return "medium";
  return "low";
}

export function extractMetrics(): ProfileMetrics {
  // Try multiple selector strategies for resilience
  const displayName =
    safeText('[data-testid="UserName"] span:first-child') ||
    safeText('div[dir="ltr"] span');

  const handle =
    safeText('[data-testid="UserName"] div[dir="ltr"] span') || "n/a";

  // Followers/following links
  let followers = "n/a";
  let following = "n/a";
  try {
    const links = document.querySelectorAll('a[href*="/followers"], a[href*="/following"], a[href*="/verified_followers"]');
    for (const link of links) {
      const href = (link as HTMLAnchorElement).href;
      const text = link.textContent?.trim() || "";
      if (href.includes("/followers") && !href.includes("/following")) {
        followers = text.split(" ")[0] || "n/a";
      } else if (href.includes("/following")) {
        following = text.split(" ")[0] || "n/a";
      }
    }
  } catch { /* graceful */ }

  // Post count from header nav
  let posts = "n/a";
  try {
    const headerItems = document.querySelectorAll('[data-testid="UserProfileHeader_Items"] span, h2[dir="ltr"]');
    for (const el of headerItems) {
      const t = el.textContent?.trim() || "";
      if (/\d/.test(t) && /(post|tweet)/i.test(t)) {
        posts = t.replace(/(posts?|tweets?)/i, "").trim();
        break;
      }
    }
    // Fallback: look in the primary column heading
    if (posts === "n/a") {
      const heading = document.querySelector('[data-testid="primaryColumn"] h2');
      if (heading?.parentElement) {
        const sibling = heading.parentElement.querySelector('div');
        if (sibling?.textContent?.match(/\d/)) {
          posts = sibling.textContent.replace(/(posts?|tweets?)/i, "").trim();
        }
      }
    }
  } catch { /* graceful */ }

  // Join date
  let joinDate = "n/a";
  try {
    const dateEl = document.querySelector('[data-testid="UserJoinDate"]');
    joinDate = dateEl?.textContent?.replace("Joined ", "").trim() || "n/a";
  } catch { /* graceful */ }

  // Verified badge
  let verified = false;
  try {
    verified = !!document.querySelector('[data-testid="icon-verified"]');
  } catch { /* graceful */ }

  return {
    displayName,
    handle,
    followers,
    following,
    posts,
    joinDate,
    verified,
    activityScore: estimateActivity(posts, joinDate),
  };
}
