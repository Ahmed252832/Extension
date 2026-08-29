# BrowserMind v0.4 Complete

A **local-first Chrome extension** that turns useful browsing into a searchable personal memory system — without an AI model, API key, or cloud backend.

## Included features

- Automatic webpage memory capture
- Lightweight local extractive summaries
- Auto tags and broad topic classification
- Smart keyword + mixed Bangla/English search
- Date-aware queries such as `TCP congestion last week` and `গত সপ্তাহে TCP congestion`
- Match percentage
- Favorites and pinned memories
- Personal notes and manual tags
- Quick standalone notes
- Website favicons
- Dashboard with today/week stats
- Weekly activity chart
- Browsing/reading time tracking while pages are visible
- Top topics and top websites
- Timeline: Today / 7 days / 30 days / all
- Topic dashboard
- Clickable memory relationship graph
- Related-memory recommendations
- Research session grouping
- Resume research with a session chooser (pick the exact session you want; reopens up to the 5 most recent pages from that session)
- Save a research session as a collection
- Collections and collection assignment
- “On This Day” / memory echoes
- 12-week activity heatmap
- Weekly report
- Most-active hour/day + averages
- Weekly reading goal
- Privacy exclude list
- Pause/resume tracking
- Retention / auto-delete settings
- Export/import JSON backup
- Duplicate cleaner
- Delete today / last 7 days / all
- Sensitive login/payment-style paths are skipped by default

## Install / update

1. Extract the folder if you downloaded the ZIP.
2. Open Chrome and go to `chrome://extensions/`.
3. Turn **Developer mode** ON.
4. If an older BrowserMind is already loaded, you can either remove it and use **Load unpacked**, or replace the old project files with these files and click **Reload**.
5. Select the `BrowserMind_v0.4_Complete` folder.
6. Pin BrowserMind from the Extensions menu.
7. Open several normal articles/pages and spend at least a few seconds on each.
8. Click the BrowserMind icon to open the side panel.

## Important after updating from v0.3

Refresh already-open webpages with `Ctrl + R` so the new content script starts tracking them.

## Suggested tests

- Search: `TCP congestion`
- Search: `TCP congestion last week`
- Search: `গত সপ্তাহে TCP congestion নিয়ে পড়েছিলাম`
- Favorite and pin a memory
- Edit a memory and add tags
- Create a collection and assign memories
- Browse 3–5 pages close together, then check **Sessions**
- Check **Insights** after collecting some memories
- Export a backup from **Privacy & Data**

## Data and privacy

BrowserMind v0.4 does not use Gemini Nano, OpenAI, or another remote AI model. Its summary, topic/tag extraction, search ranking, timeline, graph, sessions, and statistics are computed locally by extension JavaScript. Browser memory is stored in `chrome.storage.local`.

The extension requests `unlimitedStorage` so a larger local memory library does not hit the normal small storage quota. It still caps captured memories at 1,200 for responsive side-panel performance.

## Files

- `manifest.json` — Manifest V3 config
- `content.js` — webpage text extraction and activity heartbeat
- `service-worker.js` — summaries, tags, topic processing, privacy and storage
- `sidepanel.html` — complete UI
- `sidepanel.css` — styling
- `sidepanel.js` — dashboard, search, timeline, topics, graph, sessions, collections, insights and privacy controls


## Memory capacity

- BrowserMind keeps up to **1,200 saved page memories** for performance.
- Revisiting the same URL updates that memory instead of creating a duplicate.
- Favorites/pins can also be protected from optional retention cleanup.
- `unlimitedStorage` is requested, so the 1,200 limit is an app performance choice rather than Chrome's normal storage quota.

## v0.4.2 session resume behavior

- **Resume this session** now opens **only the last page** from that selected session.
- It no longer opens several tabs at once.
- The visible page titles inside each session are clickable, so you can open **one specific page** from the session.
- Choosing one session never resumes any other session.
