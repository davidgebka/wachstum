# Ablauf: eine neue Region in einem Zug

Auftrag von David in einem Satz: **„Baue die Region X nach `docs/regionen/ABLAUF.md`.“** Danach gibt es eine Fragerunde, ein erstes Bild, dann arbeitet der Agent allein bis zur geprüften Region, und am Ende spielt David sie. Was gilt, steht im [Regelwerk](REGELWERK.md); hier steht die Reihenfolge und wann etwas gut genug ist.

## Maßstab
Eine Region ist erst fertig, wenn sie neben allen fertigen nicht abfällt:

- **Tiefe:** `node tools/region-stand.js <k>` vergleicht Zahl für Zahl. Das ist die Untergrenze, kein Beweis: Island hatte dort „0 offen“ und sah trotzdem unfertig aus.
- **Bild:** neben den Bilderbögen der anderen ruhig, ohne leere Flächen, mit lebendigem Boden und schönem Abend; ohne Beschriftung sofort zu erkennen.
- **Eigenes Spielgefühl:** mindestens eine Mechanik, die man nur hier erlebt, und ein Zweck der Ernte (Regel 17). Neue Farben und Wörter allein sind keine Region.
- **Nichts Geliehenes:** kein Süd-Bild, kein Süd-Wort, kein deutscher Satz der Figur.
- **Nichts fällt zurück:** Was in einer Region gut ankommt (Rezepte zum Nachkochen, Nachbarn, Zweck), hat die neue auch, oder der Steckbrief sagt, warum nicht. Bringt die neue etwas Gutes mit, gilt das umgekehrt für die alten.

## Überblick

| Phase | Weiter, wenn |
|---|---|
| 0 Lesen | Regelwerk, Stil-Dokumente, Dossier, [Kultur-Dossier](../referenz/gartenkultur.txt) mit [Hinweisen](../referenz/README.md) und zwei fertige Pakete ganz gelesen |
| 1 Nachforschen | kein Pflichtfeld ohne Quelle, begründete Schätzung oder Frage |
| 2 Steckbrief und Fragen | Antworten da, Entscheidungen eingetragen |
| 2b Erstes Bild | David hat es bestätigt oder es ist einmal nachgebessert |
| 3 Mechanik | Süd-Vergleichsstand gleich, andere Regionen unverändert |
| 4 Kataloge | `check-regions.js` grün |
| 5 Paket (`wip: true`) | `region-stand.js` ohne „FEHLT“ |
| 6 Selbstabnahme | ein ganzer Durchgang ohne neuen Mangel, Protokoll im Steckbrief |
| 7 Veröffentlichen | volle Testreihe und alte Spielstände grün |
| 8 David spielt | alle Funde behoben, jeder ist eine Prüfung oder steht unten in der Liste |

Nach jeder Phase ein Commit auf dem Arbeitszweig und eine Zeile „Stand“ im Steckbrief, damit ein anderer Agent weitermachen kann.

## Phase 1: Nachforschen
Das Dossier ist eine ungeprüfte Rohfassung ([README](README.md)). Jede Quelle kommt hinein, Schätzungen heißen „geschätzt“ und stehen später in `docs/modell.md`.

- **Klima** vom Wetterdienst des Landes, Mittel 1991–2020, mindestens drei Standorte. Verdunstung und Feuchte aus Open-Meteo (ERA5), Solarwerte aus PVGIS; beide begrenzen Abrufe, also früh holen und gleich eintragen.
- **Kulturen:** Saat, Pflanzung, Ernte, Abstand, Ertrag, Temperaturgrenzen aus Beratungsstellen des Landes, nie aus einem einzelnen Jahr. Vögel, Tiere, Unkraut und Schädlinge, die dort in Gärten wirklich häufig sind, jeweils mit ihrer Rolle in diesem Land (der Star ist in New York eine eingeschleppte Plage).
- **Gartenkultur:** Wozu ist der Garten da, für wen, wer arbeitet darin? Welche Feste, Bräuche und Pflanzen mit Bedeutung? Was gilt als schön? Zwei bis vier Antworten müssen im Spiel zu sehen oder zu tun sein. Heikles kommt in die Fragerunde.
- **Zeit:** für jedes Ding fragen, ob es das damals **dort** gab, auch für alles, was der Kern von sich aus anbietet (Regel 5). Das Dossier bekommt eine Liste „gab es dort noch nicht“ mit Quellen.
- **Sprache:** Gibt es für sie wenig Quellen (Nahuatl, Māori, Aymara), zuerst belegte Sätze und Wörterbücher sammeln. Was sich nicht prüfen lässt, kommt in die Fragerunde, nicht ungeprüft ins Spiel.
- **Rezepte:** 22 bis 26 Gerichte der Gegend und Zeit, die fast nur nehmen, was im Garten wächst. Zu jedem Zutaten mit Mengen für vier Personen, Schritte und Quelle, geprüft an mindestens einer verlässlichen Seite aus der Region und in eigenen Worten geschrieben. Spielt der Garten in alter Zeit, belegt eine historische Quelle, dass es Gericht und Zutaten gab, und eine heutige Küche der Gegend liefert Mengen und Schritte. Gefährliches steht im Schritt: rohe Bohnen, bittere Kürbisse, Honig für Säuglinge, Sammeln, Einmachen.

## Phase 2: Steckbrief und Fragerunde
Der **Steckbrief** ist der erste Abschnitt im Dossier: Idee in zwei Sätzen · Ort, Zeit, Standorte · Grundriss mit Maßen · was es hier **nicht** gibt und was an seine Stelle tritt · die eigene Mechanik mit Regeln und Folgen · Zweck der Ernte · zu jedem Bauteil ein Satz, was man damit tut (fehlt er, fällt das Teil weg) · welche üblichen Aufgaben und Texte **nicht** gelten · Pflanzen, Bäume, Tiere · Gartenkultur mit Ort im Spiel · Pause, Klang, Farben, Rezepte · Entscheidungen · Stand.

**Eine Fragerunde, ganz am Anfang, so viele Fragen wie nützlich.** David beantwortet lieber zwanzig gute Fragen vorher als eine mitten im Bau. Vorher den Entwurf einmal ganz durchdenken: jedes Feld des Schemas, jeden Katalog, jeden Punkt der Selbstabnahme. Nützlich ist eine Frage, wenn die Antwort das Ergebnis sichtbar ändert und sich weder nachschlagen lässt noch schon entschieden ist. Jede nennt zwei bis vier Möglichkeiten, eine Empfehlung und die Folge; „wie empfohlen“ genügt als Antwort. Was man sehen muss (Grundriss, Haus, Farben), bekommt eine Skizze. Nur wenn eine Antwort den Entwurf umwirft, folgt sofort eine zweite kurze Runde.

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

Die Antworten kommen in den Steckbrief.

**2b, das erste Bild:** Gelände, Haus, Wege und Beete stehen grob im Spiel, in den Farben der Region. David bekommt ein Bild vom Rechner und eins vom Handy mit der Frage, ob Form und Stimmung stimmen und ob etwas überflüssig ist. Bis zur Antwort geht es mit der Mechanik weiter, nicht mit den Bauten.

**Danach selbst entscheiden:** Arten, Namen, Wortlaut, Zahlen, Formen, Reihenfolge. Im Zweifel gilt, was zu Zeit und Gegend passt, dann was mehr zu tun gibt, dann was einfacher ist. Wahlen mit Folgen kommen unter „Entscheidungen“. Fehlt eine Quelle, wird geschätzt und markiert.

**Nur dann anhalten:** Eine Antwort Davids lässt sich nicht umsetzen, der Süd-Vergleichsstand müsste sich ändern, gespeicherte Gärten könnten Schaden nehmen, oder etwas ist kulturell heikel und keine Quelle hilft.

## Phase 3: Mechanik
- Erst die Regel ohne Region formulieren („Boden in Ebenen“, „Klima unter Dach“), dann als Feld ins Schema, dann rechnen, dann zeichnen. Zahlen und Quellen nach `docs/modell.md`.
- Vorhandenes nutzen: Klima unter Glas (`28h-huelle.js`), Wasserquellen (`REG.water`), Ebenen und Wasserlauf (`29-gelaende.js`), wilde Gäste (`WILDART`), Haltbarmachen (`REG.haltbar`), Winter und Wasser (`91d-winter-wasser.js`), Nachbarn und Straße (`28t-`, `67s-`), Zweck (`28ta-zweck.js`). Garten unter Glas: `gelaende.innen`; `wxNow` gilt drinnen, `wxNow.aus` draußen.
- Jede Mechanik braucht alles davon: Wirkung in der Rechnung, Bild im Garten, Handgriff mit Aufgabe, Verhalten in allen vier Stufen, Erklärung, Eintrag im Gartenbuch, Speichern und Laden, einen Rechentest.
- **Jede wichtige Arbeit sieht man an der Figur:** Werkzeug in der Hand, Weg, Ergebnis. Nichts verschwindet oder entsteht von selbst (in New York war der Schutt weg, ohne dass jemand eine Schubkarre schob).
- **Neues gegen alte Regeln:** gießen, düngen, jäten, mulchen, Schnecken, Frost, Regen, Lager, Aufgaben, Wochenplan, Gartenbuch, Zeitstreifen, Festtage. Was nicht gilt, abschalten und testen.
- **Hilfe am Ort des Problems:** Was einen Mangel löst, wird dort angeboten, wo er auffällt, und was offen ist, steht unter „Aufgaben“, nicht nur in einer Meldung.

## Phase 4: Kataloge
Eine neue Pflanze, ein Baum, eine Hecke, ein Vogel oder ein Möbel steht **an einer Stelle**: als Eintrag in `NEU` in `00-neu-<region>.js` (Aufbau: `00-katalog.js`, Vorlage: `NEUES` in `tests/pruefregionen.js`). Was Pflicht ist, prüft `check-regions.js`.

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

Was `region-stand.js` unter „4. Stellen“ nennt, einzeln durchgehen: Dort kennt der Code andere Regionen, die neue nicht, und zeigt still das Bild von Süddeutschland.

## Phase 5: Paket
- Reihenfolge: Rahmen und Standort, Startgarten und Kamera, Farben, Bauten, Pflanzen, Tiere, Figur, Pause, Klang, Sprache, Rezepte, Ziele.
- **Sprache:** Jeder Spruch wird in der Landessprache **gedacht**, nicht übersetzt: kurz, warm, wie jemand im Garten vor sich hin spricht. Zwei bis vier Fassungen je Anlass.
- **Ziele und Kapitel** folgen dem Jahr dieser Region, nicht vier europäischen Jahreszeiten; bei einer Geschichte `kapitelFolge`. Feste und die Geschichte in vier Kapiteln nach Regel 19 im Regelwerk (Vorlage: New York).
- **Einführung** in drei Schritten: Wo bin ich, was ist hier anders, was mache ich zuerst.
- Pflanzen, die nur hier wachsen, bekommen in allen anderen Regionen einen Eintrag in `gaeste`.

## Phase 6: Selbstabnahme
**Zuerst die Automaten,** sie finden, was man übersieht. Solange das Paket `wip: true` hat, laufen die Spieltests nur mit `BAU=<k>` davor auch dafür (`cd tests && BAU=<k> npx playwright test knoepfe probespiel -g <k>`), danach von selbst:

| Prüfung | Fängt ab |
|---|---|
| `node tests/check-regions.js` | fehlende und geerbte Felder, Zeitregel, Rezepte ohne Anleitung oder Quelle, unbekannte Farben und Arten, deutsche Sprüche, Regionsnamen im Kern, Startgarten neben dem Raster |
| `probespiel.spec.js -g <k>:` | nicht baubar, nicht säbar, kein Ertrag, unerreichbare Ziele, Klang |
| `knoepfe.spec.js` | Knöpfe, die nichts tun oder abstürzen: drückt jeden Knopf in jedem Fenster und an jedem Ding |
| `neue-regionen.spec.js`, `regionen.spec.js` | Absturz beim Start, übers Jahr, beim Speichern und Laden; Zeichnen mit echter Grafik |

**Ansehen.** `node tools/region-bilder.js <k> --nach <Ordner>` macht neun Bilderbögen. Jeden öffnen und neben die aller fertigen Regionen legen, auch die kleinen Dinge groß. Dazu von Hand: Handy hoch und quer, Tablet; Abend, Nacht, Regen, Winter und das besondere Wetter; Pause an jedem Sitzplatz; Regenkleidung und Badesachen; wilder Gast; Möbel an Kante, Wand und Dach, verschoben und gedreht.

**In Bewegung ansehen.** Standbilder zeigen das nicht: Alles, was sich bewegt (Figur, Nachbarn, Passanten, Tiere, Fahrzeuge, Roboter), eine Weile laufen lassen, aus allen vier Richtungen, bei Tempo „Spielen“ und „Schnell“. Schaut es dahin, wohin es geht? Steckt es in etwas? In New York liefen Leute rückwärts, und eine Frau stand im Auto.

**Die ersten zehn Minuten** eines neuen Spielstands am Handy, mit Gärtner-Stufen: höchstens ein Hinweis auf einmal, und immer ist klar, was als Nächstes kommt.

**Durchspielen.** Ein Jahr „Gärtnern“, ein halbes „Zuschauen“ und „Mithilfe“ auf „Schnell“, dann den Garten ansehen: Blieb Arbeit liegen? Alles Neue mit echten Klicks zu Ende führen, am Rechner und am Handy: finden, bauen, benutzen, Ziel erreichen, neu laden, ins zweite Jahr mitnehmen. Dazu Tutorial, Neuladen mitten im Bau, neues Land, Wechsel in eine andere Region und zurück.

**Lesen und rechnen.** Alle Sprüche am Stück: Grammatik, Ton, Zeichensatz, kein Klischee. Feste Texte des Kerns mit der Zeit- und Ortsbrille (Wörter über `labels` ersetzen). Ernte, Wasser, Blüte und Reife am laufenden Spiel gegen das Dossier halten; Unmögliches darf nicht gelingen, Übliches muss.

**Liste unten abhaken,** Mängel beheben, Abnahme wiederholen, bis ein Durchgang nichts Neues findet. **Protokoll** im Steckbrief: was gespielt wurde (Gerät, Tage, Stufe), was gefunden, was **nicht** geprüft ist. Ohne Protokoll keine Veröffentlichung.

## Phase 7: Veröffentlichen
Nach `AGENTS.md`: `wip: false`, Weltkarte `gebaut`, Bau, Prüfungen, `region-schema.js --doc`, `region-db.js --embed`, volle Testreihe, alte Spielstände laden, `info.json`. Roadmap, README dieser Mappe, Übersicht im Regelwerk (Abschnitt 4) und `docs/modell.md` nachziehen. David bekommt drei bis fünf Bilder, die Entscheidungen, alles Geschätzte und offene Punkte in wenigen Sätzen.

## Phase 8: David spielt
Fest eingeplant: New York brauchte nach der Veröffentlichung noch mehrere Runden. Erst danach heißt die Region fertig, und erst dann beginnt die nächste. Zu jedem Fund drei Schritte:
1. beheben und fragen, ob es die anderen Regionen auch trifft,
2. wenn es geht, eine automatische Prüfung schreiben, die ihn gefunden hätte,
3. nur wenn das nicht geht, eine Zeile in die Liste unten.

## Bekannte Fehler, die nur ein Auge findet
Alle sind vorgekommen. Was eine Prüfung abfängt, steht hier nicht mehr.

| Worauf achten | Was schiefging |
|---|---|
| **Form** | Hütte, Möbel und Kompost nur umgefärbt; Glashaus wie aus Draht, leerer Hof; Haus zu groß und zu dunkel; Erde wie ein Schachbrett |
| **Gelände** | Startkamera auf der Rückwand; Bach am äußersten Rand; Terrasse nur Kulisse; Startgarten zu voll oder karg |
| **Maße** | Möbel ragten über Kanten und durchs Dach; Tisch schwebte; Bank an der Wand nicht antippbar; Stall über dem Brotplatz |
| **Jahr und Wetter** | Topfbäume im Winter grün, kein Schnee auf dem Glasdach; Schneemann und wilder Gast unter Glas; im Dezember taghell (nördlich von 60° `scene.uhr` und `scene.nacht`) |
| **Reifezeiten** | Zitrone blühte im Januar, Pfirsich reifte Ende Oktober: `h` sind Tage nach der Blüte, `bloom` gilt für Süddeutschland |
| **Leute** | alle im selben gelben Regenmantel; Hüte falsch auf der Glatze, störender Kinnriemen |
| **Farben** | Region nicht eigenständig genug; Rot ohne Rot in der Palette (`farben.ui` am Bild prüfen) |
| **Angaben ohne Wirkung** | Beetkanten standen im Paket, waren aber nie zu sehen: jedes Feld des Startgartens nach dem Neuladen im Bild suchen |
| **Ort und Zeit** | Rasenregner und Schuppentür in einer Baulücke von 1970; Unkraut und Gießaufgaben in der Hydroponik |
| **Nutzen** | Haus am Gewächshaus gebaut und wieder entfernt; zweiter Stromkreis dort nicht zu sehen, wo das Licht knapp wurde |

## Festgelegte Entscheidungen für die nächsten Regionen (26.12.)
- **Regel 19 im Schema Pflicht:** Jede spielbare Region (`wip: false`) braucht mindestens 4 `feste` (davon ≥ 2 `bau`, ≥ 2 `gross`) und eine 4-teilige `geschichte` (`tools/region-schema.js`).
- **Strenge Zeitprüfung:** `chr.def`, `chr.hats` und alle nicht-zeitlosen `gesten` (außer `look`, `scrape`, `stretch`, `ferne`) brauchen einen belegten Eintrag in `ZEIT` für `welt` und `jahr`.
- **Speichern, Laden und Leistung:** Jede neue Region muss im `probespiel` mit ihren eigenen Mechaniken speichern und neu laden können; die Platzsuche für Wasserbehälter bleibt unter einer Sekunde (`wasser.spec.js`).
- **Kein hartes `st.year` / keine fremden Pflanzen in Kerntexten:** `tests/check-regions.js` prüft `jahrT(st.year)` in UI-Texten; Phase 6 prüft Ökologie- und Bestäubertexte auf fremde Pflanzen.
- **Neue Mechaniken nur als optionale Schema-Felder:** bestehende Regionen werden beim Bau einer neuen nicht zwangsweise umgebaut.
- **Klima:** nach bestem Wissen geschätzt (Basis heute, E11), Abweichungen und Schätzungen stehen in `docs/modell.md`.
- **Ortsvorgaben:** **Levante** = `an-Nabk`; **Aotearoa** = nach bestem Wissen (streng vorkolonial 1660, offenes te-reo-Māori-Lektorat deutlich markiert).

