// ---------- Sprüche der Figur: zu jeder Handlung zehn Varianten, dazu Gedanken nach Wetter, Jahreszeit und Tieren ----------
// Reine Darstellung. sayV wählt zufällig und nie zweimal hintereinander denselben Satz.
const SAYS = {
  // Arbeit im Beet
  cover: ['Eine warme Decke aus Laub für den Winter.', 'Unter dem Laub schlafen die Regenwürmer gut.', 'So bleibt der Stickstoff im Beet.', 'Zugedeckt bis zum Frühling.'],
  empty: ['Raus mit dem Wasser, bevor es friert.', 'Leer friert sie nicht kaputt.', 'Bis zum Frühjahr, Tonne.', 'Platsch, alles raus.'],
  mend: ['Riss geflickt, die Tonne hält wieder.', 'Ein Flicken, und sie ist dicht.', 'So, wieder wasserdicht.'],
  poop: ['Igitt. Weg damit, aber nicht auf den Kompost.', 'Bäh, Mieze! Das gehört nicht ins Beet.', 'Handschuhe an und weg damit.', 'Katzenklo ist woanders, meine Liebe.', 'Das kommt in den Müll, nicht auf den Kompost.', 'Na toll. Wer war das wohl?', 'Schnell weg, bevor es jemand riecht.', 'Igitt, igitt. Aber muss ja.', 'So, sauber. Und jetzt gründlich Hände waschen.', 'Gemüsebeet, kein Katzenklo!'],
  net: ['Netz drüber, die Erdbeeren sind für uns.', 'So, liebe Amseln, heute nicht.', 'Gut spannen, damit sich kein Vogel verfängt.', 'Ein paar lassen wir euch trotzdem.'],
  twigs: ['Hier wird nicht mehr gescharrt, Mieze.', 'Ein paar Zweige, und das Beet ist katzensicher.', 'Pieks, pieks. Hier buddelt keiner mehr.', 'So, Mieze. Such dir ein anderes Plätzchen.', 'Zweige drauf, Ruhe drin.', 'Das mag keine Katzenpfote.', 'Hier dürfen nur die Samen schlafen.', 'Reisig gegen Scharrpfoten.', 'Jetzt bleiben die Saatreihen schön ordentlich.', 'Mieze wird schauen.'],
  nest: ['Ein Zuhause für Meisen.', 'Hier dürfen bald Küken piepsen.', 'Ein Kasten für die Raupenjäger.', 'Willkommen, liebe Meisen!', 'Schön hoch, da kommt keine Katze hin.', 'Mit Blick auf den Garten, versteht sich.', 'Meisen fressen so viele Raupen, die sind Gold wert.', 'So, das Einflugloch zeigt nach Osten.', 'Mal sehen, wer zuerst einzieht.', 'Ein kleines Vogelhaus für große Helfer.'],
  water: ['Schön feucht!', 'Ein großer Schluck für alle.', 'Langsam gießen, damit es tief einsickert.', 'Ah, das tut gut, oder?', 'Lieber selten und kräftig als oft und wenig.', 'Für die Wurzeln, nicht für die Blätter.', 'Hört ihr das? Die Erde trinkt.', 'Regenwasser aus der Tonne, das mögt ihr am liebsten.', 'So, jetzt hält es ein paar Tage.', 'Gießen ist wie Meditation.'],
  spray: ['Tschüss, Läuse!', 'Ein kräftiger Wasserstrahl, und weg seid ihr.', 'Abgeduscht, ihr Sauger.', 'Ohne Gift, nur mit Wasser.', 'Die Marienkäfer erledigen den Rest.', 'Husch, husch, Blattläuse!', 'Schön von unten an die Blätter.', 'Wer saugt, muss gehen.', 'Läuse runter, Pflanze atmet auf.', 'Morgen schau ich nochmal nach.'],
  comp: ['Frischer Kompost.', 'Schwarzes Gold fürs Beet.', 'Futter für die Regenwürmer.', 'Eine Schaufel voll Kraft.', 'Das riecht nach Waldboden.', 'Kompost macht satt und locker.', 'Letztes Jahr Küchenabfall, heute Dünger.', 'Schön dünn verteilen, nicht zu viel.', 'Jetzt habt ihr was zu futtern.', 'Der Boden lebt, und wie!'],
  leaf: ['Weg mit den kranken Blättern.', 'Die fleckigen kommen ab.', 'Nicht auf den Kompost, die kranken Blätter.', 'So kann sich nichts ausbreiten.', 'Schnipp, die unteren Blätter auch.', 'Luft an die Pflanze, dann trocknet sie schneller.', 'Ihr wart krank, ihr dürft gehen.', 'Vorsichtig, nur die gelben.', 'Das hilft mehr als jedes Mittel.', 'So, jetzt sieht es wieder gesund aus.'],
  braun: ['Häcksel und Karton, das mag er.', 'Eine Schicht Grünes, eine Schicht Braunes.', 'So riecht er morgen wieder nach Wald.', 'Laub vom Herbst, gut aufgehoben.', 'Das saugt die Nässe auf.', 'Locker muss er sein.'],
  kwasser: ['Feucht wie ein ausgedrückter Schwamm.', 'Na, Durst gehabt?', 'Staubtrocken, da arbeitet keiner.', 'Jetzt kommen die Würmer zurück.', 'Zwei Kannen, das reicht.', 'Nicht ersäufen, nur anfeuchten.'],
  weed: ['Raus mit der Wurzel, sonst kommt es wieder.', 'So, jetzt haben die Kleinen wieder Licht.', 'Vogelmiere? Die kommt in den Salat.', 'Lieber jede Woche ein bisschen.', 'Ein Jahr Samen, sieben Jahre Jäten.', 'Mit Mulch hätte ich weniger zu tun.', 'Meine Knie merken das morgen.', 'Der Boden ist schön locker geworden.'],
  slug: ['Ab mit euch, Schnecken.', 'Hab ich euch erwischt!', 'Ihr kommt auf die Wiese hinterm Zaun.', 'Der Igel hätte euch gefressen.', 'Nicht mein Salat, liebe Schnecken.', 'Eine, zwei, drei ... oh, noch eine.', 'Am Abend sind die meisten unterwegs.', 'Ab in den Eimer und weit weg.', 'Schleimig, aber erledigt.', 'Heute Nacht habt ihr hier nichts zu suchen.'],
  tie: ['Gut festgebunden, der Sturm kann kommen.', 'Eine Schnur und ein fester Knoten.', 'Damit nichts knickt.', 'Lieber zweimal binden.', 'Halt dich fest, Tomate.'],
  fleece: ['So friert niemand.', 'Eine warme Decke für die Nacht.', 'Unter dem Vlies ist es ein paar Grad wärmer.', 'Schön einpacken, es soll frostig werden.', 'Gut festmachen, damit es nicht wegweht.', 'Kuschelig, oder?', 'Frost, du kommst hier nicht rein.', 'Licht kommt durch, Kälte nicht.', 'Morgen früh schauen wir, ob alle munter sind.', 'Wie ein kleines Federbett.'],
  turn: ['Einmal umsetzen, bitte.', 'Unten nach oben, oben nach unten.', 'Luft in den Haufen, dann wird er warm.', 'Uff, das ist Arbeit.', 'Da dampft es ja richtig.', 'So arbeitet der Kompost schneller.', 'Lauter Würmer! Das ist gut.', 'Noch ein paar Gabeln, dann ist es geschafft.', 'Gut gemischt ist halb verrottet.', 'Rücken gerade, Knie beugen.'],
  roof: ['Trockene Blätter, gesunde Tomaten.', 'Ein Dach gegen die Krautfäule.', 'Regen von oben mögen Tomaten gar nicht.', 'So bleiben die Blätter trocken.', 'Ein kleines Tomatenhaus.', 'Jetzt kann es regnen, wie es will.', 'Gut festbinden, der Wind ist frech.', 'Hier drunter bleibt es schön trocken.', 'Tomaten sind wie Katzen: nass wollen sie nicht werden.', 'Fertig ist das Regendach.'],
  cut: ['Geiztriebe ab.', 'Die kleinen Triebe in den Achseln kommen weg.', 'Ein Haupttrieb reicht, dann werden die Früchte größer.', 'Knips, knips.', 'Das riecht so herrlich nach Tomate.', 'Ausgeizen, damit die Kraft in die Früchte geht.', 'Lieber klein abknipsen als groß abschneiden.', 'Nur den Haupttrieb behalten.', 'So bekommt jede Tomate genug Sonne.', 'Schön übersichtlich jetzt.'],
  plant: ['Hinein mit dir!', 'Wachs schön, Kleines.', 'Ab in die Erde.', 'Schön andrücken, damit die Wurzeln Halt haben.', 'Willkommen im Beet!', 'Ich bin gespannt, was aus dir wird.', 'Nicht zu tief, nicht zu flach.', 'Ein kleiner Schluck zum Anwachsen.', 'Hier hast du viel Platz.', 'Wachsen, blühen, schmecken. So ist der Plan.'],
  clear: ['Platz für Neues.', 'Danke für alles, ihr wart toll.', 'Abgeräumt und bereit.', 'Die Reste kommen auf den Kompost.', 'Ein leeres Beet ist ein Versprechen.', 'So, Tabula rasa.', 'Was kommt wohl als Nächstes hier hin?', 'Wurzeln raus, Boden lockern.', 'Das Beet darf kurz durchatmen.', 'Aufgeräumt sieht es gleich größer aus.'],
  pile: ['Ein Zuhause für den Igel.', 'Laub und Zweige, mehr braucht ein Igel nicht.', 'Hier darf es ruhig unordentlich sein.', 'Ein Winterquartier für Stachelfreunde.', 'Der Igel frisst die Schnecken, ich bau ihm ein Haus.', 'Schön locker aufschichten.', 'Hier wohnen bald Käfer, Kröten und ein Igel.', 'Unordnung mit Absicht.', 'Ein Haufen voller Leben.', 'Gute Nacht, kleiner Igel, wenn du einziehst.'],
  done: ['Erledigt.', 'Geschafft.', 'So, das wäre das.', 'Fertig!', 'Gut gemacht, oder?', 'Das hätten wir.', 'Abgehakt.', 'Ein Handgriff weniger.', 'Schon passiert.', 'Prima, weiter geht es.'],
  pre: ['Auf der Fensterbank ist alles bereit.', 'Die Töpfchen stehen am Fenster.', 'Drinnen im Warmen keimt es schneller.', 'Anzuchterde, Samen, ein Sprühstoß Wasser.', 'Fensterbank-Gärtnern, mein Lieblingswinter.', 'Bald schauen die ersten Spitzen raus.', 'Schön hell und warm, so mögen sie es.', 'Kleine Töpfe, große Pläne.', 'Im Mai dürfen sie dann raus.', 'Etiketten nicht vergessen!'],
  // Arbeit am Obstbaum
  Tcut: ['Schnipp, mehr Licht für die Krone.', 'Was nach innen wächst, kommt weg.', 'Luftig soll die Krone sein.', 'Ein Hut, durch den man einen Hut werfen kann.', 'Sauber am Astring schneiden.', 'Lieber ein großer Schnitt als viele kleine.', 'Die Wasserschosse müssen weg.', 'So kommt Sonne an die Früchte.', 'Schere, Säge, Geduld.', 'Von oben sieht man das Gerüst viel besser.'],
  Tthin: ['Eine Frucht je Büschel reicht.', 'Weniger Früchte, dafür größere.', 'Schweren Herzens, aber es muss sein.', 'Die kleinen kommen ab.', 'So bricht kein Ast unter der Last.', 'Lieber zwanzig gute als fünfzig kleine.', 'Der Baum dankt es nächstes Jahr.', 'Ausdünnen ist Liebe.', 'Die schiefen und die fleckigen zuerst.', 'Jetzt kann jede Frucht in Ruhe reifen.'],
  TwaterT: ['Ein großer Schluck für die Wurzeln.', 'Ein Baum trinkt viel, wenn es trocken ist.', 'Langsam, damit nichts wegläuft.', 'Schön rund um den Stamm.', 'Bis tief in den Boden.', 'Die Früchte brauchen jetzt Wasser.', 'Eine ganze Kanne, und noch eine.', 'Trink, mein Großer.', 'Damit die Früchte nicht abfallen.', 'Durst ist schlecht für Äpfel.'],
  Tdisc: ['So, jetzt bekommt der Baum das Wasser allein.', 'Gras weg, Platz für die Wurzeln.', 'Eine ordentliche Baumscheibe.', 'Das Gras hier trinkt dem Baum sonst alles weg.'],
  TnetT: ['So, ihr Stare, die Kirschen sind für uns.', 'Netz drüber, unten gut zubinden.', 'Ein paar Kirschen lassen wir den Vögeln trotzdem.', 'Damit sich kein Vogel verfängt: straff spannen.'],
  TmulchT: ['Eine warme Decke für die Wurzeln.', 'Mulch hält den Boden feucht.', 'Nicht zu dick, sonst kommen die Mäuse.', 'Bis an den Stamm? Nein, eine Handbreit Abstand.'],
  TfleeceT: ['Warm eingepackt, liebe Blüten.', 'Spätfrost, ihr kriegt mich nicht.', 'Eine Decke über die Blüten.', 'Ohne Blüten keine Früchte, also schön zudecken.', 'Kalte Nacht angesagt, alles einpacken.', 'Vorsichtig, nichts abbrechen.', 'Wie ein Brautschleier.', 'Hoffentlich reicht es.', 'Morgen früh nehme ich es wieder ab.', 'So überstehen die Blüten die Nacht.'],
  Tband: ['Ein Gürtel gegen die Wickler.', 'Wellpappe drum, das wird ein Raupenhotel.', 'Die Raupen bleiben unten.', 'Schön fest um den Stamm.', 'Kein Gift, nur ein Versteck mit Falle.', 'So bleiben die Äpfel madenfrei.', 'Ein Pappgürtel als Falle.', 'Ich schau später, wer drin hängt.', 'Fertig, der Baum hat einen Gürtel.', 'Im Winter nehm ich die Pappe ab und schau rein.'],
  Tleim: ['Leimring dran, jetzt kommt keine Ameise mehr hoch.', 'Ihr Ameisen, die Läuse hütet ihr woanders.', 'Schön glatt anlegen, sonst krabbeln sie drunter durch.', 'Marienkäfer, jetzt seid ihr dran.', 'Die Frostspanner-Weibchen kommen auch nicht mehr hoch.', 'Kein Gift, nur ein Klebegürtel.', 'Unten kleben, oben wachsen.', 'Die Ameisen müssen jetzt einen Umweg suchen.', 'Ohne Leibwache haben die Läuse schlechte Karten.', 'Dann können die Meisen in Ruhe aufräumen.'],
  Tfall: ['Fallobst in den Eimer.', 'Die angebissenen zuerst.', 'Da sind die Maden drin, die müssen weg.', 'Aufsammeln, bevor die Wespen kommen.', 'Ein paar gute sind noch dabei, für Apfelmus.', 'Bücken, aufheben, bücken, aufheben.', 'Die Igel freuen sich über ein paar.', 'Wurmig, aber für den Kompost gut.', 'Sauber unter dem Baum.', 'So brütet nichts im Boden.'],
  Trake: ['Das schorfige Laub kommt weg.', 'Laub zusammenrechen, dann überwintert kein Schorf.', 'Raschel, raschel.', 'Herbstlaub unterm Apfelbaum, schön ist das.', 'Der Schorf überwintert im Laub. Nicht bei mir!', 'Rechen, Haufen, Kompost.', 'Ein Haufen für den Igel bleibt liegen.', 'Das riecht nach Herbst.', 'Sauber unterm Baum für den Frühling.', 'Fast fertig, nur noch die Ecke.'],
  Tmumien: ['Weg mit den Mumien.', 'Die verschrumpelten Früchte stecken voller Pilz.', 'Nicht hängen lassen, sonst steckt es den Baum an.', 'Alle runter, auch die ganz oben.', 'Monilia mag ich gar nicht.', 'Ab in den Müll, nicht auf den Kompost.', 'Gruselig, diese Mumien.', 'So startet der Baum gesund ins Jahr.', 'Ich glaube, das war die letzte.', 'Leiter halten, nicht wackeln.'],
  Tmonilia: ['Bis ins gesunde Holz zurück.', 'Die welken Triebspitzen kommen ab.', 'Lieber eine Handbreit mehr.', 'Schere danach gut abwischen.', 'Monilia, raus aus meinem Baum.', 'Das Kranke in den Müll.', 'So breitet es sich nicht aus.', 'Tut mir leid, Baum, das muss sein.', 'Schön sauber geschnitten.', 'Jetzt kann er wieder gesund austreiben.'],
  Tgraft: ['Gut verbunden, jetzt heißt es warten.', 'Rinde auf, Reis hinein, fest verbinden.', 'Hoffentlich wächst es an.', 'Ein neuer Ast mit neuer Sorte.', 'Baumwachs drauf, fertig.', 'Veredeln ist wie Zaubern.', 'Ganz ruhige Hände jetzt.', 'In ein paar Wochen sieht man, ob es geklappt hat.', 'Zwei Sorten auf einem Baum, toll, oder?', 'Mit Bast und Geduld.'],
  Treiser: ['Reiser für den Frühling.', 'Einjährige Triebe, bleistiftdick.', 'Die kommen kühl in den Keller.', 'Im Frühling werden sie veredelt.', 'Schön beschriften, sonst weiß ich nicht mehr, was was ist.', 'In feuchten Sand gelegt halten sie bis April.', 'Gute Sorte, die will ich vermehren.', 'Ein paar Ersatzreiser schaden nie.', 'Jetzt im Winter, wenn der Baum schläft.', 'Das wird mal ein neuer Baum.'],
  // Werkzeug holen
  tool_leiter: ['Erst die Leiter aus dem Schuppen.', 'Ohne Leiter komm ich da nicht hoch.', 'Die Leiter holen, Moment.', 'Wo hab ich die Leiter hingestellt?', 'Für die Krone brauch ich die Leiter.', 'Leiter holen, Schritt für Schritt.', 'Kurz in den Schuppen, die Leiter.', 'Ich hol die Leiter, bin gleich da.', 'Schwindelfrei bin ich ja.', 'Dafür muss die Leiter her.'],
  tool_spaten: ['Den Spaten holen.', 'Dafür brauch ich den Spaten.', 'Kurz in den Schuppen.', 'Spaten, wo bist du?', 'Mit der Hand wird das nichts, Spaten her.', 'Erst mal den Spaten holen.', 'Ich hol schnell den Spaten.', 'Der Spaten steht hinten links.', 'Moment, Werkzeug holen.', 'Ohne Spaten geht es nicht.'],
  tool_gabel: ['Die Grabgabel holen.', 'Dafür nehm ich die Gabel.', 'Grabgabel, mein Lieblingswerkzeug.', 'Kurz zum Schuppen, die Gabel.', 'Mit der Gabel geht das leichter.', 'Gabel holen, dann los.', 'Die Gabel schont die Regenwürmer.', 'Moment, die Grabgabel.', 'Wo ist die Gabel? Ah, im Schuppen.', 'Ich hol die Gabel.'],
  tool_rechen: ['Den Rechen holen.', 'Dafür brauch ich den Rechen.', 'Kurz in den Schuppen, Rechen holen.', 'Rechen, wo bist du?', 'Erst mal den Rechen.', 'Ohne Rechen wird das mühsam.', 'Ich hol schnell den Rechen.', 'Der Rechen hängt an der Wand.', 'Moment, Werkzeug holen.', 'Rechen her, dann geht es los.'],
  tool_vlies: ['Das Vlies liegt im Schuppen.', 'Ich hol das Vlies.', 'Kurz das Vlies holen.', 'Wo war das Vlies? Im Regal.', 'Vlies und Steine zum Beschweren.', 'Erst mal das Vlies.', 'Moment, das Vlies.', 'Ich hol die warme Decke.', 'Gleich wird eingepackt.', 'Das Vlies brauch ich jetzt.'],
  tool_kasten: ['Den Kasten aus dem Schuppen holen.', 'Ich hol den Kasten.', 'Der Kasten wartet schon im Schuppen.', 'Kurz in den Schuppen.', 'Hammer und Kasten, los geht es.', 'Moment, ich hol ihn.', 'Selbst gebaut, der Kasten.', 'Erst mal den Kasten holen.', 'Den hab ich im Winter gezimmert.', 'Gleich häng ich ihn auf.'],
  tool_schlauch: ['Den Schlauch abrollen.', 'Pumpe an, Schlauch her.', 'Mit dem Schlauch geht es schneller.', 'Erst den Schlauch holen.', 'Das Regenwasser läuft von allein durch.', 'Nicht drüber stolpern.', 'Schön sanft, nicht die Erde wegspülen.', 'Die Pumpe brummt, das Fass macht den Rest.', 'Schlauch ausrollen, Düse auf Brause.', 'Der Schlauch reicht bis ganz hinten.'],
  tool_kanne: ['Erst die Kanne an der Tonne füllen.', 'Kanne füllen, Moment.', 'Regenwasser ist das beste.', 'Kurz zur Regentonne.', 'Die Kanne ist leer, erst mal auffüllen.', 'Gluck, gluck, gluck.', 'Ich hol Wasser.', 'Zur Tonne und zurück.', 'Moment, Wasser holen.', 'Eine volle Kanne, bitte.'],
  tool_schirm: ['Ich hol mir lieber den Schirm.', 'Es tröpfelt. Wo ist mein Schirm?', 'Regen! Schirm holen.', 'Nass werden muss ich ja nicht.', 'Kurz in den Schuppen, Schirm holen.', 'Der Garten freut sich, ich hol den Schirm.', 'Regenwetter, Schirmwetter.', 'Oh, es regnet. Schirm!', 'Wo hab ich den Schirm gelassen?', 'Unterm Schirm ist es gemütlich.'],
  tool_maeher: ['Ich hol den Mäher.', 'Die Wiese ist ganz schön hoch, Mäher her.', 'Kurz in den Schuppen, den Mäher.', 'Zeit zum Mähen.', 'Der Spindelmäher, schön leise.', 'Mähen, dann riecht es nach Sommer.', 'Mäher holen, Moment.', 'Die Gänseblümchen lass ich stehen.', 'Bahn für Bahn, gleich geht es los.', 'Frisch gemähtes Gras, mein Lieblingsduft.'],
  // Ernten: {x} wird durch das Geerntete ersetzt
  pick: ['Ein voller Korb: {x}!', '{x} für die Küche!', 'Schau mal: {x}!', 'Frisch geerntet: {x}.', 'Mmh, {x}. Das duftet!', 'Ab in den Korb: {x}.', 'Heute gibt es {x}.', 'Das hat sich gelohnt: {x}.', 'Selbst gezogen: {x}.', 'So schön reif: {x}.'],
  // Katze streicheln
  // {x} = Name: eigene Katze und Hund streicheln
  pet_own: ['{x}, du Liebe!', 'Na, {x}, gut geschlafen?', '{x}, du schnurrst ja wie ein Traktor.'],
  pet_dog: ['{x}, guter Hund!', 'Ja, {x}, fein!', 'Na, {x}, wo juckt es denn?'],
  build_go: ['Weiter geht’s am Schuppen.', 'Schritt für Schritt wird das was.', 'Hammer, Nägel, los geht’s.'],
  build_wait: ['Bei dem Wetter warte ich lieber.', 'Heute ruht die Baustelle.', 'Erst muss das Wetter passen.'],
  build_done: ['Fertig! Das kann sich sehen lassen.', 'So, das steht.', 'Geschafft, sauber gebaut.'],
  pet: ['Na du? Wer ist hier so flauschig?', 'Hallo Mieze, komm her.', 'Na, du Schmusetiger?', 'Wer ist denn so weich?', 'Hast du heute schon gebuddelt?', 'Komm, ein bisschen kraulen.', 'Na, Besuch von nebenan?', 'Du bist mir eine.', 'Schön, dass du da bist.', 'Nicht ins Beet, versprochen?'],
  // Gedanken zwischendurch
  th_gen: ['Was für ein schöner Garten.', 'Ich könnte hier den ganzen Tag sein.', 'Mal sehen, was heute wächst.', 'Gärtnern macht glücklich.', 'Erde unter den Fingernägeln, das gehört dazu.', 'Hmm, wo hab ich die Schere hingelegt?', 'Ein Garten ist nie fertig. Zum Glück.', 'Nächstes Jahr probier ich was Neues.', 'Hier riecht es nach Erde und Kräutern.', 'Ich sollte mal wieder Tee kochen.', 'Wie still es ist.', 'Langsam ist auch eine Geschwindigkeit.'],
  th_rain: ['Endlich Regen, das spart Gießen.', 'Hörst du, wie es auf das Schuppendach trommelt?', 'Regen ist der beste Gärtner.', 'Die Regentonne wird voll.', 'Heute kommen die Schnecken raus, wetten?', 'Ein Tag für Tee und Gartenbücher.', 'Die Erde riecht so gut bei Regen.', 'Gut, dass ich das Vlies nicht brauche.', 'Pfützen! Wie früher.', 'Regenwürmer überall.'],
  th_hot: ['Puh, ist das heiß.', 'Ein Sonnenhut wäre jetzt gut.', 'Heute Abend muss ich gießen.', 'Die Tomaten lieben das.', 'Ein Glas Holundersaft, das wär was.', 'Mittags lieber in den Schatten.', 'Mulch hält die Feuchtigkeit im Boden.', 'Die Bienen sind heute fleißig.', 'Der Salat schießt bei der Hitze.', 'Sommer, wie er im Buche steht.'],
  th_cold: ['Brr, kalte Finger.', 'Heute Nacht wird es frostig.', 'Ein warmer Tee wäre jetzt schön.', 'Der Boden schläft noch.', 'Mütze auf, Gartenjacke zu.', 'Kälte macht den Grünkohl süß.', 'Im Schuppen ist es auch nicht wärmer.', 'Atemwölkchen!', 'Bald ist wieder Frühling.', 'Der Feldsalat hält das aus.'],
  th_spr: ['Alles wird grün!', 'Die ersten Hummeln sind da.', 'Frühling, endlich.', 'Bloß nicht zu früh aussäen.', 'Nach den Eisheiligen dürfen die Tomaten raus.', 'Riechst du das? Frühling.', 'Überall Knospen.', 'Die Vögel sind so laut am Morgen.', 'Jetzt geht es richtig los.', 'Ich hab so viele Samentüten.'],
  th_sum: ['Der Garten ist voll wie nie.', 'So viel zu ernten!', 'Abends ist es am schönsten.', 'Zucchini, schon wieder Zucchini.', 'Die Wiese summt.', 'Sommerabende im Garten, herrlich.', 'Jetzt merkt man, wofür man im Frühling geschuftet hat.', 'Barfuß im Gras.', 'Die Sonnenblumen sind größer als ich.', 'Wer soll das alles essen?'],
  th_aut: ['Das Laub färbt sich.', 'Zeit, Vorräte anzulegen.', 'Kürbiszeit!', 'Der Garten wird langsam müde.', 'Nebel am Morgen, schön.', 'Ein Apfel direkt vom Baum.', 'Jetzt noch Knoblauch stecken.', 'Ernte einfahren, Beete vorbereiten.', 'Die Spinnen weben überall.', 'Herbst riecht nach Erde und Äpfeln.'],
  th_win: ['Der Garten schläft.', 'Zeit, Pläne zu schmieden.', 'Im Winter sieht man die Form des Gartens.', 'Raureif auf den Gräsern, wie Zucker.', 'Saatgutkataloge lesen, mein Winterhobby.', 'Die Meisen brauchen Futter.', 'Bald schneide ich die Bäume.', 'Kahle Äste, aber so schöne Linien.', 'Was säe ich nächstes Jahr zuerst?', 'Ruhe tut dem Boden gut.'],
  th_cat: ['Da ist ja die Mieze.', 'Wehe, du buddelst in meinen Beeten.', 'Die Katze von nebenan ist wieder da.', 'Mieze, Mieze!', 'Sie tut so, als würde ihr der Garten gehören.', 'Die Vögel passen gut auf, wenn die Katze da ist.', 'Hoffentlich jagt sie keine Meisen.', 'Was für ein Sonnenplätzchen sie sich ausgesucht hat.'],
  th_bee: ['Hört ihr das Summen?', 'Die Hummeln sind schon unterwegs.', 'Fleißig, fleißig.', 'Ohne Bienen keine Äpfel.', 'Mehr Blumen für die Hummeln!', 'Eine Hummel im Kürbis, wie süß.'],
  th_bird: ['Hör mal, die Amsel.', 'Das Rotkehlchen ist so neugierig.', 'Die Meisen haben viel zu tun.', 'Vogelkonzert, gratis.', 'Wer singt da so schön?', 'Das Rotkehlchen wartet auf Regenwürmer.'],
  th_mor: ['Guten Morgen, Garten!', 'Morgentau an den Schuhen.', 'Früh am Morgen ist es am schönsten.', 'Erst mal Kaffee.', 'Die Schnecken haben die Nacht genutzt, hm.', 'Alles noch ganz frisch.'],
  th_eve: ['Abendlicht im Garten.', 'Feierabend bald.', 'Jetzt wird es kühler.', 'Noch eine Runde durch die Beete.', 'Die Fledermäuse kommen gleich.', 'Was für ein schöner Tag.'],
  th_tall: ['Die Wiese wird ganz schön hoch.', 'Bald muss ich mähen.', 'Im hohen Gras verstecken sich die Grillen.', 'Ein bisschen Wildwiese ist auch schön.', 'Hier könnte man Heu machen.', 'Die Gänseblümchen blühen schon.'],
  th_wet: ['Gut, dass ich die Regenjacke habe.', 'Unterm Schirm ist es trocken.', 'Ein Gärtner ist nicht aus Zucker.', 'Tropf, tropf.', 'So ein Wetter mögen nur Schnecken und ich.', 'Gummistiefelwetter!'],
  th_phone: ['Nur kurz das Wetter checken.', 'Hm, was sagt der Wetterbericht?', 'Ein Foto von den Tomaten.', 'Was war das nochmal für ein Käfer?', 'Mama fragt, ob ich Zucchini übrig habe.', 'Noch kein Regen in Sicht.', 'Schnell ein Foto für das Tagebuch.', 'Wann war nochmal Vollmond?', 'Die Nachbarin hat Kürbisse, so groß!', 'So, und weg damit. Garten ist wichtiger.'],
  th_mowed: ['Frisch gemäht riecht es am besten.', 'So, wieder ordentlich.', 'Die Gänseblümchen hab ich stehen lassen.', 'Gras auf den Schuhen, Sommer im Herzen.', 'Fertig gemäht!', 'Sieht aus wie ein Teppich.'],
  // Pause (91b-rast.js): Sätze kommen aus dem Paketfeld pause (sayList); hier nur Rückfall, falls ein Paket keine hat
  rast: ['Zeit für eine Pause.', 'Kurz hinsetzen und durchatmen.', 'Eine Pause hat noch keinem Garten geschadet.'],
  rast_ende: ['Gewitter! Ab ins Trockene.', 'Das sieht nach Gewitter aus, ich geh rein.'],
  feed: ['Frisches Futter für die Vögel.', 'Hier gibt es im Winter Futter.', 'Guten Appetit, ihr Piepmätze!'],
  scare: ['So, jetzt guck mal grimmig.', 'Pass mir gut auf die Beeren auf!'],
  deko: ['So gefällt es mir.', 'Gleich viel gemütlicher hier.', 'Perfekt für die nächste Pause.'],
  pond: ['Ein Teich! Mal sehen, wer einzieht.', 'Platsch! Das wird den Fröschen gefallen.'],
  rinse: ['Schnell Wasser drauf.', 'Gut verdünnen, dann bleibt alles grün.'],
  boar_schaden: ['Oh nein, ein Wildschwein in den Beeten!', 'Weg da, das ist mein Gemüse!'],
  boar_weg: ['Da war ein Wildschwein. Es ist wieder weg.', 'Hier kommst du nicht rein!'],
  boar_zaun: ['So, da kommt kein Wildschwein mehr durch.', 'Der Draht muss dicht am Boden sitzen.'],
  dig_corner: ['Hier darfst du buddeln.', 'Eine eigene Ecke für dich!'],
  bath: ['Frisches Wasser für die Vögel.', 'Frisches Wasser.'],
  bath_move: ['Hier sehen sie die Katze kommen.', 'Guter Platz für die Wasserschale.'],
  // Nutztiere (85u-nutztiere.js)
  nt_bau: ['Hier kommt der Stall hin.', 'Erst die Pfosten, dann der Rest.', 'Das wird ein schönes Zuhause.'],
  nt_da: ['Willkommen im Garten!', 'Na, gefällt es euch hier?', 'Da seid ihr ja endlich!'],
  nt_runde: ['So, alle satt.', 'Frisches Wasser, frisches Futter.', 'Guten Appetit zusammen!'],
  nt_ei: ['Oh, noch warm!', 'Ein schönes Nest voll.', 'Danke, meine Damen!'],
  nt_streicheln: ['Na, {x}?', '{x}, du bist eine Gute.', 'Hallo {x}, alles klar?'],
  nt_frei: ['Raus mit euch, die Schnecken warten!', 'Lauft, aber lasst mir den Salat.'],
  nt_rein: ['Alle wieder rein, bitte.', 'Für heute ist Schluss mit Freilauf.'],
  nt_putz: ['Hier dürft ihr scharren, so viel ihr wollt.', 'Räumt ruhig gründlich auf.'],
  nt_husch: ['Husch, husch, raus aus dem Beet!', 'He, das ist mein Gemüse!'],
  nt_fuchs: ['Ach je, die Klappe stand offen.', 'Alle noch da? Zum Glück.'],
  nt_zaun: ['So, hier scharrt niemand mehr.', 'Der Zaun steht.'],
  nt_weide: ['So, frisches Gras.', 'Weiter geht\'s, der Karren kommt mit.'],
  nt_schur: ['Stillhalten, gleich seid ihr leichter.', 'So eine weiche Wolle!'],
  nt_wolle: ['Schön warm und kratzig.', 'Aus eigener Wolle!'],
  nt_kaese: ['Der wird gut.', 'Rühren, abtropfen, salzen.'],
  nt_lock: ['Komm her, du Ausreißer!', 'Raus aus dem Beet, es gibt Hafer.'],
  nt_raupe: ['Willkommen, ihr Winzlinge.', 'So klein, und so hungrig.'],
  nt_laub: ['Trocken gepflückt, das reicht ein paar Tage.'],
  nt_kokon: ['Ein Faden, fast einen Kilometer lang.', 'Wie das glänzt!'],
  nt_seide: ['Aus eigener Seide!', 'Ganz leicht und glatt.'],
  nt_fuehr: ['Mir nach, im Gänsemarsch!', 'Auf geht\'s, Schnecken suchen!'],
  nt_raum: ['Mehr Platz für euch.', 'Jetzt kann der Honig kommen.'],
  nt_honig: ['Mmh, wie das duftet!', 'Flüssiges Gold.', 'Einen Löffel darf ich probieren.'],
  nt_milben: ['Das ist zu eurem Besten.', 'Gegen die Milben, dann wird der Winter gut.'],
  nt_futter: ['Zuckerwasser für den Winter.', 'Trinkt euch satt.'],
  nt_schwarm: ['Hab ich euch!', 'Ganz ruhig, ihr bekommt ein neues Haus.'],
  nt_schwarm_weg: ['Halt, wo wollt ihr hin?', 'He, wartet doch!'],
  th_watch: ['Gut, dann mach ich mal.', 'Ich kümmere mich um alles.', 'Schau ruhig zu.', 'Heute hab ich im Garten das Sagen.', 'Na dann, ans Werk!'],
};
const sayLast = {};
// Das Paket der Region (REG.say, R7) kann Sprüche ersetzen (Liste), entfernen (null) oder ergänzen und streichen ({ add, del })
const sayList = (k) => {
  if (k === 'rast' && REG.pause && REG.pause.sprueche) return REG.pause.sprueche; // Pause: Sätze aus dem Paketfeld pause
  const o = REG.say && REG.say[k], a = SAYS[k]; if (o === undefined) return a; if (o === null) return null;
  if (Array.isArray(o)) return o;
  return (a || []).filter((t) => !(o.del || []).includes(t)).concat(o.add || []);
};
const sayV = (k, x) => {
  const a = sayList(k); if (!a || !a.length) return ''; let i = Math.floor(Math.random() * a.length);
  if (a.length > 1 && i === sayLast[k]) i = (i + 1 + Math.floor(Math.random() * (a.length - 1))) % a.length;
  sayLast[k] = i; return x == null ? a[i] : a[i].replace('{x}', x);
};
// Tabelle, deren Einträge bei jedem Lesen eine neue Variante liefern: LINE.slug, TLINE.cut usw.
const lineSet = (pre, keys) => { const o = {}; keys.forEach((k) => Object.defineProperty(o, k, { enumerable: true, get: () => sayV(pre + k) })); return o; };
