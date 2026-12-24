// Der Probespieler geht durch jede Region: Lässt sich alles bauen, wächst alles, ist jedes Ziel zu schaffen? Ohne Bild, neue Regionen laufen von selbst mit.
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');
const { imSpiel, bauen, saeen, zielen } = require('./probespieler');
const heute = '2026-07-01T12:00:00', neu = (region) => rechner({ region, heute });

for (const region of REGIONEN) {
  test(region + ': alles, was es gibt, lässt sich fertig bauen', async () => {
    const r = await imSpiel(neu(region), bauen); expect(r.fehl).toEqual([]); expect(r.da.length).toBeGreaterThan(10);
  });
  test(region + ': jede Kultur geht in ihrem Fenster auf und trägt', async () => {
    const r = await imSpiel(neu(region), saeen); expect(r.fehl).toEqual([]);
  });
  test(region + ': jedes Ziel ist zu schaffen', async () => {
    test.setTimeout(120000); const r = await imSpiel(neu(region), zielen); expect(r.wo).toEqual([]);
    expect(r.offen.filter((g) => !['wetter', 'tagebuch'].includes(g))).toEqual([]); // die beiden brauchen das Netz und ein Formular
  });
}
test('Beetregel: Was ein Beet nicht kennt, tut dort weder Knopf noch Aufgabe noch Automatik', async () => {
  const r = await imSpiel(neu('is'), () => {
    const o = { kennt: Object.keys(FORM).every((k) => (FORM[k].ohne || []).every((t) => BEDTUN[t])) }, b = BEDS[BEDS.length - 1], id = b.id; b.cells.forEach((c) => { c.plan = []; }); CMD.formBau('rinne', id); buildFinish();
    const q = BEDS.find((x) => x.id === id), da = () => ACTS.filter((e) => e.b === id).map((e) => e.t); q.cells[0].plan = [mkPhase('S', 40)]; autoWater = true; runSim();
    Object.keys(BEDTUN).forEach((t) => { CMD.act(t, id); CMD.termine(t, id, [st.day + 5]); CMD.task('x' + t, 't', id, t); }); o.geht = da(); CMD.act('naehr', id); o.dann = da();
    o.aufgaben = []; for (let d = 60; d < 330; d += 6) { st.day = d; tasksAt(d).forEach((t) => { if (t.b === q.n && FORM.rinne.ohne.includes(t.act)) o.aufgaben.push(t.act); }); } return o;
  });
  expect(r).toEqual({ kennt: true, geht: [], dann: ['naehr'], aufgaben: [] });
});
test('Mehr Wasser: angeboten wird nur, was es in der Region gibt und was dort hilft', async () => {
  const alle = {}; for (const region of REGIONEN) alle[region] = await imSpiel(neu(region), () => { const k = wasserAlle(); GARD.ups = Object.fromEntries(Object.keys(UPS).map((u) => [u, true])); if (GIBT.speicher) GARD.tank2 = true; return { k, frei: k.every((x) => x === 'tonne2' || upFrei(x)), danach: wasserAlle(), frueh: wasserRat(80) }; });
  for (const region of REGIONEN) expect([region, alle[region].frei, alle[region].danach, alle[region].frueh]).toEqual([region, true, [], []]);
  expect(alle.lig.k).toContain('gefaelle'); expect(alle.lig.k).not.toContain('tank500'); expect(alle.sued.k).toContain('tank500');
});
