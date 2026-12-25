# Ablauf: eine neue Region in einem Zug

Für den Agenten, der eine Region baut. Auftrag von David in einem Satz: **„Baue die Region X nach `docs/regionen/ABLAUF.md`.“** Danach gibt es genau eine Fragerunde und ein erstes Bild zum Abnicken, dann arbeitet der Agent allein bis zur fertigen, geprüften Region.

Was gilt, steht im [Regelwerk](REGELWERK.md) (Grenze global/regional, Regeln, Felder). Hier steht, in welcher Reihenfolge man arbeitet und wann etwas gut genug ist.

**Voraussetzung:** Etappe Y der [Roadmap](../11-roadmap.md#etappe-y--offen-für-jede-region) ist fertig (23.12.2026). Was eine Region braucht, steht in ihrem Paket und in den Katalogen.

## Maßstab

Fertig ist eine Region erst, wenn sie neben Ligurien und Japan nicht abfällt:

- **Tiefe:** `node tools/region-stand.js <k>` vergleicht Zahl für Zahl mit den ausgearbeiteten Regionen. Wo sie bewusst darunter bleibt, steht der Grund im Steckbrief. Das ist die Untergrenze, kein Beweis für Qualität: Island hatte dort „0 offen“ und sah trotzdem unfertig aus.
- **Bild:** Es entscheidet der Vergleich der Bilderbögen mit allen fertigen Regionen: ruhig genug, keine leeren Flächen, Flächen statt Drahtgestell, lebendiger Boden, schöner Abend?
- **Eigenes Spielgefühl:** mindestens eine Mechanik, die man nur hier so erlebt (Ligurien: zwei Ebenen und knappes Wasser; Japan: Schneewinter, Bach und Veranda). Neue Farben und Wörter allein sind keine Region.
- **Sofort erkennbar:** Ein Bild ohne Beschriftung genügt, um sie von den anderen zu unterscheiden.
- **Nichts Geliehenes:** Nirgends taucht ein Süd-Bild, ein Süd-Wort oder ein deutscher Satz der Figur auf.

## Überblick

| Phase | Ergebnis | Weiter, wenn |
|---|---|---|
| 0 Lesen | Überblick | Regelwerk, Stil-Dokumente, Dossier der Region, [Kultur-Dossier](../referenz/gartenkultur.txt) mit seinen [Hinweisen](../referenz/README.md) und die beiden Pakete `lig` und `jp` ganz gelesen |
| 1 Nachforschen | Lücken im Dossier geschlossen oder als „geschätzt“ markiert | kein Pflichtfeld ohne Quelle, begründete Schätzung oder Frage |
| 2 Steckbrief und Fragen | eine Seite Entwurf, eine Fragerunde an David | Antworten da, Entscheidungen eingetragen |
| 2b Erstes Bild | Gelände, Haus und Beete grob im Spiel, ein Bild an David | Bild bestätigt oder einmal nachgebessert |
| 3 Mechanik | die Besonderheit der Region als allgemeine Funktion | Süd-Vergleichsstand gleich, andere Regionen unverändert |
| 4 Kataloge | neue Pflanzen, Bäume, Tiere, Bauten, Klänge, Kleidung | `check-regions.js` grün |
| 5 Paket | `15-region-<k>.js`, erst `wip: true` | `region-stand.js` ohne „FEHLT“ |
| 6 Selbstabnahme | Bilder, Durchspielen, Sprachprüfung, Mängel behoben | Protokoll im Steckbrief, letzter Durchgang ohne neuen Mangel |
| 7 Veröffentlichen | `wip: false`, Weltkarte, Neuigkeiten, Doku | volle Testreihe und alte Spielstände grün |

Nach jeder Phase ein Commit auf dem Arbeitszweig und eine Zeile „Stand“ im Steckbrief. So kann ein anderer Agent weitermachen, wenn der erste ausfällt.

## Phase 1: Nachforschen
- Das Dossier ist eine ungeprüfte Rohfassung. Was dort „fehlt“ oder „unsicher“ heißt, zuerst nachschlagen. Anmerkungen dazu stehen in der [README](README.md).
- **Klima** vom Wetterdienst des Landes, Mittel 1991–2020, auch wenn der Garten früher spielt (E11). Verdunstung und Feuchte aus Open-Meteo (ERA5), Solarwerte aus PVGIS. Beide haben Grenzen: Abrufe früh machen und Ergebnisse gleich eintragen. Mindestens drei Standorte.
- **Kulturen:** Saat, Pflanzung, Ernte, Abstand, Ertrag und Temperaturgrenzen aus Beratungsstellen des Landes. Zahlen aus einem einzelnen Jahr sind keine Grundlage.
- **Vögel, Tiere, Unkraut, Schädlinge:** Arten, die in Gärten dieser Gegend wirklich häufig sind.
- **Gartenkultur:** Das Kultur-Dossier (`docs/referenz/gartenkultur.txt`) gilt für Gärten allgemein: Geschichte, Rituale und Feste, Symbole, Rollen, Kunst. Daraus und aus Quellen des Ortes beantworten: Wozu ist der Garten hier da, und für wen? Wer arbeitet darin, mit welchen Rollen? Welche Feste, Bräuche und Pflanzen mit Bedeutung gehören ins Gartenjahr? Was gilt als schöner Garten? Zwei bis vier Antworten müssen im Steckbrief stehen und im Spiel zu sehen oder zu tun sein. Es ist eine Rohfassung: „nicht belegt“ erst nachschlagen, Zitate nie ungeprüft übernehmen. Heikles (Religion, Kolonialgeschichte, Heiliges) kommt in die Fragerunde.
- **Zeit (E10, E33):** Für jedes Ding fragen, ob es das damals dort gab: Pflanzen (vor 1492 keine Tomaten in der Alten Welt), Tiere, Geräte, Baustoffe, Kleidung, Möbel, Rezepte, Musik, Strom. Auch für alles, was der Kern von sich aus anbietet (Folientunnel, Solar, Badesachen, Sonnenbrille). Gefragt ist immer das Jahr **in dieser Weltgegend**, nicht das der Erfindung oder Entdeckung. Das Dossier bekommt eine Liste „gab es dort noch nicht“ mit Quellen. Ausnahmen nur als Spaß-Zugabe nach Regel 5 im [Regelwerk](REGELWERK.md).
- Jede Quelle kommt ins Dossier, Schätzungen heißen „geschätzt“ und stehen später in `docs/modell.md`.

## Phase 2: Steckbrief und Fragerunde
Der **Steckbrief** steht als erster Abschnitt im Dossier. Er enthält: Idee in zwei Sätzen · Ort, Zeit, Standorte · Grundriss des Startgartens mit Maßen · was es hier **nicht** gibt und was an seine Stelle tritt · die eigene Mechanik mit Regeln und Folgen · Zweck der Ernte: Ziel, Maß und Grenze (Regel 17) · zu jedem Bauteil ein Satz, was man damit tut (fehlt er, fällt das Teil weg) · was von den üblichen Aufgaben und Texten hier **nicht** gilt · Pflanzen, Bäume, Tiere (neu/vorhanden) · Gartenkultur (zwei bis vier Punkte aus Phase 1, je mit dem Ort im Spiel) · Pause, Klang, Farben · Entscheidungen · Stand.

**Eine Fragerunde, ganz am Anfang, so viele Fragen wie nützlich.** David beantwortet lieber zwanzig gute Fragen vorher als eine mitten im Bau. Damit später keine offen bleibt, den Entwurf vorher einmal ganz durchdenken: jedes Feld des Schemas, jeden Katalog und jeden Punkt der Selbstabnahme.

- **Nützlich** ist eine Frage, wenn die Antwort das Ergebnis sichtbar ändert und sich weder nachschlagen lässt noch schon entschieden ist (Roadmap E1 ff., Steckbrief, Dossier).
- **Jede Frage** nennt zwei bis vier Möglichkeiten, eine Empfehlung und kurz die Folge. „Wie empfohlen“ genügt als Antwort, auch für einen ganzen Block.
- **Nach Themen geordnet,** das Wichtigste zuerst. Was man sehen muss, etwa Grundriss, Haus oder Farben, bekommt eine Skizze.
- **Alles auf einmal.** Nur wenn eine Antwort den Entwurf umwirft, folgt sofort eine zweite kurze Runde, noch vor dem Bau.

| Thema | Woran zu denken ist |
|---|---|
| **Stimmung** | Bilder, die David gefallen (ausdrücklich danach fragen), Vorbild (Film, Buch, Ort, eigene Erinnerung), Gefühl beim ersten Blick, was auf keinen Fall vorkommen soll |
| **Eigene Mechanik** | Was ist die Hauptsache, wie viel Mühe macht sie, was passiert bei Fehlern, was kommt als Zweites dazu? |
| **Ort und Grundriss** | Standort, zwei oder drei Skizzen: Haus, Wasser, Gelände, Beete, Blickrichtung, wohin der Garten wächst |
| **Bauten** | Form von Haus und Hütte, Einfassung, Speicher, Kompost, Sitzplatz; was ist zu groß, zu dunkel, zu sehr Postkarte? |
| **Was fehlt hier** | Rasen, Strom, Wasserhahn, Hütte, Speicher, Kompost, Bäume, Hecken, Katzen, Haustiere, Nutztiere: Alles darf fehlen. Warum (ein Satz für `grund`), und was tritt an seine Stelle? |
| **Pflanzen** | Lieblingspflanzen, die nicht fehlen dürfen; Auswahl, wenn mehr passt, als Platz ist |
| **Tiere** | Welches Haustier wartet beim ersten Besuch, welche Gäste und Störenfriede, welche Nutztiere? |
| **Figur und Pause** | Kleidung zur Auswahl, Essen und Trinken, typische Handbewegungen |
| **Hitze und Winter** | Was macht die Figur hier zum Vergnügen: Schneemann (aus wie vielen Kugeln?), baden, duschen, etwas Eigenes? Was tut sie, wenn es das hier nicht gibt? |
| **Sprache und Klang** | Dialekt oder Hochsprache, Ton der Sprüche, Musikrichtung, Geräusche |
| **Küche und Jahr** | Rezepte, Haltbarmachen, Feste und Höhepunkte im Jahr |
| **Farben** | Leitfarben aus dem Farbtopf; braucht es neue Töne? (Die Palette verantwortet David.) |
| **Heikles** | Religion, Kolonialzeit, Armut, Speisegebote: Was wird gezeigt, was bewusst nicht? |
| **Offene Tatsachen** | Widersprüche und Lücken aus Phase 1, die sich nicht klären ließen |

Die Antworten kommen in den Steckbrief. Danach wird ohne Rückfragen gebaut, bis auf das erste Bild.

### Phase 2b: Das erste Bild
Bevor Details entstehen, stehen Gelände, Haus, Wege und Beete grob im Spiel, in den Farben der Region. David bekommt ein Bild vom Rechner und eins vom Handy, dazu die Frage, ob Form und Stimmung stimmen und ob etwas überflüssig ist. Bis zur Antwort geht es mit der Mechanik weiter, nicht mit den Bauten. Bei Island fiel erst nach dem Bau auf, dass das Haus am Gewächshaus keinen Nutzen hatte.

### Selbst entscheiden, eintragen, weitermachen
Alles, was in der Fragerunde nicht vorkam oder erst beim Bauen auftaucht: einzelne Arten und Sorten, Namen, Wortlaut der Sprüche, Zahlen, Details der Formen, Reihenfolge. Im Zweifel gilt: was zur Zeit und Gegend passt, dann was mehr zu tun gibt, dann was einfacher ist. Jede Wahl mit Folgen kommt als Zeile unter „Entscheidungen“ in den Steckbrief.

### Nur dann anhalten
- Eine Antwort Davids lässt sich nicht umsetzen oder widerspricht einer Entscheidung.
- Der Süd-Vergleichsstand müsste sich ändern.
- Gespeicherte Gärten könnten Schaden nehmen.
- Etwas ist kulturell heikel und keine Quelle hilft.

Fehlt eine Quelle oder ein Zugang, wird geschätzt, markiert und weitergearbeitet.

## Phase 3: Mechanik
- Erst die Regel ohne Region formulieren („Boden in Ebenen“, „Klima unter Dach“), dann als Feld ins Schema, dann rechnen, dann zeichnen. Der Kern fragt nie nach dem Namen einer Region.
- Vorhandenes nutzen: Klima unter Glas (`28h-huelle.js`), Wasserquellen (`REG.water`), Ebenen und Wasserlauf (`29-gelaende.js`), wilde Gäste (`WILDART`), Haltbarmachen (`REG.haltbar`), Winter und Wasser (`91d-winter-wasser.js`: Schneemann, Wintergast, Dusche, Bach, Regenspeicher). Garten unter Glas: `gelaende.innen`; `wxNow` gilt drinnen, `wxNow.aus` draußen, Regen und Schnee sieht man auf den Scheiben (`glasTick`).
- Jede Mechanik braucht alles davon: Wirkung in der Rechnung, Bild im Garten, Handgriff mit Aufgabe, Verhalten in allen vier Stufen (die Figur kann es beim Zuschauen allein, in Mithilfe schlägt sie es vor), Erklärung, Eintrag im Gartenbuch, Speichern und Laden, einen Rechentest.
- **Neues gegen alte Regeln:** zu jedem neuen Ding durchgehen, was der Kern sonst mit Beeten, Bäumen und Tieren macht: gießen, düngen, jäten, mulchen, Schnecken, Frost, Regen, Lager, Aufgaben, Wochenplan, Gartenbuch, Zeitstreifen, Festtage. Was nicht gilt, abschalten und testen.
- **Hilfe am Ort des Problems:** Ein Ausbau, der einen Mangel löst, wird dort angeboten, wo der Mangel auffällt, nicht nur im Baukasten.
- Zahlen, Quellen und Schätzungen nach `docs/modell.md`.

## Phase 4: Kataloge
Eine neue Pflanze, ein Baum, eine Hecke, ein Vogel oder ein Möbel steht **an einer Stelle**: als Eintrag in `NEU` in einer eigenen Datei `00-neu-<region>.js` (Aufbau: `00-katalog.js`). Der Eintrag nennt die Tabellen beim Namen, jede Tabelle holt sich ihren Teil selbst. Vorlage für alle fünf Arten: `NEUES` in `tests/pruefregionen.js`. Was Pflicht ist, prüft `check-regions.js`.

| Neu | Was der Eintrag nennt |
|---|---|
| **Kultur** | Schlüssel: genau ein Buchstabe, auch `ä`, `λ` oder `ж` (a–z und A–Z sind fast vergeben). Pflicht: `PLAN`, `YLD` (oder `NOHARV`), `LD`, `FAM`, `PFLBUCH`, `SHAPES`, `TOPV`, `farben: { 'pflanzen.kultur': '@Rolle' }`. Bei Bedarf: Sorten `VAR`, Wasser `KC`, Bodentemperatur `BT`, Frost `FROSTK`, Hitze `HEAT`, Schnecken `SLUG`, Nährstoffbedarf `ZEHR`, Dauerkultur `PEREN` und weitere. Fenster und Name bleiben im Paket (`win`, `gaeste`, `cropNames`) |
| **Obstbaum** | `OBST`, `OSORT`, `OUL`, `KRONE`, `PFLBUCH`, `farben: { obst: { col, unripe, blos } }`; im Paket `treeSay`, in den anderen `gaeste` |
| **Baum ohne Obst** | `WALD`; Krone in `60b-wald-bild.js` |
| **Hecke** | `HEDGE` |
| **Vogel** | `BIRDX`, `farben: { 'getier.voegel': { … } }`, Stimme `CALLK` |
| **Möbel** | `DEKO_KAT` |

Der Rest hat noch eigene Stellen:

| Neu | Stellen |
|---|---|
| **Katze, Haustier** | Fell `00b-`, `00i-`; neue Art `16-haustiere.js`, Bild, Menü `85d-`, erlaubte Arten im Schema |
| **Wilder Gast** | `41-schaeden.js`, `67b-wildschwein.js`, Schema |
| **Nutztierrasse** | Paket `nutz`; neue Art: Rahmen `28n-`, `67c-`, `85u-` |
| **Hütte, Speicher, Kompost, Rankhilfe** | `28-schuppen.js`, `28b-`, `28e-`; Bild `60b-schuppen.js`, `59-bauteile.js`, `68c-` |
| **Möbel, Brunnen** | Farbe und Form im Paket: `deko.<möbel>` (`c`, `c2`, bei der Bank `form`), `well`; neue Formen in `BANKART`, `BRUNNENART` (`85m-deko.js`) |
| **Werkzeug, Vogelscheuche** | im Paket `werkzeug`, `scheuche`; neue Formen in `WERKZEUG` (`64-figur.js`), `SCHEUCHE` (`85c-`) |
| **Kleidung** | `00n1-puppe-teile.js`, `00n2-`, Freischalten im Paket `frei`. Hüte auf kahlem Kopf, langem Haar und in allen fünf Ansichten ansehen |
| **Pause** | `RASTDRAW` in `91b-rast.js`; `64-figur.js` für das, was die Figur in der Hand hält |
| **Gelände, Mauern, Bach, Glasdach** | im Paket `gelaende`, Bausteine frei kombinierbar (Aufbau: `29-gelaende.js`); neue Mauer in `MAUERART` (`60c-einfassung.js`) |
| **Haus, Einfassung, neues Land** | im Paket `house`, `edge`, `erweiterung`; neue Formen in `HAUSBILD`, `EINFASSUNG` (`60c-`), `LANDBILD` (`85p-land.js`). Ein Haus ist genau ein Eintrag mit eigener Zeichnung, `einfach` ist nur der Platzhalter |
| **Klang** | `92-klang.js` (`AMBK`, `CALLK`, `MUSV`). Eine Stimme bekommt immer einen einzelnen Ton: `pad(ton, zeit, dauer, laut)`, `pluck(ton, zeit, laut, abklingen)`, `bell(ton, zeit, laut)`, `lied(ton, zeit, dauer, laut)`; `begl` spielt den Rhythmus der Gegend, `laut` gleicht die Lautstärke an (`klang.spec.js` misst sie). Dazu mindestens drei eigene Weisen in `REG.music.weisen`, nie ein bestehendes Stück. „Klang“ in `probespiel.spec.js` spielt alles einmal ab; danach im Browser anhören, ob es so laut ist wie die anderen Regionen |
| **Kürzel der Region** | zwei bis acht Kleinbuchstaben; ein längeres lädt still Süddeutschland |
| **Standort** | `39-klima.js`, `LOCS` in `40-simulation.js` **nur hinten anhängen**, Weltkarte `85n-`. Außerhalb Mitteleuropas mit `tz` (Stunden vor UTC); Klima und `pvm` von Januar bis Dezember |
| **Gartenjahr** | Südhalbkugel: `jahrAb: 7`. Alle Tageszahlen im Paket sind dann Tage ab dem 1. Juli. Ohne Winter rechnet das Spiel Regen- und Trockenzeit aus dem Klima; Brauch und Regeln (Futterhaus, Abdecken, Heckenschnitt) setzt `seas`, ebenso `sommerEnde`, wenn der Sommer in milden Gegenden zu lang wirkt |

Was das Werkzeug unter „4. Stellen“ nennt, einzeln durchgehen: Dort kennt der Code andere Regionen beim Namen, die neue nicht, und zeigt still das Bild von Süddeutschland. Eine Abfrage nach dem Namen einer Region außerhalb der Pakete lehnt `check-regions.js` ab: Was eine Region anders macht, wird ein Feld im Paket oder eine Form im Katalog.

## Phase 5: Paket
- Reihenfolge: Rahmen und Standort, Startgarten und Kamera, Farben, Bauten, Pflanzen, Tiere, Figur, Pause, Klang, Sprache, Rezepte, Ziele.
- **Startgarten:** auf Gelände und Wege abgestimmt, mit echten Maßen, Platz zum Erweitern und etwas zu tun in den ersten Wochen. Regeln in REGELWERK, 2.
- **Sprache:** Jeder Spruch wird in der Landessprache **gedacht**, nicht übersetzt: kurz, warm, wie jemand im Garten vor sich hin spricht, mit leiser regionaler Färbung. Zwei bis vier Fassungen je Anlass.
- **Ziele und Kapitel** folgen dem Jahr dieser Region, nicht vier europäischen Jahreszeiten.
- **Einführung** in drei Schritten: Wo bin ich, was ist hier anders, was mache ich zuerst.
- Pflanzen, die nur hier wachsen, bekommen in allen anderen Regionen einen Eintrag in `gaeste`.

## Phase 6: Selbstabnahme
Das ist der Schritt, der bei Ligurien und Japan gefehlt hat; deshalb musste dort so viel von Hand nachgebessert werden.

**Ansehen.** `node tools/region-bilder.js <k> --nach <Ordner>` macht neun Bilderbögen (Ansichten, Jahr, Himmelsrichtungen, Nahsicht, Möbel, Hecken und Bäume, Figur mit Hüten, Tiere, Fenster), immer mit demselben Startgarten. Jeden Bogen wirklich öffnen und neben den von `lig` und `jp` legen; was dort fehlt (Nacht, Regenkleidung, Pause, wilder Gast), von Hand ansehen. Zusammen sollen zu sehen sein:
- Rechner 1366 × 820, Handy hoch 393 × 760 und quer 800 × 360, Tablet.
- Startblick; vier Zeiten im Jahr; Mittag, Abend, Nacht; Regen und das besondere Wetter der Region; alle vier Himmelsrichtungen; nah und fern.
- Haus, Hütte, Kompost, Speicher, alle Möbel, Vogelscheuche, Hecken und Bäume einzeln und nah.
- Figur vorn, seitlich, hinten; Regenkleidung; Badesachen; Pause an jedem Sitzplatz; jedes Haustier und jeder wilde Gast.
- Schneemann, Wintergast und jede Abkühlung, die es hier gibt.
- Beet, Baum, Hütte und Möbel verschoben und gedreht, auch am Rand, an der Mauer und unter dem Dach.
- Figur anpassen, Hütte umbauen, Weltkarte, Gartenbuch, Samentüten, „Darstellung“ im abstrakten Modus.

**Durchspielen.** Ein ganzes Jahr in „Gärtnern“ und eins beim Zuschauen, dazu das Tutorial von Anfang bis Ende, Neuladen mitten im Bau, Landerweiterung, Wechsel in eine andere Region und zurück.
- Alles Neue **mit echten Klicks zu Ende** führen, am Rechner und am Handy: finden, bauen, fertig werden lassen, benutzen, Ziel erreichen, neu laden, ins zweite Jahr mitnehmen. Ein Rechentest ersetzt das nicht.
- Probespieler laufen lassen: `cd tests && npx playwright test probespiel.spec.js -g <k>:`. Er baut alles, sät alles und muss jedes Ziel erreichen. Er klickt nicht: Neue Bauteile zusätzlich einmal mit echten Klicks zu Ende spielen.
- Was erst ab Jahr 2 geht (Tiere, Erweiterung), auch spielen.

**Protokoll.** Im Steckbrief steht am Ende: was gespielt wurde (Gerät, Tage, Stufe), was gefunden und behoben wurde, was **nicht** geprüft ist. Ohne Protokoll keine Veröffentlichung.

**Rechnen.** Ernte je Quadratmeter, Wasser, Reifezeiten und Schäden mit dem Dossier vergleichen. Unmögliches darf nicht gelingen (Oliven im Schnee), Übliches muss gelingen.

**Sprache.** Alle Sprüche am Stück lesen: Grammatik, Ton, Zeichensatz, kein Deutsch, kein Klischee. Bei Schriften von rechts nach links Sprechblase und Umbruch ansehen.

**Liste der bekannten Fehler** unten abhaken. Dann alle Mängel beheben und die Abnahme ganz wiederholen, bis ein Durchgang nichts Neues mehr findet.

## Phase 7: Veröffentlichen
Nach `AGENTS.md`: `wip: false`, Weltkarte `gebaut`, Bau, `check-regions.js`, `region-schema.js --doc`, `region-db.js --embed`, einmal die volle Testreihe, alte Spielstände laden, `info.json` mit neuer Version. Roadmap, README dieser Mappe und `docs/modell.md` nachziehen. David bekommt drei bis fünf Bilder, die Liste der Entscheidungen, alles Geschätzte und offene Punkte in wenigen Sätzen.

## Bekannte Fehler
Alle sind bei Ligurien, Japan, Island oder New York vorgekommen und wurden später von Hand behoben.

| Was schiefging | Was daraus folgt |
|---|---|
| Garten stürzte beim Laden ab, weil einer Pflanze die Draufsicht fehlte | jeden Katalogeintrag wirklich zeichnen lassen |
| Hecken wurden nach dem Neuladen zur Wildhecke, alte Gärten luden nicht mehr | alles Neue einmal bauen, speichern, neu laden |
| Das Paket war da, die Weltkarte zeigte „geplant“ | Verdrahtung mit `region-stand.js` prüfen |
| Absturz nur in dieser Region: ein Name wurde benutzt, bevor seine Datei geladen war | frisch **und** mit gespeichertem Garten starten |
| Figur sprach in Ligurien und Japan deutsch | Sprüche nur aus dem Paket, auch bei Bau, Tieren und Aufgaben |
| Wiese wurde gemäht, wo es keinen Rasen gibt | jeden Handgriff fragen: Gibt es das hier überhaupt? |
| Startkamera blickte auf die Rückwand des Hauses | `view.az` am Bild festlegen |
| Hütte, Möbel und Kompost sahen aus wie in Süddeutschland, nur umgefärbt | eigene Form, nicht nur eigene Farbe |
| Hütte und Zaun zweimal neu gebaut, weil der Entwurf nicht zur Gegend passte | Grundriss vorher zur Wahl stellen, mit echten Vorbildern |
| Terrasse war nur Kulisse und wurde später zur Mechanik umgebaut | was man sieht, soll man benutzen können |
| Neue Vögel flogen als weiße Rechtecke oder grell pink (in Ligurien monatelang unbemerkt) | an Bildern auch die kleinen Dinge groß ansehen; `check-regions.js` findet jetzt unbekannte Farbrollen |
| Bach lag am äußersten Rand des Grundstücks | Gelände so legen, dass es dahinter weitergeht |
| Startgarten zu voll oder karg | Platz lassen, aber etwas zum Ernten haben |
| Erde wirkte wie ein Schachbrett, Haus zu groß und zu dunkel | in Sonne, Regen, Abend und Winter ansehen |
| Hüte saßen falsch auf der Glatze, Kinnriemen störte | Kleidung auf allen Köpfen ansehen |
| Vorschau im Baukasten leer oder abgeschnitten (Veranda) | jedes Fenster öffnen, das Regionales zeigt |
| Bank an der Hauswand nicht antippbar, Tisch schwebte auf der Terrasse | Möbel auf jeder Bodenhöhe aufstellen und antippen |
| Zitrone blühte im Januar | Reife- und Blühzeiten gegen das Dossier halten |
| Südisland wirkte in den Farben nicht eigenständig, und im Dezember war es taghell | Boden, Himmel und Rahmen neben die anderen Regionen legen; nördlich von 60° `scene.uhr` und `scene.nacht` setzen |
| Rot stand überall für Rot, auch ohne Rot in der Palette | Oberfläche nur über Rollen, `farben.ui` am Bild prüfen |
| Nur am Handy oder nur am Rechner geprüft | immer beides |
| Möbel ragten über Kanten und durchs Dach, der Tisch passte nicht vor die Bank | echte Umrisse, jedes Möbel an Kante, Wand und Dach stellen |
| Topfbäume blieben im Winter grün, auf dem durchsichtigen Dach lag kein Schnee | jedes Ding in allen vier Jahreszeiten ansehen, auch Töpfe und Dächer |
| Schneemann und wilder Gast erschienen in einem Garten unter Glas | bei jeder Funktion fragen: Was passiert drinnen, auf Terrassen, ohne Winter? |
| Neue Funktionen fehlten in einer Region | Neues ist erst fertig, wenn alle Regionen einen eigenen Wert haben |
| Island: Alle Prüfungen grün und veröffentlicht, aber das Glashaus sah aus wie Draht und der Hof war leer | Bilderbögen neben alle fertigen Regionen legen, vor dem Veröffentlichen |
| Island: Hydroponik wurde nie fertig, Säen stürzte ab, fünf Ziele waren unerreichbar | alles Neue mit echten Klicks zu Ende spielen |
| Island: Hydroponik mit Unkraut, Schnecken und Gießaufgaben; „Kürbisse reifen“ im Zeitstreifen | Neues gegen alte Regeln prüfen; Beetregel in `FORM[…].ohne`; `momente` sind je Region Pflicht |
| Island: Haus am Gewächshaus ohne Nutzen gebaut und wieder entfernt | zu jedem Bauteil ein Satz, was man damit tut |
| Island: Zweiter Stromkreis war da, aber dort nicht zu sehen, wo das Licht knapp wurde | Hilfe am Ort des Problems |
| Island: Stall ließ sich über den Brotplatz bauen | alles, was fest steht, sperrt seinen Platz |
| Island: Startgarten hatte Maße neben dem Raster | halbe Meter, prüft `region-schema.js` |
| Ligurien: Salat vom Januar trug nie, weil die Rechnung erst Mitte März begann | `startTag` vor das erste Säfenster legen, prüft der Probespieler |
| Japan: Ziel „Stark in den Frühling“ war mit kleinen Völkern nicht zu schaffen | jedes Ziel vom Probespieler erreichen lassen |
| New York: Pfirsich und Maulbeere reiften Ende Oktober | `h` einer Obstsorte sind Tage nach der Blüte, kein Kalendertag; `bloom` gilt für Süddeutschland, das Klima verschiebt es. Blüte und Reife am laufenden Spiel ablesen |
| New York: Beetkanten waren im Paket angegeben, aber nie zu sehen (Ligurien auch) | jedes Feld des Startgartens nach Speichern und Laden im Bild suchen |
| New York: Rasenregner, Schuppentür und Nisthilfe in einer Baulücke von 1973 | feste Texte im Kern mit der Zeit- und Ortsbrille lesen, Wörter über `labels` ersetzen |
| New York: Kapitel hingen an Jahreszeiten, die Geschichte begann in der Mitte | bei einer Geschichte `kapitelFolge` setzen |
| New York: Wunsch der Nachbarn stand nur in einer Meldung, die gleich überschrieben wurde | was offen ist, steht auch unter „Aufgaben“ |
| New York: alle Passanten im selben gelben Regenmantel | wo mehrere Leute im Bild sind, alle Wetterlagen ansehen, auch Regen und Schnee |
| New York: Star als Nützling, dort ist er eine eingeschleppte Plage | Rolle jedes Tiers für dieses Land prüfen, nicht aus Europa übernehmen |
| New York: Beim Zuschauen blieb der Schutt liegen, je schneller die Zeit lief | eine Jahreshälfte „Zuschauen“ und „Mithilfe“ auf „Schnell“ laufen lassen und den Garten danach ansehen |
