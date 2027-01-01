/* Site search. The index loads on first use; nothing typed here leaves the browser. */
(function () {
  const dialog = document.getElementById('search-dialog');
  if (!dialog || !dialog.showModal) return;
  const input = dialog.querySelector('input');
  const status = dialog.querySelector('[data-search-status]');
  const list = dialog.querySelector('[data-search-results]');
  const pageIcon = dialog.querySelector('[data-page-icon]');
  const LIMIT = 30;
  let index;

  // "Büchenberg", "Buechenberg" and "buchenberg" should all match.
  const fold = (text) => String(text).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const loose = (text) => fold(text).replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');

  function load() {
    if (!index) {
      index = fetch(dialog.dataset.index).then((response) => {
        if (!response.ok) throw new Error('search index ' + response.status);
        return response.json();
      }).then((items) => items.map((item) => ({ ...item, title: loose(item.t), text: loose(item.d + ' ' + item.x) })));
      index.catch(() => { index = undefined; });
    }
    return index;
  }

  function find(items, query) {
    const words = loose(query).split(' ').filter((word) => word && word !== 'hwn');
    if (!words.length) return [];
    const number = words.length === 1 && /^\d{1,3}$/.test(words[0]) ? Number(words[0]) : 0;
    return items.map((item) => {
      if (number) return { item, score: item.n === number ? 1000 : 0 };
      let score = 0;
      for (const word of words) {
        const title = ' ' + item.title + ' ';
        const text = ' ' + item.text + ' ';
        const hit = title.includes(' ' + word + ' ') ? 12 : title.includes(' ' + word) ? 9 : title.includes(word) ? 6
          : text.includes(' ' + word + ' ') ? 3 : text.includes(' ' + word) ? 2 : text.includes(word) ? 1 : 0;
        if (!hit) return { item, score: 0 };
        score += hit;
      }
      return { item, score };
    }).filter((hit) => hit.score).sort((a, b) => b.score - a.score || (a.item.n || 999) - (b.item.n || 999)).map((hit) => hit.item);
  }

  function row(item) {
    const entry = document.createElement('li');
    const link = document.createElement('a');
    link.href = item.u;
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    if (item.n) {
      mark.className = 'stamp-mark';
      const label = document.createElement('small');
      label.textContent = 'HWN';
      mark.append(label, String(item.n));
    } else {
      mark.className = 'page-mark';
      mark.append(pageIcon.content.cloneNode(true));
    }
    const body = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = item.t;
    const text = document.createElement('span');
    text.textContent = item.d;
    body.append(title, text);
    link.append(mark, body);
    entry.append(link);
    return entry;
  }

  async function update() {
    const query = input.value.trim();
    if (!query) {
      list.replaceChildren();
      status.textContent = 'Zum Beispiel „46“, „Brocken“ oder „Schierke“.';
      return;
    }
    try {
      const items = await load();
      if (query !== input.value.trim()) return;
      const hits = find(items, query);
      list.replaceChildren(...hits.slice(0, LIMIT).map(row));
      list.scrollTop = 0;
      status.textContent = !hits.length ? `Nichts zu „${query}“ gefunden. Versuch es mit einem Ort oder einer Nummer von 1 bis 222.`
        : hits.length > LIMIT ? `${hits.length} Treffer, die ersten ${LIMIT} siehst du hier.`
        : hits.length === 1 ? '1 Treffer' : `${hits.length} Treffer`;
    } catch {
      list.replaceChildren();
      status.textContent = 'Die Suche konnte nicht geladen werden. Prüf deine Verbindung und versuch es noch einmal.';
    }
  }

  function open(query) {
    input.value = query || '';
    if (!dialog.open) dialog.showModal();
    input.focus();
    load().catch(() => {});
    update();
  }

  input.addEventListener('input', update);
  dialog.querySelector('[data-search-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const first = list.querySelector('a');
    if (first) first.focus(); else update();
  });
  document.querySelectorAll('[data-search-open]').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => open(''));
  });
  document.querySelectorAll('[data-search-page]').forEach((form) => form.addEventListener('submit', (event) => {
    event.preventDefault();
    open(form.elements.q.value);
  }));
  document.querySelectorAll('[data-search-query]').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    open(link.dataset.searchQuery);
  }));
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || dialog.open) return;
    if (event.target.closest('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    open('');
  });
})();
