// Am Zaun (28t-nachbarn.js, 85z4-nachbarn.js): Wünsche und Geschenke, Hydrant, Samenbomben, Weg durchs Tor, Speichern
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');

test('Nachbarn: ein Wunsch, ein Geschenk, ein Dankeschön; liegen gebliebene Wünsche vergehen ohne Folgen', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E, o = {}, J = (x) => JSON.parse(JSON.stringify(E(x) === undefined ? null : E(x)));
    E('st.day = 215; st.nb = undefined; st.pick = []; nbTag(215)'); o.w = J('(({ q, k, kg }) => [q.id, q.mag.includes(k), kg > 0])(nbWunsch())'); o.eins = E('nbTag(216), Object.values(st.nb).filter((e) => e.w).length');
    o.leer = E('[nbTasks(215).length, CMD.schenken(nbWunsch().q.id)]'); E("globalThis.W = nbWunsch(); st.pick.push({ y: st.year, d: 215, b: 'I', k: W.k, kg: W.kg * 2 }); GARD.mat = { z: 0, b: 0 }");
    o.auf = J('nbTasks(215).map((t) => t.act)'); o.f = E('CMD.schenken(W.q.id).f'); o.korb = E('Math.abs(haltDa(W.k) - W.kg) < 0.002'); o.danach = E('[nbWunsch() === null, !!st.goals.nachbar1, nbSt(W.q.id).f]');
    E("st.nb = { rosa: { f: 5, l: 0, w: { k: 'T', kg: 0.5, y: st.year, d: 215 } } }; st.pick.push({ y: st.year, d: 215, b: 'I', k: 'T', kg: 5 })"); o.vor = E('[stromArt(), GIBT.strom, powOk("lights", 215)]'); E("CMD.schenken('rosa'); runSim()"); o.kabel = E('[stromArt(), GIBT.strom, powOk("lights", 215), upFrei("pump"), upFrei("gefaelle")]');
    E("st.nb = { earl: { f: 2, l: 0, w: { k: 'B', kg: 0.3, y: st.year, d: 180 } } }; nbTag(215)"); o.weg = J("st.nb.earl"); E("st.nb = { earl: { f: 'x', w: { k: '?', kg: 1 } }, fremd: { f: 3 } }; sanNb(st)"); o.san = J('st.nb'); return o; });
  expect(r.w.slice(1)).toEqual([true, true]); expect(r.eins).toBe(1); expect(r.leer).toEqual([0, null]); expect(r.auf).toEqual(['schenk']); expect(r.f).toBe(1); expect(r.korb).toBe(true); expect(r.danach).toEqual([true, true, 1]);
  expect(r.vor).toEqual(['ohne', false, false]); expect(r.kabel).toEqual(['netz', true, true, false, true]);
  expect(r.weg).toMatchObject({ f: 2, w: null }); expect(r.san).toEqual({ earl: { f: 0, l: 0, w: null } });
});

test('Hydrant füllt die Fässer, Samenbomben locken Bestäuber, und beides gibt es nur an der Straße', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E, o = {};
    E("st.day = 200; ACTS = ACTS.filter((e) => e.t !== 'hydrant'); runSim()"); o.vor = E('SIM.tank[200]'); o.ok = E('[CMD.hydrant(), CMD.hydrant()]'); o.nach = E('SIM.tank[200] >= 0.8 * TANK && SIM.tank[200] > ' + o.vor);
    E('st.day = 120; st.seeds = {}'); o.ohne = E('CMD.bombe()'); E("st.seeds = { T: st.year }"); o.b = E('!!CMD.bombe()'); o.zwei = E('CMD.bombe()'); o.bonus = E('[bombBonus(130), bombBonus(200)]');
    E("GARD.bomben.push({ x: 'a' }); sanGard()"); o.san = E('GARD.bomben.length'); return o; });
  expect(r.ok).toEqual([true, false]); expect(r.nach).toBe(true); expect([r.ohne, r.b, r.zwei]).toEqual([null, true, null]); expect(r.bonus).toEqual([1, 1.02]); expect(r.san).toBe(1);
  const s = await rechner({ region: 'sued' }).evaluate(() => { const E = window.__E; E('nbTag(200)'); return [E('st.nb === undefined'), E('CMD.hydrant()'), E('CMD.bombe()'), E('strTasks(200).length'), E('torWeg()'), E('rasenBluete(200)')]; });
  expect(s).toEqual([true, false, null, 0, null, 1]);
});

test('Die Figur geht durchs Tor auf den Bürgersteig und wieder zurück', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E; E('FIG.x = -2.8; FIG.z = 1; globalThis.H = hydOrt()'); const o = { hin: E('walkTo(H.x, H.z)') }; const P = JSON.parse(JSON.stringify(E('FIG.path')));
    o.tor = P.some(([x, z]) => Math.abs(x - E("strX('tor')")) < 0.01 && z > E('strZ()')); o.ende = Math.hypot(P[P.length - 1][0] - E('H.x'), P[P.length - 1][1] - E('H.z')) < 0.01; E('FIG.x = H.x; FIG.z = H.z'); o.her = E('walkTo(-2.8, 1)'); const Q = E('FIG.path'); o.drin = Q[0][1] > E('strZ()') && Q[Q.length - 1][1] < 3; return o; });
  expect(r).toEqual({ hin: true, tor: true, ende: true, her: true, drin: true });
});
test('New York: Obst reift im Sommer, Kapitel folgen aufeinander, offene Wünsche und die Nachbarn beim Gießen stehen im Bild', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E, o = {};
    o.reif = JSON.parse(E(`JSON.stringify(['pfirsich', 'maulbeere'].map((a) => { const t = JSON.parse(JSON.stringify(GARD.trees[0])), v = OSORT[a][0]; Object.assign(t, { art: a, v: v.id, ul: OUL[a][0].id }); t.s.G.forEach((g) => { g.v = v.id; }); return treeYear(t, { y: st.year, wx: WX, wxp: WX }).bloom + v.h; }))`));
    o.kap = E('CZCH.map(([, z], i) => { const alt = st.goals; st.goals = {}; CZCH.slice(0, i).forEach(([, ids]) => ids.forEach((id) => { st.goals[id] = 1; })); const k = kapFolge(); st.goals = alt; return k; }).join()');
    E("st.nb = { rosa: { f: 0, l: 0, w: { k: 'T', kg: 1, y: st.year, d: today() } } }"); o.karte = E('nbWunschK()'); o.regner = E('GIESSER.join()');
    o.fest = JSON.parse(E('(() => { const alt = WX.rain, r = {}; for (let i = -3; i < 12; i++) r[dI(FESTTAG.d + i)] = i < 2 ? 9 : 0; WX.rain = r; const a = festD(FESTTAG) - FESTTAG.d; WX.rain = alt; return a; })()')); return o; });
  expect(r.reif[0]).toBeGreaterThan(195); expect(r.reif[0]).toBeLessThan(235); // Mitte Juli bis Ende August
  expect(r.reif[1]).toBeGreaterThan(155); expect(r.reif[1]).toBeLessThan(185); // Juni
  expect(r.fest).toBe(2); expect(r.kap).toBe([...r.kap.split(',').keys()].join()); expect(r.karte).toContain('Doña Rosa hätte gern 1 kg Tomate'); expect(r.regner).not.toContain('Regner');
});
