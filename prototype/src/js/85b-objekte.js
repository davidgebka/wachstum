// ---------- Antippen im Garten: Komposthaufen, Regentonne und Schuppen öffnen ein kleines Menü am Objekt ----------
// Was das Modell schon kann, läuft über dieselben Wege wie die Aufgaben (czRun in Cozy, CMD.task in der Planung),
// damit beide Modi gleich rechnen. Weitere Objekte (Vogelscheuche …) hängen sich über OBJX an.
const objEl = $('#objMenu');
let objAt = null; // { k, o: Object3D, y }
const OBJRUN = {}; // weitere Knöpfe in den festen Menüs: Aktion → Funktion(k)
OBJRUN.heapWeg = (k) => heapPlaceStart(k);
const OBJX = []; // weitere antippbare Objekte: { k, mesh: () => Object3D|null, title, info, acts }
const objCands = () => [[heap, 'heap'], [barrel, 'tonne'], [shedG, 'shed']]
  .concat(GARD.heap2 ? [[heap2, 'heap2']] : []).concat(GARD.tank2 ? [[barrel2, 'tonne']] : [])
  .concat(OBJX.map((x) => [x.mesh(), x.k]).filter((r) => r[0] && r[0].visible));
// Deckkraft an einer Trefferstelle: Texturen mit Ausschnitt (Sprites, Tiere, Figur) zählen nur, wo sie etwas zeigen
const alphaAt = (m, uv) => {
  const t = m.map, im = t && t.image; if (!im || !im.width) return 1;
  try {
    const x = Math.max(0, Math.min(im.width - 1, Math.floor(uv.x * im.width))), y = Math.max(0, Math.min(im.height - 1, Math.floor((t.flipY === false ? uv.y : 1 - uv.y) * im.height)));
    let g = im.getContext ? im.getContext('2d') : null;
    if (!g) { alphaSc.width = im.width; alphaSc.height = im.height; g = alphaSc.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, im.width, im.height); g.drawImage(im, 0, 0); }
    return g.getImageData(x, y, 1, 1).data[3] / 255;
  } catch (e) { return 1; }
};
const alphaSc = document.createElement('canvas');
// erster Treffer auf o (samt Kindern), der nicht durch einen durchsichtigen Texturpunkt geht
const sichtbar = (q) => { for (; q; q = q.parent) if (!q.visible) return false; return true; };
const rayHit = (rc, o) => { for (const h of rc.intersectObject(o, true)) { const m = h.object.material; if (!sichtbar(h.object)) continue; if (!h.uv || !m || Array.isArray(m) || !m.map || !(m.transparent || m.alphaTest > 0) || alphaAt(m, h.uv) >= Math.max(0.157, m.alphaTest || 0)) return h; } return null; };
let tippPkt = null; // Trefferpunkt des letzten Tipps
const objPick = (sx, sy, ohneTiere) => {
  const ndc = new THREE.Vector2(sx / vp.w * 2 - 1, -(sy / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam);
  let best = null; objCands().forEach(([o, k]) => { if (ohneTiere && /^(cat|dog|pcat)/.test(k)) return; const h = rayHit(rc, o); if (h && (!best || h.distance < best.d)) best = { d: h.distance, p: h.point, k, o: k === 'schutt' ? schuttWahl(h.point) : k === 'weg' ? wegPunkt(h.point) : o }; });
  if (best) tippPkt = best.p; return best;
};
// Aufgaben, die gerade zu diesem Objekt gehören (Umsetzen, Tonne leeren, Riss flicken)
const OBJTASK = { heap: HEAPACT, heap2: HEAPACT, tonne: ['empty', 'mend'] };
const objTasks = (k, d) => (OBJTASK[k] ? czTasksAll(d).filter((t) => OBJTASK[k].includes(t.act)) : []);
// Was fest an der Hütte steht, sagt es und nennt den Weg
const tankFest = () => (amHaus() || !GIBT.huette ? 'Das Wasser kommt vom Fallrohr, deshalb bleibt der Behälter hier stehen.' : 'Hängt am Fallrohr. Verschiebst du ' + SHN().den + ', kommt der Behälter mit.');
const objDef = (k) => {
  const d = Math.floor(st.day), q = dI(d), cz = isCozy();
  if (k === 'heap' || k === 'heap2') {
    const raw = SIM.heap ? Math.round(SIM.heap.raw[q]) : 0, mat = Math.round(heapLeft(d));
    return { t: 'Komposthaufen', i: 'Reifer Kompost: ' + heapWord(d) + ' (' + mat + ' l). Noch in der Rotte: ' + raw + ' l. ' + heapStand(d)[1] + (cz && !st.lupe ? '' : ' ' + heapWerte(d) + '.'),
      a: [cz ? ['comp', 'Kompost auf ein Beet', mat > 0, 'Noch ist nichts reif.'] : null, ['heapWeg', 'Verschieben', true]].concat(HEAPACT.map((t) => (heapNeu(t, d) && !objTasks(k, d).some((x) => x.act === t) ? [t, HEAPTXT[t][0] + (heapStand(d)[2] === t ? ' (hilft jetzt)' : ''), true] : null))).concat(typeof grassActs === 'function' ? grassActs(k) : []).concat([['jauche', GARD.jauche ? 'Jauche ansehen' : 'Jauche ansetzen', true], wurmGibt() ? ['wurm', GARD.wurm ? 'Wurmfarm ansehen' : 'Wurmfarm aufstellen', true] : null, ['kompArt', 'Kompost gestalten', true]]).filter(Boolean) };
  }
  if (k === 'tonne') {
    const v = Math.round(SIM.tank[q]), cap = Math.round(SIM.cap ? SIM.cap[q] : TANK);
    const AT = tankMass(), eig = AT.k === regF('tanks')[0], nm1 = eig ? regLbl('tank', 'Regentonne') : AT.n, nm2 = eig ? regLbl('tankPl', 'Regentonnen') : 'Zwei Speicher: ' + AT.n;
    const crk = regLbl('tankCrack', ' Die Tonne hat einen Frostriss.');
    const t2a = eig ? regLbl('tank2Add', 'Zweite Tonne aufstellen') : 'Zweiten Speicher aufstellen', t2d = eig ? regLbl('tank2Del', 'Zweite Tonne abbauen') : 'Zweiten Speicher abbauen';
    return { t: GARD.tank2 ? nm2 : nm1, i: tankWord(d)[0].toUpperCase() + tankWord(d).slice(1) + ': ' + v + ' von ' + cap + ' l.' + (GARD.crack ? crk : '') + (AT.frei || THAUS ? '' : ' ' + tankFest()),
      a: [cz ? ['water', 'Gießkanne füllen', v > 5, 'Es ist zu wenig Wasser da.'] : null, cz && heissJetzt(20) && AT.k === 'ring' && WASSER.ring() ? ['rbad', 'In der Zisterne baden', true] : cz && heissJetzt(20) && WASSER.tonne() ? ['kuehl', 'Kurz abkühlen', true] : null, AT.frei ? ['tankWeg', 'Verschieben', true] : ['tank2', GARD.tank2 ? t2d : t2a, true], wasserAlle().some((k) => k !== 'tonne2') ? ['wasserRat', 'Mehr Wasser', true] : null, ['tankArt', 'Anderer Regenspeicher', true]].filter(Boolean) };
  }
  if (k === 'shed') {
    const grp = (lbl, items) => { const f = items.filter(Boolean); return f.length ? [['_h', lbl]].concat(f) : []; };
    return { t: amHaus() ? 'Veranda (Engawa)' : SHN().n, i: GARD.build ? buildLine(GARD.build) : !GIBT.huette ? 'Hier fängt alles Bauen an: Beete, Möbel, Lampen und Technik.' : ({ solar: 'Werkbank, Saatgut und Strom vom Dach.', netz: 'Werkbank, Saatgut und Strom aus dem Haus.', ohne: 'Werkbank und Saatgut. Strom gibt es hier oben nicht.' })[stromArt()],
      a: [].concat(
        GIBT.huette ? [] : [['bauen', 'Bauen und einrichten', true]],
        grp(SHN().n, [
          GIBT.huette && ['shedKit', GARD.build ? 'Baustelle ansehen' : SHN().n + ' gestalten', true],
          GARD.build ? ['buildStop', 'Baustelle abbrechen', true] : null,
          GIBT.huette ? ['shedUps', 'Ausbauen', true] : GIBT.wasser && wasserAlle().length ? ['wasserRat', 'Mehr Wasser', true] : null,
          !GARD.build && !amHaus() ? ['shedMove', 'Verschieben', true] : null,
          regCan('power') && ['power', netz() ? (THAUS ? 'Strom' : 'Hausstrom') : solarN() ? 'Strom und Akku' : 'Strom vom Dach', true]
        ]),
        grp('Garten', [
          cz && MEAD.mesh && !FIG.mow ? ['mow', WTXT().tun, true] : null,
          GIBT.huette && ['bauen', 'Alle Bau-Optionen …', true]
        ].concat(haltActs(), typeof shedActs === 'function' ? shedActs() : []))
      ) };
  }
  const x = OBJX.find((o) => o.k === k); return x ? x.def() : null;
};
const objRender = () => {
  if (!objAt) { objClose(); return; }
  if (st.watch) { schauRender(); return; }
  const df = objDef(objAt.k); if (!df) { objClose(); return; }
  df.a = (df.a || []).concat(pflegeActs(objAt.k)); // Moos abbürsten, Holz neu streichen (85zh-alter.js)
  const d = Math.floor(st.day), ts = objTasks(objAt.k, d);
  const HEAD_LBL = ['Drehen', 'Verschieben', 'Station verschieben'];
  const headActs = df.a.filter((r) => r[0] !== '_h' && HEAD_LBL.includes(r[1]) && r[2] !== false);
  const rest = headActs.length ? df.a.filter((r) => !headActs.includes(r)) : df.a;
  const acts = rest.filter((r, i) => r[0] !== '_h' || (rest[i + 1] && rest[i + 1][0] !== '_h'));
  objEl.innerHTML = '<div class="omHead"><b>' + esc(df.t) + '</b><div class="omActs">'
    + headActs.map((r) => '<button class="omX" data-o="' + esc(r[0]) + '" aria-label="' + esc(r[1]) + '">' + esc(r[1]) + '</button>').join('')
    + '<button class="omX" data-o="x" aria-label="Schließen">' + zeichen('x', { g: 20 }) + '</button></div></div><p>' + esc(df.i) + '</p>'
    + ts.map((t) => '<button class="omB need" data-o="task" data-k="' + esc(t.key) + '">' + zeichen(aufgabeZ(t.act), { kl: 'kz' }) + '<span>' + esc(t.line) + '</span></button>').join('')
    + acts.map(([a, txt, on, warum]) => /* warum: Grund einer Sperre, steht sichtbar im Knopf */ a === '_h' ? '<div class="omSec">' + esc(txt) + '</div>' : '<button class="omB" data-o="' + a + '"' + (on ? '' : ' disabled') + '>' + zeichen(dingZ(a, txt), { kl: 'kz' }) + '<span>' + esc(txt) + (!on && warum ? '<small>' + esc(warum) + '</small>' : '') + '</span></button>').join('');
  objEl.hidden = false; document.body.classList.add('menue'); objPlace(); toastLage(); /* am Handy wartet eine offene Karte, bis das Menü zu ist */
};
// Handy: Das Menü ist ein Blatt am unteren Rand und liegt genau über der Schublade, damit immer nur eins vorn ist
const objBlatt = () => { const f = innerHeight, a = $('aside').getBoundingClientRect(), h = st.watch ? 0 : Math.round(f - a.top); objEl.style.left = objEl.style.top = ''; objEl.style.bottom = Math.round(innerHeight - f) + 'px'; objEl.style.minHeight = Math.max(0, h) + 'px'; objEl.style.maxHeight = Math.max(h, Math.round(innerHeight * 0.45)) + 'px'; };
const objPlace = () => {
  if (!objAt) return; if (mq.matches) { objBlatt(); return; } const rechts = vp.w - (vp.zs ? vp.zs + 44 : 0); /* nie unter das offene Blatt */ objEl.style.bottom = objEl.style.minHeight = objEl.style.maxHeight = '';
  const topMin = Math.round(Math.max(vp.h > 560 ? 64 : 8, ...['.top', '#suchBtn', '.chips'].map((s) => { const b = $(s); if (!b) return 0; const r = b.getBoundingClientRect(); return r.height > 1 && r.top < vp.h / 3 && getComputedStyle(b).visibility !== 'hidden' ? r.bottom + 8 : 0; })));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const w = objEl.offsetWidth || 240, h = objEl.offsetHeight || 120;
  if (!objAt.o) { const [sx, sy] = proj(...objAt.p); objEl.style.left = clamp(sx - w / 2, 8, rechts - w - 8) + 'px'; objEl.style.top = clamp(sy - h - 12, topMin, vp.h - h - 8) + 'px'; return; }
  const box = new THREE.Box3().setFromObject(objAt.o), p = new THREE.Vector3(); box.getCenter(p);
  let top = box.max.y, bot = box.min.y; if (objAt.k === 'fig') { p.set(chr.position.x, 0, chr.position.z); top = chr.position.y + CHRH * 1.08; bot = chr.position.y; } // Figur atmet: das Menü soll dabei ruhig stehen
  const [sx, syTop] = proj(p.x, top + 0.05, p.z), [, syBot] = proj(p.x, bot, p.z);
  const cy = (syTop + syBot) / 2, halfW = Math.max(44, Math.min(110, (syBot - syTop) * 0.65));
  let left = sx - w / 2, tp = syTop - h - 12;
  if (tp < topMin) { // oben kein Platz: daneben oder darunter statt auf das Objekt selbst
    if (sx + halfW + 14 + w <= rechts - 8) { left = sx + halfW + 14; tp = cy - h / 2; }
    else if (sx - halfW - 14 - w >= 8) { left = sx - halfW - 14 - w; tp = cy - h / 2; }
    else if (syBot + 14 + h <= vp.h - 8) { left = sx - w / 2; tp = syBot + 14; }
  }
  objEl.style.left = clamp(left, 8, rechts - w - 8) + 'px'; objEl.style.top = clamp(tp, topMin, vp.h - h - 8) + 'px';
};
const objOpen = (k, o) => { if (typeof pieZu === 'function') pieZu(); if (k === 'shed') einmalMerken('shed'); objAt = { k, o }; objRender(); };
const objClose = () => { if (typeof pieZu === 'function') pieZu(); objAt = null; objEl.hidden = true; document.body.classList.remove('menue'); toastLage(); };
// Zuschauen: Antippen zeigt nur Name und Beschreibung, ohne Handgriffe (Punkt 12). Der Hund bellt, die eigene Katze lässt sich streicheln.
const schauRender = () => {
  const df = objAt.t ? { t: objAt.t, i: objAt.i } : objDef(objAt.k); if (!df) { objClose(); return; }
  objEl.innerHTML = '<div class="omHead"><b>' + esc(df.t) + '</b><button class="omX" data-o="x" aria-label="Schließen">' + zeichen('x', { g: 20 }) + '</button></div>' + (df.i ? '<p>' + esc(df.i) + '</p>' : '');
  objEl.hidden = false; document.body.classList.add('menue'); objPlace(); toastLage();
};
const schauTipp = (h) => {
  const d = Math.floor(st.day);
  if (h.k === 'pflanze' || h.k === 'beet') {
    const c = h.ref, p = h.k === 'pflanze' && phaseOf(c, d), da = [...new Set(c.b.cells.map((q) => phaseOf(q, d)).filter(Boolean).map((q) => nmK(q.k)))];
    objAt = { k: 'schau', p: [c.x, c.b.h + 0.3, c.z], t: p ? nmK(p.k) : beetN(c.b), i: p ? beetN(c.b) + ': ' + MOODS[moodOf(c, d).k][0] + '.' : da.length ? 'Hier wächst: ' + da.join(', ') + '.' : 'Hier wächst gerade nichts.' };
  } else if (h.k === 'baum') {
    const w = waldById(h.ref), t = w || treeById(h.ref); if (!t) return false;
    objAt = { k: 'schau', p: [t.x, 2, t.z], t: w ? waldName(w.k) : treeName(t), i: w ? waldZeile(t, d) : TMOODLINE[treeMood(t, d).k] ? 'Er ' + TMOODLINE[treeMood(t, d).k] : 'Es geht ihm gut.' };
  } else if (h.k === 'deko') { openDekoObj(h.ref); return true; }
  else { objShow(h.ref); return true; }
  objRender(); return true;
};
// Tipp in den Garten: ein Objekt getroffen?
const objShow = (hit) => { const x = OBJX.find((q) => q.k === hit.k); if (x && x.tipp) { objClose(); x.tipp(); return; } if (x && x.auf) x.auf(); /* auf: was beim Antippen geschieht, etwa kommt ein Tier her */ objOpen(hit.k, hit.k === 'tonne' ? barrel : hit.o === heap2 ? heap2 : hit.o); };
const objTap = (sx, sy) => { if (st.lvl !== 'garden' || st.brush || st.gedit) return false; const hit = objPick(sx, sy); if (hit) { objShow(hit); return true; } const dh = typeof dekoPickAt === 'function' ? dekoPickAt(sx, sy) : null; if (dh) { openDekoObj(dh.k.slice(5)); return true; } if (objAt) { objClose(); return true; } return false; };
objEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-o]'); if (!b || b.disabled || !objAt) return; const a = b.dataset.o, k = objAt.k, d = Math.floor(st.day);
  if (a === 'x') { objClose(); return; }
  if (a === 'task') { const t = czTasksAll(d).find((x) => x.key === b.dataset.k); objClose(); if (!t) return; if (isCozy()) czRun(t); else CMD.task(t.key, t.t || t.line, t.b >= 0 ? BEDS[t.b].id : '', t.act); renderPanel(); return; }
  if (HEAPACT.includes(a)) { objClose(); heapTun(a); return; }
  if (a === 'comp' || a === 'water') { objClose(); toolSetz(a); return; }
  if (a === 'tank2') { objClose(); CMD.tank2(); toast(GARD.tank2 ? 'Die zweite Tonne steht. Sie fängt doppelt so viel Regen auf.' : 'Die zweite Tonne ist abgebaut.'); renderPanel(); return; }
  if (a === 'mow') { objClose(); if (startMow()) renderPanel(); return; }
  if (a === 'tree') { objClose(); treeChoose(); return; }
  if (a === 'scareNew') { objClose(); scarePlaceStart(); return; }
  if (a === 'bauen') { objClose(); ACT.bauen(); return; }
  if (OBJRUN[a]) { objClose(); OBJRUN[a](k); renderPanel(); return; }
  const x = OBJX.find((o) => o.k === k); if (x && x.run) { x.run(a); objRender(); }
});
