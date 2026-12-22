// Trefferprobe zum Antippen (Interface-Review A6): Was man sieht und genau trifft, gewinnt.
// Fester Spielstand und feste Kamera: Bäume über Beeten, Hund, Katze, Objekte.
// Die Wahrheit liefert ein zweites Bild: jede Szene-Komponente wird in einer eigenen Farbe (Farb-ID) mit
// derselben Kamera gezeichnet, Texturen nur, wo sie Deckkraft haben; das vorderste sichtbare Ding an der Stelle zählt.
// Verglichen wird mit hitAt (neu) und mit der früheren Reihenfolge (Tiere im großen Radius, Baum vor Beet, ...).
// Bilder nur, wenn TREFFER_BILDER auf einen Ordner zeigt.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { open } = require('./helpers');

// F9: Probe läuft in der aktiven Hybrid-Szene (papier/siebdruck; klassisch ist seit E15 archiviert).
const startTake = async (page) => {
  const errors = await open(page, { keepTour: true, path: 'index.html?stil=papier' });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=take]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__st.wAsk = 1; if (document.querySelector('#coachX')) document.querySelector('#coachX').click(); });
  return errors;
};

// fester Spielstand: ein dritter Baum, große Kronen, feste Kamera
const setup = async (page) => {
  await page.evaluate(() => {
    const A = window.__api, st = window.__st;
    st.day = 150; st.speed = 0; st.follow = false; st.snap = false;
    A.cmd('plantTree', 'kirsche', null, null, -2.6, 0.9);
    A.tx((o) => { o.GARD.trees.forEach((t) => { t.s.age = 12; }); o.treesRun && o.treesRun(); });
    window.__anim({ az: 45, el: 30 });
  });
  await page.waitForTimeout(900);
};

// die eigentliche Probe; läuft in einem Zug, damit sich zwischen Wahrheit und Tipp nichts bewegt
const probe = (page, bild) => page.evaluate((bild) => window.__api.tx((o) => {
  const { scene, R, cam, vp, BEDS, cells, TREES3, st } = o, T = THREE;
  const cozy = document.body.classList.contains('cozy');
  // Tiere an feste Orte setzen (ohne Bewegung)
  const tiere = [];
  if (cozy) { o.DOG.m.userData.w = 0.42; o.DOG.m.userData.h = 0.315; o.showFlat(o.DOG.m, -3.0, 0.004, 2.2, o.dogTexFor('sit0')); o.DOG.x = -3.0; o.DOG.z = 2.2; }
  { const b = BEDS[2]; o.CAT.who = o.CAT.who || 'willy'; o.showFlat(o.CAT.m, b.x + 0.5, b.h + 0.004, b.z + 0.1, o.catTex(o.CAT.who, 'sit0')); }
  // alles Getier ruht oder steht an festen Orten: Hund, Katze auf Beet III, Vögel auf Rasen und Beet, Schnecken und Marienkäfer auf Beeten
  const ruhe = new Set([o.CAT.m, o.DOG.m]);
  const sl = [[0, 5, 0.06], [1, 3, 0.0], [2, 8, -0.05], [0, 30, 0.05], [1, 12, 0.07], [2, 20, 0.0]];
  sl.forEach(([b, i, dx], n) => { const c = BEDS[b].cells[i % BEDS[b].cells.length], m = o.SLUGM[n]; m.userData.cell = c; m.userData.w = 0.12; m.userData.h = 0.047; o.showFlat(m, c.x + dx, c.b.h + 0.002, c.z, o.slugT[0]); ruhe.add(m); });
  [[0, -2.2, 1.7, 0.0, 'stand0'], [3, -4.0, 2.4, 0.0, 'peck0'], [5, BEDS[1].x + 0.2, BEDS[1].z + 0.15, BEDS[1].h, 'stand0'], [6, BEDS[2].x - 0.6, BEDS[2].z + 0.2, BEDS[2].h, 'peck0'], [2, 0.5, 1.4, 0.0, 'stand0']].forEach(([i, x, z, y, tex]) => { const B = o.BIRDS[i]; o.showFlat(B.m, x, y + 0.003, z, o.BIRDT[B.k + tex]); ruhe.add(B.m); });
  [[0, 0, 4], [1, 1, 10], [2, 2, 14], [3, 0, 40]].forEach(([n, b, i]) => { const c = BEDS[b].cells[i], m = o.LADY[n]; m.position.set(c.x + 0.03, c.b.h + 0.12, c.z + 0.02); m.visible = true; ruhe.add(m); });
  o.tapList().forEach(([m]) => { if (!ruhe.has(m)) m.visible = false; });
  if (o.KT && o.KT.an) o.KT.tick(0); // Papierkarten an die festen Orte nachziehen, sonst stehen Falter und Bienen dort, wo das Bild angehalten hat
  scene.updateMatrixWorld(true);
  const proj = (x, y, z) => o.proj(x, y, z);
  // ---------- Farb-ID-Bild ----------
  const owner = new Map(), setOwner = (obj, k) => obj.traverse((q) => owner.set(q, k));
  cells.forEach((c) => { setOwner(c.spr, 'bed:' + c.b.n); if (c.topm) setOwner(c.topm, 'bed:' + c.b.n); });
  BEDS.forEach((b) => { setOwner(b.top, 'bed:' + b.n); setOwner(b.box, 'bed:' + b.n); });
  Object.keys(TREES3).forEach((id) => { if (TREES3[id].fade > 0.5) setOwner(TREES3[id].g, 'tree:' + id); });
  o.objCands().forEach(([m, k]) => setOwner(m, 'obj:' + (k === 'fig' ? 'fig' : k)));
  o.tapList().forEach(([m]) => setOwner(m, 'tier'));
  if (o.KT && o.KT.an && o.KT.E) o.KT.E.forEach((e) => { if (e.cur && e.ins[e.cur]) setOwner(e.ins[e.cur].g, 'tier'); });
  const names = ['none'], idOf = (k) => { let i = names.indexOf(k); if (i < 0) { names.push(k); i = names.length - 1; } return i; };
  const col = (i) => new T.Color((i * 53 % 251 + 1) / 255, (i * 97 % 241 + 1) / 255, (i * 29 % 239 + 1) / 255);
  const saved = [];
  scene.traverse((q) => {
    if (q.isLine || q.isPoints) { saved.push([q, 'vis', q.visible]); q.visible = false; return; }
    if (!(q.isMesh || q.isSprite)) return;
    const mats = Array.isArray(q.material) ? q.material : [q.material], k = owner.get(q);
    const mk = (m) => {
      if (!k && (m.transparent || m.opacity < 1) && !m.alphaTest) return null; // Schatten, Dunst: verdecken nichts
      const tex = m.map && (m.transparent || m.alphaTest > 0) ? m.map : null;
      const c = col(idOf(k || 'ander')), M = q.isSprite ? new T.SpriteMaterial({ color: c, map: tex, alphaTest: tex ? Math.max(0.157, m.alphaTest || 0) : 0 }) : new T.MeshBasicMaterial({ color: c, map: tex, alphaTest: tex ? Math.max(0.157, m.alphaTest || 0) : 0, side: m.side });
      if (tex) M.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D( map, vUv ).a;'); };
      return M;
    };
    const nm = mats.map(mk);
    if (nm.every((m) => !m)) { saved.push([q, 'vis', q.visible]); q.visible = false; return; }
    saved.push([q, 'mat', q.material]); q.material = Array.isArray(q.material) ? nm.map((m, i) => m || new T.MeshBasicMaterial({ visible: false })) : nm[0];
  });
  const rt = new T.WebGLRenderTarget(Math.round(vp.w), Math.round(vp.h)), oc = new T.Color(), oa = R.getClearAlpha(), bg = scene.background, fog = scene.fog;
  R.getClearColor(oc); scene.background = null; scene.fog = null; R.setClearColor(0x000000, 1); R.setRenderTarget(rt); R.render(scene, cam);
  const buf = new Uint8Array(rt.width * rt.height * 4); R.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, buf);
  R.setRenderTarget(null); R.setClearColor(oc, oa); scene.background = bg; scene.fog = fog; rt.dispose();
  saved.forEach(([q, w, v]) => { if (w === 'vis') q.visible = v; else { (Array.isArray(q.material) ? q.material : [q.material]).forEach((m) => m.dispose()); q.material = v; } });
  if (window.__idDump) { const cv = document.createElement('canvas'); cv.width = rt.width; cv.height = rt.height; const g = cv.getContext('2d'), im = g.createImageData(rt.width, rt.height); for (let y = 0; y < rt.height; y++) for (let x = 0; x < rt.width; x++) { const a = ((rt.height - 1 - y) * rt.width + x) * 4, b = (y * rt.width + x) * 4; im.data[b] = buf[a]; im.data[b + 1] = buf[a + 1]; im.data[b + 2] = buf[a + 2]; im.data[b + 3] = 255; } g.putImageData(im, 0, 0); window.__idUrl = cv.toDataURL(); window.__idNames = names; }
  const enc = (v) => (R.outputEncoding === T.sRGBEncoding ? (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) : v); // Ausgabe der Palette je nach Kodierung
  const pal = names.map((_, i) => { const c = col(i); return [Math.round(enc(c.r) * 255), Math.round(enc(c.g) * 255), Math.round(enc(c.b) * 255)]; });
  const truth = (x, y) => {
    const px = Math.round(x), py = Math.round(vp.h - 1 - y); if (px < 0 || py < 0 || px >= rt.width || py >= rt.height) return 'aus';
    const j = (py * rt.width + px) * 4, r = buf[j], g = buf[j + 1], b = buf[j + 2]; if (!r && !g && !b) return 'none';
    let best = 'none', bd = 1e9; pal.forEach((p, i) => { if (!i) return; const d = Math.abs(p[0] - r) + Math.abs(p[1] - g) + Math.abs(p[2] - b); if (d < bd) { bd = d; best = names[i]; } });
    return bd < 12 ? best : 'none';
  };
  // ---------- Tippstellen ----------
  const pts = [];
  cells.forEach((c) => { const [x, y] = proj(c.x, c.b.h + 0.08, c.z); pts.push({ x, y, g: 'beet' }); });
  const boxPts = (obj, g, n) => { const b = new T.Box3().setFromObject(obj), cs = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) cs.push(proj(x, y, z)); const x0 = Math.min(...cs.map((c) => c[0])), x1 = Math.max(...cs.map((c) => c[0])), y0 = Math.min(...cs.map((c) => c[1])), y1 = Math.max(...cs.map((c) => c[1])); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pts.push({ x: x0 + (x1 - x0) * (i + 0.5) / n, y: y0 + (y1 - y0) * (j + 0.5) / n, g }); };
  Object.keys(TREES3).forEach((id) => boxPts(TREES3[id].g, 'baum', 6));
  o.tapList().forEach(([m]) => boxPts(m, 'tier', (m.isSprite ? m.scale.x : m.userData.w) * o.curPPM() < 14 ? 1 : 4));
  o.objCands().forEach(([m]) => boxPts(m, 'obj', 4));
  // ---------- Vergleich ----------
  const sameOwner = (h) => (!h ? 'none' : h.k === 'pflanze' || h.k === 'beet' ? 'bed:' + h.ref.b.n : h.k === 'baum' ? 'tree:' + h.ref : h.k === 'tier' ? 'tier' : h.k === 'figur' ? 'obj:fig' : 'obj:' + h.ref.k);
  // frühere Reihenfolge: Tiere im großen Radius, dann Baum (Garten: vor Beeten), Pflanze/Beet, Objekte
  const alt = (x, y) => {
    const ppm = o.curPPM(); let best = null, bd = 1e9;
    o.tapList().forEach(([m, cy, size]) => { const p = m.position, [px, py] = proj(p.x, p.y + cy + (m.userData.h || 0) * 0.35, p.z), r = Math.max(16, size * ppm * 0.6), d = Math.hypot(px - x, py - y); if (d < r && d < bd) { bd = d; best = 1; } });
    if (best) return 'tier';
    const c = o.pick(x, y), tp = !st.brush && (st.lvl === 'garden' || !c) ? o.pickTree(x, y) : null;
    if (tp) return 'tree:' + tp.id;
    if (!c && st.lvl === 'garden') { const h = o.objPick(x, y); if (h) return /^(cat|dog|pcat)/.test(h.k) ? 'tier' : 'obj:' + h.k; }
    return c ? 'bed:' + c.b.n : 'none';
  };
  const res = { n: 0, neu: 0, alt: 0, beet: [0, 0, 0], miss: [], missAlt: 0, gruppen: {}, punkte: [] };
  pts.forEach((p) => {
    const t = truth(p.x, p.y); if (t === 'none' || t === 'aus' || t === 'ander') return;
    const h = o.hitAt(p.x, p.y), a = sameOwner(h), b = alt(p.x, p.y), ok = a === t, okAlt = b === t, G = (res.gruppen[p.g] = res.gruppen[p.g] || [0, 0, 0]);
    res.n++; res.neu += ok; res.alt += okAlt; G[0]++; G[1] += ok; G[2] += okAlt;
    if (p.g === 'beet') { res.beet[0]++; res.beet[1] += ok; res.beet[2] += okAlt; }
    if (!ok) res.miss.push({ g: p.g, truth: t, hit: a, alt: b, x: Math.round(p.x), y: Math.round(p.y) });
    res.punkte.push({ x: p.x, y: p.y, ok });
  });
  // ---------- Bild mit Tippstellen ----------
  if (bild) {
    R.setClearColor(0x000000, 0); R.render(scene, cam);
    document.querySelectorAll('.trMark').forEach((e) => e.remove());
    const r = document.querySelector('#gl').getBoundingClientRect();
    res.punkte.forEach((p) => { const d = document.createElement('div'); d.className = 'trMark'; d.style.cssText = 'position:fixed;z-index:99;pointer-events:none;width:7px;height:7px;border-radius:4px;margin:-3px 0 0 -3px;border:1px solid #fff;background:' + (p.ok ? '#18a84a' : '#e02020') + ';left:' + (r.left + p.x) + 'px;top:' + (r.top + p.y) + 'px'; document.body.appendChild(d); });
  }
  delete res.punkte;
  return res;
}), bild);

const stufen = [['Planen', async (page) => open(page)], ['Gärtnern', startTake]];
for (const [name, start] of stufen) {
  test('Trefferprobe ' + name + ': genauer Treffer gewinnt, mindestens 90 %', async ({ page }) => {
    // die Schleife hält an, damit sich nichts zwischen Wahrheit und Tipp bewegt; die Karte der Probe bleibt stehen
    const errors = await start(page);
    await setup(page);
    await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
    await page.waitForTimeout(200);
    const bild = !!process.env.TREFFER_BILDER;
    if (bild) await page.evaluate(() => { window.__idDump = true; });
    const r = await probe(page, bild);
    if (bild) { const u = await page.evaluate(() => window.__idUrl), d = process.env.TREFFER_BILDER; fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(d + '/treffer-id-' + name.toLowerCase().replace('ä', 'ae') + '.png', Buffer.from(u.split(',')[1], 'base64')); }
    if (bild) { fs.mkdirSync(process.env.TREFFER_BILDER, { recursive: true }); await page.locator('#stage').screenshot({ path: process.env.TREFFER_BILDER + '/treffer-' + name.toLowerCase().replace('ä', 'ae') + '.png' }); }
    const q = (a, b) => (b ? Math.round(a / b * 1000) / 10 : 100);
    console.log(name + ': neu ' + r.neu + '/' + r.n + ' = ' + q(r.neu, r.n) + ' %, früher ' + r.alt + '/' + r.n + ' = ' + q(r.alt, r.n) + ' %; Beete neu ' + r.beet[1] + '/' + r.beet[0] + ' (' + q(r.beet[1], r.beet[0]) + ' %), früher ' + r.beet[2] + '/' + r.beet[0] + ' (' + q(r.beet[2], r.beet[0]) + ' %)');
    console.log(name + ' Gruppen [n, neu, früher]: ' + JSON.stringify(r.gruppen));
    console.log(name + ' Fehltreffer: ' + JSON.stringify(r.miss));
    expect(r.n).toBeGreaterThan(100);
    expect(r.neu / r.n).toBeGreaterThanOrEqual(0.9);
    expect(r.beet[1] / r.beet[0]).toBeGreaterThanOrEqual(0.9);
    expect(r.neu).toBeGreaterThan(r.alt);
    expect(errors).toEqual([]);
  });
}

// Regel 3: ein Tier außerhalb seiner Fläche zählt nur, wenn sonst nichts getroffen ist
test('Tier: großer Radius nur als Rückfall, genauer Treffer vorne', async ({ page }) => {
  const errors = await open(page);
  await setup(page);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await page.waitForTimeout(200);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const B = o.BIRDS[0], b = o.BEDS[2], c = b.cells[8], ppm = o.curPPM();
    o.tapList().forEach(([m]) => { m.visible = false; });
    o.scene.updateMatrixWorld(true); // die Bildschleife steht: Lage aller Körper vor der Suche selbst nachziehen
    // Amsel auf freiem Rasen (Stelle gesucht: ringsum nichts), knapp neben ihrer Fläche: Rückfall, weil dort nichts anderes ist
    let sp = null;
    for (let x = -4; x <= 4 && !sp; x += 0.25) for (let z = -1.5; z <= 2.6 && !sp; z += 0.25) { const [px, py] = o.proj(x, 0.1, z); let frei = true; for (let dx = -20; dx <= 80; dx += 10) for (let dy = -25; dy <= 10; dy += 10) if (o.hitAt(px + dx, py + dy)) frei = false; if (frei) sp = [x, z]; }
    if (!sp) return { kein: true };
    o.showFlat(B.m, sp[0], 0.003, sp[1], o.BIRDT[B.k + 'stand0']); o.scene.updateMatrixWorld(true);
    const [bx, by] = o.proj(sp[0], 0.1, sp[1]), w = B.m.userData.w * ppm;
    const mitte = o.hitAt(bx, by), daneben = o.hitAt(bx + w / 2 + 5, by), fern = o.hitAt(bx + w / 2 + 60, by);
    // dieselbe Amsel über einem Beetfeld, Tipp 14 px daneben auf dem Beet: das Beet gewinnt
    o.showFlat(B.m, c.x, c.b.h + 0.003, c.z, o.BIRDT[B.k + 'stand0']); o.scene.updateMatrixWorld(true);
    const [cx, cy] = o.proj(c.x + 0.0, c.b.h + 0.05, c.z), w2 = B.m.userData.w * ppm;
    const aufBeet = o.hitAt(cx + w2 / 2 + 14, cy + 8);
    return { mitte: mitte && mitte.k, daneben: daneben && daneben.k, fern: fern && fern.k, aufBeet: aufBeet && aufBeet.k };
  }));
  expect(r.kein).toBeUndefined();
  expect(r.mitte).toBe('tier');
  expect(r.daneben).toBe('tier');
  expect(r.fern).toBeNull();
  expect(['beet', 'pflanze']).toContain(r.aufBeet);
  expect(errors).toEqual([]);
});

// C8: Doppeltipp zur Zellenwahl in Planen auf dem Handy: kein Browser-Zoom, zwei Tipps in 350 ms wählen die Zelle
test.describe('Handy', () => {
  test.use({ viewport: { width: 412, height: 839 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.6 });
  test('C8: Doppeltipp wählt die Zelle und löst keinen Browser-Zoom aus', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => { window.__st.az = 45; window.__api.focus(0, 12); }); // von Norden ist Feld 30 frei zu sehen
    await page.waitForTimeout(1200);
    // die Fläche der Szene nimmt Berührungen selbst entgegen (kein Doppeltipp-Zoom, kein Scrollen)
    const ta = await page.evaluate(() => { const o = []; for (let e = document.querySelector('#gl'); e; e = e.parentElement) o.push(getComputedStyle(e).touchAction); return o; });
    expect(ta).toContain('none');
    const xy = await page.evaluate(() => window.__api.cellXY(30));
    await page.evaluate(() => { window.__st.sel = 0; });
    const lvl0 = await page.evaluate(() => window.__st.lvl);
    await Promise.all([page.touchscreen.tap(xy.x, xy.y), page.touchscreen.tap(xy.x, xy.y)]); // dicht hintereinander, auch wenn der Rechner ausgelastet ist
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({ lvl: window.__st.lvl, sel: window.__st.sel, scale: window.visualViewport.scale }));
    expect(lvl0).toBe('bed');
    expect(r.scale).toBe(1);
    expect(r.lvl).toBe('plant');
    expect(r.sel).toBe(30);
    expect(errors).toEqual([]);
  });
});
