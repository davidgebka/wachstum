// ---------- Wissenschaftliche Namen (Vögel, Wildkräuter, Nutztiere, Haustiere, Wildgäste, Bäume) + 8 neue Gartentiere ----------
// Jede Pflanze, jedes Tier und jeder Pilz im Spiel hat hier einen geprüften botanischen oder zoologischen Namen.
// Die 8 neuen Tiere in TIER_ARTEN erscheinen als animierte Sprites mit eigener Ökologie im Garten (66c-getier-neu.js).

// ---- 16 bestehende WALD-Bäume ins PFLBUCH aufnehmen (baobab & moringa stehen in 00-neu-pilze.js) ----
const WALD_PFLBUCH = {
  linde: { l: 'Tilia cordata', h: 'Europa bis Westsibirien', t: 'Die Winterlinde wird mehrere hundert Jahre alt. Ihre duftenden Blüten im Juni ziehen unzählige Bienen und Hummeln an; die Blätter zersetzen sich zu mildem Humus.' },
  birke: { l: 'Betula pendula', h: 'Europa und Nordasien', t: 'Ein Pionierbaum für helle Standorte. Ihre Mykorrhiza-Wurzeln teilen sich den Boden gern mit Fliegenpilz und Pfifferling.' },
  eiche: { l: 'Quercus robur', h: 'Europa bis Kleinasien', t: 'Die Stieleiche beherbergt mehr Insektenarten als fast jeder andere europäische Baum. Unter ihr wachsen häufig Steinpilze.' },
  walnuss: { l: 'Juglans regia', h: 'Vorder- und Zentralasien', t: 'Ihr Laub und die Wurzeln geben Juglon ab, das manche Nachbarpflanzen im Wuchs bremst — deshalb am besten etwas Abstand zu Gemüsebeeten halten.' },
  kiefer: { l: 'Pinus sylvestris', h: 'Europa und Nordasien', t: 'Anspruchsloser Nadelbaum für sandige, sonnige Böden. In Japan wächst ihre nahe Verwandte, die Rotkiefer (Pinus densiflora), der Partnerbaum des Matsutake.' },
  ahorn: { l: 'Acer pseudoplatanus', h: 'Mittel- und Südeuropa', t: 'Die geflügelten Samen drehen sich im Herbst wie kleine Propeller zu Boden. Seine frühen Blüten sind eine gute Nektarquelle.' },
  pinie: { l: 'Pinus pinea', h: 'Mittelmeerraum', t: 'Ihre schirmförmige Krone spendet im Sommer Schatten, ohne den Boden stark auszutrocknen. Die essbaren Pinienkerne reifen drei Jahre in den Zapfen.' },
  zypresse: { l: 'Cupressus sempervirens', h: 'östlicher Mittelmeerraum', t: 'Immergrüner Windschutzbaum an Terrassen und Wegen. Sein schmaler Wuchs wirft wenig Schatten auf die benachbarten Beete.' },
  steineiche: { l: 'Quercus ilex', h: 'Mittelmeerraum', t: 'Eine immergrüne Eiche, die Hitze und Kalkböden gut verträgt. Ihre ledrigen Blätter schützen vor Verdunstung.' },
  sakura: { l: 'Prunus serrulata', h: 'Ostasien', t: 'Die Japanische Zierkirsche kündigt mit ihrer kurzen, dichten Blüte den Frühling an. Ihre Früchte sind herb und vor allem Vogelfutter.' },
  goetterbaum: { l: 'Ailanthus altissima', h: 'Ostasien (in Nordamerika eingebürgert)', t: 'Wächst selbst aus Pflasterritzen und prägt New Yorker Hinterhöfe („A Tree Grows in Brooklyn“). Verbreitet sich stark durch Wurzelbrut und Samen.' },
  gleditschie: { l: 'Gleditsia triacanthos', h: 'östliches Nordamerika', t: 'Ein locker belaubter Straßen- und Hofbaum aus der Familie der Hülsenfrüchtler, der gefiltertes Licht auf den Boden darunter lässt.' },
  gummiakazie: { l: 'Senegalia senegal', h: 'Sahel und Trockengebiete Afrikas', t: 'Widerstandsfähiger Dornbaum, der Stickstoff bindet und das wertvolle Gummi arabicum liefert — eine Schlüsselart gegen die Wüstenbildung.' },
  wuestendattel: { l: 'Balanites aegyptiaca', h: 'Sahel, Sahara-Ränder und Ostafrika', t: 'Tiefwurzler mit bitternussigen, ölreichen Früchten. Selbst in langen Dürreperioden behält er sein grünes Laub.' },
  schirmakazie: { l: 'Vachellia tortilis', h: 'Afrika und Arabische Halbinsel', t: 'Bildet eine breite, schirmartige Krone, die Vieh und Boden vor der Mittagssonne schützt und gleichzeitig Stickstoff anreichert.' },
  ahuejote: { l: 'Salix bonplandiana', h: 'Mexiko (Hochtal)', t: 'Die schlanke Weide der Chinampas: Ihre dichten Wurzeln festigen die künstlichen Ufer gegen Erosion, während ihre Krone kaum Schatten auf die Beete wirft.' }
};

// ---- Lateinische Namen aller 112 Vogelarten (mit regionalen Abweichungen für geteilte Schlüssel) ----
const VOGELLAT = {
  // Süddeutschland (25)
  spatz: 'Passer domesticus', amsel: 'Turdus merula', meise: 'Parus major', star: 'Sturnus vulgaris',
  blaumeise: 'Cyanistes caeruleus', feldsp: 'Passer montanus', elster: 'Pica pica', segler: 'Apus apus',
  taube: 'Columba palumbus', kraehe: 'Corvus corone', buchfink: 'Fringilla coelebs', gruenfink: 'Chloris chloris',
  rotschw: 'Phoenicurus ochruros', mehlschw: 'Delichon urbicum', rotk: 'Erithacus rubecula', rauchschw: 'Hirundo rustica',
  stieglitz: 'Carduelis carduelis', moench: 'Sylvia atricapilla', kleiber: 'Sitta europaea', specht: 'Dendrocopos major',
  gimpel: 'Pyrrhula pyrrhula', bergfink: 'Fringilla montifringilla', zeisig: 'Spinus spinus', haeher: 'Garrulus glandarius',
  tuerkent: 'Streptopelia decaocto',
  // Island (+19)
  rotdrossel: 'Turdus iliacus', birkenzeisig: 'Acanthis flammea', schneeammer: 'Plectrophenax nivalis', kolkrabe: 'Corvus corax',
  goldregen: 'Pluvialis apricaria', regenbrach: 'Numenius phaeopus', bekassine: 'Gallinago gallinago', rotschenkel: 'Tringa totanus',
  austernfischer: 'Haematopus ostralegus', bachstelze: 'Motacilla alba', steinschm: 'Oenanthe oenanthe', wiesenpieper: 'Anthus pratensis',
  scricciolo: 'Troglodytes troglodytes', goldhaehn: 'Regulus regulus', kuestensee: 'Sterna paradisaea', lachmoewe: 'Chroicocephalus ridibundus',
  graugans: 'Anser anser', singschwan: 'Cygnus cygnus', merlin: 'Falco columbarius',
  // Japan (+8)
  uguisu: 'Horornis diphone', mejiro: 'Zosterops japonicus', hiyodori: 'Hypsipetes amaurotis', hashibuto: 'Corvus macrorhynchos',
  mukudori: 'Spodiopsar cineraceus', oruri: 'Cyanoptila cyanomelana', kibitaki: 'Ficedula narcissina', kisekirei: 'Motacilla cinerea',
  // Ligurien (+6)
  gabbiano: 'Larus michahellis', italspatz: 'Passer italiae', occhiocotto: 'Curruca melanocephala', upupa: 'Upupa epops',
  gruccione: 'Merops apiaster', nebelkraehe: 'Corvus cornix',
  // New York City (+21)
  strtaube: 'Columba livia f. domestica', wanderdr: 'Turdus migratorius', trauertb: 'Zenaida macroura', katzenvogel: 'Dumetella carolinensis',
  kardinal: 'Cardinalis cardinalis', spottdr: 'Mimus polyglottos', blauhaeher: 'Cyanocitta cristata', grackel: 'Quiscalus quiscula',
  weisskehl: 'Zonotrichia albicollis', junko: 'Junco hyemalis', dunensp: 'Dryobates pubescens', indmeise: 'Baeolophus bicolor',
  trupial: 'Icterus galbula', goldzeisig: 'Spinus tristis', hausgimpel: 'Haemorhous mexicanus', schornst: 'Chaetura pelagica',
  kolibri: 'Archilochus colubris', ringmoewe: 'Larus delawarensis', buntfalke: 'Falco sparverius', carolina: 'Thryothorus ludovicianus',
  goldspecht: 'Colaptes auratus',
  // Widou / Sahel (+14)
  senegalracke: 'Coracias abyssinicus', weisskehlspint: 'Merops albicollis', toko: 'Tockus erythrorhynchus', dotterweber: 'Ploceus vitellinus',
  alektoweber: 'Bubalornis albirostris', glanzstar: 'Lamprotornis pulcher', palmtaube: 'Spilopelia senegalensis', kaptaeub: 'Oena capensis',
  silberschn: 'Euodice cantans', goldsperling: 'Passer luteus', rotkopfwuerg: 'Lanius senator', russheck: 'Cercotrichas podobe',
  rohrweihe: 'Circus aeruginosus', kuhreiher: 'Bubulcus ibis',
  // Xochimilco (+19)
  silberreiher: 'Ardea alba', schmuckreiher: 'Egretta thula', nachtreiher: 'Nycticorax nycticorax', gruenreiher: 'Butorides virescens',
  kanadareiher: 'Ardea herodias', brillensichler: 'Plegadis chihi', teichhuhn: 'Gallinula galeata', blaesshuhn: 'Fulica americana',
  mexente: 'Anas diazi', loeffelente: 'Spatula clypeata', ruderente: 'Oxyura jamaicensis', bindentau: 'Podilymbus podiceps',
  nashornpel: 'Pelecanus erythrorhynchos', rubintyrann: 'Pyrocephalus rubinus', cassintyr: 'Tyrannus vociferans', dohlengrack: 'Quiscalus mexicanus',
  singammer: 'Melospiza melodia', rotschulter: 'Agelaius phoeniceus', beryllkol: 'Saucerottia beryllina'
};
const vogelLat = (k) => (REG.tierLat && REG.tierLat[k]) || VOGELLAT[k] || '';

// ---- Lateinische Namen aller Wildkräuter / Unkräuter ----
const UNKRAUTLAT = {
  'Vogelmiere': 'Stellaria media',
  'Giersch': 'Aegopodium podagraria',
  'Franzosenkraut': 'Galinsoga parviflora',
  'Einjähriges Rispengras': 'Poa annua',
  'Sauerampfer': 'Rumex acetosa',
  'Ackerschachtelhalm': 'Equisetum arvense',
  'Fingerhirse': 'Digitaria sanguinalis',
  'Hühnerhirse': 'Digitaria sanguinalis',
  'Portulak': 'Portulaca oleracea',
  'Glaskraut': 'Parietaria judaica',
  'Hundszahngras': 'Cynodon dactylon',
  'Beifuß': 'Artemisia vulgaris',
  'Sämling vom Götterbaum': 'Ailanthus altissima',
  'Klettgras': 'Cenchrus biflorus',
  'Sand-Portulak': 'Portulaca foliosa',
  'Wilder Amaranth': 'Amaranthus hybridus',
  'Rohr vom Ufer': 'Typha latifolia'
};
const unkrautLat = (n) => {
  const s = String(n || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  return UNKRAUTLAT[s] || UNKRAUTLAT[Object.keys(UNKRAUTLAT).find((k) => s.includes(k))] || '';
};

// ---- Lateinische Namen für Nutztiere & Haustiere (Wildgast steht in REG.tierLat.wild) ----
const NUTZLAT = {
  huhn: 'Gallus gallus domesticus', biene: 'Apis mellifera', ente: 'Anas platyrhynchos domesticus',
  schaf: 'Ovis aries', ziege: 'Capra hircus', seide: 'Bombyx mori',
  taube: 'Columba livia domestica', truthahn: 'Meleagris gallopavo', kaninchen: 'Oryctolagus cuniculus'
};
const PETLAT = {
  hund: 'Canis lupus familiaris', katze: 'Felis catus',
  schildkroete: 'Testudo hermanni', kaefer: 'Trypoxylus dichotomus'
};

// ---- 8 neue animierte Gartentiere (TIER_ARTEN) mit voller Mechanik & Entdeckung ----
const TIER_ARTEN = [
  { id: 'florfliege', n: 'Florfliege', l: 'Chrysoperla carnea', von: 120, bis: 290, rolle: 'nuetzling', h: 'Europa und Nordamerika', t: 'Ihre Larve heißt „Blattlauslöwe“ und frisst in wenigen Wochen bis zu 500 Blattläuse. Zartgrüne Flügel mit feinem Adernetz.' },
  { id: 'ohrwurm', n: 'Ohrwurm', l: 'Forficula auricularia', von: 105, bis: 300, rolle: 'nuetzling', h: 'Europa, eingeschleppt in Nordamerika', t: 'Nachtaktiver Allesfresser, der gern in umgedrehten Blumentöpfen mit Holzwolle wohnt. Er vertilgt Blattläuse und Spinnmilben an Obstbäumen.' },
  { id: 'kreuzspinne', n: 'Gartenkreuzspinne', l: 'Araneus diadematus', von: 175, bis: 305, rolle: 'nuetzling', h: 'Europa, Asien und Nordamerika', t: 'Spinnt ab dem Hochsommer ihr radförmiges Netz zwischen Sträuchern und fängt Mücken, Fliegen und Blattlaus-Männchen.' },
  { id: 'maulwurf', n: 'Maulwurf', l: 'Talpa europaea', von: 60, bis: 330, rolle: 'boden', h: 'Europa bis Westsibirien', t: 'Ein reiner Fleischfresser, der Engerlinge und Schnecken jagt und nie Wurzeln abfrisst. Seine feinkrümeligen Hügel sind lockere Gartenerde.' },
  { id: 'gluehwuermchen', n: 'Glühwürmchen', l: 'Lampyris noctiluca', von: 155, bis: 235, rolle: 'nacht', h: 'Europa (in Japan: Genji-Botaru, Luciola cruciata)', t: 'Das Licht entsteht kalt durch Biolumineszenz (Luciferin + Sauerstoff). Die Larven fressen Nacktschnecken in feuchten Ecken.' },
  { id: 'kroete', n: 'Erdkröte', l: 'Bufo bufo', von: 95, bis: 295, rolle: 'schnecke', h: 'Europa (in Japan: Bufo japonicus)', t: 'Verlässt in der Dämmerung feuchte Steinhaufen und frisst Schnecken, Käfer und Kellerasseln. Ihre warzige Haut schützt vor Fressfeinden.' },
  { id: 'monarch', n: 'Monarchfalter', l: 'Danaus plexippus', von: 145, bis: 295, rolle: 'bestaeuber', h: 'Nord- und Mittelamerika', t: 'Wandert tausende Kilometer zwischen dem Osten Nordamerikas und den Tannenwäldern Mexikos. Seine Raupen fressen ausschließlich Seidenpflanze (Asclepias).' },
  { id: 'acocil', n: 'Acocil (Zwergflusskrebs)', l: 'Cambarellus montezumae', von: 1, bis: 365, rolle: 'wasser', h: 'Hochtal von Mexiko (Xochimilco)', t: 'Kleiner, nur etwa 5 cm langer Süßwasserkrebs der Chinampa-Kanäle. Lebt in klarem Wasser zwischen Wasserpflanzen und zeigt gute Wasserqualität an.' },
  { id: 'kellerassel', n: 'Kellerassel', l: 'Porcellio scaber', von: 90, bis: 320, rolle: 'boden', h: 'Europa und Island (Krebstier an Land)', t: 'Kein Insekt, sondern ein echtes Landkrebstier mit Kiemen. Sitzt unter feuchten Steinen und Blumentöpfen und verwandelt welkes Laub in lockeren Humus.' },
  { id: 'laufkaefer', n: 'Laufkäfer', l: 'Nebria rufescens', von: 110, bis: 300, rolle: 'schnecke', h: 'Nordeuropa, Gebirge und Island', t: 'Flinker, nachtaktiver Räuber mit kupferfarbenem Glanz. Jagt zwischen Beeten nach kleinen Schnecken, Raupen und Fliegenlarven.' },
  { id: 'islandpferd', n: 'Islandpferd (íslenski hesturinn)', l: 'Equus ferus caballus', von: 1, bis: 365, rolle: 'nachbar', h: 'Island, seit der Besiedlung', t: 'Klein, kräftig und trittsicher, mit dichter Mähne und im Winter mit dickem Zottelfell. Neben Schritt, Trab und Galopp beherrscht es den Tölt, viele auch den Pass. Nach Island dürfen keine Pferde eingeführt werden: Wer das Land einmal verlässt, kommt nie zurück.', merk: [['Größe', 'meist 130 bis 145 cm an der Schulter'], ['Tölt', 'Gangart im Viertakt: Ein Huf ist immer am Boden, man sitzt fast ohne zu wippen'], ['Farben', 'In der isländischen Sprache gibt es über hundert Namen für Farben und Zeichnungen'], ['Bei Sturm', 'dreht die Herde dem Wind die Hinterhand zu'], ['Wo', 'auf der Weide des Nachbarhofs, neben deinem Hof']] }
];
const tierLat = (a) => (REG.tierLat && REG.tierLat[a.id]) || a.l;
const tierFuerRegion = () => { const L = Array.isArray(REG.tiere) ? REG.tiere : []; return TIER_ARTEN.filter((a) => L.includes(a.id)); };
const tierAktiv = (a, d) => {
  if (!Array.isArray(REG.tiere) || !REG.tiere.includes(a.id)) return false;
  const v = jt(a.von, 'a'), b = jt(a.bis, 'a');
  return v <= b ? (d >= v && d <= b) : (d >= v || d <= b);
};
const tierEntdeckt = (id) => {
  const a = TIER_ARTEN.find((x) => x.id === id); if (!a) return '';
  st.tiere = st.tiere || {};
  const l = tierLat(a), neu = !st.tiere[id];
  if (neu) {
    st.tiere[id] = [st.year, Math.floor(st.day)];
    if (typeof toast === 'function') toast('Neu im Gartenbuch: ' + a.n + ' (' + l + ')', () => naturBuch('tiere'), 'Ansehen', 6000);
    if (typeof save === 'function') save();
  }
  return a.n + ' (' + l + '): ' + a.t;
};

// ---- Lateinische Namen für alle bestehenden TIERBUCH-Einträge + 6 zuvor fehlende Tiere im Spiel ----
const TIERBUCH_LAT = {
  'Regenwurm': 'Lumbricus terrestris',
  'Marienkäfer': 'Coccinella septempunctata',
  'Schwebfliege': 'Episyrphus balteatus',
  'Hummel': 'Bombus terrestris',
  'Mauerbiene': 'Osmia bicornis',
  'Blattlaus': 'Aphidoidea',
  'Nacktschnecke': 'Arion vulgaris',
  'Frosch': 'Pelophylax esculentus',
  'Eichhörnchen': 'Sciurus vulgaris',
  'Axolotl': 'Ambystoma mexicanum',
  'Japanischer Nashornkäfer': 'Trypoxylus dichotomus',
  'Kohlweißling': 'Pieris rapae',
  'Tagpfauenauge': 'Aglais io',
  'Zitronenfalter': 'Gonepteryx rhamni',
  'Igel': 'Erinaceus europaeus',
  'Mauereidechse': 'Podarcis muralis'
};
// Fehlende Tiere aus dem Spiel ins TIERBUCH ergänzen (nur einmal nach dem Laden von 88b2)
const TIERBUCH_PLUS = [
  ['Eichhörnchen', 'Sammelt im Herbst Nüsse und Eicheln als Wintervorrat. Was es vergisst, keimt im nächsten Frühjahr.'],
  ['Axolotl', 'Lebt zeitlebens im Wasser der klaren Chinampa-Kanäle (Xochimilco) und kann verlorene Gliedmaßen nachbilden.'],
  ['Japanischer Nashornkäfer', 'Kabutomushi (カブトムシ): Die Männchen tragen ein gegabeltes Horn und fressen Baumsaft an alten Eichen.'],
  ['Kohlweißling', 'Legt seine Eier an Kohl, Kohlrabi und Radieschen; Meisen verfüttern die grünen Raupen an ihre Jungen.'],
  ['Tagpfauenauge', 'Überwintert als Falter in kühlen Schuppen. Seine Raupen wachsen fast ausschließlich an Großen Brennnesseln auf.'],
  ['Zitronenfalter', 'Einer der ersten Schmetterlinge im Jahr: Er übersteht sogar Frost im Winterlaub und fliegt schon im Vorfrühling.'],
  ['Igel', 'Nachtaktiver Insekten- und Schneckenfresser. Ein Laubhaufen im Schatten bietet ihm ein ruhiges Winterquartier.'],
  ['Mauereidechse', 'Sonnt sich auf warmen Trockenmauern und jagt Fliegen, Spinnen und kleine Käfer.']
];
