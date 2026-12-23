// Vorhaben (Etappe M): Beim Zuschauen baut und stellt die Figur selbst um. Gerechnet, ohne Browser.
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');

test('Vorhaben: Bank aus dem Schatten, neues Beet, zweiter Speicher: fertig nach den Arbeitstagen, zurück am alten Platz, dieses Jahr nicht noch einmal', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const V = window.__api.vorh(), st = window.__st, G = () => V.garten(), o = {};
    const arbeite = () => { for (let i = 0; i < 20 && V.stand().now; i++) { st.day += 1; V.tick(); } return !V.stand().now; };
    const T = G().trees[1]; st.day = 160; // unter der Zwetschge ist es schattig
    G().deko = [{ id: 'b1', k: 'gelbebank', x: T.x, z: T.z - 0.6, r: 0 }];
    o.grund = V.start('bank'); const b = () => G().deko.find((q) => q.id === 'b1'), alt = [b().x, b().z];
    o.fertig = arbeite(); o.weit = Math.hypot(b().x - alt[0], b().z - alt[1]); o.ruhe = V.stand().ruhe - (st.year * 365 + Math.floor(st.day));
    o.zurueck = V.zurueck(); o.gleich = b().x === alt[0] && b().z === alt[1]; o.nein = V.stand().nein.bank === st.year;
    // Jahr mit leerem Speicher: der zweite kommt dazu
    st.day = 250; o.speicher = V.start('wasser') && arbeite() && G().tank2 === true; o.speicherWeg = V.zurueck() && !G().tank2;
    return o;
  });
  expect(r.weit).toBeGreaterThan(0.5); expect(r.ruhe).toBeGreaterThanOrEqual(20); delete r.weit; delete r.ruhe;
  expect(r).toEqual({ grund: true, fertig: true, zurueck: true, gleich: true, nein: true, speicher: true, speicherWeg: true });
});

test('Vorhaben: der Kompost kommt den Beeten näher, bleibt am Rand und liegt nach dem Zurücknehmen am alten Platz', async () => {
  const page = rechner({ region: 'jp' });
  const r = await page.evaluate(() => {
    const V = window.__api.vorh(), st = window.__st, G = () => V.garten(), wo = () => G().heap.x + '|' + G().heap.z, weit = () => G().beds.reduce((s, b) => s + Math.hypot(b.x - G().heap.x, b.z - G().heap.z), 0);
    st.day = 160; const h0 = wo(), w0 = weit(), an = V.start('kompost'); for (let i = 0; i < 20 && V.stand().now; i++) { st.day += 1; V.tick(); }
    const naeher = weit() < 0.7 * w0, rand = G().lawn.d / 2 - Math.abs(G().heap.z + 0.2) < 1.4; return { an, naeher, rand, zurueck: V.zurueck() && wo() === h0 };
  });
  expect(r).toEqual({ an: true, naeher: true, rand: true, zurueck: true });
});

test('Vorhaben: ein neues Beet liegt nur auf freiem Boden, stört kein anderes und lässt sich leer zurücknehmen, bepflanzt nicht', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const V = window.__api.vorh(), st = window.__st, G = () => V.garten(), o = {}; st.day = 150;
    window.__api.tx((x) => { x.cells.forEach((c) => { if (!c.plan.some((p) => p.a <= 150 && p.e > 200)) window.__api.cmd('plant', c.k, 'S', 'now'); }); });
    const n = G().beds.length; o.start = V.start('beet'); if (!o.start) return o;
    for (let i = 0; i < 20 && V.stand().now; i++) { st.day += 1; V.tick(); }
    o.mehr = G().beds.length - n; const s = G().beds[n];
    o.ueber = G().beds.some((b, i) => i !== n && Math.abs(b.x - s.x) < (b.nx + s.nx) * 0.15 && Math.abs(b.z - s.z) < (b.nz + s.nz) * 0.15);
    window.__api.tx((x) => { window.__neu = x.cells.filter((c) => c.b.id === s.id)[0].k; }); window.__api.cmd('plant', window.__neu, 'S', 'now'); o.voll = V.zurueck();
    window.__api.cmd('plant', window.__neu, '.', 'now'); o.leer = V.zurueck(); o.ende = G().beds.length - n; return o;
  });
  expect(r).toEqual({ start: true, mehr: 1, ueber: false, voll: false, leer: true, ende: 0 });
});
