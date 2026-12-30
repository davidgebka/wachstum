// ---------- Hinweise zu Knöpfen (Etappe F7, #26, R2-6.1) ----------
// Eine Regel für alle Bedienelemente: Maus kurz ruhen lassen, mit der Tastatur ansteuern oder auf dem Handy lange drücken.
// Text: data-tip, sonst title, sonst aria-label; steht dasselbe schon sichtbar auf dem Knopf, bleibt der Hinweis weg.
// Der Hinweis ist ein Popover, liegt also auch über offenen Fenstern. tipAuf(el, html, true) bleibt bis zum nächsten Tipp stehen („?“ an Aufgaben).
const hinwEl = $('#tipp'), MAUS = matchMedia('(hover:hover) and (pointer:fine)');
const TIPMS = 450, TIPLANG = 550;
let tipT = 0, tipBei = null, tipFest = '', tipZuletzt = '', tipLangBis = 0, tipDruck = 0;
const tipZu = () => { clearTimeout(tipT); tipBei = null; tipFest = ''; if (hinwEl.matches(':popover-open')) hinwEl.hidePopover(); };
const tipAuf = (el, html, key) => {
  if (typeof dlg !== 'undefined' && dlg.open && el && el.nodeType === 1 && !dlg.contains(el)) return;
  if (el && el.nodeType === 1 && el.matches('input[type=search]') && !el.dataset.tip && !el.title) return;
  const r = el.getBoundingClientRect(); if (!r.width) return;
  tipZu(); tipBei = el; tipFest = key || ''; hinwEl.innerHTML = html; hinwEl.classList.toggle('fest', !!key); hinwEl.showPopover();
  const w = hinwEl.offsetWidth, h = hinwEl.offsetHeight, oben = r.top - h - 10;
  hinwEl.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))) + 'px';
  hinwEl.style.top = Math.round(oben >= 8 ? oben : Math.min(innerHeight - h - 8, r.bottom + 10)) + 'px';
};
const tipNorm = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
const tipZiel = (t) => (t && t.closest ? t.closest('button,[role=button],[role=slider],[data-tip],[title],input[aria-label]') : null);
const tipText = (el) => {
  if (el.title) { if (!el.dataset.tip) el.dataset.tip = el.title; if (!el.getAttribute('aria-label') && !el.innerText.trim()) el.setAttribute('aria-label', el.title); el.removeAttribute('title'); } // sonst zeigt der Browser seinen eigenen dazu
  const t = el.dataset.tip || el.getAttribute('aria-label') || '', neu = t && (el.classList.contains('nurZ') || !tipNorm(el.innerText).includes(tipNorm(t))) ? t : '', k = el.dataset.taste;
  return k && MAUS.matches ? (neu || t || el.innerText.trim()).replace(/\.$/, '') + ' (Taste ' + k + ')' : neu;
};
const tipPlan = (el, ms) => { if (el && el.closest && el.closest('#pieMenu')) return; clearTimeout(tipT); const t = tipText(el); if (t) tipT = setTimeout(() => { if (el.isConnected && el.getClientRects().length) tipAuf(el, esc(tipText(el))); }, ms); };
document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || tipFest) return; const el = tipZiel(e.target); if (el === tipBei && el) return; tipZu(); if (el && !e.buttons) tipPlan(el, TIPMS); });
document.addEventListener('pointerout', (e) => { if (e.pointerType !== 'mouse' || tipFest) return; if (tipBei && e.target === tipBei && (!e.relatedTarget || !tipBei.contains(e.relatedTarget))) tipZu(); });
document.addEventListener('pointerdown', (e) => {
  tipDruck = performance.now();
  const w = e.target.closest && e.target.closest('.czWhy'); tipZuletzt = tipFest && w && w.dataset.k === tipFest ? tipFest : ''; tipZu();
  const el = e.pointerType !== 'mouse' && tipZiel(e.target); if (!el || (el.closest && el.closest('#pieMenu')) || !tipText(el)) return;
  const x = e.clientX, y = e.clientY, ab = () => { clearTimeout(tipT); ['pointerup', 'pointercancel', 'pointermove'].forEach((n) => document.removeEventListener(n, weg, true)); };
  const weg = (q) => { if (q.type !== 'pointermove' || Math.hypot(q.clientX - x, q.clientY - y) > 9) ab(); };
  ['pointerup', 'pointercancel', 'pointermove'].forEach((n) => document.addEventListener(n, weg, true));
  tipT = setTimeout(() => { ab(); if (!el.isConnected) return; tipAuf(el, esc(tipText(el))); tipLangBis = Infinity; }, TIPLANG);
}, true);
// nach langem Drücken löst das Loslassen den Knopf nicht aus; der Hinweis bleibt noch kurz lesbar
const tipLos = () => { if (tipLangBis !== Infinity) return; tipLangBis = performance.now() + 400; const el = tipBei; setTimeout(() => { if (tipBei === el && !tipFest) tipZu(); }, 2600); };
document.addEventListener('pointerup', tipLos, true); document.addEventListener('pointercancel', tipLos, true);
document.addEventListener('click', (e) => { if (performance.now() < tipLangBis) { tipLangBis = 0; e.preventDefault(); e.stopPropagation(); return; } if (!tipFest) tipZu(); }, true);
document.addEventListener('contextmenu', (e) => { if (tipLangBis && tipZiel(e.target)) e.preventDefault(); });
document.addEventListener('focusin', (e) => { if (performance.now() - tipDruck < 250) return; const el = tipZiel(e.target); if (el && el.matches(':focus-visible') && !el.matches('input')) tipPlan(el, TIPMS); });
document.addEventListener('focusout', () => { if (!tipFest) tipZu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tipZu(); }, true);
document.addEventListener('scroll', () => { if (tipBei) tipZu(); }, true);
