// Etappe F2 (docs/archiv/roadmap-bis-v0.45.md): echter Maßstab, mitwachsende Gärten, Pflanzabstand, eine Hundegröße. Sitzen auf Bank und Stuhl prüft f0.spec.js.
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

// Überlappungen im Grundriss: Beete, Bäume, Schuppen, Kompost, Teich und Möbel (Möbel auf der Terrasse zählen nur untereinander)
const PRUEFE = `(o) => {
  const G = o.GARD, [sw, sd] = o.shedHalb(), B = [];
  o.BEDS.forEach((b) => B.push(['Beet ' + b.id, b.x, b.z, b.w / 2, b.d / 2]));
  G.trees.forEach((t, i) => B.push(['Baum ' + i, t.x, t.z, 0.2, 0.2]));
  B.push(['Schuppen', G.shed.x, G.shed.z, sw, sd], ['Kompost', G.heap.x, G.heap.z, 0.4, 0.4]);
  if (G.heap2) B.push(['Kompost 2', G.heap2.x, G.heap2.z, 0.4, 0.4]);
  if (G.pond) { const [w, d] = { klein: [1.4, 1], mittel: [2, 1.4], gross: [2.6, 1.8] }[G.pond.size]; B.push(['Teich', G.pond.x, G.pond.z, w / 2, d / 2]); }
  const out = [], L = G.lawn;
  B.forEach((a, i) => {
    if (Math.abs(a[1]) + a[3] > L.w / 2 + 0.01 || Math.abs(a[2] + 0.2) + a[4] > L.d / 2 + 0.01) out.push(a[0] + ' ragt hinaus');
    B.slice(i + 1).forEach((b) => { if (Math.abs(a[1] - b[1]) < a[3] + b[3] - 0.01 && Math.abs(a[2] - b[2]) < a[4] + b[4] - 0.01) out.push(a[0] + ' / ' + b[0]); });
  });
  return out;
}`;

test('Echter Maßstab: Figur etwa 1,70 m, Schuppen und Krähe in echten Größen', async () => {
  const r = await rechner().evaluate(() => window.__api.tx((o) => ({ fig: o.CHRH * 210 / 240, S: o.SHEDSIZE.mittel, kraehe: o.BIRD.hashibuto.w, amsel: o.BIRD.amsel.w })));
  expect(r.fig).toBeGreaterThan(1.62); expect(r.fig).toBeLessThan(1.78);
  expect(r.S.w).toBeGreaterThan(2.5); expect(r.S.h).toBeGreaterThan(1.9);
  expect(r.kraehe).toBeLessThan(0.5); expect(r.amsel).toBeLessThan(0.3);
});

for (const reg of REGIONEN) {
  test('Startgarten ' + reg + ': größer, nichts überlappt', async () => {
    const r = await rechner({ region: reg }).evaluate(new Function('return window.__api.tx((o) => { if (o.REG === o.REGIONS.sued) { delete window.__testGarten; o.gardSet({ mass: 0, beds: [] }); } return { lawn: o.GARD.lawn, mass: o.GARD.mass, x: (' + PRUEFE + ')(o) }; });'));
    expect(r.x).toEqual([]); expect(r.mass).toBe(3); expect(r.lawn.w).toBeGreaterThanOrEqual(13); expect(r.lawn.d).toBeGreaterThanOrEqual(8);
  });
}

test('Alter Garten wächst einmal mit: Beete bleiben gleich groß, nichts überlappt, danach bleibt er stehen', async () => {
  const r = await rechner().evaluate(new Function(`return window.__api.tx((o) => {
    const alt = JSON.parse(JSON.stringify(window.__testGarten));
    alt.pond = { x: -1.2, z: 1.7, size: 'mittel', kind: 'natur', y: 2026, d: 100, ky: 2026, kd: 100 }; alt.deko = [{ id: 'b', k: 'holzbank', x: 3.15, z: 1.85, r: 0 }];
    const f = ${PRUEFE}, a = JSON.parse(JSON.stringify(o.gardSet(alt))), x = f(o), n = o.BEDS.map((b) => [b.id, b.nx, b.nz]), b = JSON.parse(JSON.stringify(o.gardSet(a)));
    const zahl = (B) => (B.rows ? [B.id, B.rows[0].length, B.rows.length] : [B.id, B.nx, B.nz]);
    return { x, lawn: a.lawn, mass: a.mass, alt: alt.beds.map(zahl), n, a, b, deko: a.deko.length };
  });`));
  expect(r.x).toEqual([]); expect(r.lawn).toEqual({ w: 14, d: 9 }); expect(r.mass).toBe(3);
  expect(r.n).toEqual(r.alt); expect(r.deko).toBe(1);
  expect(r.b.beds.map((b) => [b.x, b.z])).toEqual(r.a.beds.map((b) => [b.x, b.z])); expect(r.b.lawn).toEqual(r.a.lawn);
});

test('Pflanzabstand: eng trägt mehr und zehrt mehr, weit umgekehrt; bleibt beim Speichern erhalten', async () => {
  const r = await rechner().evaluate(() => window.__api.tx((o) => {
    const c = o.cells.find((q) => q.plan.some((p) => p.k === 'C' || p.k === 'Z')), i = c.plan.findIndex((p) => ['C', 'Z'].includes(p.k)), p = c.plan[i], m = () => { o.runSim(); return [c.yf[i], c.ns[Math.min(360, p.m)]]; };
    const n = m(); p.ab = 'eng'; const e = m(), pk = o.unpackPlan(o.packPlan(c.plan))[i].ab; p.ab = 'weit'; const w = m(); delete p.ab; const n2 = m();
    return { n, e, w, n2, pk, ohne: o.packPlan([p])[0].length, falsch: o.unpackPlan([['S', 100, null, null, 'quatsch']])[0].ab };
  }));
  expect(r.e[0]).toBeGreaterThan(r.n[0]); expect(r.w[0]).toBeLessThan(r.n[0]);
  expect(r.e[1]).toBeLessThan(r.n[1]); expect(r.w[1]).toBeGreaterThan(r.n[1]);
  expect(r.n2).toEqual(r.n); expect(r.pk).toBe('eng'); expect(r.ohne).toBeLessThan(5); expect(r.falsch).toBeUndefined();
});

test('Hund: alte Spielstände mit Größe laden, die Größe fällt weg', async () => {
  const d = await rechner().evaluate(() => window.__api.tx((o) => o.sanDog({ n: 'Bello', fur: 'schwarz', size: 'gross', ears: 'steh' })));
  expect(d).toEqual({ n: 'Bello', fur: 'schwarz', ears: 'steh', tail: 'rute' });
});
