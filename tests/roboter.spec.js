// Roboter (28r-roboter.js, 85z2-roboter.js): wo es sie gibt, Bau, Strom, Mähen und Wirkung, Helfer
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

test('Roboter gibt es nur, wo Ort, Jahr und Strom es hergeben', async () => {
  const r = {}; for (const k of REGIONEN) r[k] = await rechner({ region: k }).evaluate(() => { const E = window.__E; return { arten: E('roboArten()'), z: E("(REG.welt, ZEIT['robo:maeher'], [...roboArten()].every((a) => gabEs('robo:' + a)))"), bau: E("CMD.roboBau('maeher', 0, 0) || CMD.roboBau('helfer', 0, 0)") }; });
  expect(r.sued.arten).toEqual(['maeher']); expect(r.is.arten).toEqual(['helfer']);
  ['lig', 'jp'].forEach((k) => { expect(r[k].arten).toEqual([]); expect(r[k].bau).toBe(false); });
  expect(r.sued.bau).toBe(false); // noch keine Solarmodule
});

test('Mähroboter: braucht Strom, hält das Gras kurz, lässt wilde Ecken stehen, kostet Blüten', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => { const E = window.__E, o = {};
    E("GARD.shed.kit = Object.assign({}, kitOf(), { solar: 2 }); resim(); globalThis.rP = null; for (let x = -4; x < 4 && !rP; x += 0.5) for (let z = -4; z < 4 && !rP; z += 0.5) rP = roboSpotAt(x, z)");
    o.bau = E("CMD.roboBau('maeher', rP.x, rP.z)"); o.zweiter = E("CMD.roboBau('maeher', rP.x, rP.z)"); E('buildFinish()'); o.steht = E("!GARD.build && GARD.robo.k"); E('GARD.robo.d = 1; resim()');
    o.fahrt = E('Array.from({ length: 366 }, (_, i) => i + 1).filter((d) => roboMaeht(d))'); o.nass = o.fahrt.some((d) => E(`WX.rain[dI(${d})] >= 3`));
    o.bl = [0, 2, 4].map((n) => { E(`CMD.roboSet({ ecken: ${n} })`); return E('rasenBluete(180)'); });
    o.wild = E('[roboWild(LAWN.x - LAWN.w / 2 + 0.5, LAWN.z - LAWN.d / 2 + 0.5), roboWild(LAWN.x, LAWN.z)]');
    E("GARD.power = sanPower(Object.assign({}, pwrOf(), { on: Object.assign({}, pwrOf().on, { robo: false }) })); resim()"); o.aus = E('Array.from({ length: 366 }, (_, i) => roboMaeht(i + 1)).some(Boolean)');
    o.alt = E("sanRobo({ k: 'maeher', x: 1, z: 1, c: 'quatsch', takt: 9, ecken: 3 })"); o.falsch = E("sanRobo({ k: 'gibtsnicht', x: 1, z: 1 })"); return o; });
  expect(r.bau).toBe(true); expect(r.zweiter).toBe(false); expect(r.steht).toBe('maeher');
  expect(r.fahrt.length).toBeGreaterThan(50); expect(r.fahrt[0]).toBeGreaterThan(80); expect(r.nass).toBe(false);
  expect(r.bl[0]).toBeLessThan(r.bl[1]); expect(r.bl[1]).toBeLessThan(r.bl[2]); expect(r.bl[2]).toBeLessThan(1);
  expect(r.wild).toEqual([true, false]); expect(r.aus).toBe(false);
  expect([r.alt.c, r.alt.takt, r.alt.ecken]).toEqual(['waldgruen', 2, 2]); expect(r.falsch).toBe(null);
});

test('Helfer: steht unter Glas, gießt höchstens ein Beet am Tag, schläft bei Stromausfall', async () => {
  const r = await rechner({ region: 'is' }).evaluate(() => { const E = window.__E, o = {};
    E("globalThis.rP = null; for (let x = -4; x < 4 && !rP; x += 0.5) for (let z = -4; z < 4 && !rP; z += 0.5) rP = roboSpotAt(x, z)"); o.innen = E('drinnen(rP.x, rP.z)'); o.draussen = E('roboSpotAt(0, hofZ() + 1.2)');
    E("CMD.roboBau('helfer', rP.x, rP.z); buildFinish(); GARD.robo.d = 1; resim()"); E('for (let d = 30; d < 330; d++) { st.day = d; roboTag(d); }');
    o.tage = E("ACTS.filter((e) => e.t === 'water' && e.arm).map((e) => e.d)"); const aus = E('[...thAusfaelle()].findIndex((v) => v)'); o.wach = E(`[roboWach(${aus}), roboWach(180)]`); const vor = o.tage.length; E(`roboTag(${aus})`); o.still = E("ACTS.filter((e) => e.t === 'water' && e.arm).length") - vor;
    E("CMD.roboSet({ n: 'Bolti', art: 'ruhig' })"); o.neu = E('[GARD.robo.n, GARD.robo.art]');
    o.formen = E("['drohne', 'hund', 'wagen', 'quatsch'].map((f) => { const vor = JSON.stringify([ACTS.length, roboBedarf(180)]); CMD.roboSet({ f }); const G = roboModell('helfer', 'ocker', GARD.robo.f), T = G.userData.T; return [GARD.robo.f, !!roboForm(GARD.robo).sitz, T.augen.length, T.korb.length, vor === JSON.stringify([ACTS.length, roboBedarf(180)])]; })"); return o; });
  expect(r.innen).toBe(true); expect(r.draussen).toBe(null);
  expect(r.tage.length).toBeGreaterThan(10); expect(new Set(r.tage).size).toBe(r.tage.length);
  expect(r.wach).toEqual([false, true]); expect(r.still).toBe(0); expect(r.neu).toEqual(['Bolti', 'ruhig']);
  expect(r.formen).toEqual([['drohne', false, 2, 6, true], ['hund', true, 2, 6, true], ['wagen', true, 2, 6, true], ['rollen', true, 2, 6, true]]); // vier Formen, dieselbe Arbeit; auf der Drohne fährt keine Katze mit
});
