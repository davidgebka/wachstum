// ---------- Schuppen-Baukasten (Roadmap Phase 6.3): Dialog mit Vorschau ----------
// Aufgebaut wie das Charaktermenü: links eine drehende 3D-Vorschau, rechts Bereiche mit Wahlknöpfen.
// Jede Wahl gilt sofort, auch im Garten. Die Größe muss zum Platz passen (Beete, Bäume, Teich, Weg daneben).
const shedFits = (size) => {
  const S = SHEDSIZE[size], x0 = GARD.shed.x - S.w / 2 - 0.05, x1 = GARD.shed.x + S.w / 2 + 0.62, z0 = GARD.shed.z - S.d / 2 - 0.05, z1 = GARD.shed.z + S.d / 2 + 0.05;
  const hit = (cx, cz, hw, hd) => cx + hw > x0 && cx - hw < x1 && cz + hd > z0 && cz - hd < z1;
  if (BEDS.some((b) => hit(b.x, b.z, b.w / 2 + 0.04, b.d / 2 + 0.04))) return false;
  if (GARD.trees.some((t) => hit(t.x, t.z, 0.15, 0.15))) return false;
  if (GARD.pond) { const [w, d] = pondWD(); if (hit(GARD.pond.x, GARD.pond.z, w / 2 + 0.1, d / 2 + 0.1)) return false; }
  return [GARD.heap, GARD.heap2].every((h) => !h || !hit(h.x, h.z, 0.45, 0.45));
};
const KITTAB = [['form', 'Form'], ['dach', 'Dach'], ['tuer', 'Tür und Fenster'], ['farbe', 'Farben']];
const shedKitDialog = () => {
  let kit = JSON.parse(JSON.stringify(kitOf())), tab = 'form', R2 = null, raf = 0;
  const G = new THREE.Group(), sc = new THREE.Scene(), cam2 = new THREE.PerspectiveCamera(30, 250 / 220, 0.1, 30);
  sc.add(new THREE.HemisphereLight(0xffffff, 0xa89878, 0.62)); const dl = new THREE.DirectionalLight(0xfff3dc, 0.5); dl.position.set(2, 4, 3); sc.add(dl); sc.add(G);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), lam(0xb9d39a)); ground.rotation.x = -Math.PI / 2; sc.add(ground);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.8, 20), lam(0x3f5f68)); sc.add(tank);
  const redraw = () => { const r = shedBuild(G, kit); tank.position.set(r.W / 2 + 0.32, 0.4, 0.1); };
  const seg = (id, items, cur) => '<div class="cseg" id="' + id + '" role="group">' + items.map(([v, t]) => '<button data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + t + '</button>').join('') + '</div>';
  const row = (lab, k, items) => '<div class="chrRow"><span>' + lab + '</span><div class="chrOpts">' + items.map(([v, t, off]) => '<button class="chipb" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (kit[k] === v) + '"' + (off ? ' disabled title="' + esc(off) + '"' : '') + '>' + t + '</button>').join('') + '</div></div>';
  const cols = (lab, k) => '<div class="chrRow"><span>' + lab + '</span><div class="chrOpts">' + SHEDCOL[k].map((c, i) => { const v = c || ''; const show = c || (k === 'wall' ? (kit.wall === 'holz' ? '#c99f72' : kit.wall === 'blech' ? '#8f9aa0' : '#d8cfc0') : SHEDCOVER[kit.cover].c); return '<button class="sw" data-c="' + k + '" data-v="' + v + '" aria-pressed="' + ((kit.col[k] || '') === v) + '" aria-label="' + lab + ' ' + (c ? i : 'natur') + '" style="--c:' + show + '"></button>'; }).join('') + '</div></div>';
  const info = () => { const S = shedDim(kit), C = SHEDCOVER[kit.cover];
    return 'Gartenhaus ' + S.real + '. Das Dach fängt ' + S.area + ' m² Regen auf, bei ' + C.n + ' laufen ' + Math.round(C.run * 100) + ' % davon ab: ' + (S.area * C.run).toFixed(1).replace('.', ',') + ' Liter je Millimeter Regen für die Tonne.'
      + (kit.solar ? ' ' + kit.solar + (kit.solar === 1 ? ' Solarmodul' : ' Solarmodule') + (kit.roof === 'sattel' ? ' nach Osten und Westen.' : kit.roof === 'pult' ? ' nach Süden geneigt.' : ' aufgeständert nach Süden.') : ''); };
  const opts = (el) => {
    const box = el.querySelector('#kitOpts'); let h = '';
    if (tab === 'form') h = row('Größe', 'size', Object.entries(SHEDSIZE).map(([k, S]) => [k, S.n + ' · ' + S.real, !shedFits(k) && k !== kit.size ? 'Dafür ist neben dem Schuppen kein Platz' : ''])) + row('Wand', 'wall', Object.entries(SHEDWALL)) + row('Dachform', 'roof', Object.entries(SHEDROOF));
    if (tab === 'dach') h = row('Eindeckung', 'cover', Object.entries(SHEDCOVER).map(([k, C]) => [k, C.n])) + row('Solarmodule', 'solar', Array.from({ length: solarMax(kit) + 1 }, (_, i) => [i, i ? String(i) : 'keine']));
    if (tab === 'tuer') h = row('Tür', 'door', [['einfach', 'Einfache Tür'], ['doppel', 'Doppeltür']]) + row('Fenster', 'win', [['kein', 'Kein Fenster'], ['klein', 'Klein'], ['gross', 'Groß']]);
    if (tab === 'farbe') h = cols('Wand', 'wall') + cols('Dach', 'roof') + cols('Tür', 'door') + cols('Fensterrahmen', 'frame');
    box.innerHTML = h; el.querySelector('#kitInfo').textContent = info();
    box.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const k = b.dataset.k; kit[k] = k === 'solar' ? +b.dataset.v : b.dataset.v; kit = sanKit(kit); apply(el); }; });
    box.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { kit.col[b.dataset.c] = b.dataset.v || null; kit = sanKit(kit); apply(el); }; });
  };
  const apply = (el) => { CMD.shedKit(kit); redraw(); opts(el); };
  const loop = (t) => { if (!R2) return; const a = t / 6000; cam2.position.set(0.2 + Math.sin(a + 0.6) * 4.8, 2.4, Math.cos(a + 0.6) * 4.8); cam2.lookAt(0.2, 0.7, 0); R2.render(sc, cam2); raf = requestAnimationFrame(loop); };
  modal('<div class="kicker">Schuppen-Baukasten</div><h2 id="dlgT">Schuppen gestalten</h2>'
    + '<div class="chrEd"><div class="chrStage"><canvas id="shedPrev" width="500" height="440" aria-label="Vorschau des Schuppens"></canvas></div>'
    + '<div class="chrSet">' + seg('kitTabs', KITTAB, tab) + '<div id="kitOpts"></div></div></div>'
    + '<div class="note" id="kitInfo"></div><div class="note">Für die Tonne zählt die Grundfläche des Daches, nicht seine Neigung. Blech lässt fast alles ablaufen, Holzschindeln saugen etwas auf.</div>',
    (el) => {
      try { R2 = new THREE.WebGLRenderer({ canvas: el.querySelector('#shedPrev'), antialias: true, alpha: true }); R2.setPixelRatio(1); R2.setSize(250, 220, false); } catch (e) { R2 = null; }
      redraw(); opts(el); raf = requestAnimationFrame(loop);
      el.querySelectorAll('#kitTabs [data-v]').forEach((b) => { b.onclick = () => { tab = b.dataset.v; el.querySelectorAll('#kitTabs [data-v]').forEach((q) => q.setAttribute('aria-pressed', q === b)); opts(el); }; });
    },
    () => { cancelAnimationFrame(raf); shedFree(G); ground.geometry.dispose(); tank.geometry.dispose(); if (R2) { R2.dispose(); R2.forceContextLoss(); } R2 = null; });
  dlg.classList.add('wide');
};
ACT.shedKit = () => shedKitDialog();
OBJRUN.shedKit = () => shedKitDialog();
