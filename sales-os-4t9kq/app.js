'use strict';
/* ===== jádro: stav, pomocné funkce, stavební kameny, navigace ===== */
let D = null;                       // obsah (po dešifrování)
const LS = 'sos1';
const S = Object.assign({xp:0, done:{}, streak:{d:'', n:0}, ind:'obecne', theme:'dark', obj:{}, chk:{}, kpi:{}, notes:{}, sc:{}, cb:{}, miss:{}, hard:{}, pr:{d:'', n:0}, lc:''},
  JSON.parse(localStorage.getItem(LS) || '{}'));
const save = () => localStorage.setItem(LS, JSON.stringify(S));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const today = () => new Date().toLocaleDateString('sv');
const ind = () => D.industries.find(i => i.id === S.ind) || D.industries[0];
const wide = () => matchMedia('(min-width:900px)').matches;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

const IC = {
  phone:'<path d="M5 4h4l1.5 4.5-2 1.5a12 12 0 0 0 5.500 5.500l1.500-2L20 15v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20 4 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z"/>',
  target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  folder:'<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.500h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
  path:'<path d="M5 20c0-6 14-4 14-10a4 4 0 0 0-8 0"/><circle cx="5" cy="20" r="1.6"/><circle cx="11" cy="6" r="1.6"/>',
  script:'<path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9.5 12l2 2 3.5-4"/>',
  grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  box:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  tool:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.7-5.7a4 4 0 0 0 5.3-5.3l-2.7 2.7-2.3-.7-.7-2.3z"/>',
  down:'<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  flame:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.6 1 2.5 2 3 0-3 .2-5.5 1-8.5z"/>',
  bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  left:'<path d="M14.5 5l-7 7 7 7"/>',
  right:'<path d="M9.5 5l7 7-7 7"/>',
  chev:'<path d="M6 9l6 6 6-6"/>',
  copy:'<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
  play:'<path d="M8 5.5v13l10.5-6.5z"/>',
  bulb:'<path d="M9 18h6M10 21h4M8.5 14.500a6 6 0 1 1 7 0c-.6.5-1 1.300-1 2H9.500c0-.7-.4-1.500-1-2z"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  print:'<path d="M7 8V4h10v4M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="6" rx="1"/>',
  star:'<path d="M12 4l2.400 5 5.500.700-4 3.800 1 5.500L12 16.400 7.100 19l1-5.500-4-3.800 5.500-.700z"/>',
  vol:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
  users:'<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 5.200a3.500 3.500 0 0 1 0 6.600M17.500 14.200a6.500 6.500 0 0 1 4 5.800"/>',
  ai:'<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/><path d="M19 15l.8 2.200L22 18l-2.200.8L19 21l-.8-2.200L16 18l2.200-.8z"/>',
  msg:'<path d="M4.500 6a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.500 4v-4a2 2 0 0 1-2-2z"/>',
  list:'<path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20"/><path d="M4 6.500l1 1 2-2M4 12l1 1 2-2M4 17.500l1 1 2-2"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.500 7.500h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16h.01M12 16h.01M15.500 16h.01"/>',
  cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
  flask:'<path d="M9.500 3h5M10.500 3v6L5 18.500A1.700 1.700 0 0 0 6.500 21h11a1.700 1.700 0 0 0 1.500-2.500L13.500 9V3"/><path d="M8 15h8"/>',
  clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
  mix:'<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c1.500 0 2.600-.9 3.500-2.200M13.500 9.200C14.400 7.900 15.500 7 17 7h3M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>',
  mobile:'<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
  moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  back:'<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2"/>',
  ext:'<path d="M13 5h6v6M19 5l-8.500 8.500M10 6H6.500a2 2 0 0 0-2 2v9.500a2 2 0 0 0 2 2H16a2 2 0 0 0 2-2V14"/>',
  redo:'<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300M19.500 4.500v4h-4"/>',
  more:'<circle cx="5.500" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="18.500" cy="12" r="1.300"/>'
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

/* text: **tučně**, [pauza], {{proměnná oboru}}, nové řádky. Proměnné aktuálního oboru nesou data-v, aby šly vyměnit bez překreslení stránky. */
function fmt(t, v) {
  const vars = v || ind().vars || {};
  const g = (D.industries[0] || {}).vars || {};
  return esc(t)
    .replace(/\{\{(\w+)\}\}/g, (_, k) => `<span class="var"${v ? '' : ` data-v="${k}"`}>${esc(vars[k] ?? g[k] ?? k)}</span>`)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[(pauza|ticho|počkej|usměj se|pomalu|zvědavě|klidně|tišeji)\]/g, '<span class="pause">$1</span>')
    .replace(/\n/g, '<br>');
}
const plain = (t, v) => { const d = document.createElement('div'); d.innerHTML = fmt(t, v).replace(/<br>/g, '\n'); return d.textContent; };
const textOf = el => { const d = document.createElement('div'); d.innerHTML = el.innerHTML.replace(/<br\s*\/?>/g, '\n'); return d.textContent.trim(); };
const line = ([k, t]) => k === 'if'
  ? `<div class="l if"><b>Když</b> ${fmt(t)}</div>`
  : `<div class="l ${{say:'say', ask:'ask', note:'note'}[k] || 'say'}">${fmt(t)}</div>`;

function toast(t) { $$('.toast').forEach(e => e.remove()); const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 1600); }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Zkopírováno'); } catch { toast('Nejde zkopírovat'); } }
function speak(t) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'cs-CZ'; u.rate = 1;
  const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('cs')); if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/* postup */
const allLessons = () => D.path.flatMap(u => u.lessons.map(l => ({...l, unit: u})));
const nextLesson = () => allLessons().find(l => !S.done[l.id]);
const pct = () => { const a = allLessons(); return a.length ? Math.round(a.filter(l => S.done[l.id]).length / a.length * 100) : 0; };
function streakNow() {
  const y = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  return (S.streak.d === today() || S.streak.d === y) ? S.streak.n : 0;
}
function bumpStreak() {
  const y = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  if (S.streak.d === today()) return;
  S.streak = {d: today(), n: S.streak.d === y ? S.streak.n + 1 : 1};
}
function addXp(n) { S.xp += n; save(); }
// série dnů: jen za splněnou lekci, těžké kolo nebo 10 karet procvičení za den
function practiced(n = 1) { if (!S.pr || S.pr.d !== today()) S.pr = {d: today(), n: 0}; const b = S.pr.n; S.pr.n += n; if (b < 10 && S.pr.n >= 10) bumpStreak(); save(); }
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ===== stavební kameny ===== */
const row = o => `<${o.tag || 'button'} class="row${o.cls ? ' ' + o.cls : ''}"${o.go ? ` data-go="${o.go}"` : ''}${o.attr ? ' ' + o.attr : ''}>${o.i ? `<span class="ri">${ic(o.i)}</span>` : ''}${o.b ? `<span class="badge">${esc(o.b)}</span>` : ''}<span class="rt">${o.t}${o.s ? `<small>${o.s}</small>` : ''}</span>${o.v != null && o.v !== '' ? `<span class="rv"${o.va ? ' ' + o.va : ''}>${o.v}</span>` : ''}${o.end != null ? o.end : ic('right', 'chev')}</${o.tag || 'button'}>`;
const list = (rows, h) => `${h ? `<h2 class="sh">${h}</h2>` : ''}<div class="list">${rows.join('')}</div>`;
const seg = (base, items, cur) => `<div class="seg" role="tablist">${items.map(([k, l]) => `<button class="${k === cur ? 'on' : ''}" role="tab" data-rep="${base}${k ? '/' + k : ''}">${l}</button>`).join('')}</div>`;
const chipBar = (items, cls = '') => `<div class="chips ${cls}">${items.join('')}</div>`;
const chip = (label, on, attr = '') => `<button class="chip${on ? ' on' : ''}" ${attr}>${label}</button>`;
const fold = (t, body, attr = '') => `<details class="fold" ${attr}><summary><span class="ft">${t}</span>${ic('chev', 'chev')}</summary><div class="fb">${body}</div></details>`;
const ul = (a, v, cls = '') => a && a.length ? `<ul class="ul ${cls}">${a.map(x => `<li>${fmt(x, v)}</li>`).join('')}</ul>` : '';
const cap = t => `<span class="cap">${t}</span>`;
const cd = c => c ? ` <em class="cd">${esc(c)}</em>` : '';                 // kód (O1, R) malým za názvem
const why = (t, body) => body ? `<details class="why"><summary>${t}${ic('chev')}</summary><div class="wb">${body}</div></details>` : '';   // vysvětlení až na klepnutí
const empty = (t, btn, attr) => `<div class="empty"><p>${t}</p>${btn ? `<button class="btn sm" ${attr}>${btn}</button>` : ''}</div>`;
const freq = n => `<span class="freq" title="Jak často ji slyšíme">${[1,2,3,4,5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const indRow = () => row({cls: 'kv', i: 'grid', t: 'Obor', v: esc(ind().name), va: 'data-indlabel', attr: 'data-act="indpick"'});

/* list (sheet): na telefonu vyjede zespodu, na počítači okno uprostřed */
function sheet(html, o = {}) {
  $$('.sheet,.sheet-bg').forEach(e => e.remove());
  const bg = document.createElement('div'), sh = document.createElement('div');
  bg.className = 'sheet-bg'; sh.className = 'sheet ' + (o.cls || ''); sh.setAttribute('role', 'dialog');
  sh.innerHTML = `<div class="sh-top"><i class="grab"></i><b class="sh-t">${esc(o.t || '')}</b><button class="ib" data-act="shx" aria-label="Zavřít">${ic('x')}</button></div><div class="sh-body">${html}</div>`;
  document.body.append(bg, sh);
  sh.getBoundingClientRect(); bg.classList.add('on'); sh.classList.add('on');
  sh._close = () => { if (sh._gone) return; sh._gone = 1; sh.style.transform = ''; sh.style.transition = ''; sh.classList.remove('on'); bg.classList.remove('on'); setTimeout(() => { sh.remove(); bg.remove(); }, 320); if (o.onClose) o.onClose(); };
  sh._set = (h, t) => { $('.sh-body', sh).innerHTML = h; $('.sh-body', sh).scrollTop = 0; if (t != null) $('.sh-t', sh).textContent = t; };
  bg.onclick = sh._close;
  // stažení prstem dolů zavře
  const top = $('.sh-top', sh); let y0 = null, dy = 0;
  top.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none'; }, {passive: true});
  top.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; }, {passive: true});
  top.addEventListener('touchend', () => { if (y0 === null) return; y0 = null; sh.style.transition = ''; if (dy > 90) sh._close(); else sh.style.transform = ''; });
  if (o.focus && wide()) { const i = $('input', sh); if (i) i.focus(); }
  return sh;
}
const closeSheet = () => { const s = $$('.sheet').filter(x => !x._gone).pop(); if (s) s._close(); return !!s; };

/* výběr ze seznamu v listu: o = {t, items: [{id, t, s, b}], cur, search, onPick(id, e)} */
function pickSheet(o) {
  const rows = q => o.items.filter(i => !q || norm(i.t + ' ' + (i.b || '')).includes(q)).map(i => `<button class="row" data-pick="${esc(i.id)}"><span class="rt">${esc(i.t)}${cd(i.b)}${i.s ? `<small>${esc(i.s)}</small>` : ''}</span>${i.id === o.cur ? ic('check', 'tick') : '<span class="tick"></span>'}</button>`).join('') || empty('Tohle v seznamu není. Zkus jiné slovo.');
  const sh = sheet(`${o.search ? `<div class="search">${ic('search')}<input class="inp" type="search" placeholder="Hledat" autocomplete="off"></div>` : ''}<div class="list" data-pk>${rows('')}</div>`, {t: o.t, focus: o.search});
  sh.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { o.onPick(b.dataset.pick, e); sh._close(); } });
  if (o.search) $('input', sh).oninput = e => { $('[data-pk]', sh).innerHTML = rows(norm(e.target.value.trim())); };
  return sh;
}

/* obor: vlastní výběr, výměna proměnných na místě (žádné překreslení stránky) */
function setInd(id, t0 = performance.now()) {
  if (!D.industries.some(i => i.id === id)) return;
  S.ind = id; save();
  const I = ind(), vars = I.vars || {}, g = (D.industries[0] || {}).vars || {};
  for (const e of document.querySelectorAll('.var[data-v]')) { const k = e.dataset.v; e.textContent = vars[k] ?? g[k] ?? k; }
  for (const e of document.querySelectorAll('[data-indlabel]')) e.textContent = I.name;
  const m = window.__ind = {sync: +(performance.now() - t0).toFixed(2)};   // odezva výběru oboru (ms od klepnutí)
  requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => { m.paint = +(performance.now() - t0).toFixed(2); }; c.port2.postMessage(0); });
}

/* seznam → detail: na počítači pravý sloupec, na telefonu (a přes hovor) list */
let MDSEL = '';
function detail(key, html, o = {}) {
  const p = $('#mdd');
  if (p && wide() && !$('.call') && !$('.ov')) {
    p.innerHTML = html; p.scrollTop = 0; MDSEL = key;
    $$('[data-sel]').forEach(r => r.classList.toggle('sel', r.dataset.sel === key));
    return p;
  }
  return sheet(html, {t: o.t || ''});
}
function focusEl(sel) { const e = typeof sel === 'string' ? $(sel) : sel; if (!e) return; if (e.tagName === 'DETAILS') e.open = true; e.scrollIntoView({block: e.offsetHeight > innerHeight * .6 ? 'start' : 'center'}); e.classList.add('pulse'); setTimeout(() => e.classList.remove('pulse'), 1600); }

/* ===== navigace: 4 záložky + hledání, staré adresy se přesměrují ===== */
const TABS = [['hovor', 'Hovor', 'phone'], ['trenink', 'Trénink', 'target'], ['cisla', 'Čísla', 'chart'], ['podklady', 'Podklady', 'folder']];
const routes = {};                  // routes.<záložka>(...části cesty) → {t, up: [cesta, název], html, after, wide, act} nebo {to: cesta}
const leave = [];                   // funkce volané při odchodu ze stránky
function legacy(p) {                // stará adresa → nová (odkazuje na ně starší obsah a záložky lidí)
  const [, a, b, c] = p.split('/'), sub = (base, m) => (m && m[b]) || base, tail = [b, c].filter(Boolean).join('/');
  switch (a) {
    case 'mapa': return '/hovor';
    case 'skripty': return sub('/hovor', {cold: '/hovor/cold', lead: '/hovor/cold/lead', discovery: '/hovor/discovery', sales: '/hovor/sales', rozhodnuti: '/hovor/sales/rozhodnuti', telefon: '/hovor/sales/telefon'});
    case 'cold': return sub('/hovor/cold', {otviraky: '/hovor/otviraky', lide: '/hovor/lide', situace: '/hovor/cold/situace'});
    case 'namitky': return '/hovor/namitky' + (b ? '/' + b : '');
    case 'obory': return '/hovor/obory' + (b ? '/' + b : '');
    case 'arena': return '/trenink' + (tail ? '/' + tail : '');
    case 'cesta': return '/trenink/lekce' + (b ? '/' + b : '');
    case 'hovory': return sub('/trenink/rozbor', {dobre: '/trenink/rozbor/funguje', jak: '/trenink/rozbor/jak', komu: '/podklady/nabidka', testy: '/cisla/testy'});
    case 'nabidka': return '/podklady/nabidka' + (b && b !== 'komu' ? '/' + b : '');
    case 'nastroje': return sub('/hovor/po', {checklisty: '/hovor/po/checklisty', kalkulacka: '/podklady/kalkulacka', cisla: '/cisla', stahnout: '/podklady/stahnout'});
    case 'tym': return sub('/cisla', {bootcamp: '/trenink/bootcamp', rytmus: '/cisla/rytmus', cisla: '/cisla/normy', appka: '/podklady/appka'});
  }
  return null;
}
function resolve() {
  let h = location.hash.replace(/^#/, '');
  for (let n = 0; n < 5; n++) {
    if (!h || h === '/') h = '/hovor';
    const o = legacy(h); if (o) { h = o; continue; }
    const p = h.split('/').slice(1).map(x => { try { return decodeURIComponent(x); } catch { return x; } });
    const pg = routes[p[0]] ? routes[p[0]](...p.slice(1)) : null;
    if (!pg) { h = '/hovor'; continue; }
    if (pg.to) { h = pg.to; continue; }
    return {h, pg};
  }
  return {h: '/hovor', pg: routes.hovor()};
}
const NAV = {st: [], cur: null, pg: null, rep: false};
const SCR = {};                     // pozice posunu podle adresy (po návratu zpět se obnoví)
const tabOf = h => (h || '').split('/')[1] || '';
const viewHtml = pg => `<div class="view${pg.wide ? ' wide' : ''}"><div class="lth"><h1 class="lt${pg.t.length > 17 ? ' sm' : ''}">${esc(pg.t)}</h1>${pg.act || ''}</div>${pg.html}</div>`;
function paint(h, pg, y, re) {
  NAV.cur = h; NAV.pg = pg;
  $('main').innerHTML = viewHtml(pg);
  $('.nb').innerHTML = `${pg.up ? `<button class="bk" data-act="up">${ic('left')}<span>${esc(pg.up[1])}</span></button>` : '<span></span>'}<b class="bt">${esc(pg.t)}</b><span></span>`;
  const t = tabOf(h); $$('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  scrollTo(0, y); barState();
  if (pg.after) pg.after({re});
}
function route() {
  const {h, pg} = resolve();
  if ('#' + h !== location.hash) history.replaceState(null, '', location.pathname + location.search + '#' + h);
  const prev = NAV.cur, st = NAV.st;
  if (prev === h) { closeOverlays(); return paint(h, pg, scrollY, true); }
  let dir = 'fwd', y = 0;
  if (prev != null) { SCR[prev] = scrollY; leave.forEach(f => f(prev, h)); }
  const i = st.lastIndexOf(h);
  if (NAV.rep) { st[Math.max(0, st.length - 1)] = h; dir = 'tab'; }                 // přepínač na stejné úrovni
  else if (i >= 0) { st.length = i + 1; dir = 'back'; y = SCR[h] || 0; }           // návrat
  else if (prev && prev.startsWith(h + '/')) { st[st.length - 1] = h; dir = 'back'; }
  else st.push(h);
  if (prev != null && tabOf(prev) !== tabOf(h)) dir = 'tab';
  NAV.rep = false;
  const apply = () => { closeOverlays(); paint(h, pg, y); };
  if (prev == null || calm() || !document.startViewTransition) return apply();
  document.documentElement.dataset.nav = dir;
  try {
    const vt = document.startViewTransition(apply), end = () => { if (NAV.cur === h) delete document.documentElement.dataset.nav; };
    vt.finished.then(end, end); vt.ready.catch(() => {});      // přeskočený přechod (rychlé klepání) není chyba
  } catch { apply(); }
}
function rerender() {               // překreslí stejnou stránku (filtr, volba) bez animace a bez skoku posunu
  const {h, pg} = resolve(); paint(h, pg, scrollY, true);
}
function go(r) { if (location.hash === '#' + r) { closeOverlays(); scrollTo({top: 0, behavior: calm() ? 'auto' : 'smooth'}); } else location.hash = '#' + r; }
function rep(r) { if (location.hash === '#' + r) return; NAV.rep = true; location.replace('#' + r); }
function setHash(h) {               // tichá změna adresy (hledaný výraz), bez překreslení
  history.replaceState(null, '', location.pathname + location.search + '#' + h);
  if (NAV.st.length) NAV.st[NAV.st.length - 1] = h; NAV.cur = h;
}
function closeOverlays() { $$('.ov,.call,.sheet,.sheet-bg').forEach(e => e.remove()); window.CALL = null; if (window.speechSynthesis) speechSynthesis.cancel(); clearInterval(window.__tm); clearInterval(window.__st); }
function barState() { $('.nb').classList.toggle('sc', scrollY > 30); }
addEventListener('scroll', barState, {passive: true});

function drawShell() {
  $('.side').innerHTML = `<button class="logo" data-go="/hovor"><i></i>Sales OS</button>
    <button class="sq" data-tab="hledat" data-go="/hledat">${ic('search')}<span>Hledat</span><kbd>⌘K</kbd></button>
    <nav>${TABS.map(t => `<button class="nv" data-tab="${t[0]}" data-go="/${t[0]}">${ic(t[2])}<span>${t[1]}</span></button>`).join('')}</nav>`;
  $('.tabs').innerHTML = [...TABS, ['hledat', 'Hledat', 'search']].map(t => `<button data-tab="${t[0]}" data-go="/${t[0]}">${ic(t[2])}<span>${t[1]}</span></button>`).join('');
}
function setTheme(t) {
  S.theme = t === 'light' ? 'light' : 'dark'; document.documentElement.dataset.theme = S.theme;
  const m = $('meta[name=theme-color]'); if (m) m.content = S.theme === 'light' ? '#f2f2f7' : '#000000';
}

const acts = {
  up() { const up = NAV.pg && NAV.pg.up; if (!up) return; const st = NAV.st; if (st.length > 1 && st[st.length - 2] === up[0]) history.back(); else location.replace('#' + up[0]); },
  theme(el) { setTheme(el.dataset.v || (S.theme === 'dark' ? 'light' : 'dark')); save(); $$('[data-act=theme]').forEach(b => b.classList.toggle('on', b.dataset.v === S.theme)); },
  copy(el) { copy(el.dataset.t || ''); },
  copyel(el) { const src = el.closest('[data-cpbox]'); const t = src && $('[data-cp]', src); if (t) copy(textOf(t)); },
  indpick(el, e) { pickSheet({t: 'Obor', search: true, cur: S.ind, items: D.industries.map(i => ({id: i.id, t: i.name})), onPick: (id, ev) => setInd(id, ev.timeStamp || performance.now())}); },
  speak(el) { speak(el.dataset.t); },
  shx() { closeSheet(); },
  close() { closeOverlays(); },
  print() { window.print(); }
};
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go); return; }
  const r = e.target.closest('[data-rep]'); if (r) { e.preventDefault(); rep(r.dataset.rep); return; }
  const a = e.target.closest('[data-act]'); if (a && a.tagName !== 'SELECT' && a.tagName !== 'INPUT') { e.preventDefault(); (acts[a.dataset.act] || (() => {}))(a, e); }
});
document.addEventListener('change', e => { const a = e.target.closest('select[data-act],input[data-act]'); if (a) (acts[a.dataset.act] || (() => {}))(a, e); });
document.addEventListener('input', e => { const a = e.target.closest('[data-inp]'); if (a) (acts[a.dataset.inp] || (() => {}))(a, e); });
document.addEventListener('touchstart', () => {}, {passive: true});   // iOS: okamžitý stav :active

/* konfety jen po dokončení lekce nebo povedené simulaci */
function confetti() {
  if (calm()) return;
  const c = $('#fx'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const ps = Array.from({length: 120}, () => ({x: innerWidth / 2, y: innerHeight * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 15 - 3, s: Math.random() * 6 + 2, r: Math.random() * 6, g: Math.random() * .6 + .4, a: 1}));
  let n = 0; (function f() { x.clearRect(0, 0, c.width, c.height); for (const p of ps) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .2; p.a -= .008; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = `rgba(${S.theme === 'light' ? '0,0,0' : '255,255,255'},${Math.max(p.a, 0) * p.g})`; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .5); x.restore(); } if (n++ < 130) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height); })();
}

/* ===== HOVOR: fáze hovoru (cold call, discovery, sales call, po hovoru) a věci po ruce (námitky, otvíráky, typy lidí, obory) ===== */
const STG = {cold: 'Cold call', discovery: 'Discovery', sales: 'Sales call', follow: 'Follow-up'};
const OPK = {svoleni: 'Svolení', pozorovani: 'Pozorování', otazka: 'Otázka', trigger: 'Něco se stalo', reference: 'Reference', primo: 'Napřímo', humor: 'Humor', navrat: 'Druhý pokus'};
const UP_H = ['/hovor', 'Hovor'];
const scById = id => D.scripts.find(s => s.id === id);
const obById = id => D.objections.find(o => o.id === id);
const dlChip = (f, t) => f ? `<button class="chip" data-act="dl" data-f="${esc(f)}">${ic('down')}${t}</button>` : '';

routes.hovor = (a, b, c) => {
  if (!a) return hovorRoot();
  if (a === 'cold') return coldPage(b, c);
  if (a === 'discovery') return scById('discovery') ? {t: 'Discovery', up: UP_H, html: scriptBlock(scById('discovery')), act: scAct('discovery')} : {to: '/hovor'};
  if (a === 'sales') return salesPage(b);
  if (a === 'po') return poPage(b, c);
  if (a === 'namitky') return objPage(b);
  if (a === 'otviraky') return opPage(b);
  if (a === 'lide') return pplPage(b);
  if (a === 'obory') return b ? indPage(b) : indList();
  return {to: '/hovor'};
};

function hovorRoot() {
  return {t: 'Hovor', html:
    list([indRow()]) +
    list([
      row({i: 'phone', t: 'Cold call', go: '/hovor/cold'}),
      row({i: 'search', t: 'Discovery', go: '/hovor/discovery'}),
      row({i: 'box', t: 'Sales call', go: '/hovor/sales'}),
      row({i: 'msg', t: 'Po hovoru', go: '/hovor/po'})
    ], 'Fáze hovoru') +
    list([
      row({i: 'shield', t: 'Námitky', v: D.objections.length, go: '/hovor/namitky'}),
      row({i: 'bolt', t: 'Otvíráky', v: D.cold.openers.length, go: '/hovor/otviraky'}),
      ...(D.people ? [row({i: 'users', t: 'Typy lidí', go: '/hovor/lide'})] : []),
      row({i: 'grid', t: 'Obory', v: D.industries.length - 1, go: '/hovor/obory'})
    ], 'Po ruce')};
}

/* ===== jak se u nás volá (D.workflow): co zapnout před hovorem, co udělat po něm ===== */
const WF = () => D.workflow || {};
const wfPhase = s => s.type === 'cold' ? 'cold' : s.type === 'discovery' ? 'discovery' : 'sales';
const wfPred = ph => { const p = (WF()[ph] || {}).pred; return p ? `<details class="why hint"><summary>${ic('mic')}${esc(p.t)}${ic('chev')}</summary><div class="wb"><p>${esc(p.d || '')}</p></div></details>` : ''; };
function wfGo(st) {                 // odkaz kroku; „Předávací list“ → rovnou na stejnojmenný checklist
  if (!st.go) return '';
  if (st.go === '/hovor/po') { const c = D.tools.checks.find(c => c.t.startsWith(st.t)); if (c) return '/hovor/po/checklisty/' + c.id; }
  return st.go;
}
function wfSteps(ph, self) {
  const po = (WF()[ph] || {}).po || [];
  return po.length ? `<div class="list">${po.map((st, i) => { const g = wfGo(st), link = g && !st.cmd && !(self && g === '/hovor/po');
    return `<${link ? 'button' : 'div'} class="row${st.cmd ? ' cmdr' : ''}"${link ? ` data-go="${g}"` : ''}><span class="num">${i + 1}</span><span class="rt">${esc(st.t)}${st.cmd ? ` „${esc(st.cmd)}“` : ''}${st.d ? `<small>${esc(st.d)}</small>` : ''}</span>${st.cmd ? `<button class="btn sm" data-act="copy" data-t="${esc(st.cmd)}">Zkopírovat</button>` : link ? ic('right', 'chev') : ''}</${link ? 'button' : 'div'}>`; }).join('')}</div>` : '';
}
function afterCall(ph, info) {      // krátká obrazovka po bloku / po hovoru: jen kroky
  closeOverlays();
  const steps = wfSteps(ph); if (!steps) return;
  const ov = document.createElement('div'); ov.className = 'ov after';
  ov.innerHTML = `<div class="o-top"><button class="ib" data-act="close" aria-label="Zavřít">${ic('x')}</button><span class="o-t on">${esc(info)}</span></div><div class="o-body"><div class="lc"><h2>${ph === 'cold' ? 'Po bloku' : 'Po hovoru'}</h2>${steps}</div></div>`;
  document.body.append(ov);
}

/* ===== skript: jedna podoba pro všechny hovory ===== */
function stepHtml(st, i) {
  return `<section class="card step"><header><span class="num">${i + 1}</span><h3>${fmt(st.t)}</h3>${st.min ? cap(esc(st.min)) : ''}</header>
    ${st.pick ? `<button class="pickbar" data-act="${st.op ? 'oppick' : 'goalpick'}"><b>${esc(st.pick.t)}${cd(st.pick.b)}</b><span class="chg">Změnit</span></button>` : ''}
    <div class="lines">${st.lines.map(line).join('')}</div>
    ${st.obj ? objChips(st.obj) : ''}${why(st.op ? 'Proč funguje' : 'Tip', st.tip ? `<p>${fmt(st.tip)}</p>` : '')}</section>`;
}
const objChips = ids => `<div class="chips in">${ids.map(o => { const ob = obById(o); return ob ? `<button class="chip" data-act="obj" data-id="${o}">„${esc(ob.short || ob.q)}“</button>` : ''; }).join('')}</div>`;
function scriptText(s) {
  return `${s.title}\n${'='.repeat(s.title.length)}\n${s.goal ? 'Cíl: ' + plain(s.goal) + '\n' : ''}\n` + s.steps.map((st, i) => `${i + 1}. ${plain(st.t).toUpperCase()}${st.pick ? ' · ' + (st.pick.b ? st.pick.b + ' ' : '') + st.pick.t : ''}${st.min ? ' (' + st.min + ')' : ''}\n` + st.lines.map(([k, t]) => (k === 'note' ? '   (' + plain(t) + ')' : k === 'if' ? '   → Když ' + plain(t) : k === 'ask' ? '   ? ' + plain(t) : '   ' + plain(t))).join('\n')).join('\n\n');
}
const stageOf = s => ({cold: 'cold', discovery: 'discovery', sales: 'sales', follow: 'follow', phone: 'sales'}[s.type] || '');
// o.prep = řádky navíc do přípravy, o.more = řádky navíc pod skript. Ostatní akce (kopie, soubory, tisk) jsou pod „…“ vedle názvu.
function scriptBlock(s, o = {}) {
  const stg = stageOf(s);
  return list([indRow(), ...(o.prep || [])]) + wfPred(wfPhase(s)) +
    `<button class="btn pri big" data-act="call" data-id="${s.id}">${ic('play')}Spustit hovor</button>` +
    (s.goal ? `<div class="note">${cap('Cíl' + (s.min ? ' · ' + s.min + ' min' : ''))}<p>${fmt(s.goal)}</p></div>` : '') +
    `<div class="steps">${s.steps.map(stepHtml).join('')}</div>` +
    list([row({i: 'shield', t: 'Námitky', v: STG[stg] || '', attr: `data-act="obgo" data-s="${stg}"`}), ...(o.more || [])]) +
    (s.rules ? fold('Pravidla', ul(s.rules)) : '');
}
const scAct = id => `<button class="ib tint" data-act="scmore" data-id="${id}" aria-label="Další akce">${ic('more')}</button>`;
acts.scmore = el => {
  const id = el.dataset.id, s = scById(id) || {}, r = (i, t, attr) => row({i, t, attr, end: ''});
  const sh = sheet(list([
    ...(id === 'cold' ? [r('mix', 'Zamíchat otvírák', 'data-act="opmix"')] : []),
    r('copy', 'Zkopírovat skript', `data-act="copysc" data-id="${id}"`),
    ...(s.file ? [r('down', 'Stáhnout skript', `data-act="dl" data-f="${esc(s.file)}"`)] : []),
    ...(s.one ? [r('down', 'Stáhnout na jednu stránku', `data-act="dl" data-f="${esc(s.one)}"`)] : []),
    ...(id === 'cold' && D.cold.file ? [r('down', 'Stáhnout otvíráky a obory', `data-act="dl" data-f="${esc(D.cold.file)}"`)] : []),
    r('print', 'Vytisknout', 'data-act="print"')
  ]), {t: 'Další akce'});
  sh.addEventListener('click', e => { if (e.target.closest('.row')) sh._close(); });
};
acts.copysc = el => { const s = el.dataset.id === 'cold' ? buildCold() : scById(el.dataset.id); if (s) copy(scriptText(s)); };
acts.obgo = el => { obF.st = el.dataset.s || ''; obF.q = ''; go('/hovor/namitky'); };

/* ===== COLD CALL: jeden vstup. Obor × otvírák × cíl, z toho vznikne skript i režim hovoru. ===== */
const curOp = () => { const O = D.cold.openers; return O.find(o => o.id === S.cb.op) || O.find(o => (ind().openers || []).includes(o.code)) || O[0]; };
const curGoal = () => D.cold.goals.find(g => g.id === S.cb.goal) || D.cold.goals[0];
function setOp(id) { if (!D.cold.openers.some(o => o.id === id)) return; S.cb.op = id; S.cb.rec = [id, ...(S.cb.rec || []).filter(x => x !== id)].slice(0, 6); save(); }
function buildCold() {
  const C = D.cold, sc = scById('cold') || {title: 'Cold call', steps: []}, op = curOp(), goal = curGoal();
  const tail = sc.steps.filter((st, i) => i > 0 && !st.obj && !C.body.some(b => b.t === st.t));   // co je ve skriptu navíc (např. Po hovoru)
  return {...sc, id: 'cold', type: 'cold', built: true, steps: [
    {t: 'Otvírák', min: '10 s', lines: op.lines, tip: op.why, op, pick: {b: op.code, t: op.name}},
    ...C.body,
    {t: 'Domluvení', min: '30 s', lines: goal.lines, tip: goal.tip, obj: C.obj, goal, pick: {t: goal.name}},
    ...tail
  ]};
}
function coldPage(tab, x) {
  const lead = scById('lead'), segs = [['', 'Skript'], ['situace', 'Situace'], ...(lead ? [['lead', 'Lead z reklamy']] : [])];
  if (tab && !segs.some(s => s[0] === tab)) return {to: '/hovor/cold'};
  let html = seg('/hovor/cold', segs, tab || ''), after;
  if (!tab) {
    const op = curOp(), goal = curGoal();
    html += scriptBlock(buildCold(), {
      prep: [
        row({cls: 'kv', i: 'bolt', t: 'Otvírák', v: esc(op.name) + cd(op.code), attr: 'data-act="oppick"'}),
        row({cls: 'kv', i: 'target', t: 'Cíl hovoru', v: esc(goal.name), attr: 'data-act="goalpick"'})
      ],
      more: D.people ? [row({i: 'users', t: 'Typy lidí', go: '/hovor/lide'})] : []
    });
  } else if (tab === 'lead') html += scriptBlock(lead);
  else {
    html += list([indRow()]) + `<div class="stack">${D.cold.situations.map((o, i) => `<section class="card" id="sit-${i}"><h3>${esc(o.name)}</h3><div class="lines">${o.lines.map(line).join('')}</div>${why('Tip', o.tip ? `<p>${fmt(o.tip)}</p>` : '')}</section>`).join('')}</div>`;
    after = o => { if (x != null && !o.re) focusEl('#sit-' + x); };
  }
  return {t: 'Cold call', up: UP_H, html, after, act: tab === 'situace' ? '' : scAct(tab === 'lead' ? 'lead' : 'cold')};
}
const afterPick = () => { if (window.CALL) CALL.redraw(); else rerender(); };
function opFilter() {
  const C = D.cold, kinds = Object.entries(OPK).filter(([k]) => C.openers.some(o => o.kind === k)), types = (D.people || {}).types || [];
  return chipBar([chip('Vše · ' + C.openers.length, !opF.k, 'data-act="opf" data-k=""'), ...kinds.map(([k, l]) => chip(l, opF.k === k, `data-act="opf" data-k="${k}"`))]) +
    (types.length ? chipBar(types.map(t => chip(esc(t.name), opF.t === t.code, `data-act="opf" data-t="${opF.t === t.code ? '' : t.code}"`))) : '');
}
const opList = () => D.cold.openers.filter(o => (!opF.k || o.kind === opF.k) && (!opF.t || !(o.fit || []).length || o.fit.includes(opF.t)));
const opF = {k: '', t: ''};
const opPickBody = () => opFilter() + `<div class="list">${opList().map(o => row({t: esc(o.name) + cd(o.code), s: esc(o.when || ''), attr: `data-pickop="${o.id}"`, end: o.id === curOp().id ? ic('check', 'tick') : '<span class="tick"></span>'})).join('') || opEmpty()}</div>`;
const opEmpty = () => empty('Tomuhle výběru žádný otvírák neodpovídá.', 'Zobrazit všechny', 'data-act="opf" data-k="" data-t=""');
acts.oppick = () => {
  const sh = sheet(opPickBody(), {t: 'Otvírák'});
  sh.addEventListener('click', e => { const b = e.target.closest('[data-pickop]'); if (b) { setOp(b.dataset.pickop); sh._close(); afterPick(); } });
};
acts.goalpick = () => pickSheet({t: 'Cíl hovoru', cur: curGoal().id, items: D.cold.goals.map(g => ({id: g.id, t: g.name})), onPick: id => { S.cb.goal = id; save(); afterPick(); }});
acts.opf = el => {
  if ('k' in el.dataset) opF.k = el.dataset.k; if ('t' in el.dataset) opF.t = el.dataset.t;
  MDSEL = '';
  const sh = el.closest('.sheet');
  if (el.dataset.goto) { opF.k = ''; go('/hovor/otviraky'); }
  else if (sh) $('.sh-body', sh).innerHTML = opPickBody();
  else rerender();
};
acts.opmix = () => { const O = D.cold.openers.filter(o => o.id !== curOp().id); setOp(O[Math.floor(Math.random() * O.length)].id); afterPick(); };
acts.opset = el => { setOp(el.dataset.id); afterPick(); };
acts.goalset = el => { S.cb.goal = el.dataset.id; save(); afterPick(); };
acts.opuse = el => { setOp(el.dataset.id); closeSheet(); toast('Otvírák nastaven'); go('/hovor/cold'); };

function salesPage(tab) {
  const ids = [['', 'sales'], ['rozhodnuti', 'rozhodnuti'], ['telefon', 'telefon']].filter(x => scById(x[1]));
  const cur = ids.find(x => x[0] === (tab || ''));
  if (!cur) return {to: ids.length ? '/hovor/sales' : '/hovor'};
  return {t: 'Sales call', up: UP_H, html: seg('/hovor/sales', ids.map(x => [x[0], esc(scById(x[1]).short || scById(x[1]).title)]), cur[0]) + scriptBlock(scById(cur[1])), act: scAct(cur[1])};
}

/* ===== REŽIM HOVORU (čtečka během callu) ===== */
acts.call = el => callMode(el.dataset.id === 'cold' ? null : scById(el.dataset.id));
function callMode(src) {            // src = skript; bez něj cold call sestavený z vybraného otvíráku a cíle
  closeOverlays();
  let s = src || buildCold(), i = 0, t0 = Date.now(), n = 1; const tb = Date.now(), cold = !src;
  const ph = wfPhase(s), block = ph === 'cold', rekni = (WF().cold || {}).rekni;   // blok cold callů: jeden kontakt za druhým
  const stage = s.type === 'cold' ? 'cold' : s.type;
  const obs = D.objections.filter(o => !o.stage || o.stage.includes(stage) || (stage === 'phone' && o.stage.includes('sales'))).sort((a, b) => (b.freq || 0) - (a.freq || 0));
  const pill = `<button class="pill" data-act="indpick"><span data-indlabel>${esc(ind().name)}</span>${ic('chev')}</button>`;
  const c = document.createElement('div'); c.className = 'call';
  c.innerHTML = `<header class="c-top"><button class="ib" id="cx" aria-label="${block ? 'Ukončit blok' : 'Ukončit hovor'}">${ic('x')}</button><span class="rec"></span>${block ? '<span class="c-meta"><span class="clock">00:00</span><span class="c-n">1. kontakt</span></span>' : '<span class="clock">00:00</span>'}<b class="c-t">${esc(s.title)}</b>${block ? `<button class="btn sm" id="nc">${ic('redo')}Další kontakt</button>` : pill}</header>
    <nav class="c-steps"></nav>
    <div class="c-main"><div class="c-in"><div class="c-step"></div></div></div>
    <aside class="c-obj">${cap('Námitky')}<div class="list">${obs.map(o => `<button class="row" data-act="obj" data-id="${o.id}"><span class="rt">„${esc(o.short || o.q)}“</span></button>`).join('')}</div></aside>
    <footer class="c-foot"><button class="btn" id="pv" aria-label="Předchozí krok">${ic('left')}</button><button class="btn" id="cobj">${ic('shield')}Námitky</button><button class="btn pri" id="nxt"></button></footer>`;
  document.body.append(c);
  const main = $('.c-step', c), nav = $('.c-steps', c), clock = $('.clock', c);
  const swap = (st, j) => {
    let h = '';
    if (st.op) {                    // otvírák: jedním klepnutím jiný
      const O = D.cold.openers, alt = [...new Set([...(S.cb.rec || []), ...(ind().openers || []).map(code => (O.find(o => o.code === code) || {}).id), ...O.map(o => o.id)])].filter(id => id && id !== st.op.id).slice(0, 6).map(id => O.find(o => o.id === id));
      h += `<div class="swap">${cap('Jiný otvírák')}${chipBar([...alt.map(o => chip(`${esc(o.name)}<b>${esc(o.code)}</b>`, false, `data-act="opset" data-id="${o.id}"`)), chip('Všechny · ' + O.length, false, 'data-act="oppick"')], 'in')}</div>`;
    }
    if (st.goal) h += `<div class="swap">${cap('Jiný cíl')}${chipBar(D.cold.goals.filter(g => g.id !== st.goal.id).map(g => chip(esc(g.name), false, `data-act="goalset" data-id="${g.id}"`)), 'in')}</div>`;
    if (block && j === 0) h += `<div class="swap">${cap('Obor')}<div class="chips in">${pill}</div></div>`;
    return h;
  };
  const said = st => block && rekni ? `<details class="why hint"><summary>${ic('mic')}Do Notetakeru: jméno, firma${st.op ? ', ' + esc(st.op.code) : ''}${ic('chev')}</summary><div class="wb"><p>${esc(rekni.t)}. ${esc(rekni.d || '')}</p>${(rekni.ex || []).map(x => `<p>${esc(x)}</p>`).join('')}</div></details>` : '';
  const draw = () => {
    const st = s.steps[i], last = i === s.steps.length - 1;
    nav.innerHTML = s.steps.map((x, j) => `<button class="${j === i ? 'on' : j < i ? 'dn' : ''}" data-j="${j}"><i>${j + 1}</i><span>${esc(plain(x.t))}</span></button>`).join('');
    main.innerHTML = `${cap(`${i + 1} / ${s.steps.length}${st.min ? ' · ' + esc(st.min) : ''}`)}<h2>${fmt(st.t)}${st.pick ? `<span>${esc(st.pick.t)}${cd(st.pick.b)}</span>` : ''}</h2>${i === 0 ? said(st) : ''}<div class="lines">${st.lines.map(line).join('')}</div>${st.obj ? objChips(st.obj) : ''}${why(st.op ? 'Proč funguje' : 'Tip', st.tip ? `<p>${fmt(st.tip)}</p>` : '')}${swap(st, i)}`;
    $('.c-main', c).scrollTop = 0;
    $('#nxt', c).innerHTML = last ? (block ? `${ic('redo')}Další kontakt` : 'Ukončit') : `Další${ic('right')}`;
    $('#pv', c).disabled = i === 0;
    const on = $('.on', nav); if (on && on.scrollIntoView) on.scrollIntoView({block: 'nearest', inline: 'center'});
  };
  const tick = () => { const s2 = Math.floor((Date.now() - t0) / 1000); clock.textContent = String(Math.floor(s2 / 60)).padStart(2, '0') + ':' + String(s2 % 60).padStart(2, '0'); };
  const end = () => { const min = Math.max(1, Math.round((Date.now() - tb) / 60000)), k = n - (i === 0 && Date.now() - t0 < 4000 ? 1 : 0);   // právě otevřený kontakt bez hovoru se nepočítá
    afterCall(ph, block ? `${k ? `${k} ${k === 1 ? 'kontakt' : k < 5 ? 'kontakty' : 'kontaktů'} · ` : ''}${min} min` : `${s.title} · ${min} min`); };
  const nextContact = () => { n++; i = 0; t0 = Date.now(); $('.c-n', c).textContent = n + '. kontakt'; tick(); draw(); };   // jedno klepnutí: krok 1, čas od nuly, obor i otvírák zůstávají
  const mv = d => { if (i + d >= s.steps.length) return block ? nextContact() : end(); i = Math.max(0, i + d); draw(); };
  const objSheet = focus => {       // námitky jako list přes hovor; po zavření jsem tam, kde jsem byl
    const rows = q => obs.filter(o => !q || norm([o.q, o.short, ...(o.alts || [])].join(' ')).includes(q)).map(o => `<button class="row" data-act="obj" data-id="${o.id}"><span class="rt">${esc(o.q)}</span>${freq(o.freq || 1)}${ic('right', 'chev')}</button>`).join('') || empty('Tahle námitka tu není. Zkus jiné slovo.');
    const sh = sheet(`<div class="search">${ic('search')}<input class="inp" type="search" placeholder="Co řekl?" autocomplete="off"></div><div class="list" data-pk>${rows('')}</div>`, {t: 'Námitky'});
    $('input', sh).oninput = e => { $('[data-pk]', sh).innerHTML = rows(norm(e.target.value.trim())); };
    if (focus) $('input', sh).focus();
  };
  $('#pv', c).onclick = () => mv(-1); $('#nxt', c).onclick = () => mv(1); $('#cobj', c).onclick = () => objSheet();
  $('#cx', c).onclick = end; if (block) $('#nc', c).onclick = nextContact;
  nav.onclick = e => { const b = e.target.closest('button'); if (b) { i = +b.dataset.j; draw(); } };
  c.tabIndex = -1; c.focus();
  c.onkeydown = e => { if (/TEXTAREA|INPUT/.test(e.target.tagName) || $('.sheet')) return; if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); mv(1); } if (e.key === 'ArrowLeft') mv(-1); if (block && e.key.toLowerCase() === 'n') nextContact(); };
  clearInterval(window.__tm); window.__tm = setInterval(tick, 1000);
  window.CALL = {redraw() { if (cold) s = buildCold(); draw(); }, objSheet, next: nextContact, end, get n() { return n; }};
  draw();
}

/* ===== PO HOVORU: zprávy a checklisty ===== */
let msgCat = '';
const PO = {ph: 'cold'};
function poPage(tab, x) {
  const T = D.tools;
  if (tab && tab !== 'checklisty' && tab !== 'zpravy') return {to: '/hovor/po'};
  const chk = tab === 'checklisty', phs = [['cold', 'Cold call'], ['discovery', 'Discovery'], ['sales', 'Sales call']].filter(p => ((WF()[p[0]] || {}).po || []).length);
  if (!phs.some(p => p[0] === PO.ph) && phs.length) PO.ph = phs[0][0];
  let html = (phs.length ? chipBar(phs.map(p => chip(p[1], PO.ph === p[0], `data-act="poph" data-p="${p[0]}"`))) + `<div id="wfsteps">${wfSteps(PO.ph, true)}</div>` : '') +
    seg('/hovor/po', [['', 'Zprávy'], ['checklisty', 'Checklisty']], chk ? 'checklisty' : ''), after;
  if (!chk) {
    const cats = [...new Set(T.msgs.map(m => m.cat))];
    if (x != null && T.msgs[x]) msgCat = '';
    html += list([indRow()]) + chipBar([chip('Vše', !msgCat, 'data-act="msgcat" data-c=""'), ...cats.map(c => chip(esc(c), msgCat === c, `data-act="msgcat" data-c="${esc(c)}"`))]) +
      `<div class="stack">${T.msgs.map((m, i) => `<section class="card msgc" id="m-${i}" data-cat="${esc(m.cat)}" data-cpbox${msgCat && m.cat !== msgCat ? ' hidden' : ''}><header>${cap(esc(m.cat) + ' · ' + esc(m.ch))}<button class="ib" data-act="copyel" aria-label="Zkopírovat zprávu">${ic('copy')}</button></header><h3>${esc(m.t)}</h3><p class="pre" data-cp>${fmt(m.text)}</p></section>`).join('')}</div>`;
    after = o => { if (x != null && !o.re) focusEl('#m-' + x); };
  } else {
    html += `<div class="stack">${T.checks.map(c => checkFold(c.t, 'c-' + c.id + '-', c.items, `id="chk-${c.id}"`)).join('')}</div>`;
    after = o => { if (x && !o.re) focusEl('#chk-' + x); };
  }
  return {t: 'Po hovoru', up: UP_H, html, after};
}
acts.poph = el => { PO.ph = el.dataset.p; $$('.chip', el.parentElement).forEach(c => c.classList.toggle('on', c === el)); $('#wfsteps').innerHTML = wfSteps(PO.ph, true); };
acts.msgcat = el => { msgCat = el.dataset.c; $$('.chip', el.parentElement).forEach(c => c.classList.toggle('on', c === el)); $$('.msgc').forEach(m => { m.hidden = !!msgCat && m.dataset.cat !== msgCat; }); };
/* zaškrtávací seznam (checklisty, bootcamp): rozbalovací, počítadlo se mění na místě */
const checkBtn = (id, html) => `<button class="check${S.chk[id] ? ' on' : ''}" data-act="chk" data-id="${id}"><i>${ic('check')}</i><span>${html}</span></button>`;
function checkFold(t, pre, items, attr = '', capt = '') {
  const n = items.filter((_, j) => S.chk[pre + j]).length;
  return `<details class="fold" data-cg="${pre}" ${attr}><summary><span class="ft">${capt ? cap(capt) : ''}${esc(t)}</span><span class="cg-n">${n}/${items.length}</span>${ic('chev', 'chev')}</summary><div class="fb"><div class="checks">${items.map((it, j) => checkBtn(pre + j, fmt(it))).join('')}</div><button class="btn txt" data-act="chkreset" data-p="${pre}">Odškrtnout vše</button></div></details>`;
}
acts.chk = el => {
  const id = el.dataset.id; S.chk[id] = !S.chk[id]; save(); el.classList.toggle('on', !!S.chk[id]);
  const g = el.closest('[data-cg]'); if (g) { const all = $$('.check', g); $('.cg-n', g).textContent = all.filter(x => x.classList.contains('on')).length + '/' + all.length; }
  if (window.verdikt && $('#verdikt')) $('#verdikt').innerHTML = verdikt();
};
acts.chkreset = el => {
  const ps = el.dataset.p.split(','); Object.keys(S.chk).forEach(k => ps.some(p => k.startsWith(p)) && delete S.chk[k]); save();
  const g = el.closest('[data-cg]');
  if (g) { $$('.check', g).forEach(x => x.classList.remove('on')); $('.cg-n', g).textContent = '0/' + $$('.check', g).length; } else rerender();
};

/* ===== NÁMITKY ===== */
const obF = {q: '', st: ''};
function obList() {
  const q = norm(obF.q.trim());
  return D.objections.filter(o => (!obF.st || (o.stage || []).includes(obF.st)) && (!q || norm([o.q, o.short, ...(o.alts || []), o.means].join(' ')).includes(q))).sort((a, b) => (b.freq || 0) - (a.freq || 0));
}
const obRows = () => obList().map(o => `<button class="row${MDSEL === 'o:' + o.id ? ' sel' : ''}" data-act="obj" data-id="${o.id}" data-sel="o:${o.id}"><span class="rt">${esc(o.q)}</span>${S.obj[o.id] && S.obj[o.id].r === 2 ? ic('check', 'tick') : ''}${freq(o.freq || 1)}${ic('right', 'chev')}</button>`).join('') || empty('Žádná námitka neodpovídá.', 'Zobrazit všechny', 'data-act="obclr"');
function objPage(id) {
  if (id && !obById(id)) return {to: '/hovor/namitky'};
  return {t: 'Námitky', up: UP_H, wide: true, act: `<button class="btn sm" data-go="/trenink/namitky">${ic('mic')}Trénovat</button>`,
    html: `<div class="search">${ic('search')}<input class="inp" type="search" placeholder="Co řekl?" data-inp="obq" value="${esc(obF.q)}" autocomplete="off"></div>` +
      chipBar([chip('Vše', !obF.st, 'data-act="obst" data-s=""'), ...Object.entries(STG).map(([k, v]) => chip(v, obF.st === k, `data-act="obst" data-s="${k}"`))]) +
      `<div class="md"><div class="md-l"><div class="list" id="oblist">${obRows()}</div>${fold('Postup na každou námitku', `<ol class="ol">${D.objFlow.map(s => `<li><b>${esc(s[0])}</b><span>${fmt(s[1])}</span></li>`).join('')}</ol>`)}</div><div class="md-d" id="mdd"></div></div>`,
    after: o => {
      if (id && !o.re) return openObj(id);
      if (wide()) { const l = obList(), cur = l.find(x => 'o:' + x.id === MDSEL) || l[0]; if (cur) openObj(cur.id); }
    }};
}
acts.obq = el => { obF.q = el.value; $('#oblist').innerHTML = obRows(); };
acts.obst = el => { obF.st = el.dataset.s; MDSEL = ''; rerender(); };
acts.obclr = () => { obF.q = ''; obF.st = ''; rerender(); };
acts.obj = el => openObj(el.dataset.id);
function objHtml(o, inCall) {     // napřed co říct; proč to říká a jak jí předejít až na klepnutí
  const src = o.answers.filter(a => a.src).map(a => `<b>${esc(a.name)}:</b> ${esc(a.src)}`).join('<br>');
  return `<article class="obj">${cap((o.stage || []).map(s => STG[s]).join(' · ') + ' ' + freq(o.freq || 1))}
    <h2 class="q">${esc(o.q)}</h2>
    ${o.alts ? `<p class="t2">${o.alts.map(a => '„' + esc(a) + '“').join(' · ')}</p>` : ''}
    <h4>Odpovědi</h4>${o.answers.map(a => `<div class="ans" data-cpbox><header><b>${esc(a.name)}</b><button class="ib" data-act="copyel" aria-label="Zkopírovat odpověď">${ic('copy')}</button></header><p class="pre" data-cp>${fmt(a.t)}</p></div>`).join('')}
    ${o.dont ? `<div class="dont">${cap(ic('x') + 'Neříkej')}<s>${fmt(o.dont)}</s></div>` : ''}
    ${o.then ? `<h4>Pak</h4><p>${fmt(o.then)}</p>` : ''}
    ${why('Co tím říká', o.means ? `<p>${fmt(o.means)}</p>` : '')}
    ${why('Z našich hovorů', o.ours ? `<div class="quote">${fmt(o.ours.q)}<small>${fmt(o.ours.ctx || '')}</small></div>` : '')}
    ${why('Jak jí předejít', o.prevent ? `<p>${fmt(o.prevent)}</p>` : '')}
    ${why('Zdroje odpovědí', src ? `<p>${src}</p>` : '')}
    ${inCall ? '' : `<div class="btns"><button class="btn pri" data-act="drill" data-id="${o.id}">${ic('mic')}Natrénovat</button><button class="btn" data-act="speak" data-t="${esc(o.q)}">${ic('vol')}Přehrát</button></div>`}</article>`;
}
function openObj(id) {
  const o = obById(id); if (!o) return;
  if (window.CALL) {                // přes hovor: list, se šipkou zpět na seznam námitek
    const html = `<button class="btn txt bkl" data-act="cobjlist">${ic('left')}Námitky</button>` + objHtml(o, true), cur = $$('.sheet').find(x => !x._gone);
    if (cur) cur._set(html, 'Námitka'); else sheet(html, {t: 'Námitka'});
    return;
  }
  detail('o:' + id, objHtml(o), {t: 'Námitka'});
}
acts.cobjlist = () => { if (window.CALL) CALL.objSheet(); };

/* ===== OTVÍRÁKY (stejný seznam se vybírá i v přípravě a v režimu hovoru) ===== */
function opHtml(o) {
  return `<article class="obj">${cap(esc(OPK[o.kind] || 'Otvírák') + ' · ' + esc(o.code))}
    <h2 class="q">${esc(o.name)}</h2>
    <div class="lines">${o.lines.map(line).join('')}</div>
    ${o.when ? `<h4>Kdy</h4><p>${esc(o.when)}</p>` : ''}
    ${why('Proč funguje', (o.why ? `<p>${fmt(o.why)}</p>` : '') + (o.src ? `<p class="cap">${esc(o.src)}</p>` : ''))}
    <div class="btns"><button class="btn pri" data-act="opuse" data-id="${o.id}">${ic('phone')}Použít v hovoru</button></div></article>`;
}
function openOp(id) { const o = D.cold.openers.find(x => x.id === id); if (o) detail('op:' + id, opHtml(o), {t: 'Otvírák'}); }
acts.op = el => openOp(el.dataset.id);
function opPage(code) {
  const hit = code && D.cold.openers.find(o => o.code === code || o.id === code);
  if (code && !hit) return {to: '/hovor/otviraky'};
  if (hit) { opF.k = ''; opF.t = ''; }
  const l = opList();
  return {t: 'Otvíráky', up: UP_H, wide: true,
    html: opFilter() + `<div class="md"><div class="md-l"><div class="list">${l.map(o => row({t: esc(o.name) + cd(o.code), s: esc(o.when || ''), cls: MDSEL === 'op:' + o.id ? 'sel' : '', attr: `data-act="op" data-id="${o.id}" data-sel="op:${o.id}"`})).join('') || opEmpty()}</div>
      ${fold('Jak zapisovat', '<p>Kód otvíráku napiš na začátek poznámky k hovoru. Podle něj se počítá, který funguje.</p><p>Zkoušíš vlastní? Napiš <b>ON</b> a první větu v uvozovkách. V pondělí dostane kód a přibude sem.</p>')}</div><div class="md-d" id="mdd"></div></div>`,
    after: o => {
      if (hit && !o.re) return openOp(hit.id);
      if (wide()) { const cur = l.find(x => 'op:' + x.id === MDSEL) || l[0]; if (cur) openOp(cur.id); }
    }};
}

/* ===== TYPY LIDÍ ===== */
function typeHtml(t) {
  const blk = (h, a, cls) => a && a.length ? `<h4>${h}</h4>${ul(a, null, cls)}` : '';
  const opn = c => { const o = D.cold.openers.find(x => x.code === c); return o ? esc(o.name) + `<b>${esc(c)}</b>` : esc(c); };
  return `<article class="obj">${cap('Typ ' + esc(t.code))}<h2 class="q">${esc(t.name)}</h2>
    ${blk('Poznáš ho', t.spot)}${blk('Dělej', t.do)}${blk('Nedělej', t.dont, 'no')}
    ${t.say ? `<h4>Řekni</h4><div class="lines">${line(['say', t.say])}</div>` : ''}
    ${(t.open || []).length ? `<h4>Otvíráky pro něj</h4>${chipBar(t.open.map(c => `<button class="chip" data-go="/hovor/otviraky/${esc(c)}">${opn(c)}</button>`), 'in')}` : ''}
    <div class="btns"><button class="btn" data-act="opf" data-t="${t.code}" data-goto="1">Zobrazit jeho otvíráky</button></div></article>`;
}
function openType(code) { const t = ((D.people || {}).types || []).find(x => x.code === code); if (t) detail('t:' + code, typeHtml(t), {t: 'Typ člověka'}); }
acts.ptype = el => openType(el.dataset.id);
function pplPage(code) {
  const P = D.people; if (!P) return {to: '/hovor'};
  if (code && !P.types.some(t => t.code === code)) return {to: '/hovor/lide'};
  return {t: 'Typy lidí', up: UP_H, wide: true,
    html: `<div class="md"><div class="md-l">${list(P.types.map(t => row({t: esc(t.name) + cd(t.code), cls: MDSEL === 't:' + t.code ? 'sel' : '', attr: `data-act="ptype" data-id="${t.code}" data-sel="t:${t.code}"`})))}
      ${(P.rule || []).length || P.d ? fold('Pravidla', (P.d ? `<p>${fmt(P.d)}</p>` : '') + ul(P.rule || [])) : ''}
      ${(P.times || []).length ? `<h2 class="sh">Kdy volat</h2><div class="list">${P.times.map(x => row({tag: 'div', t: esc(x.t), s: fmt(x.d) + (x.src ? ` <em>${esc(x.src)}</em>` : ''), end: ''})).join('')}</div>` : ''}
      ${P.note ? `<p class="foot">${fmt(P.note)}</p>` : ''}</div><div class="md-d" id="mdd"></div></div>`,
    after: o => {
      if (code && !o.re) return openType(code);
      if (wide()) { const cur = P.types.find(x => 't:' + x.code === MDSEL) || P.types[0]; if (cur) openType(cur.code); }
    }};
}

/* ===== OBORY ===== */
function indList() {
  return {t: 'Obory', up: UP_H, html:
    list(D.industries.filter(i => i.id !== 'obecne').map(i => row({t: esc(i.name), s: esc(i.tag || ''), go: '/hovor/obory/' + i.id}))) +
    (D.newIndustry ? `<h2 class="sh">Nový obor</h2><div class="card"><p>${fmt(D.newIndustry)}</p></div>` : '')};
}
function indPage(id) {
  const i = D.industries.find(x => x.id === id); if (!i || i.id === 'obecne') return {to: '/hovor/obory'};
  const blk = (t, c) => c ? `<section class="card"><h4 class="ch">${t}</h4>${c}</section>` : '';
  const p = x => x ? `<p>${fmt(x, i.vars)}</p>` : '';
  return {t: i.name, up: ['/hovor/obory', 'Obory'], html:
    (i.tag ? `<p class="tag">${esc(i.tag)}</p>` : '') +
    `<button class="btn pri big" data-act="indcold" data-id="${i.id}">${ic('phone')}Připravit cold call</button>
    <div class="stack">
    ${blk('Kdo rozhoduje', p(i.who))}
    ${blk('Čísla, která ho zajímají', ul(i.numbers, i.vars))}
    ${blk('Co ho pálí (jeho slovy)', ul(i.pains, i.vars))}
    ${blk('Co mu nabízíme', p(i.offer))}
    ${blk('Věta do otvíráku', i.hook ? `<div class="lines"><div class="l say">${fmt(i.hook, i.vars)}</div></div>` : '')}
    ${blk('Otázky, které otevřou bolest', ul(i.questions, i.vars))}
    ${blk('Důkaz', p(i.proof))}
    ${blk('Pozor', ul(i.watch, i.vars))}
    ${i.objections && i.objections.length ? blk('Nejčastější námitky', objChips(i.objections)) : ''}
    </div>`};
}
acts.indcold = el => { setInd(el.dataset.id); go('/hovor/cold'); };

/* ===== TRÉNINK: jedna cesta (části → lekce a procvičení), zkratka Procvičit, dole rozbor hovorů, skóre hovoru a bootcamp ===== */
const UP_T = ['/trenink', 'Trénink'];
let TFOC = '';                      // část, na kterou se má cesta posunout (staré adresy /cesta/<část>)
routes.trenink = (a, b, c) => {
  if (!a) return treninkRoot();
  if (a === 'lekce') { TFOC = b || ''; return {to: '/trenink'}; }
  if (a === 'namitky') return drilPage();
  if (a === 'simulace') return simPage(b);
  if (a === 'roleplay') return b ? rolePage(b) : roleList();
  if (a === 'ai') return aiPage(b);
  if (a === 'hodnoceni') return {t: 'Skóre hovoru', up: UP_T, html: scoreForm('call')};
  if (a === 'rozbor') return rozborPage(b, c);
  if (a === 'bootcamp') return bootPage();
  return {to: '/trenink'};
};

/* cesta: kroky části = lekce + procvičení, které k ní patří (simulace podle fáze, dril u námitek, roleplay podle fáze) */
const PHASE = {'COLD CALL': 'cold', 'DISCOVERY': 'discovery', 'SALES CALL': 'sales'};
const phaseOf = tag => { const t = String(tag || '').toUpperCase(); return Object.keys(PHASE).filter(k => t.includes(k)).map(k => PHASE[k])[0] || ''; };
function unitSteps(u, last) {
  const T = D.training, ids = D.path.map(x => x.id);
  const st = u.lessons.map(l => { const d = !!S.done[l.id], h = hasHard(l), hd = h && !!S.hard[l.id];
    return {k: 'l', id: l.id, t: l.t, i: hd ? 'star' : l.i || 'star', done: d, hd, s: d && h ? (hd ? 'Těžké kolo splněno' : 'Těžké kolo čeká') : ''}; });
  T.sims.filter(s => phaseOf(s.tag) === u.id || (last && !ids.includes(phaseOf(s.tag)))).forEach(s => st.push({k: 'sim', id: s.id, t: s.t, s: 'Simulace', i: 'phone', done: S.sc['sim-' + s.id] != null}));
  if (u.id === 'namitky') { const n = Object.values(S.obj).filter(x => x.r === 2).length; st.push({k: 'dril', id: 'dril', t: 'Námitky naostro', s: 'Dril', i: 'mic', v: n + '/' + D.objections.length, done: Object.keys(S.obj).length >= 5}); }
  const rp = T.personas.filter(p => phaseOf(p.tag) === u.id);
  if (rp.length) st.push({k: 'role', id: u.id, t: 'Roleplay ve dvou', s: 'S kolegou', i: 'users', opt: true, done: rp.some(p => S.sc['rp-' + p.id])});
  return st;
}
const pathAll = () => D.path.flatMap((u, i) => unitSteps(u, i === D.path.length - 1).map(x => ({...x, unit: u})));
const nextStep = () => pathAll().find(x => !x.done && !x.opt);
const cz = (n, a, b, c) => n + ' ' + (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
/* Pokračovat vede vždy na jednu věc: další nesplněný krok cesty; staré chyby (přes den) se s ním střídají; po cestě těžká kola */
function contTarget() {
  const mk = missKeys(), miss = () => { const n = Math.min(10, mk.length); return {k: 'miss', t: 'Moje chyby', cap: 'Opakování', sub: `${cz(n, 'karta', 'karty', 'karet')} · asi ${mins(mk.slice(0, 10).map(k => cardByKey(k).c))} min`}; };
  if (mk.length && missStale() && S.lc !== 'm') return miss();
  const nx = nextStep();
  if (nx) {
    const L = nx.k === 'l' && allLessons().find(l => l.id === nx.id);
    return {...nx, cap: nx.unit.t, sub: L ? `Lekce · ${cz(L.cards.length, 'karta', 'karty', 'karet')} · asi ${mins(L.cards)} min` : nx.k === 'sim' ? 'Simulace hovoru · asi 5 min' : 'Dril námitek · asi 5 min'};
  }
  const h = allLessons().find(l => S.done[l.id] && hasHard(l) && !S.hard[l.id]);
  if (h) return {k: 'hard', id: h.id, t: h.t, cap: 'Těžké kolo · ' + h.unit.t, sub: `${cz(h.hard.length, 'karta', 'karty', 'karet')} na čas · asi ${Math.max(1, Math.round(h.hard.length * 25 / 60))} min`};
  return mk.length ? miss() : null;
}
function runStep(x) {
  if (!x) return;
  if (x.k === 'miss') return playMisses();
  if (x.k === 'hard') return playLesson(allLessons().find(l => l.id === x.id), null, 'hard');
  if (x.k !== 'l') { S.lc = 'l'; save(); }
  if (x.k === 'l') return playLesson(allLessons().find(l => l.id === x.id));
  if (x.k === 'sim') return playSim(x.id);
  if (x.k === 'dril') return go('/trenink/namitky');
  if (x.k === 'role') { RF.p = x.id; go('/trenink/roleplay'); }
}
acts.step = el => {
  if (!el.dataset.k) return runStep(contTarget());
  const x = pathAll().find(x => x.k === el.dataset.k && x.id === el.dataset.id); if (!x) return;
  const L = x.k === 'l' && allLessons().find(l => l.id === x.id);
  if (L && x.done && hasHard(L)) return sheet(list([                 // splněná lekce: zopakovat, nebo těžké kolo
    row({i: 'star', t: 'Těžké kolo', s: `${cz(L.hard.length, 'karta', 'karty', 'karet')} na čas`, v: x.hd ? 'splněno' : '', attr: `data-act="hardgo" data-id="${esc(L.id)}"`}),
    row({i: 'redo', t: 'Zopakovat lekci', attr: `data-act="lesson" data-id="${esc(L.id)}"`})
  ]), {t: L.t});
  runStep(x);
};
acts.hardgo = el => playLesson(allLessons().find(l => l.id === el.dataset.id), null, 'hard');

function treninkRoot() {
  const all = pathAll().filter(x => !x.opt), dn = all.filter(x => x.done).length, nx = contTarget();
  const bd = D.team.bootcamp, bn = bd.reduce((a, d) => a + d.items.filter((_, j) => S.chk[`b-${d.d}-${j}`]).length, 0), bt = bd.reduce((a, d) => a + d.items.length, 0);
  const st = streakNow();
  return {t: 'Trénink', html: `
    <section class="card cont">${cap(nx ? esc(nx.cap) : 'Cesta je hotová')}<h2>${nx ? esc(nx.t) : 'Udržuj se v kondici'}</h2>
      ${nx ? `<button class="btn pri big" data-act="step">${ic('play')}Pokračovat</button><p class="cap csub">${esc(nx.sub)}</p>` : `<button class="btn pri big" data-go="/trenink/namitky">${ic('mic')}Trénovat námitky</button>`}
      <div class="prog"><div class="bar"><i style="width:${all.length ? dn / all.length * 100 : 0}%"></i></div><span>${dn}/${all.length}</span></div>
      <p class="cap">${cz(st, 'den', 'dny', 'dní')} v řadě · ${S.xp} bodů</p>
    </section>
    <button class="btn big" data-act="practice">${ic('mic')}Procvičit</button>` +
    D.path.map((u, ui) => {
      const steps = unitSteps(u, ui === D.path.length - 1), req = steps.filter(x => !x.opt);
      return `<h2 class="sh" id="u-${u.id}"><span>${ui + 1} · ${esc(u.t)}</span><span>${req.filter(x => x.done).length}/${req.length}</span></h2><div class="list">${steps.map(x => row({cls: (x.done ? 'done' : nx && nx.k === x.k && nx.id === x.id ? 'cur' : '') + (x.hd ? ' hd' : ''), i: x.done && !x.hd ? 'check' : x.i, t: esc(x.t), s: x.s || '', v: x.v != null ? x.v : '', attr: `data-act="step" data-k="${x.k}" data-id="${esc(x.id)}"`})).join('')}</div>`;
    }).join('') +
    list([
      row({i: 'chart', t: 'Rozbor našich hovorů', go: '/trenink/rozbor'}),
      row({i: 'star', t: 'Skóre hovoru', go: '/trenink/hodnoceni'}),
      row({i: 'cal', t: 'Bootcamp 14 dní', v: `${bn}/${bt}`, go: '/trenink/bootcamp'})
    ], 'Další'),
    after: o => { if (TFOC) { const e = $('#u-' + TFOC); TFOC = ''; if (e) e.scrollIntoView({block: 'start'}); } }};
}
/* zkratka Procvičit: nahoře moje chyby, pod nimi co chci trénovat */
acts.practice = () => { const n = missKeys().length; sheet(list([
  row({i: 'redo', t: 'Moje chyby', s: n ? '' : 'Zatím žádné. Chybné karty z lekcí se objeví tady.', v: n || '', attr: n ? 'data-act="misses"' : 'disabled'}),
  row({i: 'mic', t: 'Námitky naostro', go: '/trenink/namitky'}),
  row({i: 'phone', t: 'Simulace hovoru', go: '/trenink/simulace'}),
  row({i: 'users', t: 'Roleplay ve dvou', go: '/trenink/roleplay'}),
  row({i: 'ai', t: 'Trénink s AI', go: '/trenink/ai'})
]), {t: 'Procvičit'}); };

/* ===== motor lekcí: jedna karta na obrazovku, zpětná vazba dole, chyby se vrací, splnění od 80 % bodů ===== */
const PASS = .8, HARD_S = 25;       // hranice splnění; vteřin na kartu s volbou v těžkém kole
const hasHard = L => !!L && Array.isArray(L.hard) && L.hard.length > 0;
const scored = c => c.t !== 'info';
const cardKey = (L, kind, i) => `${L.id}:${kind}${i + 1}`;      // klíč karty v paměti chyb: <lekce>:c3 (základní kolo), <lekce>:h1 (těžké kolo)
function cardByKey(key) {
  const m = /^(.*):([ch])(\d+)$/.exec(key); if (!m) return null;
  const L = allLessons().find(l => l.id === m[1]), c = L && ((m[2] === 'h' ? L.hard : L.cards) || [])[m[3] - 1];
  return c && scored(c) ? {c, key, L} : null;
}
const missKeys = () => Object.keys(S.miss || {}).filter(cardByKey);
const missStale = () => missKeys().some(k => Date.now() - S.miss[k].t > 864e5);
function missMark(key, ok, ses) {   // špatně = do paměti; ven až po dvou správných po sobě ve dvou různých sezeních
  if (!key) return; const m = S.miss[key];
  if (!ok) { S.miss[key] = {n: (m ? m.n : 0) + 1, t: Date.now(), ok: 0, s: ses}; return; }
  if (!m || m.s === ses) return;
  m.ok = (m.ok || 0) + 1; m.s = ses; if (m.ok >= 2) delete S.miss[key];
}
const cardSecs = c => ({info: 20, quiz: 30, spot: 30, order: 35, pair: 35, fix: 30, flash: 15}[c.t] || (c.s || 10) + 20);
const mins = cards => Math.max(1, Math.round(cards.reduce((a, c) => a + cardSecs(c), 0) / 60));
const verdictOf = v => v === 'ok' ? 1 : v ? 2 : 0;
const buzz = p => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch {} };   // krátká vibrace, kde ji telefon umí
function takeaway(c) {              // co si z karty odnést, když se nepovedla
  if (c.t === 'quiz' || c.t === 'spot') { const b = c.o.find(o => verdictOf(o[1]) === 2); return b ? [b[0], b[2]] : null; }
  if (c.t === 'order') return [c.q, c.why || c.items.join(' → ')];
  if (c.t === 'pair') return [c.q, c.why || c.pairs.map(p => p[0] + ' = ' + p[1]).join(' · ')];
  if (c.t === 'fix') return [c.good, c.why];
  if (c.t === 'flash') return [c.f, c.b];
  if (c.t === 'say') return [c.p, c.tip || c.m];
  return null;
}

acts.lesson = el => playLesson(allLessons().find(l => l.id === el.dataset.id));
function playLesson(L, onEnd, mode) {
  if (!L) return; const hard = mode === 'hard' && hasHard(L);
  playCards({L, mode: hard ? 'hard' : 'base', title: L.t, onEnd, items: (hard ? L.hard : L.cards).map((c, i) => ({c, key: cardKey(L, hard ? 'h' : 'c', i)}))});
}
function playMisses() {             // Moje chyby: až 10 karet z paměti, nejstarší napřed
  const ks = missKeys().sort((a, b) => S.miss[a].t - S.miss[b].t).slice(0, 10);
  if (!ks.length) return toast('Žádné chyby k opakování');
  playCards({mode: 'miss', title: 'Moje chyby', items: shuffle(ks.map(cardByKey))});
}
acts.misses = () => { closeSheet(); playMisses(); };

function playCards(o) {
  $$('.ov,.sheet,.sheet-bg').forEach(e => e.remove());
  const ses = Date.now(), t0 = Date.now(), hard = o.mode === 'hard', L = o.L;
  const first = o.items.map(x => ({c: x.c, key: x.key, pts: null, tries: 0})), queue = first.slice();   // chybná karta se jednou vrátí na konec
  let pos = 0, cur = null, keys = null, tmo = 0, ended = false;
  const ov = document.createElement('div'); ov.className = 'ov les';
  ov.innerHTML = `<div class="o-top"><button class="ib" data-x aria-label="Zavřít">${ic('x')}</button><div class="o-prog"><i></i></div><span class="o-t">${esc(o.title)}${hard ? ' · těžké kolo' : ''}</span></div><div class="o-time"><i></i></div><div class="o-body"></div><div class="o-foot v2" hidden></div>`;
  document.body.append(ov);
  const body = $('.o-body', ov), foot = $('.o-foot', ov), tbar = $('.o-time', ov);
  const stopT = () => { clearTimeout(tmo); clearInterval(window.__tm); tbar.classList.remove('on'); };
  const onKey = e => {
    if (!ov.isConnected) return document.removeEventListener('keydown', onKey, true);
    if (e.metaKey || e.ctrlKey || e.altKey) { if (e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); } return; }
    if (e.key === '/' || e.key === 'Escape') { e.stopPropagation(); return; }
    if (e.key === 'Enter') { e.preventDefault(); const b = $('.btn.pri:not(:disabled)', foot.hidden ? body : foot) || $('.flash:not(.fl)', body); if (b) b.click(); return; }
    if (e.key === ' ' && $('.flash', body)) { e.preventDefault(); $('.flash', body).click(); return; }
    if (/^[1-9]$/.test(e.key) && keys) { e.preventDefault(); keys(+e.key - 1); }
  };
  document.addEventListener('keydown', onKey, true);
  const quit = () => { stopT(); if (window.speechSynthesis) speechSynthesis.cancel(); document.removeEventListener('keydown', onKey, true); if (o.mode === 'miss' && !ended) donePractice(); ov.remove(); rerender(); };
  $('[data-x]', ov).onclick = quit;
  const answered = () => first.filter(x => x.tries > 0 && scored(x.c)).length;
  const donePractice = () => { ended = true; const n = answered(); if (n) { practiced(n); addXp(first.filter(x => x.pts === 2).length); } };
  const setFoot = html => { foot.hidden = !html; foot.className = 'o-foot v2'; foot.innerHTML = html || ''; };
  const btns = (...b) => `<div class="fa">${b.join('')}</div>`;
  const rate = (yes, no) => {       // sebehodnocení: dvě tlačítka, rovnou další karta
    setFoot(btns(`<button class="btn" data-p="0">${no}</button>`, `<button class="btn pri" data-p="2">${yes}</button>`));
    $$('[data-p]', foot).forEach(b => b.onclick = () => resolve(+b.dataset.p, '', true));
    keys = n => { const b = $(`[data-p="${n === 0 ? 2 : 0}"]`, foot); if (b && n < 2) b.click(); };
  };
  function resolve(pts, whyHtml, direct, label) {     // pts: 2 správně, 1 obstojí, 0 špatně
    stopT(); keys = null; cur.tries++;
    if (cur.tries === 1) {
      cur.pts = pts; if (pts !== 1) missMark(cur.key, pts === 2, ses);
      if (pts === 0) { cur.err = 1; queue.push(cur); }
    } else if (pts > 0) cur.pts = 1;                  // napodruhé správně = půl bodu
    save();
    buzz(pts === 2 ? 12 : [18, 40, 18]);
    if (direct) return next();
    setFoot(`<div class="fb2 v${pts}"><div class="vd"><span class="vi">${ic(pts ? 'check' : 'x')}</span><b>${label || ['Špatně', 'Obstojí, ale je lepší cesta', 'Správně'][pts]}</b></div>${whyHtml ? `<div class="vw">${whyHtml}</div>` : ''}</div>` + btns(`<button class="btn pri" id="nx">Dál</button>`));
    foot.classList.add('in'); $('#nx', foot).onclick = next;
    const g = $('.opt.good', body); if (g && g.scrollIntoView) g.scrollIntoView({block: 'nearest'});   // nejlepší odpověď zůstane vidět nad panelem
  }
  function next() { pos++; if (pos < queue.length) return show(); finish(); }
  function show() {
    stopT(); keys = null; cur = queue[pos]; const c = cur.c, again = cur.tries > 0; ov.dataset.card = cur.key || '';
    const res = first.filter(x => x.tries > 0 && !(x.err && x.tries < 2)).length;
    $('.o-prog i', ov).style.width = (first.length ? res / first.length * 100 : 0) + '%';
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    setFoot(''); let html = again ? cap('Ještě jednou') : '';
    const choice = c.t === 'quiz' || c.t === 'spot';
    if (c.t === 'info') { html += `${cap(esc(c.k || 'Princip'))}<h2>${fmt(c.h)}</h2>${(c.b || []).map(p => `<p>${fmt(p)}</p>`).join('')}${c.ex ? `<div class="ex">${fmt(c.ex)}</div>` : ''}${why('Zdroj', c.src ? `<p>${esc(c.src)}</p>` : '')}`; }
    if (choice) html += `${c.k ? cap(esc(c.k)) : ''}${c.ctx ? `<div class="ctx">${fmt(c.ctx)}</div>` : ''}<h2 class="s">${fmt(c.q)}</h2><div class="opts">${shuffle(c.o.map((_, j) => j)).map(j => `<button class="opt" data-j="${j}"><span>${fmt(c.o[j][0])}</span></button>`).join('')}</div>`;
    if (c.t === 'order') html += `<h2 class="s">${fmt(c.q)}</h2><div class="slot"></div><div class="ord">${shuffle(c.items.map((_, j) => j)).map(j => `<button class="opt" data-j="${j}"><span>${fmt(c.items[j])}</span></button>`).join('')}</div>`;
    if (c.t === 'pair') { const r = shuffle(c.pairs.map((_, j) => j)); html += `<h2 class="s">${fmt(c.q)}</h2><div class="pairs">${c.pairs.map((p, j) => `<button class="pr" data-l="${j}">${fmt(p[0])}</button><button class="pr" data-r="${r[j]}">${fmt(c.pairs[r[j]][1])}</button>`).join('')}</div>`; }
    if (c.t === 'fix') html += `${cap(esc(c.k || 'Řekni to líp'))}${c.ctx ? `<div class="ctx">${fmt(c.ctx)}</div>` : ''}<div class="badq">${fmt(c.bad)}</div><h2 class="s">Řekni to líp nahlas.</h2><div class="rvl" hidden><div class="ex">${fmt(c.good)}</div><p>${fmt(c.why)}</p></div>`;
    if (c.t === 'flash') html += `${c.k ? cap(esc(c.k)) : ''}<button class="flash" aria-label="Otočit kartu"><span class="in"><span class="f">${fmt(c.f)}</span><span class="fbk">${fmt(c.b)}</span></span></button>`;
    if (c.t === 'say') html += `${cap('Řekni nahlas')}<div class="ctx">${fmt(c.p)}</div><div class="timer"><svg viewBox="0 0 120 120"><circle class="t0" cx="60" cy="60" r="54"/><circle class="t1" cx="60" cy="60" r="54" stroke-dasharray="339" stroke-dashoffset="0"/></svg><span>${c.s || 10}</span></div><div class="rvl" hidden><div class="ex">${fmt(c.m)}</div>${c.tip ? `<p>${fmt(c.tip)}</p>` : ''}</div>`;
    body.innerHTML = `<div class="lc cin">${html}</div>`; body.scrollTop = 0;

    if (c.t === 'info') { setFoot(btns(`<button class="btn pri" id="nx">Dál</button>`)); $('#nx', foot).onclick = () => { cur.tries++; next(); }; }
    if (choice) {
      const opts = $$('.opt', body), best = c.o.findIndex(x => verdictOf(x[1]) === 2);
      const pick = (j, out) => {
        if (cur.lock) return; cur.lock = 1;
        const pts = out ? 0 : verdictOf(c.o[j][1]);
        opts.forEach(b => { const k = +b.dataset.j; b.disabled = true; b.classList.add(k === best ? 'good' : k === j && !out ? (pts === 1 ? 'mid' : 'bad') : 'x'); });
        const w = k => c.o[k] && c.o[k][2] ? fmt(c.o[k][2]) : '';
        resolve(pts, out ? `<p>${w(best)}</p>` : pts === 2 ? `<p>${w(j)}</p>` : `<p><b>Tvoje volba.</b> ${w(j)}</p><p><b>${pts ? 'Lepší' : 'Správně'}.</b> ${w(best)}</p>`, false, out ? 'Čas vypršel' : '');
        delete cur.lock;
      };
      opts.forEach(b => b.onclick = () => pick(+b.dataset.j));
      keys = n => { if (opts[n]) opts[n].click(); };
      if (hard) { const i = $('i', tbar); tbar.classList.add('on'); i.style.transition = 'none'; i.style.transform = 'scaleX(1)'; void i.offsetWidth; i.style.transition = `transform ${HARD_S}s linear`; i.style.transform = 'scaleX(0)'; tmo = setTimeout(() => pick(-1, true), HARD_S * 1000); }
    }
    if (c.t === 'order') {
      const slot = $('.slot', body), pool = $('.ord', body);
      setFoot(btns(`<button class="btn pri" id="nx" disabled>Zkontrolovat</button>`)); const nx = $('#nx', foot);
      const mvb = b => { (b.parentElement === pool ? slot : pool).append(b); nx.disabled = pool.children.length > 0; };
      body.onclick = e => { const b = e.target.closest('.opt'); if (b && !cur.lock) mvb(b); };
      keys = n => { if (!cur.lock && pool.children[n]) mvb(pool.children[n]); };
      nx.onclick = () => {
        const ok = [...slot.children].every((b, j) => +b.dataset.j === j); cur.lock = 1; body.onclick = null; pool.remove();
        slot.classList.add('res'); slot.innerHTML = c.items.map((t, j) => `<div class="opt${ok ? ' good' : ''}"><span class="k">${j + 1}</span><span>${fmt(t)}</span></div>`).join('');
        resolve(ok ? 2 : 0, (ok ? '' : '<p>Správné pořadí je nahoře.</p>') + (c.why ? `<p>${fmt(c.why)}</p>` : '')); delete cur.lock;
      };
    }
    if (c.t === 'pair') {
      let sel = null, err = 0, left = c.pairs.length; const all = $$('.pr', body);
      const tap = b => {
        if (b.classList.contains('dn')) return;
        if (!sel || (sel.dataset.l != null) === (b.dataset.l != null)) { if (sel) sel.classList.remove('sel'); sel = sel === b ? null : b; if (sel) sel.classList.add('sel'); return; }
        const l = sel.dataset.l != null ? sel : b, r = l === sel ? b : sel; sel.classList.remove('sel'); sel = null;
        if (l.dataset.l === r.dataset.r) { [l, r].forEach(x => { x.classList.add('dn'); x.disabled = true; }); if (--left === 0) resolve(err ? 0 : 2, (err ? '<p>První chybná dvojice se počítá.</p>' : '') + (c.why ? `<p>${fmt(c.why)}</p>` : '')); }
        else { err++; [l, r].forEach(x => { x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); }); buzz(30); }
      };
      all.forEach(b => b.onclick = () => tap(b));
      keys = n => { const side = sel && sel.dataset.l != null ? 'r' : 'l'; const col = all.filter(b => (side === 'l') === (b.dataset.l != null)); if (col[n]) tap(col[n]); };
    }
    if (c.t === 'fix') {
      setFoot(btns(`<button class="btn pri" id="nx">Ukázat vzor</button>`));
      $('#nx', foot).onclick = () => { $('.rvl', body).hidden = false; $('h2.s', body).hidden = true; rate('Trefil jsem', 'Vedle'); $('.rvl', body).scrollIntoView({block: 'nearest'}); };
    }
    if (c.t === 'flash') $('.flash', body).onclick = e => { const f = e.currentTarget; f.classList.toggle('fl'); if (foot.hidden) rate('Věděl jsem', 'Nevěděl'); };
    if (c.t === 'say') {
      let s = c.s || 10; const sp = $('.timer span', body), ci = $('.t1', body);
      if (c.tts !== 0) speak(plain(c.p));
      window.__tm = setInterval(() => { s--; sp.textContent = Math.max(s, 0); ci.style.strokeDashoffset = 339 * (1 - s / (c.s || 10)); if (s <= 0) clearInterval(window.__tm); }, 1000);
      setFoot(btns(`<button class="btn pri" id="nx">Ukázat vzor</button>`));
      $('#nx', foot).onclick = () => { clearInterval(window.__tm); if (window.speechSynthesis) speechSynthesis.cancel(); $('.timer', body).hidden = true; $('.rvl', body).hidden = false; rate('Trefil jsem', 'Vedle'); };
    }
  }
  function finish() {
    stopT(); keys = null; ended = true;
    const sc = first.filter(x => scored(x.c)), max = sc.length * 2, pts = sc.reduce((a, x) => a + (x.pts || 0), 0), acc = max ? pts / max : 1, pass = acc >= PASS;
    const sec = Math.round((Date.now() - t0) / 1000), time = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    const take = [...sc.filter(x => x.err), ...sc.filter(x => !x.err && x.pts === 1)].map(x => takeaway(x.c)).filter(x => x && x[1]).slice(0, 3);
    let head, line, xp = 0, nextB = '', again = '';
    if (o.mode === 'miss') {
      const n = sc.length, ok = sc.filter(x => x.pts === 2).length; practiced(n); xp = ok; addXp(xp); S.lc = 'm'; save();
      head = 'Procvičeno'; line = `${ok} z ${n} napoprvé · ${time}` + (missKeys().length ? ` · v paměti zbývá ${missKeys().length}` : ' · paměť chyb je prázdná');
    } else if (pass) {
      const store = hard ? S.hard : S.done, was = !!store[L.id]; xp = was ? 2 : hard ? Math.round((L.xp || 10) * 1.5) : (L.xp || 10);
      store[L.id] = 1; S.lc = 'l'; addXp(xp); bumpStreak(); save(); confetti();
      head = hard ? 'Těžké kolo splněno' : 'Lekce splněna'; line = `${time} · +${xp} bodů`;
    } else { head = 'Tentokrát to nestačilo'; line = `${time} · na splnění je potřeba ${Math.round(PASS * 100)} %`; }
    $('.o-prog i', ov).style.width = '100%';
    body.innerHTML = `<div class="lc fin cin">${cap(head)}<div class="big">${Math.round(acc * 100)} %</div><p class="t2">${line}</p>${take.length ? `<div class="take">${cap('Co si odnést')}${take.map(t => `<div class="tk"><b>${fmt(t[0])}</b><span>${fmt(t[1])}</span></div>`).join('')}</div>` : ''}</div>`; body.scrollTop = 0;
    const close = () => { document.removeEventListener('keydown', onKey, true); ov.remove(); rerender(); };
    if (o.mode !== 'miss' && !pass) {
      setFoot(btns(`<button class="btn pri" id="nx">${ic('redo')}Zopakovat</button>`)); $('#nx', foot).onclick = () => { close(); playLesson(L, o.onEnd, o.mode); };
    } else {
      const n = o.onEnd ? null : contTarget(), lab = n && {l: 'Další lekce', hard: 'Těžké kolo', miss: 'Projít chyby', sim: 'Spustit simulaci'}[n.k];
      const offerHard = o.mode === 'base' && hasHard(L) && !S.hard[L.id] && !(n && n.k === 'hard' && n.id === L.id);
      setFoot(btns(offerHard ? `<button class="btn" id="hd">Těžké kolo</button>` : '', `<button class="btn pri" id="nx">${lab || 'Zavřít lekci'}</button>`));
      $('#nx', foot).onclick = () => { close(); if (o.onEnd) return o.onEnd(); if (lab) runStep(n); };
      if (offerHard) $('#hd', foot).onclick = () => { close(); playLesson(L, null, 'hard'); };
    }
  }
  show();
}

/* ===== námitky naostro: náhodná námitka → odpověz nahlas → vzor → sebehodnocení (slabé se vrací) ===== */
const AO = {st: ''};
const weakObj = () => D.objections.filter(o => S.obj[o.id] && S.obj[o.id].r < 2).slice(0, 8);
function drilPage() {
  const w = weakObj(), um = Object.values(S.obj).filter(x => x.r === 2).length;
  return {t: 'Námitky naostro', up: UP_T, html:
    chipBar([chip('Vše', !AO.st, 'data-act="aost" data-s=""'), ...Object.entries(STG).map(([k, v]) => chip(v, AO.st === k, `data-act="aost" data-s="${k}"`))]) +
    `<button class="btn pri big" data-act="aonext">${ic('play')}Spustit dril</button><p class="foot top">Umíš ${um} z ${D.objections.length}</p>` +
    (w.length ? `<h2 class="sh">Slabá místa</h2><div class="list">${w.map(o => row({t: esc(o.q), attr: `data-act="drill" data-id="${o.id}"`})).join('')}</div>` : '')};
}
acts.aost = el => { AO.st = el.dataset.s; $$('.chip', el.parentElement).forEach(c => c.classList.toggle('on', c === el)); };
function pickObj() {
  const pool = D.objections.filter(o => !AO.st || (o.stage || []).includes(AO.st));
  const w = pool.map(o => { const r = S.obj[o.id]; return r ? (r.r === 2 ? 1 : r.r === 1 ? 4 : 7) : 5; });
  let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < pool.length; i++) { x -= w[i]; if (x <= 0) return pool[i]; } return pool[0];
}
acts.aonext = () => drill(pickObj(), true);
acts.drill = el => drill(obById(el.dataset.id), false);
function drill(o, loop) {
  if (!o) return; $$('.ov,.sheet,.sheet-bg').forEach(e => e.remove()); let s = 8;
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="o-top"><button class="ib" id="dx" aria-label="Zavřít dril">${ic('x')}</button><span class="o-t on">${(o.stage || []).map(x => STG[x]).join(' · ')}</span></div>
  <div class="o-body"><div class="lc ctr">${cap('Klient říká')}<div class="q big">${esc(o.q)}</div>
    <div class="timer"><svg viewBox="0 0 120 120"><circle class="t0" cx="60" cy="60" r="54"/><circle class="t1" cx="60" cy="60" r="54" stroke-dasharray="339" stroke-dashoffset="0"/></svg><span>${s}</span></div>
    <div class="rvl" hidden>${o.answers.map(a => `<div class="ans"><header><b>${esc(a.name)}</b>${a.src ? `<span>${esc(a.src)}</span>` : ''}</header><p class="pre">${fmt(a.t)}</p></div>`).join('')}${o.dont ? `<div class="dont">${cap(ic('x') + 'Neříkej')}<s>${fmt(o.dont)}</s></div>` : ''}</div></div></div>
  <div class="o-foot"><div class="fb">Odpověz nahlas, než doběhne čas.</div><button class="btn pri" id="rv">Ukázat odpovědi</button></div>
  <div class="o-foot rate" hidden><button class="btn" data-r="0">Nevěděl jsem</button><button class="btn" data-r="1">Napůl</button><button class="btn pri" data-r="2">Dal jsem to</button></div>`;
  document.body.append(ov); speak(o.q);
  const sp = $('.timer span', ov), ci = $('.t1', ov);
  clearInterval(window.__tm); window.__tm = setInterval(() => { s--; sp.textContent = Math.max(s, 0); ci.style.strokeDashoffset = 339 * (1 - s / 8); if (s <= 0) clearInterval(window.__tm); }, 1000);
  const end = () => { clearInterval(window.__tm); if (window.speechSynthesis) speechSynthesis.cancel(); ov.remove(); if (!window.CALL) rerender(); };
  $('#dx', ov).onclick = end;
  $('#rv', ov).onclick = () => { clearInterval(window.__tm); $('.timer', ov).hidden = true; $('.rvl', ov).hidden = false; $$('.o-foot', ov)[0].hidden = true; $('.rate', ov).hidden = false; $('.lc', ov).classList.remove('ctr'); };
  $$('[data-r]', ov).forEach(b => b.onclick = () => { const r = +b.dataset.r; S.obj[o.id] = {r, n: ((S.obj[o.id] || {}).n || 0) + 1}; addXp(r === 2 ? 3 : 1); practiced(1); if (loop) { ov.remove(); drill(pickObj(), true); } else end(); });
}

/* ===== simulace: větvený hovor přes celou obrazovku ===== */
function simPage(id) {
  const sims = D.training.sims;
  if (id && !sims.some(s => s.id === id)) return {to: '/trenink/simulace'};
  return {t: 'Simulace hovoru', up: UP_T, html: list(sims.map(s => row({t: esc(s.t), s: esc(s.tag || ''), v: S.sc['sim-' + s.id] != null ? S.sc['sim-' + s.id] + ' b.' : '', attr: `data-act="sim" data-id="${s.id}"`}))),
    after: o => { if (id && !o.re) playSim(id); }};
}
acts.sim = el => playSim(el.dataset.id);
function playSim(id) {
  const s = D.training.sims.find(x => x.id === id); if (!s) return; let score = 0, steps = 0;
  $$('.ov').forEach(e => e.remove());
  const ov = document.createElement('div'); ov.className = 'ov sim';
  ov.innerHTML = `<div class="o-top"><button class="ib" data-x aria-label="Zavřít simulaci">${ic('x')}</button><span class="o-t on">${esc(s.tag || 'Simulace')}</span></div><div class="o-body"><div class="lc"><div id="simlog"></div></div></div><div class="o-foot col"><div class="opts" id="simopts"></div></div>`;
  document.body.append(ov);
  const quit = () => { ov.remove(); if (location.hash.includes('/simulace/')) rep('/trenink/simulace'); else rerender(); };
  $('[data-x]', ov).onclick = quit;
  const log = $('#simlog', ov), opts = $('#simopts', ov), bodyEl = $('.o-body', ov);
  const add = (cls, t) => { log.insertAdjacentHTML('beforeend', `<div class="msg ${cls}">${t}</div>`); bodyEl.scrollTop = bodyEl.scrollHeight; };
  function node(k) {
    if (!ov.isConnected) return;
    const n = s.nodes[k]; if (n.sys) add('sys', fmt(n.sys)); if (n.p) add('p', fmt(n.p));
    if (n.end) {
      const max = s.max || steps * 2; S.sc['sim-' + s.id] = Math.max(S.sc['sim-' + s.id] || 0, score); addXp(Math.max(2, score)); if (score >= max * .7) confetti();
      opts.innerHTML = `<div class="simend">${cap(esc(n.end))}<div class="big">${score} / ${max} b.</div><div class="btns"><button class="btn pri" data-again>Zkusit znovu</button><button class="btn" data-other>Zavřít simulaci</button></div></div>`;
      $('[data-again]', opts).onclick = () => { ov.remove(); playSim(id); }; $('[data-other]', opts).onclick = quit; return;
    }
    opts.innerHTML = n.o.map((_, j) => j).sort(() => Math.random() - .5).map((j, pos) => `<button class="opt" data-j="${j}"><span class="k">${'ABCD'[pos]}</span><span>${fmt(n.o[j].t)}</span></button>`).join('');
    $$('.opt', opts).forEach(b => b.onclick = () => { const o = n.o[+b.dataset.j]; steps++; score += o.s || 0; add('me', fmt(o.t)); opts.innerHTML = ''; if (o.why) setTimeout(() => add('sys', (o.s >= 2 ? ic('check') : o.s === 1 ? '<i class="half">~</i>' : ic('x')) + '<span>' + fmt(o.why) + '</span>'), 250); setTimeout(() => node(o.go), 700); });
  }
  node('start');
}

/* ===== roleplay ve dvou ===== */
const RF = {p: ''};
function roleList() {
  const T = D.training, ph = [['', 'Vše'], ['cold', 'Cold call'], ['discovery', 'Discovery'], ['sales', 'Sales call']].filter(x => !x[0] || T.personas.some(p => phaseOf(p.tag) === x[0]));
  return {t: 'Roleplay ve dvou', up: UP_T, html: chipBar(ph.map(x => chip(x[1], RF.p === x[0], `data-act="rolef" data-p="${x[0]}"`))) +
    list(T.personas.filter(p => !RF.p || phaseOf(p.tag) === RF.p).map(p => row({cls: S.sc['rp-' + p.id] ? 'done' : '', t: esc(p.name), s: esc(p.tag), go: '/trenink/roleplay/' + p.id}))) + fold('Pravidla', ul(T.roleRules))};
}
acts.rolef = el => { RF.p = el.dataset.p; rerender(); };
function rolePage(id) {
  const p = D.training.personas.find(x => x.id === id); if (!p) return {to: '/trenink/roleplay'};
  return {t: p.name, up: ['/trenink/roleplay', 'Roleplay'], html: `<p class="tag">${esc(p.tag)}</p>
    <div class="stack"><section class="card"><h4 class="ch">Pro obchodníka</h4><p>${fmt(p.brief)}</p>${p.task ? `<p class="t2">${fmt(p.task)}</p>` : ''}</section>
    ${fold('Karta klienta (obchodník nečte)', `${ul(p.hidden)}<p><b>Koupí, když:</b> ${fmt(p.win)}</p>`)}</div>
    <h2 class="sh">Pozorovatel hodnotí</h2>${scoreForm('rp-' + p.id)}`};
}

/* ===== trénink s AI ===== */
function aiPage(x) {
  const A = D.training.ai;
  return {t: 'Trénink s AI', up: UP_T, html: list([indRow()]) +
    `<div class="stack">${A.prompts.map((p, i) => `<section class="card" id="ai-${i}">${cap(esc(p.tag))}<h3>${esc(p.t)}</h3><p class="t2">${fmt(p.d)}</p><button class="btn" data-act="aicopy" data-i="${i}">${ic('copy')}Zkopírovat zadání</button></section>`).join('')}</div>` + (A.d ? fold('Jak to použít', `<p>${fmt(A.d)}</p>`) : ''),
    after: o => { if (x != null && !o.re) focusEl('#ai-' + x); }};
}
acts.aicopy = el => { const p = D.training.ai.prompts[+el.dataset.i]; copy(plain(p.p).replace(/\{OBOR\}/g, ind().name)); };

/* ===== skóre hovoru (bodovací arch) ===== */
function scoreSum(key) {
  const C = D.training.scorecard, v = S.sc[key] || {};
  const tot = C.reduce((a, c) => a + (v[c.id] || 0) * c.w, 0), max = C.reduce((a, c) => a + 2 * c.w, 0), r = tot / max;
  return `<div class="big">${Math.round(r * 100)} %</div><p class="t2">${r >= .8 ? 'Špičkový hovor.' : r >= .6 ? 'Dobrý základ, dotáhni slabé řádky.' : 'Vrať se ke skriptu a natrénuj slabé řádky.'}</p>`;
}
function scoreForm(key) {
  const C = D.training.scorecard, v = S.sc[key] || {};
  return `<div data-sc="${key}"><div class="list">${C.map(c => `<div class="row sc"><span class="rt">${esc(c.t)}<small>${fmt(c.d)}</small></span><span class="seg mini">${[0, 1, 2].map(n => `<button class="${v[c.id] === n ? 'on' : ''}" data-act="scset" data-k="${key}" data-c="${c.id}" data-n="${n}">${['ne', 'napůl', 'ano'][n]}</button>`).join('')}</span></div>`).join('')}</div>
    <section class="card scsum"><div class="scout">${scoreSum(key)}</div><button class="btn txt" data-act="screset" data-k="${key}">Vynulovat</button></section></div>`;
}
acts.scset = el => { const k = el.dataset.k; S.sc[k] = S.sc[k] || {}; S.sc[k][el.dataset.c] = +el.dataset.n; save(); $$('button', el.parentElement).forEach(b => b.classList.toggle('on', b === el)); $('.scout', el.closest('[data-sc]')).innerHTML = scoreSum(k); };
acts.screset = el => { delete S.sc[el.dataset.k]; save(); rerender(); };

/* ===== rozbor našich hovorů: chyby, co funguje, jak voláme ===== */
function rozborPage(tab, x) {
  const A = D.analysis; let b = '', after;
  if (tab === 'chyby') tab = '';
  if (tab && tab !== 'funguje' && tab !== 'jak') return {to: '/trenink/rozbor'};
  if (!tab) {
    b = `<div class="kpis scroll">${A.kpis.map(k => `<div class="kpi"><b>${esc(k[0])}</b><span>${fmt(k[1])}</span></div>`).join('')}</div>
    <div class="stack">${A.mistakes.map((m, i) => `<details class="fold mis" id="mis-${i}"><summary><span class="num">${i + 1}</span><span class="ft">${esc(m.t)}<small>${esc(m.n || '')}</small><span class="bar"><i style="width:${m.w || 50}%"></i></span></span>${ic('chev', 'chev')}</summary><div class="fb"><p>${fmt(m.why)}</p>${(m.ex || []).map(e => `<div class="quote">${fmt(e.q)}<small>${fmt(e.c || '')}</small></div>`).join('')}<div class="fix">${cap('Místo toho')}<p>${fmt(m.fix)}</p></div>${m.les ? `<button class="btn" data-act="lesson" data-id="${m.les}">${ic('play')}Spustit lekci</button>` : ''}</div></details>`).join('')}</div>`;
    after = o => { if (x != null && !o.re) focusEl('#mis-' + x); };
  }
  if (tab === 'funguje') {
    b = `<div class="stack">${A.good.map((g, i) => `<section class="card" id="good-${i}"><h3>${esc(g.t)}</h3><p>${fmt(g.d)}</p>${g.q ? `<div class="quote">${fmt(g.q)}<small>${fmt(g.c || '')}</small></div>` : ''}</section>`).join('')}</div>`;
    after = o => { if (x != null && !o.re) focusEl('#good-' + x); };
  }
  if (tab === 'jak') {
    const fl = a => `<div class="flow">${a.map(f => `<div><i>${esc(f[0])}</i><span>${fmt(f[1])}<em style="width:${f[2]}%"></em></span></div>`).join('')}</div>`;
    b = `<div class="stack"><section class="card"><h4 class="ch">Jak hovor vedeme dnes</h4>${fl(A.flow.real)}</section><section class="card"><h4 class="ch">Jak má vypadat</h4>${fl(A.flow.ideal)}</section>${A.flow.notes ? `<section class="card">${ul(A.flow.notes)}</section>` : ''}</div>`;
  }
  return {t: 'Rozbor hovorů', up: UP_T, html: seg('/trenink/rozbor', [['', 'Chyby'], ['funguje', 'Co funguje'], ['jak', 'Jak voláme']], tab || '') + b + (A.sub ? `<p class="foot">${fmt(A.sub)}</p>` : ''), after};
}

/* ===== bootcamp 14 dní ===== */
function bootPage() {
  return {t: 'Bootcamp 14 dní', up: UP_T, html: `<div class="stack">${D.team.bootcamp.map(d => checkFold(d.t, `b-${d.d}-`, d.items, '', 'Den ' + esc(d.d))).join('')}</div>`};
}

/* ===== ČÍSLA: statistiky týmu (45-stats.js, počítají se samy z CRM), normy, rytmus, testy a změny ===== */
const UP_C = ['/cisla', 'Čísla'];
routes.cisla = (a) => {
  if (!a) return {t: 'Čísla', html: statsView() + list([
      row({i: 'target', t: 'Normy', go: '/cisla/normy'}),
      row({i: 'clock', t: 'Denní a týdenní rytmus', go: '/cisla/rytmus'}),
      row({i: 'flask', t: 'Testy a změny', v: D.lab.tests.filter(t => t.st === 'běží').length + ' běží', go: '/cisla/testy'})
    ], 'Další'), after: () => { statsLoad(); clearInterval(window.__st); window.__st = setInterval(statsLoad, 60000); }};
  const T = D.team;
  if (a === 'normy') return {t: 'Normy', up: UP_C, html: `<div class="list">${T.norms.map(n => `<div class="row norm"><span class="rt">${esc(n[0])}<small>${fmt(n[2])}</small></span><span class="rv">${fmt(n[1])}</span></div>`).join('')}</div>${T.normNote ? `<p class="foot">${fmt(T.normNote)}</p>` : ''}`};
  if (a === 'rytmus') return {t: 'Rytmus', up: UP_C, html: `<div class="steps">${T.rhythm.map((p, i) => `<section class="card step"><header><span class="num">${i + 1}</span><h3>${esc(p.t)}</h3>${p.m ? cap(esc(p.m)) : ''}</header><p>${fmt(p.d)}</p></section>`).join('')}</div>`};
  if (a === 'testy') {
    const L = D.lab;
    return {t: 'Testy a změny', up: UP_C, html:
      `<h2 class="sh"><span>Testy</span><span>${L.tests.filter(t => t.st === 'běží').length} běží</span></h2><div class="stack">${L.tests.map((t, i) => `<section class="card test" id="lab-${i}"><header>${cap(esc(t.step))}<span class="state${t.st === 'běží' ? ' on' : ''}">${esc(t.st)}</span></header><h3>${esc(t.t)}</h3><p>${fmt(t.h)}</p><dl><dt>Měříme</dt><dd>${esc(t.m)}</dd><dt>Potřeba</dt><dd>${esc(t.need)}</dd></dl></section>`).join('')}</div>
      <h2 class="sh">Změny</h2><div class="list">${L.log.map(l => `<div class="row"><span class="rt">${fmt(l.t)}<small>${esc(l.d)} · ${fmt(l.why)}</small></span></div>`).join('')}</div>
      ${fold('Pravidla testování', `<ol class="ol">${L.rule.map(r => `<li><b>${esc(r[0])}</b><span>${fmt(r[1])}</span></li>`).join('')}</ol>`)}`};
  }
  return {to: '/cisla'};
};

/* ===== PODKLADY: nabídka, kalkulačka návratnosti, soubory ke stažení, appka, vzhled ===== */
const UP_P = ['/podklady', 'Podklady'];
const kc = n => Math.round(n).toLocaleString('cs-CZ');
routes.podklady = (a, b) => {
  if (!a) return {t: 'Podklady', html: list([
      row({i: 'box', t: 'Nabídka', go: '/podklady/nabidka'}),
      row({i: 'calc', t: 'Kalkulačka návratnosti', go: '/podklady/kalkulacka'}),
      row({i: 'down', t: 'Ke stažení', v: D.downloads.length, go: '/podklady/stahnout'}),
      row({i: 'mobile', t: 'Appka do telefonu', go: '/podklady/appka'})
    ]) + (((D.workflow || {}).drive || []).length ? list(D.workflow.drive.map(d => `<a class="row" href="${esc(d.url)}" target="_blank" rel="noopener"><span class="ri">${ic('folder')}</span><span class="rt">${esc(d.t)}${d.d ? `<small>${esc(d.d)}</small>` : ''}</span>${ic('ext', 'chev')}</a>`), 'Disk') : '') + list([`<div class="row"><span class="ri">${ic('moon')}</span><span class="rt">Vzhled</span><span class="seg mini">${[['dark', 'Tmavý'], ['light', 'Světlý']].map(x => `<button class="${S.theme === x[0] ? 'on' : ''}" data-act="theme" data-v="${x[0]}">${x[1]}</button>`).join('')}</span></div>`])};
  if (a === 'nabidka') return nabidkaPage(b);
  if (a === 'kalkulacka') return {t: 'Kalkulačka', up: UP_P, html: roiCalc()};
  if (a === 'stahnout') return {t: 'Ke stažení', up: UP_P, html: list(D.downloads.map(f => row({t: esc(f.t), s: esc(f.k) + ' · ' + fmt(f.d), attr: `data-act="dl" data-f="${esc(f.f)}"`, end: ic('down', 'chev')})))};
  if (a === 'appka') return appkaPage();
  return {to: '/podklady'};
};

/* ===== nabídka: komu / co / jak / čísla ===== */
function verdikt() {
  const O = D.offer, n = O.qual.filter(q => S.chk['q-' + q.id]).length, kill = O.kill.some(q => S.chk['k-' + q.id]);
  return `${cap('Verdikt')}<div class="big">${kill ? 'Nebrat' : n >= O.qual.length - 1 ? 'Brát hned' : n >= Math.ceil(O.qual.length * .6) ? 'Brát s podmínkou' : n ? 'Zatím ne' : 'Zaškrtni, co platí'}</div><div class="bar"><i style="width:${kill ? 0 : n / O.qual.length * 100}%"></i></div><p class="t2">${kill ? fmt(O.killNote) : fmt(O.qualNote)}</p>`;
}
function nabidkaPage(tab) {
  const O = D.offer, A = D.analysis; let b = '';
  if (tab === 'komu') tab = '';
  if (tab && !['co', 'jak', 'cisla'].includes(tab)) return {to: '/podklady/nabidka'};
  if (!tab) b = `<section class="card verd"><div id="verdikt">${verdikt()}</div><button class="btn txt" data-act="chkreset" data-p="q-,k-">Vynulovat</button></section>
    <h2 class="sh">Ideální klient</h2><div class="checks">${O.qual.map(q => checkBtn('q-' + q.id, `<b>${esc(q.t)}</b><small>${fmt(q.d)}</small>`)).join('')}</div>
    <h2 class="sh">Stopky, stačí jedna</h2><div class="checks">${O.kill.map(q => checkBtn('k-' + q.id, fmt(q.t))).join('')}</div>
    <h2 class="sh">Segmenty</h2><div class="stack">${O.segs.map(s => `<section class="card">${cap(esc(s.tag))}<h3>${esc(s.t)}</h3><p>${fmt(s.d)}</p></section>`).join('')}</div>
    <h2 class="sh">Komu prodáváme (z hovorů)</h2><div class="stack">${A.who.map(w => `<section class="card">${cap(esc(w.tag || ''))}<h3>${esc(w.t)}</h3><p>${fmt(w.d)}</p>${w.q ? `<div class="quote">${fmt(w.q)}</div>` : ''}</section>`).join('')}</div>`;
  if (tab === 'co') b = `<div class="stack">${O.offers.map((o, i) => `<section class="card" id="of-${i}">${cap(esc(o.tag))}<h3>${esc(o.t)}</h3><p class="t2">${fmt(o.for)}</p>${ul(o.what)}<div class="fix">${cap('Slib')}<p>${fmt(o.promise)}</p></div><p><b>${fmt(o.price)}</b></p><p class="t2">${fmt(o.why)}</p></section>`).join('')}
    <section class="card"><h4 class="ch">Proč zrovna tohle (z výsledků)</h4>${ul(O.evidence)}</section><section class="card"><h4 class="ch">Přestat nabízet</h4>${ul(O.stop, null, 'no')}</section></div>`;
  if (tab === 'jak') b = `<div class="steps">${O.process.map((p, i) => `<section class="card step"><header><span class="num">${i + 1}</span><h3>${esc(p.t)}</h3>${p.m ? cap(esc(p.m)) : ''}</header><p>${fmt(p.d)}</p></section>`).join('')}</div>
    <div class="stack"><section class="card"><h4 class="ch">Cena</h4>${ul(O.pricing)}</section><section class="card"><h4 class="ch">Záruka a důkazy</h4>${ul(O.proof)}</section></div>`;
  if (tab === 'cisla') b = planCalc();
  return {t: 'Nabídka', up: UP_P, html: seg('/podklady/nabidka', [['', 'Komu'], ['co', 'Co'], ['jak', 'Jak'], ['cisla', 'Čísla']], tab || '') + b + (O.sub ? `<p class="foot">${fmt(O.sub)}</p>` : '')};
}

/* posuvník: popisek, hodnota, táhlo. Při tažení se mění jen hodnota a výsledek, stránka se nepřekresluje. */
const rangeField = (act, k, l, v, min, max, step, suf) => `<label class="field"><span class="fl">${l}</span><b class="fv" data-fv="${k}">${kc(v)}${suf ? ' ' + suf : ''}</b><input type="range" class="range" min="${min}" max="${max}" step="${step}" value="${v}" data-inp="${act}" data-k="${k}" data-suf="${suf}"></label>`;
const rangeUpd = el => { $(`[data-fv="${el.dataset.k}"]`).textContent = kc(+el.value) + (el.dataset.suf ? ' ' + el.dataset.suf : ''); };

const P = Object.assign({}, S.plan);
function planOut() {
  const d = D.offer.plan, v = k => +(P[k] ?? d[k]);
  const klientu = Math.ceil(v('cil') / v('hodnota')), nab = Math.ceil(klientu / (v('close') / 100)), disc = Math.ceil(nab / (v('show') / 100)), dov = Math.ceil(disc / (v('book') / 100)), vyt = Math.ceil(dov / (v('connect') / 100));
  return [[klientu, 'nových klientů měsíčně'], [nab, 'sales callů s nabídkou'], [disc, 'discovery callů'], [dov, 'dovolaných rozhovorů'], [kc(vyt), 'vytočených čísel měsíčně'], [Math.ceil(vyt / 20), 'vytočených denně (20 dní)']].map(x => `<div class="kpi"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
}
function planCalc() {
  const d = D.offer.plan, v = k => +(P[k] ?? d[k]), f = (k, l, min, max, step, suf) => rangeField('plan', k, l, v(k), min, max, step, suf);
  return `<section class="card fields">${f('cil', 'Nové obchody za měsíc', 100000, 2000000, 50000, 'Kč')}${f('hodnota', 'Průměrná hodnota jedné spolupráce', 30000, 400000, 10000, 'Kč')}${f('close', 'Z nabídek uzavřeme', 10, 60, 5, '%')}${f('show', 'Z discovery dojde na nabídku', 30, 90, 5, '%')}${f('book', 'Z dovolaných si domluví discovery', 3, 30, 1, '%')}${f('connect', 'Z vytočených se dovoláme', 10, 60, 5, '%')}</section>
    <h2 class="sh">Co to znamená</h2><div class="kpis" id="planout">${planOut()}</div>${D.offer.planNote ? `<p class="foot">${fmt(D.offer.planNote)}</p>` : ''}`;
}
acts.plan = el => { P[el.dataset.k] = +el.value; S.plan = P; save(); rangeUpd(el); $('#planout').innerHTML = planOut(); };

/* ===== kalkulačka návratnosti (čísla klienta) ===== */
const R = Object.assign({hod: 60000, pop: 20, uz: 20, cena: 45000, rekl: 25000}, S.roi);
function roiOut() {
  const zak = R.pop * R.uz / 100, trz = zak * R.hod, nakl = R.cena + R.rekl, nas = trz / nakl, be = Math.ceil(nakl / R.hod);
  return `<div class="kpis">${[[zak.toFixed(1).replace('.0', '').replace('.', ','), 'nových zákazníků měsíčně'], [kc(trz), 'Kč navíc měsíčně'], [nas.toFixed(1).replace('.', ',') + '×', 'vrátí se každá koruna'], [be, 'zákazníků a je to zaplacené']].map(x => `<div class="kpi"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
  <div class="ans" data-cpbox><header><b>Řekni to jeho čísly</b><button class="ib" data-act="copyel" aria-label="Kopírovat">${ic('copy')}</button></header><p data-cp>„Když to vezmu vašimi čísly: jeden zákazník je pro vás ${kc(R.hod)} Kč. Aby se vám celá spolupráce včetně reklamy zaplatila, stačí ${be === 1 ? 'jeden' : be} ${be === 1 ? 'takový zákazník' : be < 5 ? 'takoví zákazníci' : 'takových zákazníků'} měsíčně. Všechno nad to je váš zisk. Dává vám to takhle smysl?“</p></div>`;
}
function roiCalc() {
  const f = (k, l, min, max, step, suf) => rangeField('roi', k, l, R[k], min, max, step, suf);
  return `<h2 class="sh">Čísla klienta. Ptej se, nehádej.</h2><section class="card fields">${f('hod', 'Kolik mu vydělá jeden zákazník nebo nabraný člověk', 5000, 1000000, 5000, 'Kč')}${f('pop', 'Poptávek nebo uchazečů měsíčně navíc', 1, 150, 1, '')}${f('uz', 'Kolik z nich uzavře', 1, 60, 1, '%')}${f('cena', 'Naše práce měsíčně', 10000, 200000, 5000, 'Kč')}${f('rekl', 'Rozpočet na reklamu', 0, 200000, 5000, 'Kč')}</section>
    <h2 class="sh">Výsledek</h2><div id="roiout">${roiOut()}</div>`;
}
acts.roi = el => { R[el.dataset.k] = +el.value; S.roi = R; save(); rangeUpd(el); $('#roiout').innerHTML = roiOut(); };

/* ===== appka do telefonu a počítače ===== */
function appkaPage() {
  const kroky = (t, k) => `<section class="card"><h3>${t}</h3><ol class="ol plain">${k.map(x => `<li><span>${x}</span></li>`).join('')}</ol></section>`;
  return {t: 'Appka', up: UP_P, html: `<section class="card cont"><h2>${jeAppka() ? 'Appka je nainstalovaná' : 'Sales OS jako appka'}</h2><p class="t2">${jeAppka() ? 'Běží i bez signálu, s poslední načtenou verzí.' : 'Ikona na ploše, celá obrazovka, funguje i bez signálu.'}</p>
      ${BIP ? `<button class="btn pri big" data-act="pwainst">${ic('down')}Nainstalovat</button>` : ''}<button class="btn big" data-act="pwakod">${ic('copy')}Zkopírovat přístupový kód</button>${ME ? `<p class="foot in">Kód je jen tvůj (${esc(ME)}). Neposílej ho dál.</p>` : ''}</section>
    <div class="stack">
    ${kroky('iPhone a iPad', ['Otevři Sales OS v <b>Safari</b>.', 'Tady nahoře klepni na <b>Zkopírovat přístupový kód</b>.', 'Klepni na <b>Sdílet</b> a vyber <b>Přidat na plochu</b>.', 'Otevři appku z plochy a klepni na <b>Vložit ze schránky</b>. Stačí jednou.'])}
    ${kroky('Android', ['Otevři Sales OS v <b>Chromu</b>.', 'Klepni na <b>Nainstalovat</b> tady nahoře, nebo v nabídce ⋮ na <b>Přidat na plochu</b>.', 'Kód se přenese sám.'])}
    ${kroky('Mac', ['<b>Chrome nebo Edge:</b> klikni na <b>Nainstalovat</b> tady nahoře, nebo na ikonu instalace v adresním řádku. Kód se přenese sám.', '<b>Safari:</b> zkopíruj kód, pak Soubor → <b>Přidat do Docku</b>. V appce kód jednou vlož.'])}
    ${kroky('Windows', ['Otevři Sales OS v <b>Chromu nebo Edge</b>.', 'Klikni na <b>Nainstalovat</b> tady nahoře, nebo na ikonu instalace v adresním řádku.', 'Kód se přenese sám.'])}
    </div><p class="foot">Kód nikomu neposílej. Kdo ho má, vidí celý Sales OS.</p>`};
}

/* ===== STATISTIKY TÝMU (záložka Čísla): s.bin (šifrovaný, obnovuje ho sběr dat), stránka si ho tahá každou minutu ===== */
let ST = null, stErr = '', stP = 30, stU = '', stV = 'prehled';
const SM = [['vyt', 'Vytočeno'], ['dov', 'Dovoláno'], ['dd', 'Discovery domluveno'], ['dp', 'Discovery proběhlo'], ['nab', 'Sales cally'], ['uz', 'Uzavřeno']];
const stCfg = () => (D.team.stats || {});
const stDay = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv'); };
const stSum = (from, to, u) => { const o = {vyt: 0, dov: 0, dd: 0, dp: 0, nab: 0, uz: 0, zt: 0}; ST.rows.forEach(r => { if (r.d > from && r.d <= to && (!u || r.u === u)) for (const k in o) o[k] += r[k] || 0; }); return o; };
const stPct = (a, b) => b ? Math.round(a / b * 100) : null;
const stDelta = (c, p) => c === p ? '<em class="dl">=</em>' : `<em class="dl ${c > p ? 'up' : 'dn'}">${c > p ? '▲' : '▼'} ${Math.abs(c - p)}</em>`;
function stSpark(k, u) {
  const n = stP <= 7 ? 7 : stP <= 30 ? 10 : 13, step = stP <= 7 ? 1 : stP <= 30 ? 3 : 7, v = [];
  for (let i = n - 1; i >= 0; i--) v.push(stSum(stDay((i + 1) * step), stDay(i * step), u)[k]);
  const mx = Math.max(1, ...v);
  return `<div class="spark">${v.map(x => `<i style="height:${Math.max(4, x / mx * 100)}%" title="${x}"></i>`).join('')}</div>`;
}
function stConv(u) {
  const c = stSum(stDay(stP), stDay(0), u), min = stCfg().min || 5;
  return (stCfg().steps || []).map(s => ({...s, a: c[s.a], b: c[s.b], v: stPct(c[s.a], c[s.b]), ok: c[s.b] >= min && c[s.a] <= c[s.b]}));
}
const stWeak = cv => cv.filter(s => s.ok && s.v !== null && s.v < s.norm).sort((x, y) => x.v / x.norm - y.v / y.norm)[0];
function stBest(sid) {
  let best = null;
  Object.keys(ST.users).forEach(u => { const s = stConv(u).find(x => x.id === sid); if (s && s.ok && s.v !== null && (best === null || s.v > best)) best = s.v; });
  return best;
}
function stRecord(u) {
  const w = {}; ST.rows.forEach(r => { if (r.u !== u) return; const d = new Date(r.d); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const k = d.toLocaleDateString('sv'); w[k] = (w[k] || 0) + (r.dov || 0); });
  const e = Object.entries(w).sort((a, b) => b[1] - a[1])[0];
  return e && e[1] ? `Nejvíc rozhovorů za týden: <b>${e[1]}</b> (od ${new Date(e[0]).toLocaleDateString('cs-CZ', {day: 'numeric', month: 'numeric'})})` : '';
}
function stCvRow(s, best) {
  return `<div class="cv ${s.weak ? 'weak' : ''}"><div class="cvh"><span>${esc(s.t)}</span><b>${s.ok && s.v !== null ? s.v + ' %' : '·'}</b><em>${s.a}/${s.b}</em></div>
    <div class="cvb"><i style="width:${Math.min(100, s.ok && s.v || 0)}%"></i><u style="left:${Math.min(100, s.norm)}%" title="norma ${s.norm} %"></u>${best !== undefined && best !== null ? `<u class="bst" style="left:${Math.min(100, best)}%" title="nejlepší v týmu ${best} %"></u>` : ''}</div></div>`;
}
// Otvíráky: každý obchodník jen proti sobě (jeho otvírák X proti jeho ostatním), pak vážený průměr rozdílů.
// Poctivé srovnání: každý obchodník jen proti sobě (jeho hovory s hodnotou X proti jeho ostatním), pak vážený průměr rozdílů.
// rs = [{u, k, den, cit}], den = jmenovatel (např. rozhovory), cit = čitatel (např. discovery)
function stLift(rs, min) {
  const tot = {}, by = {};
  rs.forEach(r => { const t = tot[r.u] = tot[r.u] || {den: 0, cit: 0}; t.den += r.den; t.cit += r.cit; });
  rs.forEach(r => { if (stU && r.u !== stU) return; (by[r.k] = by[r.k] || []).push(r); });
  return Object.entries(by).map(([k, xs]) => {
    const den = xs.reduce((a, r) => a + r.den, 0), cit = xs.reduce((a, r) => a + r.cit, 0);
    let w = 0, sum = 0, ppl = 0; const signs = new Set();
    xs.forEach(r => { const rest = {den: tot[r.u].den - r.den, cit: tot[r.u].cit - r.cit}; if (r.den < min || rest.den < min) return; const diff = r.cit / r.den - rest.cit / rest.den; sum += diff * r.den; w += r.den; ppl++; signs.add(Math.sign(diff)); });
    return {k, den, cit, x: xs.reduce((a, r) => a + (r.x || 0), 0), lift: w ? Math.round(sum / w * 100) : null, ev: !w ? 'málo dat' : ppl >= 2 && signs.size === 1 ? 'potvrzeno' : 'naznačuje'};
  });
}
const stLiftTd = r => `<td>${r.lift === null ? '·' : (r.lift > 0 ? '+' : '') + r.lift + ' b.'}</td><td>${r.ev}</td>`;
function stOpeners() {
  const O = ST.ops || []; if (!O.length) return '<p class="t2">Zatím žádný hovor s kódem otvíráku v poznámce. Stačí začít poznámku kódem, třeba „O7 dovoláno, nemá zájem“.</p>';
  const min = stCfg().opMin || 30;
  const rows = stLift(O.map(r => ({u: r.u, k: r.op, den: r.dov, cit: r.dd, x: r.uz})), min).sort((a, b) => (b.lift ?? -99) - (a.lift ?? -99) || b.den - a.den);
  return `<div class="tw"><table class="t"><tr><th>Otvírák</th><th>Rozhovorů</th><th>Discovery</th><th>Platby</th><th>Proti vlastnímu průměru</th><th>Důkaz</th></tr>${rows.map(r => { const o = D.cold.openers.find(x => x.code === r.k); return `<tr><td>${o ? esc(o.name) + cd(r.k) : esc(r.k) + (r.k === 'ON' ? ' · nové, zatím bez kódu' : '')}</td><td>${r.den}</td><td>${r.cit} (${stPct(r.cit, r.den) ?? 0} %)</td><td>${r.x}</td>${stLiftTd(r)}</tr>`; }).join('')}</table></div>
  <p class="foot in">Rozdíl se počítá u každého obchodníka zvlášť: jeho hovory s tímhle otvírákem proti jeho ostatním. Do výpočtu jde jen ten, kdo má aspoň ${min} rozhovorů na obou stranách. „Potvrzeno“ = stejný směr u dvou a více lidí.</p>`;
}
// Rozpad: kdy, komu a jak. U času a dne se měří dovolání z vytočených, u oboru a typu člověka discovery z rozhovorů.
const CUTS = [['hod', 'Denní doba', 'dov'], ['den', 'Den v týdnu', 'dov'], ['obor', 'Obor', 'dd'], ['typ', 'Typ člověka', 'dd'], ['reak', 'Reakce', '']];
const REAK = {dd: ['Zájem, domluvený termín', ''], cb: ['„Zavolejte později“', 'pozdeji'], ml: ['„Pošlete to mailem“', 'mail'], pl: ['„Máme plno“', 'plno'], ag: ['„Už to řešíme“', 'mame-agenturu'], zk: ['Špatná zkušenost', 'spaleni'], nz: ['Nezájem bez důvodu', 'nezajem'], ji: ['Jiné']};
let stC = 'hod';
function stCuts() {
  const tabs = chipBar(CUTS.map(c => chip(c[1], stC === c[0], `data-act="statc" data-c="${c[0]}"`)), 'in');
  const min = stCfg().opMin || 30;
  if (stC === 'reak') {
    const by = {}; (ST.reak || []).forEach(([u, k, n]) => { if (!stU || u === stU) by[k] = (by[k] || 0) + n; });
    const all = Object.values(by).reduce((a, b) => a + b, 0); if (!all) return tabs + '<p class="t2">Zatím žádné rozhovory.</p>';
    return tabs + `<div class="cvs">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const [l, ob] = REAK[k] || [k]; return `<div class="cv"><div class="cvh"><span>${esc(l)}</span><b>${stPct(n, all)} %</b><em>${n}</em></div><div class="cvb"><i style="width:${stPct(n, all)}%"></i></div>${ob && D.objections.find(o => o.id === ob) ? `<button class="btn txt" data-act="obj" data-id="${ob}">Zobrazit odpověď</button>` : ''}</div>`; }).join('')}</div>
    <p class="foot in">Co lidé řekli v ${all} rozhovorech. Čte se z textu poznámky po hovoru.</p>`;
  }
  const c = CUTS.find(x => x[0] === stC), dd = c[2] === 'dd';
  const src = (ST.cuts || []).filter(r => r[1] === stC); if (!src.length) return tabs + `<p class="t2">${stC === 'typ' ? 'Zatím žádný hovor s typem člověka. Písmeno patří hned za kód otvíráku: „O7 R dovoláno…“ (R rázný, P povídavý, K klidný, V věcný).' : 'Zatím žádná data.'}</p>`;
  const rows = stLift(src.map(r => ({u: r[0], k: r[2], den: dd ? r[4] : r[3], cit: dd ? r[5] : r[4], x: dd ? r[3] : r[5]})), min);
  const ord = {hod: ['8–10', '10–12', '12–14', '14–16', '16–18', 'jindy'], den: ['Po', 'Út', 'St', 'Čt', 'Pá', 'víkend']}[stC];
  rows.sort((a, b) => ord ? ord.indexOf(a.k) - ord.indexOf(b.k) : b.den - a.den);
  const nm = k => stC === 'typ' ? (((D.people || {}).types || []).find(t => t.code === k) || {}).name || k : k;
  return tabs + `<div class="tw"><table class="t"><tr><th>${c[1]}</th>${dd ? '<th>Rozhovorů</th><th>Discovery</th>' : '<th>Vytočeno</th><th>Dovoláno</th><th>Discovery</th>'}<th>Proti vlastnímu průměru</th><th>Důkaz</th></tr>${rows.map(r => `<tr><td>${esc(nm(r.k))}</td><td>${r.den}</td><td>${r.cit} (${stPct(r.cit, r.den) ?? 0} %)</td>${dd ? '' : `<td>${r.x}</td>`}${stLiftTd(r)}</tr>`).join('')}</table></div>
  <p class="foot in">${dd ? 'Měří se, z kolika rozhovorů vznikla discovery.' : 'Měří se, kolik vytočených hovorů někdo vzal.'} Každý obchodník se porovnává jen sám se sebou, od ${min} hovorů na obou stranách.${stC === 'hod' ? ' Hodina se bere z času zápisu poznámky, je přibližná.' : ''}</p>`;
}
// Prodej pro klienty (ST.kl): zvlášť od našeho prodeje. Řádek = [den vzniku karty, člověk, pipeline, karet, dovoláno, zájem, prodáno, ztraceno].
const stKl = (k, from, u, pi) => { const o = {n: 0, dov: 0, zaj: 0, pro: 0, zt: 0}; k.rows.forEach(r => { if (r[0] > from && (!u || r[1] === u) && (pi === undefined || r[2] === pi)) { o.n += r[3]; o.dov += r[4]; o.zaj += r[5]; o.pro += r[6]; o.zt += r[7]; } }); return o; };
const stKlBar = (t, a, b) => { const v = stPct(a, b); return `<div class="cv"><div class="cvh"><span>${t}</span><b>${v === null ? '·' : v + ' %'}</b><em>${a}/${b}</em></div><div class="cvb"><i style="width:${Math.min(100, v || 0)}%"></i></div></div>`; };
function stClients(from) {
  return ST.kl.map(k => {
    const c = stKl(k, from, stU);
    const pipes = k.pipes.map((t, i) => [t, stKl(k, from, stU, i)]).filter(x => x[1].n);
    return `<h2 class="sh">${esc(k.t)} · poptávky za posledních ${stP} dní</h2>
      <div class="kpis k4">${[['n', 'Poptávek'], ['dov', 'Dovoláno'], ['zaj', 'Zájem'], ['pro', 'Prodáno']].map(([key, l]) => `<div class="kpi"><b>${c[key]}</b><span>${l}</span></div>`).join('')}</div>
      <section class="card"><div class="cvs">${stKlBar('Dovoláno z poptávek', c.dov, c.n)}${stKlBar('Zájem z dovolaných', c.zaj, c.dov)}${stKlBar('Prodáno z dovolaných', c.pro, c.dov)}</div>
      ${pipes.length > 1 ? `<div class="tw"><table class="t"><tr><th>Seznam</th><th>Poptávek</th><th>Dovoláno</th><th>Zájem</th><th>Prodáno</th><th>Ztraceno</th></tr>${pipes.map(([t, x]) => `<tr><td>${esc(t)}</td><td>${x.n}</td><td>${x.dov}</td><td>${x.zaj}</td><td>${x.pro}</td><td>${x.zt}</td></tr>`).join('')}</table></div>` : ''}</section>`;
  }).join('') + '<p class="foot">Prodej pro klienta, do čísel našeho prodeje se nepočítá. Poptávky jsou podle dne, kdy přišly. Kam došly, se čte z fáze karty v CRM klienta.</p>';
}
function statsBody() {
  if (stErr) return `<div class="card"><p class="t2">${esc(stErr)}</p></div>`;
  if (!ST) return '<div class="card"><p class="t2">Načítám čísla…</p></div>';
  const from = stDay(stP), prevFrom = stDay(stP * 2), now = stDay(0);
  const c = stSum(from, now, stU), p = stSum(prevFrom, from, stU);
  const cv = stConv(stU), weak = stWeak(cv); if (weak) cv.find(s => s.id === weak.id).weak = true;
  const age = Math.max(0, Math.round((Date.now() - new Date(ST.gen)) / 60000));
  const users = Object.entries(ST.users).sort((a, b) => a[1].localeCompare(b[1], 'cs'));
  const head = `<div class="seg" role="tablist">${[['prehled', 'Přehled'], ['lide', 'Lidé'], ['otv', 'Otvíráky'], ['rozpad', 'Kdy a komu'], ...((ST.kl || []).length ? [['kl', 'Klienti']] : [])].map(x => `<button class="${stV === x[0] ? 'on' : ''}" role="tab" data-act="statv" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
  const who = chipBar([chip('Celý tým', !stU, 'data-act="statu" data-u=""'), ...users.map(([u, name]) => chip(esc(name), stU === u, `data-act="statu" data-u="${u}"`))]);
  const foot = `<p class="foot">Aktualizováno ${age < 1 ? 'teď' : age < 90 ? 'před ' + age + ' min' : new Date(ST.gen).toLocaleString('cs-CZ')}. <button class="lnk" data-act="statcsv">Stáhnout data (CSV)</button></p>${ST.note ? `<p class="foot">${fmt(ST.note)}</p>` : ''}`;
  const per = chipBar([[7, '7 dní'], [30, '30 dní'], [90, '90 dní']].map(x => chip(x[1], stP === x[0], `data-act="statp" data-p="${x[0]}"`)));
  if (stV === 'kl' && (ST.kl || []).length) return head + per + who + stClients(from) + foot;
  if (stV === 'lide') {
    const ppl = users.map(([u, name]) => {
      const a = stSum(from, now, u), b = stSum(prevFrom, from, u), k = stConv(u), w = stWeak(k); if (w) k.find(s => s.id === w.id).weak = true;
      const rec = stRecord(u);
      const kl = (ST.kl || []).map(x => [x.t, stKl(x, from, u)]).filter(x => x[1].n).map(([t, x]) => `${esc(t)} ${x.n} poptávek, ${x.dov} dovoláno, ${x.pro} prodáno`).join(' · ');
      return `<section class="card pp"><h3>${esc(name)}</h3>
        <div class="ppn">${SM.map(([key, l]) => `<div><b>${a[key]}</b>${stDelta(a[key], b[key])}<span>${l}</span></div>`).join('')}</div>
        <div class="cvs">${k.map(s => stCvRow(s, stBest(s.id))).join('')}</div>
        ${w ? `<div class="nx"><span>Další krok: <b>${esc(w.t)}</b> (${w.v} %, norma ${w.norm} %)</span><button class="btn" data-act="lesson" data-id="${w.les}">${ic('play')}Spustit lekci</button></div>` : '<div class="nx"><span>Na doporučení je zatím málo dat.</span></div>'}
        ${rec ? `<p class="foot in">${rec}</p>` : ''}${kl ? `<p class="foot in">Mimo náš prodej, pro klienty: ${kl}. <button class="lnk" data-act="statv" data-v="kl">Zobrazit</button></p>` : ''}</section>`;
    }).join('');
    return head + chipBar([[7, '7 dní'], [30, '30 dní'], [90, '90 dní']].map(x => chip(x[1], stP === x[0], `data-act="statp" data-p="${x[0]}"`))) + `<div class="stack">${ppl}</div><p class="foot">Každý proti svému minulému období. Plná čárka je norma, tečkovaná nejlepší v týmu. Řazeno abecedně.</p>` + foot;
  }
  if (stV === 'otv') return head + who + `<section class="card">${stOpeners()}</section><p class="foot">Celé období dat.</p>` + foot;
  if (stV === 'rozpad') return head + who + `<section class="card">${stCuts()}</section><p class="foot">Celé období dat.</p>` + foot;
  return head + chipBar([[7, '7 dní'], [30, '30 dní'], [90, '90 dní']].map(x => chip(x[1], stP === x[0], `data-act="statp" data-p="${x[0]}"`))) + who +
    `<div class="kpis">${SM.map(([k, l]) => `<div class="kpi"><b>${c[k]}</b>${stDelta(c[k], p[k])}<span>${l}</span>${stSpark(k, stU)}</div>`).join('')}</div>
    <h2 class="sh">Kde se to láme · posledních ${stP} dní</h2><section class="card"><div class="cvs">${cv.map(s => stCvRow(s)).join('')}</div></section>
    <h2 class="sh">Kde teď ztrácíme nejvíc</h2><section class="card">${weak ? `<div class="big">${esc(weak.t)}</div><p class="t2">${weak.v} % proti normě ${weak.norm} %. ${fmt(weak.fix || '')}</p><button class="btn" data-act="lesson" data-id="${weak.les}">${ic('play')}Spustit lekci</button>` : '<p class="t2">Všechny kroky jsou na normě, nebo je na vyhodnocení málo dat.</p>'}
    ${(ST.health || []).length ? `<div class="hl">${ST.health.map(h => `<div><b>${h.n}</b><span>${esc(h.t)}</span></div>`).join('')}</div>` : ''}</section>` + foot;
}
async function statsLoad() {
  try {
    const r = await fetch((stCfg().url || 's.bin') + '?t=' + Date.now(), {cache: 'no-store'}); if (!r.ok) throw new Error('Čísla ještě nejsou připojená.');
    const j = JSON.parse(new TextDecoder().decode(await gunzip(await dec(await r.arrayBuffer(), CK))));
    j.rows = j.rows.map(a => Object.fromEntries(j.cols.map((k, i) => [k, a[i]]))); j.ops = (j.ops || []).map(a => ({u: a[0], op: a[1], dov: a[2], dd: a[3], uz: a[4] || 0})); ST = j; stErr = '';
  } catch (e) { if (!ST) stErr = e.message && e.message.startsWith('Čísla') ? e.message : 'Čísla se nenačetla. Zkus to za chvíli znovu.'; }
  statsRedraw();
}
const statsView = () => `<div id="stats">${statsBody()}</div>`;
const statsRedraw = () => { const el = $('#stats'); if (el) el.innerHTML = statsBody(); };
acts.statv = el => { stV = el.dataset.v; statsRedraw(); };
acts.statc = el => { stC = el.dataset.c; statsRedraw(); };
acts.statp = el => { stP = +el.dataset.p; statsRedraw(); };
acts.statu = el => { stU = el.dataset.u; statsRedraw(); };
acts.statcsv = () => {
  if (!ST) return; const cols = ST.cols;
  const csv = [['datum', 'obchodnik', ...cols.slice(2)].join(';'), ...ST.rows.map(r => [r.d, ST.users[r.u] || r.u, ...cols.slice(2).map(k => r[k] || 0)].join(';'))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], {type: 'text/csv;charset=utf-8'})); a.download = 'statistiky-obchod-' + stDay(0) + '.csv'; document.body.append(a); a.click(); a.remove();
};

/* ===== HLEDÁNÍ: jedno pole přes všechno (⌘K, klávesa /). Index se staví jednou, až když je potřeba. ===== */
const KIND = {o: ['Námitky', 'shield', 3], s: ['Skripty', 'script', 3], op: ['Otvíráky', 'bolt', 2.5], p: ['Stránky', 'folder', 2.5], i: ['Obory', 'grid', 2], sit: ['Situace', 'phone', 2], t: ['Typy lidí', 'users', 2], m: ['Zprávy', 'msg', 1.5], chk: ['Checklisty', 'list', 1.5], goal: ['Cíl cold callu', 'target', 1.5], of: ['Nabídka', 'box', 1.5], f: ['Ke stažení', 'down', 1.5], sim: ['Simulace', 'phone', 1], per: ['Roleplay', 'users', 1], ai: ['Trénink s AI', 'ai', 1], l: ['Lekce', 'path', 1], mis: ['Chyby z hovorů', 'x', 1], good: ['Co funguje', 'check', 1], lab: ['Testy', 'flask', 1]};
const SQK = 'sosq';
let IDX = null, VOC = null, VKEYS = null, CON = null, BYKEY = null;
const SQ = {q: '', res: null, open: {}, sel: -1, tm: 0, sent: {}};
const sqTok = s => norm(s).match(/[a-z0-9]+/g) || [];
const SUF = ['ovani', 'ovat', 'nych', 'nymi', 'ami', 'emi', 'ich', 'ych', 'ymi', 'imi', 'eho', 'emu', 'ove', 'ovi', 'ech', 'ach', 'ete', 'ou', 'um', 'om', 'em', 'es', 'ho', 'mu', 'ym', 'im', 'mi', 'te', 'a', 'e', 'i', 'o', 'u', 'y'];
function stem(w) { if (w.length < 5) return w; for (const s of SUF) if (w.endsWith(s) && w.length - s.length >= 4) return w.slice(0, -s.length); return w; }
function lev1(a, b) {               // liší se nejvýš jedním znakem (záměna, vynechání, přehození)
  const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (i === la && i === lb) return true;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
const STOP = new Set(['a', 'i', 'v', 'na', 'je', 'to', 'se', 'si', 'mi', 'ze', 'o', 'u', 's', 'z', 'k', 'do', 'ten', 'ta', 'pro', 'jak']);

function buildIdx() {
  const X = D.search || {}, CTX = X.ctx || {}, g = (D.industries[0] || {}).vars || {};
  const clean = s => String(s || '').replace(/\{\{(\w+)\}\}/g, (_, k) => g[k] ?? '').replace(/\*\*/g, '').replace(/\s+/g, ' ');
  const tx = (...a) => clean(a.flat(9).filter(x => typeof x === 'string' && x).join(' · '));
  const lines = ls => (ls || []).map(l => l[1]);
  IDX = [];
  const add = (key, title, sub, text, go, extra, w, alt) => IDX.push({alt: norm(alt || ''), key, kind: key.slice(0, key.indexOf(':')), title: clean(title), sub: clean(sub), text: text || '', ctx: clean((extra || '') + ' ' + (CTX[key] || '')), go, w: w || 0});
  D.objections.forEach(o => add('o:' + o.id, o.q, (o.stage || []).map(s => STG[s]).join(' · '), tx(o.means, o.answers.map(a => [a.name, a.t]), o.dont, o.then, o.prevent, o.ours && [o.ours.q, o.ours.ctx]), '/hovor/namitky/' + o.id, tx(o.short, o.alts), (o.freq || 0) * .2, o.short));
  D.cold.openers.forEach(o => add('op:' + o.code, o.name, 'Otvírák ' + o.code + (o.when ? ' · ' + o.when : ''), tx(lines(o.lines), o.why, o.src), '/hovor/otviraky/' + o.code, 'otvírák ' + o.code + ' ' + (OPK[o.kind] || '')));
  const SP = {cold: '/hovor/cold', lead: '/hovor/cold/lead', discovery: '/hovor/discovery', sales: '/hovor/sales', rozhodnuti: '/hovor/sales/rozhodnuti', telefon: '/hovor/sales/telefon'};
  D.scripts.forEach(s => SP[s.id] && add('s:' + s.id, s.title, s.sub, tx(s.goal, s.rules, s.steps.map(st => [st.t, lines(st.lines), st.tip])), SP[s.id], 'skript ' + (s.short || '') + ' režim hovoru spustit hovor'));
  D.cold.situations.forEach((o, i) => add('sit:' + i, o.name, 'Situace v cold callu', tx(lines(o.lines), o.tip), '/hovor/cold/situace/' + i));
  D.cold.goals.forEach(o => add('goal:' + o.id, o.name, 'Cíl cold callu', tx(lines(o.lines), o.tip), () => { S.cb.goal = o.id; save(); go('/hovor/cold'); }));
  D.industries.forEach(i => i.id !== 'obecne' && add('i:' + i.id, i.name, i.tag, tx(i.who, i.numbers, i.pains, i.offer, i.hook, i.questions, i.proof, i.watch).replace(/\{\{\w+\}\}/g, ''), '/hovor/obory/' + i.id, 'obor'));
  ((D.people || {}).types || []).forEach(t => add('t:' + t.code, t.name, 'Typ člověka · ' + t.code, tx(t.spot, t.do, t.dont, t.say), '/hovor/lide/' + t.code, 'typ člověka'));
  allLessons().forEach(l => add('l:' + l.id, l.t, 'Lekce · ' + l.unit.t, tx([...l.cards, ...(l.hard || [])].map(c => [c.h, c.b, c.ex, c.q, c.ctx, (c.o || []).map(o => [o[0], o[2]]), c.f, c.p, c.m, c.tip, c.items, c.pairs, c.bad, c.good, c.why])), () => playLesson(l), 'lekce'));
  D.training.sims.forEach(s => add('sim:' + s.id, s.t, 'Simulace · ' + (s.tag || ''), tx(s.d), '/trenink/simulace/' + s.id, 'simulace hovoru'));
  D.training.personas.forEach(p => add('per:' + p.id, p.name, 'Roleplay · ' + p.tag, tx(p.brief, p.task), '/trenink/roleplay/' + p.id, 'roleplay persona'));
  D.training.ai.prompts.forEach((p, i) => add('ai:' + i, p.t, 'Trénink s AI · ' + p.tag, tx(p.d), '/trenink/ai/' + i, 'zadání pro AI ChatGPT Claude'));
  D.analysis.mistakes.forEach((m, i) => add('mis:' + i, m.t, 'Chyba z hovorů', tx(m.n, m.why, (m.ex || []).map(e => [e.q, e.c]), m.fix), '/trenink/rozbor/chyby/' + i));
  D.analysis.good.forEach((m, i) => add('good:' + i, m.t, 'Co funguje', tx(m.d, m.q, m.c), '/trenink/rozbor/funguje/' + i));
  D.offer.offers.forEach((o, i) => add('of:' + i, o.t, 'Nabídka · ' + o.tag, tx(o.for, o.what, o.promise, o.price, o.why), '/podklady/nabidka/co'));
  D.tools.msgs.forEach((m, i) => add('m:' + i, m.t, m.cat + ' · ' + m.ch, tx(m.text), '/hovor/po/zpravy/' + i, 'zpráva šablona'));
  D.tools.checks.forEach(c => add('chk:' + c.id, c.t, 'Checklist', tx(c.items), '/hovor/po/checklisty/' + c.id, 'checklist'));
  D.downloads.forEach(f => add('f:' + f.f, f.t, 'Ke stažení · ' + f.k, tx(f.d, f.f), () => acts.dl({dataset: {f: f.f}}), 'soubor stáhnout dokument'));
  D.lab.tests.forEach((t, i) => add('lab:' + i, t.t, 'Test · ' + t.st, tx(t.step, t.h, t.m, t.need), '/cisla/testy'));
  const T = D.training, A = D.analysis, O = D.offer, M = D.team;
  [['/hovor', 'Hovor', '', '', 'volat'],
   ['/hovor/po', 'Po hovoru', 'Kroky, zprávy a checklisty', tx(['cold', 'discovery', 'sales'].map(k => { const w = (D.workflow || {})[k] || {}; return [w.pred && [w.pred.t, w.pred.d], w.rekni && [w.rekni.t, w.rekni.d], (w.po || []).map(x => [x.t, x.cmd, x.d])]; })), 'follow-up sms e-mail zprávy checklisty notetaker wispr nonverbia nahrávání zápis hovorů zapiš hovory highlevel crm po bloku'],
   ['/hovor/namitky', 'Námitky', 'Hovor', tx(D.objFlow), 'postup na námitku'],
   ['/hovor/otviraky', 'Otvíráky', 'Hovor', '', 'kód otvíráku ON jak zapisovat poznámka první věta'],
   ['/hovor/lide', 'Typy lidí', 'Hovor', tx((D.people || {}).d, (D.people || {}).rule, ((D.people || {}).times || []).map(x => [x.t, x.d]), (D.people || {}).note), 'kdy volat denní doba'],
   ['/hovor/obory', 'Obory', 'Hovor', tx(D.newIndustry), 'nový obor'],
   ['/trenink', 'Trénink', '', '', 'body série dny v řadě postup'],
   ['/trenink/lekce', 'Lekce', 'Trénink', '', 'cesta kurz učení pokračovat'],
   ['/trenink/namitky', 'Námitky naostro', 'Trénink', '', 'dril aréna trénovat námitky slabá místa'],
   ['/trenink/simulace', 'Simulace hovoru', 'Trénink', '', ''],
   ['/trenink/roleplay', 'Roleplay ve dvou', 'Trénink', tx(T.roleRules), 'hraní rolí'],
   ['/trenink/ai', 'Trénink s AI', 'Trénink', tx(T.ai.d), 'umělá inteligence ChatGPT Claude zadání'],
   ['/trenink/hodnoceni', 'Skóre hovoru', 'Trénink', tx(T.scorecard.map(c => [c.t, c.d])), 'hodnocení hovoru bodování arch scorecard ohodnotit nahrávku'],
   ['/trenink/rozbor', 'Rozbor našich hovorů', 'Trénink', tx(A.sub, A.kpis), 'analýza hovorů chyby'],
   ['/trenink/rozbor/jak', 'Jak voláme', 'Rozbor hovorů', tx(A.flow.real, A.flow.ideal, A.flow.notes), 'průběh hovoru'],
   ['/trenink/bootcamp', 'Bootcamp 14 dní', 'Trénink', tx(M.bootcamp.map(d => [d.t, d.items])), 'zaučení nováček onboarding'],
   ['/cisla', 'Statistiky', 'Čísla', '', 'čísla týmu výsledky konverze vytočeno dovoláno discovery uzavřeno'],
   ['/cisla/normy', 'Normy', 'Čísla', tx(M.norms, M.normNote), 'kolik je dobře'],
   ['/cisla/rytmus', 'Denní a týdenní rytmus', 'Čísla', tx(M.rhythm.map(r => [r.t, r.m, r.d])), 'režim dne porada'],
   ['/cisla/testy', 'Testy a změny', 'Čísla', tx(D.lab.rule, D.lab.log.map(l => [l.t, l.why])), 'laboratoř co se změnilo'],
   ['/podklady', 'Vzhled', 'Podklady', '', 'světlý tmavý režim barvy dark light'],
   ['/podklady/nabidka', 'Nabídka: komu prodáváme', 'Podklady', tx(O.qual.map(q => [q.t, q.d]), O.kill.map(q => q.t), O.segs.map(s => [s.t, s.d]), A.who.map(w => [w.t, w.d, w.q])), 'ideální klient kvalifikace stopky segmenty cílovka'],
   ['/podklady/nabidka/co', 'Nabídka: co prodáváme', 'Podklady', tx(O.evidence, O.stop), 'balíčky služby'],
   ['/podklady/nabidka/jak', 'Nabídka: jak prodáváme', 'Podklady', tx(O.process.map(p => [p.t, p.d]), O.pricing, O.proof), 'cena ceník záruka proces'],
   ['/podklady/nabidka/cisla', 'Nabídka: čísla', 'Podklady', tx(O.planNote), 'plán kolik volat měsíční cíl'],
   ['/podklady/kalkulacka', 'Kalkulačka návratnosti', 'Podklady', '', 'ROI návratnost spočítat kolik vydělá vyplatí se'],
   ['/podklady/stahnout', 'Ke stažení', 'Podklady', '', 'soubory dokumenty word skripty na jednu stránku tisk'],
   ['/podklady/appka', 'Appka do telefonu', 'Podklady', '', 'aplikace instalace nainstalovat iphone android mac windows plocha offline přístupový kód']
  ].forEach(p => add('p:' + p[0], p[1], p[2], p[3], p[0], p[4]));
  if (((D.workflow || {}).drive || []).length) add('p:disk', 'Disk', 'Podklady', tx(D.workflow.drive.map(d => [d.t, d.d])), '/podklady', 'sdílený disk drive google složka nahrávky zápisy prospekti navolávání');

  // slovník: slovo → [položka, váha, položka, váha…]; váhy: název > podtitul > kontext > text
  VOC = new Map(); BYKEY = new Map();
  IDX.forEach((it, n) => {
    BYKEY.set(it.key, n);
    it.nt = norm(it.title); it.nx = norm(it.text); it.code = it.kind === 'op' || it.kind === 't' ? norm(it.key.slice(it.key.indexOf(':') + 1)) : '';
    const m = new Map();
    for (const [s, w] of [[it.nx, 1.5], [norm(it.ctx), 4], [norm(it.sub), 5], [it.nt, 10]]) for (const t of s.match(/[a-z0-9]+/g) || []) if (!(m.get(t) >= w)) m.set(t, w);
    for (const [t, w] of m) { let p = VOC.get(t); if (!p) VOC.set(t, p = []); p.push(n, w); }
  });
  VKEYS = [...VOC.keys()];
  // koncepty: vlastní pojistka + D.search.concepts (když existují). Klíče v konceptu jsou seřazené od nejdůležitějšího.
  const ALIAS = {'p:/hovor/cold': 's:cold', 'p:/hovor/discovery': 's:discovery', 'p:/hovor/sales': 's:sales', 'p:/trenink/lekce': 'p:/trenink', 'p:/cisla/denni': 'p:/cisla'};
  const base = [
    {n: 'Appka', w: ['apka', 'appka', 'aplikace', 'instalace', 'nainstalovat'], k: ['p:/podklady/appka']},
    {n: 'Cena', w: ['drahe', 'cena', 'penize', 'rozpocet', 'sleva', 'levneji'], k: ['o:drahe', 'o:konkurence', 'o:rozpocet', 'o:sleva', 'p:/podklady/kalkulacka']},
    {n: 'Čas', w: ['cas', 'pozdeji', 'nestiham'], k: ['o:nemam-cas', 'o:pozdeji', 'o:neni-doba']},
    {n: 'E-mail', w: ['mail', 'email', 'mailem'], k: ['o:mail', 'o:nabidka']},
    {n: 'Zápis hovorů', w: ['zapis hovory', 'zapis hovoru', 'zapsat hovory', 'notetaker', 'wispr', 'nonverbia', 'po bloku', 'nahravani'], k: ['p:/hovor/po']},
    {n: 'Disk', w: ['disk', 'drive', 'prospekti', 'navolavani', 'nahravky'], k: ['p:disk']}
  ];
  CON = [...base, ...(X.concepts || [])].map(c => ({n: c.n, w: [...new Set((c.w || []).flatMap(x => sqTok(x)))].filter(x => x.length > 1 && !STOP.has(x)), ph: (c.w || []).map(norm).filter(x => x.includes(' ')), k: [...new Set((c.k || []).map(k => ALIAS[k] || k))].filter(k => BYKEY.has(k))})).filter(c => c.k.length);
}

function sqSearch(q) {
  if (!IDX) buildIdx();
  const t0 = performance.now(), nq = norm(q).replace(/\s+/g, ' ').trim();
  let toks = sqTok(nq); const strong = toks.filter(t => !STOP.has(t)); if (strong.length) toks = strong;
  const N = IDX.length, per = [], rel = new Set(), boost = new Float32Array(N), force = new Uint8Array(N);
  for (const t of toks) {
    const sc = new Float32Array(N); let found = false;
    const put = (w, f) => { const p = VOC.get(w); for (let k = 0; k < p.length; k += 2) { const v = p[k + 1] * f; if (v > sc[p[k]]) sc[p[k]] = v; } };
    const scan = (tt, f) => {
      const st = stem(tt), L = tt.length;
      for (let k = 0; k < VKEYS.length; k++) {
        const w = VKEYS[k];
        if (w === tt) { put(w, f); found = true; }
        else if (L >= 2 && w.startsWith(tt)) { put(w, (L >= 3 ? .85 : .5) * f); found = true; }
        else if (st.length >= 4 && st !== tt && w.startsWith(st)) { put(w, .7 * f); found = true; }
      }
    };
    scan(t, 1);
    if (!found && t.length >= 4) for (const w of VKEYS) if (w[0] === t[0] && (lev1(t, w) || (w.length > t.length + 1 && lev1(t, w.slice(0, t.length))))) put(w, .5);   // překlep
    const st = stem(t);
    for (const c of CON) {
      const m = c.w.includes(t) ? 1 : c.w.some(w => (st.length >= 4 && w.startsWith(st)) || (w.length >= 4 && t.startsWith(w))) ? .8 : t.length >= 4 && c.w.some(w => lev1(t, w)) ? .5 : 0;
      if (!m) continue;
      for (const w of c.w) if (w !== t) scan(w, .45);
      c.k.forEach((k, pos) => { rel.add(k); const n = BYKEY.get(k); if (sc[n] < 3.6) sc[n] = 3.6; const b = (24 - 4 * pos) * m / toks.length; if (b > boost[n]) boost[n] = b; });
    }
    per.push(sc);
  }
  for (const c of CON) if (c.ph.some(p => nq.includes(p))) c.k.forEach((k, pos) => { rel.add(k); const n = BYKEY.get(k), b = 36 - 4 * pos; if (b > boost[n]) boost[n] = b; if (pos < 6) force[n] = 1; });   // celé slovní spojení z konceptu
  const full = [], part = [];
  for (let n = 0; n < N; n++) {
    let sum = 0, hit = 0; for (const sc of per) if (sc[n] > 0) { sum += sc[n]; hit++; }
    if (force[n]) hit = per.length;
    if (!hit) continue;
    const it = IDX[n]; let s = sum + (KIND[it.kind] || [0, 0, 0])[2] + it.w + boost[n];
    if (nq.length >= 2) { let p = it.nt.indexOf(nq), L = it.nt.length; if (p < 0 && it.alt) { p = it.alt.indexOf(nq); L = it.alt.length; } if (p >= 0) s += 25 + (p === 0 ? 10 : 0) + (L === nq.length ? 15 : 0); }
    if (it.code && it.code === nq) s += 60;
    if (hit === per.length) full.push([s, n]); else part.push([s * hit / per.length, n]);
  }
  full.sort((a, b) => b[0] - a[0]); part.sort((a, b) => b[0] - a[0]);
  const near = !full.length, list = (near ? part.slice(0, 6) : full).map(x => IDX[x[1]]);
  const shown = new Set(list.slice(0, 12).map(i => i.key));
  return {q, toks, list, near, n: near ? 0 : list.length, rel: [...rel].filter(k => !shown.has(k)).slice(0, 8).map(k => IDX[BYKEY.get(k)]), ms: performance.now() - t0};
}

/* ===== stránka ===== */
routes.hledat = (q) => {
  if (q != null && q !== SQ.q) { SQ.q = q; SQ.open = {}; }
  if (q == null && NAV.cur && !NAV.cur.startsWith('/hledat')) { SQ.q = ''; SQ.open = {}; }
  return {t: 'Hledat', html: `<div class="search big">${ic('search')}<input class="inp" id="sq" type="search" placeholder="Co řekl klient? Co hledáš?" data-inp="sq" value="${esc(SQ.q)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div><div id="sres"></div>`,
    after: () => { sqDraw(); if (wide() || !SQ.q) { const i = $('#sq'); i.focus({preventScroll: true}); i.setSelectionRange(i.value.length, i.value.length); } }};
};
function sqSnip(it, toks) {
  for (const t of toks) { const st = stem(t), p = it.nx.indexOf(st.length >= 4 ? st : t); if (p >= 0) { const a = Math.max(0, p - 36); return (a ? '…' : '') + it.text.slice(a, p + 84).trim() + (p + 84 < it.text.length ? '…' : ''); } }
  return '';
}
const sqRow = (it, toks) => { const inTitle = toks.some(t => it.nt.includes(stem(t))); const sub = (!inTitle && sqSnip(it, toks)) || it.sub || (KIND[it.kind] || [''])[0]; return `<button class="row sr" data-act="sqgo" data-key="${esc(it.key)}"><span class="ri">${ic((KIND[it.kind] || [])[1] || 'right')}</span><span class="rt">${esc(it.title)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${ic('right', 'chev')}</button>`; };
function sqDraw() {
  const box = $('#sres'); if (!box) return;
  const q = SQ.q.trim(); SQ.sel = -1;
  if (q.length < 1) {
    SQ.res = null;
    const rec = sqRecent(), pop = ((D.search || {}).popular || D.objections.slice().sort((a, b) => (b.freq || 0) - (a.freq || 0)).slice(0, 8).map(o => o.short || o.q));
    box.innerHTML = (rec.length ? `<h2 class="sh"><span>Poslední hledání</span><button class="lnk" data-act="sqclear">Smazat</button></h2><div class="list">${rec.map(r => `<button class="row sr" data-act="sqset" data-q="${esc(r)}"><span class="ri">${ic('clock')}</span><span class="rt">${esc(r)}</span></button>`).join('')}</div>` : '') +
      `<h2 class="sh">Časté</h2><div class="chips wrap">${pop.map(p => chip(esc(p), false, `data-act="sqset" data-q="${esc(p)}"`)).join('')}</div>`;
    return;
  }
  const r = SQ.res = sqSearch(q); window.__sq = {q, ms: +r.ms.toFixed(2), n: r.n, top: r.list[0] ? r.list[0].key : null};
  let h = '';
  if (r.near) h += (r.list.length ? `<div class="empty"><p>Na „${esc(q)}“ jsem nic nenašel. Nejblíž je:</p></div>` : empty(`Na „${esc(q)}“ jsem nic nenašel. Zkus to říct jinak, třeba slovy klienta.`, 'Smazat hledání', 'data-act="sqset" data-q=""')) + (r.list.length ? `<div class="list">${r.list.map(it => sqRow(it, r.toks)).join('')}</div>` : '');
  else {
    h += `<h2 class="sh">Nejlepší shoda</h2><div class="list best">${sqRow(r.list[0], r.toks)}</div>`;
    const groups = new Map(); r.list.slice(1).forEach(it => { if (!groups.has(it.kind)) groups.set(it.kind, []); groups.get(it.kind).push(it); });
    for (const [k, items] of groups) {
      const all = SQ.open[k] || items.length <= 5;
      h += `<h2 class="sh"><span>${(KIND[k] || [k])[0]}</span><span>${items.length}</span></h2><div class="list">${(all ? items : items.slice(0, 5)).map(it => sqRow(it, r.toks)).join('')}${all ? '' : `<button class="row more" data-act="sqmore" data-k="${k}"><span class="rt">Zobrazit vše (${items.length})</span></button>`}</div>`;
    }
  }
  if (r.rel.length) h += `<h2 class="sh">Souvisí</h2><div class="list">${r.rel.map(it => sqRow(it, [])).join('')}</div>`;
  box.innerHTML = h;
}
acts.sq = el => {
  SQ.q = el.value; SQ.open = {}; sqDraw();
  clearTimeout(SQ.tm); SQ.tm = setTimeout(() => { sqHash(); sqLog(null); }, 2500);
};
const sqHash = () => { if (NAV.cur && NAV.cur.startsWith('/hledat')) setHash('/hledat' + (SQ.q.trim() ? '/' + encodeURIComponent(SQ.q.trim()) : '')); };
acts.sqset = el => { SQ.q = el.dataset.q; SQ.open = {}; const i = $('#sq'); i.value = SQ.q; sqDraw(); sqHash(); clearTimeout(SQ.tm); SQ.tm = setTimeout(() => sqLog(null), 2500); if (wide()) i.focus(); };
acts.sqmore = el => { SQ.open[el.dataset.k] = 1; const y = scrollY; sqDraw(); scrollTo(0, y); };
acts.sqclear = () => { localStorage.removeItem(SQK); sqDraw(); };
acts.sqgo = el => {
  const key = el.dataset.key, it = IDX && IDX[BYKEY.get(key)]; if (!it) return;
  sqHash(); sqLog(key);
  if (typeof it.go === 'function') it.go(); else go(it.go);
};
function openSearch() {
  if (window.CALL) return CALL.objSheet(true);          // v hovoru hledám námitku, hovor zůstává
  if ($('.ov')) return;
  if (location.hash.startsWith('#/hledat')) { closeSheet(); const i = $('#sq'); if (i) { i.focus(); i.select(); } return; }
  go('/hledat');
}
document.addEventListener('keydown', e => {
  const a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (D) openSearch(); return; }
  if (e.key === '/' && !typing && D && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape') { if (closeSheet()) { e.preventDefault(); return; } if (a && a.id === 'sq' && a.value) { a.value = ''; acts.sq(a); } return; }
  if (a && a.id === 'sq' && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {   // šipky ve výsledcích
    const rows = $$('#sres .sr'); if (!rows.length) return; e.preventDefault();
    if (e.key === 'Enter') { clearTimeout(SQ.tm); return (rows[Math.max(0, SQ.sel)]).click(); }
    SQ.sel = Math.max(0, Math.min(rows.length - 1, SQ.sel + (e.key === 'ArrowDown' ? 1 : -1)));
    rows.forEach((r, j) => r.classList.toggle('kb', j === SQ.sel)); rows[SQ.sel].scrollIntoView({block: 'nearest'});
  }
});

/* ===== záznam hledání: jeden na dokončené hledání (klepnutí na výsledek, 2,5 s bez psaní, odchod), stejný dotaz nejvýš 1× za minutu ===== */
const sqAll = () => { try { return JSON.parse(localStorage.getItem(SQK) || '[]'); } catch { return []; } };
const sqRecent = () => [...new Set(sqAll().map(x => x.q).reverse())].slice(0, 6);
function sqLog(click) {
  clearTimeout(SQ.tm);
  const q = SQ.q.trim(), r = SQ.res; if (q.length < 2 || !r || r.q.trim() !== q) return;
  const k = norm(q), now = Date.now();
  if (SQ.sent[k] && now - SQ.sent[k] < 60000) {          // už zapsáno: klepnutí doplním jen do místního záznamu
    if (click) { const a = sqAll(), last = a[a.length - 1]; if (last && norm(last.q) === k && !last.click) { last.click = click; localStorage.setItem(SQK, JSON.stringify(a)); } }
    return;
  }
  SQ.sent[k] = now;
  const test = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /\.(localhost|test)$/.test(location.hostname);
  const z = {q, n: r.n, top: r.near || !r.list[0] ? null : r.list[0].key, click: click || null, t: new Date().toISOString(), v: test ? 'test' : (D.v || VER), d: wide() ? 'd' : 'm'};
  try { localStorage.setItem(SQK, JSON.stringify([...sqAll(), z].slice(-200))); } catch {}
  const L = D.cfg && D.cfg.log;
  if (L && L.url && L.field) { try { fetch(L.url, {method: 'POST', mode: 'no-cors', keepalive: true, body: new URLSearchParams({[L.field]: JSON.stringify(z)})}).catch(() => {}); } catch {} }
}
leave.push(prev => { if (prev.startsWith('/hledat')) sqLog(null); });
addEventListener('pagehide', () => { if (D && location.hash.startsWith('#/hledat')) sqLog(null); });

/* ===== start: klíč z odkazu, dešifrování obsahu, stahování ===== */
const KS = 'sosk', VER = '202612121826';
let CK = '', ME = '';   // klíč k obsahu a jméno člověka: obojí se odemkne osobním kódem (KS) ze souboru k.json
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function dec(buf, k) {
  const key = await crypto.subtle.importKey('raw', b64u(k), 'AES-GCM', false, ['decrypt']);
  const u = new Uint8Array(buf);
  return crypto.subtle.decrypt({name: 'AES-GCM', iv: u.slice(0, 12)}, key, u.slice(12));
}
async function gunzip(buf) { return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const MIME = {docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pdf: 'application/pdf', txt: 'text/plain;charset=utf-8', md: 'text/markdown;charset=utf-8'};
acts.dl = async el => {
  const f = el.dataset.f; if (!f) return; toast('Stahuju…');
  try {
    const r = await fetch('f/' + encodeURIComponent(f) + '.bin?v=' + VER); if (!r.ok) throw 0;
    const buf = await dec(await r.arrayBuffer(), CK);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], {type: MIME[f.split('.').pop()] || 'application/octet-stream'})); a.download = f; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch { toast('Soubor se nestáhl. Zkus to znovu.'); }
};
/* webová appka: offline režim + tlačítko Nainstalovat tam, kde ho prohlížeč nabízí */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
let BIP = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); BIP = e; if (location.hash.startsWith('#/podklady/appka')) rerender(); });
addEventListener('appinstalled', () => { BIP = null; toast('Nainstalováno'); });
const jeAppka = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
acts.pwainst = async () => { if (!BIP) return; BIP.prompt(); await BIP.userChoice; BIP = null; rerender(); };
acts.pwakod = () => copy(localStorage.getItem(KS) || '');
function gate(msg) {
  document.body.insertAdjacentHTML('beforeend', `<div class="gate"><form class="box"><div class="logo"><i></i>Sales OS</div><input class="inp" placeholder="Přístupový kód nebo celý odkaz" autocomplete="off" autocapitalize="off" autofocus><button class="btn pri big">Vstoupit</button><button type="button" class="btn big" id="gpaste">Vložit ze schránky</button><p class="foot">${msg || (jeAppka() ? 'Kód zkopíruješ v Sales OS v prohlížeči: Podklady → Appka.' : '')}</p></form></div>`);
  $('#gpaste').onclick = async () => { try { const t = (await navigator.clipboard.readText()).trim(); if (t) { $('.gate input').value = t; $('.gate form').requestSubmit(); } } catch { toast('Vlož kód ručně'); } };
  $('.gate form').onsubmit = e => { e.preventDefault(); const v = $('.gate input').value.trim(); const k = (v.match(/k=([\w-]{20,})/) || [, v])[1]; localStorage.setItem(KS, k); location.hash = ''; location.reload(); };
}
async function boot() {
  setTheme(S.theme);
  const m = location.hash.match(/k=([\w-]{20,})/);
  if (m) { localStorage.setItem(KS, m[1]); history.replaceState(null, '', location.pathname + '#/hovor'); }
  const k = localStorage.getItem(KS);
  if (!k) return gate('');
  // Každý má vlastní kód. V k.json je pro každý platný kód obálka s klíčem k obsahu; zrušený kód tam obálku nemá.
  let kj, db;
  try {
    const [a, b] = await Promise.all([fetch('k.json?v=' + VER, {cache: 'no-cache'}), fetch('d.bin?v=' + VER, {cache: 'no-cache'})]);
    if (!a.ok || !b.ok) throw 0;
    kj = await a.json(); db = await b.arrayBuffer();
  } catch (e) { return gate('Nejde se připojit. Zkontroluj signál a otevři Sales OS znovu.'); }
  try {
    const raw = b64u(k), id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', raw))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
    const o = JSON.parse(new TextDecoder().decode(await dec(b64u(kj.p[id]).buffer, k)));
    CK = o.k; ME = o.n || '';
    D = JSON.parse(new TextDecoder().decode(await gunzip(await dec(db, CK))));
  } catch (e) { localStorage.removeItem(KS); return gate('Kód nesedí nebo už neplatí. Zkopíruj ho znovu z odkazu, který jsi dostal.'); }
  if (!D.industries.find(i => i.id === S.ind)) S.ind = D.industries[0].id;
  if (!S.cb || typeof S.cb !== 'object') S.cb = {};
  $('#app').hidden = false; drawShell();
  addEventListener('hashchange', route);
  route();
}
boot();
