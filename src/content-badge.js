(() => {
  const BADGE_ID = 'ffdb-companion-badge';
  let resolvedForUrl = '';
  let retryTimer = null;

  function cleanScientificName(raw) {
    if (!raw) return '';
    const cleaned = String(raw)
      .replace(/\(.*?\)/g, ' ')
      .replace(/\[.*?\]/g, ' ')
      .replace(/[,;|].*$/, '')
      .replace(/\s+/g, ' ')
      .trim();
    const parts = cleaned.split(' ');
    if (parts.length < 2) return '';
    // Keep strict Binomial name: Genus species
    if (!/^[A-Z][a-zA-Z-]+$/.test(parts[0]) || !/^[a-z][a-z-]+$/.test(parts[1])) {
      return '';
    }
    return `${parts[0]} ${parts[1]}`;
  }

  function removeBadge() {
    const existing = document.getElementById(BADGE_ID);
    if (existing) existing.remove();
  }

  function extractTaxonName() {
    const host = window.location.hostname.toLowerCase();
    const path = window.location.pathname;

    if (host.includes('wikipedia.org')) {
      const biota = document.querySelector('.infobox.biota');
      if (!biota) return '';
      // Prefer explicit Binomial name cell in Wikipedia's taxobox
      const binomSelectors = [
        '.binomial i',
        '.binomial',
        'span.binomial i',
        'span.binomial',
        'td .binomial',
      ];
      for (const sel of binomSelectors) {
        const el = biota.querySelector(sel);
        const candidate = cleanScientificName(el?.textContent);
        if (candidate) return candidate;
      }
      // Fallback: check italicized heading/title if it looks like a binomial
      const h1 = document.querySelector('#firstHeading i, #firstHeading');
      return cleanScientificName(h1?.textContent || '');
    }

    if (host.includes('gbif.org')) {
      if (!/^\/species\/\d+/.test(path)) return '';
      const gbifSelectors = [
        'h1 .sciname',
        'h1 i',
        '.species-header h1',
        'header h1',
        'h1',
      ];
      for (const sel of gbifSelectors) {
        const el = document.querySelector(sel);
        const candidate = cleanScientificName(el?.textContent);
        if (candidate) return candidate;
      }
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      return cleanScientificName(ogTitle) || cleanScientificName(document.title);
    }

    if (host.includes('inaturalist.org')) {
      if (!/^\/taxa\/\d+/.test(path)) return '';
      const inatSelectors = [
        '.TaxonPage h1 .sciname',
        'h1 .sciname',
        '.sciname',
        'h1',
      ];
      for (const sel of inatSelectors) {
        const el = document.querySelector(sel);
        const candidate = cleanScientificName(el?.textContent);
        if (candidate) return candidate;
      }
      // Fallback: parse /taxa/41967-Panthera-tigris -> "Panthera tigris"
      const urlMatch = path.match(/^\/taxa\/\d+-([A-Z][a-zA-Z]+-[a-z]+)/);
      if (urlMatch) {
        const candidate = cleanScientificName(urlMatch[1].replace(/-/g, ' '));
        if (candidate) return candidate;
      }
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      return cleanScientificName(ogTitle) || cleanScientificName(document.title);
    }

    return '';
  }

  function renderBadge(taxonName, match) {
    removeBadge();

    const wrap = document.createElement('div');
    wrap.id = BADGE_ID;
    wrap.className = match ? 'ffdb-badge ffdb-badge-found' : 'ffdb-badge ffdb-badge-missing';

    const link = document.createElement('a');
    link.className = 'ffdb-badge-link';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const dot = document.createElement('span');
    dot.className = 'ffdb-badge-dot';
    link.appendChild(dot);

    const text = document.createElement('span');
    if (match) {
      link.href = `https://ffdb.bd/species/${encodeURIComponent(match.id)}`;
      const statusPart = match.bi
        ? `${match.bi} (BD)`
        : match.i
          ? `${match.i}`
          : 'Recorded';
      text.textContent = `In FFDB · ${statusPart}`;
      link.title = `Open ${match.e || match.s} on FFDB`;
    } else {
      link.href = `https://ffdb.bd/contribute?scientific_name=${encodeURIComponent(taxonName)}`;
      text.textContent = `Not in FFDB · Contribute +`;
      link.title = `Submit ${taxonName} to FFDB`;
    }
    link.appendChild(text);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ffdb-badge-close';
    closeBtn.setAttribute('aria-label', 'Dismiss FFDB badge');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => wrap.remove());

    wrap.appendChild(link);
    wrap.appendChild(closeBtn);
    document.body.appendChild(wrap);
  }

  function runCheck(attempt = 0) {
    const currentUrl = window.location.href;
    if (resolvedForUrl === currentUrl) return;

    const taxonName = extractTaxonName();
    if (!taxonName) {
      // GBIF & iNaturalist render headings asynchronously via SPA frameworks; retry briefly
      if (attempt < 10) {
        clearTimeout(retryTimer);
        retryTimer = setTimeout(() => runCheck(attempt + 1), 500);
      } else {
        removeBadge();
      }
      return;
    }

    resolvedForUrl = currentUrl;
    chrome.runtime.sendMessage({ type: 'LOOKUP_SPECIES', query: taxonName, limit: 3 }, (resp) => {
      if (chrome.runtime.lastError || !resp || !resp.ok) return;
      if (window.location.href !== currentUrl) return;
      renderBadge(taxonName, resp.exact || null);
    });
  }

  runCheck(0);

  // Handle SPA route changes and async heading renders on GBIF / iNaturalist
  let lastUrl = window.location.href;
  const observer = new MutationObserver(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      resolvedForUrl = '';
      removeBadge();
      clearTimeout(retryTimer);
      retryTimer = setTimeout(() => runCheck(0), 300);
    } else if (!resolvedForUrl) {
      runCheck(0);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
