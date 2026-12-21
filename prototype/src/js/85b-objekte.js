// ---------- Antippen im Garten: Komposthaufen, Regentonne und Schuppen öffnen ein kleines Menü am Objekt ----------
// Was das Modell schon kann, läuft über dieselben Wege wie die Aufgaben (czRun in Cozy, CMD.task in der Planung),
// damit beide Modi gleich rechnen. Weitere Objekte (Vogelscheuche …) hängen sich über OBJX an.
const objEl = $('#objMenu');
let objAt = null; // { k, o: Object3D, y }
const OBJRUN = {}; // weitere Knöpfe in den festen Menüs: Aktion → Funktion(k)
const OBJX = []; // weitere antippbare Objekte: { k, mesh: () => Object3D|null, title, info, acts }
const objCands = () => [[heap, 'heap'], [barrel, 'tonne'], [barrelTop, 'tonne'], [shedG, 'shed']]
  .concat(GARD.heap2 ? [[heap2, 'heap2']] : []).concat(GARD.tank2 ? [[barrel2, 'tonne'], [barrelTop2, 'tonne']] : [])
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
const objPick = (sx, sy, ohneTiere) => {
  const ndc = new THREE.Vector2(sx / vp.w * 2 - 1, -(sy / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam);
  let best = null; objCands().forEach(([o, k]) => { if (ohneTiere && /^(cat|dog|pcat)/.test(k)) return; const h = rayHit(rc, o); if (h && (!best || h.distance < best.d)) best = { d: h.distance, k, o }; });
  return best;
};
// Aufgaben, die gerade zu diesem Objekt gehören (Umsetzen, Tonne leeren, Riss flicken)
const OBJTASK = { heap: ['turn'], heap2: ['turn'], tonne: ['empty', 'mend'] };
const objTasks = (k, d) => (OBJTASK[k] ? czTasksAll(d).filter((t) => OBJTASK[k].includes(t.act)) : []);
const objDef = (k) => {
  const d = Math.floor(st.day), q = dI(d), cz = isCozy(), turned = ACTS.some((e) => e.t === 'turn' && (e.y || Y0) === st.year);
  if (k === 'heap' || k === 'heap2') {
    const raw = SIM.heap ? Math.round(SIM.heap.raw[q]) : 0, mat = Math.round(heapLeft(d));
    return { t: 'Komposthaufen', i: 'Reifer Kompost: ' + heapWord(d) + ' (' + mat + ' l). Noch in der Rotte: ' + raw + ' l.' + (turned ? ' In diesem Jahr schon umgesetzt.' : ''),
      a: [cz ? ['comp', 'Kompost auf ein Beet', mat > 0] : null, !turned ? ['turn', 'Umsetzen (die Rotte geht schneller)', true] : null].concat(typeof grassActs === 'function' ? grassActs(k) : []).filter(Boolean) };
  }
  if (k === 'tonne') {
    const v = Math.round(SIM.tank[q]), cap = Math.round(SIM.cap ? SIM.cap[q] : TANK);
    const nm1 = regLbl('tank', 'Regentonne'), nm2 = regLbl('tankPl', 'Regentonnen');
    const crk = regLbl('tankCrack', ' Die Tonne hat einen Frostriss.');
    const t2a = regLbl('tank2Add', 'Zweite Tonne aufstellen'), t2d = regLbl('tank2Del', 'Zweite Tonne abbauen');
    return { t: GARD.tank2 ? nm2 : nm1, i: tankWord(d)[0].toUpperCase() + tankWord(d).slice(1) + ': ' + v + ' von ' + cap + ' l.' + (GARD.crack ? crk : ''),
      a: [cz ? ['water', 'Gießkanne füllen', v > 5] : null, ['tank2', GARD.tank2 ? t2d : t2a, true]].filter(Boolean) };
  }
  if (k === 'shed') {
    const grp = (lbl, items) => { const f = items.filter(Boolean); return f.length ? [['_h', lbl]].concat(f) : []; };
    return { t: 'Schuppen', i: GARD.build ? buildLine(GARD.build) : 'Hier liegen Gießkanne, Kompostgabel, Mäher, Leiter und Saatgut.',
      a: [].concat(
        grp('Schuppen', [
          ['shedKit', GARD.build ? 'Baustelle ansehen' : 'Schuppen gestalten', true],
          GARD.build ? ['buildStop', 'Baustelle abbrechen', true] : null,
          ['shedUps', 'Ausbauen', true],
          ['shedMove', 'Schuppen umsetzen', !GARD.build],
          ['power', solarN() ? 'Strom und Akku' : 'Strom vom Dach', true],
          solarN() ? ['eve', 'Abend ansehen', true] : null
        ]),
        grp('Garten bauen', [
          GARD.trees.length < 6 ? ['tree', 'Obstbaum pflanzen', true] : null,
          !GARD.scare ? (GARD.ups && GARD.ups.bench && !(GARD.made && GARD.made.scare) ? ['craftScare', GARD.build && GARD.build.k === 'craft' && GARD.build.item === 'scare' ? 'Vogelscheuche entsteht' : 'Vogelscheuche an der Werkbank bauen', !GARD.build] : ['scareNew', GARD.made && GARD.made.scare ? 'Fertige Vogelscheuche aufstellen' : 'Vogelscheuche aufstellen', true]) : null,
          GARD.ups && GARD.ups.bench && !GARD.nest ? ['craftNest', GARD.build && GARD.build.k === 'craft' && GARD.build.item === 'nest' ? 'Nistkasten entsteht' : 'Nistkasten an der Werkbank bauen', !GARD.build] : null,
          !GARD.pond ? ['pondNew', 'Teich anlegen', true] : null,
          (GARD.hedges || []).length < 4 ? ['hedgeNew', 'Hecke pflanzen', true] : null,
          !GARD.bath ? ['bathNew', 'Wasserschale aufstellen', true] : null,
          typeof dekoDialog === 'function' ? ['deko', 'Deko aufstellen', true] : null
        ]),
        grp('Pflege & Extras', [
          cz && MEAD.mesh && !FIG.mow ? ['mow', 'Rasen mähen', true] : null
        ].concat(typeof shedActs === 'function' ? shedActs() : []))
      ) };
  }
  const x = OBJX.find((o) => o.k === k); return x ? x.def() : null;
};
const objRender = () => {
  if (!objAt) { objEl.hidden = true; return; }
  const df = objDef(objAt.k); if (!df) { objClose(); return; }
  const d = Math.floor(st.day), ts = objTasks(objAt.k, d);
  objEl.innerHTML = '<div class="omHead"><b>' + esc(df.t) + '</b><button class="omX" data-o="x" aria-label="Schließen">×</button></div><p>' + esc(df.i) + '</p>'
    + ts.map((t) => '<button class="omB need" data-o="task" data-k="' + esc(t.key) + '">' + esc(t.line) + '</button>').join('')
    + df.a.map(([a, txt, on]) => a === '_h' ? '<div class="omSec">' + esc(txt) + '</div>' : '<button class="omB" data-o="' + a + '"' + (on ? '' : ' disabled') + '>' + esc(txt) + '</button>').join('');
  objEl.hidden = false; objPlace();
};
const objPlace = () => {
  if (!objAt) return; const p = new THREE.Vector3(); new THREE.Box3().setFromObject(objAt.o).getCenter(p);
  const top = new THREE.Box3().setFromObject(objAt.o).max.y, [sx, sy] = proj(p.x, top + 0.05, p.z);
  const w = objEl.offsetWidth || 240, h = objEl.offsetHeight || 120;
  objEl.style.left = Math.max(8, Math.min(vp.w - w - 8, sx - w / 2)) + 'px'; objEl.style.top = Math.max(8, Math.min(vp.h - h - 8, sy - h - 12)) + 'px';
};
const objOpen = (k, o) => { objAt = { k, o }; objRender(); };
const objClose = () => { objAt = null; objEl.hidden = true; };
// Tipp in den Garten: ein Objekt getroffen?
const objShow = (hit) => objOpen(hit.k, hit.k === 'tonne' ? barrel : hit.o === heap2 ? heap2 : hit.o);
const objTap = (sx, sy) => { if (st.lvl !== 'garden' || st.brush || st.gedit) return false; const hit = objPick(sx, sy); if (hit) { objShow(hit); return true; } const dh = typeof dekoPickAt === 'function' ? dekoPickAt(sx, sy) : null; if (dh) { openDekoObj(dh.k.slice(5)); return true; } if (objAt) { objClose(); return true; } return false; };
objEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-o]'); if (!b || b.disabled || !objAt) return; const a = b.dataset.o, k = objAt.k, d = Math.floor(st.day);
  if (a === 'x') { objClose(); return; }
  if (a === 'task') { const t = czTasksAll(d).find((x) => x.key === b.dataset.k); objClose(); if (!t) return; if (isCozy()) czRun(t); else CMD.task(t.key, t.t || t.line, t.b >= 0 ? BEDS[t.b].id : '', t.act); renderPanel(); return; }
  if (a === 'turn') { objClose(); CMD.turnHeap(); if (isCozy()) figDo(heapSpot(), 'kneel', LINE.turn || sayV('done'), heart, 'turn'); toast('Umgesetzt: Der Haufen bekommt Luft, die Rotte geht schneller.'); renderPanel(); return; }
  if (a === 'comp' || a === 'water') { objClose(); toolArm = a; toolMark(); say(a === 'water' ? 'Welches Beet soll Wasser bekommen? Tippe darauf.' : 'Welches Beet bekommt Kompost? Tippe darauf.'); return; }
  if (a === 'tank2') { objClose(); CMD.tank2(); toast(GARD.tank2 ? 'Die zweite Tonne steht. Sie fängt doppelt so viel Regen auf.' : 'Die zweite Tonne ist abgebaut.'); renderPanel(); return; }
  if (a === 'mow') { objClose(); if (startMow()) renderPanel(); return; }
  if (a === 'tree') { objClose(); treeChoose(); return; }
  if (a === 'scareNew') { objClose(); scarePlaceStart(); return; }
  if (OBJRUN[a]) { objClose(); OBJRUN[a](k); renderPanel(); return; }
  const x = OBJX.find((o) => o.k === k); if (x && x.run) { x.run(a); objRender(); }
});
