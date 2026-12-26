// Der Probespieler geht durch jede Region: Lässt sich alles bauen, wächst alles, ist jedes Ziel zu schaffen? Ohne Bild, neue Regionen laufen von selbst mit.
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');
const { imSpiel, bauen, saeen, zielen } = require('./probespieler');
const heute = '2026-07-01T12:00:00', neu = (region) => rechner({ region, heute });

// Ein Garten, in dem alles gebaut und in diesem Jahr alles getan wurde, muss sich wieder öffnen lassen (Spieletest 8 und 9, Punkte 131 und 135)
const gehtAuf = (p) => {
  p.jetzt((s) => window.__E(s), "(() => { const b = BEDS[0].id; Object.keys(BEDTUN).concat('schoepf', 'schlammweg', 'lueft', 'zu').forEach((t) => ACTS.push({ t, b, d: Math.max(1, Math.floor(st.day) - 1), y: st.year })); save(); })()");
  expect(p.neuLaden().jetzt((s) => window.__E(s), "BEDS.length > 0 && !!SIM")).toBe(true);
};
for (const region of REGIONEN) {
  test(region + ': alles, was es gibt, lässt sich fertig bauen', async () => {
    const p = neu(region), r = await imSpiel(p, bauen); expect(r.fehl).toEqual([]); expect(r.da.length).toBeGreaterThan(10); gehtAuf(p);
  });
  test(region + ': jede Kultur geht in ihrem Fenster auf und trägt', async () => {
    const r = await imSpiel(neu(region), saeen); expect(r.fehl).toEqual([]);
  });
  test(region + ': jedes Ziel ist zu schaffen', async () => {
    test.setTimeout(240000); const p = neu(region), r = await imSpiel(p, zielen); expect(r.wo).toEqual([]); gehtAuf(p);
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
test('Klang: jede Region spielt Musik, und jede Stimme und jedes Geräusch kommt ohne Fehler heraus', async () => {
  for (const region of REGIONEN) {
    const r = await imSpiel(neu(region), () => {
      // ein Tonwerk ohne Ton: zählt, was erklingt, und merkt sich ungültige Werte
      const o = { toene: 0, falsch: 0 }, zahl = (...a) => { if (!a.every(Number.isFinite)) o.falsch++; };
      const regler = () => ({ value: 0, setValueAtTime: zahl, linearRampToValueAtTime: zahl, exponentialRampToValueAtTime: (v, t) => { zahl(v, t); if (v === 0) o.falsch++; }, setTargetAtTime: zahl, cancelScheduledValues: zahl });
      const teil = () => ({ connect() {}, start(t) { if (t !== undefined) zahl(t); o.toene++; }, stop: zahl, frequency: regler(), detune: regler(), gain: regler(), Q: regler() });
      AC = { currentTime: 1, state: 'running', createOscillator: teil, createGain: teil, createBiquadFilter: teil, createBufferSource: teil }; AMB = MUSIN = teil(); NOISE = {};
      const an = (f) => { const n = o.toene; f(); return o.toene > n; };
      o.musik = an(() => { for (let q = 0; q < 128; q++) musStep(1 + q / 4); }); an(() => MUSV[regMusic().voice].bell(80, 1, 0.02));
      o.stumm = [...(REG.birdCalls || []).filter((e) => !an(() => CALLK[e.k](1))), ...(REG.amb || []).filter((e) => !an(AMBK[e.k]))].map((e) => e.k); return o;
    });
    expect({ region, musik: r.musik, falsch: r.falsch, stumm: r.stumm }).toEqual({ region, musik: true, falsch: 0, stumm: [] });
  }
});
test('Leistung: Platzsuche für jeden Wasserbehälter bleibt unter 500 ms', async () => {
  for (const region of REGIONEN) {
    const r = await imSpiel(neu(region), () => {
      if (typeof tankSpotAt !== 'function' || !GIBT.speicher) return { ms: 0 };
      const t0 = Date.now(), p = tankSpotAt(GARD.lawn.w / 2, GARD.lawn.d / 2);
      return { ms: Date.now() - t0, ok: p === null || typeof p === 'object' };
    });
    expect([region, r.ms < 500]).toEqual([region, true]);
  }
});
