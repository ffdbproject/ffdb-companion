import { renderSpeciesList } from './render.js';

const params = new URLSearchParams(window.location.search);
const query = (params.get('q') || '').trim();
const queryPill = document.getElementById('queryPill');
const resultsEl = document.getElementById('results');

queryPill.textContent = query ? `"${query}"` : '';

if (!query) {
  renderSpeciesList(resultsEl, [], '', { showContributeOnEmpty: false });
} else {
  chrome.runtime.sendMessage({ type: 'LOOKUP_SPECIES', query, limit: 12 }, (resp) => {
    if (chrome.runtime.lastError || !resp || !resp.ok) {
      renderSpeciesList(resultsEl, [], query, { showContributeOnEmpty: true });
      return;
    }
    const items = resp.exact
      ? [resp.exact, ...resp.matches.filter((m) => m.id !== resp.exact.id)]
      : resp.matches;
    renderSpeciesList(resultsEl, items, query, { showContributeOnEmpty: true });
  });
}

// Automatically close the lookup mini window after opening a species or contribute link
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link) return;
  setTimeout(() => window.close(), 80);
});
