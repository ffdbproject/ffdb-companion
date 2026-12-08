const API_DUMP_URL = 'https://ffdb.bd/api/public/data-dump?format=json';
const STORAGE_KEY = 'ffdb_species_index_v1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const CONTEXT_MENU_ID = 'ffdb-lookup-selection';

let inflightSync = null;

function normalizeName(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function slimRecord(sp) {
  const primaryImg =
    (Array.isArray(sp.images) &&
      (sp.images.find((i) => i && i.is_primary)?.image_url || sp.images[0]?.image_url)) ||
    null;

  return {
    id: sp.public_id,
    s: sp.scientific_name || '',
    e: sp.english_name || '',
    b: sp.bengali_name || '',
    c: sp.category || '',
    i: sp.conservation_status || '',
    bi: sp.bd_conservation_status || '',
    f: sp.taxonomy?.family || '',
    img: primaryImg,
  };
}

async function getStoredCache() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  return data[STORAGE_KEY] || null;
}

async function syncSpeciesIndex(force = false) {
  const existing = await getStoredCache();
  if (!force && existing && Date.now() - existing.syncedAt < CACHE_TTL_MS && Array.isArray(existing.items)) {
    return existing;
  }

  if (inflightSync) return inflightSync;

  inflightSync = (async () => {
    try {
      const res = await fetch(API_DUMP_URL, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const rawList = Array.isArray(json.data) ? json.data : [];
      const items = rawList.filter((sp) => sp && sp.public_id && sp.scientific_name).map(slimRecord);
      const record = {
        syncedAt: Date.now(),
        total: items.length,
        items,
      };
      await chrome.storage.local.set({ [STORAGE_KEY]: record });
      return record;
    } catch (err) {
      if (existing && Array.isArray(existing.items)) {
        return existing;
      }
      throw err;
    } finally {
      inflightSync = null;
    }
  })();

  return inflightSync;
}

function findMatches(items, query, limit = 10) {
  const q = normalizeName(query);
  if (!q) return { exact: null, matches: [] };

  // Match exact binomial (first two words) as well as full selection
  const binomial = q.split(' ').slice(0, 2).join(' ');

  let exact = null;
  const partial = [];

  for (const item of items) {
    const sci = normalizeName(item.s);
    const eng = normalizeName(item.e);
    const ben = normalizeName(item.b);

    if (sci === q || sci === binomial || eng === q || ben === q) {
      if (!exact) exact = item;
    }

    if (sci.includes(q) || eng.includes(q) || ben.includes(q)) {
      partial.push(item);
    }
  }

  return {
    exact,
    matches: partial.slice(0, limit),
  };
}

function setupContextMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: CONTEXT_MENU_ID,
      title: 'Look up "%s" in FFDB',
      contexts: ['selection'],
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  setupContextMenu();
  syncSpeciesIndex(false).catch(() => {});
});

chrome.runtime.onStartup.addListener(() => {
  setupContextMenu();
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== CONTEXT_MENU_ID) return;
  const query = (info.selectionText || '').trim().slice(0, 120);
  if (!query) return;

  const url = chrome.runtime.getURL(`src/lookup.html?q=${encodeURIComponent(query)}`);
  chrome.windows.create({
    url,
    type: 'popup',
    width: 400,
    height: 440,
  });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || !message.type) return false;

  if (message.type === 'LOOKUP_SPECIES') {
    syncSpeciesIndex(false)
      .then((cache) => {
        const result = findMatches(cache.items, message.query, message.limit || 8);
        sendResponse({ ok: true, ...result, syncedAt: cache.syncedAt, total: cache.total });
      })
      .catch((err) => {
        sendResponse({ ok: false, error: err.message });
      });
    return true;
  }

  if (message.type === 'SYNC_INDEX') {
    syncSpeciesIndex(Boolean(message.force))
      .then((cache) => {
        sendResponse({ ok: true, syncedAt: cache.syncedAt, total: cache.total });
      })
      .catch((err) => {
        sendResponse({ ok: false, error: err.message });
      });
    return true;
  }

  if (message.type === 'GET_STATUS') {
    getStoredCache()
      .then((cache) => {
        sendResponse({
          ok: true,
          syncedAt: cache?.syncedAt || null,
          total: cache?.total || 0,
        });
      })
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true;
  }

  return false;
});
