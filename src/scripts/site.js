const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const locale = document.documentElement.dataset.locale;

// Menu
const btn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
if (btn && nav) {
  const set = (open) => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); }
  });
}

// Videos load from YouTube only after a click.
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a.video[data-embed]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const frame = document.createElement('iframe');
  const url = new URL(a.dataset.embed);
  url.searchParams.set('autoplay', '1');
  frame.src = url;
  frame.title = a.getAttribute('aria-label') || 'YouTube';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  const box = document.createElement('div');
  box.className = 'video';
  box.append(frame);
  a.replaceWith(box);
  frame.focus();
});

// An event that ended since the last build stops looking upcoming.
const expire = () => {
  for (const el of $$('[data-end]')) {
    if (Date.parse(el.dataset.end) < Date.now()) el.classList.add('is-past');
  }
};
expire();
setInterval(expire, 60_000);
document.addEventListener('visibilitychange', expire);

// The reader's own time zone, next to the four fixed cities.
for (const el of $$('[data-localtime]')) {
  const date = new Date(el.dataset.localtime);
  el.textContent = new Intl.DateTimeFormat(locale, {
    weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short', numberingSystem: 'latn',
  }).format(date);
  for (const part of $$(`[data-localrow="${el.dataset.localtime}"]`)) part.hidden = false;
}

// Search and year filter over server-rendered lists.
for (const box of $$('[data-filter]')) {
  const input = box.querySelector('input[type=search]');
  const chips = $$('[data-year]', box);
  const items = $$('[data-text]', box);
  const groups = $$('[data-group]', box);
  const empty = box.querySelector('[data-empty]');
  let year = '';
  const fold = (s) => s.toLocaleLowerCase(locale).normalize('NFKD').replace(/\p{M}/gu, '');
  const apply = () => {
    const words = fold(input?.value ?? '').split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const item of items) {
      const text = fold(item.dataset.text);
      const ok = (!year || item.dataset.itemYear === year) && words.every((w) => text.includes(w));
      item.hidden = !ok;
      shown += ok;
    }
    for (const g of groups) g.hidden = !$$('[data-text]:not([hidden])', g).length;
    if (empty) empty.hidden = shown > 0;
    for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.year === year));
  };
  for (const el of $$('[data-needs-js]', box)) el.hidden = false;
  input?.addEventListener('input', apply);
  for (const c of chips) {
    c.setAttribute('role', 'button');
    c.addEventListener('click', (e) => { e.preventDefault(); year = c.dataset.year; apply(); });
    c.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); c.click(); } });
  }
  if (chips.length) apply();
}

// A link to one question opens it; printing opens every one.
const openTarget = () => {
  const el = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  const details = el?.closest('details');
  if (details) details.open = true;
};
openTarget();
addEventListener('hashchange', openTarget);
addEventListener('beforeprint', () => { for (const d of $$('.faq details')) d.open = true; });
