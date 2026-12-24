// Etappe F6 (docs/archiv/roadmap-bis-v0.45.md): Unkraut
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { open } = require('./helpers');
const { REGIONEN, jeRegion } = require('./pruefregionen');

for (const reg of REGIONEN) test('F6 Unkraut ' + reg + ': nie rückwirkend, kostet nur an gelebten Tagen, Jäten und Mulch helfen, ein sauberes Jahr zahlt sich aus', async () => {
  const r = await rechner({ region: reg }).evaluate(() => window.__api.tx((o) => {
    const sum = () => o.cells.reduce((a, c) => a + (c.yf || []).reduce((t, v) => t + v, 0), 0), mittel = (d) => o.BEDS.reduce((s, b) => s + o.ukBeet(b, d), 0) / o.BEDS.length, y = o.st.year, tag = Math.floor(o.st.day), out = {};
    out.seit = [o.GARD.unkraut.y === y, o.GARD.unkraut.d === tag]; out.vorher = mittel(tag - 5);
    // Vergleichswerte ganz ohne Unkraut am selben Tag: unter Glas hängt der Ertrag auch daran, bis wann bestäubt wurde
    const ohne = (d) => { o.GARD.unkraut = { y, d: 999 }; o.st.day = d; o.runSim(); return sum(); }; out.start = ohne(80); out.ende = ohne(365);
    o.GARD.unkraut = { y, d: 80 }; o.st.day = 80; o.runSim(); out.vorschau = sum(); out.sichtbar = mittel(220); // die Vorschau zeigt den Bewuchs, rechnet ihn aber nicht als Verlust
    o.st.day = 365; o.runSim(); out.nie = sum(); out.wild = mittel(240); out.aufgabe = o.BEDS.filter((b) => o.ukTask(b, 240)).length;
    o.ukJahr(); out.bankWild = Math.max(...o.BEDS.map((b) => o.ukBank(b))); o.GARD.unkraut = { y, d: 80 };
    const n = o.ACTS.length; for (let d = 100; d < 320; d += 21) o.BEDS.forEach((b) => o.ACTS.push({ t: 'weed', b: b.id, d, y })); o.runSim(); out.gejaetet = sum(); out.sauber = mittel(240); o.ukJahr(); out.bankSauber = Math.max(...o.BEDS.map((b) => o.ukBank(b)));
    o.ACTS.length = n; o.GARD.unkraut = { y, d: 80 }; for (let d = 100; d < 320; d += 28) o.BEDS.forEach((b) => o.ACTS.push({ t: 'gmulch', b: b.id, d, y, l: 10 })); o.runSim(); out.mulch = mittel(240); o.ACTS.length = n;
    return out;
  }));
  expect(r.seit).toEqual([true, true]); expect(r.vorher).toBe(0);
  expect(r.vorschau).toBeCloseTo(r.start, 6); expect(r.sichtbar).toBeGreaterThan(0.2);
  expect(r.nie).toBeLessThan(r.ende * 0.95); expect(r.gejaetet).toBeGreaterThan(r.ende * 0.95); expect(r.gejaetet).toBeGreaterThan(r.nie);
  expect(r.wild).toBeGreaterThan(0.35); expect(r.aufgabe).toBeGreaterThan(0); expect(r.sauber).toBeLessThan(r.wild * 0.7); expect(r.mulch).toBeLessThan(r.wild * 0.6);
  expect(r.bankSauber).toBeLessThan(1); expect(r.bankWild).toBeGreaterThan(r.bankSauber);
});

test('F6 Unkraut im Spiel: Büschel stehen im Beet, die Aufgabe meldet sich, „Jäten“ räumt sie weg und bleibt nach dem Laden eingetragen', async ({ page }) => {
  const errs = await open(page);
  const vor = await page.evaluate(() => window.__api.tx((o) => { o.GARD.unkraut = { y: o.st.year, d: 100 }; o.st.day = 200; o.runSim(); window.__api.uiMode('cozy'); const b = o.BEDS.slice().sort((x, y) => o.ukBeet(y, 200) - o.ukBeet(x, 200))[0]; window.__b = b.id; window.__api.focusBed(b.n, b.cells[0].k); return o.ukBeet(b, 200); }));
  expect(vor).toBeGreaterThan(0.3);
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.ukMeshes().reduce((s, m) => s + m.count, 0)))).toBeGreaterThan(20);
  const knopf = page.locator('[data-act="czAct"][data-t="weed"]'); await expect(knopf).toContainText('Jäten'); await knopf.click();
  await expect(knopf).toContainText('Gejätet');
  const nach = await page.evaluate(() => window.__api.tx((o) => [o.ukBeet(o.BEDS.find((b) => b.id === window.__b), 200), o.ACTS.filter((e) => e.t === 'weed').length]));
  expect(nach[0]).toBeLessThan(0.05); expect(nach[1]).toBe(1); expect(errs).toEqual([]);
});

test('F6 Kompost: Umsetzen und die richtige Mischung bringen mehr, zu viel Gras fault, Trockenheit bremst, Wasser hilft, alte Stände laufen weiter', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => window.__api.tx((o) => {
    const y = o.st.year, n = o.ACTS.length, lauf = (f) => { o.ACTS.length = n; f((t, d, x) => o.ACTS.push(Object.assign({ t, b: 'heap', d, y }, x))); o.runSim(); return o.SIM.heap; }, reif = (H) => H.mat[300], tage = (a, b, s, f) => { for (let d = a; d < b; d += s) f(d); }, out = {};
    out.ohne = reif(lauf(() => {})); out.um = reif(lauf((p) => tage(75, 300, 45, (d) => p('turn', d))));
    const gras = (p) => tage(100, 280, 14, (d) => p('grass', d, { l: 40 })); let H = lauf(gras); out.gras = [H.mat[300] / (H.mat[300] + H.raw[300]), o.heapStand(200)[0], (o.heapTask(200) || {}).act];
    H = lauf((p) => { gras(p); tage(100, 280, 14, (d) => p('braun', d)); tage(110, 290, 45, (d) => p('turn', d)); }); out.misch = [H.mat[300] / (H.mat[300] + H.raw[300]), o.heapStand(200)[0]];
    H = lauf(() => {}); const f0 = H.feucht[202]; H = lauf((p) => p('kwasser', 200)); out.nass = [f0, H.feucht[202]];
    o.st.heap0 = [y, 200, 50]; H = lauf(() => {}); out.alt = [H.raw[1], H.mat[1], Number.isFinite(H.mat[366])]; o.st.heap0 = null;
    out.arten = Object.keys(o.KPART).map((k) => { o.GARD.kompArt = k; return reif(lauf(() => {})); }); return out;
  }));
  expect(r.um).toBeGreaterThan(r.ohne * 1.05);
  expect(r.gras[1]).toBe('faul'); expect(r.gras[2]).toBe('braun'); expect(r.misch[1]).not.toBe('faul'); expect(r.misch[0]).toBeGreaterThan(r.gras[0]);
  expect(r.nass[1]).toBeGreaterThan(r.nass[0] + 0.05); expect(Math.round(r.alt[0] / 10)).toBe(20); expect(Math.round(r.alt[1] / 10)).toBe(5); expect(r.alt[2]).toBe(true);
  expect(new Set(r.arten.map((v) => Math.round(v))).size).toBeGreaterThan(3);
});

test('F6 Wasser je Region: Ligurien fängt den Überlauf im Becken auf, Japan schöpft aus dem Bach, Süd bleibt bei Tonne und Leitung', async () => {
  const f = () => window.__api.tx((o) => {
    o.runSim(); const S = o.SIM, a = (x) => Array.from(x).slice(80, 366), out = { zweit: o.zweitW(), beck: S.beck ? [Math.max(...a(S.beck)), Math.min(...a(S.beck))] : null, tap: S.tap[366], von: S.from[366] };
    const q = o.beckenQ(); if (q) { const k = q.becken; q.becken = { kap: 0, offen: 0 }; o.runSim(); out.ohne = o.SIM.from[366]; q.becken = k; o.runSim(); } return out;
  });
  const [s, l, j] = await Promise.all(['sued', 'lig', 'jp'].map((region) => rechner({ region }).evaluate(f)));
  expect(s.beck).toBeNull(); expect(s.zweit).toBe('Leitungswasser');
  expect(j.beck).toBeNull(); expect(j.zweit).toBe('Bachwasser');
  expect(l.tap).toBe(0); expect(l.beck[0]).toBeLessThanOrEqual(350); expect(l.beck[0]).toBeGreaterThan(100); expect(l.beck[1]).toBeLessThan(60); expect(l.von).toBeGreaterThanOrEqual(l.ohne);
});

test('F6 Unkraut meldet sich nur, solange es wächst: im Winter keine Aufgabe', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => window.__api.tx((o) => { o.GARD.unkraut = { y: o.st.year, d: 80 }; o.st.day = 365; o.runSim(); const n = (d) => o.BEDS.filter((b) => o.ukTask(b, d)).length; return [n(230), n(345), o.ukBeet(o.BEDS[0], 345)]; }));
  expect(r[0]).toBeGreaterThan(0); expect(r[1]).toBe(0); expect(r[2]).toBeGreaterThan(0.35);
});

test('F6 Strom: Süden Solar nach Neigung und Ausrichtung, Ligurien ohne, Japan am Hausanschluss', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const A = window.__api, da = o.stromDa(), jahr = (solar, roof, rot) => { o.GARD.shed.rot = rot; A.cmd('shedKit', { roof, solar }); return o.pvFaktor().reduce((s, f, m) => s + f * o.pvmOf()[m] * [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m], 0); };
    const j = [jahr(2, 'pult', 0), jahr(2, 'pult', 90), jahr(2, 'flach', 0)], solar = o.solarN();
    A.cmd('ups', { pump: true, gefaelle: true }); A.cmd('power', Object.assign({ netz: 1 }, o.PWR0(), { on: { drip: true, pump: true, lights: true } }));
    return { art: o.stromArt(), da, j, solar, drip: o.dripOn(200), pump: o.pumpOn(200), licht: o.powOk('lights', 200), ups: Object.keys(o.UPS).filter(o.upFrei) };
  }));
  const s = await lies('sued'), l = await lies('lig'), j = await lies('jp');
  expect([s.art, l.art, j.art]).toEqual(['solar', 'ohne', 'netz']); expect([s.da, l.da, j.da]).toEqual([false, false, true]); expect([s.solar, l.solar, j.solar]).toEqual([2, 0, 0]);
  expect(Math.abs(s.j[2] - 1027)).toBeLessThan(15); // PVGIS für Ulm, 10° nach Süden
  expect(s.j[1]).toBeLessThan(s.j[0] * 0.92); // nach Osten gedreht weniger
  expect([l.drip, l.pump, l.licht]).toEqual([true, false, false]); expect([j.drip, j.pump, j.licht]).toEqual([true, true, true]);
  expect(l.ups).not.toContain('pump'); expect(l.ups).toContain('gefaelle'); expect(s.ups).not.toContain('gefaelle');
});

test('F6 Strom: alte Gärten behalten ihr Verhalten (Japan ohne Module bleibt aus, Ligurien wechselt auf Gefälle)', async () => {
  const alt = (region, solar) => rechner({ region }).evaluate((n) => window.__api.tx((o) => {
    const g = JSON.parse(JSON.stringify(o.GARD)); g.shed.kit = Object.assign({}, o.kitOf(), { solar: n }); g.ups = { pump: true, bench: true }; g.power = Object.assign(o.PWR0(), { on: { vork: true, drip: true, pump: true, fountain: true, lights: true, lamp: false } });
    const r = JSON.parse(JSON.stringify(o.gardSet(g))), z = o.gardSet(JSON.parse(JSON.stringify(r))); return { on: r.power && r.power.on, ups: r.ups, solar: r.shed.kit.solar, fest: JSON.stringify(r) === JSON.stringify(z) };
  }), solar);
  const a = await alt('jp', 0), b = await alt('jp', 2), c = await alt('lig', 2);
  expect(a.on.lights).toBe(false); expect(b.on.lights).toBe(true); expect(b.solar).toBe(0);
  expect(c.on).toBeUndefined(); expect(c.ups).toEqual({ bench: true, gefaelle: true }); expect([a.fest, b.fest, c.fest]).toEqual([true, true, true]);
});

for (const [region, seite] of jeRegion({ sued: ['O'], lig: ['N'], jp: ['O'], is: ['O'], nyc: ['O'] })) test('F6 Neues Land ' + region + ': erst ab Stufe Selbstversorger, vier Abschnitte Arbeit, danach größer und alles an seinem Platz', async () => {
  const r = await rechner({ speicher: { 'wachstum-profil': JSON.stringify({ v: 1, reg: region, st: {}, stufen: true }) } }).evaluate(() => window.__api.tx((o) => {
    const G = () => o.GARD, k = (x) => JSON.parse(JSON.stringify(x)), A = window.__api, s = window.__st, out = { vorher: o.landOffen(), gesperrt: A.cmd('land') };
    s.t0 = [s.year - 2, 100]; s.day = 150;
    // Abstände aller Dinge zum ersten Beet: Nach der Erweiterung sind sie dieselben
    const lage = () => { const b = G().beds[0], q = G().beds.concat(G().trees, [G().heap], o.amHaus() ? [] : [G().shed], (G().deko || []).filter((d) => !(d.y > 0))); return q.map((d) => [Math.round((d.x - b.x) * 100), Math.round((d.z - b.z) * 100)]); };
    const L0 = k(G().lawn), l0 = lage(), h0 = o.BEDS.map((b) => b.y0); out.offen = o.landOffen(); out.tage = [];
    for (let i = 0; i < 4; i++) { A.cmd('land'); out.tage.push(o.buildAt(G().build, 366).doneDay - s.day); if (i === 0) out.halb = o.buildAt(G().build, s.day + 1).done; o.buildFinish(); if (i < 3 && JSON.stringify(G().lawn) !== JSON.stringify(L0)) out.zufrueh = i; }
    const c = k(G()); o.gardSet(k(c)); o.buildGrid(); const v = o.shedVorn(), von = o.nearestFree(v.x, v.z), L = G().lawn, ziel = o.landDef().seite === 'O' ? [L.w / 2 - 1.5, -0.2] : [2, -0.2 - L.d / 2 + 1.8], q = o.nearestFree(...ziel), p = o.astar(von, q), e = p && p[p.length - 1];
    return Object.assign(out, { L0, L: k(L), da: Math.abs(Math.max(...l0.map((a, i) => Math.hypot(a[0] - lage()[i][0], a[1] - lage()[i][1])))) , h0, h: o.BEDS.map((b) => b.y0), fest: JSON.stringify(k(G())) === JSON.stringify(c), weg: e ? Math.hypot(e[0] - ziel[0], e[1] - ziel[1]) : 99, ende: o.landOffen(), n: G().land.n });
  }));
  expect(r.vorher).toBe(false); expect(r.gesperrt).toBeFalsy(); expect(r.offen).toBe(true); expect(r.halb).toBe(false); expect(r.zufrueh).toBeUndefined();
  r.tage.forEach((t) => expect(t).toBeGreaterThanOrEqual(2)); expect(r.n).toBe(4); expect(r.ende).toBe(false); expect(r.fest).toBe(true);
  expect(seite === 'O' ? [r.L.d, r.L.w > r.L0.w * 1.25] : [r.L.w, r.L.d > r.L0.d * 1.4]).toEqual([seite === 'O' ? r.L0.d : r.L0.w, true]);
  expect(r.da).toBeLessThanOrEqual(2); expect(r.h).toEqual(r.h0); expect(r.weg).toBeLessThan(0.6);
});

test('F6 Dritte Terrasse: Beete stehen oben auf eigener Höhe, Überschuss sickert zur mittleren Terrasse', async () => {
  const r = await rechner({ region: 'lig' }).evaluate(() => window.__api.tx((o) => {
    window.__st.t0 = [window.__st.year - 1, 100]; window.__st.day = 150; for (let i = 0; i < 4; i++) { window.__api.cmd('land'); o.buildFinish(); }
    const tr = o.terrasse(), g = JSON.parse(JSON.stringify(o.GARD)), b = g.beds[0], n = (id, z) => Object.assign({}, b, { id, x: 3.2, z });
    o.gardSet(Object.assign(g, { trees: [], beds: [n('I', tr.zN + 2), n('II', tr.z0 + 1.6), n('III', tr.zEdge + 1.2)] })); const B = o.BEDS;
    return { y: B.map((q) => q.y0), zu: B.map((q) => o.sickerZiel(q).map((z) => z.id)), ok: B.map((q) => o.gelBeet(q.x, q.z, q.w / 2, q.d / 2)), kante: o.gelBeet(3.2, tr.z0, 0.6, 0.45), ty: [tr.ty3, tr.ty, 0] };
  }));
  expect(r.y).toEqual(r.ty); expect(r.zu).toEqual([['II'], ['III'], []]); expect(r.ok).toEqual([true, true, true]); expect(r.kante).toBe(false);
});

for (const region of REGIONEN) test('F6 Rankhilfen ' + region + ': Klettersorten brauchen sie, sie schadet nie, zu spät aufgestellt hilft sie weniger', async () => {
  const r = await rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const y = o.st ? o.st.year : 2026, G0 = JSON.stringify(o.GARD), sorte = { T: '', U: '', H: '', W: '', B: 'k', Y: 't' }, out = {};
    Object.keys(sorte).forEach((k) => {
      const lauf = (rank) => { const g = JSON.parse(G0), gross = 'WYT'.includes(k); g.beds = [{ id: 'I', name: 'x', x: 0, z: 0, type: 'hoch', h: 0.3, nx: 4, nz: 3, cells: Array.from({ length: 12 }, (_, i) => (i === 5 || !gross ? [k, 0, [sorte[k] ? [k, 150, null, sorte[k]] : [k, 150]]] : ['.', 0, []])) }]; if (rank) g.beds[0].rank = rank; o.gardSet(g); o.neuRechnen(); return o.cells.reduce((s, c) => s + (c.yf[0] || 0), 0); };
      const ohne = lauf(null); out[k] = Object.fromEntries(Object.keys(o.RANKART).map((a) => [a, [lauf({ k: a, y, d: 100 }) / ohne, lauf({ k: a, y, d: 190 }) / ohne]]));
    });
    o.gardSet(JSON.parse(G0)); return { out, wirk: o.RANKART }; }));
  Object.entries(r.out).forEach(([k, A]) => Object.entries(A).forEach(([a, [frueh, spaet]]) => { const w = r.wirk[a].wirk[k] || 0, wo = region + ' ' + k + ' ' + a + ' ' + frueh.toFixed(2) + ' ' + spaet.toFixed(2);
    expect(spaet, wo).toBeGreaterThan(0.99); expect(frueh, wo).toBeGreaterThanOrEqual(spaet - 0.001); if (w >= 0.7) expect(frueh, wo).toBeGreaterThan('BY'.includes(k) ? 1.25 : 1.05); if (!w) expect(frueh, wo).toBeCloseTo(1, 5); }));
});

test('F6 Haltbar machen: Ligurien trocknet in der Sonne, Japan unter dem Vordach, Süddeutschland kocht ein und vergärt; Verbrauch, Regen, Jahreswechsel und Rezepte stimmen', async () => {
  const lauf = (region, id, k, d, regen) => rechner({ region }).evaluate(([id, k, d, regen]) => window.__api.tx((o) => {
    const st = window.__st, D = o.haltDef(id); if (!D) return null; for (let q = 1; q <= 366; q++) { o.WX.rain[q] = regen; o.WX.tmax[q] = D.kalt ? 8 : 28; }
    st.day = d; st.pick = [{ y: st.year, d: d - 1, b: 'I', k, kg: D.kg * 1.5 }]; const A = window.__api, eins = A.cmd('trocknen', id), zwei = A.cmd('trocknen', id); let n = 0;
    while (st.darre.length && n < 60) { n++; st.day++; if (st.day > 366) { st.year++; st.day = 1; } o.haltTick(); }
    return { eins, zwei, n, tage: D.tage, glas: st.glas[id] || 0, rcp: Object.keys(st.rcp) }; }), [id, k, d, regen]);
  const [sonne, nass, kaki, rettich, fremd, kraut, glas] = await Promise.all([lauf('lig', 'pomodori', 'T', 200, 0), lauf('lig', 'pomodori', 'T', 200, 6), lauf('jp', 'hoshigaki', 'Ka', 300, 0), lauf('jp', 'kiriboshi', 'd', 362, 6), lauf('sued', 'pomodori', 'T', 200, 0), lauf('sued', 'kohlrabikraut', 'K', 200, 6), lauf('sued', 'zwetschgenglas', 'Zw', 230, 6)]);
  expect(sonne).toMatchObject({ eins: true, zwei: false, glas: 1 }); expect(Math.abs(sonne.n - sonne.tage)).toBeLessThan(2); expect(sonne.rcp).toContain('pasta_secchi');
  expect(nass).toMatchObject({ glas: 0 }); expect(nass.n).toBeLessThan(6); // Dauerregen verdirbt die Ladung
  expect(kaki).toMatchObject({ glas: 1, n: 28 }); expect(rettich.glas).toBe(1); expect(rettich.n).toBeGreaterThan(rettich.tage); expect(fremd).toBeNull();
  expect(kraut).toMatchObject({ eins: true, zwei: false, glas: 1, n: 21 }); expect(glas).toMatchObject({ glas: 1, n: 1 }); expect(glas.rcp).toContain('griess'); // das Wetter spielt keine Rolle
});

test('F6 Baumschnitt: das Astwerk zeigt, was weg soll; jeder Schnitt nimmt genau das heraus und hinterlässt eine Wunde am Baum', async () => {
  const r = await rechner({}).evaluate(() => window.__api.tx((o) => {
    const st = window.__st, t = o.GARD.trees[0], out = {}; st.day = 30; o.neuRechnen();
    t.s.G.forEach((g, i) => { if (i < 4) { g.L = Math.max(g.L, 1.2); g.d = 1.3; g.ws = 2; g.fw = 7; } else { g.L = 0.9; g.d = 0.4; } }); o.neuRechnen();
    const zahl = (art, g) => o.astwerk(t, o.groupsAt(t, 30), 30).filter((q) => q.art === art && (g == null || q.g === g)).length, alles = () => ({ innen: zahl('innen', 1), schoss: zahl('schoss', 1), alt: zahl('alt', 1), konkurrenz: zahl('konkurrenz'), seite: zahl('seite', 1), wunden: o.schnittstellen(t, o.groupsAt(t, 30), 30).length });
    const lang = () => o.groupsAt(t, 30)[1].L; out.vor = alles(); const l0 = lang(); [['inw', 1], ['ws', 1], ['verj', 1], ['comp', 4], ['ableit', 1]].forEach(([k, g]) => { const ok = window.__api.cmd('tact', 'cut', t.id, { k, g }); out[k] = ok ? alles() : 'ging nicht: ' + o.treeCan('cut', t.id, { k, g }, 30); }); out.kurz = lang() / l0; return out; }));
  expect(r.vor).toMatchObject({ konkurrenz: 1, seite: 3, wunden: 0, schoss: 2 }); expect(r.vor.innen).toBeGreaterThan(0); expect(r.vor.alt).toBeGreaterThan(0);
  expect(r.inw).toMatchObject({ innen: 0, schoss: 2 }); expect(r.ws).toMatchObject({ schoss: 0, konkurrenz: 1 }); expect(r.verj).toMatchObject({ alt: 0, seite: 3 }); expect(r.comp).toMatchObject({ konkurrenz: 0, seite: 3 });
  expect(r.kurz).toBeCloseTo(0.78, 2); const w = ['inw', 'ws', 'verj', 'comp', 'ableit'].map((k) => r[k].wunden); w.forEach((n, i) => expect(n).toBeGreaterThan(i ? w[i - 1] : 0));
});

test('F6 Baumschnitt mit der Maus: zeigen erklärt, klicken schneidet, zurücknehmen geht, der Baum im Garten zeigt die Wunde', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees[0]; window.__st.day = 30; t.s.G[1].ws = 3; t.s.G[1].L = 1.3; o.neuRechnen(); o.schnittDialog(t); }));
  const ast = page.locator('.snAst[data-sn="ws|1"]').first(), info = page.locator('.snI'), n = () => page.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees[0]; o.buildTree3(t, o.groupsAt(t, 30)); const w = o.TREES3[t.id].wunden; return [document.querySelectorAll('.snAst[data-sn="ws|1"]').length, w ? w.count : 0]; }));
  const punkt = async () => ast.evaluate((g) => { const l = g.querySelectorAll('line'), q = l[l.length - 1], m = q.ownerSVGElement.getScreenCTM(), x = (+q.getAttribute('x1') + 3 * +q.getAttribute('x2')) / 4, y = (+q.getAttribute('y1') + 3 * +q.getAttribute('y2')) / 4; return [m.a * x + m.e, m.d * y + m.f]; });
  const vor = await n(), p = await punkt(); expect(vor[0]).toBeGreaterThan(0);
  await page.mouse.move(p[0], p[1]); await expect(info).toContainText('Wasserschosse'); expect((await n())[0]).toBe(vor[0]);
  await page.mouse.click(p[0], p[1]); await expect.poll(async () => (await n())[0]).toBe(0); expect((await n())[1]).toBeGreaterThan(vor[1]);
  await page.click('[data-snr]'); await expect.poll(async () => (await n())[0]).toBe(vor[0]); expect(errors).toEqual([]);
});

test('F6 Pflanzen mitnehmen: nur was dort geerntet ist und hier ins Klima passt; es bleibt nach dem Neuladen wählbar und wächst', async () => {
  const lig = JSON.stringify({ v: 2, st: { year: 2027, seeds: { e: '2027', p: '2027', T: '2027' } }, gard: { trees: [{ art: 'feige' }, { art: 'olive' }] } });
  const r = rechner({}), eins = await r.evaluate((lig) => { localStorage.setItem('wachstum-garten-lig', lig); return window.__api.tx((o) => {
    const A = window.__api, st = window.__st, D = window.__st; D.glas = { origano: 1 }; const nimm = (k) => A.cmd('mitnehmen', 'lig', k);
    const x = { e: nimm('e'), nochmal: nimm('e'), f: nimm('f'), p: nimm('p'), feige: nimm('feige'), olive: nimm('olive'), T: nimm('T'), kult: o.kultListe().includes('e'), wahl: o.CANDS.includes('e') && o.CANDS[o.CANDS.length - 1] === '.', baum: o.baumArten().includes('feige'), fenster: o.WIN.e };
    A.save && A.save(); return x; }); }, lig);
  expect(eins).toEqual({ e: true, nochmal: false, f: false, p: false, feige: true, olive: false, T: false, kult: true, wahl: true, baum: true, fenster: [142, 165] });
  const zwei = await r.neuLaden().evaluate(() => window.__api.tx((o) => ({ mit: window.__st.mit, kult: o.kultListe().includes('e'), wahl: o.CANDS.includes('e'), fenster: o.WIN.e, baum: o.baumArten().includes('feige'), glas: window.__st.glas })));
  expect(zwei).toEqual({ mit: { e: 'lig', feige: 'lig' }, kult: true, wahl: true, fenster: [142, 165], baum: true, glas: { origano: 1 } });
});

test('F6 Trocknen übersteht das Neuladen', async () => {
  const r = rechner({ region: 'jp' }); await r.evaluate(() => { const st = window.__st; st.day = 300; st.pick = [{ y: st.year, d: 299, b: 'I', k: 'Ka', kg: 3 }]; window.__api.cmd('trocknen', 'hoshigaki'); });
  expect(await r.neuLaden().evaluate(() => [window.__st.darre.map((e) => e.id), window.__st.verbr.k.Ka])).toEqual([['hoshigaki'], 1.5]);
});

test('F6 Trockenrost: niemand läuft hindurch, der Platz vor der Hütte bleibt erreichbar', async () => {
  const r = await rechner({ region: 'lig' }).evaluate(() => window.__api.tx((o) => { const st = window.__st; st.darre = []; const n0 = o.blockers().length; st.darre = ['pomodori', 'origano'].map((id) => ({ id, p: 1, y: st.year, d: st.day, s: 1 })); const B = o.blockers(), v = o.shedVorn(); return { mehr: B.length - n0, frei: !B.some(([t, x, z, a, b]) => (t === 'r' ? Math.abs(v.x - x) < a && Math.abs(v.z - z) < b : Math.hypot(v.x - x, v.z - z) < a)) }; }));
  expect(r).toEqual({ mehr: 2, frei: true });
});
