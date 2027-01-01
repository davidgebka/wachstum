// ---------- Ereignisse (G4, sichtbar seit E49): höchstens eins im Monat, gutartig, ohne Zeitdruck ----------
// Händler (REG.haendler) steht ein paar Tage am Zugang und tauscht gegen eigene Ernte, Besuch aus der Nachbarschaft kommt herein und schaut sich um.
// Zugvögel (REG.zug) ziehen jedes Jahr in ihrer Zeit über den Garten; das hängt nur am Tag und steht nicht im Spielstand. Nie im Tutorial, nie beim Vorspulen.
// st.ereig = { id, y, d, a: [{ t: 'fund' | 'samen' | 'reiser', k, w: weg }], q: Nachbar, f: fertig }. Bilder: 85zf-ereignisbild.js
const EREIGDAU = { haendler: 6, besuch: 3 }, ZUGDAU = 4;
const ereigAn = (id) => { const e = st.ereig, t = e ? tagNr(st.year, st.day) - tagNr(e.y, e.d) : -1; return e && e.id === id && !e.f && t >= 0 && t < EREIGDAU[id] ? e : null; };
// Was der Händler dabeihat: ein Fundstück, Samen, die in der Sammlung fehlen, im Winter Edelreiser
const haendlerWare = (d) => {
  if (!REG.haendler) return []; const n = st.year * 31 + d, nimm = (L, i) => (L.length ? L[(n * 7 + i * 13) % L.length] : null), A = [];
  const f = nimm(fundAn() ? fundRest().filter((id) => /^(deko|farbe):/.test(id)) : [], 0); if (f) A.push({ t: 'fund', k: f });
  const S = kultListe().filter((k) => CROP[k] && !st.seeds[k] && FAM[k] !== 'Pilze'), R = d >= seas('boerseOffenVon') && d <= seas('reiserBis') ? baumArten().flatMap((a) => OSORT[a].map((v) => v.id)).filter((v) => !st.reiser[v]) : [];
  const r = nimm(R, 1); if (r) A.push({ t: 'reiser', k: r }); for (let i = 0; A.length < 3 && S.length && i < 3; i++) A.push({ t: 'samen', k: S.splice((n * 7 + i * 13) % S.length, 1)[0] }); return A;
};
const wareName = (o) => (o.t === 'fund' ? fundName(o.k) : o.t === 'samen' ? 'Samen: ' + nmK(o.k) : 'Edelreiser: ' + OBST[sortArt(o.k)].n + ' ‚' + sortOf(sortArt(o.k), o.k).n + '‘');
// Der Preis: eine kleine Menge von dem, wovon gerade am meisten da ist. Jede Ware möchte etwas anderes, soweit es reicht
const warePreis = (i) => { const L = Object.keys(yearPick(true)).filter((k) => CROP[k] && haltDa(k) >= nbMenge(k)).sort((a, b) => haltDa(b) / nbMenge(b) - haltDa(a) / nbMenge(a) || (a < b ? -1 : 1)); return L.length ? { k: L[i % L.length], kg: nbMenge(L[i % L.length]) } : null; };
CMD.tausch = (i) => {
  const e = ereigAn('haendler'), o = e && e.a[i], p = o && !o.w && warePreis(i); if (!p) return null;
  if (o.t === 'reiser' && !CMD.tact('reiser', 'boerse', { v: o.k })) return null;
  verbrauch(p.k, p.kg); o.w = 1; if (o.t === 'fund') PROFILE.unlocks.items[o.k] = [st.year, today()]; if (o.t === 'samen' && !st.seeds[o.k]) st.seeds[o.k] = st.year;
  JOUR.push({ t: 'note', y: st.year, d: today(), txt: REG.haendler.n + ': ' + nbKg(p.kg) + ' ' + nmK(p.k) + ' gegen ' + wareName(o) + ' getauscht.' }); save(); return { o, p };
};
// Zugvögel: je Zeitfenster ein Zug im Jahr, der Tag wechselt von Jahr zu Jahr. Liefert das Fenster oder null
const zugStart = (i, y) => { const [a, b] = REG.zug.w[i]; return a + (y * 31 + i * 17) % (b - a + 1); };
const zugHeute = (y, d) => { if (!REG.zug) return null; const i = REG.zug.w.findIndex((_, j) => { const s = zugStart(j, y); return d >= s && d < s + ZUGDAU; }); return i < 0 ? null : { i, s: zugStart(i, y), nord: !!REG.zug.w[i][2] }; };
const zugText = (z) => REG.zug.n + (z.nord ? ' ziehen nach Norden. ' : ' ziehen nach Süden. ') + REG.zug.t;
const ereigNeu = (id, d) => {
  const e = { id, y: st.year, d }; if (id === 'haendler') { e.a = haendlerWare(d); if (!e.a.length) return null; }
  else { const w = nbWunsch(), L = nbListe().filter((q) => nbDa(q) && !(w && w.q === q)); if (!L.length) return null; e.q = L[(st.year * 7 + d) % L.length].id; }
  return (st.ereig = e);
};
const ereigTag = (d) => {
  if (st.tut != null || st.speed >= 0.5 || festHeute()) return;
  const z = zugHeute(st.year, d); if (z && z.s === d) { toast('Schau nach oben: ' + zugText(z), null, null, 8000); JOUR.push({ t: 'note', y: st.year, d, txt: zugText(z) }); save(); return; }
  const mon = Math.floor((d - 1) / 30), key = st.year * 100 + mon;
  if (st.ereigM === key || (st.ereig && ereigAn(st.ereig.id))) return;
  // ~4 % Chance je ruhigem Tag (im Schnitt rund eins pro Monat, aber höchstens eins)
  if (((st.year * 37 + d * 17) % 100) >= 4) return;
  st.ereigM = key; const W = (st.year * 7 + mon) % 2 ? ['haendler', 'besuch'] : ['besuch', 'haendler'], e = ereigNeu(W[0], d) || ereigNeu(W[1], d); if (!e) return;
  if (e.id === 'haendler') { toast(REG.haendler.n + ' ist da und tauscht gegen Ernte aus deinem Garten.', () => haendlerDialog(), 'Ansehen', 9000); JOUR.push({ t: 'note', y: st.year, d, txt: REG.haendler.n + ' war da.' }); }
  else { const q = nbVon(e.q); toast(q.n + ' kommt zu Besuch und schaut sich um.', null, null, 7500); JOUR.push({ t: 'note', y: st.year, d, txt: q.n + ' war zu Besuch.' }); }
  save();
};
