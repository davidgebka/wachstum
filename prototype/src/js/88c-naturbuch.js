// ---------- Gartenbuch (Etappe F7, R2-3.1; vorher Naturbuch) ----------
// Das eine Buch für alles, was man nachschlägt: Pflanzen, Tiere, Rezepte, Kalender, Karte, Freunde und Ziele.
// Steckbriefe stehen in 88b2-gartenbuch-texte.js, Figuren in 28h-figuren.js. ACT.nbuch(Reiter) öffnet es.
const nbTabs = [
  ['pflanzen', 'Pflanzen'], ['pilze', 'Pilze'], ['voegel', 'Vögel'], ['tiere', 'Tiere'], ['rezepte', 'Rezepte'], ['kalender', 'Kalender'], ['karte', 'Karte'], ['freunde', 'Freunde'], ['ziele', 'Ziele']
];
const NBALT = { samen: 'pflanzen' }; // frühere Namen der Reiter
const nbName = (k) => (CROP[k] ? nmK(k) : OBST[k] ? OBST[k].baum : (typeof WALD !== 'undefined' && WALD[k]) ? WALD[k].n : k);
const nbWasser = (k) => (KC[k] >= 1.05 ? 'viel' : KC[k] >= 0.85 ? 'mittel' : 'wenig');
const nbLicht = (k) => (LD[k] >= 0.8 ? 'volle Sonne' : LD[k] >= 0.5 ? 'sonnig bis halbschattig' : 'verträgt Halbschatten');
// ---------- Illustrationen für das Gartenbuch (einheitliche Kartenbilder) ----------
const nbCol = (n, fb) => (typeof TOPF !== 'undefined' && TOPF[n]) || fb || (typeof UIC !== 'undefined' ? UIC.kulturStandard : 'currentColor');
const nbSil = () => (typeof UIC !== 'undefined' ? UIC.mute : 'currentColor');
const nbKurz = (t, max) => {
  const s = String(t || '').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max), sp = cut.lastIndexOf(' ');
  return (sp > max * 0.45 ? cut.slice(0, sp) : cut).replace(/[,;:.–—-]+$/, '') + '…';
};
const nbS = (w) => '<ellipse cx="42" cy="60" rx="' + (w || 18) + '" ry="3.8" fill="' + nbCol('kohle') + '" opacity=".14"/>';
const nbWrap = (inner, op) => '<svg class="nbImg" viewBox="0 0 84 68" aria-hidden="true"' + (op != null && op < 1 ? ' style="opacity:' + op + '"' : '') + '>' + inner + '</svg>';
// Echte, eindeutig erkennbare Papierschnitt-Pilze (ohne Rahmen/Striche, nur Flächen aus TOPF)
const nbPilzSvg = (idOrHut, stiel, tupf, ring, seen) => {
  const id = typeof idOrHut === 'string' && !TOPF[idOrHut] ? idOrHut : '';
  const C = (n) => seen ? nbCol(n) : nbSil(), op = seen ? 1 : 0.34, sh = nbS(20);
  if (id === 'steinpilz') return nbWrap(sh + '<ellipse cx="42" cy="48" rx="11" ry="12" fill="' + C('creme') + '"/><ellipse cx="42" cy="36" rx="19" ry="5" fill="' + C('sand') + '"/><path d="M16 36C16 17 28 10 42 10s26 7 26 26c0 4-6 5-26 5s-26-1-26-5Z" fill="' + C('bronze') + '"/>', op);
  if (id === 'pfifferling') return nbWrap(sh + '<path d="M34 58c0-10 3-18-8-26-4-3-8-6-6-10 3-4 11 1 22 1s19-5 22-1c2 4-2 7-6 10-11 8-8 16-8 26Z" fill="' + C('ocker') + '"/><ellipse cx="42" cy="23" rx="18" ry="4" fill="' + C('stroh') + '"/>', op);
  if (id === 'fliegenpilz') return nbWrap(sh + '<rect x="37" y="34" width="10" height="25" rx="4" fill="' + C('schnee') + '"/><ellipse cx="42" cy="44" rx="8" ry="2.4" fill="' + C('papier') + '"/><path d="M18 35C18 18 29 11 42 11s24 7 24 24c0 3-5 4-24 4S18 38 18 35Z" fill="' + C('zinnober') + '"/>' + (seen ? '<circle cx="31" cy="24" r="3" fill="' + nbCol('schnee') + '"/><circle cx="43" cy="19" r="2.7" fill="' + nbCol('schnee') + '"/><circle cx="53" cy="27" r="2.8" fill="' + nbCol('schnee') + '"/><circle cx="38" cy="30" r="2.2" fill="' + nbCol('schnee') + '"/><circle cx="49" cy="33" r="1.9" fill="' + nbCol('schnee') + '"/>' : ''), op);
  if (id === 'riesenbovist') return nbWrap(nbS(24) + '<ellipse cx="42" cy="39" rx="22" ry="19" fill="' + C('schnee') + '"/><ellipse cx="36" cy="31" rx="9" ry="6" fill="' + C('papier') + '" opacity=".55"/>', op);
  if (id === 'schopftintling') return nbWrap(nbS(14) + '<rect x="38" y="38" width="8" height="21" rx="3" fill="' + C('schnee') + '"/><path d="M31 44C30 22 34 11 42 11s12 11 11 33c-3 2-19 2-22 0Z" fill="' + C('papier') + '"/><ellipse cx="42" cy="44" rx="11" ry="2.6" fill="' + C('kohle') + '" opacity=".6"/>' + (seen ? '<ellipse cx="39" cy="24" rx="3" ry="1.8" fill="' + C('sand') + '"/><ellipse cx="45" cy="31" rx="3.2" ry="1.8" fill="' + C('sand') + '"/><ellipse cx="38" cy="36" rx="2.6" ry="1.6" fill="' + C('sand') + '"/>' : ''), op);
  if (id === 'matsutake') return nbWrap(sh + '<rect x="35" y="32" width="14" height="27" rx="5" fill="' + C('creme') + '"/><rect x="35" y="42" width="14" height="10" fill="' + C('sand') + '" opacity=".5"/><path d="M17 34C17 19 28 11 42 11s25 8 25 23c0 3-5 4-25 4S17 37 17 34Z" fill="' + C('dunkelholz') + '"/>', op);
  if (id === 'knollenblaetter') return nbWrap(sh + '<ellipse cx="42" cy="56" rx="8.5" ry="5" fill="' + C('schnee') + '"/><rect x="38" y="31" width="8" height="26" rx="3" fill="' + C('schnee') + '"/><path d="M33 41c4 3 14 3 18 0l-2-4H35Z" fill="' + C('papier') + '"/><path d="M21 31C21 16 30 10 42 10s21 6 21 21c0 3-5 4-21 4S21 34 21 31Z" fill="' + C('oliv') + '"/>', op);
  if (id === 'termitomyces') return nbWrap(sh + '<rect x="39" y="29" width="6" height="30" rx="2.5" fill="' + C('sand') + '"/><path d="M18 33C20 22 33 18 42 10c9 8 22 12 24 23 0 3-5 4-24 4S18 36 18 33Z" fill="' + C('creme') + '"/>', op);
  // Zuchtpilze (Kultur-Schlüssel k, v, w, x, z)
  if (id === 'k') return nbWrap(sh + '<rect x="14" y="45" width="56" height="13" rx="6" fill="' + C('holz') + '"/><path d="M20 44c0-10 8-14 14-14s14 4 14 14Z" fill="' + C('dunkelholz') + '"/><path d="M40 42c0-10 8-14 14-14s14 4 14 14Z" fill="' + C('bronze') + '"/>', op); // Shiitake auf Stamm
  if (id === 'v') return nbWrap(nbS(22) + '<path d="M36 58V30h12v28Z" fill="' + C('papier') + '"/><ellipse cx="26" cy="34" rx="14" ry="8" transform="rotate(-12 26 34)" fill="' + C('schiefer') + '"/><ellipse cx="56" cy="30" rx="15" ry="8" transform="rotate(14 56 30)" fill="' + C('sand') + '"/><ellipse cx="42" cy="22" rx="16" ry="9" fill="' + C('schiefer') + '"/>', op); // Austernseitling-Büschel
  if (id === 'w') return nbWrap(nbS(22) + '<rect x="26" y="41" width="9" height="17" rx="4" fill="' + C('papier') + '"/><ellipse cx="30" cy="36" rx="13" ry="11" fill="' + C('schnee') + '"/><rect x="49" y="38" width="10" height="20" rx="4" fill="' + C('papier') + '"/><ellipse cx="54" cy="31" rx="15" ry="12" fill="' + C('schnee') + '"/>', op); // Champignons
  if (id === 'x') return nbWrap(nbS(25) + '<ellipse cx="42" cy="48" rx="22" ry="9" fill="' + C('holz') + '"/><ellipse cx="30" cy="40" rx="12" ry="7" fill="' + C('sand') + '"/><ellipse cx="54" cy="40" rx="12" ry="7" fill="' + C('schiefer') + '"/><ellipse cx="42" cy="33" rx="14" ry="8" fill="' + C('bronze') + '"/><ellipse cx="34" cy="26" rx="10" ry="6" fill="' + C('sand') + '"/><ellipse cx="50" cy="26" rx="10" ry="6" fill="' + C('sand') + '"/><ellipse cx="42" cy="21" rx="8" ry="5" fill="' + C('papier') + '"/>', op); // Maitake-Rosette
  if (id === 'z') return nbWrap(nbS(16) + '<rect x="33" y="14" width="18" height="44" rx="8" fill="' + C('ocker') + '"/><path d="M27 56c0-18 6-26 10-30 1 12-1 22-4 30Zm30 0c0-18-6-26-10-30-1 12 1 22 4 30Z" fill="' + C('maigruen') + '"/><circle cx="38" cy="26" r="6" fill="' + C('schiefer') + '"/><circle cx="46" cy="29" r="7" fill="' + C('kohle') + '"/><circle cx="39" cy="37" r="6.5" fill="' + C('kohle') + '"/><circle cx="48" cy="40" r="5.5" fill="' + C('schiefer') + '"/><circle cx="41" cy="46" r="5" fill="' + C('schiefer') + '"/>', op); // Huitlacoche am Maiskolben
  if (idOrHut && typeof console !== 'undefined') console.error('nbPilzSvg: unbekannte ID', idOrHut);
  return '';
};
const nbPflSvg = (k, col, isTree) => {
  const c = col || nbCol('maigruen'), stem = nbCol('dunkelholz');
  if (k && typeof FAM === 'object' && FAM[k] === 'Pilze') return nbPilzSvg(k, '', '', 0, true);
  if (isTree) return nbWrap(nbS(20) + '<rect x="38" y="34" width="8" height="26" rx="3" fill="' + stem + '"/><circle cx="42" cy="26" r="18" fill="' + c + '"/><circle cx="30" cy="30" r="11" fill="' + c + '"/><circle cx="54" cy="30" r="11" fill="' + c + '"/>');
  if (CROP[k] && typeof pflBild === 'function') {
    return '<canvas class="nbImg" width="88" height="68" data-pfl="' + esc(k) + '" aria-hidden="true"></canvas>';
  }
  return nbWrap(nbS(18) + '<rect x="40" y="28" width="4" height="30" rx="2" fill="' + stem + '"/><path d="M42 40C28 40 20 30 22 22c10-2 18 6 20 18Z" fill="' + c + '"/><path d="M42 36C56 36 64 26 62 18c-10-2-18 6-20 18Z" fill="' + c + '"/><circle cx="42" cy="22" r="5" fill="' + nbCol('ocker') + '"/>');
};
// Jedes Tier hat eine eigene, unverwechselbare Papierschnitt-Form. Fehlt ein Bild, bleibt das Feld leer statt ein falsches Tier zu zeigen.
const nbTierKey = (raw) => {
  const s = String(raw || '').toLowerCase();
  if (/^florfliege/.test(s)) return 'florfliege';
  if (/^ohrwurm/.test(s)) return 'ohrwurm';
  if (/kreuzspinne|spinne/.test(s)) return 'kreuzspinne';
  if (/maulwurf/.test(s)) return 'maulwurf';
  if (/glühwürmchen|gluehwuermchen/.test(s)) return 'gluehwuermchen';
  if (/kröte|kroete/.test(s)) return 'kroete';
  if (/monarch/.test(s)) return 'monarch';
  if (/acocil|krebs/.test(s)) return 'acocil';
  if (/^huhn/.test(s)) return 'huhn';
  if (/^ente/.test(s)) return 'ente';
  if (/^schaf/.test(s)) return 'schaf';
  if (/^ziege/.test(s)) return 'ziege';
  if (/^seide/.test(s)) return 'seide';
  if (/^taube/.test(s)) return 'taube';
  if (/truthahn/.test(s)) return 'truthahn';
  if (/wildkaninchen|kaninchen/.test(s)) return 'kaninchen';
  if (/regenwurm/.test(s)) return 'regenwurm';
  if (/marienkäfer|marien/.test(s)) return 'marien';
  if (/schwebfliege/.test(s)) return 'schwebfliege';
  if (/hummel/.test(s)) return 'hummel';
  if (/mauerbiene|^biene/.test(s)) return 'biene';
  if (/blattlaus/.test(s)) return 'blattlaus';
  if (/nacktschnecke/.test(s)) return 'nacktschnecke';
  if (/schnecke/.test(s)) return 'schnecke';
  if (/frosch/.test(s)) return 'frosch';
  if (/eichhörnchen|grauhörnchen/.test(s)) return 'eichhoernchen';
  if (/axolotl/.test(s)) return 'axolotl';
  if (/nashornkäfer|kaefer/.test(s)) return 'kaefer';
  if (/kohlweißling/.test(s)) return 'kohlweissling';
  if (/tagpfauenauge/.test(s)) return 'tagpfauenauge';
  if (/zitronenfalter/.test(s)) return 'zitronenfalter';
  if (/igel/.test(s)) return 'igel';
  if (/eidechse/.test(s)) return 'eidechse';
  if (/waldmaus|maus/.test(s)) return 'maus';
  if (/makak|affe/.test(s)) return 'makak';
  if (/wildschwein|schwein/.test(s)) return 'wildschwein';
  if (/waschbär/.test(s)) return 'waschbaer';
  return '';
};
const nbTierSvg = (kind, seen) => {
  const k = nbTierKey(kind);
  if (!k) return '';
  const C = (n) => seen ? nbCol(n) : nbSil(), K = C('kohle'), op = seen ? 1 : 0.34, sh = nbS(19);
  const eye = (x, y, r) => seen ? '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 1.8) + '" fill="' + nbCol('kohle') + '"/>' : '';
  const M = {
    florfliege: sh + '<ellipse cx="32" cy="24" rx="16" ry="7" transform="rotate(-24 32 24)" fill="' + C('schnee') + '" opacity=".85"/><ellipse cx="52" cy="24" rx="16" ry="7" transform="rotate(24 52 24)" fill="' + C('schnee') + '" opacity=".85"/><ellipse cx="42" cy="37" rx="15" ry="4" fill="' + C('maigruen') + '"/><circle cx="57" cy="35" r="4" fill="' + C('blattgruen') + '"/>' + eye(58.5, 34, 1.3),
    ohrwurm: sh + '<rect x="18" y="34" width="38" height="10" rx="5" fill="' + C('bronze') + '"/><rect x="30" y="34" width="16" height="10" rx="4" fill="' + C('dunkelholz') + '"/><path d="M19 36c-9-3-9-9-2-7-4 2-3 5 3 6Zm0 6c-9 3-9 9-2 7-4-2-3-5 3-6Z" fill="' + C('dunkelholz') + '"/><circle cx="59" cy="39" r="5" fill="' + C('holz') + '"/>' + eye(61, 38, 1.3),
    kreuzspinne: sh + '<g fill="' + K + '"><rect x="20" y="20" width="22" height="3" rx="1.5" transform="rotate(30 20 20)"/><rect x="18" y="34" width="24" height="3" rx="1.5" transform="rotate(5 18 34)"/><rect x="20" y="48" width="22" height="3" rx="1.5" transform="rotate(-25 20 48)"/><rect x="44" y="20" width="22" height="3" rx="1.5" transform="rotate(150 44 20)"/><rect x="44" y="34" width="24" height="3" rx="1.5" transform="rotate(-5 44 34)"/><rect x="44" y="48" width="22" height="3" rx="1.5" transform="rotate(25 44 48)"/></g><circle cx="42" cy="37" r="12" fill="' + C('bronze') + '"/><circle cx="42" cy="23" r="5.5" fill="' + C('dunkelholz') + '"/>' + (seen ? '<rect x="40.5" y="30" width="3" height="13" rx="1" fill="' + nbCol('schnee') + '"/><rect x="36" y="34.5" width="12" height="3" rx="1" fill="' + nbCol('schnee') + '"/>' : ''),
    maulwurf: sh + '<ellipse cx="42" cy="39" rx="20" ry="13" fill="' + C('kohle') + '"/><ellipse cx="56" cy="45" rx="7" ry="5" fill="' + C('altrosa') + '"/><ellipse cx="32" cy="48" rx="6" ry="4" fill="' + C('altrosa') + '"/><path d="M58 34l12 4-12 5Z" fill="' + C('altrosa') + '"/><circle cx="69" cy="38" r="2.2" fill="' + C('zinnober') + '"/>' + eye(55, 34, 1.4),
    gluehwuermchen: sh + '<ellipse cx="36" cy="36" rx="17" ry="9" fill="' + C('dunkelholz') + '"/><circle cx="52" cy="34" r="6" fill="' + C('kohle') + '"/><ellipse cx="22" cy="38" rx="9" ry="7" fill="' + C('ocker') + '"/>' + (seen ? '<circle cx="20" cy="38" r="11" fill="' + nbCol('ocker') + '" opacity=".28"/>' : '') + eye(54, 33, 1.4),
    kroete: sh + '<ellipse cx="42" cy="42" rx="20" ry="13" fill="' + C('oliv') + '"/><ellipse cx="26" cy="48" rx="10" ry="6" fill="' + C('waldgruen') + '"/><ellipse cx="56" cy="49" rx="7" ry="5" fill="' + C('waldgruen') + '"/><circle cx="52" cy="29" r="5" fill="' + C('oliv') + '"/>' + eye(54, 28, 2.2) + (seen ? '<circle cx="34" cy="37" r="2.5" fill="' + nbCol('bronze') + '"/><circle cx="44" cy="41" r="2.2" fill="' + nbCol('bronze') + '"/><circle cx="29" cy="43" r="2" fill="' + nbCol('bronze') + '"/>' : ''),
    monarch: sh + '<path d="M42 36C26 12 10 18 14 34c3 12 18 14 28 2Z" fill="' + C('terrakotta') + '"/><path d="M42 36c16-24 32-18 28-2-3 12-18 14-28 2Z" fill="' + C('terrakotta') + '"/><path d="M42 38c-12 6-18 18-10 20 8 2 10-8 10-20Zm0 0c12 6 18 18 10 20-8 2-10-8-10-20Z" fill="' + C('ocker') + '"/><rect x="40" y="24" width="4" height="24" rx="2" fill="' + K + '"/>' + (seen ? '<circle cx="19" cy="23" r="1.8" fill="' + nbCol('schnee') + '"/><circle cx="65" cy="23" r="1.8" fill="' + nbCol('schnee') + '"/>' : ''),
    acocil: sh + '<path d="M18 39l-8-7 2 14Z" fill="' + C('terrakotta') + '"/><ellipse cx="38" cy="38" rx="18" ry="8" fill="' + C('zinnober') + '"/><ellipse cx="26" cy="39" rx="7" ry="6" fill="' + C('terrakotta') + '"/><path d="M53 33l16-8-6 10Zm0 9l16 8-6-10Z" fill="' + C('zinnober') + '"/>' + eye(52, 34, 1.5),
    huhn: sh + '<rect x="35" y="47" width="3" height="10" fill="' + C('ocker') + '"/><rect x="45" y="47" width="3" height="10" fill="' + C('ocker') + '"/><ellipse cx="40" cy="39" rx="16" ry="12" fill="' + C('terrakotta') + '"/><path d="M26 36L16 24l6 17Z" fill="' + C('holz') + '"/><circle cx="52" cy="25" r="8" fill="' + C('terrakotta') + '"/><circle cx="50" cy="17" r="3.4" fill="' + C('zinnober') + '"/><circle cx="54" cy="18" r="2.8" fill="' + C('zinnober') + '"/><path d="M59 24l8 3-8 3Z" fill="' + C('ocker') + '"/>' + eye(54, 24, 1.6),
    ente: sh + '<ellipse cx="42" cy="46" rx="22" ry="6" fill="' + C('meer') + '" opacity=".45"/><ellipse cx="38" cy="40" rx="17" ry="10" fill="' + C('schnee') + '"/><path d="M24 38l-9-8 4 12Z" fill="' + C('sand') + '"/><rect x="48" y="21" width="9" height="16" rx="4.5" fill="' + C('waldgruen') + '"/><circle cx="53" cy="21" r="7.5" fill="' + C('waldgruen') + '"/><path d="M59 20h11c2 0 2 5 0 5H59Z" fill="' + C('ocker') + '"/>' + eye(55, 19.5, 1.6),
    schaf: sh + '<rect x="29" y="44" width="4" height="14" rx="1.5" fill="' + K + '"/><rect x="49" y="44" width="4" height="14" rx="1.5" fill="' + K + '"/><circle cx="31" cy="34" r="10" fill="' + C('papier') + '"/><circle cx="42" cy="31" r="12" fill="' + C('schnee') + '"/><circle cx="52" cy="35" r="10" fill="' + C('papier') + '"/><circle cx="40" cy="40" r="11" fill="' + C('papier') + '"/><ellipse cx="60" cy="31" rx="8" ry="6.5" fill="' + K + '"/>' + (seen ? '<circle cx="63" cy="30" r="1.6" fill="' + nbCol('schnee') + '"/>' : ''),
    ziege: sh + '<rect x="28" y="44" width="3.5" height="14" fill="' + C('holz') + '"/><rect x="49" y="44" width="3.5" height="14" fill="' + C('holz') + '"/><ellipse cx="40" cy="38" rx="16" ry="10" fill="' + C('creme') + '"/><rect x="49" y="21" width="8" height="16" rx="4" fill="' + C('creme') + '"/><ellipse cx="58" cy="23" rx="8" ry="6" fill="' + C('creme') + '"/><path d="M53 18c-4-9-11-9-9-2 2-3 5-2 7 3Z" fill="' + C('bronze') + '"/><path d="M60 28l-2 8-3-7Z" fill="' + C('sand') + '"/>' + eye(60, 21.5, 1.5),
    seide: sh + '<ellipse cx="42" cy="48" rx="26" ry="7" fill="' + C('maigruen') + '"/><circle cx="24" cy="37" r="7" fill="' + C('creme') + '"/><circle cx="33" cy="34" r="7.5" fill="' + C('schnee') + '"/><circle cx="43" cy="34" r="7.5" fill="' + C('creme') + '"/><circle cx="53" cy="36" r="7" fill="' + C('schnee') + '"/>' + eye(56, 35, 1.5),
    taube: sh + '<rect x="36" y="47" width="3" height="10" fill="' + C('terrakotta') + '"/><rect x="44" y="47" width="3" height="10" fill="' + C('terrakotta') + '"/><path d="M29 41l-14 8 16 1Z" fill="' + C('schiefer') + '"/><ellipse cx="41" cy="38" rx="14" ry="11" fill="' + C('schieferblau') + '"/><circle cx="51" cy="24" r="7.5" fill="' + C('schiefer') + '"/><path d="M58 23l6 2.5-6 2Z" fill="' + C('ocker') + '"/>' + eye(53, 23, 1.5),
    truthahn: sh + '<ellipse cx="32" cy="34" rx="17" ry="18" fill="' + C('bronze') + '"/><ellipse cx="32" cy="34" rx="11" ry="12" fill="' + C('dunkelholz') + '"/><ellipse cx="44" cy="42" rx="13" ry="10" fill="' + C('kohle') + '"/><rect x="41" y="48" width="3" height="10" fill="' + C('ocker') + '"/><rect x="48" y="48" width="3" height="10" fill="' + C('ocker') + '"/><circle cx="56" cy="27" r="7" fill="' + C('zinnober') + '"/><path d="M62 27l6 3-6 2Z" fill="' + C('ocker') + '"/>' + eye(58, 25.5, 1.4),
    kaninchen: sh + '<ellipse cx="26" cy="46" rx="5.5" ry="5" fill="' + C('schnee') + '"/><ellipse cx="41" cy="42" rx="16" ry="12" fill="' + C('sand') + '"/><circle cx="53" cy="32" r="9" fill="' + C('sand') + '"/><ellipse cx="49" cy="18" rx="3.8" ry="12" transform="rotate(-14 49 18)" fill="' + C('sand') + '"/><ellipse cx="56" cy="18" rx="3.5" ry="11" transform="rotate(8 56 18)" fill="' + C('altrosa') + '"/>' + eye(56, 30, 1.7),
    regenwurm: sh + '<path d="M16 42c6-12 16-12 22 0s16 12 24 0 8-8 6 2c-6 12-18 12-26 0s-14-12-20 0c-3 5-9 3-6-2Z" fill="' + C('altrosa') + '"/><rect x="34" y="34" width="8" height="10" rx="3" fill="' + C('kirschbluete') + '"/>',
    marien: sh + '<circle cx="56" cy="38" r="8" fill="' + K + '"/><path d="M22 44a20 20 0 0 1 36 0Z" fill="' + C('zinnober') + '"/><rect x="39" y="24" width="2.4" height="20" fill="' + K + '"/>' + (seen ? '<circle cx="31" cy="34" r="3" fill="' + nbCol('kohle') + '"/><circle cx="48" cy="33" r="2.8" fill="' + nbCol('kohle') + '"/><circle cx="34" cy="41" r="2.2" fill="' + nbCol('kohle') + '"/>' : '') + (seen ? '<circle cx="60" cy="36" r="1.4" fill="' + nbCol('schnee') + '"/>' : ''),
    schwebfliege: sh + '<ellipse cx="36" cy="24" rx="14" ry="6" transform="rotate(-22 36 24)" fill="' + C('schnee') + '" opacity=".8"/><ellipse cx="48" cy="24" rx="14" ry="6" transform="rotate(22 48 24)" fill="' + C('schnee') + '" opacity=".8"/><ellipse cx="42" cy="38" rx="18" ry="8" fill="' + C('ocker') + '"/><rect x="30" y="31" width="4" height="14" fill="' + K + '"/><rect x="40" y="30" width="4" height="16" fill="' + K + '"/><circle cx="58" cy="37" r="5" fill="' + C('dunkelholz') + '"/>' + eye(60, 36, 1.5),
    hummel: sh + '<ellipse cx="36" cy="20" rx="13" ry="6" transform="rotate(-20 36 20)" fill="' + C('schnee') + '" opacity=".8"/><ellipse cx="42" cy="38" rx="20" ry="14" fill="' + C('ocker') + '"/><rect x="31" y="25" width="9" height="26" fill="' + K + '"/><ellipse cx="22" cy="38" rx="6" ry="9" fill="' + C('schnee') + '"/>' + eye(56, 34, 1.8),
    biene: sh + '<ellipse cx="36" cy="22" rx="13" ry="6" transform="rotate(-22 36 22)" fill="' + C('schnee') + '" opacity=".8"/><ellipse cx="42" cy="38" rx="18" ry="11" fill="' + C('ocker') + '"/><rect x="31" y="28" width="5" height="20" fill="' + K + '"/><rect x="42" y="27" width="5" height="22" fill="' + K + '"/><circle cx="57" cy="36" r="5.5" fill="' + K + '"/>',
    blattlaus: sh + '<ellipse cx="40" cy="39" rx="14" ry="10" fill="' + C('maigruen') + '"/><circle cx="54" cy="36" r="5" fill="' + C('blattgruen') + '"/><rect x="28" y="47" width="2.5" height="9" fill="' + C('waldgruen') + '"/><rect x="39" y="48" width="2.5" height="8" fill="' + C('waldgruen') + '"/><rect x="48" y="47" width="2.5" height="9" fill="' + C('waldgruen') + '"/>' + eye(56, 35, 1.3),
    schnecke: sh + '<path d="M16 48c10-6 26-8 44-4 8 2 10-12 6-14l-2 10c-16-4-32-2-48 8Z" fill="' + C('lehm') + '"/><rect x="61" y="22" width="2.5" height="14" rx="1" transform="rotate(14 61 22)" fill="' + C('bronze') + '"/><rect x="56" y="24" width="2.5" height="12" rx="1" transform="rotate(-8 56 24)" fill="' + C('bronze') + '"/><circle cx="35" cy="36" r="13" fill="' + C('holz') + '"/><circle cx="35" cy="36" r="7" fill="' + C('sand') + '"/>' + eye(63, 22, 1.5),
    nacktschnecke: sh + '<path d="M14 50c12-10 30-11 48-5 4 1.3 6 4 4 6-16 1-34 2-52-1Z" fill="' + C('lehm') + '"/><ellipse cx="38" cy="44" rx="14" ry="5.5" fill="' + C('bronze') + '"/><rect x="59" y="29" width="2.5" height="17" rx="1" transform="rotate(16 59 29)" fill="' + C('bronze') + '"/><rect x="54" y="31" width="2.5" height="14" rx="1" transform="rotate(-6 54 31)" fill="' + C('bronze') + '"/>' + eye(62.5, 29, 1.5),
    frosch: sh + '<ellipse cx="42" cy="43" rx="18" ry="11" fill="' + C('maigruen') + '"/><ellipse cx="26" cy="49" rx="9" ry="5" fill="' + C('waldgruen') + '"/><circle cx="36" cy="29" r="6" fill="' + C('maigruen') + '"/><circle cx="50" cy="29" r="6" fill="' + C('maigruen') + '"/>' + eye(36, 28, 2.3) + eye(50, 28, 2.3),
    eichhoernchen: sh + '<path d="M30 42C12 42 10 18 24 14c8-2 12 6 8 16s0 12-2 12Z" fill="' + C('terrakotta') + '"/><ellipse cx="44" cy="44" rx="12" ry="10" fill="' + C('bronze') + '"/><circle cx="54" cy="31" r="8" fill="' + C('bronze') + '"/><polygon points="49,25 52,15 56,24" fill="' + C('bronze') + '"/>' + eye(57, 30, 1.6),
    axolotl: sh + '<ellipse cx="42" cy="46" rx="28" ry="6" fill="' + C('meer') + '" opacity=".45"/><ellipse cx="38" cy="38" rx="19" ry="8" fill="' + C('kirschbluete') + '"/><path d="M22 38l-14-4 14 8Z" fill="' + C('altrosa') + '"/><circle cx="55" cy="35" r="9" fill="' + C('kirschbluete') + '"/><rect x="44" y="20" width="12" height="3" rx="1.5" transform="rotate(-38 44 20)" fill="' + C('zinnober') + '"/><rect x="41" y="27" width="12" height="3" rx="1.5" transform="rotate(-8 41 27)" fill="' + C('zinnober') + '"/><rect x="42" y="34" width="11" height="3" rx="1.5" transform="rotate(24 42 34)" fill="' + C('zinnober') + '"/>' + eye(59, 34, 1.6),
    kaefer: sh + '<ellipse cx="40" cy="41" rx="19" ry="12" fill="' + C('dunkelholz') + '"/><circle cx="57" cy="38" r="8" fill="' + C('kohle') + '"/><path d="M62 35c10-2 12-10 8-17 0 6-3 11-10 12Z" fill="' + C('kohle') + '"/>' + eye(59, 36, 1.4),
    kohlweissling: sh + '<path d="M42 36C26 12 10 18 14 34c3 12 18 14 28 2Z" fill="' + C('schnee') + '"/><path d="M42 36c16-24 32-18 28-2-3 12-18 14-28 2Z" fill="' + C('schnee') + '"/><circle cx="23" cy="28" r="3" fill="' + K + '"/><circle cx="61" cy="28" r="3" fill="' + K + '"/><rect x="40" y="24" width="4" height="24" rx="2" fill="' + K + '"/>',
    tagpfauenauge: sh + '<path d="M42 36C26 12 10 18 14 34c3 12 18 14 28 2Z" fill="' + C('zinnober') + '"/><path d="M42 36c16-24 32-18 28-2-3 12-18 14-28 2Z" fill="' + C('zinnober') + '"/><circle cx="26" cy="27" r="5" fill="' + C('indigo') + '"/><circle cx="58" cy="27" r="5" fill="' + C('indigo') + '"/><circle cx="26" cy="27" r="2.2" fill="' + C('ocker') + '"/><circle cx="58" cy="27" r="2.2" fill="' + C('ocker') + '"/><rect x="40" y="24" width="4" height="24" rx="2" fill="' + K + '"/>',
    zitronenfalter: sh + '<path d="M42 36C26 12 10 18 14 34c3 12 18 14 28 2Z" fill="' + C('ocker') + '"/><path d="M42 36c16-24 32-18 28-2-3 12-18 14-28 2Z" fill="' + C('ocker') + '"/><circle cx="27" cy="29" r="2.4" fill="' + C('terrakotta') + '"/><circle cx="57" cy="29" r="2.4" fill="' + C('terrakotta') + '"/><rect x="40" y="24" width="4" height="24" rx="2" fill="' + C('oliv') + '"/>',
    igel: sh + '<path d="M18 45c2-20 14-24 26-22 10 2 14 10 14 22Z" fill="' + C('dunkelholz') + '"/><path d="M22 28l4-8 6 6 6-7 6 7 6-5 4 9Z" fill="' + C('holz') + '"/><path d="M52 34c10 0 18 6 18 11H48Z" fill="' + C('sand') + '"/><circle cx="69" cy="43" r="2.4" fill="' + K + '"/>' + eye(59, 40, 1.6),
    eidechse: sh + '<path d="M12 48c8-10 18-10 26-6s16 4 24-2" fill="none"/><ellipse cx="42" cy="40" rx="18" ry="6" fill="' + C('blattgruen') + '"/><path d="M25 40l-15 8 16-3Z" fill="' + C('maigruen') + '"/><ellipse cx="62" cy="36" rx="8" ry="5" fill="' + C('maigruen') + '"/>' + eye(64, 34.5, 1.4),
    maus: sh + '<path d="M20 44c-10 2-12-8-6-10" fill="none"/><ellipse cx="41" cy="41" rx="16" ry="10" fill="' + C('schiefer') + '"/><circle cx="52" cy="29" r="6" fill="' + C('altrosa') + '"/><circle cx="58" cy="38" r="6.5" fill="' + C('schiefer') + '"/><circle cx="64" cy="39" r="2" fill="' + C('altrosa') + '"/>' + eye(60, 36, 1.4),
    makak: sh + '<ellipse cx="40" cy="43" rx="14" ry="12" fill="' + C('sand') + '"/><circle cx="48" cy="27" r="11" fill="' + C('sand') + '"/><ellipse cx="52" cy="29" rx="7" ry="6" fill="' + C('altrosa') + '"/>' + eye(50, 27, 1.5) + eye(55, 27, 1.5),
    wildschwein: sh + '<rect x="28" y="45" width="4" height="12" fill="' + K + '"/><rect x="49" y="45" width="4" height="12" fill="' + K + '"/><ellipse cx="41" cy="38" rx="19" ry="12" fill="' + C('dunkelholz') + '"/><rect x="57" y="34" width="10" height="9" rx="3" fill="' + C('bronze') + '"/><path d="M62 43l3-6 2 6Z" fill="' + C('schnee') + '"/>' + eye(55, 34, 1.5),
    waschbaer: sh + '<path d="M26 42l-16-4 4 10 14 0Z" fill="' + C('schiefer') + '"/><rect x="16" y="39" width="3" height="9" fill="' + K + '"/><rect x="22" y="40" width="3" height="9" fill="' + K + '"/><ellipse cx="42" cy="41" rx="16" ry="11" fill="' + C('schiefer') + '"/><circle cx="55" cy="31" r="9" fill="' + C('papier') + '"/><rect x="49" y="28" width="13" height="5" rx="2.5" fill="' + K + '"/>' + (seen ? '<circle cx="53" cy="30.5" r="1.4" fill="' + nbCol('schnee') + '"/><circle cx="59" cy="30.5" r="1.4" fill="' + nbCol('schnee') + '"/>' : ''),
  };
  return nbWrap(M[k] || '', op);
};
const nbCardHtml = (opts) => {
  const tag = opts.attrs ? 'button type="button" ' + opts.attrs : 'div';
  const close = opts.attrs ? 'button' : 'div';
  return '<' + tag + ' class="nbCard' + (opts.yes ? ' yes' : '') + (opts.lock ? ' lock' : '') + '">'
    + '<span class="nbPic">' + opts.pic + '</span>'
    + '<b>' + opts.title + '</b>'
    + (opts.lat ? '<small class="nbLat"><i>' + esc(opts.lat) + '</i></small>' : '')
    + (opts.sub ? '<small>' + esc(opts.sub) + '</small>' : '')
    + (opts.badge ? '<em>' + esc(opts.badge) + '</em>' : '')
    + '</' + close + '>';
};
const nbDetailHtml = (backAttr, backLbl, pic, title, lat, sub, text, rows) =>
  '<button class="btn ghost" ' + backAttr + '>‹ ' + esc(backLbl) + '</button>'
  + '<div class="nbKopf nbDet"><span class="nbPic nbDetPic">' + pic + '</span><div><h3>' + esc(title) + '</h3>' + (lat ? '<i>' + esc(lat) + '</i>' : '') + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div></div>'
  + (text ? '<p class="nbText">' + esc(text) + '</p>' : '')
  + (rows && rows.length ? '<dl class="nbDl">' + rows.map(([a, t]) => '<dt>' + esc(a) + '</dt><dd>' + esc(t) + '</dd>').join('') + '</dl>' : '');

// ---------- Steckbriefe & Reiter ----------
const nbSteck = (k, zurueckTab) => {
  const b = PFLBUCH[k], istWald = !CROP[k] && !OBST[k] && typeof WALD !== 'undefined' && !!WALD[k], baum = !CROP[k] && !istWald, w = WIN[k], da = !baum && !istWald && st.seeds[k], z = [];
  if (istWald) {
    const wt = WALD[k], steht = (typeof waldListe === 'function' ? waldListe() : []).filter((t) => t.k === k).length;
    z.push(['Art', 'Garten- / Landschaftsbaum'], ['Im Garten', steht ? steht + (steht > 1 ? ' Bäume' : ' Baum') : 'noch keiner'], ['Höhe', 'bis ' + String(wt.max).replace('.', ',') + ' m']);
    if (wt.nfix) z.push(['Boden', 'bindet Stickstoff']);
  } else if (baum) {
    const steht = GARD.trees.filter((t) => t.art === k).length;
    z.push(['Im Garten', steht ? steht + (steht > 1 ? ' Bäume' : ' Baum') : 'noch keiner'], ['Sorten', OSORT[k].map((s) => s.n).join(', ')]);
  } else {
    const nb = COMPAT.filter((e) => e[0] !== e[1] && e.includes(k) && kultListe().includes(e[0] === k ? e[1] : e[0])), nn = (v) => nb.filter((e) => e[2] === v).map((e) => nmK(e[0] === k ? e[1] : e[0]) + (EVWORT[e[3]] ? ' (' + EVWORT[e[3]] + ')' : '')).join(', ');
    z.push(['Familie', FAM[k]], [isPerennial(k) ? 'Anbau' : SOWN[k] ? 'Aussaat' : 'Pflanzung', isPerennial(k) ? 'mehrjährig' : fmt(w[0]) + ' bis ' + fmt(w[1])], ['Licht', nbLicht(k)], ['Wasser', nbWasser(k)]);
    if (nn(1)) z.push(['Gute Nachbarn', nn(1)]); if (nn(-1)) z.push(['Schlechte Nachbarn', nn(-1)]); if (SEEDNOTE[k]) z.push(['Samen', SEEDNOTE[k]]); if (REIF[k]) z.push(['Reif', REIF[k]]); z.push(['Samensammlung', da ? 'dabei seit ' + da : 'kommt mit der ersten Ernte']);
  }
  const col = istWald ? nbCol('waldgruen') : baum ? OBST[k].col : COL[k] || nbCol('maigruen');
  const pic = FAM[k] === 'Pilze' ? nbPilzSvg(k, '', '', 0, true) : nbPflSvg(k, col, baum || istWald);
  return nbDetailHtml(zurueckTab === 'pilze' ? 'data-nbt="pilze"' : 'data-nbk=""', zurueckTab === 'pilze' ? 'Alle Pilze' : 'Alle Pflanzen', pic, nbName(k), b.l, 'Heimat: ' + b.h, b.t, z);
};
const nbKarten = (ks, isPilz) => '<div class="nbGrid">' + ks.map((k) => {
  const isTree = !CROP[k];
  const da = CROP[k] ? st.seeds[k] : OBST[k] ? GARD.trees.some((t) => t.art === k) : (typeof waldListe === 'function' && waldListe().some((t) => t.k === k));
  const lat = PFLBUCH[k] ? PFLBUCH[k].l : '';
  const col = CROP[k] ? COL[k] || nbCol('maigruen') : OBST[k] ? OBST[k].col : nbCol('waldgruen');
  const pic = isPilz ? nbPilzSvg(k, '', '', 0, true) : nbPflSvg(k, col, isTree);
  return nbCardHtml({ attrs: isPilz ? 'data-nbp="' + k + '"' : 'data-nbk="' + k + '"', yes: !!da, pic, title: esc(nbName(k)), lat: lat || (CROP[k] ? FAM[k] : 'Baum'), badge: da ? (CROP[k] ? 'Samentüte ' + jahrZ(da) : 'im Garten') : '' });
}).join('') + '</div>';
const nbPflanzen = (k) => {
  if (k && PFLBUCH[k] && (CROP[k] || OBST[k] || (typeof WALD !== 'undefined' && WALD[k]))) return nbSteck(k);
  const ks = ORDALL.filter((q) => CROP[q] && kultListe().includes(q) && FAM[q] !== 'Pilze'), got = ks.filter((q) => st.seeds[q]);
  const waldKs = typeof WALD !== 'undefined' ? Object.keys(REG.wald || WALD).filter((q) => WALD[q] && PFLBUCH[q]) : [];
  return '<div class="note"><b>' + got.length + ' von ' + ks.length + '</b> Kulturen in deiner Samensammlung. Tippe eine Karte an für den Steckbrief.</div>' + nbKarten(ks) + '<h3>Obstbäume</h3>' + nbKarten(baumArten())
    + (waldKs.length ? '<h3>Laub-, Nadel- und Hofbäume</h3>' + nbKarten(waldKs) : '')
    + (REG.unkraut ? '<h3>Wildkräuter im Beet</h3><div class="nbGrid">' + REG.unkraut.arten.map((a) => { const lat = typeof unkrautLat === 'function' ? unkrautLat(a.n) : ''; return nbCardHtml({ pic: nbPflSvg(null, nbCol('maigruen'), false), title: esc(a.n), lat, sub: nbKurz(a.t, 64) }); }).join('') + '</div>' : '')
    + '<div class="btnrow"><button class="btn ghost" data-act="gaeste">Aus deinen anderen Gärten</button></div>' + reiserBank();
};
const nbPilze = (k) => {
  if (k && CROP[k] && PFLBUCH[k]) return nbSteck(k, 'pilze');
  const wp = typeof PILZ_ARTEN !== 'undefined' ? PILZ_ARTEN.find((p) => p.id === k) : null;
  if (wp) {
    const da = st.pilze && st.pilze[wp.id], baum = wp.baum && typeof WALD !== 'undefined' && WALD[wp.baum] ? WALD[wp.baum].n : '';
    const rows = [['Essbarkeit', pilzEssbarWort(wp.e)], ['Saison', fmt(jt(wp.von, 'a')) + ' bis ' + fmt(jt(wp.bis, 'a'))]];
    if (baum) rows.push(['Partnerbaum', baum]); if (wp.h) rows.push(['Heimat', wp.h]); rows.push(['Status', da ? 'entdeckt am ' + fmt(da[1]) : 'noch nicht entdeckt']);
    return nbDetailHtml('data-nbt="pilze"', 'Alle Pilze', nbPilzSvg(wp.id, '', '', 0, !!da), wp.n, wp.l, pilzEssbarWort(wp.e), da ? wp.t : 'Tippe diesen Pilz im Garten an, um ihn ins Gartenbuch aufzunehmen.', rows);
  }
  const regP = typeof pilzFuerRegion === 'function' ? pilzFuerRegion() : [];
  const otherP = typeof PILZ_ARTEN !== 'undefined' ? PILZ_ARTEN.filter((p) => !regP.includes(p)) : [];
  const gotP = regP.filter((p) => st.pilze && st.pilze[p.id]).length;
  const kultAll = ORDALL.filter((q) => CROP[q] && FAM[q] === 'Pilze');
  const kultHier = kultAll.filter((q) => kultListe().includes(q)), kultSonst = kultAll.filter((q) => !kultListe().includes(q));
  const pCard = (p) => {
    const da = !!(st.pilze && st.pilze[p.id]);
    const baum = p.baum && typeof WALD !== 'undefined' && WALD[p.baum] ? 'bei ' + WALD[p.baum].n : '';
    return nbCardHtml({ attrs: da ? 'data-nbp="' + p.id + '"' : '', yes: da, lock: !da, pic: nbPilzSvg(p.id, '', '', 0, da), title: da ? esc(p.n) : '?', lat: da ? p.l : '', sub: fmt(jt(p.von, 'a')) + '–' + fmt(jt(p.bis, 'a')) + (baum ? ' · ' + baum : ''), badge: da ? pilzEssbarWort(p.e) : '' });
  };
  return '<div class="note"><b>' + gotP + ' von ' + regP.length + '</b> Wildpilzen dieser Region entdeckt. Tippe Pilze im Garten an, um sie einzutragen.</div>'
    + (kultHier.length ? '<h3>Zuchtpilze im Beet</h3>' + nbKarten(kultHier, true) : '')
    + '<h3>Wildpilze in ' + esc(REG.n) + '</h3><div class="nbGrid">' + regP.map(pCard).join('') + '</div>'
    + (kultSonst.length ? '<h3>Zuchtpilze aus anderen Regionen</h3>' + nbKarten(kultSonst, true) : '')
    + (otherP.length ? '<h3>Weitere Wildpilze weltweit</h3><div class="nbGrid">' + otherP.map(pCard).join('') + '</div>' : '');
};
// Kurze Texte zu Ort und Zeit aus dem Paket (REG.buch), je Reiter: [Titel, Text]
const nbWissen = (t) => { const L = REG.buch && REG.buch[t]; return L ? '<div class="nbListe">' + L.map(([n, x]) => '<div><b>' + esc(n) + '</b><span>' + esc(x) + '</span></div>').join('') + '</div>' : ''; };
const nbVoegel = (k) => {
  const y = st.year, list = REG.birds, seen = vbYear(y);
  if (k) {
    const b = list.find((q) => q.k === k);
    if (b) {
      const e = st.vb[b.k] || [], ey = e.find((q) => q[0] === y), ever = e.length > 0, lat = typeof vogelLat === 'function' ? vogelLat(b.k) : '';
      const rows = [['Zeit', birdMonths(b)], ['Punkte', b.pt + ' P.']]; if (b.wg) rows.push(['Status', 'Wintergast']); if (ey) rows.push(['Beobachtet', 'am ' + fmt(ey[1])]);
      return nbDetailHtml('data-nbt="voegel"', 'Alle Vögel', '<canvas class="nbImg" width="96" height="80" data-k="' + b.k + '" data-s="' + (ever ? 1 : 0) + '" aria-hidden="true"></canvas>', ever ? b.n : '?', ever ? lat : '', b.wg ? 'Wintergast' : '', ever && b.t ? b.t : 'Tippe diesen Vogel im Garten an, um ihn einzutragen.', rows);
    }
  }
  return '<div class="note"><b>' + seen.length + ' von ' + list.length + '</b> Arten in ' + jahrT(y) + ' · ' + vbPts(y) + (vbPts(y) === 1 ? ' Punkt' : ' Punkte') + '. Tippe Vögel im Garten an, um sie einzutragen.</div><div class="nbGrid">' + list.map((b) => {
    const e = st.vb[b.k] || [], ey = e.find((q) => q[0] === y), ever = e.length > 0, lat = typeof vogelLat === 'function' ? vogelLat(b.k) : '';
    return nbCardHtml({ attrs: ever ? 'data-nbv="' + b.k + '"' : '', yes: !!ey, lock: !ever, pic: '<canvas class="nbImg" width="96" height="80" data-k="' + b.k + '" data-s="' + (ever ? 1 : 0) + '" aria-hidden="true"></canvas>', title: ever ? esc(b.n) : '?', lat: ever ? lat : '', sub: (ey ? 'gesehen ' + fmt(ey[1]) : ever ? 'zuletzt ' + e[e.length - 1][0] : birdMonths(b)) + ' · ' + b.pt + ' P.', badge: b.wg ? 'Wintergast' : '' });
  }).join('') + '</div>' + (!GARD.feeder && GIBT.futterhaus && darf('natur') ? '<div class="btnrow"><button class="btn ghost" data-act="feeder">Futterhaus aufhängen</button></div>' : '');
};
const nbTiere = (k) => {
  const pa = typeof petArten === 'function' ? petArten() : [];
  const tHere = typeof tierFuerRegion === 'function' ? tierFuerRegion() : [];
  const tOther = typeof TIER_ARTEN !== 'undefined' ? TIER_ARTEN.filter((a) => !tHere.includes(a)) : [];
  const tGot = tHere.filter((a) => st.tiere && st.tiere[a.id]).length;
  if (k) {
    if (k.startsWith('nutz:')) {
      const nk = k.slice(5); if (NUTZ[nk]) { const d = nutzDef(nk), lat = typeof NUTZLAT === 'object' ? NUTZLAT[nk] : '';
        return nbDetailHtml('data-nbt="tiere"', 'Alle Tiere', nbTierSvg(nk, true), d.rasse || NUTZ[nk].n, lat, nutzVon(nk) ? 'im Garten' : 'Nutztier', d.t, NUTZ[nk].regeln); }
    }
    if (k.startsWith('tier:')) {
      const tid = k.slice(5), a = typeof TIER_ARTEN !== 'undefined' ? TIER_ARTEN.find((x) => x.id === tid) : null;
      if (a) { const da = !!(st.tiere && st.tiere[a.id]), lat = typeof tierLat === 'function' ? tierLat(a) : a.l;
        return nbDetailHtml('data-nbt="tiere"', 'Alle Tiere', nbTierSvg(a.id, da), da ? a.n : '?', da ? lat : '', da ? 'entdeckt' : 'noch nicht entdeckt', da ? a.t : 'Tippe dieses Tier im Garten an, um es einzutragen.', [['Status', da ? 'entdeckt' : 'noch nicht entdeckt']]); }
    }
    if (k.startsWith('pet:')) {
      const pk = k.slice(4), nm = pk === 'hund' ? 'Hund' : pk === 'katze' ? 'Katze' : pk === 'schildkroete' ? 'Landschildkröte' : pk === 'kaefer' ? 'Japanischer Nashornkäfer' : pk;
      const txt = pk === 'hund' ? 'Begleitet dich durch den Garten.' : pk === 'katze' ? 'Streift durch die Beete und hält Mäuse fern.' : pk === 'schildkroete' ? 'Frisst im Sommer gern Löwenzahn und Klee.' : 'Kabutomushi — nachtaktiver Käfer an alten Eichen.';
      const pic = pk === 'katze' || pk === 'hund' || pk === 'schildkroete' ? '<canvas class="nbImg" width="168" height="136" data-pet="' + pk + '" aria-hidden="true"></canvas>' : nbTierSvg(pk, true);
      return nbDetailHtml('data-nbt="tiere"', 'Alle Tiere', pic, nm, typeof PETLAT === 'object' ? PETLAT[pk] : '', 'Haustier', txt, []);
    }
  }
  const tCard = (a) => {
    const da = !!(st.tiere && st.tiere[a.id]), lat = typeof tierLat === 'function' ? tierLat(a) : a.l;
    return nbCardHtml({ attrs: da ? 'data-nbti="tier:' + a.id + '"' : '', yes: da, lock: !da, pic: nbTierSvg(a.id, da), title: da ? esc(a.n) : '?', lat: da ? lat : '', badge: da ? 'entdeckt' : '' });
  };
  const wildRow = REG.wild ? [[REG.wild.n, REG.wild.t, (REG.tierLat && REG.tierLat.wild) || '']] : [];
  const kleinRows = wildRow.concat(TIERBUCH.map(([n, t]) => [n, t, (typeof TIERBUCH_LAT === 'object' && TIERBUCH_LAT[n]) || '']));
  return (nutzArten().length ? '<h3>Nutztiere</h3><div class="nbGrid">' + nutzArten().map((nk) => nbCardHtml({ attrs: 'data-nbti="nutz:' + nk + '"', yes: !!nutzVon(nk), pic: nbTierSvg(nk, true), title: esc(nutzDef(nk).rasse || NUTZ[nk].n), lat: typeof NUTZLAT === 'object' ? NUTZLAT[nk] : '', badge: nutzVon(nk) ? 'im Garten' : '' })).join('') + '</div><div class="btnrow"><button class="btn ghost" data-act="nutz">Nutztiere ansehen</button></div>' : '')
    + (pa.length ? '<h3>Haustiere</h3><div class="nbGrid">' + pa.map((pk) => {
      const nm = pk === 'hund' ? 'Hund' : pk === 'katze' ? 'Katze' : pk === 'schildkroete' ? 'Landschildkröte' : pk === 'kaefer' ? 'Japanischer Nashornkäfer' : pk;
      const pic = pk === 'katze' || pk === 'hund' || pk === 'schildkroete' ? '<canvas class="nbImg" width="168" height="136" data-pet="' + pk + '" aria-hidden="true"></canvas>' : nbTierSvg(pk, true);
      return nbCardHtml({ attrs: 'data-nbti="pet:' + pk + '"', pic, title: esc(nm), lat: typeof PETLAT === 'object' ? PETLAT[pk] : '' });
    }).join('') + '</div>' : '')
    + (tHere.length ? '<h3>Entdeckbare Wild- &amp; Nützlingstiere (' + tGot + '/' + tHere.length + ')</h3><div class="note">Nutz- und Haustiere stehen oben. Hier zählst du nur die <b>' + tHere.length + ' frei lebenden Arten</b> in ' + esc(REG.n) + ': tippe sie im Garten an, um sie einzutragen.</div><div class="nbGrid">' + tHere.map(tCard).join('') + '</div>' : '')
    + '<h3>Kleine Tiere &amp; Wildgäste</h3><div class="nbGrid">' + kleinRows.map(([n, t, l]) => nbCardHtml({ pic: nbTierSvg(n.toLowerCase(), true), title: esc(n), lat: l, sub: nbKurz(t, 64) })).join('') + '</div>'
    + (tOther.length ? '<h3>Weitere Wild- &amp; Nützlingstiere</h3><div class="nbGrid">' + tOther.map(tCard).join('') + '</div>' : '');
};
// Kalender: je Beet eine Zeile mit allem, was gepflanzt oder geplant ist, darunter was in diesem Monat gesät werden kann
const nbPlan = () => BEDS.map((b) => { const L = {}; b.cells.forEach((c) => c.plan.forEach((p) => { const q = L[p.k + p.a] || (L[p.k + p.a] = { k: p.k, a: p.a, e: endOf(p), hw: p.hw, n: 0 }); q.n++; q.e = Math.max(q.e, endOf(p)); })); return { b, L: Object.values(L).sort((x, y) => x.a - y.a || y.n - x.n) }; });
const nbKalender = (mon) => {
  const d = Math.floor(st.day), X = (q) => 84 + (q - 1) / 365 * 536, B = nbPlan(); let y = 22, g = '';
  const v = Array.from({ length: 12 }, (_, i) => fromM(i)).concat(366); // Monatsanfänge im Gartenjahr
  B.forEach(({ b, L }) => {
    const y0 = y; g += '<text x="6" y="' + (y + 13) + '" class="nbBeet">' + beetN(b).replace(/&/g, '&amp;') + (L.length ? '' : ' · noch leer') + '</text>'; y += 19;
    L.forEach((q) => { const x = X(q.a), w = Math.max(3, X(Math.min(366, q.e)) - x), c = COL[q.k] || UIC.kulturStandard; g += '<g><title>' + esc(nmK(q.k)) + ': ' + fmt(q.a) + ' bis ' + fmt(Math.min(366, q.e)) + '</title><rect x="' + x.toFixed(1) + '" y="' + (y + 2) + '" width="' + w.toFixed(1) + '" height="15" rx="4" fill="' + c + '" opacity=".45"/>' + (q.hw ? '<rect x="' + X(Math.max(q.a, q.hw[0])).toFixed(1) + '" y="' + (y + 2) + '" width="' + Math.max(0, X(Math.min(q.e, q.hw[1])) - X(Math.max(q.a, q.hw[0]))).toFixed(1) + '" height="15" rx="4" fill="' + c + '"/>' : '') + '<text x="' + (x > 480 ? x - 4 : x + 5).toFixed(1) + '" y="' + (y + 13) + '"' + (x > 480 ? ' text-anchor="end"' : '') + ' class="nbKult">' + esc(nmK(q.k)) + '</text></g>'; y += 19; });
    const M = ACTS.filter((e) => e.b === b.id && (e.y || Y0) === st.year && PLMASS[e.t]); // Maßnahmen als Punkte unter dem Beet
    if (M.length) { M.forEach((e) => { g += '<circle cx="' + X(e.d).toFixed(1) + '" cy="' + (y + 5) + '" r="3.2" fill="' + (e.t === 'water' ? UIC.wasser : UIC.erde) + '"' + (e.d > d ? ' opacity=".55"' : '') + '><title>' + PLMASS[e.t].n + ': ' + fmt(e.d) + '</title></circle>'; }); y += 11; }
    y += 5; g += '<line x1="0" x2="620" y1="' + (y - 2) + '" y2="' + (y - 2) + '" class="nbLin"/>';
  });
  const kopf = MONL.map((_, i) => monG(MONL, i)).map((m, i) => '<text x="' + ((X(v[i]) + X(v[i + 1])) / 2).toFixed(1) + '" y="13" text-anchor="middle" class="nbMon">' + m.slice(0, 3) + '</text><line x1="' + X(v[i]).toFixed(1) + '" x2="' + X(v[i]).toFixed(1) + '" y1="18" y2="' + (y - 2) + '" class="nbLin"/>').join('');
  const m = mon == null ? v.findIndex((q, i) => d >= q && d < (v[i + 1] || 999)) : mon, a = v[m], e = v[m + 1] - 1, saat = kultListe().filter((k) => !isPerennial(k) && WIN[k] && WIN[k][0] <= e && WIN[k][1] >= a), ernte = [...new Set(B.flatMap(({ L }) => L.filter((q) => q.hw && q.hw[0] <= e && Math.min(q.e, q.hw[1]) >= a).map((q) => q.k)))], nam = (K) => K.map((k) => '<button class="mini" data-nbz="' + k + '">' + esc(nmK(k)) + '</button>').join('') || '<span>nichts</span>';
  return '<div class="nbKal"><svg viewBox="0 0 620 ' + y + '" role="img" aria-label="Jahresplan der Beete">' + kopf + g + festMark(X) + '<line x1="' + X(d).toFixed(1) + '" x2="' + X(d).toFixed(1) + '" y1="18" y2="' + (y - 2) + '" class="nbHeute"/></svg></div><small class="nbSub">Hell: wächst. Kräftig: Erntezeit. Punkte: Maßnahmen. Rote Linie: heute. Was du planst, steht sofort hier.</small>'
    + '<div class="nbMonW"><button class="btn ghost" data-nbm="' + ((m + 11) % 12) + '" aria-label="Monat zurück">‹</button><h3>' + monG(MONL, m) + '</h3><button class="btn ghost" data-nbm="' + ((m + 1) % 12) + '" aria-label="Monat vor">›</button></div><dl class="nbDl"><dt>Säen und pflanzen</dt><dd class="nbChips">' + nam(saat) + '</dd><dt>Ernten</dt><dd class="nbChips">' + nam(ernte) + '</dd></dl>'
    + festKal() + '<div class="btnrow"><button class="btn ghost" data-act="jour">Tagebuch</button><button class="btn ghost" data-act="rot">Fruchtfolge</button><button class="btn ghost" data-act="shop">' + LISTEN + '</button></div>';
};
const nbKarte = () => {
  const m = weltListe().filter((r) => weltPlayable(r) || weltGardenMeta(r.k).saved);
  return '<div class="nbWelt">' + weltMapSVG(REGK, weltPalette(REGK)) + '</div><h3>Deine Gärten</h3><div class="nbListe">' + m.map((r) => { const g = weltGardenMeta(r.k); return '<button data-nbw="' + r.k + '"><b>' + esc(r.local) + ' <small>' + esc(weltDe(r)) + '</small></b><span>' + (g.active ? 'Hier bist du gerade, Jahr ' + g.year : g.saved ? 'Jahr ' + g.year + (g.beds ? ', ' + g.beds + ' Beete' : '') : 'Noch nicht begonnen') + '</span></button>'; }).join('') + '</div>';
};
const nbFreunde = () => {
  figSync(); return nbWissen('freunde') + '<div class="note">Alle Figuren, die hier schon gegärtnert haben. Mit „Weiterspielen“ übernimmt sie den Garten.</div><div class="nbFig">' + st.figs.map((f) => { const da = f.id === st.figId; return '<div class="nbFr' + (da ? ' yes' : '') + '"><canvas width="' + CW + '" height="' + CH + '" data-fig="' + f.id + '" aria-hidden="true"></canvas><b>' + esc(f.c.name) + '</b><small>' + esc(REGIONS[f.r].n) + ', seit ' + (f.y + (ECHTKAL ? 0 : (REGIONS[f.r].jahr || 2026) - 2026)) + '</small>' + (da ? '<button class="btn ghost" data-act="chrEdit">Aussehen</button>' : '<button class="btn" data-nbf="' + f.id + '">Weiterspielen</button><button class="btn weg" data-nbx="' + f.id + '">Entfernen</button>') + '</div>'; }).join('') + '</div>'
    + (st.figs.length < FIGMAX ? '<div class="btnrow"><button class="btn" data-nbneu>Neue Figur</button></div>' : '<div class="note">Das Buch ist voll.</div>');
};
const figWechsel = (id) => { figSync(); const f = st.figs.find((x) => x.id === id); if (!f || id === st.figId) return false; st.figId = id; st.chr = sanChr(f.c); st.chrAuto = 0; save(); return true; };
const figNeu = () => { figSync(); if (st.figs.length >= FIGMAX) return false; st.figId = 0; st.chr = sanChr(chrRandom(chrNameNeu(chrNow().name), true)); st.chrAuto = 1; figSync(); save(); return true; };
const figWeg = (id) => { const i = st.figs.findIndex((f) => f.id === id); if (i < 0 || id === st.figId) return null; const f = st.figs.splice(i, 1)[0]; save(); return () => { st.figs.splice(i, 0, f); save(); }; };
CMD.figWechsel = figWechsel; CMD.figNeu = figNeu; CMD.figWeg = (id) => !!figWeg(id);
const nbBody = (tab, x) => {
  if (tab === 'pflanzen') return nbPflanzen(x);
  if (tab === 'pilze') return nbPilze(x);
  if (tab === 'voegel') return nbVoegel(x);
  if (tab === 'tiere') return nbTiere(x);
  if (tab === 'kalender') return nbKalender(x);
  if (tab === 'karte') return nbKarte();
  if (tab === 'freunde') return nbFreunde();
  if (tab === 'rezepte') {
    const own = typeof yearPick === 'function' ? yearPick(true) : {};
    const nr = Object.keys(st.rcp).length;
    return '<div class="note">' + esc(REG.n) + ': <b>' + nr + ' von ' + RCP.length + '</b> Rezepten freigeschaltet. Rezepte entstehen durch deine eigene Ernte eines Jahres.</div>'
      + '<div class="rcps">' + RCP.map((r) => rcpKarte(own, r)).join('') + '</div>' + nbWissen('rezepte');
  }
  // Ziele nach Art gegliedert (R8): Können / Garten / Region
  const doneTot = Object.keys(st.goals).length;
  let h = stufZeile() + '<div class="note"><b>' + doneTot + ' von ' + GOALS.length + '</b> Zielen erreicht. Tippe eines an, dann steht da, wie du es schaffst.</div>';
  GOAL_CATS.forEach(([ck, label, sub]) => {
    const list = GOALS.filter((g) => goalCat(g) === ck && zielDa(g[0]));
    if (!list.length) return;
    const done = list.filter((g) => !!st.goals[g[0]]).length;
    h += '<h3>' + esc(label) + ' · ' + done + ' von ' + list.length + '</h3><small class="nbSub">' + esc(sub) + '</small><ul class="czQ ch">' + list.map((g) => czGoalLi(g[0])).join('') + '</ul>';
  });
  const bMap = [['blight', 'Krautfäule beobachtet', 'Feuchte Blätter bei 15–25 °C fördern Pilzsporen; frühes Abzupfen bremst sie.'], ['drought', 'Trockenheit beobachtet', 'Mulch hält die Feuchte länger im Boden und schützt die Wurzeln.'], ['louse', 'Blattläuse beobachtet', 'Nützlinge wie Marienkäfer folgen mit etwas Verzug; Blühpflanzen locken sie an.'], ['slug', 'Schneckenfraß beobachtet', 'Abends absammeln, trocken halten oder Igel einladen hilft dauerhaft.']];
  const bDone = bMap.filter(([k]) => st.beob && st.beob[k]);
  if (bDone.length) h += '<h3>Beobachtet im Garten · ' + bDone.length + ' von ' + bMap.length + '</h3><ul class="czQ ch">' + bDone.map(([k, t, x]) => '<li class="yes"><i></i><div><b>' + esc(t) + '</b><span>' + esc(x) + '</span></div></li>').join('') + '</ul>';
  return h;
};
const naturBuch = (tab, x) => {
  benutzt('buch'); if (tab === 'voegel') benutzt('vogelbuch');
  const q = NBALT[tab] || tab, t = nbTabs.some(([k]) => k === q) ? q : 'pflanzen';
  const pReg = typeof pilzFuerRegion === 'function' ? pilzFuerRegion() : [];
  const pGot = pReg.filter((p) => st.pilze && st.pilze[p.id]).length;
  const tReg = typeof tierFuerRegion === 'function' ? tierFuerRegion() : [];
  const tGot = tReg.filter((a) => st.tiere && st.tiere[a.id]).length;
  const nav = '<div class="nbTabs" role="tablist" aria-label="Gartenbuch">' + nbTabs.map(([k, lbl]) => '<button role="tab" id="nbt-' + k + '" data-nbt="' + k + '" aria-controls="nbPane" tabindex="' + (k === t ? '0' : '-1') + '" aria-selected="' + (k === t) + '">' + lbl + (k === 'voegel' ? ' <small>' + vbYear(st.year).length + '/' + REG.birds.length + '</small>' : k === 'pilze' && pReg.length ? ' <small>' + pGot + '/' + pReg.length + '</small>' : k === 'tiere' && tReg.length ? ' <small>' + tGot + '/' + tReg.length + '</small>' : '') + '</button>').join('') + '</div>';
  const h = '<div class="kicker">' + esc(REG.n) + ' · Jahr ' + jahrT(st.year) + '</div><h2 id="dlgT">Gartenbuch</h2>' + nav + '<div class="nbPane" id="nbPane" role="tabpanel" aria-labelledby="nbt-' + t + '">' + nbBody(t, x) + '</div>' + (t === 'pflanzen' ? wissenK() : '');
  modal(h, (el) => {
    dlg.classList.add('wide'); const auf = (s, fn) => el.querySelectorAll('[' + s + ']').forEach((b) => { b.onclick = () => fn(b.getAttribute(s)); });
    auf('data-nbt', (k) => naturBuch(k));
    const ntl = el.querySelector('.nbTabs'); if (ntl) ntl.addEventListener('keydown', (e) => {
      const B = [...ntl.querySelectorAll('[role="tab"]')], i = B.indexOf(document.activeElement); if (i < 0) return;
      let j = -1; if (e.key === 'ArrowRight') j = (i + 1) % B.length; else if (e.key === 'ArrowLeft') j = (i - 1 + B.length) % B.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = B.length - 1;
      if (j < 0) return; e.preventDefault(); const nk = B[j].dataset.nbt; naturBuch(nk); const nf = dlg.querySelector('#nbt-' + nk); if (nf) nf.focus();
    });
    auf('data-nbk', (k) => naturBuch('pflanzen', k)); auf('data-nbp', (k) => naturBuch('pilze', k)); auf('data-nbv', (k) => naturBuch('voegel', k)); auf('data-nbti', (k) => naturBuch('tiere', k)); auf('data-nbz', (k) => naturBuch('pflanzen', k)); auf('data-nbm', (m) => naturBuch('kalender', +m));
    el.querySelectorAll('.nbPane [data-act]').forEach((b) => { b.onclick = () => ACT[b.dataset.act](b); });
    if (t === 'kalender') festKalBind(el); if (t === 'karte') requestAnimationFrame(() => weltMitte(el, REGK));
    auf('data-nbw', (k) => weltDialog(k)); el.querySelectorAll('.nbWelt [data-wk]').forEach((b) => { b.onclick = () => weltDialog(b.dataset.wk); });
    auf('data-nbf', (id) => { if (figWechsel(+id)) { toast(figN() + ' gärtnert jetzt weiter.'); naturBuch('freunde'); } });
    auf('data-nbx', (id) => { const zu = figWeg(+id); if (zu) { toast('Aus dem Freundschaftsbuch entfernt', () => { zu(); if (dlg.open) naturBuch('freunde'); }); naturBuch('freunde'); } });
    auf('data-nbneu', () => { if (figNeu()) chrEdit(false); });
    el.querySelectorAll('canvas[data-k]').forEach((cv) => drawVb(cv, cv.dataset.k, cv.dataset.s === '1'));
    zeichnePflCanvas(el);
    el.querySelectorAll('canvas[data-pet]').forEach((cv) => {
      const g = cv.getContext('2d'), pk = cv.dataset.pet; g.clearRect(0, 0, cv.width, cv.height);
      try {
        const tmp = document.createElement('canvas'); tmp.width = pk === 'schildkroete' ? 140 : 128; tmp.height = pk === 'schildkroete' ? 110 : 96;
        const tg = tmp.getContext('2d');
        if (pk === 'katze' && typeof drawCat === 'function') drawCat(tg, 'sit', 0);
        else if (pk === 'hund' && typeof drawDog === 'function') drawDog(tg, GARD.dog || { coat: 0, fur: 'braun' }, 'sit', 0);
        else if (pk === 'schildkroete' && typeof drawTort === 'function') drawTort(tg, GARD.tort || { panzer: 'oliv' }, 'idle', 0);
        const W = tmp.width, H = tmp.height, px = tg.getImageData(0, 0, W, H).data;
        let x0 = W, y0 = H, x1 = 0, y1 = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
        if (x1 > x0 && y1 > y0) {
          const bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = Math.min((cv.width * 0.80) / bw, (cv.height * 0.80) / bh);
          const dx = (cv.width - bw * s) / 2, dy = (cv.height - bh * s) / 2;
          g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
          g.drawImage(tmp, x0, y0, bw, bh, dx, dy, bw * s, bh * s);
        }
      } catch (e) { /* Rückfall leer */ }
    });
    el.querySelectorAll('canvas[data-fig]').forEach((cv) => { const f = st.figs.find((q) => q.id === +cv.dataset.fig); if (f) drawChr(cv.getContext('2d'), f.id === st.figId ? chrNow() : Object.assign({}, chrBase(), f.c, f.c.own ? null : (REGIONS[f.r].chr || {}).def), 'idle', 0, false); });
  }, () => dlg.classList.remove('wide'));
};
ACT.nbuch = (tab) => naturBuch(typeof tab === 'string' ? tab : 'pflanzen');
