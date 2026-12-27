// ---------- Maus und Tastatur am Rechner (Etappe U, Paket 6) ----------
// Die Maus zeigt im Garten, was sich anklicken lässt: Handzeiger, und nach kurzem Ruhen der Name.
// Der Name kommt aus derselben Regel wie der Klick (hitAt), damit beide nie auseinanderlaufen.
const mausName = (h) => {
  if (h.k === 'obj') { const f = objDef(h.ref.k); return f ? f.t : ''; }
  if (h.k === 'figur') return chrNow().name;
  if (h.k === 'baum') { const t = treeById(h.ref), w = waldById(h.ref); if (w) return waldName(w.k); return t ? treeName(t) : ''; }
  if (h.k === 'tier') return '';
  const c = h.ref; if (st.lvl === 'garden') return ''; // das Beetschild steht schon da
  if (c.b.n !== st.bed) return beetN(c.b);
  const p = phaseOf(c, st.day); return p ? nmK(p.k) : '';
};
let mausT = 0, mausXY = null;
const mausSchau = () => {
  mausT = 0; if (!mausXY || ptrs.size || treePlace || st.gedit || st.brush || dlg.open) { canvas.style.cursor = ''; return; }
  const [x, y, cx, cy] = mausXY, h = hitAt(x, y);
  canvas.style.cursor = h ? 'pointer' : '';
  const n = !h ? '' : h.k === 'deko' ? (objDef('deko:' + h.ref) || {}).t || '' : mausName(h); if (!n) return;
  clearTimeout(tipT); tipT = setTimeout(() => objAt || tipAuf({ getBoundingClientRect: () => ({ left: cx, top: cy - 6, bottom: cy + 18, width: 1 }) }, esc(n)), TIPMS);
};
canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mausXY = [e.offsetX, e.offsetY, e.clientX, e.clientY]; if (!tipFest) tipZu(); if (!mausT) mausT = setTimeout(mausSchau, 90); });
canvas.addEventListener('pointerleave', () => { mausXY = null; if (!tipFest) tipZu(); });
// Tasten: Leertaste hält die Zeit an, Pfeile drehen, + und − zoomen, 1 bis 4 wählen die Stufe. Sie drücken die sichtbaren Knöpfe,
// damit Sperren des Tutorials auch hier gelten. In Feldern, Reglern und Fenstern gehören die Tasten dem Element.
let perTab = false, tempoVor = '0.05';
document.addEventListener('pointerdown', () => { perTab = false; }, true);
const tastZoom = (f) => { anim = null; folgePause(); animTo({ ppm: zoomClamp(curPPM() * f) }, 180); setTimeout(autoLevel, 220); };
document.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey && !dlg.open && treePlace && !$('#placeDreh').hidden) { e.preventDefault(); $('#placeDreh').click(); return; }
  if (e.key === 'Tab') perTab = true;
  const t = e.target; if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || dlg.open || tourI >= 0 || treePlace || (t.closest && t.closest('input,select,textarea,[contenteditable],[role=slider],[role=gridcell]'))) return;
  const druck = (s) => { const b = document.querySelector(s); if (b) b.click(); };
  if (e.key === ' ') {
    if (perTab && t.closest && t.closest('button,summary,a,[role=button],[tabindex]')) return; // mit Tab angesteuert: die Leertaste drückt den Knopf
    if (st.speed > 0) { tempoVor = st.speed === 1 ? '2' : '1'; druck('#tempoBtn [data-t="0"]'); } else druck('#tempoBtn [data-t="' + tempoVor + '"]');
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (t.closest && t.closest('[role=tab]')) return; druck(e.key === 'ArrowLeft' ? '#czL' : '#czR'); }
  else if (e.key === '+' || e.key === '=') tastZoom(1.25);
  else if (e.key === '-') tastZoom(0.8);
  else if (/^[1-4]$/.test(e.key)) document.querySelectorAll('#modeSeg button')[+e.key - 1].click();
  else return;
  e.preventDefault();
});
[['#czL', '←'], ['#czR', '→'], ['#tempoBtn [data-t="0"]', 'Leertaste'], ...[1, 2, 3, 4].map((n) => ['#modeSeg button:nth-child(' + n + ')', n])].forEach(([s, k]) => { $(s).dataset.taste = k; });
