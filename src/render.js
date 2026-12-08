function createBadge(text, className) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}

export function renderSpeciesList(container, items, queryText, { showContributeOnEmpty = true } = {}) {
  container.textContent = '';

  if (!items || items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'ffdb-empty';

    const msg = document.createElement('p');
    msg.textContent = queryText
      ? `No matching species found in FFDB for "${queryText}".`
      : 'Type a scientific, English, or Bengali species name above.';
    empty.appendChild(msg);

    if (showContributeOnEmpty && queryText) {
      const btn = document.createElement('a');
      btn.className = 'ffdb-btn ffdb-btn-primary';
      btn.href = `https://ffdb.bd/contribute?scientific_name=${encodeURIComponent(queryText)}`;
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
      btn.textContent = 'Contribute this species to FFDB';
      empty.appendChild(btn);
    }

    container.appendChild(empty);
    return;
  }

  for (const sp of items) {
    const card = document.createElement('a');
    card.className = 'ffdb-card';
    card.href = `https://ffdb.bd/species/${encodeURIComponent(sp.id)}`;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    if (sp.img) {
      const img = document.createElement('img');
      img.className = 'ffdb-thumb';
      img.src = sp.img;
      img.alt = sp.e || sp.s;
      img.referrerPolicy = 'no-referrer';
      img.loading = 'lazy';
      card.appendChild(img);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'ffdb-thumb ffdb-thumb-empty';
      placeholder.textContent = sp.c === 'flora' ? 'Flora' : 'Fauna';
      card.appendChild(placeholder);
    }

    const body = document.createElement('div');
    body.className = 'ffdb-card-body';

    const title = document.createElement('div');
    title.className = 'ffdb-card-title';
    title.textContent = sp.e || sp.b || sp.s;
    body.appendChild(title);

    const sci = document.createElement('div');
    sci.className = 'ffdb-card-sci';
    sci.textContent = sp.b && sp.e ? `${sp.s} · ${sp.b}` : sp.s;
    body.appendChild(sci);

    const meta = document.createElement('div');
    meta.className = 'ffdb-card-meta';
    if (sp.f) meta.appendChild(createBadge(sp.f, 'ffdb-pill'));
    if (sp.i) meta.appendChild(createBadge(`IUCN: ${sp.i}`, 'ffdb-pill ffdb-pill-status'));
    if (sp.bi) meta.appendChild(createBadge(`BD: ${sp.bi}`, 'ffdb-pill ffdb-pill-status'));
    body.appendChild(meta);

    card.appendChild(body);
    container.appendChild(card);
  }
}
