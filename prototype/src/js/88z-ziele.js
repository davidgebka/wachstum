// ---------- Ziele führen weiter (Etappe X, X8): antippen zeigt, wie man ein Ziel erreicht, und springt dorthin ----------
// Text je Ziel und wohin der Knopf führt. Gilt für alle Regionen, darum ohne Namen aus einem Paket; tests/aufgaben.spec.js meldet ein Ziel ohne Eintrag.
const ZIELHIN = {
  beet: ['Zum Beet', () => { const b = BEDS.find((x) => freiesFeld(x)) || BEDS[0]; if (b) focusBed(b.n); }],
  heute: ['Zu den Aufgaben', () => { if (st.lvl !== 'garden') goGarden(); tab('heute'); $('#secPlant').scrollTop = 0; }],
  garten: ['In den Garten', () => { goGarden(); tab('garten'); setSheet(SH_HALF); }],
  natur: ['Zu „Bauen“', () => ACT.bauen('Bäume & Natur')], boden: ['Zu „Bauen“', () => ACT.bauen('Beete & Boden')], tiere: ['Zu den Nutztieren', () => (nutzAlle().length ? ACT.nutz() : ACT.bauen('Nutztiere'))],
  rezepte: ['Zu den Rezepten', () => czColl()], tueten: ['Zur Samensammlung', () => collAll()], vogel: ['Ins Vogelbuch', () => birdBook()], wunsch: ['Wünschen', () => ACT.czWish()],
  glas: ['Zu „Bauen“', () => ACT.bauen('Glashaus')], tisch: ['Zum Tisch', () => tischDialog()], samen: ['Zum Samenkasten', () => samDialog()], mauern: ['Zu den Mauern', () => mauerDialog()], vorrat: ['Zu den Vorräten', () => haltDialog()], kisten: ['Zu den Kisten', () => kistenDialog()]
};
const ZW_BAUM = 'Tippe auf einen Obstbaum. Dort stehen Schneiden, Veredeln und was gerade ansteht.', ZW_VOGEL = 'Tippe Vögel im Garten an, dann kommen sie ins Vogelbuch. Ein Futterhaus lockt im Winter mehr an.', ZW_ZEIT = 'Das kommt von selbst, wenn das Gartenjahr zu Ende geht.';
const ZIELWEG = {
  plan: ['Öffne ein Beet, tippe auf ein freies Feld und dann auf „Säen und pflanzen“.', 'beet'],
  folge: ['Öffne ein Feld, auf dem schon etwas wächst, und tippe auf „Nächste Kultur planen“.', 'beet'],
  pinsel: ['In „Planen“ ziehst du eine Kultur mit dem Pinsel über mehrere Felder.'],
  geiz: ['Im Sommer bilden Tomaten Seitentriebe. Dann steht das Ausgeizen bei den Aufgaben.', 'heute'],
  ernte1: ['Das braucht nur Zeit. Vorspulen hält an, sobald etwas reif ist.', 'heute'],
  tomate: [mj('Pflanze im Mai Tomaten. Bis zur ersten reifen dauert es gut zwei Monate.'), 'beet'],
  kg10: ['Volle Beete, satter Boden und genug Wasser bringen mehr.', 'beet'], kg40: ['Dafür braucht es mehr Beetfläche und das ganze Jahr etwas im Boden.', 'boden'],
  tonne: ['Gieße, solange noch Regenwasser da ist. Mit einem zweiten Behälter reicht es länger.', 'boden'], tonne2: ['Du findest sie unter „Bauen“.', 'boden'],
  bienen: ['Gemüse, Kräuter und Blumen zählen. Säe Verschiedenes, das zur gleichen Zeit blüht.', 'beet'],
  igel0: ['Leg unter „Bauen“ einen Laubhaufen an.', 'natur'], igel: ['Ein Laubhaufen lockt ihn an, mit etwas Geduld zieht er ein.', 'natur'],
  dach: ['Öffne ein Feld mit Tomaten und tippe auf „Regendach“.', 'beet'], bauen: ['Ändere Beete, Wege oder die Größe des Gartens.', 'boden'],
  wetter: ['Unter „Beete & Gartengröße bearbeiten“ kannst du das gemessene Wetter deines Standorts laden.', 'boden'], tagebuch: ['Erntest du auch im echten Garten? In „Planen“ trägst du es an der Kultur ein.'],
  jahr2: [ZW_ZEIT], jahr4: [ZW_ZEIT], folgefrei: ['Setz in jedes Feld etwas aus einer anderen Pflanzenfamilie als im Jahr davor. Der Jahresrückblick hilft dabei.', 'beet'],
  samen: ['Von jeder Kultur, die reif wird, bekommst du Samen. Bau also Verschiedenes an.', 'tueten'], abhaken: ['Tippe bei einer Aufgabe auf den Knopf rechts.', 'heute'],
  katze: ['Kommt eine Katze in den Garten, tippe sie an.', 'garten'], nest: ['Den Nistkasten findest du unter „Bauen“, manchmal auch bei den Aufgaben.', 'natur'], meisen: ['Häng einen Nistkasten auf. Im nächsten Frühjahr ziehen sie ein.', 'natur'],
  korb: ['Tippe im Garten auf eine reife Pflanze oder im Beet auf „Ernten“.', 'heute'], korbT: [mj('Pflanze im Mai Tomaten und ernte sie, sobald sie rot sind.'), 'beet'], vorrat: ['Ernte selbst, bevor etwas verdirbt. Es zählt alles, was im Korb landet.', 'heute'],
  fleiss: ['Jeder Handgriff zählt: gießen, düngen, ernten, schneiden.', 'heute'], wunsch: ['Such dir Wunschgemüse aus, bau es an und ernte es.', 'wunsch'],
  rezept1: ['Rezepte kommen mit deiner Ernte. Welche Zutaten sie brauchen, steht dabei.', 'rezepte'], rezepte: ['Rezepte kommen mit deiner Ernte. Welche Zutaten noch fehlen, steht dabei.', 'rezepte'],
  baum: ['Unter „Bauen“ suchst du Sorte und Platz aus. Am besten im Herbst oder im zeitigen Frühjahr.', 'natur'], schnitt: [ZW_BAUM, 'garten'], duenn: ['Trägt ein Baum zu viel, steht im Frühsommer das Ausdünnen bei den Aufgaben.', 'heute'],
  obst1: ['Ein Obstbaum trägt, wenn er alt genug ist und seine Blüte keinen Frost bekommt.', 'garten'], veredelt: [ZW_BAUM, 'garten'], familie: ['Veredle einen Baum mit Reisern anderer Sorten.', 'garten'], mauerbiene: ['Im Frühjahr steht die Nisthilfe bei den Aufgaben.', 'heute'],
  futterhaus: ['Das Futterhaus findest du unter „Bauen“.', 'natur'], winterfest: ['Im Herbst zeigt eine Karte unter „Aufgaben“, was noch fehlt.', 'heute'],
  vogel5: [ZW_VOGEL, 'vogel'], vogel12: [ZW_VOGEL, 'vogel'], vogel25: [ZW_VOGEL, 'vogel'], wintergast: [ZW_VOGEL, 'vogel'],
  gh_hummel: ['Unter Glas bestäubt niemand von selbst. Den Hummelkasten findest du unter „Bauen“, und wenn etwas blüht, auch bei den Aufgaben.', 'glas'],
  gh_rinne: ['Such unter „Bauen“ einen Platz für die Hydroponik aus. Nach drei Arbeitstagen steht sie.', 'glas'], gh_arm: ['Den Roboterarm baust du unter „Bauen“ an ein Beet. Das dauert vier Arbeitstage.', 'glas'],
  gh_topf: ['Tippe im Hof auf den heißen Topf und dann auf „Baden“. Er braucht mindestens eine Einheit heißes Wasser.', 'garten'], gh_brot: ['Grab den Teig in die heiße Erde ein, am nächsten Tag ist das Brot fertig. Zutaten brauchst du dafür nicht.', 'vorrat'],
  nachbar1: ['Steht jemand mit einem Wunsch am Zaun, ernte das Gewünschte und tippe auf „Schenken“.', 'heute'], nachbarn: ['Mit jedem Beet kommen mehr Leute ans Tor. Unter „Bücher“ steht, wer sich was wünscht.', 'heute'], hydrant: ['Tippe auf den Hydranten am Gehweg und dann auf „Fässer füllen“.', 'garten'], bombe: ['Im Frühling und im Herbst findest du sie unter „Bauen“. Du brauchst eigene Samen.', 'natur'],
  wandbild: ['Beschenke einen Nachbarn. Danach findest du es unter „Bauen“.', 'natur'], casita: ['Ist der ganze Schutt weg, steht sie unter „Bauen“ bei den Sachen zum Aufstellen. Sie braucht 40 Ziegel und 14 Bretter.', 'natur'], pacht: ['Räum den ganzen Schutt weg, leg vier Beete an und beschenke vier Nachbarn. Dann kommt Post.', 'garten'],
  kiste1: ['Ab November gilt es: Ernte etwas im Glashaus und pack es noch in derselben Woche in eine Kiste.', 'kisten'], kiste30: ['Salat, Spinat und Radieschen reifen schnell. Säe alle paar Wochen nach.', 'kisten'], spar1: ['Schnelles Blattgemüse braucht wenig Licht. Stell die Lampen über leeren und genügsamen Beeten herunter.', 'kisten'], kiste4: ['Mehr Lampenstunden, eine Rinne und lückenloses Nachsäen bringen am meisten.', 'kisten'],
  winter1: ['Leg im Herbst etwas ein, trockne es oder grab es unter den Schnee. Im Winter kommt es auf den Tisch.', 'vorrat'], winter60: ['Fang früh an: Rettich und Chinakohl aus der Herbstsaat geben am meisten. Mehr Fässer und Schnüre schaffen Platz.', 'vorrat'], winter4: ['Dafür müssen Fässer, Schnüre und Schneelager im Herbst voll sein. Was übrig bleibt, hält bis zum nächsten Winter.', 'vorrat'],
  mauer1: ['Pack eine Vesper aus deiner Ernte. Samstags kommen Leute zum Helfen, wenn es trocken ist.', 'mauern'], helfer8: ['Pack Verschiedenes in den Korb und lad oft ein. Wer einmal da war, kommt gern wieder.', 'mauern'], terr1: ['Es braucht jede Woche Helfer und genug Steine. Steine sammelst du am Hang.', 'mauern'], terr4: ['Öl und Wein von den geretteten Terrassen bringen mehr Helfer. Bleib dran, auch über mehrere Jahre.', 'mauern'],
  sam1: ['Sä eine alte Sorte und lass ihre schönsten Pflanzen stehen, bis der Samen reif ist.', 'samen'], samgeb: ['Hast du von einer Sorte mehr als ein Tütchen, kannst du sie im Ort verschenken.', 'samen'], sicher: ['Verschenk dieselbe Sorte an drei Gärten.', 'samen'], dorf: ['Jeder Garten sucht andere Kulturen. Wer etwas bekommt, gibt eine eigene Sorte zurück.', 'samen'],
  schlamm1: ['Tippe auf das Boot und dann auf „Schlamm schöpfen“.', 'garten'], klar: ['Jede Fahrt macht den Kanal klarer. Fahr alle paar Tage hinaus.', 'garten'], axolotl: ['Er zeigt sich nur in klarem Wasser, im Kanal ganz rechts. Dann tippe ihn an.', 'garten'], insel: ['Unter „Mehr“ findest du den neuen Streifen. Er braucht viel Schlamm vom Ufer.'],
  markt1: ['Tippe auf das Boot, belade es und fahr am Markttag los. Markt ist alle fünf Tage.', 'garten'], markt3: ['Beim Beladen wählst du, wogegen du tauschst: Salz, Baumwolle oder Kakao.', 'garten'], markt4: ['Blumen, Chili und Tomatillos füllen das Boot schnell. Ein klarer Kanal trägt mehr Körbe.', 'garten'], dampfbad: ['An einem kalten Tag auf das Dampfbad tippen.', 'garten'], kanalbad: ['An einem heißen Tag auf das Boot tippen und dann auf „Im Kanal baden“.', 'garten'],
  tisch: ['Räum Schutt, bis du vier Bretter hast. Dann steht der Tisch unter „Bauen“.', 'tisch'], topf1: ['Am Tisch am Zaun kannst du kochen, sobald die Zutaten für ein Rezept im Korb liegen.', 'tisch'], satt2: ['Je mehr Verschiedenes auf dem Tisch steht, desto mehr Leute kommen. Gekocht reicht deine Ernte doppelt so weit.', 'tisch'], satt4: ['Dafür braucht es mehr Beete, einen großen Tisch und viele Freunde am Zaun.', 'tisch'], koch8: ['Unter „Rezepte“ steht, was du schon kochen kannst und was noch fehlt.', 'rezepte'],
  schutt1: ['Tippe im Garten auf einen Haufen Schutt.', 'garten'], schuttweg: ['Jeder Haufen braucht mehrere Karren. Beim Zuschauen und in Mithilfe räumt die Figur mit.', 'garten'], hochbeet: ['Leg ein Beet an, räum Schutt für das Material und tippe im Beet auf „Hochbeet“.', 'beet'],
  bunt: ['Bau viele verschiedene Kulturen an und ernte jede mindestens einmal.', 'beet'], besser: ['Der Rückblick am Jahresende zeigt, was am meisten gebracht hat.', 'beet']
};
const zielWeg = (id) => ZIELWEG[id] || (NZIELE.includes(id) ? ['Nutztiere bekommst du unter „Bauen“. Was sie brauchen, steht bei ihnen im Stall.', 'tiere'] : null);
const ZGLOSS = [
  ['frucht', /fruchtfolge/i, 'Fruchtfolge: Wer jedes Jahr dasselbe an dieselbe Stelle setzt, laugt den Boden einseitig aus und behält die Krankheiten im Beet.'],
  ['veredel', /veredl|veredel|reis(er|ern)\b/i, 'Veredeln: Ein Zweig einer Sorte (das Reis) wächst auf einem anderen Baum an. So trägt ein Baum mehrere Sorten.'],
  ['mauer', /mauerbiene|nisthilfe/i, mj('Mauerbienen: friedliche Wildbienen, die schon im März fliegen und Obstblüten bestäuben. Sie nisten in hohlen Stängeln.')],
  ['zisterne', /zisterne/i, 'Zisterne: ein großer Speicher für Regenwasser, der über den trockenen Sommer hilft.']
];
let zielAuf = '';
const zielWie = (id) => {
  if (zielAuf !== id) return ''; const w = zielWeg(id), ok = st.goals[id];
  const g = czGoal(id), z = GLOSS.concat(ZGLOSS).find((x) => x[1].test(g[1] + ' ' + g[2] + ' ' + (w ? w[0] : ''))), wort = z ? '<p class="zielWie wort">' + esc(z[2]) + '</p>' : ''; // Fachwort im Ziel: die Erklärung steht gleich dabei
  if (ok) return '<p class="zielWie">Geschafft am ' + fmt(ok[1]) + ' ' + ok[0] + '.</p>';
  return w ? '<p class="zielWie">' + esc(w[0]) + '</p>' + wort + (w[1] ? '<button class="btn ghost" data-zielhin="' + w[1] + '">' + ZIELHIN[w[1]][0] + '</button>' : '') : '';
};
addEventListener('click', (e) => {
  const li = e.target.closest && e.target.closest('li[data-ziel]'); if (!li) return;
  const hin = e.target.closest('[data-zielhin]');
  if (hin) { if (dlg.open) { dlgClose = null; dlg.close(); } zielAuf = ''; ZIELHIN[hin.dataset.zielhin][1](); return; }
  const id = li.dataset.ziel, um = !!e.target.closest('button'); zielAuf = zielAuf === id ? '' : id;
  document.querySelectorAll('li[data-ziel]').forEach((x) => { x.outerHTML = czGoalLi(x.dataset.ziel); });
  if (um) { const b = [...document.querySelectorAll('li[data-ziel="' + id + '"] .zielB')].find((x) => x.getClientRects().length); if (b) b.focus(); }
});
