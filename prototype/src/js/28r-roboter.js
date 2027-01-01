// ---------- Roboter im Garten (Etappe R): Katalog, Garten, Wirkung; Bedienung in 85z2-roboter.js, Bild und Fahren in 67r-roboter.js ----------
// Welchen es in einer Region gibt, sagt das Paket (REG.robo); ob Ort und Jahr ihn hergeben, sagt die Zeit (12a-zeit.js). Es gibt keine Freischaltung.
// GARD.robo = { k, x, z, n: Name, c: Farbe, y, d: fertig seit, ecken: wilde Ecken, takt: Tage zwischen zwei Fahrten, art: Eigenart }; x, z: die Ladestation
const ROBO = kat('ROBO', {
  maeher: {
    n: 'Mähroboter', kurz: 'Hält den Rasen von allein kurz', c: 'waldgruen',
    text: 'Er fährt an trockenen Tagen kreuz und quer über den Rasen und lädt sich an seiner Station auf. Die kurzen Halme bleiben liegen und düngen den Rasen. Dafür fällt kein Grasschnitt mehr für Kompost und Mulch an, und im kurzen Rasen blüht für die Bienen fast nichts.',
    schritte: [['dry', 1, 'Ladestation anschrauben'], ['dry', 1, 'Begrenzungsdraht verlegen'], ['any', 1, 'Rasen abfahren und einlernen']],
    strom: 'Fährt nur mit Strom. Eine Fahrt braucht etwa 0,15 kWh, die Station dazu ein paar Wattstunden am Tag.'
  },
  helfer: {
    n: 'Helfer', kurz: 'Trägt den Korb, sagt Bescheid, gießt ein Beet am Tag', c: 'ocker',
    text: 'Er begleitet dich durch den Garten, trägt den Erntekorb und stellt sich an das Beet, das Durst hat oder reif ist. Einmal am Tag gießt er selbst ein Beet. Jäten und ernten kann er nicht.',
    schritte: [['any', 1, 'Gestell und Antrieb'], ['any', 2, 'Akku, Motoren und Korb'], ['any', 1, 'Kopf aufsetzen und anlernen']],
    strom: 'Lädt jede Nacht an seiner Station, etwa 0,1 kWh am Tag. Ohne Strom schläft er.'
  }
});
// Der Helfer hat vier Formen (Spieletest 3, Punkt 73). Sie sehen nur anders aus; was er kann, bleibt gleich. sitz: Höhe, in der die Katze mitfährt; hoch: Flughöhe
const ROBOFORM = kat('ROBOFORM', { rollen: { n: 'Helfer auf Rollen', l: 'Auf Rollen', sitz: 0.86 }, hund: { n: 'Roboterhund', l: 'Roboterhund', sitz: 0.6 }, wagen: { n: 'Geländewagen', l: 'Geländewagen', sitz: 0.47 }, drohne: { n: 'Drohne', l: 'Drohne', hoch: 0.75 } });
const roboForm = (o) => (o && o.k === 'helfer' ? ROBOFORM[o.f] || ROBOFORM.rollen : {}), roboArtN = (o) => roboForm(o).n || ROBO[o.k].n;
const ROBOFARBEN = ['waldgruen', 'ocker', 'terrakotta', 'schieferblau', 'schnee', 'altrosa'], ROBOFN = { waldgruen: 'Grün', ocker: 'Gelb', terrakotta: 'Ziegelrot', schieferblau: 'Blau', schnee: 'Weiß', altrosa: 'Rosa' };
const ROBOART = { treu: 'Folgt dir', beete: 'Schaut nach den Beeten', ruhig: 'Bleibt an der Station' };
const ROBOKWH = { maeher: 0.15, helfer: 0.1, station: 0.01 }; // kWh am Tag, Größenordnung aus Verbrauchstests (docs/modell.md)
const ROBOECKEN = [0, 2, 4];
const roboArten = () => Object.keys(REG.robo || {}).filter((k) => ROBO[k] && gabEs('robo:' + k) && regCan('power') && (k !== 'maeher' || regCan('lawn')));
const roboNamen = (k) => { const r = (REG.robo || {})[k]; return (r && r.names) || [ROBO[k].n]; };
const sanRobo = (o) => {
  if (!o || typeof o !== 'object' || !ROBO[o.k] || !Number.isFinite(o.x) || !Number.isFinite(o.z)) return null;
  const r = { k: o.k, x: fin(o.x, -16, 16, 0), z: fin(o.z, -16, 16, 0), n: cleanTxt(o.n, 18) || roboNamen(o.k)[0], c: ROBOFARBEN.includes(o.c) ? o.c : ROBO[o.k].c, y: Math.round(fin(o.y, 2000, 2200, 2026)), d: Math.round(fin(o.d, 1, 366, 1)) };
  if (o.k === 'maeher') { r.ecken = ROBOECKEN.includes(o.ecken) ? o.ecken : 2; r.takt = o.takt === 3 ? 3 : 2; } else { r.art = ROBOART[o.art] ? o.art : 'treu'; r.f = ROBOFORM[o.f] ? o.f : 'rollen'; }
  return r;
};
const roboVon = (k) => (GARD.robo && GARD.robo.k === k ? GARD.robo : null);
const roboDa = (o, d, y = st.year) => !!o && (o.y < y || (o.y === y && o.d <= d));
// Bedarf am Tag; ohne Station nichts
const roboBedarf = (d) => { const o = GARD.robo; if (!roboDa(o, d)) return 0; return o.k === 'maeher' ? (roboPlan(o, d) ? ROBOKWH.maeher : 0) + (roboSaison(d) ? ROBOKWH.station : 0) : ROBOKWH.helfer; };
const roboSaison = (d) => d >= seas('rasenWachsVon') + 20 && d <= seas('rasenWachsEnde') - 10;
const roboPlan = (o, d) => roboDa(o, d) && roboSaison(d) && WX.rain[dI(d)] < 3 && Math.floor(d) % (o.takt || 2) === 0; // Fahrtag: in der Wachstumszeit, trocken, im gewählten Abstand
const roboWach = (d) => !!GARD.robo && roboDa(GARD.robo, d) && powOk('robo', d) && !thAus(d);
const roboMaeht = (d) => { const o = roboVon('maeher'); return !!o && roboPlan(o, d) && roboWach(d); };
// Blüten im Rasen: Klee und Gänseblümchen kommen nicht hoch, solange er alle paar Tage fährt. Seltenes Mähen brachte im Versuch bis zu
// 2,5-mal so viele Blüten (Lerman u. a. 2018); wie viel davon die Beete spüren, ist geschätzt. Wilde Ecken gleichen das zum größten Teil aus.
const RASENBL = 0.1;
const rasenBluete = (d) => { const o = roboVon('maeher'), m = bombListe().length ? bombBonus(d) : 1; if (!o || !roboDa(o, d - 14) || !powOk('robo', d)) return m; return m - RASENBL * (1 - o.ecken / 4 * 0.85); };
// Wilde Ecken: Viertelkreise in den Ecken des Rasens, bei zweien die hinteren
const roboEckR = () => Math.min(LAWN.w, LAWN.d) * 0.26;
const roboWild = (x, z) => { if (wildAn(x, z)) return true; const o = GARD.robo, n = o && o.k === 'maeher' ? o.ecken : 0; if (!n) return false; const r = roboEckR(), hw = LAWN.w / 2, hd = LAWN.d / 2; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].slice(0, n).some(([a, b]) => Math.hypot(x - LAWN.x - a * hw, z - LAWN.z - b * hd) < r); };
