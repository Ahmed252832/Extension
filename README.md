[README_BrowserMind_v0.4.2.md](https://github.com/user-attachments/files/31588984/README_BrowserMind_v0.4.2.md)
# 🧠 BrowserMind

### Your private browser memory — saved locally on your computer.

BrowserMind remembers useful webpages you visit and lets you find them later using search, timeline, topics, sessions, notes, and collections.

**No AI model download. No API key. No cloud backend.**

---

## ⬇️ Download BrowserMind

### 👉 [Download BrowserMind v0.4.2](https://github.com/Ahmed252832/Extension/archive/refs/heads/main.zip)

After downloading, **extract the ZIP file** first.

---

## 🚀 Easy Installation

### Step 1 — Open Chrome Extensions

Copy this into Chrome's address bar:

```text
chrome://extensions/
```

Turn **Developer mode** ON from the top-right corner.

### Step 2 — Load BrowserMind

Click **Load unpacked**.

Select the extracted folder:

```text
Extension-main
```

### Step 3 — Pin and Use

Click Chrome's **Extensions 🧩** icon → find **BrowserMind** → click the **Pin 📌** icon.

Now click the **BrowserMind icon** whenever you want to open your browser memory side panel.

✅ That's it — BrowserMind is ready.

> If BrowserMind does not immediately remember a page that was already open, refresh that page once with **Ctrl + R**.

---

## 🧪 Quick Test

After installing:

1. Open 2–3 normal webpages or articles.
2. Stay on each page for a few seconds.
3. Open BrowserMind from the toolbar.
4. Go to **Memories**.
5. Your visited pages should appear there.

Try searching for something you recently read.

---

## ✨ What BrowserMind Can Do

- 🧠 Automatically save useful webpage memories
- 🔎 Search saved browsing memories
- 📝 Create lightweight local summaries
- 🏷 Auto-detect tags and broad topics
- 🇧🇩 Search using Bangla + English phrases
- 📅 Understand searches such as `TCP congestion last week`
- ⭐ Favorite memories
- 📌 Pin important memories
- 🗒 Add personal notes and manual tags
- ⚡ Create quick standalone notes
- 🕒 Browse memories through a timeline
- 🏷 Explore memories by topic
- 🔗 See related memories
- 🕸 View a local memory relationship graph
- 🧭 Automatically group browsing into research sessions
- ▶️ Resume one particular research session
- 📚 Save research sessions as collections
- 📊 View browsing statistics and weekly reports
- 🔥 See a 12-week activity heatmap
- 🎯 Set a weekly reading goal
- 🔐 Exclude websites from tracking
- ⏸ Pause/resume tracking
- 🗑 Configure retention and delete data
- 📤 Export memories as a JSON backup
- 📥 Import a previous backup
- 🧹 Clean duplicate memories

---

## ▶️ Research Session Resume

BrowserMind groups pages that you browsed close together into research sessions.

Each session has its own **Resume this session** button.

When you press it:

- Only **that selected session** is resumed.
- BrowserMind opens **only the last page** of that session.
- It does **not** open every page at once.
- You can click an individual page title inside a session to open only that specific page.

---

## 🔍 Example Searches

```text
TCP congestion
```

```text
TCP congestion last week
```

```text
গত সপ্তাহে TCP congestion নিয়ে পড়েছিলাম
```

BrowserMind searches locally through page titles, topics, tags, summaries, notes, domains, and captured page text.

---

## 🔐 Privacy

BrowserMind is designed as a **local-first extension**.

This version does **not** use:

- OpenAI API
- Gemini Nano
- ChatGPT API
- External AI services
- A BrowserMind cloud server

Summaries, tags, topics, search ranking, timelines, sessions, graphs, and statistics are processed locally by the extension.

Saved browser memories are stored in:

```text
chrome.storage.local
```

BrowserMind also skips common login/payment-style URLs and webpages containing password fields.

You can pause tracking, exclude websites, export your data, or delete your memories from **Privacy & Data**.

---

## 💾 Memory Capacity

BrowserMind keeps up to **1,200 saved webpage memories** for responsive performance.

- Revisiting the same URL updates the existing memory instead of normally creating another copy.
- The extension requests `unlimitedStorage` for its local memory library.
- The 1,200-memory cap is an app performance choice.

---

## 🧭 Main Sections

| Section | Purpose |
|---|---|
| 🏠 Home | Dashboard and recent activity |
| 🧠 Memories | Search and manage saved pages |
| 🕒 Timeline | Browse memories by date |
| 🏷 Topics | Explore topics and memory graph |
| 🧭 Sessions | Resume research sessions |
| 📚 Collections | Organize related memories |
| 📊 Insights | Statistics, heatmap and weekly report |
| ⚙ Privacy | Tracking, backup and deletion controls |

---

## 🔄 Updating BrowserMind

If you download a newer version later:

1. Replace the old project files with the new files.
2. Open `chrome://extensions/`.
3. Find BrowserMind.
4. Click **Reload ↻**.
5. Refresh already-open webpages once.

If you remove the extension and install it again as a different unpacked installation, Chrome may treat it as a new extension and previous local data may not automatically follow it. Export a backup first when needed.

---

## 🛠 Technical Information

- **Version:** 0.4.2
- **Chrome:** 114+
- **Manifest:** V3
- **UI:** Chrome Side Panel
- **Storage:** `chrome.storage.local`
- **AI/API required:** No

### Project files

```text
manifest.json
content.js
service-worker.js
sidepanel.html
sidepanel.css
sidepanel.js
README.md
```

---

## ❤️ BrowserMind

BrowserMind is built for people who read, research, study, and browse a lot — but don't want useful information to disappear into browser history.

**Browse → Remember → Search → Resume.**
