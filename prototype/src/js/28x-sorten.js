// ---------- Alte Sorten weitergeben (Roadmap S4, Süddeutschland): Regeln und Stand; Bedienung in 85z7-sorten.js, Bild in 67x-sorten.js ----------
// REG.sorten = { n, t, stufen, liste: [{ id, k: Kultur, n, d, y, bl, rk, s1, kurz, her, t }], start: [id], gaerten: [{ id, n, mag: [Kultur], gibt: id }], say, … }.
// Ablauf: Sorte säen → die schönsten Pflanzen eines Felds stehen lassen (Samenträger, kostet SAMTEIL der restlichen Ernte) → Samen ernten → Tütchen weitergeben.
// Ein Tütchen je Sorte bleibt immer im eigenen Kasten, eine Sorte geht also nie verloren. Maß: Gärten im Dorf, in denen eigene Sorten wachsen.
// Grenze: Platz und Mischung. Steht zu nah eine andere Sorte derselben Kultur, ist die Hälfte der Samen gemischt. Zweijährige Kulturen blühen erst im nächsten Sommer.
// GARD.sorten = { p: { id: Tütchen }, w: [[id, Tütchen, Jahr der Reife]] im Keller, g: { Garten: [id] }, h: [Jahr, 'Feld:Tag' …] schon geerntet, m: Jahr der letzten Saatgutbörse, k: Tag der letzten Abholung }.
const SAMNAH = 3, SAMFREMD = 'ZAKD', SAMKELLER = 215, SAMHOL = 7; // Meter Abstand bei Selbstbestäubern; Kulturen, die sich überall kreuzen; Tag, an dem Zweijährige reifen; Tage zwischen zwei Abholungen am Kasten
const sortenAn = () => !!REG.sorten, sorteDef = (id) => (REG.sorten ? REG.sorten.liste.find((s) => s.id === id) : null), dorfDef = (id) => REG.sorten.gaerten.find((q) => q.id === id);
const sortenNeu = () => ({ p: Object.fromEntries(REG.sorten.start.map((id) => [id, 1])), w: [], g: {}, h: [0] });
const sortenV = () => GARD.sorten || (GARD.sorten = sortenNeu());
const sanSorten = (g) => {
  if (!REG.sorten) { delete g.sorten; return; } const s = g.sorten; if (!s || typeof s !== 'object') { delete g.sorten; return; }
  const o = sortenNeu(), zahl = (v, m) => Math.round(fin(v, 0, m, 0)); Object.keys(s.p && typeof s.p === 'object' ? s.p : {}).forEach((id) => { if (sorteDef(id) && +s.p[id] >= 1) o.p[id] = zahl(s.p[id], 99); });
  o.w = (Array.isArray(s.w) ? s.w : []).filter((e) => Array.isArray(e) && sorteDef(e[0]) && +e[1] >= 1 && Number.isFinite(e[2])).map((e) => [e[0], zahl(e[1], 99), e[2]]);
  Object.keys(s.g && typeof s.g === 'object' ? s.g : {}).forEach((q) => { if (!dorfDef(q) || !Array.isArray(s.g[q])) return; const L = [...new Set(s.g[q].filter((id) => sorteDef(id)))]; if (L.length) o.g[q] = L; });
  o.h = Array.isArray(s.h) && Number.isFinite(s.h[0]) ? [s.h[0]].concat(s.h.slice(1).filter((x) => typeof x === 'string').slice(0, 200)) : [0];
  if (Number.isFinite(s.m)) o.m = s.m; if (Number.isFinite(s.k)) o.k = s.k; g.sorten = o;
};
const hatSorte = (id) => sortenAn() && sortenV().p[id] >= 1, tuetchen = (id) => sortenV().p[id] || 0;
// Sorten, die man für eine Kultur wählen kann: Handelssorten wie bisher, alte Sorten erst mit einem Tütchen
const sortenWahl = (k) => (VAR[k] || []).filter((v) => !v.erb || hatSorte(v.id)), sorteFrei = (k, id) => { const v = varOf(k, id); return !!v && (v.erb ? hatSorte(id) : !!st.seeds[k]); };
const istErb = (k, v) => { const q = varOf(k, v); return !!q && !!q.erb; };
// ---- Samenträger ----
const samKey = (c, p) => cellKey(c) + ':' + p.a, samGeerntet = (c, p) => { const h = sortenV().h; return h[0] === st.year && h.includes(samKey(c, p)); };
// Tag der Samenreife; null, wenn das Feld vorher abgeräumt wurde. Zweijährige sind am Ende der Ernte so weit, dass sie in den Keller können
const samReif = (p) => { const r = Math.floor(SAMREIF[p.k] ? p.m + SAMREIF[p.k] : p.e) - 1; return p.stop != null && p.stop < Math.min(r, p.e) ? null : Math.min(r, Math.floor(p.e) - 1, 365); };
const samTraeger = () => cells.flatMap((c) => c.plan.map((p, i) => ({ c, p, i })).filter((e) => e.p.sa != null && istErb(e.p.k, e.p.v) && !samGeerntet(e.c, e.p) && samReif(e.p) != null));
// Warum kann dieses Feld jetzt keine Samen tragen? Leer heißt: Es geht
const samNein = (c, i, d) => {
  const p = c.plan[i]; if (!p || !istErb(p.k, p.v)) return 'Hier wächst keine alte Sorte.'; if (p.sa != null) return 'Hier bleiben schon Pflanzen für Samen stehen.';
  if (d < p.a + (p.m - p.a) * 0.5) return 'Noch zu jung: Erst muss man sehen, welche Pflanzen schön werden.'; if (d >= endOf(p) || harvFrac(p, d) > 0.7) return 'Dafür ist es zu spät, das meiste ist geerntet.';
  const nx = c.plan[i + 1]; if (nx && nx.a < p.m + SAMREIF[p.k]) return 'Der Samen reift bis ' + fmt(p.m + SAMREIF[p.k]) + ', vorher soll hier ' + nmK(nx.k) + ' wachsen.'; return '';
};
const samPhase = (c, i, sa) => { const p = c.plan[i]; c.plan[i] = mkPhase(p.k, p.a, Object.assign({ v: p.v }, p.ab ? { ab: p.ab } : {}, p.hk ? { hk: p.hk } : {}, p.stop != null ? { stop: p.stop } : {}, sa != null ? { sa } : {})); afterPlan(); };
// Was könnte sich einmischen? Selbstbestäuber nur in der Nähe, Fremdbestäuber überall, wo zwei Sorten Samen tragen. Kartoffeln werden als Knolle weitergegeben
const samMisch = (c, p) => {
  if (p.k === 'P') return null; const fremd = SAMFREMD.includes(p.k), a = p.m - 20, e = samReif(p);
  for (const o of cells) { if (!fremd && Math.hypot(o.x - c.x, o.z - c.z) > SAMNAH) continue; for (const q of o.plan) if (q.k === p.k && (q.v || '') !== p.v && q.a < e && endOf(q) > a && (!fremd || q.sa != null)) return { b: o.b, n: q.n }; } return null;
};
// Kräftige Pflanzen tragen mehr: ein bis drei Tütchen je Feld, bei Mischung die Hälfte
const samMenge = (c, i) => { const p = c.plan[i], y = c.yf[i] || 0, n = y >= 0.7 ? 3 : y >= 0.4 ? 2 : 1; return samMisch(c, p) ? Math.ceil(n / 2) : n; };
const samBereit = (d) => samTraeger().filter((e) => samReif(e.p) <= d), kellerBereit = (d) => sortenV().w.filter((e) => st.year > e[2] || (st.year === e[2] && d >= SAMKELLER));
// ---- Das Dorf ----
const dorfHat = (q) => sortenV().g[q.id] || [], dorfZahl = () => Object.keys(sortenV().g).length, sorteIn = (id) => REG.sorten.gaerten.filter((q) => dorfHat(q).includes(id)).length;
// Was könnte dieser Garten bekommen: eine Sorte je Kultur, die dort gern wächst, und nur, was über das eigene Tütchen hinausgeht
const dorfKann = (q) => q.mag.filter((k) => !dorfHat(q).some((id) => sorteDef(id).k === k)).flatMap((k) => REG.sorten.liste.filter((s) => s.k === k && tuetchen(s.id) > 1).sort((a, b) => sorteIn(a.id) - sorteIn(b.id) || tuetchen(b.id) - tuetchen(a.id)).slice(0, 1)).map((s) => s.id);
const dorfNaechste = () => REG.sorten.gaerten.filter((q) => dorfKann(q).length).sort((a, b) => dorfHat(a).length - dorfHat(b).length)[0] || null;
const SICHER = 3; // in so vielen fremden Gärten gilt eine Sorte als gesichert
// Saatgutbörse im Februar und März: jedes Jahr eine Sorte, die man noch nicht hat
const boerseOffen = (d) => d >= 32 && d <= 90 && sortenV().m !== st.year, boerseListe = () => REG.sorten.liste.filter((s) => !hatSorte(s.id));
const kastenDa = () => dekoList().some((o) => o.k === 'samenkasten');
ZWECK.sorten = { an: sortenAn, san: sanSorten, akt: ['samen', 'samtrag', 'samgeb'] };
