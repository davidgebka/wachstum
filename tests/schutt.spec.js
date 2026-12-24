// Schutt und alter Boden (28s-schutt.js, 85z3-schutt.js): Räumen, Material, Hochbeet, Ertrag, Speichern
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');

test('Schutt räumen gibt Material, die Karren am Tag sind begrenzt, der Platz wird frei', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E, o = {};
    E('GARD.schutt = [{ x: 3, z: 0, n: 2 }, { x: 3, z: 2.4, n: 5 }]; delete GARD.mat; st.day = 150; globalThis.haufenA = GARD.schutt[0]');
    o.belegt = E('[extraBlocked(3, 0, 0.3), extraBlocked(3, 1.2, 0.2), blockers().some((b) => b[1] === 3 && b[2] === 0), bedBlocked({ x: 3, z: 0, nx: 4, nz: 3 })]');
    o.auf = E("schuttTasks(150).map((t) => t.act)"); o.ok = E('[CMD.schutt(haufenA), CMD.schutt(haufenA), CMD.schutt(haufenA), CMD.schutt(), CMD.schutt()]'); o.mat = E('matVon()'); o.rest = E('GARD.schutt.map((q) => ({ ...q }))'); o.frei = E('extraBlocked(3, 0, 0.3)'); o.danach = E('schuttTasks(150).length');
    E('st.day = 151'); o.morgen = E('CMD.schutt()'); E('GARD.schutt = [{ x: 3, z: 0, n: 1 }]; CMD.schutt()'); o.ziel = E('[!!st.goals.schutt1, !!st.goals.schuttweg, schuttRest()]');
    E("GARD.schutt = [{ x: 1, z: 1, n: 99 }, { x: 'a' }, null]; GARD.mat = { z: -4, b: 'x' }; sanGard()"); o.san = E('JSON.parse(JSON.stringify([GARD.schutt, GARD.mat]))'); E('schieben(1, 2)'); o.sch = E('GARD.schutt'); return o; });
  expect(r.belegt).toEqual([true, false, true, true]); expect(r.auf).toEqual(['schutt']);
  expect(r.ok).toEqual([true, true, false, true, false]); expect(r.mat).toMatchObject({ z: 60, b: 6, n: 3 }); expect(r.rest).toEqual([{ x: 3, z: 2.4, n: 4 }]);
  expect(r.frei).toBe(false); expect(r.danach).toBe(0); expect(r.morgen).toBe(true); expect(r.ziel).toEqual([true, true, 0]);
  expect(r.san).toEqual([[{ x: 1, z: 1, n: 5 }], { z: 0, b: 0 }]); expect(r.sch).toEqual([{ x: 2, z: 3, n: 5 }]);
});

test('Alter Boden: weniger Ertrag, Salat und Wurzeln zählen nicht, ein Hochbeet löst es', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E, o = {};
    E('st.day = 130; packGarden(); GARD.schutt = []; globalThis.I = CMD.bedNew(3, 0, 4, 2); globalThis.bettN = () => BEDS.find((b) => b.id === I)');
    o.f = E("[altF(bettN(), 'T'), altF(bettN(), 'S'), altF(BEDS[0], 'S')]"); o.wahl = E("(() => { const e = evalCands(bettN().cells[0], 130, 'now').out; return ['T', 'S', 'D'].map((k) => e[k].own); })()");
    o.arm = E('CMD.hochBau(I)'); E('GARD.mat = { z: 100, b: 9 }'); o.gebaut = E('CMD.hochBau(I)'); o.mat = E('matVon()'); E('CMD.buildStop()'); o.zurueck = E('matVon()');
    E('CMD.hochBau(I)'); E('GARD.build = sanBuild(GARD.build)'); o.eta = E('buildEta(GARD.build)'); E('buildFinish()'); o.fertig = E("[bettN().type, altF(bettN(), 'S'), !!st.goals.hochbeet, matVon()]"); o.wahl2 = E("evalCands(bettN().cells[0], 130, 'now').out.S.own"); return o; });
  expect(r.f).toEqual([0.7, 0, 1]); expect(r.wahl[0]).toBeGreaterThan(0.1); expect(r.wahl.slice(1)).toEqual([0, 0]);
  expect(r.arm).toBe(false); expect(r.gebaut).toBe(true); expect(r.mat).toEqual({ z: 71, b: 5 }); expect(r.zurueck).toEqual({ z: 100, b: 9 });
  expect(r.eta).toBeGreaterThan(130); expect(r.fertig).toEqual(['hoch', 1, true, { z: 71, b: 5 }]); expect(r.wahl2).toBeGreaterThan(0.1);
});

test('Ohne Schutt und alten Boden bleibt alles, wie es war', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => { const E = window.__E; return [E("altF(BEDS[0], 'S')"), E('schuttTasks(150)'), E('CMD.schutt()'), E('GARD.mat === undefined'), E("GOALS.some((g) => g[0] === 'hochbeet')")]; });
  expect(r).toEqual([1, [], false, true, false]);
});
