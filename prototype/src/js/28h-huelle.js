// ---------- Frühbeet, Folientunnel, Gewächshaus (Etappe W, I9): ein eigenes Klima über einem Beet ----------
// spec.huelle = { k: Bauart, y, d: fertig seit, s: Seite der Tür (0 vorn, 1 hinten, 2 rechts, 3 links), auto: 1 mit Fensteröffner }.
// Drinnen ist es wärmer und windstill, Regen kommt nicht hinein: früher säen und länger ernten, trockene Blätter, dafür gießen und lüften.
// Lüften: Eingriffe „hauf“ (ab jetzt bei Wärme offen, in kühlen Nächten zu) und „hzu“ (bleibt zu) gelten, bis der andere kommt.
// Wie beim Unkraut zählt Versäumtes nur an gelebten Tagen; Vorschau und Sterne nehmen an, dass künftig richtig gelüftet wird.
// zu, auf: Grad am Tag über der Außenluft bei Sonne im Sommer (Wetter und Jahreszeit dämpfen); nacht: Grad in kühlen Nächten.
// Unbeheizt bleibt nachts wenig Wärme (Messungen an Tunneln: wenige Grad). Die einzelnen Zahlen sind geschätzt.
const HUELLE = kat('HUELLE', {
  kasten: { n: 'Frühbeet', a: 'das Frühbeet', in: 'im Frühbeet', zu: 8, auf: 3, nacht: 3, frueh: 28, spaet: 14, rand: 0.06, max: 4, h: 0.42, offen: 1,
    t: 'Ein Holzrahmen mit Fenstern darauf. Salat, Radieschen und Kohlrabi starten vier Wochen früher. Ist es warm, liegen die Fenster daneben.',
    schritte: [['any', 1, 'Rahmen zimmern'], ['dry', 1, 'Fenster auflegen']] },
  tunnel: { n: 'Folientunnel', a: 'den Folientunnel', in: 'im Folientunnel', zu: 9, auf: 4, nacht: 2, frueh: 21, spaet: 14, rand: 0.3, max: 8, h: 1.95,
    t: 'Bögen mit Folie darüber, schnell gebaut. Hält Regen von Tomaten und Gurken ab, kühlt nachts aber am meisten aus.',
    schritte: [['frost', 1, 'Bögen setzen'], ['dry', 1, 'Folie spannen']] },
  haus: { n: 'Gewächshaus', a: 'das Gewächshaus', in: 'im Gewächshaus', zu: 10, auf: 3, nacht: 3.5, frueh: 28, spaet: 21, rand: 0.6, max: 8, h: 2.3,
    t: 'Ein kleines Haus mit Tür und einem Gang um das Beet. Am längsten warm, dafür am meisten Arbeit beim Bauen.',
    schritte: [['frost', 3, 'Fundament'], ['any', 2, 'Rahmen aufstellen'], ['dry', 2, 'Verglasen'], ['any', 1, 'Tür und Dachfenster']] }
});
const HAUTO = { n: 'Automatischer Fensteröffner', t: 'Ein Zylinder mit Wachs: Es dehnt sich in der Wärme aus und drückt das Fenster auf, ganz ohne Strom. Danach lüftet es sich von selbst.', schritte: [['any', 1, 'Fensteröffner anschrauben']] };
// Liegt der ganze Garten unter Glas (gelaende.innen), gilt dieses Klima für jedes Beet; gelüftet wird von selbst, abbauen geht nicht
const hRaum = (s) => (GEL.innen && (!s || drinnen(s.x, s.z)) ? { k: GEL.innen, y: 2000, d: 1, s: 0, auto: 1, raum: 1 } : null);
const HACTS = ['hauf', 'hzu'], HTOTEN = 38; // ab so viel Grad drinnen nimmt jede Pflanze Schaden
const HFRUCHT = kat('HFRUCHT', { T: 1, I: 1, U: 1, Y: 1, W: 1, Q: 1, B: 1, b: 1, e: 1 }); // trägt länger, wenn der Frost später kommt
const hName = (k) => (REG.huelle && REG.huelle[k] && REG.huelle[k].n) || HUELLE[k].n;
const hSatz = (k) => (REG.huelle && REG.huelle[k] && REG.huelle[k].t) || HUELLE[k].t;
const hSchritte = (k) => (REG.huelle && REG.huelle[k] && REG.huelle[k].form === 'rohr' ? [['frost', 1, 'Rohre stecken'], ['any', 1, 'Rohre verbinden'], ['dry', 1, 'Folie spannen'], ['any', 1, 'Tür und Seitenrolle']] : HUELLE[k].schritte);
const sanHuelle = (h) => (h && HUELLE[h.k] ? Object.assign({ k: h.k, y: Math.round(Math.max(2000, Math.min(2200, +h.y || 2026))), d: Math.round(Math.max(1, Math.min(366, +h.d || 1))), s: [0, 1, 2, 3].includes(h.s) ? h.s : 0 }, h.auto ? { auto: 1 } : {}) : null);
// Sonne am Tag d: 0,4 im Dezember bis 1 im Juni, unter Wolken weniger
const hSonne = (d) => (0.7 - 0.3 * Math.cos(2 * Math.PI * (d + 10) / 365)) * (WX.rain[d] >= 4 ? 0.35 : WX.rain[d] >= 1 ? 0.65 : 1);
const hWarmZu = (k, d) => WX.tmax[d] + HUELLE[k].zu * hSonne(d); // so warm wird es drinnen, wenn zu bleibt
// So lüftet jemand, der hinsieht: 0 zu, 1 am Tag offen, 2 abgedeckt (nur Frühbeet: Fenster ganz herunter)
const hGut = (k, d) => (HUELLE[k].offen && WX.tmax[d] >= 20 && WX.tmin[d] >= 8 ? 2 : hWarmZu(k, d) > 25 ? 1 : 0);
// Was gilt am Tag d: 'auf' oder 'zu'. Ohne Eingriff so, wie es beim Bau (oder zum Jahresanfang) passte
const hRegel = (b, d) => {
  const h = b.huelle; let r = h.y === st.year && [0, 1, 2, 3].some((i) => hGut(h.k, Math.min(366, h.d + i)) > 0) ? 'auf' : 'zu', dd = h.y === st.year ? h.d : 0;
  ACTS.forEach((e) => { if (e.b === b.id && HACTS.includes(e.t) && (e.y || Y0) === st.year && e.d <= d && e.d >= dd) { r = e.t === 'hauf' ? 'auf' : 'zu'; dd = e.d; } }); return r;
};
// Klima eines Beets über das Jahr, je Stand einmal gerechnet: von (erster Tag), s (0 zu, 1 offen, 2 abgedeckt), tx, tn; frost: erster Herbstfrost drinnen
const hKlima = (b) => {
  const h = b.huelle; if (!h || h.y > st.year) return null; if (THAUS && h.raum) return thKlima(b); // beheizt: 29t-treibhaus.js
  const heute = h.auto ? 0 : Math.floor(st.day), key = [h.k, h.y, h.d, h.auto, st.year, heute, h.auto ? '' : ACTS.filter((e) => e.b === b.id && HACTS.includes(e.t)).map((e) => e.t + e.d + '/' + e.y).join()].join('|');
  if (b._hk && b._hkey === key && b._hwx === WX) return b._hk;
  const H = HUELLE[h.k], von = h.y < st.year ? 1 : h.d, s = new Uint8Array(368), tx = new Float32Array(368), tn = new Float32Array(368), gm = new Float32Array(368);
  let r = 'zu', dd = -1; if (!h.auto) { r = hRegel(b, von); dd = von; } const E = h.auto ? [] : ACTS.filter((e) => e.b === b.id && HACTS.includes(e.t) && (e.y || Y0) === st.year && e.d > von).sort((p, q) => p.d - q.d);
  for (let d = 1; d <= 366; d++) {
    while (E.length && E[0].d <= d) r = E.shift().t === 'hauf' ? 'auf' : 'zu';
    const gut = hGut(h.k, d); s[d] = h.auto || d > heute ? gut : r === 'zu' ? 0 : Math.max(1, gut);
    const N = (z) => (z === 2 ? 0 : H.nacht * (WX.tmin[d] < 8 ? 1 : 0.4)), T = (z) => (z === 2 ? 0 : (z ? H.auf : H.zu) * hSonne(d));
    tx[d] = WX.tmax[d] + T(s[d]); tn[d] = WX.tmin[d] + N(s[d]); gm[d] = (T(gut) + N(gut)) / 2; // Reife rechnet mit guter Lüftung, sonst springen die Termine jeden Tag
  }
  let af = 367; for (let d = autumnFrom(); d <= 366; d++) if (WX.tmin[d] + (d >= von ? H.nacht : 0) <= -1) { af = d; break; }
  b._hkey = key; b._hwx = WX; return (b._hk = { k: h.k, von, s, tx, tn, gm, frost: af, sig: h.k + von });
};
let hMerk = null; // während einer Rechnung (runSim) steht das Klima je Beet fest: nicht für jedes Feld und jeden Tag neu prüfen, ob es noch gilt
const hKlimaFest = (b) => { if (!hMerk) return hKlima(b); if (!hMerk.has(b)) hMerk.set(b, hKlima(b)); return hMerk.get(b); };
const hAn = (b, d) => { const K = b.huelle ? hKlimaFest(b) : null; return K && d >= K.von ? K : null; };
// Dach und Wände da? Dann bleiben Regen, Sturm, Katze, Vögel, Hühner und wilde Gäste draußen
const hDicht = (b, d) => { const K = hAn(b, Math.floor(d)); return !!K && K.s[dI(d)] < 2; };
const hNacht = (b, d) => { const K = hAn(b, Math.floor(d)); return K ? K.tn[dI(d)] - WX.tmin[dI(d)] : 0; };
// Saat- und Pflanzfenster in diesem Beet; vor dem Beginn der Rechnung (Mitte März) wird nicht gepflanzt
const winIn = (x, b) => { const w = WIN[x], h = b && b.huelle && !(THAUS && b.huelle.raum) ? b.huelle : null; const f = b && b.form ? formFrueh(b) : 0; if (!w || (!h && !f) || isPerennial(x)) return w; const H = h ? HUELLE[h.k] : { frueh: 0, spaet: 0 }; return [Math.max(Math.min(w[0], NSTART), w[0] - H.frueh - f), Math.min(330, w[1] + H.spaet)]; };
// Mehrertrag durch die längere Ernte: Wurzel aus dem Verhältnis der Erntezeiten, höchstens ein Drittel mehr
const hErtrag = (b, p) => { if (b._hk && b._hk.th) return HFRUCHT[p.k] ? 1.25 : 1; if (!b._hk || !HFRUCHT[p.k] || !p.hw || !p.hw0 || p.a < b._hk.von - 30) return 1; const aus = Math.max(7, p.hw0[1] - p.hw0[0]), drin = Math.max(0, p.hw[1] - p.hw[0]); return Math.max(1, Math.min(1.33, Math.sqrt(drin / aus))); };
// Hitze unter Glas zusätzlich zur Hitze draußen: Blüten fallen ab der Schwelle der Kultur, ab 38 °C verbrennt alles
const hHitze = (K, k, p, d) => { if (K.s[d] === 2 || d < p.a + 5) return 0; const t = K.tx[d], H = HEAT[k]; return (H && t > H ? Math.max(0, 0.025 * Math.min(2, (t - H) / 2) - heatDmg(k, p, d)) * (K.s[d] ? 0.3 : 1) : 0) + (K.s[d] === 0 && t > HTOTEN ? 0.05 * Math.min(2, (t - HTOTEN) / 4) : 0); };
// ---- Aufgaben ----
const hKurz = (k) => hName(k).replace(/ \(.*\)$/, ''); // auf Knöpfen und in Aufgaben ohne das Wort in Klammern
const hTask = (b, d) => {
  const h = b.huelle, K = hAn(b, d); if (!K || h.auto || d > 364 || !b.cells.some((c) => phaseOf(c, d))) return null; const r = hRegel(b, d);
  if (r === 'zu') { const q = [d, d + 1, d + 2].find((x) => hWarmZu(h.k, x) > 30); return q ? { act: 'hauf', n: true, t: hKurz(h.k) + ' lüften: ' + (q === d ? 'heute' : q === d + 1 ? 'morgen' : 'übermorgen') + ' wären es drinnen ' + Math.round(hWarmZu(h.k, q)) + ' °C' } : null; }
  let m = 0; for (let i = 0; i < 5; i++) m += WX.tmax[Math.min(366, d + i)] / 5;
  return m < 11 ? { act: 'hzu', n: false, t: hKurz(h.k) + ' zumachen: Es bleibt kühl, so hält es die Wärme' } : null;
};
// Neuer Tag: Wer nicht lüftet, bekommt die Folgen zu sehen (neu rechnen, höchstens alle zwei Tage)
let hNeuT = 0;
const hNeuerTag = (d) => { if (Math.abs(d - hNeuT) < 2) return; if (BEDS.some((b) => b.huelle && !b.huelle.auto && hRegel(b, d) === 'zu' && hGut(b.huelle.k, d) > 0)) { hNeuT = d; runSim(); scheduleThumbs(); } };
// War das Spiel zu, hat die Figur gelüftet: Verpasste Tage schaden nicht
const hFuell = (d0, d1) => { let n = 0; BEDS.forEach((b) => { if (!b.huelle || b.huelle.auto) return; for (let d = Math.max(d0, b.huelle.y === st.year ? b.huelle.d : 1); d <= d1; d++) { const t = hTask(b, d); if (t && !hasAct(t.act, b.id, d)) { ACTS.push({ t: t.act, b: b.id, d, y: st.year }); n++; } } }); return n; };
// ---- Platz ----
const hRand = (s) => (s && s.huelle && !s.huelle.raum ? HUELLE[s.huelle.k].rand : 0);
const hBeetNah = (x, z, r) => BEDS.some((b) => { const m = hRand(b); return m && Math.abs(b.x - x) < b.w / 2 + m + r && Math.abs(b.z - z) < b.d / 2 + m + r; });
const hSperrt = (x, z, r) => hBeetNah(x, z, r) || waldNah(x, z, r);
const HSEITE = [[0, 1], [0, -1], [1, 0], [-1, 0]]; // vorn, hinten, rechts, links
const hTuer = (b, m, s, weit) => [b.x + HSEITE[s][0] * (b.w / 2 + m + weit), b.z + HSEITE[s][1] * (b.d / 2 + m + weit)];
// Passt die Bauart über dieses Beet? { s: Türseite } oder { nein: Grund }. Fehlt nur ringsum Platz, darf das Beet
// bis zu 1,2 m rücken: { s, x, z, weg: Meter }
const HRUECK = (() => { const L = []; for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const w = Math.hypot(i, j) / 10; if (w && w <= 1.2) L.push([i / 10, j / 10, w]); } return L.sort((p, q) => p[2] - q[2]); })();
const hPasst = (b, k) => {
  const H = HUELLE[k]; if (b.form) return { nein: 'Über ' + FORM[b.form.k].dat + ' passt das nicht.' }; if (Math.min(b.nx, b.nz) > H.max) return { nein: 'Das Beet ist zu breit, höchstens ' + m1(H.max * CELL) + ' m.' };
  if (k === 'kasten' && b.rank) return { nein: 'Die Rankhilfe ist zu hoch für ein Frühbeet.' };
  const bl = blockers().filter((q) => !(q[0] === 'r' && Math.abs(q[1] - b.x) < 1e-6 && Math.abs(q[2] - b.z) < 1e-6) && q[5] !== b.id), p = hPlatz(b, k, b.x, b.z, bl);
  if (!p.nein || k === 'kasten') return p;
  for (const [dx, dz, weg] of HRUECK) { const x = Math.round((b.x + dx) * 20) / 20, z = Math.round((b.z + dz) * 20) / 20; if (!gelBeet(x, z, b.w / 2, b.d / 2)) continue; const q = hPlatz(b, k, x, z, bl); if (!q.nein) return { s: q.s, x, z, weg }; }
  return p;
};
const hPlatz = (b, k, x0, z0, bl) => {
  const m = HUELLE[k].rand, hw = b.w / 2 + m, hd = b.d / 2 + m, y = terraceY(b.x, b.z), im = (x, z, r) => inLawn(x, z, r) && Math.abs(terraceY(x, z) - y) < 0.02;
  if (m > 0.1) for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) if (!im(x0 - hw + 2 * hw * i / 6, z0 - hd + 2 * hd * j / 6, 0.04)) return { nein: 'Zu nah am Rand: Ringsum fehlen ' + Math.round(m * 100) + ' cm.' };
  if (m > 0.1 && bl.some(([q, x, z, a, c]) => (q === 'r' ? Math.abs(x - x0) < hw + a - 0.12 && Math.abs(z - z0) < hd + c - 0.12 : Math.hypot(Math.max(0, Math.abs(x - x0) - hw), Math.max(0, Math.abs(z - z0) - hd)) < a - 0.08))) return { nein: 'Ringsum müssen ' + Math.round(m * 100) + ' cm frei sein. Da steht etwas im Weg.' };
  if (k !== 'haus') return { s: 0 };
  const frei = (x, z) => im(x, z, 0.25) && !bl.some(([q, bx, bz, a, c]) => (q === 'r' ? Math.abs(x - bx) < a && Math.abs(z - bz) < c : Math.hypot(x - bx, z - bz) < a)), o = { x: x0, z: z0, w: b.w, d: b.d };
  const s = [0, 2, 3, 1].find((q) => frei(...hTuer(o, m, q, 0.25)) && frei(...hTuer(o, m, q, 0.45))); return s == null ? { nein: 'Vor der Tür ist kein Platz.' } : { s };
};
// Wege: um den Tunnel herum, in das Haus durch die Tür
const hBlock = (b) => {
  const h = b.huelle; if (!h || h.raum || h.k === 'kasten') return []; const m = HUELLE[h.k].rand, hw = b.w / 2 + m, hd = b.d / 2 + m, t = 0.13, id = b.id;
  if (h.k === 'tunnel') return [['r', b.x, b.z + 1e-4, hw + 0.12, hd + 0.12, id]];
  const out = [], T = 0.42; // halbe Türbreite im Laufraster
  HSEITE.forEach(([sx, sz], q) => { const x = b.x + sx * hw, z = b.z + sz * hd, l = (sx ? hd : hw) + t; if (q !== h.s) { out.push(['r', x, z, sx ? t : l, sx ? l : t, id]); return; } const w = (l - T) / 2; [-1, 1].forEach((e) => out.push(['r', x + (sx ? 0 : e * (T + w)), z + (sx ? e * (T + w) : 0), sx ? t : w, sx ? w : t, id])); });
  return out;
};
