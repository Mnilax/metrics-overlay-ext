# X Profile Metrics Overlay

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Browser extension (Manifest V3) that overlays a compact metrics panel on X (Twitter) profile pages. Shows followers, following, posts, join date, verified status, and estimated activity level.

> ⚠️ **Unofficial, for research purposes only.** Not affiliated with X/Twitter.

## Features

- **Shadow DOM overlay** — isolated styles, won't break X's layout
- **Graceful degradation** — shows "n/a" when selectors change, never crashes
- **SPA-aware** — MutationObserver detects X's client-side navigation
- **Collapsible panel** — minimize with one click, tab button to restore
- **Permissions** — `activeTab` plus host access to `x.com` and `twitter.com`, as listed in `manifest.json`

## Install (Developer Mode)

1. Clone this repo
2. `npm install && npm run build`
3. Open `chrome://extensions` → Enable Developer Mode
4. Click "Load unpacked" → select this folder
5. Navigate to any X profile (e.g., `x.com/elonmusk`)

## Build

Use Node.js 20+ (22 LTS recommended) for the DOM regression tests. CI builds and tests on Node.js 22.

```bash
npm install
npm run build    # one-time build
npm run watch    # rebuild on changes
npm run typecheck
npm test         # offline DOM fixtures, including hostile text and profile routing
```

## Architecture

```
src/
├── content.ts   # Entry point — SPA navigation detection, triggers extract+panel
├── extract.ts   # DOM scraping with multiple selector fallbacks
└── panel.ts     # Shadow DOM overlay rendering
```

## Extracted Metrics

| Metric | Source |
|--------|--------|
| Followers | Profile link text |
| Following | Profile link text |
| Posts | Header/nav count |
| Join Date | UserJoinDate test ID |
| Verified | Verified icon presence |
| Activity | Estimated from post count |

The activity label uses lifetime post-count thresholds; it does not measure recent posting frequency. Extraction depends on X's current DOM and English post-count labels. Live X behavior requires a browser check after selectors change.

## License

MIT
