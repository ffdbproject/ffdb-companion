# FFDB Companion — Browser Extension

Browser extension for **Chrome, Edge, Brave, and Firefox** (Manifest V3) that connects researchers and nature enthusiasts to the **Flora and Fauna Database of Bangladesh (FFDB)**.

## Features

1. **Right-Click Species Lookup (Any Webpage or PDF):**
   - Highlight any scientific, English, or Bengali species name on a news article, research paper, or webpage → right-click → **Look up "..." in FFDB**.
   - Shows Global & Bangladesh IUCN status, taxonomy family, direct thumbnail, and an **Open in FFDB** link (or **Contribute to FFDB** if missing).
2. **Popup Search:**
   - Click the FFDB Companion toolbar icon to search the entire FFDB catalog offline.
3. **Live Badges on Wikipedia, GBIF, and iNaturalist:**
   - Automatically detects organism/taxon pages on `en.wikipedia.org`, `gbif.org/species/*`, and `inaturalist.org/taxa/*`.
   - Shows **In FFDB · [IUCN Status]** (linking straight to the FFDB species page) or **Not in FFDB · Contribute +** (opening `/contribute?scientific_name=...` pre-filled).
4. **Zero-Spam Local Caching:**
   - Downloads `/api/public/data-dump?format=json` **once every 24 hours** into `chrome.storage.local` so all lookups and badge checks run offline in `<1 ms`.

---

## How to Install & Test Locally

### Chrome / Edge / Brave
1. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the `ffdb-companion` folder.
4. Pin **FFDB Companion** to your toolbar and try:
   - Clicking the icon and searching `tiger` or `Panthera`.
   - Opening `https://en.wikipedia.org/wiki/Bengal_tiger` or `https://www.gbif.org/species/5219416` to see the **In FFDB** badge.
   - Highlighting any species name on any webpage → right-click → **Look up "..." in FFDB**.

### Firefox
1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...** and select `ffdb-companion/manifest.json`.

---

## Publishing to Chrome Web Store / Firefox Add-ons

1. Zip the contents of `ffdb-companion/` (make sure `manifest.json` is at the root of the `.zip`, not inside a subfolder).
2. Upload to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) or [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/).
3. Only `storage`, `contextMenus`, and `https://ffdb.bd/*` are requested — no broad `<all_urls>` host permission is required.
