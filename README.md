<div align="center">

# FFDB Companion

**Browser extension for looking up Bangladesh flora & fauna anywhere on the web — with live FFDB coverage badges on Wikipedia, GBIF, and iNaturalist.**

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-0D7C66.svg)](manifest.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![FFDB](https://img.shields.io/badge/FFDB-ffdb.bd-10a37f.svg)](https://ffdb.bd)

[Website](https://ffdb.bd) · [API Docs](https://ffdb.bd/api-docs) · [Contribute Species](https://ffdb.bd/contribute) · [Report Issue](https://github.com/ffdbproject/ffdb-companion/issues)

</div>

---

## Overview

**FFDB Companion** connects researchers, students, and nature enthusiasts to the **Flora and Fauna Database of Bangladesh (FFDB)** while browsing the web. It works on **Chrome, Edge, Brave, and Firefox** without tracking or background server spam.

---

## Key Features

- **Right-Click Species Lookup (Any Webpage or PDF):** Highlight any scientific, English, or Bengali species name on a news article, research paper, or webpage → right-click → **Look up "..." in FFDB** to view its IUCN status, family, photo, and FFDB link.
- **Offline Toolbar Search:** Click the FFDB Companion icon to search all published FFDB species instantly by scientific, English, or Bengali name.
- **Live Badges on Wikipedia, GBIF & iNaturalist:** Automatically detects taxon pages on `en.wikipedia.org/wiki/*`, `gbif.org/species/*`, and `inaturalist.org/taxa/*`:
  - **In FFDB · [IUCN Status]:** Links straight to the species page on FFDB.
  - **Not in FFDB · Contribute +:** Opens `https://ffdb.bd/contribute?scientific_name=...` with the binomial scientific name pre-filled.
- **Zero-Spam Local Caching:** Downloads FFDB's public dataset (`/api/public/data-dump?format=json`) once every 24 hours into `storage.local` so all lookups and badge checks run offline in `<1 ms`.

---

## Project Structure

```
ffdb-companion/
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── src/
│   ├── background.js      # 24h dataset sync, context menu, and local lookup handler
│   ├── content-badge.js   # Taxon extraction & badge injection (Wikipedia, GBIF, iNaturalist)
│   ├── content-badge.css  # Floating badge styles
│   ├── lookup.html        # Right-click mini lookup window
│   ├── lookup.js          # Lookup window controller (auto-closes on navigation)
│   ├── popup.html         # Toolbar search popup
│   ├── popup.css          # Light/dark popup styles
│   ├── popup.js           # Toolbar search controller
│   └── render.js          # Shared species card renderer
├── manifest.json          # Chrome / Edge / Brave Manifest V3 (service_worker)
├── manifest.firefox.json  # Firefox AMO Manifest V3 (background.scripts + data_collection_permissions)
├── LICENSE
└── README.md
```

---

## Installation (Local Development)

### Chrome / Edge / Brave
1. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the `ffdb-companion` folder.

### Firefox
1. Copy `manifest.firefox.json` over `manifest.json` (or package using `manifest.firefox.json` as `manifest.json`), because Firefox MV3 uses `background.scripts` rather than Chrome's `background.service_worker`.
2. Open `about:debugging#/runtime/this-firefox` → click **Load Temporary Add-on...** → select `manifest.json`.

---

## Permissions & Privacy

| Permission | Purpose |
|---|---|
| `storage` | Cache the slim public FFDB species index locally for 24 hours. |
| `contextMenus` | Provide the right-click **Look up "..." in FFDB** menu item. |
| `https://ffdb.bd/*` | Fetch the public open-data JSON dump (`/api/public/data-dump?format=json`). |
| Content scripts (`wikipedia.org`, `gbif.org`, `inaturalist.org`) | Read the page's taxon name locally to display the **In FFDB / Contribute +** badge. |

- **No analytics, no tracking, and no personal data collection** (`data_collection_permissions.required = ["none"]`).
- Selected text and visited URLs are never sent to FFDB servers; all matching runs locally against the cached index.

---

## Packaging for Store Submission

Create two separate `.zip` archives with `manifest.json` at the archive root:
- **Chrome Web Store / Edge:** Package `icons/`, `src/`, and `manifest.json`.
- **Firefox Add-ons (AMO):** Package `icons/`, `src/`, and `manifest.firefox.json` renamed to `manifest.json`.

---

## License

- **Extension Software:** [MIT License](LICENSE)
- **FFDB Species Data:** [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)
