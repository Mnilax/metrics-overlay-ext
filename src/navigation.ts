const RESERVED_PATHS = new Set([
  "home", "explore", "notifications", "messages", "search", "settings",
  "i", "login", "logout", "signup", "compose", "intent", "share",
]);

export function profileHandle(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !["x.com", "twitter.com"].includes(parsed.hostname)) return null;
    const match = parsed.pathname.match(/^\/([A-Za-z0-9_]{1,15})(?:\/(?:with_replies|media|highlights|articles))?\/?$/);
    if (!match || RESERVED_PATHS.has(match[1].toLowerCase())) return null;
    return match[1];
  } catch {
    return null;
  }
}
