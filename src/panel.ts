/**
 * Render a compact overlay panel in Shadow DOM.
 * Isolated from the host page's styles.
 */

import { ProfileMetrics } from "./extract";

const PANEL_ID = "xmo-metrics-panel";

const STYLES = `
  :host {
    all: initial;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
    color: #e7e9ea;
  }
  .panel {
    position: fixed;
    top: 80px;
    right: 16px;
    width: 260px;
    background: #16181c;
    border: 1px solid #2f3336;
    border-radius: 12px;
    padding: 16px;
    z-index: 999999;
    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
    transition: transform 0.2s ease;
  }
  .panel.collapsed {
    transform: translateX(calc(100% + 16px));
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .title {
    font-weight: 700;
    font-size: 14px;
  }
  .toggle {
    background: none;
    border: 1px solid #2f3336;
    color: #e7e9ea;
    border-radius: 6px;
    padding: 2px 8px;
    cursor: pointer;
    font-size: 11px;
  }
  .toggle:hover { background: #2f3336; }
  .metrics {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .metric {
    background: #1d1f23;
    border-radius: 8px;
    padding: 8px;
  }
  .metric-label {
    font-size: 10px;
    color: #71767b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .metric-value {
    font-size: 16px;
    font-weight: 700;
    margin-top: 2px;
  }
  .metric-value.na { color: #71767b; }
  .badge {
    display: inline-block;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 600;
    margin-top: 8px;
  }
  .badge.high { background: #1d9bf0; color: white; }
  .badge.medium { background: #f7931a; color: white; }
  .badge.low { background: #71767b; color: white; }
  .footer {
    margin-top: 10px;
    font-size: 10px;
    color: #71767b;
    text-align: center;
  }
  .tab-btn {
    position: fixed;
    top: 80px;
    right: 0;
    background: #1d9bf0;
    color: white;
    border: none;
    border-radius: 8px 0 0 8px;
    padding: 8px 6px;
    cursor: pointer;
    writing-mode: vertical-rl;
    font-size: 11px;
    z-index: 999998;
    display: none;
  }
  .panel.collapsed ~ .tab-btn { display: block; }
`;

export function createPanel(metrics: ProfileMetrics): void {
  // Remove existing panel
  const existing = document.getElementById(PANEL_ID);
  if (existing) existing.remove();

  // Create host element
  const host = document.createElement("div");
  host.id = PANEL_ID;
  const shadow = host.attachShadow({ mode: "closed" });

  // Style
  const style = document.createElement("style");
  style.textContent = STYLES;
  shadow.appendChild(style);

  // Panel
  const panel = document.createElement("div");
  panel.className = "panel";

  const naClass = (v: string) => (v === "n/a" ? "na" : "");

  panel.innerHTML = `
    <div class="header">
      <span class="title">📊 Metrics</span>
      <button class="toggle" id="xmo-collapse">—</button>
    </div>
    <div class="metrics">
      <div class="metric">
        <div class="metric-label">Followers</div>
        <div class="metric-value ${naClass(metrics.followers)}">${metrics.followers}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Following</div>
        <div class="metric-value ${naClass(metrics.following)}">${metrics.following}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Posts</div>
        <div class="metric-value ${naClass(metrics.posts)}">${metrics.posts}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Joined</div>
        <div class="metric-value ${naClass(metrics.joinDate)}" style="font-size:12px">${metrics.joinDate}</div>
      </div>
    </div>
    ${metrics.verified ? '<span class="badge high">✓ Verified</span>' : ""}
    ${metrics.activityScore !== "n/a" ? `<span class="badge ${metrics.activityScore}">${metrics.activityScore} activity</span>` : ""}
    <div class="footer">X Metrics Overlay — unofficial, for research</div>
  `;

  // Tab button for collapsed state
  const tab = document.createElement("button");
  tab.className = "tab-btn";
  tab.textContent = "📊";

  shadow.appendChild(panel);
  shadow.appendChild(tab);

  // Toggle collapse
  const collapseBtn = shadow.getElementById("xmo-collapse")!;
  collapseBtn.addEventListener("click", () => {
    panel.classList.toggle("collapsed");
    collapseBtn.textContent = panel.classList.contains("collapsed") ? "+" : "—";
  });
  tab.addEventListener("click", () => {
    panel.classList.remove("collapsed");
    collapseBtn.textContent = "—";
  });

  document.body.appendChild(host);
}

export function removePanel(): void {
  document.getElementById(PANEL_ID)?.remove();
}
