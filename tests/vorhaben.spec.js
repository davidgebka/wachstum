// Vorhaben (Etappe M): Beim Zuschauen baut und stellt die Figur selbst um. Gerechnet, nur die Karte im Browser.
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { open, stufe } = require('./helpers');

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

test('Mithilfe: Vorschlag wartet auf eine Antwort; Ja baut, Später fragt wieder, Nein gilt für dieses Jahr; Teich, Nistkasten, Tiere und Schale lassen sich zurücknehmen', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const V = window.__api.vorh(), st = window.__st, G = () => V.garten(), o = {}, C = (a) => window.__api.cmd('vorhAntwort', a);
    const tage = (n) => { for (let i = 0; i < n && V.stand().now; i++) { st.day += 1; V.tick(); } return !V.stand().now; };
    st.hilf = true; st.day = 150; o.frage = V.frag('schale'); st.day = 155; V.tick(); o.wartet = !!V.stand().frage && !V.stand().now && !G().bath;
    C('spaeter'); o.spaeter = !V.stand().frage && V.stand().nein.schale == null; V.frag('schale'); C('nein'); o.nein = V.stand().nein.schale === st.year && !G().bath;
    V.frag('schale'); C('ja'); o.ja = tage(20) && !!G().bath && V.zurueck() && !G().bath;
    st.year += 1; st.day = 100; o.teich = V.start('teich') && tage(25) && !!G().pond && V.zurueck() && !G().pond;
    st.day = 20; o.nest = V.start('nest') && tage(20) && !!G().nest && V.zurueck() && !G().nest;
    o.tier = (st.day = 100, V.start('tier')) && tage(20) && G().build.k === 'stall' && V.zurueck() && !G().build;
    return o;
  });
  expect(r).toEqual({ frage: true, wartet: true, spaeter: true, nein: true, ja: true, teich: true, nest: true, tier: true });
});

test('Vorschlag als Karte: ein Tipp auf den Text antwortet nicht, „Ja“ baut; nach dem Zuschauen kommt der Bericht', async ({ page }) => {
  const errors = await open(page);
  await stufe(page, 'hilf'); await page.evaluate(() => { window.__st.day = 150; window.__api.vorh().frag('schale'); window.__api.tx((o) => o.refresh(true, false, true)); });
  const da = () => page.evaluate(() => { const V = window.__api.vorh().stand(); return [!!V.frage, !!V.now]; });
  await page.locator('.vorhK p').first().click(); expect(await da()).toEqual([true, false]);
  await page.click('[data-act=vorhJa]'); expect(await da()).toEqual([false, true]);
  await stufe(page, 'watch'); await page.evaluate(() => { const V = window.__api.vorh(); for (let i = 0; i < 20 && V.stand().now; i++) { window.__st.day += 1; V.tick(); } });
  await stufe(page, 'cozy'); await expect(page.locator('#away')).toContainText('Wasserschale'); await page.click('#away [data-vz]');
  expect(await page.evaluate(() => !window.__api.vorh().garten().bath)).toBe(true); expect(errors).toEqual([]);
});

test('Vorhaben überstehen Speichern und Laden; kaputte Angaben fallen weg', async () => {
  const page = rechner();
  await page.evaluate(() => { const V = window.__api.vorh(); window.__st.day = 150; V.frag('schale'); V.stand().log.push({ k: 'quatsch', x: 0, z: 0 }, { k: 'teich', x: 1, z: 1, y: 2026, d: 90, u: 1 }); window.__api.save(); });
  const s = await page.neuLaden(() => {}).evaluate(() => { const V = window.__api.vorh().stand(); return [V.frage.k, V.log.map((e) => e.k + e.u)]; });
  expect(s).toEqual(['schale', ['teich1']]);
});

test('Gebautes steht mit einem kleinen Bild im Tagebuch, das den Spielstand übersteht; nur die letzten acht bleiben', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => { for (let i = 0; i < 9; i++) window.__api.tx((o) => o.jourBau('Test ' + i, { x: 0, z: 0 })); });
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.jour().filter((j) => j.pic).map((j) => j.txt).join()))).toBe('Test 1,Test 2,Test 3,Test 4,Test 5,Test 6,Test 7,Test 8');
  expect(await page.evaluate(() => window.__api.tx((o) => Math.max(...o.jour().map((j) => (j.pic || '').length))))).toBeLessThan(40000);
  await page.reload(); await page.waitForFunction(() => window.__api);
  await page.evaluate(() => window.__api.tx((o) => o.jourOeffnen())); await expect(page.locator('.jlist img')).toHaveCount(8);
  await expect.poll(() => page.evaluate(() => document.querySelector('.jlist img').naturalWidth)).toBe(248);
  expect(errors).toEqual([]);
});

test('Pause bei Schnee auf der Bank statt unter dem Baum; Beet ohne Namen heißt nach seiner Bepflanzung', async () => {
  const page = rechner({ region: 'nyc' }), r = await page.evaluate(() => window.__E(`(() => {
    const wo = {}; for (const k of ['gelbebank', 'holzbank']) { GARD.deko = []; for (let x = -4; x < 4 && !wo[k]; x += 0.25) for (let z = -3; z < 3 && !wo[k]; z += 0.25) { GARD.deko = []; if (CMD.dekoAdd(k, x, z, 0) && seatOf(GARD.deko[0])) { wxNow.snow = 1; wo[k] = rastSpot(20).k; } } }
    const b = BEDS[0]; b.title = 'Eigenes Beet'; const n = beetN(b), q = beetQ(b); b.title = 'Mein Beet'; return [GARD.trees.length > 0, wo.gelbebank, wo.holzbank, n, q, beetN(b)]; })()`));
  expect(r).toEqual([true, 'bank', 'bank', 'Basilikum & Tomate', 'Beet „Basilikum & Tomate“', 'Mein Beet']);
});

test('Vorhaben (220): ein Jahr lang über alle Regionen bleibt kein angenommenes Vorhaben ohne Fortschritt oder Wartegrund liegen', async () => {
  const { REGIONEN } = require('./pruefregionen');
  const probleme = [];
  for (const reg of REGIONEN) {
    const page = rechner({ region: reg });
    const res = await page.evaluate(() => {
      const V = window.__api.vorh(), st = window.__st, out = [];
      st.hilf = true;
      st.day = 150;
      const fragOk = V.frag('schale');
      if (fragOk && V.stand().now) out.push('Pflöcke vor Ja gesetzt');
      if (fragOk) {
        window.__api.cmd('vorhAntwort', 'ja');
        let lastN = V.stand().now ? (V.stand().now.n || 0) : -1, still = 0;
        for (let i = 0; i < 365 && V.stand().now; i++) {
          st.day += 1;
          if (st.day > 365) { st.year += 1; st.day = 1; }
          V.tick();
          const cur = V.stand().now;
          if (!cur) break;
          if ((cur.n || 0) > lastN) { lastN = cur.n || 0; still = 0; }
          else if (!cur.wart) { still++; if (still > 2) { out.push('Hängt ohne v.wart an Tag ' + st.day); break; } }
          else still = 0;
        }
      }
      return out;
    });
    res.forEach((p) => probleme.push(reg + ': ' + p));
  }
  expect(probleme).toEqual([]);
});
