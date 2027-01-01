// ---------- Cozy-Modus: Panel, Stimmungen, Aufgaben, Ernten, Samentüten ----------
// Alles hier ist Darstellung. Wirkungen auf das Modell laufen über CMD, genau wie im Planungsmodus.
const MOODS = {
  ok: ['zufrieden', UIC.stimmungOk], dry: ['durstig', UIC.wasser], hungry: ['hungrig', UIC.stimmungHunger], sick: ['krank', UIC.erde],
  tight: ['zu eng', UIC.stimmungEng], aphid: ['Läuse', UIC.stimmungLaus], ripe: ['erntereif', UIC.stimmungReif], young: ['wächst an', UIC.stimmungJung], hurt: ['Schnecken', UIC.stimmungSchnecke], pee: ['markiert', UIC.stimmungMarkiert],
  heal: ['erholt sich', UIC.stimmungErholt], cared: ['gut versorgt', UIC.stimmungGepflegt], free: ['frei', UIC.stimmungFrei], cold: ['friert', UIC.vlies],
  bloom: ['blüht', UIC.stimmungBluete], heavy: ['trägt schwer', UIC.stimmungSchwer], dense: ['zu dicht', UIC.stimmungDicht], weeds: ['überwuchert', UIC.stimmungDicht], rest: ['ruht', UIC.stimmungRuht]
};
// was hilft: kurze Hinweise; traurig schaut nur, wem man gerade helfen kann
const TIP = { dry: GIBT.wasser ? 'Gießen hilft.' : 'Hier hilft nur Regen; Mulch hält die Feuchte im Boden.', hungry: DUENGER ? DW.hilft : 'Jauche hilft.', sick: 'Kranke Blätter abzupfen.', weeds: 'Jäten hilft, Mulch beugt vor.', aphid: 'Läuse abspritzen.', cold: VLIES + ' auflegen.', hurt: 'Schnecken absammeln.', pee: 'Gleich mit der Gießkanne abspülen.', ripe: 'Ernten!', tight: 'Ausdünnen hilft: Dann haben die übrigen Platz.', heal: 'Erholt sich von allein.', young: 'Wächst gerade an.', cared: 'Das tut gut.' };
const SADM = ['dry', 'hungry', 'sick', 'cold', 'aphid', 'hurt', 'pee', 'weeds', 'ripe'];
const MOODACT = { dry: 'water', hungry: 'comp', sick: 'leaf', aphid: 'spray', cold: 'fleece', hurt: 'slug', pee: 'water', weeds: 'weed', ripe: 'harvest', tight: 'duenn' };
const recent = (t, b, d, n) => actsOf(t, b.id, st.year).some((e) => e.d <= d && e.d > d - n);
// Eine einzige Stelle bewertet die Pflanze, mit festen Schwellen aus denselben Modellwerten wie im Planungsmodus
const moodOf = (c, d) => {
  const p = phaseOf(c, d); if (!p) return { k: 'free', why: stageText(c, d) };
  const dd = dI(d), b = c.b, pi = c.plan.indexOf(p), age = d - p.a, fd = Math.floor(d);
  if (c.hs[dd] > 0.02) return recent('leaf', b, fd, 5) ? { k: 'cared', why: 'kranke Blätter sind ab, Krautfäule an ' + pct(c.hs[dd]) + ' der Blätter' } : { k: 'sick', why: 'Krautfäule an ' + pct(c.hs[dd]) + ' der Blätter' };
  // der Hund hat die Pflanze markiert: heute oder morgen abspülen hilft, danach werden die Spitzen braun
  const mk = SIM.mark && SIM.mark.find((e) => e.k === c.k && fd >= e.d && fd - e.d < 24);
  if (mk && fd - mk.d <= 1 && !recent('water', b, fd + 1, 2)) return { k: 'pee', why: (GARD.dog ? GARD.dog.n : 'Der Hund') + ' hat hier markiert. Gleich abspülen, dann bleiben die Spitzen grün' };
  if (mk && !mk.rin) return { k: 'heal', why: 'braune Blattspitzen: ' + (GARD.dog ? GARD.dog.n : 'der Hund') + ' hat hier markiert. Wächst sich aus' };
  if (SIM.boar && SIM.boar.some((v) => fd >= v.d && fd - v.d < 24 && v.d >= p.a && v.dig.some((e) => e.k === c.k))) return { k: 'heal', why: wildArt().why + ', ' + pct(c.sd[dd]) + ' geschädigt' };
  if (c.sd[dd] > 0.2 && age < 35) {
    if (SIM.sp[dd] > 1.6 && !b.collar && SLUG[p.k] && !recent('slug', b, fd, 3)) return { k: 'hurt', why: 'Schnecken fressen, ' + pct(c.sd[dd]) + ' geschädigt' };
    const cat = SIM.cat && SIM.cat.some((e) => e.k === c.k && e.d <= fd && e.d >= p.a);
    return { k: 'heal', why: pct(c.sd[dd]) + (cat ? ' von der Katze aufgescharrt' : ' durch Schnecken oder Frost geschädigt') };
  }
  // friert nur, was die Rechnung auch schädigt: frostempfindliche Kulturen, sobald sie aufgelaufen sind
  if (WX.tmin[dd] + mauerWarm(b) + hNacht(b, d) < 0.5 && age < 40 && FROSTK[p.k] && age0(p, d) >= (EMERGE[p.k] || 0) && !fleeceOnAt(b, d) && !isPerennial(p.k)) return { k: 'cold', why: 'Nachtfrost ' + Math.round(WX.tmin[dd]).toString().replace('-', '−') + ' °C' };
  if (b._ap && b._ap[dd] > 0.3 && APH[p.k] >= 0.5 && !recent('spray', b, fd, 4)) return { k: 'aphid', why: 'Blattläuse im Beet, ' + (b._ld[dd] > 0.2 ? 'Marienkäfer helfen schon' : 'noch kaum Marienkäfer') };
  if (ukAt(c, d) > UK.aufgabe && SS(p.a, p.m, d) < 0.6 && !recent('weed', b, fd, 3)) return { k: 'weeds', why: ukNamen(d) + ' überwuchert sie, Bewuchs ' + pct(ukAt(c, d)) };
  const sw = wstressAt(c, d, 3); if (sw < 0.6 && !recent('water', b, fd, 2)) return { k: 'dry', why: 'bekommt ' + pct(sw) + ' des Wassers, das sie braucht' };
  // Hunger: dieselbe Regel wie die Aufgabe „Kompost geben“ (jetzt oder in den nächsten vier Wochen knapp, kein Kompost seit 30 Tagen)
  if (!LEGUM[p.k] && YLD[p.k] && !recent('comp', b, fd, 30)) { const s = nNeed(c, d); if (s < 0.72) return { k: 'hungry', why: 'bekommt bald nur ' + pct(s) + ' des Stickstoffs, den sie braucht' }; }
  if (YLD[p.k] && ripeIn(b, fd).some(([k]) => k === p.k)) return { k: 'ripe', why: 'reif, noch nicht eingesammelt' };
  const y = c.ys && c.ys[pi]; if (SPC[p.k] && y && y.room != null && platzArt(c, p, y.room) === 'eng') return { k: 'tight', why: 'hat ' + (y.room * SPC[p.k]).toFixed(1).replace('.', ',') + ' von ' + SPC[p.k] + ' Feldern Platz' };
  if (['weed', 'water', 'comp', 'spray', 'slug', 'fleece', 'leaf'].some((t) => recent(t, b, fd, 3))) return { k: 'cared', why: 'gerade gepflegt' };
  if (age < 14 && !isPerennial(p.k)) return { k: 'young', why: (SOWN[p.k] ? 'gesät' : 'gesetzt') + ' am ' + fmt(p.a) };
  return { k: 'ok', why: stageText(c, d).replace(/ · BBCH.*$/, '') };
};
// flaches Gesicht mit kleinem Zeichen, passend zu den Pflanzenbildern
const moodSVG = (k, s) => {
  const [t, col] = MOODS[k] || MOODS.ok, sad = ['dry', 'hungry', 'sick', 'cold', 'aphid', 'hurt', 'pee', 'weeds'].includes(k), flat = ['tight', 'free', 'heal', 'heavy', 'dense', 'rest'].includes(k);
  const mouth = sad ? '<path d="M8.5 16.2q3.5-2.6 7 0" stroke="' + UIC.weiss + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' : flat ? '<path d="M8.8 15.4h6.4" stroke="' + UIC.weiss + '" stroke-width="1.8" stroke-linecap="round"/>' : '<path d="M8.3 14.2q3.7 3.4 7.4 0" stroke="' + UIC.weiss + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  const glyph = { dry: '<path d="M20 1.5c1.6 2.2 2.6 3.6 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.4 1-2.8 2.6-5z" fill="' + UIC.wasser + '" stroke="' + UIC.weiss + '" stroke-width="1"/>', hungry: '<path d="M17.5 7.5c0-3.5 2.4-5.6 5.5-5.6 0 3.2-2.3 5.6-5.5 5.6z" fill="' + UIC.symbolGold + '" stroke="' + UIC.weiss + '" stroke-width="1"/>', sick: '<circle cx="20" cy="4.5" r="3.2" fill="' + UIC.symbolKrank + '" stroke="' + UIC.weiss + '" stroke-width="1"/>', aphid: '<ellipse cx="20" cy="4.6" rx="3.3" ry="2.6" fill="' + UIC.symbolLaus + '" stroke="' + UIC.weiss + '" stroke-width="1"/>', tight: '<path d="M16.5 4.5h7M16.5 4.5l2-2M16.5 4.5l2 2M23.5 4.5l-2-2M23.5 4.5l-2 2" stroke="' + UIC.stimmungEng + '" stroke-width="1.6" stroke-linecap="round"/>', pee: '<path d="M20 1.5c1.6 2.2 2.6 3.6 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.4 1-2.8 2.6-5z" fill="' + UIC.symbolGold + '" stroke="' + UIC.weiss + '" stroke-width="1"/>', hurt: '<path d="M17 2.5a3.6 3.6 0 1 0 6 3.8 2.2 2.2 0 1 1-2.6-3.2" fill="' + UIC.symbolSchnecke + '" stroke="' + UIC.weiss + '" stroke-width="1"/>', heal: '<rect x="16.6" y="2.6" width="7" height="3.6" rx="1.8" fill="' + UIC.symbolPflaster + '" stroke="' + UIC.weiss + '" stroke-width="1" transform="rotate(-30 20 4.4)"/>', ripe: '<circle cx="20" cy="4.5" r="3.4" fill="' + UIC.akzent + '" stroke="' + UIC.weiss + '" stroke-width="1"/>', cold: '<path d="M20 1v7M17 2.8l6 3.4M23 2.8l-6 3.4" stroke="' + UIC.vlies + '" stroke-width="1.5" stroke-linecap="round"/>', young: '<path d="M20 8V4.5M20 5.5c-1.8 0-2.8-1-2.8-2.6 1.8 0 2.8 1 2.8 2.6zM20 4.8c1.6 0 2.6-.9 2.6-2.4-1.6 0-2.6.9-2.6 2.4z" stroke="' + UIC.stimmungOk + '" stroke-width="1.2" fill="' + UIC.stimmungJung + '"/>', cared: '<path d="M20 8.2l-2.9-2.8a1.8 1.8 0 0 1 2.9-2.2 1.8 1.8 0 0 1 2.9 2.2z" fill="' + UIC.akzent + '" stroke="' + UIC.weiss + '" stroke-width="1"/>' }[k] || '';
  return '<svg class="mood" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" role="img" aria-label="' + t + '"><circle cx="12" cy="13" r="9.5" fill="' + col + '"/><circle cx="9" cy="11.3" r="1.25" fill="' + UIC.weiss + '"/><circle cx="15" cy="11.3" r="1.25" fill="' + UIC.weiss + '"/>' + mouth + glyph + '</svg>';
};
// Sterne statt Prozent: dieselbe Ertragsvorschau (evalPlan) wie im Planungsmodus
const starsN = (yf) => (yf == null ? -1 : yf >= 0.75 ? 3 : yf >= 0.5 ? 2 : yf > 0.15 ? 1 : 0);
const starSVG = (n) => { if (n < 0) return ''; let s = '<span class="stars" role="img" aria-label="' + n + ' von 3 Sternen">'; for (let i = 0; i < 3; i++) s += '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 2.5l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20l1.4-6.4-4.9-4.4 6.5-.7z" fill="' + (i < n ? UIC.stern : 'none') + '" stroke="' + UIC.sternRand + '" stroke-width="1.6" stroke-linejoin="round"/></svg>'; return s + '</span>'; };
let czPick = false, czAll = false;
const czStage = (c, d) => { const p = phaseOf(c, d), nx = c.plan.find((q) => q.a > d); return p ? stageText(c, d).replace(/ · BBCH.*$/, '') : nx ? 'bald: ' + nmK(nx.k) + ' ab ' + fmt(nx.a) : 'wartet auf Samen'; };
// Woran man die Reife erkennt (Spieletest 7, Punkt 97), höchstens zwei auf einmal
const reifZeile = (ks) => { const L = ks.filter((k) => REIF[k]).slice(0, 2); return L.length ? '<p class="reifZ"><span>So erkennst du es: ' + L.map((k) => '<b>' + esc(nmK(k)) + '</b> ' + esc(REIF[k])).join('. ') + '.</span></p>' : ''; };
// Was in diesem Beet in den nächsten sieben Tagen reif wird: [Kultur, Tage] oder null. Einmal am Tag gerechnet
const REIFTAGE = 7; let baldC = {}, baldKey = '';
const baldReif = (b, d) => { const key = [d, simVer, planVer, st.pick.length, st.year].join('|'); if (key !== baldKey) { baldKey = key; baldC = {}; } if (b.n in baldC) return baldC[b.n]; const da = ripeIn(b, d).map(([k]) => k); let r = null;
  for (let i = 1; i <= REIFTAGE && !r && d + i <= 366; i++) { const x = ripeIn(b, d + i).find(([k]) => !da.includes(k)); if (x) r = [x[0], i]; } return (baldC[b.n] = r); };
const baldWort = ([k, n]) => nmK(k) + (n === 1 ? ' ab morgen reif' : ' in etwa ' + n + ' Tagen reif');
const listK = (ks) => (ks.length < 2 ? ks.join('') : ks.slice(0, -1).join(', ') + ' und ' + ks[ks.length - 1]);
// ---------- Aufgaben ----------
// Alle Aufgaben des Modells (dieselben wie in der Planung) plus „reif zum Einsammeln“; jede bekommt eine Handlung der Figur
const CZT = { comp: 'hat Hunger: ' + DW.geben, water: 'ist durstig: gießen', leaf: 'kranke Blätter abzupfen', slug: 'Schnecken absammeln', weed: 'Unkraut jäten', fleece: 'Frost droht: ' + VLIES + ' auflegen', tie: 'Sturm kommt: anbinden', spray: 'Blattläuse abspritzen', poop: 'hatte Besuch: Katzenhaufen wegräumen', cover: 'für den Winter mit Laub abdecken' }, CZTV = { comp: 1, water: 1, poop: 1 };
// Baumaufgaben: act 'T:Art:…', tr: Baum
const TMOODK = { cut: 'dense', thin: 'heavy', waterT: 'dry', fleeceT: 'cold', rake: 'sick', monilia: 'sick', hotel: 'bloom' };
const treeTask = (t) => t.act && t.act.slice(0, 2) === 'T:';
const MODEL_ACTS = ['weed', 'braun', 'kwasser', 'comp', 'water', 'leaf', 'slug', 'fleece', 'tie', 'spray', 'turn', 'poop', 'cover', 'empty', 'mend', 'hauf', 'hzu', 'rute'];
// Knopf der Aufgabenkarte: das Verb des Handgriffs (C1)
const TVERB = { cut: 'Schneiden', thin: 'Ausdünnen', waterT: 'Gießen', fleeceT: 'Auflegen', netT: 'Auflegen', band: 'Anlegen', fall: 'Aufsammeln', rake: 'Rechen', mumien: 'Abnehmen', monilia: 'Schneiden', graft: 'Veredeln', reiser: 'Holen', hotel: 'Aufhängen', nest: 'Aufhängen', disc: 'Freihalten', mulchT: 'Mulchen', stuetz: 'Stützen', sturmobst: 'Aufsammeln' };
const AVERB = { comp: 'Düngen', water: 'Gießen', leaf: 'Abzupfen', slug: 'Sammeln', weed: 'Jäten', braun: 'Untermischen', kwasser: 'Gießen', fleece: 'Auflegen', tie: 'Anbinden', spray: 'Abspritzen', turn: 'Umsetzen', poop: 'Wegräumen', cover: 'Abdecken', rute: 'Schneiden', hauf: 'Lüften', hzu: 'Zumachen', empty: 'Leeren', mend: 'Flicken', cut: 'Ausgeizen', pile: 'Anlegen', nest: 'Aufhängen', feed: 'Nachfüllen', feeder: 'Aufhängen', zaun: 'Bauen', follow: 'Säen', harvest: 'Ernten' };
const czVerb = (t, o) => (o.act ? AVERB[o.act] || 'Erledigen' : o.gut ? 'Verstanden' : /säen/.test(t.t || '') ? 'Säen' : /pflanzen/.test(t.t || '') ? 'Pflanzen' : /unterlegen/.test(t.t || '') ? 'Unterlegen' : /stecken|legen/.test(t.t || '') ? 'Stecken' : 'Verstanden');
const czTaskOf = (t) => {
  const o = Object.assign({}, t), bn = t.b >= 0 && BEDS[t.b] ? beetN(BEDS[t.b]) : '';
  if (treeTask(t)) return Object.assign(o, { line: czTreeLine(t), icon: TMOODK[t.act.split(':')[1]] || 'ok', btn: TVERB[t.act.split(':')[1]] || 'Pflegen', sig: 'T|' + t.tr + '|' + t.act, w: 3 });
  if (t.shoots) o.act = 'cut'; else if (/^Nach (den|dem) .*Platz/.test(t.t)) o.act = 'follow'; else if (/^Laub nicht wegräumen/.test(t.t)) o.act = 'pile'; else if (/^Nistkasten/.test(t.t)) o.act = 'nest';
  if (o.act === 'feed' || o.act === 'feeder') o.line = o.act === 'feed' ? 'Futterhaus nachfüllen' : 'Futterhaus für den Winter aufhängen';
  if (THACTS.includes(o.act)) o.line = (bn ? bn + ': ' : '') + t.t;
  if (HACTS.includes(o.act) || o.act === 'rute') o.line = bn + ': ' + t.t;
  if (o.act === 'zaun') o.line = wildArt().warn;
  if (o.act === 'cover' && t.bs && t.bs.length > 1) o.line = t.bs.map(beetN).join(' und ') + ': für den Winter mit Laub abdecken';
  if (o.act === 'empty') o.line = regLbl('tank', 'Regentonne') + ' vor dem Frost leeren'; if (o.act === 'mend') o.line = regLbl('tank', 'Regentonne') + ' hat einen Riss: flicken';
  if (/^Kompost: /.test(t.t)) o.line = { turn: 'Kompost ist nass und fault: umsetzen', braun: 'Kompost riecht: Braunes untermischen', kwasser: 'Kompost ist zu trocken: gießen' }[o.act];
  if (!o.line) o.line = o.act === 'turn' ? 'Komposthaufen umsetzen' : CZT[o.act] ? bn + (CZTV[o.act] ? ' ' : ': ') + CZT[o.act] : o.act === 'follow' ? bn + ': Platz frei, etwas Neues säen' : o.act === 'pile' ? 'Laubhaufen für den Igel anlegen' : o.act === 'nest' ? 'Nistkasten für ' + rolePl('laus') + ' aufhängen' : (bn ? bn + ': ' : t.pre ? 'Fensterbank: ' : '') + t.t.replace(/: .*$/, '');
  o.icon = { comp: 'hungry', water: 'dry', leaf: 'sick', slug: 'hurt', weed: 'weeds', fleece: 'cold', tie: 'cold', spray: 'aphid', poop: 'heal', cover: 'cold', rute: 'heal', hauf: 'dry', hzu: 'cold', hummel: 'bloom', naehr: 'dry', thw: 'cold', thl: 'cold', empty: 'cold', mend: 'heal' }[o.act] || (o.act === 'follow' || t.pre || /säen|pflanzen|legen|stecken/.test(t.t) ? 'young' : 'ok');
  o.gut = !o.act && !!t.n; o.btn = czVerb(t, o); o.saat = !o.act && /^(Säen|Pflanzen|Stecken)$/.test(o.btn); // saat: Säen und Pflanzen nach Plan · gut: nur ein Hinweis, der Rundgang lässt ihn aus
  o.sig = (t.b >= 0 ? t.b : '-') + '|' + (o.act || t.t.slice(0, 40));
  o.w = (t.act && t.n ? 4 : 0) + (t.n ? 2 : 0) + (o.act ? 1 : 0);
  return o;
};
const czTasksAll = (d) => {
  // Obst pflücken: statt der Merkzettel-Aufgabe ein echter Korb, sobald genug reif ist
  // Kompost nur, wenn der Haufen für das Beet reicht
  const out = openTasks(d).filter((t) => !t.h && !(t.tr && !t.act && /pflücken/.test(t.t)) && !(t.act === 'comp' && BEDS[t.b] && heapLeft(d) < compNeed(BEDS[t.b]))).map(czTaskOf);
  GARD.trees.forEach((tr) => { const r = ripeTree(tr, d); if (r.length) out.push({ key: 'pickT|' + tr.id, tr: tr.id, b: -1, act: 'harvestT', ks: [r[0][0]], icon: 'ripe', btn: 'Ernten', w: 8, sig: 'T|' + tr.id + '|harvest', line: OBST[tr.art].baum + ': ' + nmK(r[0][0]) + ' sind reif' }); });
  BEDS.forEach((b) => { const r = ripeIn(b, d); if (r.length) out.push({ key: 'pick|' + b.id + '|' + r.map(([k]) => k).join(''), b: b.n, act: 'harvest', ks: r.map(([k]) => k), icon: 'ripe', btn: 'Ernten', w: 8, sig: b.n + '|harvest|' + r.map(([k]) => k).join(''), line: beetN(b) + ': ' + (r.length > 2 ? nmK(r[0][0]) + ', ' + nmK(r[1][0]) + ' und mehr' : listK(r.map(([k]) => nmK(k)))) + (r.length > 1 ? ' sind' : ' ist') + ' reif' }); });
  out.push(...nutzTasks(d), ...pflegeTasks(d), ...schuttTasks(d), ...strTasks(d), ...zweckTasks(d), ...landTasks(), ...empfTasks(d));
  return out.filter((t) => darf(AKTVON[t.act])).sort((a, b) => b.w - a.w);
};
// Am allerersten Tag höchstens drei Aufgaben, es rückt nichts nach (Punkt 230); ab morgen kommt der Rest
let czErst = null; const czErster = (d) => !!st.t0 && st.t0[0] === st.year && st.t0[1] === Math.floor(d);
const czTasks = (d) => { const L = czTasksAll(d); if (!czErster(d)) return L.slice(0, czLimit()); const k = REGK + st.t0; if (!czErst || czErst.k !== k) czErst = { k, s: new Set(L.slice(0, 3).map((t) => t.sig)) }; return L.filter((t) => czErst.s.has(t.sig)).slice(0, czLimit()); };
// am Anfang weniger auf einmal: während der Anleitung zwei, in den ersten zwei Wochen drei Aufgaben
const czLimit = () => (st.tut != null ? 2 : st.t0 && st.t0[0] === st.year && st.day - st.t0[1] < 14 && st.day >= st.t0[1] ? 3 : 5);
const czHead = (d) => {
  const dd = dI(d), [dn, m] = dm(d), r = WX.rain[dd], tx = WX.tmax[dd];
  return '<div class="czHead"><div class="czDay"><span class="czWx">' + wxIcon(r, tx) + '</span><div><b>' + wdOf(st.year, d) + ', ' + dn + '. ' + MONL[m] + '</b><span>' + season(d) + ' · ' + fmtDeg(tx) + ' °C' + (r >= 0.5 ? ', ' + wxWord(r, tx) : '') + (THAUS ? ' · drinnen\u00a0' + fmtDeg(thDrinnen(dd)[0]) + '\u00a0°C' : '') + '</span></div></div>'
    + briefKnopf() + '<button class="czLupe" data-act="czLupe" aria-pressed="' + !!st.lupe + '" aria-label="Einzelheiten: Zahlen und Erklärungen zeigen"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 10.5H12V18M9.5 18h5"/><path d="M12 6v.01" stroke-width="3.4"/></svg></button></div>';
};
// Vorräte des Gartens: Regentonne und reifer Kompost aus dem Modell
const heapLeft = (d) => (SIM.heap ? SIM.heap.mat[dI(d)] : 0);
const tankWord = (d) => { const v = TANK ? SIM.tank[dI(d)] / TANK : 0; return v > 0.75 ? 'voll' : v > 0.4 ? 'halb voll' : v > 0.08 ? 'fast leer' : 'leer'; };
const heapWord = (d) => { const n = Math.floor(heapLeft(d) / (BEDS.reduce((s, b) => s + compNeed(b), 0) / BEDS.length)); return n >= 6 ? 'reichlich' : n >= 2 ? 'reicht für ' + n + ' Beete' : n === 1 ? 'reicht für ein Beet' : 'aufgebraucht'; };
const czStores = (d) => (!GIBT.speicher && !DUENGER ? '' : '<div class="czStores">' + (!GIBT.speicher ? '' : '<span><i class="ico tank"></i>' + regLbl('tank', 'Regentonne') + ' ' + tankWord(d) + (st.lupe ? ' (' + Math.round(SIM.tank[dI(d)]) + ' l)' : '') + '</span>') + (!DUENGER ? '' : '<span><i class="ico heap"></i>' + DW.wo + ' ' + heapWord(d) + (st.lupe ? ' (' + Math.round(heapLeft(d)) + ' l)' : '') + '</span>') + schuttZeile() + '</div>');
const czGarden = (d) => {
  if (st.brush) { st.brush = null; updBrushBar(); } // zurück im Garten: die Samentüte kommt wieder in die Tasche
  const tb = st.sideTab || 'heute';
  let h = czHead(d);
  if (tb === 'buecher') {
    const vn = typeof vbYear === 'function' ? vbYear(st.year).length : 0;
    const sn = Object.keys(st.seeds || {}).length;
    const subG = (vn || sn) ? (vn ? vn + ' Vögel' : '') + (vn && sn ? ' · ' : '') + (sn ? sn + ' Samen' : '') : 'Pflanzen, Vögel & Rezepte';
    h += '<h3>Bücher</h3><div class="bookGrid">'
      + '<button class="bookCard" data-act="nbuch"><b>Gartenbuch</b><span>' + subG + '</span><em>Entdeckungen &amp; Ziele</em></button>'
      + '<button class="bookCard" data-act="jour"><b>Tagebuch</b><span>Ernte & Arbeit eintragen</span></button>'
      + (nbListe().length ? '<button class="bookCard" data-act="nachbarn"><b>Nachbarn</b><span>' + nbListe().filter((q) => nbSt(q.id).f).length + ' von ' + nbListe().length + ' beschenkt</span></button>' : '')
      + '</div><details class="tischD"><summary>Planer-Werkzeuge (Fruchtfolge, ' + LISTEN + ', Export)</summary><div class="bookGrid">'
      + '<button class="bookCard" data-act="rot"><b>Fruchtfolge</b><span>Nächstes Jahr planen</span></button>'
      + '<button class="bookCard" data-act="shop"><b>' + LISTEN + '</b><span>Saatgut & Bedarf</span></button>'
      + '<button class="bookCard" data-act="export"><b>Exportieren</b><span>Druck, CSV & Kalender</span></button>'
      + '</div></details><div class="btnrow"><button class="btn ghost" data-act="collAll">Samensammlung und Ziele</button></div>';
    h += czPantry(d);
    return h;
  }
  const bedsH = '<h3>Beete</h3><div class="czBeds">' + BEDS.map((b) => {
    const cnt = {}; b.cells.forEach((c) => { const k = moodOf(c, d).k; if (k !== 'free') cnt[k] = (cnt[k] || 0) + 1; });
    const ks = Object.keys(cnt).sort((x, y) => (x === 'ok') - (y === 'ok') || cnt[y] - cnt[x]).slice(0, 4);
    return '<button class="czBed' + (ks.some((k) => SADM.includes(k)) ? ' sad' : '') + '" data-act="bed" data-bed="' + b.n + '"><b>' + beetN(b) + '</b><i>' + (ks.length ? ks.map((k) => moodSVG(k, 22)).join('') : '<em>noch leer</em>') + '</i></button>';
  }).join('') + '</div>';
  if (tb === 'garten') {
    h += '<button class="bauBtn" data-act="bauen"><span>+ Bauen & Gestalten<small>Beete, Bäume, Teich, ' + (GIBT.hecken ? 'Hecke, ' : '') + SHN().n + ' & Deko</small></span><span>›</span></button>';
    h += bedsH + czStores(d);
    h += wasserKarte(d);
    h += czTreeCards(d) + czTreePlantCard(d) + waldKarten(d);
    return h;
  }
  // Tab „Aufgaben“ (Standard)
  const ts = czTasks(d);
  // Zwei Gruppen (Spieletest 7, Punkt 111): Pflege, die der Knopf auf einmal erledigt, und was man selbst entscheidet
  const rgL = rgList(d), rg = rgL.length + (rgMaeht() ? 1 : 0), pfl = new Set(rgL.map((t) => t.key)), nP = ts.filter((t) => pfl.has(t.key)).length;
  if (rg >= 2 && rgL.length && !nP && ts.length > 1) ts[ts.length - 1] = rgL[0];
  const tP = ts.filter((t) => pfl.has(t.key)), tS = ts.filter((t) => !pfl.has(t.key)), zwei = tP.length > 0 && tS.length > 0;
  if (st.tut == null) h += zweckZeile();
  const reifN = BEDS.filter((b) => ripeIn(b, d).length).length;
  h += vorhKarte() + '<div class="czKopf"><h3>' + (zwei ? 'Pflege' : 'Aufgaben heute') + '</h3>' + (reifN >= 2 ? '<button class="btn ghost" data-act="ernteWisch">' + basketSVG(UIC.akzent) + 'Ernten (Wischen)</button>' : '') + (rg >= 2 ? '<button class="czRund" data-act="czRund">' + rgIcon + '<span>Alles pflegen<small>' + rg + ' Handgriffe auf einmal</small></span></button>' : '') + '</div>';
  let gl = st.lupe; // höchstens eine neue Erklärung auf einmal
  const karten = (L) => '<div class="czCards">' + L.map((t) => { const why = st.lupe ? '' : czWhy(t), gn = gl ? '' : glossNew(t.line + ' ' + (t.t || '')); if (gn) gl = true;
    return '<div class="czCard"><span class="czIco">' + moodSVG(t.icon, 34) + '</span><p>' + (zweckAkt(t.act) ? '<span class="zielT" title="Dient deinem Ziel">' + ZIELIC + '</span>' : '') + esc(t.line) + (st.lupe && t.t ? '<small>' + esc(t.t) + '</small>' : '') + gn + '</p>'
      + (why ? '<button class="czWhy" data-act="czWhy" data-k="' + esc(t.key) + '" aria-label="Warum?">?</button>' : '') + tunKnopf(t.btn, 'data-act="czDo" data-a="' + esc(t.act || '') + '" data-k="' + esc(t.key) + '"', /^harvest/.test(t.act) ? 'pickb' : '') + '</div>'; }).join('') + '</div>';
  const mehr = st.tut != null || czErster(d) ? 0 : czTasksAll(d).length - ts.length;
  h += ts.length ? (zwei ? karten(tP) + '<h3>Das machst du selbst</h3>' + karten(tS) : karten(ts)) + (mehr > 0 ? '<p class="czUnd">und ' + (mehr === 1 ? 'eine weitere, sie rückt' : mehr + ' weitere, sie rücken') + ' nach</p>' : '')
    : '<div class="czCalm">' + moodSVG('ok', 34) + '<p>Alles in Ordnung. Genieß den Tag im Garten.</p></div>';
  h += bauKarte() + winterCard(d);
  h += (tutS() && tutS().k === 'wuenschen' ? '' : wishCard(d)) + saatKarte(d) + mowCard() + wishLine() + nbWunschK();
  if (d >= seas('jahrAbschlussCozyVon')) h += '<div class="czCard year"><span class="czIco">' + basketSVG(UIC.akzent) + '</span><p>Das Gartenjahr geht zu Ende.<small>Bilanz ziehen und ins neue Jahr starten</small></p><div class="czRow">' + tunKnopf('Winterabend am Tisch', 'data-act="winterAbend"') + '<button class="btn ghost" data-act="czYear">Bis zum Frühling</button></div></div>';
  else if (typeof winterList === 'function' && d >= seas('winterfestVon')) h += '<div class="czCard year"><span class="czIco">' + basketSVG(UIC.akzent) + '</span><p>Ruhige Winterzeit.<small>Vorräte sichten, Samen prüfen, Wünsche fürs neue Jahr</small></p>' + tunKnopf('Winterabend am Tisch', 'data-act="winterAbend"') + '</div>';
  if (tutS() && tutS().k === 'wuenschen') h = h.replace('<div class="czKopf">', wishCard(d) + '<div class="czKopf">');
  // Tutorial, Säen und Gießen: die Beete stehen oben, nicht unter den Aufgabenkarten
  if (tutS() && (tutS().k === 'saeen' || tutS().k === 'giessen')) h = h.replace('<div class="czKopf">', bedsH + '<div class="czKopf">');
  h += (st.tut != null ? '' : czQuests() + nutzQuests());
  return h;
};
// Vorratskorb: nur, was selbst eingesammelt wurde
const czPantry = (d) => {
  const hk = {}; st.pick.forEach((p) => { if (p.y === st.year) hk[p.k] = (hk[p.k] || 0) + p.kg; });
  const ks = Object.keys(hk).filter((k) => hk[k] > 0.01).sort((a, b) => hk[b] - hk[a]);
  let h = '<h3>Vorratskorb</h3>';
  if (!ks.length) return h + '<div class="note">Noch leer. Reifes Gemüse sammelst du mit „Ernten“ ein.</div>' + glasZeile() + nutzZeile() + haltHinweis();
  return h + '<div class="czPantry">' + ks.map((k) => { const n = Math.max(1, Math.round(hk[k] / 2)); return '<div><span>' + basketSVG(COL[k] || UIC.kulturStandard) + (n > 1 ? '<em>×' + n + '</em>' : '') + '</span><b>' + nmK(k) + '</b>' + (st.lupe ? '<small>' + kg(hk[k]) + ' kg</small>' : '') + '</div>'; }).join('') + '</div>'
    + glasZeile() + nutzZeile() + haltHinweis()
    + (st.lupe ? '<div class="note">Selbst geerntet: ' + kg(pickedKg()) + ' kg. Der Garten hat bis heute ' + kg(Object.values(harvestByK(cells, NSTART, d)).reduce((s, v) => s + v, 0)) + ' kg getragen.</div>' : '');
};
// Der Kreis um eine große Pflanze, in Worten: so viel Platz hat sie von dem, den sie braucht
const platzZeile = (c, p, room) => { const n = rankPlatz(c.b, p), a = platzArt(c, p, room); return '<span class="czRing ' + (a || 'gut') + '">' + (a ? (a === 'eng' ? 'Zu eng: Platz für ' : 'Am Rand etwas weniger: Platz für ') + Math.round(room * n) + ' von ' + n + ' Feldern' : 'Genug Platz') + '</span>'; };
const czBed = (c, d) => {
  const b = c.b, m = moodOf(c, d), p = phaseOf(c, d), dd = dI(d), fd = Math.floor(d);
  let h = czHead(d);
  h += '<div class="czBack"><button class="btn ghost" data-act="garden">‹ Garten</button><button class="bedNm" data-act="bedNm" data-id="' + b.id + '" aria-label="' + beetN(b) + ': Beet umbenennen"><b>' + beetN(b) + '</b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg></button></div><div class="btnrow" style="margin:2px 0 6px">' + (!b.form ? '<button class="btn ghost" data-act="bedSize" data-id="' + b.id + '">Größe</button>' : '') + '<button class="btn ghost" data-act="bedMove" data-id="' + b.id + '">Verschieben</button></div>';
  // die ausgewählte Pflanze
  const pi = p ? c.plan.indexOf(p) : -1;
  h += '<div class="czPlant">' + moodSVG(m.k, 54) + '<div><b>' + (p ? nmK(p.k) : c.mulch ? 'Freies Feld mit Mulch' : 'Freies Feld') + '</b>' + (p ? '<span class="czMood" style="color:' + MOODS[m.k][1] + '">' + MOODS[m.k][0] + '</span>' : '') + (p && YLD[p.k] ? starSVG(starsN(c.yf[pi])) : '') + '<span class="czSt">' + esc(czStage(c, d)) + '</span>' + (p && SPC[p.k] && c.ys && c.ys[pi] && c.ys[pi].room != null ? platzZeile(c, p, c.ys[pi].room) : '') + (TIP[m.k] ? '<span class="czTip">' + (m.k === 'tight' && !duennPlan(b, d).weg.length ? 'Nächstes Mal mit mehr Abstand pflanzen.' : bedKann(b, MOODACT[m.k]) ? TIP[m.k] : bedFeld(b, 'tip') || '') + '</span>' : '') + (st.lupe ? '<small>' + esc(m.why) + '</small>' : '') + '</div></div>';
  // Ernten zuerst, wenn etwas reif ist
  const ripe = ripeIn(b, fd);
  if (ripe.length) h += '<div class="czRow"><button class="czBig pickb" data-act="czHarvest">' + basketSVG(UIC.weiss) + 'Ernten: ' + listK(ripe.map(([k]) => nmK(k))) + '</button>' + (ripe.some(([k]) => k === 'S') ? '<button class="btn ghost" data-act="fork" data-k="bolt">Blühen lassen?</button>' : '') + '</div>' + reifZeile(ripe.map(([k]) => k));
  else { const x = baldReif(b, fd); if (x) h += '<p class="reifZ">' + basketSVG(UIC.akzent) + '<span>' + esc(baldWort(x)) + '</span></p>'; }
  // Pflege: große Knöpfe, nur was gerade passt; was gebraucht wird, ist hervorgehoben
  const need = new Set(b.cells.map((q) => bedStatt(b, MOODACT[moodOf(q, d).k])).filter(Boolean).concat(czTasks(fd).filter((t) => t.b === b.n).map((t) => t.act)));
  // Drei Stufen (Spieletest 7, Punkt 96): jetzt nötig, hilft, geht auch. Die Knöpfe werden erst gesammelt und am Ende eingeordnet.
  const A = [], btn = (act, t, col, on, dis, sub) => { A.push({ act, t, col, on, dis, sub }); return ''; };
  const grow = b.cells.some((q) => phaseOf(q, d)), hasT = b.cells.some((q) => phaseOf(q, d) && phaseOf(q, d).k === 'T'), sick = b.cells.some((q) => q.hs[dd] > 0.02 && phaseOf(q, d));
  const watered = hasAct('water', b.id, fd), comp = hasAct('comp', b.id, fd), hl = heapLeft(d), cn = compNeed(b);
  let acts = '';
  if (grow && GIBT.wasser && bedKann(b, 'water')) acts += btn('water', watered ? 'Gegossen' : 'Gießen', UIC.wasser, watered, false, watered ? '' : SIM.tank[dd] > 10 && !hoseTap() ? regLbl('tankAus', 'aus der Regentonne') : kanalQ() ? 'aus dem Kanal' : regCan('tap') ? bachQ() && !hoseTap() ? 'aus dem Bach' : 'Leitungswasser' : hydDa() ? 'Fässer sind leer' : 'Speicher ist leer');
  if (DUENGER && bedKann(b, 'comp')) acts += btn('comp', comp ? DW.liegt : 'Düngen', UIC.erde, comp, !comp && hl < cn, comp ? '' : hl < cn ? DW.leer : Math.floor(hl / cn) >= 6 ? DW.aus : 'reicht noch für ' + Math.floor(hl / cn) + '×');
  if (grow && bedKann(b, 'jauche') && jaucheIn(fd) === 0 && !ACTS.some((e) => e.t === 'jauche' && e.b === b.id && (e.y || Y0) === st.year && fd - e.d < 14)) acts += btn('jauche', 'Jauche gießen', UIC.erde, false, false, 'für ' + (GARD.jauche.rest === 1 ? 'ein Beet' : GARD.jauche.rest + ' Beete'));
  if (grow && bedKann(b, 'wurm') && wurmIn(fd) === 0 && !ACTS.some((e) => e.t === 'wurm' && e.b === b.id && (e.y || Y0) === st.year && fd - e.d < 14)) acts += btn('wurm', 'Wurmhumus', UIC.erde, false, false, 'für ' + (GARD.wurm.rest === 1 ? 'ein Beet' : GARD.wurm.rest + ' Beete'));
  { const u = ukBeet(b, d), w = hasAct('weed', b.id, fd); if (u > 0.12 || w) { if (ukTask(b, d)) need.add('weed'); acts += btn('weed', w ? 'Gejätet' : 'Jäten', UIC.kulturKurz, w, false, w ? '' : 'Bewuchs ' + pct(u)); } }
  if (ruteTask(b, fd)) { need.add('rute'); acts += btn('rute', 'Beeren schneiden', UIC.erde, false, false, 'alte Triebe raus'); }
  if (b.form) acts += btn('form', FORM[b.form.k].n, UIC.erde, false, false, 'ansehen');
  if (b.huelle && !b.huelle.raum) { const K = hAn(b, fd), zu = hRegel(b, fd) === 'zu'; if (need.has('hauf') || need.has('hzu')) { need.add('hluft'); acts += btn('hluft', zu ? 'Lüften' : 'Zumachen', UIC.vlies, false, false, zu ? 'ist zu' : 'wird gelüftet'); } else acts += btn('huelle', hKurz(b.huelle.k), UIC.dach, false, false, K ? (K.s[dd] ? 'offen, ' : 'zu, ') + hGrad(K.tx[dd]) : ''); }
  acts += thKnoepfe(b, fd, need, btn);
  if (altBoden(b)) acts += btn('hochbau', 'Hochbeet', UIC.erde, false, false, GARD.build && GARD.build.bed === b.id ? 'im Bau' : 'bauen');
  if (stormAhead(b, d) || tieOnAt(b, d)) acts += btn('tie', tieOnAt(b, d) ? 'Angebunden' : 'Anbinden', UIC.vlies, tieOnAt(b, d));
  if (frostAhead(b, d) || fleeceOnAt(b, d)) acts += btn('fleece', fleeceOnAt(b, d) ? VLIES + ' liegt' : VLIES + ' auflegen', UIC.vlies, fleeceOnAt(b, d));
  if (sick) acts += btn('leaf', 'Blätter abzupfen', UIC.erde);
  if (b._ap && b._ap[dd] > 0.2) acts += btn('spray', 'Läuse abspritzen', UIC.wasser);
  if (catPoops(fd).some((e) => e.b === b.id)) acts += btn('poop', 'Haufen wegräumen', UIC.erde);
  { const catHere = SIM.cat && SIM.cat.some((e) => e.b === b.id && e.d <= fd && fd - e.d < 30), seed = b.cells.some((q) => { const pp = phaseOf(q, d); return pp && SOWN[pp.k] && fd - pp.a < CATSEED; });
    if (b.twigs || (!hDicht(b, d) && bedKann(b, 'twigs') && (catHere || seed))) { if (catHere && !b.twigs) need.add('twigs'); acts += btn('twigs', 'Zweige stecken', UIC.zweige, b.twigs, false, b.twigs ? '' : 'gegen die Katze'); } }
  if (nutzVon('huhn') || nutzVon('ziege') || (wildArt() && wildArt().beet && !GARD.zaun && (b.schutz || (boarDays().some((e) => e.d - fd <= BOARWARN && fd - e.d <= 30) && b.cells.some((q) => { const pp = phaseOf(q, d); return pp && wildArt().mag.includes(pp.k); }))))) acts += btn('schutz', b.schutz ? 'Beetzaun steht' : 'Beetzaun', UIC.netz, b.schutz, false, b.schutz ? '' : 'gegen ' + (nutzVon('huhn') ? 'Hühner' : nutzVon('ziege') ? 'Ziegen' : 'Kaninchen'));
  if (b.net || !hDicht(b, d) && b.cells.some((q) => q.plan.some((pp) => BIRDL[pp.k] && fd >= pp.m - 30 && fd <= endOf(pp)))) acts += btn('net', b.net ? 'Netz liegt' : 'Vogelnetz', UIC.netz, b.net, false, b.net ? '' : 'gegen Amseln');
  if (rankPasst(b, d) && !(b.huelle && b.huelle.k === 'kasten')) { if (rankFehlt(b, d)) need.add('rank'); acts += btn('rank', b.rank ? 'Rankhilfe steht' : 'Rankhilfe', UIC.erde, false, false, b.rank ? rankStand(b) : 'mehr Ertrag'); }
  { const P = duennPlan(b, d), n = P.weg.length; if (n && n >= 2 * P.bleibt.length) need.add('duenn'); else need.delete('duenn'); if (n) { acts += btn('duenn', 'Ausdünnen', UIC.stimmungEng, false, false, n === 1 ? 'eine Pflanze zu viel' : n + ' Pflanzen zu viel'); } }
  if (SIM.sp[dd] > 1.2 && bedKann(b, 'slug')) acts += btn('slug', 'Schnecken sammeln', UIC.schnecke);
  if (hasT && (b.roof || !b.huelle)) acts += btn('roof', b.roof ? 'Dach steht' : 'Regendach', UIC.dach, b.roof);
  if (p && geizOffen(c)) acts += btn('cut', GEIZ[p.k].n, UIC.ertragMit);
  acts += samKnopf(b, c, fd, need, btn);
  // Säen und Pflanzen: Samentüten mit Sternen, Folgekulturen inklusive; auf einem freien Feld ist das der erste Knopf
  const pflege = pflegeStufen(b, d, A, need, grow, ripe.length) + (need.has('water') ? wasserKarte(d) : ''), saat = czSeeds(c, d); h += p ? pflege + saat : saat + pflege;
  // alle Felder des Beets mit Stimmung
  h += '<h3>Im Beet</h3><div class="czGrid" style="grid-template-columns:repeat(' + b.nx + ',minmax(0,1fr))">' + b.cells.map((q) => { const mm = moodOf(q, d), pp = phaseOf(q, d); return '<button class="czCell' + (q.k === c.k ? ' on' : '') + '" data-act="czSel" data-k="' + q.k + '" aria-label="' + (pp ? nmK(pp.k) : 'frei') + ', ' + MOODS[mm.k][0] + '" style="--c:' + (pp ? COL[pp.k] || UIC.kulturKurz : 'transparent') + '">' + (pp ? moodSVG(mm.k, 20) : '') + '</button>'; }).join('') + '</div>';
  return h;
};
// Frost in den nächsten Nächten: empfindliche Tüten warnen, robuste beruhigen
const pkFrost = (x) => {
  const d = Math.floor(st.day), h = frostHorizon(d); let tn = 9;
  for (let q = d; q <= Math.min(366, d + h); q++) tn = Math.min(tn, WX.tmin[q]);
  if (tn >= 0) return '';
  return FROSTK[x] >= 0.5 ? '<span class="pkB">Frost möglich: ' + VLIES + ' bereithalten</span>' : isPerennial(x) || !FROSTK[x] ? '<span class="pkG">verträgt Frost</span>' : '';
};
// Warnung: Dreieck in der Farbe für „eilt“; Rezept: Topf in ruhiger Schrift. So sehen „lieber nicht“ und „gute Idee“ nicht gleich aus.
const pkIco = (d) => '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
const PKW = pkIco('M12 4L2.5 20h19zM12 10v4.5M12 17.4v.01'), PKR = pkIco('M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h20M9 3.5v3M14 3.5v3');
const ohneErnte = (x) => (x === 'G' ? 'Gründüngung' : 'Blüten'); // was nichts zu essen bringt
// Große Pflanzen: wie viel Platz sie brauchen und was davon auf diesem Feld da ist, schon vor dem Säen
const pkPlatz = (x) => { if (!SPC[x]) return ''; const c = cells[st.sel], pl = newPlanFor(c, x, 'now', Math.floor(st.day)), p = pl && pl.find((q) => q.k === x), n = p ? rankPlatz(c.b, p) : SPC[x], r = p ? roomOf(c, p) : 1, a = p ? platzArt(c, p, r) : ''; return '<span class="' + (a === 'eng' ? 'pkB' : 'pkN') + '">' + (a === 'eng' ? PKW + 'zu eng, ' : 'braucht ') + (a ? 'hier ' + (a === 'eng' ? '' : n + ' Felder, hier ') + Math.round(r * n) + (a === 'eng' ? ' von ' + n + ' Feldern' : '') : n + ' Felder') + '</span>'; };
// Was dieses Jahr zu spät ist, steht grau am Ende, mit dem Tag, ab dem es wieder geht
const pkSpaet = (x, b) => '<div class="pk spaet" style="--c:' + (COL[x] || UIC.kulturStandard) + '"><i></i><b>' + nmK(x) + '</b><span class="pkN">wieder ab ' + fmt(winIn(x, b)[0]) + '</span></div>';
const ICONIC_K = ['T', 'B', 'Y', 'S', 'C', 'K', 'R', 'P', 'E', 'U', 'Q', 'b', 'Z'];
const pkBild = (x) => {
  try {
    if (typeof SHAPES === 'undefined' || !SHAPES[x]) return '';
    const raw = SHAPES[x]({ fruit: 'red', fl: 1, fr: 1, mask: [0, 0, 0] });
    const shapes = paint(raw, { pal: PAL2, shade: PFLC.formSchatten, over: Object.assign({ stake: 'none' }, OVER[x] || {}) });
    const vb = PFL_VB({ k: x }, false);
    return '<svg class="pkPic" viewBox="' + vb.join(' ') + '" aria-hidden="true">' + shapes.map((s) => '<path d="' + s.d + '" fill="' + (s.f || 'none') + '"' + (s.st && s.st !== 'none' && s.sw ? ' stroke="' + s.st + '" stroke-width="' + s.sw + '" stroke-linecap="round" stroke-linejoin="round"' : '') + '/>').join('') + '</svg>';
  } catch (e) { return ''; }
};
const pkTraits = (x, e, v) => {
  const T = [];
  if (v) T.push(['alte Sorte', 't']);
  if (e && e.own != null && e.own >= 0.72) T.push(['leicht', 'g']);
  if (SPC[x]) T.push(['viel Platz', 'n']);
  if (LEGUM[x]) T.push(['N-Spender', 'g']);
  if (e && e.good && e.good.length && !e.bad.length && !e.rot) T.push(['mag Nachbarn', 'g']);
  if (rcpHint(x)) T.push(['Rezept', 'r']);
  if (!T.length && !YLD[x]) T.push([ohneErnte(x), 'n']);
  return T.slice(0, 3).map(([l, c]) => '<span class="pkChip ' + c + '">' + l + '</span>').join('');
};
const pkPick3 = (list) => {
  const avail = list.filter((it) => !it[3] && it[1] && !it[1].bad.length && !it[1].rot && it[1].alt !== 0);
  const pool = avail.length >= 3 ? avail : list.filter((it) => !it[3]).length >= 3 ? list.filter((it) => !it[3]) : list;
  const used = new Set(), out = [], take = (n, fn, grund) => { if (out.length >= n) return; const f = pool.find((it) => !used.has(it[0]) && fn(it)); if (f) { used.add(f[0]); out.push([f, grund]); } };
  const firstSow = (typeof tutSaet === 'function' && tutSaet()) || (typeof SAAT !== 'undefined' && SAAT.n < 2);
  const wOn = wishOn() ? wishOn().k : [], nbW = typeof nbWunsch === 'function' ? nbWunsch() : null;
  // 1. Zuverlässig (beim ersten Säen bevorzugt klassisches, sofort erkennbares Gemüse)
  if (firstSow) take(1, ([x, e]) => ICONIC_K.includes(x) && (e.own == null || e.own >= 0.5), 'Zuverlässig');
  take(1, ([x, e]) => !firstSow && (e.own == null || e.own >= 0.72), 'Zuverlässig');
  take(1, ([x]) => ICONIC_K.includes(x), 'Zuverlässig');
  take(1, () => true, 'Zuverlässig');
  // 2. Für dein Ziel (alte Sorte, Wunsch, Nachbarwunsch oder N-Spender)
  take(2, ([x]) => (typeof erbTueten === 'function' && erbTueten(x).length > 0) || wOn.includes(x) || (nbW && nbW.k === x), 'Für dein Ziel');
  take(2, ([x]) => !!LEGUM[x], 'Bodenpfleger');
  take(2, ([x]) => ICONIC_K.includes(x), 'Für dein Ziel');
  take(2, () => true, 'Für dein Ziel');
  // 3. Für die Küche (Rezept-Treffer oder klassisches Gemüse)
  take(3, ([x]) => !!rcpHint(x) && (!firstSow || ICONIC_K.includes(x)), 'Für die Küche');
  take(3, ([x]) => !!rcpHint(x), 'Für die Küche');
  take(3, ([x]) => ICONIC_K.includes(x), 'Für die Küche');
  take(3, () => true, 'Für die Küche');
  return out.slice(0, 3);
};
const czCard3 = ([x, e, a, ex], grund) => {
  const vs = typeof erbTueten === 'function' ? erbTueten(x) : [], v = grund === 'Für dein Ziel' && vs.length ? vs[0] : null;
  return '<button class="pk pk3" data-act="' + a + '" data-ch="' + x + '" data-v="' + (v ? v.id : '') + '"' + (/ab /.test(ex) ? ' data-ab="1"' : '') + ' style="--c:' + (COL[x] || UIC.kulturStandard) + '"><span class="pkGrund">' + grund + '</span>' + (pkBild(x) || '<i></i>') + '<b>' + (v ? esc(v.n) : nmK(x)) + '</b><div class="pkChips">' + pkTraits(x, e, v) + '</div>' + (ex ? '<span class="pkN">' + ex + '</span>' : '') + pkFrost(x) + '</button>';
};
const czPacket = (x, e, act, extra, v) => {
  if (!e || e.late) return '';
  const ok = e.good.length && !e.bad.length && !e.rot, warn = e.bad.length || e.rot;
  return '<button class="pk" data-act="' + act + '" data-ch="' + x + '" data-v="' + (v ? v.id : '') + '"' + (/ab /.test(extra) ? ' data-ab="1"' : '') + ' style="--c:' + (COL[x] || UIC.kulturStandard) + '">' + (pkBild(x) || '<i></i>') + '<b>' + (v ? esc(v.n) : nmK(x)) + '</b>' + (v ? '<span class="pkN">' + sorteArt(v) + ', alte Sorte</span>' : '') + (YLD[x] ? starSVG(starsN(e.own)) : '<span class="pkN">' + ohneErnte(x) + '</span>') + (extra ? '<span class="pkN">' + extra + '</span>' : '') + (e.alt === 0 ? '<span class="pkB">' + PKW + 'hier nicht essbar</span>' : '') + (warn ? '<span class="pkB">' + PKW + (e.rot ? 'stand hier zuletzt' : 'mag ' + e.bad[0][0] + ' nicht') + '</span>' : ok ? '<span class="pkG">mag die Nachbarn</span>' : '') + pkPlatz(x) + pkFrost(x) + (rcpHint(x) ? '<span class="pkR">' + PKR + rcpHint(x) + '</span>' : '') + (st.lupe && e.own != null ? '<small>' + pct(e.own) + ' vom möglichen Ertrag</small>' : '') + '</button>';
};
// Reihenfolge der Tüten: erst was gut passt und viel trägt, Warnungen zuletzt
const pkScore = (x, e) => (e.bad.length || e.rot || e.alt === 0 ? -2 : 0) + (e.own != null ? e.own * 3 : 1.2) + (e.good.length ? 0.4 : 0) - (SPC[x] ? 0.6 : 0);
const czSeeds = (c, d) => {
  const p = phaseOf(c, d), fut = c.plan.filter((q) => q.a > d), fd = Math.floor(d);
  let h = '';
  if (fut.length) h += '<div class="czPlan">' + fut.map((q) => '<span>' + nmK(q.k) + ' ab ' + fmt(q.a) + '<button data-act="czUn" data-i="' + c.plan.indexOf(q) + '" aria-label="' + nmK(q.k) + ' streichen">×</button></span>').join('') + '</div>';
  if (p && !czPick) { const r = abstRow(c, c.plan.indexOf(p), true); if (r) h += '<div class="czAbst"><span>Abstand im Beet</span>' + r + '</div>'; const k = herkRow(c, c.plan.indexOf(p), true); if (k) h += '<div class="czAbst"><span>Herkunft</span><div>' + k + '</div></div>'; }
  if (!czPick) return h + '<div class="czRow"><button class="czBig" data-act="czPick"' + (p ? ' data-nach="1"' : '') + '>' + (p ? 'Nächste Kultur planen' : 'Säen und pflanzen') + '</button>' + (beetFreiGanz(c.b, fd) && st.tut == null ? '<button class="btn ghost" data-act="empf">Empfehlung pflanzen</button>' : '') + (p && !isPerennial(p.k) && BEDS.length > 1 ? '<button class="btn ghost" data-act="czMove">Umsetzen</button>' : '') + (p ? '<button class="btn ghost" data-act="czClear">Abräumen</button>' : '') + '</div>';
  // die Tüten liegen unten im Garten (seedSheet), das Feld bleibt dabei im Bild
  return h + '<div class="note czSeedHint">Die Samentüten liegen unten im Garten.</div>';
};
// Leiste mit den Samentüten unten im Garten: auf dem Handy ein Blatt, am Rechner über dem Garten
const czSeedList = (c, d) => {
  const p = phaseOf(c, d), fd = Math.floor(d);
  let h = '';
  const ev = evalCands(c, fd, 'now');
  let list = p ? Object.keys(ev.fol).map((x) => [x, ev.fol[x], 'czFollow', 'ab ' + fmt(ev.fol[x].a)]) : CANDS.filter((x) => x !== '.' && ev.out[x] && !ev.out[x].late).map((x) => { const a = Math.max(fd, winIn(x, c.b)[0]); return [x, ev.out[x], 'czPlant', a > fd + 2 ? 'vormerken, ab ' + fmt(a) : '']; });
  list = list.sort((u, v) => pkScore(v[0], v[1]) + (v[0] === czWant ? 9 : 0) - pkScore(u[0], u[1]) - (u[0] === czWant ? 9 : 0) + (tutSaet() ? (u[3] ? 9 : 0) - (v[3] ? 9 : 0) : 0)); // im Tutorial zuerst, was heute in die Erde kann
  const spaet = p ? [] : CANDS.filter((x) => x !== '.' && WIN[x] && ev.out[x] && ev.out[x].late), n = list.length + spaet.length;
  const kurz3 = !czAll && !p && list.length >= 3;
  const shown = czAll ? list : list.slice(0, 6);
  const pk = kurz3 ? pkPick3(list).map(([it, g]) => czCard3(it, g)).join('') : shown.map(([x, e, a, ex]) => { const E = erbTueten(x).map((s) => czPacket(x, e, a, ex, s)), g = czPacket(x, e, a, ex); return istErb(x, st.vpick[x]) ? E.join('') + g : g + E.join(''); }).join('');
  h += '<div class="ssHead"><h3>' + (p ? 'Danach säen oder pflanzen' : 'Samentüten') + '<small>' + beetN(c.b) + (p ? ' · nach ' + esc(nmK(p.k)) : ' · freies Feld') + '</small></h3><button class="ssX" data-act="czPick" aria-label="Samentüten zuklappen">×</button></div>' + (pk ? '<div class="note pkLeg">' + (kurz3 ? 'Drei Ideen für diesen Platz. Samen hast du immer genug.' : starSVG(3) + ' trägt hier reichlich, ' + starSVG(1) + ' nur wenig. Samen hast du immer genug.') + '</div><div class="pks' + (kurz3 ? ' pks3' : '') + '">' + pk + '</div>' + (czAll && spaet.length ? '<h3>Dieses Jahr zu spät</h3><div class="pks">' + spaet.map((x) => pkSpaet(x, c.b)).join('') + '</div>' : '') + (n > (kurz3 ? 3 : Math.min(6, list.length)) ? '<button class="btn ghost czMore" data-act="czAll">' + (czAll ? 'Weniger Tüten' : 'Alle ' + n + ' Tüten') + '</button>' : '') : '<div class="note">Für dieses Jahr passt hier nichts mehr. Im Frühjahr geht es weiter.</div><div class="pks">' + spaet.map((x) => pkSpaet(x, c.b)).join('') + '</div>');
  // Fruchtfolge: für die erste Tüte, die hier zuletzt stand, ein freies Feld in einem anderen Beet vorschlagen
  const rt = !p && shown.find(([x, e]) => e.rot), alt = rt && rotFree(rt[0], fd, c.b);
  if (alt) h += '<button class="btn ghost czAlt" data-act="czGoAlt" data-ch="' + rt[0] + '" data-b="' + alt.b.n + '" data-k="' + alt.k + '">' + nmK(rt[0]) + ' lieber in ' + beetQ(alt.b) + ' säen: dort stand die Familie zuletzt nicht</button>';
  return h;
};
const seedSheet = () => {
  const el = $('#seedSheet'), on = isCozy() && czPick && st.lvl !== 'garden' && cells[st.sel];
  el.hidden = !on; document.body.classList.toggle('sheetOn', !!on);
  if (!on) { if (el.innerHTML) el.innerHTML = ''; return; }
  const top = el.scrollTop; el.innerHTML = czSeedList(cells[st.sel], st.day); el.scrollTop = top;
};
// ---------- Was das Beet braucht, in drei Stufen ----------
let czMehrB = null; // Beet, bei dem „Mehr“ aufgeklappt ist
const HILFTF = {
  water: (b, d) => b.cells.some((c) => phaseOf(c, d) && wstressAt(c, d, 3) < 0.9), comp: (b, d) => b.cells.some((c) => { const p = phaseOf(c, d); return p && YLD[p.k] && !LEGUM[p.k] && nNeed(c, d) < 0.9; }),
  slug: (b, d) => b.cells.some((c) => { const p = phaseOf(c, d); return p && SLUG[p.k] && d - p.a < 35; }), naehr: (b, d) => naehrBis(b, d) - d < 5, thlicht: (b, d) => { const h = thHelligkeit(b, d); return h != null && h < 0.9; }
};
const HILFTA = new Set(['duenn', 'weed', 'twigs', 'net', 'rank', 'spray', 'leaf', 'poop', 'jauche', 'wurm', 'cut', 'schutz', 'pinsel', 'tie', 'fleece', 'roof']);
const HEUTE = new Set(['water', 'comp', 'weed', 'naehr', 'pinsel']); // gerade getan: bleibt als Bestätigung stehen
const beetStufe = (x, b, d, need) => (need.has(x.act) && !x.on ? 1 : x.on ? (HEUTE.has(x.act) ? 2 : 3) : x.dis ? 3 : HILFTA.has(x.act) || (HILFTF[x.act] && HILFTF[x.act](b, d)) ? 2 : 3);
// Der Grund steht am Knopf: wem etwas fehlt und was
const notGrund = (act, b, d) => { const M = {}; b.cells.forEach((c) => { const p = phaseOf(c, d), m = p && moodOf(c, d).k; if (m && bedStatt(b, MOODACT[m]) === act) (M[m] = M[m] || new Set()).add(nmK(p.k)); }); return Object.entries(M).map(([m, s]) => { const L = [...s]; return esc(L.length > 2 ? L.slice(0, 2).join(', ') + ' und mehr' : listK(L)) + ': ' + MOODS[m][0]; })[0] || (act === 'twigs' ? 'die Katze war hier' : ''); };
const pflegeStufen = (b, d, A, need, grow, reif) => {
  const S = [[], [], [], []]; A.forEach((x) => S[beetStufe(x, b, d, need)].push(x));
  const kn = (x, s) => { const g = s === 1 ? notGrund(x.act, b, d) : ''; return '<button class="czAct' + (s === 1 ? ' need' : '') + '" data-act="czAct" data-t="' + x.act + '"' + (x.on ? ' aria-pressed="true"' : '') + (x.dis ? ' disabled' : '') + ' style="--c:' + x.col + '">' + x.t + (g || x.sub ? '<small>' + (g || x.sub) + '</small>' : '') + '</button>'; };
  const teil = (s) => '<div class="czActs' + (s === 1 ? ' noetig' : '') + '">' + S[s].map((x) => kn(x, s)).join('') + '</div>', auf = czMehrB === b.id || st.tut != null;
  const frisch = b.cells.some((q) => { const pp = phaseOf(q, d); return pp && d - pp.a < 5; }) && !recent('water', b, Math.floor(d), 2);
  return (S[1].length ? '<h3>Jetzt nötig</h3>' + teil(1) : grow && !reif ? '<p class="czGut">' + (frisch ? 'Frisch gesät: gleich gießen.' : 'Dem Beet geht es gut.') + '</p>' : '') + (S[2].length ? '<h3>Hilft</h3>' + teil(2) : '')
    + (S[3].length ? '<button class="btn ghost czMehr" data-act="czMehr" aria-expanded="' + auf + '">' + (auf ? 'Weniger zeigen' : 'Mehr Handgriffe') + '</button>' + (auf ? teil(3) : '') : '');
};
ACT.czMehr = () => { const b = cells[st.sel].b; czMehrB = czMehrB === b.id ? null : b.id; renderPanel(); };
const czPanel = (d) => (st.lvl === 'garden' ? (st.gedit ? czEdit() : czGarden(d)) : czBed(cells[st.sel], d));
// ---------- Handlungen: erst die Wirkung über CMD (wie im Planungsmodus), dann zeigt die Figur die Arbeit ----------
ACT.czLupe = () => { st.lupe = !st.lupe; renderPanel(); };
const POSE = { rute: 'kneel', hauf: 'kneel', hzu: 'kneel', weed: 'kneel', braun: 'kneel', kwasser: 'water', net: 'kneel', cover: 'kneel', empty: 'kneel', mend: 'kneel', poop: 'kneel', twigs: 'kneel', nest: 'kneel', water: 'water', spray: 'water', comp: 'kneel', leaf: 'kneel', slug: 'kneel', fleece: 'kneel', tie: 'kneel', turn: 'kneel', roof: 'kneel', cut: 'kneel', plant: 'kneel', clear: 'kneel', harvest: 'basket', pile: 'kneel' };
const LINE = lineSet('', ['rute', 'hauf', 'hzu', 'weed', 'braun', 'kwasser', 'net', 'cover', 'empty', 'mend', 'poop', 'twigs', 'nest', 'water', 'spray', 'comp', 'leaf', 'slug', 'fleece', 'tie', 'turn', 'roof', 'cut', 'plant', 'clear', 'pile']);
const heart = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 21l-8.2-8a5 5 0 0 1 8.2-6 5 5 0 0 1 8.2 6z" fill="' + UIC.akzent + '"/></svg>', drop = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2.5c3.6 5 6 8.2 6 11.5a6 6 0 0 1-12 0c0-3.3 2.4-6.5 6-11.5z" fill="' + UIC.wasser + '"/></svg>', sprout = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 22v-9" stroke="' + UIC.symbolStiel + '" stroke-width="2.4" stroke-linecap="round"/><path d="M12 14c-5 0-7.5-2.6-7.5-7 4.8 0 7.5 2.6 7.5 7zM12 12c0-4.2 2.4-6.6 7-6.6 0 4.2-2.4 6.6-7 6.6z" fill="' + UIC.stimmungJung + '"/></svg>';
const FX = { rute: heart, hauf: heart, hzu: heart, weed: heart, braun: heart, kwasser: drop, net: heart, cover: heart, empty: heart, mend: heart, poop: heart, twigs: heart, nest: heart, water: drop, spray: drop, comp: heart, leaf: heart, slug: heart, fleece: heart, tie: heart, cut: heart, plant: sprout, pile: heart, turn: heart };
const bedSpot = (b) => ({ x: b.x, z: b.z });
const heapSpot = () => ({ x: GARD.heap.x, z: GARD.heap.z });
const shedSpot = () => shedVorn();
const pileSpot = () => ({ x: GARD.heap.x + 0.75, z: GARD.heap.z + 0.05 });
const nestSpot = () => { const t = nestTree(); return t ? { x: t.x + 0.4, z: t.z + 0.4 } : shedSpot(); };
const nmSay = (k) => (REG.cropNames && REG.cropNames[k]) || nmK(k);
const listKSay = (a) => { const sep = REG.listSep || ' und '; return a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + sep + a[a.length - 1]; };
const pickSay = (kg0, ks) => sayV('pick', (st.lupe ? kg(kg0) + ' kg ' : '') + listKSay(ks.map(nmSay)));
// ernten: was reif ist, kommt in den Korb
const czHarvestBed = (b) => czPickShow(b);
const czRun = (t) => {
  const b = t.b >= 0 ? BEDS[t.b] : t.bs ? bedById(t.bs[0]) : null, bid = t.bs ? t.bs.join(',') : b ? b.id : '', spot = b ? bedSpot(b) : t.act === 'empty' || t.act === 'mend' ? tankVor() : HEAPACT.includes(t.act) ? heapSpot() : t.act === 'pile' ? pileSpot() : t.act === 'nest' ? nestSpot() : t.pre ? shedSpot() : t.act === 'hummel' ? thOrt(t) : null;
  if (NUTZACT.includes(t.act)) { nutzTun(t); return; }
  if (t.act === 'ppflege') { pflegeTun(t.sp); return; }
  if (t.act === 'schutt') { schuttTun(); return; }
  if (t.act === 'land') { if (selbst) CMD.land(); else landDialog(); return; }
  if (t.act === 'hydrant' || t.act === 'schenk') { strTun(t); return; }
  if (zweckTun(t)) return;
  if (t.act === 'thw' || t.act === 'thl') { if (!selbst) { thDialog(t.act === 'thl'); return; } thRegeln(Math.floor(st.day)); figDo(thOrt(t), POSE[t.act], LINE[t.act], heart, t.act); return; }
  if (t.act === 'empf') { if (!selbst) empfDialog(b); return; }
  if (t.act === 'harvest') { czHarvestBed(b); return; }
  if (t.act === 'harvestT') { const tt = treeById(t.tr); if (tt) czPickShow(tt); return; }
  if (treeTask(t)) { const was = st.done[t.key] != null, tt = treeById(t.tr), ta = t.act.split(':')[1]; CMD.task(t.key, t.t, '', t.act, t.tr); if (!was) figDo(tt ? treeSpot(tt) : null, ta === 'waterT' ? 'water' : 'kneel', TLINE[ta] || sayV('done'), heart, 'T' + ta); return; }
  if (t.act === 'follow') { const c = b.cells.find((q) => q.plan.some((p) => p.k === t.c)) || b.cells[0]; czPick = true; czAll = false; focusBed(b.n, c.k); return; }
  if (t.act === 'cut') CMD.cut(b.cells.filter((c) => geizOffen(c) && c.look.p.k === t.c).map((c) => c.k));
  if (t.act === 'pile') CMD.pile();
  if (t.act === 'nest') CMD.nest();
  if (t.act === 'zaun') { const was = st.done[t.key] != null; CMD.task(t.key, t.t, '', t.act); if (!was) figDo({ x: 0, z: LAWN.z + LAWN.d / 2 - 0.5 }, 'kneel', sayV('boar_zaun'), heart); return; }
  if (t.act === 'feed' || t.act === 'feeder') { const was = st.done[t.key] != null; CMD.task(t.key, t.t, '', t.act); if (!was) figDo({ x: FEED.x + 0.3, z: FEED.z + 0.3 }, 'basket', sayV('feed'), heart); return; }
  const was = st.done[t.key] != null;
  CMD.task(t.key, t.t, bid, MODEL_ACTS.includes(t.act) ? t.act : undefined);
  if (!was) figDo(spot, POSE[t.act] || 'kneel', (t.act === 'cut' ? geizSag(t.c) : LINE[t.act]) || (t.pre ? sayV('pre') : /säen|pflanzen|legen|stecken/.test(t.t) ? sayV('plant') : sayV('done')), FX[t.act] || heart, t.act || (/säen|pflanzen|legen|stecken/.test(t.t || '') ? 'plant' : undefined));
};
ACT.czDo = (el) => { const t = czTasks(Math.floor(st.day)).find((x) => x.key === el.dataset.k); if (t) czRun(t); };
const czCare = (t) => { const c = cells[st.sel], on = hasAct(t, c.b.id, Math.floor(st.day)); if (t === 'harvest') { czHarvestBed(c.b); return; } if (t === 'thlicht') { thDialog(true); return; } if (t === 'duenn') { duennDialog(c.b); return; } if (t === 'sam') { samCare(c.b); return; } if (t === 'hochbau') { hochDialog(c.b); return; } if (t === 'armbau') { armDialog(c.b); return; } if (t === 'rank') { rankDialog(c.b); return; } if (t === 'huelle') { hInfo(c.b); return; } if (t === 'form') { formInfo(c.b); return; } if (t === 'jauche') { jaucheGiessen(c.b); return; } if (t === 'wurm') { wurmGeben(c.b); return; } if (t === 'hluft') { hLuftZeigen(c.b); renderPanel(); return; } if (t === 'schutz') { CMD.schutz(c.b.n); if (c.b.schutz) figDo(c, 'kneel', sayV('nt_zaun'), heart); return; } if (t === 'roof') CMD.roof(c.b.n); else if (t === 'twigs') CMD.twigs(c.b.n); else if (t === 'net') CMD.net(c.b.n); else if (t === 'cut') { const k = c.look.p.k, run = () => { CMD.cut(c.k); figDo(c, POSE.cut, geizSag(k), FX.cut, 'cut'); }; if (isCozy() && typeof forkDialog === 'function') forkDialog('cut', run, () => toast('Die Seitentriebe bleiben dran — mehr Schatten und Laub.')); else run(); return; } else if (t === 'fleece' && !on) { const run = () => { CMD.act('fleece', c.b.id); figDo(c, POSE.fleece, LINE.fleece, FX.fleece, 'fleece'); }; if (isCozy() && typeof forkDialog === 'function') forkDialog('fleece', run, () => { if (ripeIn(c.b, Math.floor(st.day)).length) czPickShow(c.b); else toast('Heute bleibt das Beet noch ohne Vlies.'); }); else run(); return; } else if (!on) CMD.act(t, c.b.id); else return; if ((t !== 'roof' || c.b.roof) && (t !== 'twigs' || c.b.twigs) && (t !== 'net' || c.b.net)) figDo(c, POSE[t], LINE[t], FX[t], t); };
ACT.czAct = (el) => czCare(el.dataset.t);
ACT.czHarvest = () => czHarvestBed(cells[st.sel].b);
ACT.czSel = (el) => { st.sel = +el.dataset.k; czPick = false; refresh(true); const s = $('#secPlant'); if (s.scrollTop > 40) s.scrollTop = 0; }; // was mit dem Feld geht, steht oben
ACT.czPick = () => { czPick = !czPick; czAll = false; if (czPick) holdTime(); renderPanel(); };
ACT.czAll = () => { czAll = !czAll; renderPanel(); };
// nach dem ersten Feld bleibt die Samentüte in der Hand: weitere Felder wischen oder die ganze Reihe
const tueteV = (el) => { const x = el.dataset.ch, v = el.dataset.v; if (v) st.vpick[x] = v; else if (istErb(x, st.vpick[x])) delete st.vpick[x]; }; // welche Tüte es ist: gewöhnliche Saat oder eine alte Sorte
ACT.czPlant = (el) => { tueteV(el); if (CMD.plant(st.sel, el.dataset.ch, 'now')) { czPick = false; czWant = null; st.brush = el.dataset.ch; updBrushBar(); if (SAAT.ab) toast(nmK(el.dataset.ch) + ' ist vorgemerkt und kommt ab ' + fmt(SAAT.ab) + ' ins Beet. Bis dahin bleibt das Feld leer.', null, null, 6000, true); else figDo(cells[st.sel], 'kneel', LINE.plant, FX.plant, 'plant'); renderPanel(); } };
ACT.czFollow = (el) => { tueteV(el); if (CMD.follow(st.sel, el.dataset.ch)) { czPick = false; say(sayV('follow_next', nmSay(el.dataset.ch)) || ('Danach kommt ' + nmK(el.dataset.ch) + '.')); renderPanel(); } };
// Streichen und Abräumen lassen sich zurücknehmen
const undoToast = (t) => toast(t, () => { undo(); renderPanel(); });
ACT.czUn = (el) => { const c = cells[st.sel], p = c.plan[+el.dataset.i]; if (!p) return; CMD.unplant(st.sel, +el.dataset.i); undoToast(nmK(p.k) + ' gestrichen'); };
// Wer von allein gießt: [hat gegossen, macht das, als Auswahl, gießt immer, gießt bei Trockenheit]; in New York die Nachbarn statt eines Regners
const GIESSER = regLbl('giesser', ['Der Regner hat gerade die Beete gegossen', 'Der Regner macht das', 'Ein Regner', 'Regner gießt automatisch', 'Der Regner gießt, wenn es zu trocken wird', 'Gießt']);
ACT.czWaterMode = () => { st.wAsk = 1; CMD.autoWater(!autoWater); toast(autoWater ? GIESSER[4] : 'Du gießt selbst: durstige Beete melden sich'); };
ACT.czYear = () => { holdTime(); newYear(); $('#secPlant').scrollTop = 0; };
// Gießen: gefragt wird, wenn der Regner zum ersten Mal gießen musste; derselbe Schalter wie „Automatisch gießen“ in der Planung
const czWaterAsk = (dry) => karte((dry ? '<div class="kicker">Die Erde ist trocken</div>' : '') + '<h2 id="awayT">' + (dry ? GIESSER[0] : 'Wer gießt?') + '</h2>' + (dry ? '<div class="note">Möchtest du lieber selbst gießen? Dann melden sich durstige Beete bei dir, und ein Tipp genügt.</div>' : '') + '<div class="tourPick"><button data-w="self"><b>Ich gieße selbst</b><span>Durstige Beete melden sich. Regenwasser ' + regLbl('tankAus', 'aus der Tonne') + ' geht zuerst.</span></button><button data-w="auto"><b>' + (dry ? GIESSER[1] : GIESSER[2]) + '</b><span>' + GIESSER[5] + ' von allein, wenn ein Beet zu trocken wird.</span></button></div><div class="note">Das lässt sich jederzeit unten im Garten umstellen.</div>', (el) => { el.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { st.wAsk = 1; CMD.autoWater(b.dataset.w === 'auto'); karteZu(); }; }); });
// kleine Rückmeldung über der Figur: Herz, Tropfen, Korb
const popFx = (x, z, html, h) => {
  const [sx, sy] = proj(x, (h != null ? h : CHRH * 1.05) / Math.max(0.5, Math.cos(st.el * Math.PI / 180)), z); if (sx < 0 || sx > vp.w || sy < 0) return;
  const el = document.createElement('div'); el.className = 'fx'; el.innerHTML = html; el.style.left = sx + 'px'; el.style.top = sy + 'px'; $('#stage').appendChild(el); const lang = !!el.querySelector('.fxT'); el.classList.toggle('lang', lang); setTimeout(() => el.remove(), lang ? 2500 : 1500);
};
// Erfolgszeichen am Ort: ein Haken mit einem Wort, wenn die Arbeit getan wird (Punkt 34)
const FXWORT = { water: 'Gegossen', comp: 'Gedüngt', weed: 'Gejätet', plant: 'Gesetzt', leaf: 'Gezupft', slug: 'Abgesammelt', cut: 'Ausgegeizt', tie: 'Angebunden', net: 'Abgedeckt', cover: 'Abgedeckt', turn: 'Umgesetzt', nest: 'Aufgehängt', mend: 'Geflickt', empty: 'Geleert', twigs: 'Gesteckt', poop: 'Weggeräumt', TwaterT: 'Gegossen', Tcut: 'Geschnitten' };
const fxWort = (t) => '<b class="fxT">✓ ' + t + '</b>';
const fxOk = (q) => (FXWORT[q.what] && !/fxT/.test(q.fx) ? q.fx + fxWort(FXWORT[q.what]) : q.fx);
// ---------- Vorspulen, bis etwas zu tun ist ----------
let czSkip = null;
const czSigs = (d) => new Set(czTasks(d).map((t) => t.sig));
// dringend: was ohne Hilfe in den nächsten Tagen Schaden nimmt oder verdirbt; alles andere wird gesammelt
const URGENT = ['nschwarm', 'hauf', 'harvest', 'water', 'fleece', 'leaf', 'slug', 'spray'];
// Ernte drängt nur beim ersten Reifwerden (Erntezeit!) und kurz bevor sie verloren geht; dazwischen sammelt sie sich
const harvFirst = (t) => { const id = t.tr || (BEDS[t.b] && BEDS[t.b].id); return (t.ks || []).some((k) => !st.pick.some((p) => p.y === st.year && p.b === id && p.k === k)); };
const harvLast = (t, d) => { if (t.tr) { const r = TSIM[t.tr]; return !r || !r.grp.length || d + 3 >= Math.max(...r.grp.map((q) => q.hw[1])) + 5; } const b = BEDS[t.b]; return !b || (t.ks || []).some((k) => !b.cells.some((c) => c.plan.some((p) => p.k === k && endOf(p) + 5 > d + 3))); };
// Schnecken, kranke Blätter, Läuse: dringend beim ersten Mal; kommt dieselbe Plage im selben Beet binnen zwei Wochen wieder, wartet sie auf die Kleinigkeiten-Runde
const czRepeat = (t) => { const b = BEDS[t.b], d = Math.floor(st.day); return !!b && ['slug', 'leaf', 'spray'].includes(t.act) && ACTS.some((e) => e.t === t.act && e.b === b.id && (e.y || Y0) === st.year && d - e.d > 0 && d - e.d <= 14); };
const skipStopPref = () => Object.assign({ ernte: true, frost: true, sturm: true, vogel: true }, PROFILE.skipStop || {});
const czUrgent = (t) => { const sp = skipStopPref(); return (t.act === 'harvest' || t.act === 'harvestT' ? (sp.ernte && harvFirst(t)) || harvLast(t, Math.floor(st.day)) : t.act === 'fleece' || t.act === 'T:fleeceT' ? sp.frost : t.act === 'tie' ? sp.sturm : (URGENT.includes(t.act) && !czRepeat(t)) || (treeTask(t) && /^T:waterT/.test(t.act))); };
const czSkipStart = (week) => { toastFrisch(); const d = Math.floor(st.day); czSkip = { seen: czSigs(d), from: d, y: st.year, pend: null, until: week ? d + 7 : 0, sp0: czSkip ? czSkip.sp0 : st.speed }; setSpeed(6); };
// nach dem Vorspulen weiter im Tempo von vorher (war es Pause, bleibt es Pause)
const czSkipStop = (t) => { const m = czSkip && czSkip.mom, s0 = czSkip ? czSkip.sp0 : 0; czSkip = null; setSpeed(s0 > 0 && s0 < 6 ? s0 : 0); toastFrisch(); if (t) toast(t, null, null, 5000, true); momTell(m); }; // der Grund steht vorn, Ziele und Neues kommen danach
// jeden neuen Tag: beim Vorspulen anhalten, wenn etwas Dringendes ansteht; Kleinigkeiten höchstens einmal pro Woche
const czDay = (d) => { czNewDay(d); czSkipDay(d); };
const czSkipDay = (d) => {
  if (!czSkip) return;
  if (dlg.open) { czSkipStop(); return; }
  if (czSkip.trocken) { if (!regnet(d)) { czSkip.mom = null; czSkipStop(); tutNext(); } return; } // Tutorial: auf einen trockenen Tag warten
  const ts = czTasks(d), fresh = ts.filter((t) => !czSkip.seen.has(t.sig)), urg = fresh.find(czUrgent);
  if (urg) { czSkipStop((/^harvest/.test(urg.act) && harvFirst(urg) ? 'Erntezeit! ' + urg.line + '. Was reif ist, wartet ein paar Tage auf dich.' : urg.line)); return; }
  ts.forEach((t) => czSkip.seen.add(t.sig));
  { const s = saatHalt(d); if (s) { czSkipStop(s); return; } }
  if (fresh.length && czSkip.pend == null) czSkip.pend = d;
  if (czSkip.until && d >= czSkip.until) { czSkipStop(ts.length ? 'Eine Woche ist um. ' + ts[0].line : 'Eine Woche ist um. Im Garten ist alles ruhig.'); return; }
  if (czSkip.pend != null && d - czSkip.pend >= 7) { const open = ts.filter((t) => !czUrgent(t)); if (open.length) { czSkipStop((open.length > 1 ? 'Ein paar Kleinigkeiten: ' : '') + open[0].line); return; } czSkip.pend = null; }
  if (d - czSkip.from > 75 && st.year === czSkip.y) czSkipStop('Lange war nichts zu tun. Zeit für einen Blick in die Beete.');
};
// Handy, Reiter „Zeit“: Die Aufgaben liegen hinter dem anderen Reiter, darum steht hier kurz, was ansteht (X11)
let zeitBild = '';
const zeitAnst = () => {
  const el = $('#zeitAnst'), an = isCozy() && st.sideTab === 'zeit' && SIM; if (!an) { if (!el.hidden) { el.hidden = true; zeitBild = ''; } return; }
  const k = Math.floor(st.day) + '|' + Object.keys(st.done).length + '|' + ACTS.length + '|' + st.pick.length; if (k === zeitBild) return; zeitBild = k;
  const ts = czTasks(Math.floor(st.day)); el.hidden = false; el.disabled = !ts.length;
  el.innerHTML = moodSVG(ts.length ? ts[0].icon : 'ok', 26) + '<span>' + (ts.length ? esc(ts[0].line) + (ts.length > 1 ? '<small>und ' + (ts.length - 1) + (ts.length === 2 ? ' weitere Aufgabe' : ' weitere Aufgaben') + '</small>' : '') : 'Gerade ist nichts zu tun.') + '</span>' + (ts.length ? '<b>Ansehen</b>' : '');
};
$('#zeitAnst').onclick = () => tab('heute');
// ---------- Jahreszeiten-Streifen ----------
const czTimeEl = $('#czTime'), czX = (d) => 6 + (d - 1) / 365 * 288;
// Streifen nach den Jahreszeiten des Standorts; wird neu gezeichnet, wenn der Standort wechselt
let czBandsFor = null;
const czBands = () => { const S = SEAS(), B = jahrlos() ? regenBaender().map(([a, b, r]) => [a, b, r ? UIC.bandFruehling : UIC.bandSommer, b - a < 45 ? '' : r ? 'Regenzeit' : 'Trockenzeit']) : [[1, S.winterEnde - 1, UIC.bandWinter, 'Winter'], [S.winterEnde, S.fruehlingEnde - 1, UIC.bandFruehling, 'Frühling'], [S.fruehlingEnde, S.sommerEnde - 1, UIC.bandSommer, 'Sommer'], [S.sommerEnde, S.herbstEnde - 1, UIC.bandHerbst, 'Herbst'], [S.herbstEnde, 366, UIC.bandWinter, '']]; czBandsFor = S;
  return B.map(([a, b, col]) => '<rect x="' + czX(a).toFixed(1) + '" y="22" width="' + (czX(b) - czX(a) + 0.6).toFixed(1) + '" height="14" fill="' + col + '"/>').join('')
    + B.filter((q) => q[3]).map(([a, b, , t]) => '<text x="' + Math.max(20, czX((a + b) / 2)).toFixed(1) + '" y="16" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor" opacity=".6">' + t + '</text>').join(''); };
czTimeEl.innerHTML = '<svg id="czBar" viewBox="0 0 300 54" role="slider" aria-label="Jahreszeiten: Tag wählen" aria-valuemin="1" aria-valuemax="365" tabindex="0">'
  + '<g id="czBands">' + czBands() + '</g>'
  + MON.map((_, i) => monG(MON, i)).map((t, i) => '<text x="' + czX(fromM(i + 0.5)).toFixed(1) + '" y="49" text-anchor="middle" font-size="8" font-weight="700" fill="currentColor" opacity=".45">' + t[0] + '</text>').join('')
  + '<rect x="6" y="22" width="288" height="14" rx="7" fill="none" stroke="currentColor" stroke-opacity=".15"/><g id="czMark"><circle r="10" cy="29" fill="' + UIC.weiss + '" stroke="' + UIC.akzent + '" stroke-width="3"/><circle r="3.5" cy="29" fill="' + UIC.akzent + '"/></g></svg>';
// Tempo oben links: Pause, Spielen und Schnell stehen nebeneinander, was gilt, ist hervorgehoben (Spieletest 7, Punkt 127); hält ein Fenster die Zeit an, bleibt das gewählte Tempo markiert.
const TEMPO = [['Pause', '<path d="M8 5v14M16 5v14"/>'], ['Spielen', '<path d="M8 5l11 7-11 7z" fill="currentColor"/>'], ['Schnell', '<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z" fill="currentColor"/>']];
const tempoN = () => { const s = holdSp == null ? st.speed : holdSp; return czSkip || s >= 1 ? 2 : s > 0 ? 1 : 0; };
let tempoWar = -1;
$('#tempoBtn').innerHTML = TEMPO.map(([n, z], i) => '<button data-t="' + i + '" aria-label="' + n + '" title="' + n + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + z + '</svg></button>').join('');
// Am Handy je ein Knopf für Tempo und Modus; darunter klappt die Auswahl auf (Spieletest 9, Punkt 136). Tipp daneben, Esc oder noch ein Tipp auf den Knopf schließt.
const klappEl = $('#klapp'), klappBox = klappEl.firstElementChild; let klappVon = null, klappT = 0;
const klappZu = () => { clearTimeout(klappT); if (klappVon) { klappVon.setAttribute('aria-expanded', 'false'); if (!klappEl.classList.contains('satz')) klappVon.focus({ preventScroll: true }); } klappVon = null; klappEl.hidden = true; klappEl.classList.remove('satz'); };
const klappAuf = (b, h, run) => {
  if (!klappEl.hidden && klappVon === b && !klappEl.classList.contains('satz')) { klappZu(); return; }
  klappZu(); klappVon = b; klappBox.innerHTML = h; klappEl.hidden = false; b.setAttribute('aria-expanded', 'true');
  const r = b.getBoundingClientRect(); klappBox.style.top = r.bottom + 6 + 'px'; klappBox.style.left = Math.max(12, Math.min(r.left, innerWidth - klappBox.offsetWidth - 12)) + 'px';
  if (run) { run(klappBox); const a = klappBox.querySelector('[aria-current]') || klappBox.querySelector('button'); if (a) a.focus({ preventScroll: true }); }
};
const klappSatz = (b, t) => { klappAuf(b, '<p role="status">' + esc(t) + '</p>'); klappEl.classList.add('satz'); b.setAttribute('aria-expanded', 'false'); klappT = setTimeout(klappZu, 1800); }; // kurze Antwort, der Garten bleibt bedienbar
klappEl.onclick = (e) => { if (e.target === klappEl) klappZu(); }; addEventListener('resize', () => { if (!klappEl.hidden) klappZu(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !klappEl.hidden) { e.stopImmediatePropagation(); klappZu(); } }, true);
const tempoEin = $('#tempoEin'), svgT = (z) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + z + '</svg>';
const tempoSetz = (n) => { if (czSkip) czSkipStop(); holdSp = null; setSpeed([0, st.realCal ? REALSPEED : 0.05, 1][n]); };
tempoEin.onclick = () => klappAuf(tempoEin, '<div class="mdL">' + TEMPO.map(([n, z], i) => '<button class="mdB" data-t="' + i + '"' + (i === tempoN() ? ' aria-current="true"' : '') + '>' + svgT(z) + '<b>' + n + '</b></button>').join('') + '</div>', (el) => el.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { const n = +b.dataset.t; klappZu(); tempoSetz(n); klappSatz(tempoEin, ['Zeit angehalten', 'Zeit läuft', 'Zeit läuft schnell'][n]); }; }));
const tempoZeig = () => { const n = tempoN(); if (n === tempoWar) return; tempoWar = n; tempoEin.innerHTML = svgT(TEMPO[n][1]); tempoEin.classList.toggle('steht', !n); tempoEin.dataset.n = n; tempoEin.setAttribute('aria-label', 'Tempo: ' + TEMPO[n][0] + '. Antippen zum Ändern'); $('#tempoBtn').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); };
$('#tempoBtn').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) tempoSetz(+b.dataset.t); };
const czTempoMark = () => { document.querySelectorAll('.tempo button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.skip ? !!czSkip : !czSkip && +x.dataset.s === st.speed)); tempoZeig(); };
// Zeit für einen Dialog anhalten (Samentüten, Gießfrage, Jahresbilanz): Ist man fertig, läuft sie im Tempo von vorher weiter.
// Wer selbst ein Tempo wählt, hebt das Anhalten auf.
let holdSp = null;
const holdTime = () => { if (holdSp == null) holdSp = czSkip ? czSkip.sp0 || 0 : st.speed; czSkip = null; setSpeed(0); holdSp = holdSp || 0; };
const holdBusy = () => (karteEl.open && !!karteEl.querySelector('[data-w]')) || czPick || treePlace || (st.brush && isCozy() && st.lvl !== 'garden') || dlg.open || tourI >= 0 || (typeof eveOn !== 'undefined' && eveOn);
const holdCheck = () => { if (holdSp == null || holdBusy()) return; const s = holdSp; holdSp = null; if (st.speed === 0 && s > 0) setSpeed(s); };
const setSpeed = (s) => { if (s > 0) holdSp = null; st.speed = s; czTempoMark(); };
const updCzTime = () => { const d = st.day; if (SEAS() !== czBandsFor) $('#czBands').innerHTML = czBands(); $('#czMark').setAttribute('transform', 'translate(' + czX(d).toFixed(1) + ',0)'); $('#czBar').setAttribute('aria-valuenow', Math.floor(d)); $('#czBar').setAttribute('aria-valuetext', fmt(d)); czTempoMark(); };
const czSet = (e) => { const r = $('#czBar').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300; st.day = Math.max(1, Math.min(365, Math.round((x - 6) / 288 * 365 + 1))); updWheel(); refresh(); };
let czDrag = false;
$('#czBar').addEventListener('pointerdown', (e) => { czDrag = wDrag = true; $('#czBar').setPointerCapture(e.pointerId); czSet(e); });
$('#czBar').addEventListener('pointermove', (e) => { if (czDrag) czSet(e); });
$('#czBar').addEventListener('pointerup', () => { czDrag = wDrag = false; });
$('#czBar').addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key]; if (k) { e.preventDefault(); st.day = Math.max(1, Math.min(365, Math.floor(st.day) + k)); updWheel(); refresh(); } });
// eine Zeitbedienung für alle Stufen; Vorspulen mit Umschalt: eine Woche
document.querySelectorAll('.tempo button').forEach((b) => { b.onclick = (e) => { if (b.dataset.skip) { const wk = e.shiftKey; if (czSkip && (!wk || !!czSkip.until)) czSkipStop(); else czSkipStart(wk); return; } czSkip = null; holdSp = null; setSpeed(+b.dataset.s); }; });
// ---------- Kamera und Umschalten ----------
const isoAz = (a) => near(a - 45, 90, 0) + 45;
const cozyRot = (dir) => { if (!isCozy()) { animTo({ az: near(st.az, 45, 0) + 90 * dir }); scheduleThumbs(500); return; } animTo({ az: isoAz(st.az) + 90 * dir, el: 30 }, 520); scheduleThumbs(600); };
const cozyEnter = () => {
  Object.keys(MODES).forEach((k) => { if (st[k]) setMode(k, false); });
  st.pl = null; st.gedit = false; st.brush = null; updBrushBar(); czPick = false;
  if (st.lvl === 'plant') { st.lvl = 'bed'; setClose(false); }
  const to = { az: isoAz(st.az), el: 30 };
  if (st.lvl === 'bed') { const b = BEDS[st.bed]; Object.assign(to, { tx: b.x, ty: b.h + 0.05, tz: b.z, ppm: fitBed(b) }); } else Object.assign(to, { ppm: Math.min(curPPM(), fitGarden() * 1.1) });
  animTo(to, 600); layoutBars(); updCzTime();
  figPlace(cells[st.sel]); FIG.goal = st.lvl === 'garden' ? '' : 'c' + st.sel;
  // neue Spielende bekommen eine zufällige Figur (mit regionaler Standardkleidung, falls vorhanden)
  if (!st.chr) { st.chr = sanChr(chrRandom(null, true)); st.chrAuto = 1; save(); }
};
const cozyLeave = () => { layoutBars(); cubeSize(); scheduleThumbs(120); toastLage(); };
$('#czL').onclick = $('#vLinks').onclick = () => cozyRot(-1); $('#czR').onclick = () => cozyRot(1);
// Haus: zurück zum Anfang, egal wo man sich verlaufen hat (Punkt 32)
$('#czHome').onclick = $('#vHaus').onclick = () => {
  if (toolArm) toolSetz(null); if (treePlace) treePlaceEnd(); if (objAt) objClose(); czPick = false; if (st.brush) { st.brush = null; updBrushBar(); }
  ACT.geditEnde(); ['roots', 'sun', 'soil', 'water', 'health'].forEach((k) => { if (st[k]) setMode(k, false); });
  if (st.tut == null) tab('heute'); goGarden(true);
};
document.querySelectorAll('#modeSeg button').forEach((b) => { b.onclick = () => setStufe(b.dataset.m); });
// Ein Knopf für den Modus (Spieletest 2, Punkt 13); er öffnet die Auswahl mit allen vieren und je einem Satz, wer was macht (Spieletest 7, Punkt 103)
const STUFEN = [['watch', 'Zuschauen', '<circle cx="6.500" cy="16" r="4"/><circle cx="17.500" cy="16" r="4"/><path d="M2.800 14.500L5.500 5.500h3.500l1.500 9.500M21.200 14.500l-2.700-9H15l-1.500 9.500M9.500 9.500h5"/>'], ['hilf', 'Mithilfe', '<circle cx="8.500" cy="8" r="3"/><circle cx="16.500" cy="9" r="2.400"/><path d="M3 19.500c0-4 2.400-6 5.500-6s5.500 2 5.500 6M16.500 14c2.700 0 4.500 1.700 4.500 5"/>'], ['cozy', 'Gärtnern', '<path d="M7 10.500h9V20H7zM16 15.500l5-6M19 7.500l3 3M7 12.500c-4 0-4 5.500 0 5.500M8.500 10.500c0-5 6-5 6 0"/>'], ['plan', 'Planen', '<path d="M4 4h16v16H4zM4 10h9M13 4v16M13 15h7"/>']];
const modeZeig = () => {
  const k = stufeOf(), n = STUFEN.findIndex((q) => q[0] === k), b = $('#modeBtn'), c = $('#modeCycle');
  if (b.dataset.k !== k) {
    b.dataset.k = k;
    const ico = '<svg class="mdIco" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + STUFEN[n][2] + '</svg>';
    const pf = '<svg class="mdPf" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    b.innerHTML = ico + pf + '<span>' + STUFEN[n][1] + '</span>';
    if (c) c.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + STUFEN[n][2] + '</svg>';
  }
  b.setAttribute('aria-label', 'Modus: ' + STUFEN[n][1] + '. Antippen zum Wechseln');
  if (c) c.setAttribute('aria-label', 'Modus: ' + STUFEN[n][1] + '. Klicken für nächsten Modus');
};
const modeZu = (k) => (k === 'plan' && !darf('planen') ? stufWort(NEUES.planen.s) : k === 'watch' && frei('zuschauen') && !watchFrei() ? 'Erst kurz selbst gärtnern' : frei({ watch: 'zuschauen', hilf: 'zuschauen', plan: 'planen' }[k]) || k === 'cozy' ? '' : 'Kommt im Tutorial');
const modeListe = () => '<div class="mdL">' + STUFEN.map(([k, n, z]) => { const da = k === stufeOf(), zu = modeZu(k); return '<button class="mdB" data-md="' + k + '"' + (da ? ' aria-current="true"' : '') + (zu ? ' disabled' : '') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + z + '</svg><span><b>' + n + '</b><small>' + esc(MODUSSATZ[k]()) + '</small>' + (zu ? '<small class="mdZu">' + zu + '</small>' : '') + '</span></button>'; }).join('') + '</div>';
const modeRun = (zu) => (el) => el.querySelectorAll('[data-md]').forEach((b) => { b.onclick = () => { zu(); setStufe(b.dataset.md, true); modeZeig(); }; });
const modeAnchor = () => (!schmal.matches && $('#modeCycle') && $('#modeCycle').offsetWidth ? $('#modeSplit') : $('#modeBtn'));
const modeDialog = () => { benutzt('modus'); klappAuf(modeAnchor(), modeListe(), modeRun(klappZu)); };
$('#modeBtn').onclick = modeDialog;
const modeCycleBtn = $('#modeCycle');
if (modeCycleBtn) modeCycleBtn.onclick = () => {
  benutzt('modus');
  const cur = stufeOf(), open = STUFEN.filter(([k]) => !modeZu(k));
  if (open.length < 2) { modeDialog(); return; }
  const idx = open.findIndex(([k]) => k === cur), nxt = open[(idx + 1) % open.length];
  if (!klappEl.hidden) klappZu();
  setStufe(nxt[0], true); modeZeig();
  klappSatz(modeAnchor(), nxt[1] + ' · ' + MODUSSATZ[nxt[0]]());
};
const updModeSeg = () => { modeZeig(); const sf = stufeOf(); document.body.classList.toggle('watch', sf === 'watch'); document.querySelectorAll('#modeSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === sf)); };
// ---------- Charakter-Editor ----------
// Aussehen und Name: gespeichert, ohne jede Wirkung auf die Simulation; Kategorien & Stücke offen aus PUP_KAT / REG.chr (E18)
const CHRL = { skin: 'Haut', hair: 'Frisur', hairC: 'Haarfarbe', beard: 'Bart', glasses: 'Brille', top: 'Farbe', topArt: 'Oberteil', over: 'Darüber', overC: 'Farbe darüber', face: 'Gesicht', pattern: 'Muster', pants: 'Beinkleid', pantsC: 'Farbe', boots: 'Schuhfarbe', bootArt: 'Schuhe', hat: 'Hut', extra: 'Accessoires', freckles: 'Haut', bade: 'Zum Baden', badeC: 'Farbe zum Baden' };
const CHRN = Object.assign({ kurz: 'kurz', zopf: 'Zopf', locken: 'Locken', glatze: 'ohne', dutt: 'Dutt', bob: 'Bob', lang: 'lang', scheitel: 'Scheitel', pony: 'Pony', pferdeschwanz: 'Zopf hoch', sonne: 'Sonnenhut', sonnenbrille: 'Sonne', kranz: 'Kranz', kappe: 'Kappe', basecap: 'Basecap', basken: 'Baskenmütze', fischer: 'Fischerhut', hose: 'Hose', latz: 'Latzhose', stroh: 'Strohhut', muetze: 'Mütze', woll: 'Wollmütze', seidentuch: 'Seidentuch', keiner: 'keiner', uni: 'uni', streifen: 'Streifen', karo: 'Karo', jacke: 'Hemdjacke', keins: 'keins', sommersprossen: 'Sprossen', falten: 'Falten', wangen: 'Wangen', brille: 'Brille', halstuch: 'Halstuch' }, typeof PUP_KAT !== 'undefined' ? PUP_KAT.labels : {});
// Ausschnitte für die kleinen Bilder: Kopf, Körper oder Accessoire (Kopf bis Gürtel)
// Ausschnitte der Auswahlbilder (Figur 200 × 240): Kopf, Oberteil, Beine, Schuhe
const CHR_TOP = [58, 92, 84, 68], CHR_LEG = [45, 124, 110, 89], CHR_FEET = [66, 184, 68, 55], CHR_OVER = [46, 92, 108, 88], CHR_FACE = [76, 69, 48, 39], CHR_BADE = [44, 98, 112, 96];
const CHR_HEAD = [55, 42, 90, 73], CHR_ACC = [26, 56, 148, 126];
// Reiter: [Eigenschaft, Farbfelder oder Bilder, Ausschnitt, Reihenfolge]
const CHRTAB = [
  ['kopf', 'Kopf', [['skin', 'sw'], ['face', 'th', CHR_FACE], ['freckles', 'm', CHR_FACE], ['hair', 'th', CHR_HEAD, [3, 0, 7, 8, 9, 4, 5, 6, 1, 2, 10, 11, 12, 13, 14]], ['hairC', 'sw'], ['beard', 'm', CHR_HEAD], ['glasses', 'th', CHR_HEAD], ['hat', 'th', CHR_HEAD]]],
  ['kleid', 'Kleidung', [['topArt', 'th', CHR_TOP], ['top', 'sw'], ['pattern', 'th', CHR_TOP], ['over', 'th', CHR_OVER], ['overC', 'sw'], ['pants', 'th', CHR_LEG], ['pantsC', 'sw'], ['bootArt', 'th', CHR_FEET], ['boots', 'sw'], ['extra', 'm', CHR_ACC], ['bade', 'th', CHR_BADE], ['badeC', 'sw']]]
];
const hatFalten = (c) => (c.falten === undefined ? c.face === 'reif' : !!c.falten); // früher gehörten sie fest zum Gesicht „Lachfalten“
// Reihen „m“: mehrere Teile zugleich, jeder Knopf schaltet eins an oder ab
const CHRM = {
  beard: { alle: () => BARTTEIL, hat: (c, v) => bartTeile(c.beard).includes(v), um: (c, v) => { const L = bartTeile(c.beard); c.beard = bartVon(L.includes(v) ? L.filter((x) => x !== v) : L.concat(v)); }, nur: (v) => ({ beard: bartVon([v]) }) },
  extra: { alle: () => zeitKleid('extra', ['halstuch', 'seidentuch', 'guertel', 'blume']).filter((v) => v !== 'seidentuch' || isFrei('extra:seidentuch')), hat: (c, v) => extraListe(c.extra).includes(v), um: (c, v) => { const L = extraListe(c.extra), tuch = (x) => x === 'halstuch' || x === 'seidentuch'; c.extra = extraVon(L.includes(v) ? L.filter((x) => x !== v) : L.filter((x) => !tuch(v) || !tuch(x)).concat(v)); }, nur: (v) => ({ extra: v }) },
  freckles: { alle: () => ['sommersprossen', 'falten', 'wangen'], hat: (c, v) => (v === 'falten' ? hatFalten(c) : v === 'wangen' ? c.wangen !== false : !!c.freckles), nur: (v) => ({ freckles: v === 'sommersprossen', falten: v === 'falten', wangen: v === 'wangen' }),
    um: (c, v) => { if (v === 'falten') c.falten = !hatFalten(c); else if (v === 'wangen') { if (c.wangen === false) delete c.wangen; else c.wangen = false; } else if (c.freckles) delete c.freckles; else c.freckles = true; } }
};
const chrIdx = (k) => ['skin', 'hair', 'hairC', 'top', 'overC', 'pantsC', 'boots', 'badeC'].includes(k);
const hatLocked = (v) => !!(HATGOAL[v] && !st.goals[HATGOAL[v]]);
const chrCrop = (cv, fn, sx, sy, sw, sh) => { const g = cv.getContext('2d'), s = Math.min(cv.width / sw, cv.height / sh); g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate((cv.width - sw * s) / 2 - sx * s, (cv.height - sh * s) / 2 - sy * s); g.scale(s, s); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip(); fn(g); g.restore(); };
const chrWxNote = (ch) => {
  if (ch.wetter === false || typeof wearOf !== 'function') return '';
  const x = wearOf(st.day);
  if (x.w === 'regen') return 'Heute im Garten: Regen — Regenjacke & Gummistiefel übergezogen.';
  if (x.w === 'schnee') return 'Heute im Garten: Schnee — Wintermantel, Mütze & Schal übergezogen.';
  if (x.w === 'kalt') return 'Heute im Garten: Kalt — Wintermantel & Mütze übergezogen.';
  if (x.w === 'heiss') return 'Heute im Garten: Heiß — Sandalen' + (ch.hat === 'muetze' ? ' & Strohhut' : '') + ' übergezogen.';
  if (x.wet) return 'Heute im Garten: Nasser Boden — Gummistiefel übergezogen.';
  return '';
};
const chrIc = {
  wuerfel: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5" fill="none" stroke="currentColor" stroke-width="2"/><g fill="currentColor"><circle cx="8.7" cy="8.7" r="1.5"/><circle cx="15.3" cy="8.7" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="8.7" cy="15.3" r="1.5"/><circle cx="15.3" cy="15.3" r="1.5"/></g></svg>',
  undo: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5L4 10l5 5M4.5 10H14a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
chrIc.hemd = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8.500 3.500L3 6.500l1.800 4.500 2.200-.8V20.500h10V10.200l2.200.8L21 6.500l-5.500-3c-.8 1.800-2 2.600-3.500 2.600S9.300 5.300 8.500 3.500z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><g fill="currentColor"><circle cx="9.800" cy="11.500" r="1.200"/><circle cx="14.200" cy="11.500" r="1.200"/><circle cx="12" cy="14.300" r="1.200"/><circle cx="9.800" cy="17.100" r="1.200"/><circle cx="14.200" cy="17.100" r="1.200"/></g></svg>'; // Hemd mit Würfelaugen: würfelt das Aussehen, nicht den Namen
const CHRSICHT = [['front', 'Von vorn', '<circle cx="12" cy="8" r="4.500"/><path d="M10.500 8h.01M13.500 8h.01M4.500 20.500c0-4.500 3-7 7.500-7s7.500 2.500 7.500 7"/>'], ['side', 'Von der Seite', '<path d="M8 11.500c-1.500-4 .5-8 4.500-8 3 0 4.300 2 4.200 4.200l1.500 2-1.500.5c0 1.800-.5 2.800-2.700 2.600M7 20.500c0-4 2-7 5-7s4.500 3 4.500 7"/>'], ['back', 'Von hinten', '<circle cx="12" cy="8" r="4.500"/><path d="M8.500 6.500c2 1.500 5 1.500 7 0M4.500 20.500c0-4.500 3-7 7.500-7s7.500 2.500 7.500 7M12 16v4.500"/>'], ['walk', 'Beim Laufen', '<circle cx="13" cy="4.500" r="2"/><path d="M12.500 8.500L10.500 14l3.500 2.500 1 5M10.500 14l-1.500 4-3.500 2.500M7 12l2-3 3.500-.5 2 3 3 1"/>'], ['water', 'Beim Gießen', '<path d="M7 10.500h9V20H7zM16 15.500l5-6M19 7.500l3 3M7 12.500c-4 0-4 5.500 0 5.500M8.500 10.500c0-5 6-5 6 0"/>']];
const CHRWX = [['', 'Mildes Wetter', '<circle cx="8" cy="8" r="3.200"/><path d="M8 1.800v1.400M1.800 8h1.400M3.600 3.600l1 1M12.400 3.600l-1 1M9 19.500h8.500a3.500 3.500 0 0 0 0-7 5 5 0 0 0-9.500 1 3 3 0 0 0 1 6z"/>'], ['regen', 'Regen', '<path d="M7 14.500h10a4 4 0 0 0 .3-8A5.500 5.500 0 0 0 6.800 7.500a3.500 3.500 0 0 0 .2 7zM8.500 18l-1 3M12.500 18l-1 3M16.500 18l-1 3"/>'], ['kalt', 'Winter', '<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800M9.500 4L12 6.500 14.500 4M9.500 20l2.500-2.500 2.500 2.500"/>'], ['heiss', 'Sommer', '<circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800"/>'], ['baden', 'Badesachen', '<path d="M2 14c2 0 2 1.500 4 1.500S8 14 10 14s2 1.500 4 1.500 2-1.500 4-1.500 2 1.500 4 1.500M2 19c2 0 2 1.500 4 1.500S8 19 10 19s2 1.500 4 1.500 2-1.500 4-1.500 2 1.500 4 1.500M6 11l5-4.500 4 4.500"/><circle cx="17.500" cy="6.500" r="2"/>']];
// Namenswürfel: Namen aus dem Regionspaket, nie zweimal derselbe
const chrNameNeu = (alt, R = REG) => { const L = ((R && R.names && R.names.figur) || [CHR0.name]).filter((n) => n !== alt); return L[Math.floor(Math.random() * L.length)] || alt; };
const chrEdit = (first) => {
  benutzt('figur');
  let ch = Object.assign({}, chrNow()), tab = 'kopf', view = 'front', wx = '', raf = 0, nah = 0, vor = 0; // nah: 0 ganze Figur, 1 Kopf (Reiter Kopf)
  const hist = [];
  // gesperrte Hüte lassen sich anprobieren; gespeichert bleibt der letzte freie Hut
  let keepHat = hatLocked(ch.hat) ? CHR0.hat : ch.hat;
  const keep = () => { const o = Object.assign({}, ch); if (hatLocked(o.hat)) o.hat = keepHat; else keepHat = o.hat; o.own = true; st.chr = sanChr(o); save(); };
  const seg = (id, items, cur, lab) => '<div class="cseg" id="' + id + '" role="group" aria-label="' + lab + '">' + items.map(([v, t]) => '<button data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + t + '</button>').join('') + '</div>';
  const h = (first ? '<div class="kicker">Willkommen im Garten</div>' : '') + '<h2 id="dlgT">' + (first ? 'Wer gärtnert hier?' : 'Figur anpassen') + '</h2>'
    + '<div class="chrEd"><div class="chrStage"><canvas id="chrPrev" width="' + CW * 2 + '" height="' + CH * 2 + '" aria-label="Vorschau der Figur"></canvas>'
    + '<div class="chrIcons"><button id="chrView" title="Ansicht wechseln"></button><button id="chrWx" title="Wetter zum Anprobieren"></button><button id="chrDice" aria-label="Aussehen würfeln" title="Aussehen würfeln">' + chrIc.hemd + '</button><button id="chrUndo" aria-label="Rückgängig" title="Rückgängig" disabled>' + chrIc.undo + '</button></div></div>'
    + '<div class="chrSet"><label class="chrRow"><span>Name</span><span class="chrNm"><input id="chrName" maxlength="18" value="' + esc(ch.name) + '"><button type="button" class="btn ghost" id="chrNmDice" aria-label="Namen würfeln" title="Namen würfeln">' + chrIc.wuerfel + '</button></span></label>'
    + seg('chrTabs', CHRTAB.map(([v, t]) => [v, t]), tab, 'Bereiche') + '<div id="chrOptsBox"></div>'
    + '<label class="chrRow chrWet"><input type="checkbox" id="chrWet"' + (ch.wetter !== false ? ' checked' : '') + '><span>Kleidung nach Wetter: ' + (gabEs('bootArt:gummi') ? 'Gummistiefel bei Regen, Mütze und Jacke im Winter, Sandalen im Sommer' : 'Umhang aus Palmblättern bei Regen, warmer Umhang an kalten Tagen') + '</span></label><div class="chrHint" id="chrHint" aria-live="polite"></div></div></div>'
    + '<div class="note">Die Figur ist nur zum Ansehen. Sie läuft dorthin, wo du hinschaust, und hilft bei der Arbeit; die Rechnung des Gartens bleibt dieselbe.</div>';
  // Wer Badesachen wählt, sieht sie gleich an der Figur; bei allem anderen wieder die Alltagskleidung
  const wxZeig = (bade) => { if (bade === (wx === 'baden')) return; wx = bade ? 'baden' : ''; reihum(); };
  // Ansicht und Wetter: je ein Knopf, der reihum schaltet; das Wort dazu steht kurz im Bild
  let wort = '', wortBis = 0; const reihum = () => [['#chrView', CHRSICHT, view, 'Ansicht'], ['#chrWx', CHRWX, wx, 'Wetter']].forEach(([q, L, v, n]) => { const b = $(q), e = L.find((x) => x[0] === v); if (!b) return; b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + e[2] + '</svg>'; b.dataset.v = v; b.setAttribute('aria-label', n + ': ' + e[1] + '. Antippen für das Nächste'); });
  const weiter = (L, v) => { const e = L[(L.findIndex((x) => x[0] === v) + 1) % L.length]; wort = e[1]; wortBis = performance.now() + 1300; return e[0]; };
  const opts = () => {
    const box = $('#chrOptsBox'); if (!box) return;
    const rows = CHRTAB.find((x) => x[0] === tab)[2];
    const itemsOf = (k) => (k === 'hat' && typeof chrHatsNow === 'function' ? chrHatsNow() : k === 'over' ? chrOverNow() : k === 'pattern' ? CHR.pattern.filter((v) => { const u = PUP_KAT.pattern.get(v).unlock; return !u || isFrei(u); }) : CHRM[k] ? CHRM[k].alle() : k === 'topArt' || k === 'pants' ? zeitKleid(k, CHR[k]).filter((v) => !['badeanzug', 'bade'].includes(v) || ch[k] === v) : k === 'bade' || k === 'badeC' ? (gabEs('topArt:badeanzug') ? CHR[k] : []) : k === 'glasses' || k === 'bootArt' ? zeitKleid(k, CHR[k]) : CHR[k]); // Badesachen haben eine eigene Zeile
    box.innerHTML = rows.map(([k, kind, crop, ord]) => {
      const list = itemsOf(k); if (list.length < (kind === 'th' ? 2 : 1)) return ''; // nichts zu wählen
      return '<div class="chrRow"><span>' + CHRL[k] + '</span><div class="chrOpts">' + (ord || list.map((v, i) => i)).map((i) => {
        const v = list[i], val = chrIdx(k) ? i : v, on = kind === 'm' ? CHRM[k].hat(ch, v) : (k === 'bade' ? badeArt(ch) : k === 'badeC' ? badeFarbe(ch) : ch[k]) === val;
        if (kind === 'sw' && !on && list.some((x, j) => x === v && (j < i || (k === 'badeC' ? badeFarbe(ch) : ch[k]) === j))) return ''; // gleiche Farbe nur einmal
        if (kind === 'sw') return '<button class="sw" data-k="' + k + '" data-v="' + val + '" aria-pressed="' + on + '" aria-label="' + CHRL[k] + ' ' + (i + 1) + '" style="--c:' + v + '"></button>';
        const lock = k === 'hat' && hatLocked(v);
        return '<button class="th' + (lock ? ' lock' : '') + '" data-k="' + k + '" data-v="' + val + '" aria-pressed="' + on + '"' + (lock ? ' title="Kommt mit dem Ziel ' + GOALS.find((x) => x[0] === HATGOAL[v])[1] + '"' : '') + '><canvas width="128" height="104" aria-hidden="true"></canvas>' + (CHRN[v] || v) + '</button>';
      }).join('') + '</div></div>';
    }).join('');
    box.querySelectorAll('.th').forEach((b) => { const k = b.dataset.k, row = rows.find((r) => r[0] === k), v = chrIdx(k) ? +b.dataset.v : b.dataset.v;
      // Körperbilder ohne Haar/Extras, Kopf-Kategorien ohne Hut, damit Frisur, Bart und Brille frei sichtbar sind
      const clearHead = (k === 'hair' || k === 'beard' || k === 'glasses') ? { hat: 'keiner' } : {};
      const c2 = Object.assign({}, ch, CHRM[k] ? CHRM[k].nur(v) : { [k]: v }, k === 'face' ? { falten: hatFalten(ch) } : {}, clearHead, k === 'face' || k === 'freckles' ? { hair: 3, hat: 'keiner', beard: 'keiner', glasses: 'keine' } : [CHR_TOP, CHR_LEG, CHR_FEET, CHR_OVER].includes(row[2]) ? { hair: 3, extra: 'keins', beard: 'keiner' } : {});
      if (k === 'bade') Object.assign(c2, badeKleid(c2));
      chrCrop(b.querySelector('canvas'), (g) => drawChr(g, c2, 'idle', 0, false), ...row[2]); });
    box.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const k = b.dataset.k; hist.push(Object.assign({}, ch)); if (k === 'face') ch.falten = hatFalten(ch); if (CHRM[k]) CHRM[k].um(ch, b.dataset.v); else ch[k] = chrIdx(k) ? +b.dataset.v : b.dataset.v; wxZeig(k === 'bade' || k === 'badeC'); keep(); opts(); const n = box.querySelector('[data-k="' + k + '"][data-v="' + b.dataset.v + '"]'); if (n) n.focus(); }; });
    const gl = hatLocked(ch.hat) ? GOALS.find((x) => x[0] === HATGOAL[ch.hat]) : null;
    const wn = chrWxNote(ch);
    $('#chrHint').textContent = (gl ? CHRN[ch.hat] + ' kommt mit dem Ziel „' + gl[1] + '“. Zum Anprobieren; gespeichert bleibt ' + CHRN[keepHat] + '. ' : '') + wn;
    $('#chrUndo').disabled = !hist.length;
  };
  // Vorschau: Zwinkern, Atmen, Laufzyklus; endet, sobald der Dialog zu ist
  const loop = (t) => {
    const cv = $('#chrPrev'); if (!cv || !dlg.open) return;
    const cw = wx === 'baden' ? badeKleid(ch) : dressFor(ch, wx, wx === 'regen'); // Wetter zum Anprobieren
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.save(); g.scale(2, 2);
    const ziel = tab === 'kopf' && view !== 'walk' && view !== 'water' ? 1 : 0; nah = REDUCE || !vor ? ziel : nah + (ziel - nah) * Math.min(1, (t - vor) / 160); vor = t;
    if (nah > 0.001) { const s = 1 + 1.05 * nah; g.translate(CW / 2, CH / 2); g.scale(s, s); g.translate(-CW / 2, -(CH / 2 + (82 - CH / 2) * nah)); }
    g.fillStyle = UIC.vorschauBoden; g.beginPath(); g.ellipse(CW / 2, 231, 70, 11, 0, 0, 7); g.fill();
    const blink = !REDUCE && t % 3400 < 150, br = REDUCE ? 0 : Math.floor(t / 800) % 2;
    if (view === 'walk') drawChr(g, cw, 'walk', REDUCE ? 1 : Math.floor(t / 87) % 6, false, false, { angle: 's' });
    else if (view === 'side') drawChr(g, cw, 'idle', br, false, blink, { angle: 's' });
    else if (view === 'water') drawChr(g, cw, 'water', 0, false, blink, { angle: 's' });
    else drawChr(g, cw, 'idle', br, view === 'back', blink);
    g.restore();
    if (t < wortBis) { g.font = '600 30px ' + getComputedStyle(cv).fontFamily; const w = g.measureText(wort).width + 36, x = (cv.width - w) / 2, y = 10; g.globalAlpha = Math.min(1, (wortBis - t) / 250); g.fillStyle = getComputedStyle($('#chrView')).backgroundColor; g.beginPath(); g.roundRect(x, y, w, 46, 23); g.fill(); g.fillStyle = getComputedStyle($('#chrView')).color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(wort, cv.width / 2, y + 24); g.globalAlpha = 1; }
    raf = requestAnimationFrame(loop);
  };
  const segBind = (id, fn) => document.querySelectorAll('#' + id + ' button').forEach((b) => { b.onclick = () => { document.querySelectorAll('#' + id + ' button').forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); }; });
  modal(h, () => {
    dlg.classList.add('wide');
    reihum(); $('#chrView').onclick = () => { view = weiter(CHRSICHT, view); reihum(); }; $('#chrWx').onclick = () => { wx = weiter(CHRWX, wx); reihum(); };
    segBind('chrTabs', (v) => { tab = v; opts(); });
    $('#chrWet').onchange = (e) => { ch.wetter = e.target.checked; keep(); };
    $('#chrName').oninput = (e) => { ch.name = e.target.value; keep(); };
    $('#chrNmDice').onclick = (e) => { e.preventDefault(); hist.push(Object.assign({}, ch)); ch.name = chrNameNeu(ch.name); $('#chrName').value = ch.name; keep(); $('#chrUndo').disabled = false; };
    $('#chrDice').onclick = () => { hist.push(Object.assign({}, ch));
      ch = Object.assign(chrRandom(ch.name), { wetter: ch.wetter });
      keep(); opts(); };
    $('#chrUndo').onclick = () => { if (hist.length) { ch = hist.pop(); $('#chrName').value = ch.name; keep(); opts(); } };
    dlgFertig(); opts(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }, () => { cancelAnimationFrame(raf); dlg.classList.remove('wide'); keep(); st.chrAuto = 0; if (isCozy()) renderPanel(); });
};
ACT.chrEdit = () => chrEdit(false);
// ---------- Sprechblase über der Figur ----------
// Nur Stimmung, kein Knopf (B6): Im Garten die wichtigste Aufgabe, im Beet wie es der Pflanze geht. Gehandelt wird am Ort, in der Aufgabenliste oder mit dem Werkzeug.
const bubble = $('#bubble'); let sayTxt = '', sayUntil = 0, bubKey = '', bubTxt = '', bubIcon = '';
const say = (t, ms) => { sayTxt = t; sayUntil = performance.now() + (ms || 2800); };
const MOODLINE = { dry: 'hat Durst.', hungry: 'hat Hunger.', sick: 'sieht krank aus.', aphid: 'hat Läuse.', cold: 'friert.', hurt: 'wird von Schnecken angeknabbert.', pee: 'riecht nach Hund.', ripe: 'ist reif!' };
const TMOODLINE = { dry: 'hat Durst.', cold: 'friert in der Blüte.', bloom: 'blüht!', heavy: 'trägt schwer.', sick: 'hat Schorf.', ripe: 'hängt voller reifer Früchte!', dense: 'ist ganz schön dicht.' };
// Aufgabe als Satz der Figur: deutsch steht sie im Merkzettel, in anderen Regionen baut sie das Paket aus Beet oder Baum und Zustand
const taskSay = (tk) => {
  if (!REG.bedSay) return tk.line;
  const tr = tk.tr != null ? GARD.trees.find((x) => x.id === tk.tr) : null;
  if (tr) return tk.act !== 'T:hotel' && (REG.treeMoodLine || {})[tk.icon] && (REG.treeSay || {})[tr.art] ? REG.treeSay[tr.art] + ' ' + REG.treeMoodLine[tk.icon] : ''; // die Nisthilfe trägt das Blütenzeichen, der Baum blüht dann noch nicht
  return tk.b >= 0 && BEDS[tk.b] && (REG.moodLine || {})[tk.icon] ? REG.bedSay.replace('{x}', beetDe(BEDS[tk.b].title) ? BEDS[tk.b].title : BEDS[tk.b].id) + ' ' + REG.moodLine[tk.icon] : '';
};
const bubbleTick = (t) => {
  if (!isCozy() || tourI >= 0 || introI >= 0 || st.tut != null || dlg.open || !chr.visible) { bubble.hidden = true; return; }
  const d = Math.floor(st.day);
  // Inhalt nur neu, wenn sich etwas geändert hat
  const key = d + '|' + simVer + '|' + planVer + '|' + st.lvl + '|' + st.sel + '|' + st.tsel + '|' + Object.keys(st.done).length + '|' + st.pick.length + '|' + czPick;
  if (key !== bubKey) { bubKey = key; bubTxt = ''; bubIcon = '';
    const trS = st.lvl === 'garden' ? treeSel() : null;
    if (trS) { const m = treeMood(trS, d); const tl = (REG.treeMoodLine && REG.treeMoodLine[m.k]) || TMOODLINE[m.k]; if (tl) { bubTxt = ((REG.treeSay && REG.treeSay[trS.art]) || treeShort(trS)) + ' ' + tl; if (MOODS[m.k]) bubIcon = m.k; } }
    else if (st.lvl !== 'garden') { const c = cells[st.sel], p = phaseOf(c, d), m = moodOf(c, d);
      if (p && MOODLINE[m.k]) { bubTxt = nmSay(p.k) + ' ' + ((REG.moodLine && REG.moodLine[m.k]) || MOODLINE[m.k]); bubIcon = m.k; }
      else if (!p && !czPick && !c.plan.some((q) => q.a > d)) bubTxt = sayV('free_spot') || 'Hier ist noch Platz.'; } }
  const talk = t < sayUntil, txt = talk ? sayTxt : FIG.path.length || FIG.act ? '' : bubTxt, ico = talk ? '' : bubIcon;
  if (!txt || toolArm) { bubble.hidden = true; return; }
  // Über den Beeten verdeckte die Blase, was man antippen will. Sie steht oben im freien Streifen, mit dem Namen davor; bei Stimmungen hilft ein kleines Zeichen (E45 #12)
  const wer = chrNow().name;
  const html = '<p>' + (ico && MOODS[ico] ? '<span class="bubIco" aria-hidden="true">' + moodSVG(ico, 16) + '</span> ' : '') + (!/^Gärtner(in)?$/.test(wer) ? '<b>' + esc(wer) + ':</b> ' : '') + esc(txt) + '</p>';
  if (bubble.dataset.h !== html) { bubble.innerHTML = html; bubble.dataset.h = html; }
  const [sx] = proj(FIG.x, 1, FIG.z), [, fy] = proj(FIG.x, 0, FIG.z);
  bubble.hidden = sx < 0 || sx > vp.w || fy < vp.t || $('#toast').classList.contains('on') || karteEl.open || !$('#coach').hidden; bubble.style.left = (vp.w - vp.zs) / 2 + 'px'; bubble.style.top = '116px';
};
