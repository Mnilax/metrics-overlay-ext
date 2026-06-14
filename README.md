# X Profile Metrics Overlay

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Browser extension (Manifest V3) that overlays a compact metrics panel on X (Twitter) profile pages. Shows followers, following, posts, join date, verified status, and estimated activity level.

> ⚠️ **Unofficial, for research purposes only.** Not affiliated with X/Twitter.

<!-- TODO: add GIF showing overlay on a real X profile page -->
![Demo](assets/demo.gif)

## Features

- **Shadow DOM overlay** — isolated styles, won't break X's layout
- **Graceful degradation** — shows "n/a" when selectors change, never crashes
- **SPA-aware** — MutationObserver detects X's client-side navigation
- **Collapsible panel** — minimize with one click, tab button to restore
- **Minimal permissions** — `activeTab` + host permission for `x.com` only

## Install (Developer Mode)

1. Clone this repo
2. `npm install && npm run build`
3. Open `chrome://extensions` → Enable Developer Mode
4. Click "Load unpacked" → select this folder
5. Navigate to any X profile (e.g., `x.com/elonmusk`)

## Build

```bash
npm install
npm run build    # one-time build
npm run watch    # rebuild on changes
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

## License

MIT
