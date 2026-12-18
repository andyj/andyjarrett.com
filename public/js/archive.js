(() => {
  const archive = document.querySelector('[data-archive]');
  if (!archive) return;

  const form = archive.querySelector('form');
  const search = form.elements.q;
  const year = form.elements.year;
  const entries = [...archive.querySelectorAll('[data-archive-entry]')].map(element => ({
    element,
    search: element.dataset.search.toLocaleLowerCase(),
    words: new Set(element.dataset.search.toLocaleLowerCase().split(/\W+/)),
    year: element.dataset.year
  }));
  const count = archive.querySelector('#archive-count');
  const more = archive.querySelector('[data-load-more]');
  const clear = archive.querySelector('[data-clear-filters]');
  const empty = archive.querySelector('.archive-empty');
  const pageSize = 30;
  let limit = pageSize;

  const readURL = () => {
    const params = new URLSearchParams(location.search);
    search.value = params.get('q') || '';
    year.value = params.get('year') || '';
  };

  const render = (updateURL = true) => {
    const terms = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matches = entries.filter(entry => (!year.value || entry.year === year.value) && terms.every(term => term.length <= 2 ? entry.words.has(term) : entry.search.includes(term)));
    const visible = new Set(matches.slice(0, limit));
    entries.forEach(entry => { entry.element.hidden = !visible.has(entry); });
    count.textContent = matches.length ? `Showing ${Math.min(limit, matches.length)} of ${matches.length} ${matches.length === 1 ? 'note' : 'notes'}, newest first.` : 'No notes match your search.';
    empty.hidden = matches.length !== 0;
    more.hidden = limit >= matches.length;
    clear.hidden = !search.value && !year.value;
    if (updateURL) {
      const url = new URL(location.href);
      search.value.trim() ? url.searchParams.set('q', search.value.trim()) : url.searchParams.delete('q');
      year.value ? url.searchParams.set('year', year.value) : url.searchParams.delete('year');
      history.replaceState(null, '', url);
    }
  };

  const filter = () => { limit = pageSize; render(); };
  form.addEventListener('submit', event => { event.preventDefault(); filter(); });
  search.addEventListener('input', filter);
  year.addEventListener('change', filter);
  clear.addEventListener('click', () => {
    form.reset();
    filter();
    search.focus();
  });
  more.addEventListener('click', () => {
    const previousVisible = entries.filter(entry => !entry.element.hidden).length;
    limit += pageSize;
    render();
    entries.filter(entry => !entry.element.hidden)[previousVisible]?.element.querySelector('a').focus({ preventScroll: true });
  });
  window.addEventListener('popstate', () => { readURL(); limit = pageSize; render(false); });
  readURL();
  form.hidden = false;
  render(false);
})();
