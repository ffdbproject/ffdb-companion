import { renderSpeciesList } from './render.js';

const searchInput = document.getElementById('searchInput');
const statusText = document.getElementById('statusText');
const resultsEl = document.getElementById('results');
const syncBtn = document.getElementById('syncBtn');

function formatStatus(total, syncedAt) {
  if (!total) return 'Cache empty — click Refresh Cache';
  const dateStr = syncedAt ? new Date(syncedAt).toLocaleDateString() : 'just now';
  return `${total} species cached locally (${dateStr})`;
}

function runSearch(query) {
  const q = (query || '').trim();
  if (!q) {
    renderSpeciesList(resultsEl, [], '', { showContributeOnEmpty: false });
    return;
  }
  chrome.runtime.sendMessage({ type: 'LOOKUP_SPECIES', query: q, limit: 15 }, (resp) => {
    if (chrome.runtime.lastError || !resp || !resp.ok) {
      statusText.textContent = 'Unable to reach FFDB cache.';
      return;
    }
    statusText.textContent = formatStatus(resp.total, resp.syncedAt);
    const items = resp.exact
      ? [resp.exact, ...resp.matches.filter((m) => m.id !== resp.exact.id)]
      : resp.matches;
    renderSpeciesList(resultsEl, items, q, { showContributeOnEmpty: true });
  });
}

chrome.runtime.sendMessage({ type: 'GET_STATUS' }, (resp) => {
  if (resp && resp.ok && resp.total > 0) {
    statusText.textContent = formatStatus(resp.total, resp.syncedAt);
  } else {
    statusText.textContent = 'Syncing species index...';
    chrome.runtime.sendMessage({ type: 'SYNC_INDEX', force: false }, (syncResp) => {
      if (syncResp && syncResp.ok) {
        statusText.textContent = formatStatus(syncResp.total, syncResp.syncedAt);
      } else {
        statusText.textContent = 'Failed to sync FFDB index.';
      }
    });
  }
});

searchInput.addEventListener('input', (e) => {
  runSearch(e.target.value);
});

syncBtn.addEventListener('click', () => {
  syncBtn.disabled = true;
  syncBtn.textContent = 'Syncing...';
  chrome.runtime.sendMessage({ type: 'SYNC_INDEX', force: true }, (resp) => {
    syncBtn.disabled = false;
    syncBtn.textContent = 'Refresh Cache';
    if (resp && resp.ok) {
      statusText.textContent = formatStatus(resp.total, resp.syncedAt);
      if (searchInput.value.trim()) runSearch(searchInput.value);
    } else {
      statusText.textContent = 'Sync failed — try again later.';
    }
  });
});
