// Am Zaun (28t-nachbarn.js, 85z4-nachbarn.js): Wünsche und Geschenke, Hydrant, Samenbomben, Weg durchs Tor, Speichern
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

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
  const s = await rechner({ region: 'sued' }).evaluate(() => { const E = window.__E; E('nbTag(200)'); return [E('nbListe().length <= 2 && REG.nbPause === 27'), E('CMD.hydrant()'), E('CMD.bombe()'), E('strTasks(200).length'), E('torWeg()'), E('rasenBluete(200)')]; });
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
test('New York, dritte Runde: Maulbeeren dünnt niemand aus, der Nistkasten ist für Meisen, der Regenmantel nur bei Regen', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E, o = {}; const t = E('GARD.trees[0].id');
    o.duenn = E(`[...Array(200)].map((_, i) => treeCan('thin', '${t}', {}, 100 + i)).every((g) => g !== '')`); o.nest = E("rolePl('laus')");
    o.name = E("(() => { const a = st.chr; st.chr = Object.assign({}, a, { name: 'Gärtnerin' }); const x = figN() + ' ' + figN(1); st.chr = Object.assign({}, a, { name: 'Luz' }); const y = figN(); st.chr = a; return x + ' ' + y; })()");
    o.jacke = E("['regen', 'heiss', 'kalt', ''].map((wear) => NATIV_PUP.kleid({ wear }, 'idle', 0, false, false, { jacket: true }).top)"); return o; });
  expect(r.duenn).toBe(true); expect(r.nest).toBe('Meisen'); expect(r.name).toBe('Die Figur die Figur Luz');
  expect(r.jacke.map((x) => x === 'regen')).toEqual([true, false, false, true]);
});
test('Passanten tragen bei Regen nicht alle dasselbe, manche haben einen Schirm', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E; E("st.day = [...Array(330)].map((_, i) => i + 20).find((d) => wearOf(d).w === 'regen') + 0.5"); return E("[...Array(35)].map((_, los) => passantKleid({ bas: Object.assign(sanChr(CHR0), { los }) })).map((c) => [c.hold || '', c.wear, c.mantel, c.stiefel])"); });
  const schirm = r.filter((c) => c[0] === 'schirm'), mantel = r.filter((c) => c[1] === 'regen');
  expect(schirm.length).toBe(12); expect(mantel.length).toBe(23); expect(new Set(mantel.map((c) => c[2])).size).toBe(7); expect(new Set(r.map((c) => c[3])).size).toBe(5);
});
test('Zuschauen bei „Schnell“: Handgriffe des Tages gebündelt, sonst bleibt der Schutt liegen', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E, o = {}; E("st.mode = 'cozy', dlg.open = false, st.watch = true, st.tut = null, st.day = 121");
    const lauf = (sp) => { E('st.speed = ' + sp); const a = E('schuttRest()'); for (let d = 121; d < 127; d++) { E('st.day = ' + d); E('raffTag(' + d + ')'); } return a - E('schuttRest()'); };
    o.langsam = lauf(0.05); o.schnell = lauf(1); return o; });
  expect(r.langsam).toBe(0); expect(r.schnell).toBeGreaterThan(2);
});
test('Wandbild: alte Bilder laden, ein einzelnes Motiv ist schneller getauscht, dasselbe Bild malt niemand noch einmal', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => window.__E(`(() => {
    const alt = { h: 'tag', m: ['blume', 'sonne', 'taube'] }, neu = sanWand(alt); st.nb = { [nbListe()[0].id]: { f: 1, l: 0, w: null } }; GARD.build = null;
    const tage = (w) => { GARD.build = null; const ok = CMD.wandbild(w), n = ok ? buildDays(GARD.build.steps) : 0; GARD.build = null; return n; };
    const out = { neu, unsinn: sanWand({ h: 'tag', m: ['blume', 'x', 'taube'] }), fremd: sanWand(Object.assign({}, alt, { a: 'x', s: 3 })).a, erst: tage(alt) }; GARD.wandbild = alt;
    return Object.assign(out, { gleich: tage(alt), eins: tage({ h: 'tag', m: ['blume', 'hahn', 'taube'] }), schrift: tage(Object.assign({}, alt, { t: 'paz' })), ganz: tage(Object.assign({}, alt, { g: 'wasser' })),
      gross: tage(Object.assign({}, alt, { a: 'gross' })), wurf: Array.from({ length: 40 }, wandWurf).every(Boolean), alle: WANDK.m.every((k) => WANDM[k]) && ['a', 'g', 's', 'h', 't'].every((k) => WANDK[k].every((v) => WANDREIHE[k][1][v])) }); })()`));
  expect(r).toMatchObject({ neu: { h: 'tag', m: ['blume', 'sonne', 'taube'], a: 'drei', g: 'huegel', s: 'flach', t: '' }, unsinn: null, fremd: 'drei', gleich: 0, wurf: true, alle: true });
  expect(r.eins).toBeGreaterThan(0); expect(r.eins).toBe(r.schrift); expect(r.eins).toBeLessThan(r.ganz); expect(r.gross).toBe(r.erst);
});

test('Tisch am Zaun: bauen, kochen verbraucht die Ernte, der Block isst, wer satt ist, hilft; ein leerer Tisch kostet nichts', async () => {
  const r = await rechner({ region: 'nyc' }).evaluate(() => { const E = window.__E, o = {}, J = (x) => JSON.parse(E('JSON.stringify(' + x + ')'));
    E("st.day = 215; st.tut = null; st.pick = []; st.rcp = {}; st.nb = undefined; delete GARD.build; GARD.mat = { z: 0, b: 0 }"); o.ohne = J("[CMD.tisch(), CMD.kochen('gumbo'), CMD.auftischen('T'), tischTasks(215).length, /Noch steht kein Tisch am Zaun.*Es fehlt Material/.test(tischZeile())]");
    E('GARD.mat = { z: 20, b: 20 }; CMD.tisch(); buildFinish()'); o.steht = J("[!!GARD.tisch, GARD.mat.b, !!st.goals.tisch, tischTasks(215).length]"); E('tischTag(215)'); o.leer = J('GARD.tisch');
    E("[['è', 1], ['T', 2], ['I', 1], ['Z', 1]].forEach(([k, kg]) => st.pick.push({ y: st.year, d: 215, b: 'I', k, kg })); rcpCheck()"); o.koch = J("[CMD.kochen('gumbo'), CMD.kochen('gumbo'), CMD.kochen('greens')]"); // der zweite Topf passt nicht mehr darauf, für den Kohl fehlt alles
    o.korb = J("[haltDa('T'), haltDa('è')].map((v) => Math.round(v * 100) / 100)"); o.roh = J("[CMD.auftischen('T'), +haltDa('T').toFixed(2)]"); E('WX.rain[215] = 0'); o.leute = J('[tischLeute(215), tischVoll()]');
    E('tischTag(215)'); o.nach = J('[tellerJahr(), tischVoll()]'); E('GARD.tisch.r = HANDTELLER - 1; WX.rain[216] = 0; tischTag(216)'); const s = E('schuttRest()'); o.hand = J("[GARD.tisch.h, CMD.hand('karren') !== '', GARD.tisch.h, CMD.hand('karren')]"); o.weg = s - E('schuttRest()');
    E("st.nb = { earl: { f: 0, l: 0, w: { k: 'r:okra', kg: 1, y: st.year, d: 217 } } }; GARD.tisch.L = []; st.rcp.okra = 1"); o.wunsch = J("[nbTasks(217)[0].btn, nbTasks(217)[0].line, CMD.schenken('earl').f, tischVoll(), GARD.koch]");
    E("GARD.tisch = { s: 1, L: [['T', 99], ['quatsch', 2], ['r:gibtsnicht', 1]], j: { 2026: 5, x: 1 }, h: 'viele' }; GARD.koch = { gumbo: 2, weg: 1 }; sanGard()"); o.san = J('[GARD.tisch, GARD.koch]'); return o; });
  expect(r.ohne).toEqual([false, 0, 0, 0, true]); // ohne Tisch sagt die Zeile, was dafür fehlt
  expect(r.steht).toEqual([true, 16, true, 0]); expect(r.leer).toEqual({ s: 1, L: [], j: {}, h: 0, r: 0 });
  expect(r.koch).toEqual([8, 0, 0]); expect(r.korb).toEqual([1.6, 0.7]); expect(r.roh).toEqual([4, 0.6]); expect(r.leute).toEqual([4, 12]); expect(r.nach).toEqual([4, 8]); // zwei kommen immer, zwei wegen der Abwechslung
  expect(r.hand).toEqual([1, true, 0, '']); expect(r.weg).toBe(3); expect(r.wunsch).toEqual(['Kochen', 'Mr. Earl hätte gern einen Teller Gebratene Okra', 1, 3, { gumbo: 1, okra: 1 }]);
  expect(r.san).toEqual([{ s: 1, L: [['T', 14]], j: { 2026: 5 }, h: 0, r: 0 }, { gumbo: 2 }]);
  const s = await rechner({ region: 'sued' }).evaluate(() => { const E = window.__E; E("GARD.tisch = { s: 1 }; sanGard()"); return [E('tischAn()'), E('GARD.tisch === undefined'), E('CMD.tisch()'), E('tischZeile()'), E("bauenItems().flat(2).some((x) => /Tisch am Zaun/.test(x))")]; }); expect(s).toEqual([false, true, false, '', false]);
});
test('Jedes Rezept lässt sich in jedem Garten aufschlagen, und Lieblingsgerichte der Nachbarn gibt es wirklich', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => JSON.parse(window.__E("JSON.stringify((() => { st.rcp = { weg: 2026 }; const eins = rcpKarte({}, RCP[0]); RCP.forEach((q) => { st.rcp[q[0]] = 2026; }); return { alle: RCP.map((q) => q[0]), eins, ohne: RCP.filter((q) => !rcpKarte({}, q).includes('Nachkochen')).map((q) => q[0]), isst: nbListe().flatMap((q) => q.isst || []) }; })())")));
    expect(r.alle.length, region).toBeGreaterThanOrEqual(22); expect(r.eins).not.toContain('Nachkochen'); expect(r.ohne, region).toEqual([]); r.isst.forEach((id) => expect(r.alle, region).toContain(id));
  }
});
test('Rezepte: Kennungen, die es nicht mehr gibt, fallen beim Laden aus der Sammlung', () => {
  const p = rechner({ region: 'sued' }); p.jetzt(() => window.__E("st.rcp = { salat: 2026, suppe: 2026 }; save()"));
  expect(p.neuLaden(() => {}).jetzt(() => window.__E("Object.keys(st.rcp).join()"))).toBe('suppe');
});
test('Andere Gärten stehen still: Nach einem Ausflug geht es dort weiter, wo man aufgehört hat', async () => {
  const lauf = async (weg) => { const p = rechner({ region: 'nyc' }); await p.evaluate((w) => { const E = window.__E; E("st.day = 150.5; st.tut = null; st.speed = 0.05; REGNEXT = " + (w ? "'sued'" : 'null') + "; save(); (() => { const p = JSON.parse(store.getItem(PKEY)); p.reg = 'nyc'; store.setItem(PKEY, JSON.stringify(p)); })()"); }, weg); const q = p.neuLaden((g) => { g.t -= 3 * 864e5; }); return q.evaluate(() => window.__E('Math.floor(st.day)')); };
  expect(await lauf(true)).toBe(150); expect(await lauf(false)).toBeGreaterThan(150);
});
