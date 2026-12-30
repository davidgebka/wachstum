// ---------- Kontextsensitives Radial-/Pie-Menü (Rechtsklick & Touch-Langdruck) ----------
// Vier schnelle Icon-Aktionen direkt unter Finger/Cursor (Norden, Osten, Süden, Westen) plus zentrales ×.
// Alle Handgriffe kommen aus denselben Quellen wie Seitenleiste, #kurz und #objMenu (czTasksAll, objDef, OBJX, CMD, ACT).
// Kurzer Klick/Tipp öffnet weiter die vollständige Detailansicht (#kurz / #objMenu).
const pieEl = document.getElementById('pieMenu');
let pieState = null;

const PIE_ICONS = {
  beet: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 14h18M9 8v12M15 8v12"/>',
  baum: '<path d="M12 21v-7"/><circle cx="12" cy="9" r="5.5"/><path d="M9 12.5l3-2 3 2"/>',
  deko: '<path d="M6 12V7h12v5M4 12h16v4H4zM7 16v4M17 16v4"/>',
  weg: '<path d="M4 19l4-14M20 19l-4-14M9.5 8h5M8.5 12h7M7.5 16h9"/>',
  ernte: TUNZ.korb[0],
  giessen: TUNZ.tropfen[0],
  saeen: TUNZ.spross[0],
  schneiden: TUNZ.schere[0],
  duengen: TUNZ.schaufel[0],
  hand: TUNZ.hand[0],
  hammer: TUNZ.hammer[0],
  mehr: '<circle cx="6" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="18" cy="12" r="1.7" fill="currentColor"/>',
  drehen: KNOPFZ.drehen[0],
  schieben: KNOPFZ.schieben[0],
  sitzen: '<path d="M6 11V6h12v5M5 11h14v4H5zM7 15v5M17 15v5"/>',
  klatschen: '<path d="M9 14V7a1.5 1.5 0 0 1 3 0v5M12 12V5.5a1.5 1.5 0 0 1 3 0V12M15 12V8a1.5 1.5 0 0 1 3 0v6a6 6 0 0 1-12 0v-3a1.5 1.5 0 0 1 3 0"/>',
  licht: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM7 19h10"/>',
  ruhe: '<path d="M12 4a8 8 0 1 0 8 8 6 6 0 0 1-8-8z"/>',
  musik: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  samen: TUNZ.tuete[0],
  vorrat: '<path d="M5 9h14l-1.5 11h-11zM4 6h16v3H4zM10 13h4"/>',
  kleid: KNOPFZ.pinsel[0],
  pause: TUNZ.napf[0],
  auge: TUNZ.auge[0],
  wegnehmen: KNOPFZ.weg[0]
};

const pieIcon = (k) => {
  const p = PIE_ICONS[k];
  if (!p) { console.error('pieIcon: unbekanntes Icon', k); return ''; }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
};

const pieZu = () => {
  pieState = null;
  if (pieEl) { pieEl.hidden = true; pieEl.innerHTML = ''; }
};

const pieTaskIcon = (act) => {
  if (!act) return 'hand';
  if (act === 'harvest' || act === 'harvestT' || /fall|sturmobst/.test(act)) return 'ernte';
  if (/water|kwasser|empty/.test(act)) return 'giessen';
  if (/cut|thin|rute|monilia/.test(act)) return 'schneiden';
  if (/comp|braun|turn|mulch|disc|rake/.test(act)) return 'duengen';
  if (/weed|leaf|slug|spray|poop|mumien|band|zaun/.test(act)) return 'hand';
  return 'hammer';
};

const pieKurzLbl = (txt, max) => {
  const s = String(txt || '').replace(/^✓\s*/, '').split(/[:(]/)[0].trim();
  if (s.length <= (max || 11)) return s;
  const w = s.split(/\s+/)[0];
  return w.length <= (max || 11) ? w : w.slice(0, (max || 11) - 1) + '…';
};

const pieObjIcon = (a, lbl) => {
  if (a === 'dklatsch') return 'klatschen';
  if (a === 'dlaterne') return 'licht';
  if (a === 'dpagode') return 'ruhe';
  if (a === 'dsit' || a === 'dcasita' || a.startsWith('dtisch:')) return 'sitzen';
  if (a === 'drot') return 'drehen';
  if (a === 'dmove' || a === 'heapWeg' || a === 'tankWeg' || a === 'shedMove' || a === 'wegUm' || a === 'smove') return 'schieben';
  if (a === 'ddel' || a === 'wegAb') return 'wegnehmen';
  if (a === 'dradio') return 'musik';
  if (a === 'dsamen') return 'samen';
  if (a === 'dvorrat') return 'vorrat';
  if (a === 'dpump' || a === 'water' || a === 'kuehl' || a === 'rbad' || a === 'dspass') return 'giessen';
  if (a === 'comp') return 'duengen';
  if (a === 'chr') return 'kleid';
  if (a === 'bauen' || a === 'shedKit' || a === 'shedUps' || a === 'kompArt' || a === 'tankArt' || a === 'tank2' || a === 'wegMehr') return 'hammer';
  if (a === 'mow') return 'schneiden';
  if (/vesper|pause|feed|futter|tee|rauch/i.test(a + ' ' + lbl)) return 'pause';
  return 'hand';
};

const pieRunObjAct = (k, o, a) => {
  if (a === 'task') return;
  if (HEAPACT.includes(a)) { heapTun(a); return; }
  if (a === 'comp' || a === 'water') { toolSetz(a); return; }
  if (a === 'tank2') { CMD.tank2(); toast(GARD.tank2 ? 'Die zweite Tonne steht. Sie fängt doppelt so viel Regen auf.' : 'Die zweite Tonne ist abgebaut.'); renderPanel(); return; }
  if (a === 'mow') { if (startMow()) renderPanel(); return; }
  if (a === 'tree') { treeChoose(); return; }
  if (a === 'scareNew') { scarePlaceStart(); return; }
  if (a === 'bauen') { ACT.bauen(); return; }
  if (OBJRUN[a]) { OBJRUN[a](k); renderPanel(); return; }
  const x = OBJX.find((q) => q.k === k);
  if (x && x.run) { x.run(a); renderPanel(); }
};

// Baut bis zu 4 Einträge [id, icon, label, fn, opts] für [Oben, Rechts, Unten, Links]
const pieAktionen = (h, g) => {
  const d = Math.floor(st.day);
  // 1. Leerer Rasen → „Hier bauen“ (merkt sich exakt g.x / g.z!)
  if (!h) {
    return {
      titel: 'Hier bauen',
      items: [
        { id: 'beet', icon: 'beet', lbl: 'Beet', run: () => { ctxOrtNeu(g.x, g.z); ACT.bauen('Beete & Boden'); } },
        { id: 'deko', icon: 'deko', lbl: 'Deko', run: () => { ctxOrtNeu(g.x, g.z); ACT.bauen('Möbel & Deko'); } },
        { id: 'weg', icon: 'weg', lbl: 'Weg', run: () => { ctxOrtNeu(g.x, g.z); if (typeof wegDialog === 'function') wegDialog(); else ACT.bauen('Beete & Boden'); } },
        { id: 'baum', icon: 'baum', lbl: 'Baum', run: () => { ctxOrtNeu(g.x, g.z); ACT.bauen('Bäume & Natur'); } }
      ]
    };
  }
  // 2. Beet / Pflanze → Empfehlung (leeres Beet) / Ernten / Aufgabe / Gießen / Säen / Mehr
  if ((h.k === 'beet' || h.k === 'pflanze') && h.ref) {
    const c = h.ref, b = c.b, tasks = typeof czTasksAll === 'function' ? czTasksAll(d).filter((t) => t.b === b.n) : [];
    const ripe = ripeIn(b, d);
    const items = [];
    const usedAct = new Set();
    const runTask = (t) => {
      if (isCozy()) czRun(t); else CMD.task(t.key, t.t || t.line, b.id, t.act);
      renderPanel();
    };
    if (typeof beetFreiGanz === 'function' && beetFreiGanz(b, d) && st.tut == null && typeof empfDialog === 'function') {
      items.push({ id: 'empf', icon: 'licht', lbl: 'Empfehlung', need: true, run: () => empfDialog(b) });
      items.push({ id: 'saeen', icon: 'saeen', lbl: 'Säen', run: () => { focusBed(b.n, c.k); if (isCozy() && typeof ACT.czPick === 'function') ACT.czPick(); } });
      if (GIBT.wasser) items.push({ id: 'giessen', icon: 'giessen', lbl: 'Gießen', run: () => { if (isCozy()) czRun({ key: 'w|' + b.id, b: b.n, act: 'water', line: beetN(b) + ' gießen' }); else CMD.task('w|' + b.id, 'Gießen', b.id, 'water'); renderPanel(); } });
      items.push({ id: 'mehr', icon: 'mehr', lbl: 'Mehr', run: () => focusBed(b.n, c.k) });
      return { titel: beetN(b), items: items.slice(0, 4) };
    }
    if (ripe.length) {
      usedAct.add('harvest');
      const rt = tasks.find((t) => t.act === 'harvest');
      items.push({ id: 'ernte', icon: 'ernte', lbl: 'Ernten', need: true, run: () => (rt ? runTask(rt) : (isCozy() ? (czTapRipe(c) || (focusBed(b.n, c.k))) : focusBed(b.n, c.k))) });
    }
    tasks.forEach((t) => {
      if (items.length >= 2 || usedAct.has(t.act)) return;
      usedAct.add(t.act);
      items.push({ id: 't_' + t.act, icon: pieTaskIcon(t.act), lbl: pieKurzLbl(t.btn || t.line), need: true, run: () => runTask(t) });
    });
    if (items.length < 2 && GIBT.wasser && !usedAct.has('water')) {
      items.push({ id: 'giessen', icon: 'giessen', lbl: 'Gießen', run: () => { if (isCozy()) czRun({ key: 'w|' + b.id, b: b.n, act: 'water', line: beetN(b) + ' gießen' }); else CMD.task('w|' + b.id, 'Gießen', b.id, 'water'); renderPanel(); } });
    }
    if (items.length < 3) {
      items.push({ id: 'saeen', icon: 'saeen', lbl: 'Säen', run: () => { focusBed(b.n, c.k); if (isCozy() && typeof ACT.czPick === 'function') ACT.czPick(); } });
    }
    items.push({ id: 'mehr', icon: 'mehr', lbl: 'Mehr', run: () => focusBed(b.n, c.k) });
    return { titel: beetN(b), items: items.slice(0, 4) };
  }
  // 3. Baum → Obstbaum: Ernten / Aufgabe / Verschieben / Mehr; Waldbaum: Ansehen / Mehr
  if (h.k === 'baum') {
    const w = waldById(h.ref);
    if (w) {
      return {
        titel: waldName(w.k),
        items: [
          { id: 'sehen', icon: 'auge', lbl: 'Ansehen', run: () => waldInfo(w) },
          { id: 'mehr', icon: 'mehr', lbl: 'Bäume', run: () => ACT.bauen('Bäume & Natur') }
        ]
      };
    }
    const t = treeById(h.ref);
    if (!t) return null;
    const tasks = typeof czTasksAll === 'function' ? czTasksAll(d).filter((x) => treeTask(x) && x.tr === t.id) : [];
    const ripe = ripeTree(t, d);
    const items = [];
    if (ripe.length) {
      items.push({ id: 'ernte', icon: 'ernte', lbl: 'Ernten', need: true, run: () => { if (isCozy()) czPickShow(t); else selectTree(t.id); } });
    }
    tasks.slice(0, ripe.length ? 1 : 2).forEach((tk) => {
      items.push({ id: 'tk_' + tk.act, icon: pieTaskIcon(tk.act), lbl: pieKurzLbl(tk.btn || tk.line), need: true, run: () => { if (isCozy()) czRun(tk); else selectTree(t.id); renderPanel(); } });
    });
    if (items.length < 3 && !tasks.some((x) => /waterT/.test(x.act || '')) && !hasTact('waterT', t.id, d) && !treeCan('waterT', t.id, {}, d)) {
      items.push({ id: 'giessen', icon: 'giessen', lbl: 'Gießen', run: () => { if (CMD.tact('waterT', t.id, {})) figDo(treeSpot(t), 'water', TLINE.waterT, drop); renderPanel(); } });
    }
    if (items.length < 3) {
      items.push({ id: 'schieben', icon: 'schieben', lbl: 'Schieben', run: () => treeMoveStart(t.id) });
    }
    items.push({ id: 'mehr', icon: 'mehr', lbl: 'Mehr', run: () => selectTree(t.id) });
    return { titel: treeShort(t), items: items.slice(0, 4) };
  }
  // 4. Deko & Möbel → Hauptaktion / Drehen / Verschieben / Mehr
  if (h.k === 'deko') {
    const reg = ensureDekoObj(h.ref);
    if (!reg) return null;
    const x = OBJX.find((q) => q.k === reg.key);
    const df = x && x.def();
    if (!df) return null;
    const realActs = (df.a || []).filter((r) => r && r[0] !== '_h');
    const items = [];
    const main = realActs.find((r) => !['drot', 'dmove', 'ddel', 'dcat'].includes(r[0]) && r[2] !== false);
    if (main) items.push({ id: main[0], icon: pieObjIcon(main[0], main[1]), lbl: pieKurzLbl(main[1]), run: () => x.run(main[0]) });
    if (realActs.some((r) => r[0] === 'drot')) items.push({ id: 'drot', icon: 'drehen', lbl: 'Drehen', run: () => x.run('drot') });
    if (realActs.some((r) => r[0] === 'dmove')) items.push({ id: 'dmove', icon: 'schieben', lbl: 'Schieben', run: () => x.run('dmove') });
    if (!main && realActs.some((r) => r[0] === 'ddel')) items.push({ id: 'ddel', icon: 'wegnehmen', lbl: 'Abbauen', run: () => x.run('ddel') });
    items.push({ id: 'mehr', icon: 'mehr', lbl: 'Mehr', run: () => openDekoObj(h.ref) });
    return { titel: df.t, items: items.slice(0, 4) };
  }
  // 5. Feste Objekte (Schuppen, Kompost, Tonne, Figur, Tiere, Weg, Teich …)
  if ((h.k === 'obj' || h.k === 'figur') && h.ref) {
    const hit = h.ref, k = hit.k;
    const x = OBJX.find((q) => q.k === k);
    if (x && x.tipp) return { titel: 'Ansehen', items: [{ id: 'tipp', icon: 'auge', lbl: 'Ansehen', run: () => x.tipp() }] };
    const df = objDef(k);
    if (!df) return null;
    const oTasks = objTasks(k, d);
    const items = [];
    if (oTasks.length) {
      const tk = oTasks[0];
      items.push({ id: 'ot_' + tk.act, icon: pieTaskIcon(tk.act), lbl: pieKurzLbl(tk.btn || tk.line), need: true, run: () => { if (isCozy()) czRun(tk); else CMD.task(tk.key, tk.t || tk.line, tk.b >= 0 ? BEDS[tk.b].id : '', tk.act); renderPanel(); } });
    }
    const cand = (df.a || []).filter((r) => r && r[0] !== '_h' && r[2] !== false);
    for (const r of cand) {
      if (items.length >= 3) break;
      items.push({ id: r[0], icon: pieObjIcon(r[0], r[1]), lbl: pieKurzLbl(r[1]), run: () => pieRunObjAct(k, hit.o, r[0]) });
    }
    items.push({ id: 'mehr', icon: 'mehr', lbl: 'Mehr', run: () => objShow(hit) });
    return { titel: df.t, items: items.slice(0, 4) };
  }
  return null;
};

const pieZeig = (ox, oy, h, g) => {
  if (!pieEl) return false;
  const spec = pieAktionen(h, g);
  if (!spec || !spec.items.length) return false;
  objClose();
  pieState = { ox, oy, items: spec.items };
  const dirs = spec.items.length === 2 ? ['w', 'o'] : ['n', 'o', 's', 'w']; // oben, rechts, unten, links
  pieEl.innerHTML = '<div class="pieTitel">' + esc(spec.titel) + '</div>'
    + '<button type="button" class="pieX" data-pie="x" aria-label="Schließen">×</button>'
    + spec.items.map((it, i) =>
      '<button type="button" class="pieB pie-' + dirs[i] + (it.need ? ' need' : '') + '" data-pie="' + i + '" aria-label="' + esc(it.lbl) + '">'
      + pieIcon(it.icon) + '<span>' + esc(it.lbl) + '</span></button>'
    ).join('');
  pieEl.hidden = false;
  const r = stageEl.getBoundingClientRect(), pad = 96;
  const cx = Math.max(pad, Math.min(r.width - pad, ox));
  const cy = Math.max(pad + 26, Math.min(r.height - pad, oy));
  pieEl.style.left = Math.round(cx) + 'px';
  pieEl.style.top = Math.round(cy) + 'px';
  return true;
};

if (pieEl) {
  pieEl.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest('[data-pie]');
    if (!b || !pieState) return;
    if (b.dataset.pie === 'x') { pieZu(); return; }
    const it = pieState.items[+b.dataset.pie];
    pieZu();
    if (it && it.run) it.run();
  });
}
document.addEventListener('pointerdown', (e) => {
  if (pieState && pieEl && !pieEl.contains(e.target)) pieZu();
}, true);
document.addEventListener('keydown', (e) => {
  if (!pieState || !pieEl) return;
  if (e.key === 'Escape') { e.preventDefault(); pieZu(); return; }
  const map = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
  if (e.key in map) {
    const b = pieEl.querySelector('[data-pie="' + map[e.key] + '"]');
    if (b) { e.preventDefault(); b.focus(); }
  }
});
