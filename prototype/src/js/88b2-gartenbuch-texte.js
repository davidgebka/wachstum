// ---------- Gartenbuch: Steckbriefe (Etappe F7, R2-3.1) ----------
// l = botanischer Name, h = Herkunft, t = Wissenswertes. Namen und Herkunft nach den Artikeln der deutschen Wikipedia (22.12.2026), Pflegehinweise aus der Gartenpraxis.
// Zahlen, die im Spiel rechnen (Saatfenster, Licht, Wasser), kommen nicht von hier, sondern aus dem Modell.
const PFLBUCH = kat('PFLBUCH', {
  T: { l: 'Solanum lycopersicum', h: 'Mittel- und Südamerika', t: 'Kam im 16. Jahrhundert nach Europa und galt lange als Zierpflanze. Die Blüten bestäuben sich selbst, Hummeln helfen durch Rütteln nach. Blätter und Stängel sind giftig.' },
  b: { l: 'Ocimum basilicum', h: 'Tropen Asiens und Afrikas', t: 'Keimt nur im Licht: Samen andrücken, nicht mit Erde bedecken. In kühlen Nächten stockt es. Wer die Triebspitzen erntet, bekommt eine buschige Pflanze.' },
  M: { l: 'Calendula officinalis', h: 'vermutlich Mittelmeerraum', t: 'Blüht bis zum Frost und sät sich selbst aus. Die Blütenblätter sind essbar und färben Reis und Butter gelb.' },
  B: { l: 'Phaseolus vulgaris', h: 'Mittel- und Südamerika', t: 'Bakterien an den Wurzeln holen Stickstoff aus der Luft. Roh ist sie giftig, erst gekocht wird sie bekömmlich.' },
  G: { l: 'Phacelia tanacetifolia', h: 'Südwesten Nordamerikas', t: 'Heißt auch Bienenfreund. Mit keinem Gemüse im Beet verwandt, passt sie in jede Fruchtfolge. Im Winter friert sie ab und bleibt als Decke liegen.' },
  K: { l: 'Brassica oleracea var. gongylodes', h: 'Zuchtform aus Europa', t: 'Die Knolle ist ein verdickter Stängel und wächst über der Erde. Kommt nach Trockenheit plötzlich viel Wasser, platzt sie.' },
  E: { l: 'Cichorium endivia', h: 'Mittelmeerraum', t: 'Verwandt mit dem Chicorée. Bindet man die Blätter vor der Ernte zusammen, wird das Herz hell und mild. Leichten Frost hält sie aus.' },
  C: { l: 'Daucus carota subsp. sativus', h: 'Vorderasien und Europa', t: 'Keimt langsam, oft erst nach zwei bis drei Wochen. Im ersten Jahr legt sie Vorrat in der Wurzel an, im zweiten würde sie blühen.' },
  Z: { l: 'Allium cepa', h: 'West- und Mittelasien', t: 'Eine der ältesten Kulturpflanzen. Lange Tage lösen das Zwiebelwachstum aus. Reif ist sie, wenn das Laub von selbst umknickt.' },
  S: { l: 'Lactuca sativa', h: 'Mittelmeerraum und Vorderasien', t: 'Bei Hitze keimt er schlecht. An langen, warmen Tagen schosst er, blüht und schmeckt bitter.' },
  F: { l: 'Valerianella locusta', h: 'Europa', t: 'Wuchs früher wild auf Äckern, in Schwaben heißt er deshalb Ackersalat. Keimt erst, wenn der Boden im Spätsommer kühler wird, und übersteht strengen Frost.' },
  P: { l: 'Solanum tuberosum', h: 'Anden in Südamerika', t: 'Die Knollen sind verdickte Triebe, keine Wurzeln. Anhäufeln hält sie im Dunkeln: Grüne Stellen enthalten giftiges Solanin.' },
  Q: { l: 'Cucurbita maxima', h: 'Südamerika', t: 'Bei kleinen roten Winterkürbissen wird die Schale beim Kochen weich, sie kommt mit in den Topf. Männliche und weibliche Blüten sind getrennt, ohne Bienen gibt es keine Früchte.' },
  R: { l: 'Fragaria × ananassa', h: 'Kreuzung zweier Arten aus Amerika', t: 'Die gelben Körnchen sind die eigentlichen Früchte. ‚Mieze Schindler‘ hat nur weibliche Blüten und braucht eine andere Sorte in der Nähe.' },
  L: { l: 'Allium ampeloprasum', h: 'Mittelmeerraum', t: 'Tief gesetzt oder angehäufelt bekommt er einen langen weißen Schaft. Winterlauch bleibt bei Frost im Beet und wird frisch geholt.' },
  U: { l: 'Cucumis sativus', h: 'Indien, am Fuß des Himalaya', t: 'Wurzelt flach und verträgt keine Trockenheit. Am Rankgitter bleiben Blätter und Früchte sauber und trocken.' },
  Y: { l: 'Cucurbita pepo', h: 'Amerika, gezüchtet in Italien', t: 'Je öfter man junge Früchte erntet, desto mehr kommen nach. Schmeckt eine Frucht bitter, wegwerfen: Der Bitterstoff ist giftig.' },
  W: { l: 'Cucumis melo', h: 'Tropen und Subtropen', t: 'Näher mit der Gurke verwandt als mit der Wassermelone. Reif duftet sie am Stielansatz süß.' },
  D: { l: 'Raphanus sativus var. sativus', h: 'vermutlich Vorderasien', t: 'In vier bis sechs Wochen fertig. Bei Trockenheit wird es scharf, bleibt es zu lange stehen, wird es pelzig.' },
  N: { l: 'Spinacia oleracea', h: 'vermutlich Südwestasien', t: 'Lange Tage bringen ihn zum Schossen. Deshalb sät man ihn zeitig im Frühjahr oder wieder im Spätsommer.' },
  J: { l: 'Petroselinum crispum', h: 'Mittelmeerraum', t: 'Braucht drei bis vier Wochen zum Keimen. Sie verträgt sich selbst nicht: jedes Jahr an einen anderen Platz säen.' },
  X: { l: 'Anethum graveolens', h: 'Vorderasien', t: 'Seine flachen Blüten ziehen Schwebfliegen an, deren Larven Blattläuse fressen. Sät sich gern selbst aus.' },
  A: { l: 'Beta vulgaris, Cicla-Gruppe', h: 'Küsten Europas', t: 'Dieselbe Art wie Rote Bete, geerntet werden die Blätter. Von außen pflücken und das Herz stehen lassen, dann wächst er bis in den Herbst nach.' },
  H: { l: 'Pisum sativum', h: 'Kleinasien', t: 'Verträgt leichten Frost und will früh in die Erde. Sammelt Stickstoff für sich selbst. An ihr fand Gregor Mendel die Regeln der Vererbung.' },
  V: { l: 'Beta vulgaris, Conditiva-Gruppe', h: 'Küsten Europas', t: 'Aus einem Samenknäuel keimen mehrere Pflanzen, deshalb vereinzelt man sie. Der rote Farbstoff färbt auch Hände und Brettchen.' },
  I: { l: 'Capsicum annuum', h: 'Mittel- und Südamerika', t: 'Grüne Schoten sind unreife rote oder gelbe. Braucht viel Wärme und eine lange Anzucht auf der Fensterbank.' },
  c: { l: 'Allium schoenoprasum', h: 'Europa, Asien und Nordamerika', t: 'Zwei Fingerbreit über dem Boden schneiden, dann treibt er nach. Auch die lila Blüten sind essbar.' },
  t: { l: 'Thymus vulgaris', h: 'westlicher Mittelmeerraum', t: 'Mag es mager, sonnig und trocken. Das Aroma ist kurz vor der Blüte am stärksten.' },
  s: { l: 'Salvia officinalis', h: 'Mittelmeerraum', t: 'Immergrüner Halbstrauch. Im Frühjahr einkürzen, aber nicht bis ins alte Holz. Seine Blüten sind bei Hummeln beliebt.' },
  m: { l: 'Mentha × piperita', h: 'Kreuzung aus Bachminze und Grüner Minze', t: 'Wahrscheinlich zufällig entstanden. Sie bildet kaum Samen und breitet sich mit Ausläufern aus; im Topf bleibt sie, wo sie soll.' },
  h: { l: 'Rheum rhabarbarum', h: 'Himalaya und Ostasien', t: 'Botanisch ein Gemüse, in der Küche ein Obst. Gegessen werden nur die Stiele, die Blätter enthalten zu viel Oxalsäure.' },
  u: { l: 'Helianthus tuberosus', h: 'Nordamerika', t: 'Eine Sonnenblume mit essbaren Knollen. Angebaut haben sie schon die Menschen in Nordamerika, lange bevor sie im 17. Jahrhundert nach Europa kam.' },
  j: { l: 'Ribes rubrum', h: 'Europa und Nordasien', t: 'Heißt nach dem Johannistag am 24. Juni, um den herum die ersten Beeren reif sind.' },
  q: { l: 'Rubus idaeus', h: 'Europa und Nordasien', t: 'Keine Beere, sondern viele winzige Steinfrüchte an einem Zapfen. Eine Rute wächst im ersten Jahr, trägt im zweiten und stirbt dann ab.' },
  a: { l: 'Cynara cardunculus subsp. scolymus', h: 'Mittelmeerraum', t: 'Eine Distel, von der man die geschlossene Blütenknospe isst. Lässt man sie stehen, öffnet sie sich violett.' },
  f: { l: 'Foeniculum vulgare', h: 'Mittelmeerraum', t: 'Die Knolle besteht aus verdickten Blattscheiden. Vor der Sommersonnenwende gesät, schosst er leicht.' },
  e: { l: 'Solanum melongena', h: 'tropisches Asien', t: 'Braucht noch mehr Wärme als die Tomate. Reif ist sie, solange die Schale glänzt; stumpfe Früchte haben braune Kerne.' },
  r: { l: 'Salvia rosmarinus', h: 'Mittelmeerraum', t: 'Gehört botanisch inzwischen zu den Salbeiarten. Nasse Füße im Winter schaden ihm oft mehr als die Kälte.' },
  o: { l: 'Origanum vulgare', h: 'Europa und Asien', t: 'Eines der wenigen Kräuter, die getrocknet kräftiger schmecken als frisch. Heißt auch Echter Dost.' },
  p: { l: 'Opuntia ficus-indica', h: 'Mexiko', t: 'Was wie Blätter aussieht, sind flache Sprosse. Die Früchte tragen feine Borsten: nur mit Zange oder dicken Handschuhen ernten.' },
  d: { l: 'Raphanus sativus', h: 'Ostasien', t: 'Die weißen Wurzeln werden oft länger als ein Unterarm. Im Winter wird er eingelegt oder in Streifen getrocknet.' },
  y: { l: 'Glycine max', h: 'Ostasien', t: 'Der Name bedeutet „Bohnen am Zweig“: Es sind unreif geerntete Sojabohnen. Man isst sie gekocht, oft direkt aus der Hülse.' },
  i: { l: 'Perilla frutescens', h: 'Ostasien', t: 'Die rote Form färbt Umeboshi, die grüne begleitet rohen Fisch. Sät sich im nächsten Jahr gern selbst aus.' },
  n: { l: 'Allium fistulosum', h: 'Ostasien', t: 'Bildet keine dicke Zwiebel. Mehrmals angehäufelt bekommt er den langen weißen Schaft, den man in Japan schätzt.' },
  g: { l: 'Brassica rapa var. perviridis', h: 'Japan', t: 'Benannt nach Komatsugawa, heute ein Teil von Tokio. Sehr kältefest, nach dem ersten Frost schmeckt es milder.' },
  apfel: { l: 'Malus domestica', h: 'Zentralasien', t: 'Stammt vor allem vom Wildapfel im Tian-Shan-Gebirge ab. Fast jede Sorte braucht eine andere, die gleichzeitig blüht.' },
  birne: { l: 'Pyrus communis', h: 'Vorderasien und Europa', t: 'Blüht vor dem Apfel, ist also stärker von Spätfrost bedroht. Viele Sorten pflückt man hart und lässt sie im Haus reifen.' },
  kirsche: { l: 'Prunus cerasus', h: 'Südosteuropa und Westasien', t: 'Entstand vermutlich als natürliche Kreuzung aus Vogel- und Steppenkirsche. Die meisten Sorten sind selbstfruchtbar und werden im Sommer nach der Ernte geschnitten.' },
  zwetschge: { l: 'Prunus domestica', h: 'Vorderasien', t: 'Eine Unterart der Pflaume. Viele Sorten befruchten sich selbst, ein einzelner Baum trägt dann auch allein.' },
  olive: { l: 'Olea europaea', h: 'Mittelmeerraum', t: 'Wird mehrere hundert Jahre alt. Der Wind trägt den Blütenstaub. Frisch vom Baum sind Oliven ungenießbar bitter.' },
  feige: { l: 'Ficus carica', h: 'Vorderasien und Mittelmeerraum', t: 'Die Blüten sitzen innen in der Frucht und sind von außen nicht zu sehen. Sorten für den Garten tragen ohne Bestäubung.' },
  zitrone: { l: 'Citrus × limon', h: 'Asien', t: 'Trägt oft Blüten und Früchte gleichzeitig. Schon wenige Grad Frost schaden ihr.' },
  kaki: { l: 'Diospyros kaki', h: 'Ostasien', t: 'Herbe Sorten ziehen den Mund zusammen, bis sie ganz weich oder getrocknet sind. Die Früchte hängen noch, wenn das Laub gefallen ist.' },
  yuzu: { l: 'Citrus × junos', h: 'China', t: 'Verträgt mehr Kälte als die meisten Zitrusarten. Verwendet werden vor allem Schale und Saft. In Japan badet man zur Wintersonnenwende mit den Früchten.' },
  ume: { l: 'Prunus mume', h: 'China', t: 'Blüht schon im Spätwinter, oft bei Schnee. Die Früchte isst man nicht roh, sondern eingelegt oder als Sirup.' }, 
  l: { l: 'Zea mays convar. saccharata', h: 'Mexiko', t: 'Oben sitzen die männlichen Blüten, die Kolben sind die weiblichen. Jeder Faden führt zu einem Korn: Bleibt er unbestäubt, fehlt dort das Korn.' }
});
// Was eine Region über eine Pflanze anders weiß (REG.pflText): Art, Herkunft, Text, s = Samenhinweis
// Woran man in echt sieht, dass es Zeit zum Ernten ist (Spieletest 7, Punkt 97). Quellen in docs/modell.md, „Reife“; ohne Quelle kein Eintrag
const REIF = kat('REIF', {
  T: 'rundum ausgefärbt', b: 'ganze Triebspitzen, bevor es blüht', B: 'Hülsen so dick wie ein Bleistift, sie brechen knackig', K: 'so groß wie ein Tennisball, größer wird er holzig', C: 'oben 2 bis 3 cm dick', Z: 'das Laub ist umgeknickt',
  S: 'große Blätter ab 10 bis 15 cm Länge', P: 'das Kraut ist braun und abgestorben', Q: 'der Stiel ist verholzt, der Fingernagel ritzt die Schale nicht mehr', R: 'ausgefärbt und leicht glasig', L: 'der Schaft ist 1 bis 4 cm dick', E: 'die Rosette ist groß und innen hell',
  U: 'jung, Salatgurken mit 15 bis 20 cm', Y: 'jung, mit 15 bis 20 cm', W: 'der Stiel löst sich leicht von der Frucht', D: '1 bis 5 cm dick, größer werden sie pelzig', N: 'große Blätter ab 10 bis 15 cm Länge', J: 'die äußeren Stiele zuerst, ab 8 bis 12 cm', A: 'immer die äußeren Blätter zuerst',
  H: 'die Hülse ist noch grün, die Erbsen zeichnen sich ab', V: 'die Knolle ist 3 bis 5 cm dick', I: 'volle Größe, dann ausgefärbt', c: 'am besten kurz vor der Blüte', t: 'weiche Triebspitzen, kurz vor der Blüte', s: 'junge, weiche Blätter von den Spitzen', m: 'Triebspitzen von 10 bis 15 cm, vor der Blüte',
  h: 'ab dem zweiten Jahr die dicksten Stangen, herausdrehen statt schneiden', u: 'von Oktober bis in den Frühling, solange der Boden offen ist', q: 'kräftig gefärbt, sie löst sich leicht vom Zapfen', l: 'die Fäden sind braun und trocken, die Körner geben milchigen Saft', a: 'die Knospe ist 5 bis 10 cm groß und noch fest geschlossen',
  f: 'die Knolle ist 5 bis 8 cm dick', e: 'die Schale glänzt noch, matte Früchte schmecken bitter', o: 'vor, während und nach der Blüte', d: 'die Blätter sind länger als 20 cm', y: 'die Hülsen sind prall, grün und 5 bis 8 cm lang', i: 'Blätter, bevor sich Blütenknospen zeigen', 'ü': 'der Kopf ist fest', 'é': 'volle Größe, dann ausgefärbt und glänzend',
  'ó': '10 bis 13 cm dick, am besten nach dem ersten leichten Frost', 'á': 'immer die äußeren Blätter zuerst', 'ò': 'äußere Blätter mit 20 bis 25 cm', 'è': 'jung, mit 5 bis 8 cm, sonst wird sie holzig', 'ì': 'kurz vor dem ersten Frost', 'ñ': 'die Rückseite des Korbs ist gelbbraun', 'õ': 'die Frucht füllt ihre Hülle ganz aus',
  'ã': 'die Körner rieseln, wenn man den Blütenstand reibt', 'ï': 'die meisten Blütenblätter sind abgefallen, die Hüllen braun', 'ç': '10 bis 15 cm groß, die Schale noch zart', 'ë': 'junge Triebe und zarte Blätter'
});
if (REG.reif) Object.assign(REIF, REG.reif);
Object.entries(REG.pflText || {}).forEach(([k, o]) => { if (PFLBUCH[k]) PFLBUCH[k] = Object.assign({}, PFLBUCH[k], o); if (o.s) SEEDNOTE[k] = o.s; });
if (typeof WALD_PFLBUCH === 'object') Object.entries(WALD_PFLBUCH).forEach(([k, v]) => { if (!PFLBUCH[k]) PFLBUCH[k] = v; });
const TIERBUCH = [
  ['Regenwurm', 'Zieht Laub in den Boden und verwandelt es in Krümel, die Wasser und Nährstoffe halten. Seine Gänge lüften die Erde. Unter Mulch fühlt er sich am wohlsten.'],
  ['Marienkäfer', 'Käfer und Larven fressen Blattläuse. Die graublauen Larven sehen ganz anders aus als die Käfer: nicht absammeln.'],
  ['Schwebfliege', 'Sieht aus wie eine Wespe, sticht aber nicht. Sie steht in der Luft still. Bei vielen Arten fressen die Larven Blattläuse.'],
  ['Hummel', 'Fliegt schon bei etwa 8 °C' + (gabEs('nutz:biene') ? ', wenn Honigbienen noch im Stock bleiben' : '') + '. Rüttelt durch Brummen den Blütenstaub aus Tomatenblüten.'],
  ['Mauerbiene', 'Lebt allein, ohne Volk und ohne Honig, und fliegt zur Obstblüte.' + (gabEs('obst:apfel') ? ' In Nordjapan bestäubt eine verwandte Art ganze Apfelgärten.' : '')],
  ['Blattlaus', 'Saugt Pflanzensaft und vermehrt sich im Frühjahr ohne Männchen. Ameisen schützen sie, weil sie den süßen Honigtau ernten.'],
  ['Nacktschnecke', 'Frisst nachts und bei Regen, am liebsten junge Pflanzen. Abends gießen lockt sie an, morgens gießen weniger.'],
  ['Frosch', 'Frisst Schnecken, Fliegen und Würmer. Zum Laichen braucht er Wasser, danach lebt er meist im hohen Gras.']
].concat(typeof TIERBUCH_PLUS !== 'undefined' ? TIERBUCH_PLUS : []);
