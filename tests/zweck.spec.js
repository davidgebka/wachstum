// Zweck der Ernte in den Gärten außerhalb New Yorks (28ta-zweck.js); den Tisch am Zaun prüft nachbarn.spec.js. Ohne Bild.
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

test('Jede Region hat höchstens zwei Zwecke (Xochimilco: Kanal und Markt), und jeder bringt alles mit, was der Rahmen fragt', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => { const E = window.__E; return [E('zwecke().length'), E("zwecke().every((z) => ['san', 'zeile', 'tasks', 'tun', 'tag', 'karte'].every((k) => typeof z[k] === 'function') && z.akt.length > 0)"), E("Object.values(ZWECK).flatMap((z) => z.akt).length === new Set(Object.values(ZWECK).flatMap((z) => z.akt)).size")]; });
    expect(r[0], region).toBeLessThan(region === 'xoc' ? 3 : 2); expect(r.slice(1), region).toEqual([true, true]);
  }
});
test('Alte Sorten: Samen stehen lassen kostet Ernte, reift, übersteht das Speichern und macht den Ort reicher', async () => {
  const p = rechner({ region: 'sued' }), J = (x) => p.jetzt((s) => JSON.parse(window.__E('JSON.stringify(' + s + ') || "null"')), x), E = (x) => p.jetzt((s) => { window.__E(s); }, x);
  E("st.tut = null; st.day = 136; autoWater = true; BEDS.forEach((b) => b.cells.forEach((c) => { c.plan = []; c.ch = '.'; })); planVer++; runSim()");
  expect(J("[sortenWahl('B').map((v) => v.id), sortenWahl('Z').length, sorteFrei('Z', 'hoeri')]")).toEqual([['k', 'hocker'], 0, false]); // nur, was im Samenkasten liegt
  E("st.vpick.B = 'hocker'; CMD.plant(cells[0].k, 'B', 'now')"); expect(J('samNein(cells[0], 0, 140)')).toContain('zu jung');
  E('st.day = 190'); const vor = J('harvestByK(cells, 1, 366).B'); expect(J('CMD.samTrag(cells[0].k, 0)')).toBe(true);
  const nach = J('harvestByK(cells, 1, 366).B'); expect(nach).toBeLessThan(vor * 0.75); expect(nach).toBeGreaterThan(vor * 0.5);
  E('packGarden(); sanGard(); applyGarden(false)'); expect(J('cells[0].plan[0].sa')).toBe(190);
  expect(J('[samBereit(200).length, CMD.samErnten(200)]')).toEqual([0, null]);
  const n = J('CMD.samErnten(232).n.hocker'); expect(n).toBeGreaterThan(0); expect(J('[tuetchen("hocker"), CMD.samErnten(232)]')).toEqual([1 + n, null]); // nur einmal
  expect(J("CMD.samGeben('kita', 'hocker')")).toBe(null); // dort sucht niemand Bohnen
  expect(J("CMD.samGeben('pfarr', 'hocker').neu")).toBe('winter'); expect(J('[dorfZahl(), hatSorte("winter")]')).toEqual([1, true]);
  E('GARD.sorten.p.hocker = 1'); expect(J("CMD.samGeben('bach', 'hocker')")).toBe(null); // das letzte Tütchen bleibt
});
test('Alte Sorten: zu nah gemischt, Zweijährige über den Keller, beim Jahreswechsel geht nichts verloren', async () => {
  const p = rechner({ region: 'sued' }), J = (x) => p.jetzt((s) => JSON.parse(window.__E('JSON.stringify(' + s + ') || "null"')), x), E = (x) => p.jetzt((s) => { window.__E(s); }, x);
  E("st.tut = null; st.day = 100; autoWater = true; BEDS.forEach((b) => b.cells.forEach((c) => { c.plan = []; c.ch = '.'; })); GARD.sorten = { p: { hocker: 1, einbohne: 1, soefling: 1 }, w: [], g: {}, h: [0] }; cells[0].plan = [mkPhase('Z', 90, { v: 'soefling' })]; cells[2].plan = [mkPhase('B', 136, { v: 'hocker' })]; planVer++; runSim()");
  const allein = J('samMenge(cells[2], 0)'); E("cells[3].plan = [mkPhase('B', 136, { v: 'einbohne' })]; planVer++; runSim()"); expect(J('samMisch(cells[2], cells[2].plan[0]).n')).toBe('Rote Einbohne'); expect(J('samMenge(cells[2], 0)')).toBeLessThanOrEqual(allein);
  E('st.day = 185; CMD.samTrag(cells[0].k, 0)'); E('newYear(true)'); expect(J('GARD.sorten.w.map((e) => [e[0], e[2] - st.year])')).toEqual([['soefling', 0]]);
  expect(J('[kellerBereit(100).length, kellerBereit(220).length]')).toEqual([0, 1]); E('CMD.samErnten(220)'); expect(J('[GARD.sorten.w.length, tuetchen("soefling") > 1]')).toEqual([0, true]);
});
test('Alte Sorten: kaputter Spielstand wird bereinigt, andere Regionen kennen sie nicht', async () => {
  const J = (region, s) => rechner({ region }).evaluate((x) => JSON.parse(window.__E('(() => { ' + x + ' })()')), s);
  expect(await J('sued', "GARD.sorten = { p: { hocker: 'x', quatsch: 3 }, g: { pfarr: ['hocker', 'nix'], weg: ['hocker'] }, w: [['hoeri', 2, 2026], ['nix', 1, 1]] }; sanGard(); return JSON.stringify([GARD.sorten.p, GARD.sorten.g, GARD.sorten.w]);")).toEqual([{ hocker: 1, hecker: 1 }, { pfarr: ['hocker'] }, [['hoeri', 2, 2026]]]);
  expect(await J('lig', "GARD.sorten = { p: {} }; sanGard(); return JSON.stringify([!!GARD.sorten, (VAR.Z || []).length, gabEs('deko:samenkasten')]);")).toEqual([false, 0, false]);
});
test('Alte Sorten: jede hat Herkunft und Geschichte, und jeder Garten im Ort lässt sich beschenken', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => window.__E("[REG.sorten.liste.filter((s) => !s.her || s.t.length < 40).length, REG.sorten.gaerten.filter((q) => q.mag.some((k) => !REG.sorten.liste.some((s) => s.k === k))).length, REG.sorten.liste.every((s) => REG.crops.includes(s.k))]"));
  expect(r).toEqual([0, 0, true]);
});
test('Mauern am Hang: Vesper bringt Helfer, Steine begrenzen, Regen verschiebt, ohne Vesper geht nichts verloren', async () => {
  const p = rechner({ region: 'lig' }), J = (x) => p.jetzt((s) => JSON.parse(window.__E('JSON.stringify(' + s + ') || "null"')), x), E = (x) => p.jetzt((s) => { window.__E(s); }, x);
  E("st.tut = null; window.__sa = [...Array(300).keys()].slice(100).find((d) => samstag(d)); st.day = window.__sa; WX.rain.fill(0)");
  E('mauerTag(window.__sa)'); expect(J('[mauerV().m, mauerV().s]')).toEqual([0, 4]); // leerer Korb: nichts passiert
  E("mauerV().L = [['T', 3], ['Y', 3]]"); expect(J('mauerHelfer()')).toBe(4); E('mauerTag(window.__sa + 1)'); expect(J('mauerV().m')).toBe(0); // nur samstags
  E('WX.rain[dI(window.__sa)] = 20; mauerTag(window.__sa)'); expect(J('[mauerV().m, mauerV().auf]')).toEqual([0, 1]);
  E('mauerTag(window.__sa + 1)'); expect(J('[mauerV().m, mauerV().s, tafelN(mauerV().L), mauerV().auf]')).toEqual([1.6, 2.4, 2, 0]); // am nächsten trockenen Tag
  E("mauerV().s = 0; mauerTag(window.__sa + 7)"); expect(J('[mauerV().m, mauerV().s]')).toEqual([1.6, 1]); // ohne Stein sammeln sie welchen
  expect(J('[CMD.steine(200), CMD.steine(201), CMD.steine(203), mauerV().s]')).toEqual([true, false, true, 5]);
  E("mauerV().m = 14.8; mauerV().L = [['T', 9]]; mauerTag(window.__sa + 14)"); expect(J('[landStand(), mauerStufe().i]')).toEqual([3, 1]); // die eigene dritte Terrasse: nur noch Erde
  E("GARD.mauer = { m: 'x', s: 999, L: [['nix', 3], ['T', 99]], v: -2 }; sanGard()"); expect(J('mauerV()')).toEqual({ m: 0, s: 12, L: [['T', 24]], v: 0, auf: 0, c: 0, z: [0, 0] });
});
test('Vesperkorb: kochen reicht doppelt so weit wie Rohes, und in anderen Gärten ohne Tafel geht es nicht', async () => {
  const f = (region) => rechner({ region }).evaluate(() => window.__E("(() => { const r = RCP[0]; st.rcp[r[0]] = 1; return JSON.stringify([!!tafel(), kochNein(r[0]).slice(0, 10), CMD.kochen(r[0]), rohPortion('T')]); })()"));
  expect(JSON.parse(await f('jp'))).toEqual([false, 'Zum Kochen', 0, 0]);
  const p = rechner({ region: 'lig' }), J = (x) => p.jetzt((s) => JSON.parse(window.__E(s)), x);
  const r = J("(() => { st.tut = null; st.day = 230; cells[0].plan = [mkPhase('T', 120)]; cells[1].plan = [mkPhase('Y', 120)]; cells[2].plan = [mkPhase('b', 120)]; planVer++; runSim(); BEDS.forEach((b) => czPickShow(b)); st.rcp.zucchine = 1; const a = vorratVon('Y'), n = CMD.kochen('zucchine'); return JSON.stringify([a >= 1, n, rcpTeller('zucchine'), +(a - vorratVon('Y')).toFixed(2), tafelN(mauerV().L)]); })()");
  expect(r).toEqual([true, 8, 8, 1, 8]);
});
test('Schneewinter: jeden Wintertag eine Portion, Platz begrenzt und lässt sich ausbauen, ein leerer Vorrat kostet nichts', async () => {
  const p = rechner({ region: 'jp' }), J = (x) => p.jetzt((s) => JSON.parse(window.__E('JSON.stringify(' + s + ') || "null"')), x), E = (x) => p.jetzt((s) => { window.__E(s); }, x);
  E("st.tut = null; st.day = 330; st.glas = { hoshigaki: 1, takuan: 1 }"); expect(J('vorratTage()')).toBe(15);
  E('vorratTag(330)'); expect(J('vorratV().n')).toBe(0); // vor dem ersten Wintertag bleibt alles im Vorrat
  E('for (let d = 335; d <= 352; d++) vorratTag(d)'); expect(J('[vorratV().n, vorratV().b, vorratTage(), Object.keys(st.glas).length]')).toEqual([15, 15, 0, 0]);
  E("st.year++; st.glas = { takuan: 1 }; vorratTag(3)"); expect(J('vorratV().n')).toBe(16); // derselbe Winter geht im neuen Jahr weiter
  E('vorratTag(340)'); expect(J('[vorratV().n, vorratV().b]')).toEqual([1, 16]);
  E("st.day = 340; st.darre = [0, 1].map(() => ({ id: 'takuan', p: 0, y: st.year, d: 340, s: 0 }))"); expect(J("[haltVoll(haltDef('takuan')), haltVoll(haltDef('hoshigaki')), CMD.platz('gaer'), GARD.build.k]")).toEqual([true, false, true, 'platz']);
  E('buildFinish()'); expect(J("[haltVoll(haltDef('takuan')), haltMax('gaer')]")).toEqual([false, 4]);
  E("GARD.vorrat = { w: 'x', n: 999, o: 'nix', p: { gaer: 9, quatsch: 1 } }; sanGard()"); expect(J('GARD.vorrat')).toEqual({ w: 0, n: 121, b: 121, o: '', r: 0, p: { gaer: 2 } });
  expect(rechner({ region: 'sued' }).jetzt(() => window.__E('haltMax("glas")'))).toBe(2); // in anderen Gärten bleibt alles, wie es war
});
test('Grüne Kiste: nur Frisches aus der dunklen Zeit, der Strom zählt mit, Sparen bringt Lampenstunden', async () => {
  const p = rechner({ region: 'is' }), J = (x) => p.jetzt((s) => JSON.parse(window.__E('JSON.stringify(' + s + ') || "null"')), x), E = (x) => p.jetzt((s) => { window.__E(s); }, x);
  E("st.tut = null; const korb = (d, k, kg) => st.pick.push({ k, kg, d, y: st.year, b: BEDS[0].id }); window.__korb = korb; st.day = 200; korb(200, 'T', 3)"); expect(J('CMD.kisten()')).toBe(0); // im Sommer nicht
  E("st.day = 320; window.__korb(300, 'T', 3); window.__korb(310, 'S', 3); window.__korb(318, 'S', 0.6); window.__korb(319, 'T', 0.5)"); expect(J('[kistenFrei(320), CMD.kisten(), CMD.kisten(), kistenV().n]')).toEqual([2, 2, 0, 2]); // zu Altes zählt nicht, nichts zählt doppelt
  E("window.__korb(320, 'b', 0.05)"); expect(J('kistenFrei(320)')).toBe(1); // Reste und Kräuter füllen zusammen auf
  E('kistenTag(320)'); const e = J('kistenV().e'); expect(e).toBeGreaterThan(3); expect(e).toBeLessThan(9);
  const h = J('thStunden()'); E("st.year++; Object.assign(GARD.kisten, { n: 60, e: 400 }); st.day = 59; kistenTag(59)"); expect(J('[kistenV().z, thStunden() - ' + h + ', st.goals.spar1 != null]')).toEqual([2, 16, true]);
  E("GARD.kisten = { n: 'x', z: 99, h: [1] }; sanGard()"); expect(J('[GARD.kisten.n, GARD.kisten.z, GARD.kisten.h]')).toEqual([0, 3, null]);
});
test('Kanal: Schöpfen macht ihn klar, im klaren Wasser zeigt sich der Gast, vernachlässigt kommt weniger Wasser an', async () => {
  const p = rechner({ region: 'xoc' }), J = (x) => p.jetzt((s) => JSON.parse(window.__E('JSON.stringify(' + s + ') || "null"')), x), E = (x) => p.jetzt((s) => { window.__E(s); }, x);
  E("st.tut = null; autoWater = false; st.day = 130; runSim(); window.__naß = wAt(cells[0], 130)"); const zu = J('kanalZu(130)'); expect(zu).toBeGreaterThan(0.5); expect(J('[axoTag(130), CMD.axolotl()]')).toEqual([false, false]);
  E("for (let d = 10; d < 130; d += 10) ACTS.push({ t: 'schoepf', b: 'kanal', d, y: st.year }); resim()"); expect(J('kanalZu(130)')).toBeLessThan(0.1); expect(J('wAt(cells[0], 130) > window.__naß')).toBe(true);
  expect(J('[CMD.schoepfen(), CMD.schoepfen()]')).toEqual([true, false]); expect(J('Array.from({ length: 12 }, (_, i) => axoTag(120 + i)).some(Boolean)')).toBe(true); // eine Fahrt am Tag
});
test('Markt ohne Geld: Körbe werden zu Ware; Saatwürfel ohne Pikieren, veredelt gibt es 1490 nicht', async () => {
  const p = rechner({ region: 'xoc' }), J = (x) => p.jetzt((s) => JSON.parse(window.__E('JSON.stringify(' + s + ') || "null"')), x), E = (x) => p.jetzt((s) => { window.__E(s); }, x);
  E("st.tut = null; st.day = 200; while (marktIn(today())) st.day++; st.pick.push({ k: 'é', kg: 2, d: today(), y: st.year, b: BEDS[0].id }, { k: 'T', kg: 6, d: today(), y: st.year, b: BEDS[0].id }); CMD.marktWare('salz'); marktSelbst(today())");
  expect(J('marktLad()')).toBeGreaterThan(3); expect(J('!!CMD.markt()')).toBe(true); expect(J('marktV().w.salz')).toBeGreaterThan(0); expect(J('[marktLad(), st.goals.markt1 != null]')).toEqual([0, true]);
  expect(J("[herkArten('T'), Object.keys(PIK).length, ANZ.n]")).toEqual([['s', 'j'], 0, 'Saatwürfel']);
});
