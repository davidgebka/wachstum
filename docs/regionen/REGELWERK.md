# Regelwerk: global oder regional (F1, #28)

Verbindlich für alle, die eine Region anlegen oder ändern. Wie man dabei vorgeht, steht in [ABLAUF.md](ABLAUF.md). Das Schema dazu steht in `tools/region-schema.js`; `node tests/check-regions.js` prüft jedes Paket dagegen.

## 1. Drei Schichten

| Schicht | Was dazu gehört | Wo es steht |
|---|---|---|
| **Globale Mechanik** – überall gleich | Wasserhaushalt, Nährstoffe, Kompost, Unkraut, Rasenwachstum, Strom, Ranken, Wachstum und Ertrag, Obstbäume, Krankheiten, Platzregeln, Bedienung | Dateien `20-` bis `49-`; sie fragen Felder und Schalter, **nie** den Namen einer Region (`REGK`) |
| **Regionaler Inhalt** – jede Region füllt ihn selbst | Farben, Hütte, Regenspeicher, Kompost-Variante, Pause, Pflanzen und Saatfenster, Vögel und Tiere, Kleidung, Namen, Klang, Sprechblasen, Rezepte, Ziele | Paket `prototype/src/js/15-region-<k>.js` |
| **Regionale Schalter und Profile** – stellen die Mechanik ein | `can` (Rasen, Strom, Wasserhahn), `water`, `waterCap`, `roofCatch`, Gelände in `gelaende`, Startkamera `view`, Grundstück und Startgarten `g0`, Regeln `start` | Paket, Abfrage der Schalter über `regCan('lawn')`, `regCan('power')`, `regCan('tap')` |

**Im Zweifel:** Rechnet es etwas aus, ist es global. Kann man es sehen, hören oder lesen, ist es regional. Hängt beides zusammen, bekommt die Mechanik eine Zahl oder einen Schalter aus dem Paket.

## 2. Regeln

1. **Kataloge sind global, die Auswahl ist regional.** Kulturen, Obstarten, Vögel, Felle, Geräusche und Pausenbilder stehen je einmal im Katalog. Das Paket nennt nur Schlüssel. Fehlt etwas, kommt es zuerst in den Katalog.
2. **Nichts still erben.** Ein Paket beginnt mit `...S` (Süddeutschland). Felder mit „eigener Wert“ in der Tabelle müssen überschrieben werden, sonst meldet der Validator einen Fehler.
3. **Neue Felder zuerst ins Schema.** Unbekannte Felder sind ein Fehler, so fallen Tippfehler auf. Danach `node tools/region-schema.js --doc`.
4. **Sprache:** Oberfläche, Menüs und Tooltips sind deutsch. Alles, was die Figur sagt, kommt aus `say`, `moodLine`, `treeMoodLine`, `treeSay`, `bedSay` und `pause.sprueche` und ist in der Landessprache.
5. **Zeit (E10, E33):** Ort **und** Zeit bestimmen, was es gibt, und zwar bei allem: Pflanzen und Sorten, Tiere, Geräte, Baustoffe, Möbel, Kleidung, Rezepte, Musik, Sprüche, Handgriffe. Keine Tomaten im Mittelalter der Alten Welt, keine Folie vor dem Kunststoff, keine Solarmodule in den 1980ern.
   - **Immer Ort und Jahr zusammen.** Jede Region hat ein Jahr und eine Weltgegend, jedes zeitgebundene Ding ein „gibt es ab“ **je Weltgegend**, nicht eine Zahl für die ganze Welt. Um 1500 gab es Tomaten in Mexiko, aber nicht in der Levante.
   - **Fehlt der Eintrag** für die Weltgegend, gilt das Ding dort als „gab es nicht“, und die Prüfung meldet die Lücke. Technik darf eine Zahl für alle haben, mit Ausnahmen je Weltgegend.
   - **Der einzelne Garten geht vor:** Auch was es in der Gegend gab, kann im Garten fehlen (Ligurien: kein Strom auf der Terrasse). Das regeln die Schalter des Pakets (`can`, `strom`).
   - **Maßstab ist die Technik, nicht der Handel (E36):** Es zählt, ob man das Ding damals dort hätte bauen oder haben können. Gartenideen aus reiner Handarbeit (Kräuterspirale, Wurmkiste) gelten ab 1950 (`MODERN`), damit alte Regionen alt bleiben. Echte Techniksprünge (Solar, Roboter, Folie) behalten ihr Jahr.
   - **„Gab es“ heißt nicht „war üblich“.** Die Regel schließt nur das Unmögliche aus; was typisch ist, entscheidet das Dossier. Jahreszahlen brauchen eine Quelle.
   - Was nicht in Zeit und Ort passt, erscheint dort **gar nicht**, auch nicht gesperrt oder als Freischaltung aus einer anderen Region.
   - **Ausnahme Spaß:** Reine Zugaben ohne Einfluss auf Ernte und Ziele (etwa ein Kleidungsstück) dürfen aus der Zeit fallen, wenn der Spieler sie selbst wählt. Sie gehören nie zum Start, und die Figur nimmt sie nicht von allein.
6. **Farben:** `ownLook: true` und das Feld `farben`: 8 bis 12 Namen aus dem globalen Farbtopf `STYLE.topf`, überlappend mit anderen Regionen, aber mit eigenem Hintergrund und eigenen Leitfarben. Feste Farbwerte im Paket kommen nur aus dem Topf. Die Wahl in „Darstellung“ geht trotzdem vor.
7. **Süddeutschland ist die Basis.** Seine Werte ändern sich nicht nebenbei (`tests/vergleich-sued.json`). `LOCS` wird nie umsortiert.
8. **Namen:** Keine echten Personen, keine Klischees. Anspielungen (z. B. Ghibli bei Tieren in Japan) bleiben leise.
9. **Klima (E11):** Immer das heutige, auch in alten Zeiten. Die Zeit wirkt über Technik und Ausstattung.
10. **Echte Maße (E22):** 1 Einheit = 1 m, die Figur misst 1,70 m. Alte Gärten laden immer weiter.
11. **Pflanzen (E19)** entwickeln sich biologisch stimmig vom Keimblatt bis zur Reife. Jede Region bringt ihre beliebtesten Pflanzen mit (I14, insgesamt etwa 100) und eigene Schädlinge statt überall derselben Rollen (I16).
12. **Tiere (E5):** Haustier, Besuchstiere, Nutztiere und wilde Gäste kommen aus dem Paket. Was es dort nicht gab, fehlt (Aotearoa um 1700: keine Honigbienen). Kein Tier stirbt.
13. **Eigene Dinge, eigene Form (E18):** Hütte, Möbel, Werkzeug, Kompost und Vogelscheuche unterscheiden sich in der Form, nicht nur in Farbe und Namen. Was eine Region mitbringt, ist in den anderen später freischaltbar, sofern es in deren Zeit passt (Regel 5).
14. **Sprache ohne Übersetzung (E7, E9):** Der Agent prüft Grammatik und Ton selbst. Namen in der Landessprache tragen eine kleine deutsche Bedeutung (`beetDe`).
15. **Weltkarte (E8):** Alle geplanten Regionen stehen darauf, benannt in der Landessprache; anklickbar erst, wenn gebaut.
16. **Jede neue Funktion** bekommt in jeder spielbaren Region einen eigenen, passenden Wert, bevor sie erscheint.

17. **Zweck der Ernte (E35):** Jeder Garten hat ein **Ziel**, ein **Maß** dafür und eine **Grenze**, die man überwinden kann (New York: den Block satt machen, Teller im Jahr, Platz und Gäste am Tisch; Süddeutschland: alte Sorten weitergeben, Gärten im Ort, Platz und Mischung; Ligurien: verfallene Terrassen retten, Meter Mauer, Steine und Helfer; Tōhoku: mit eigenem Essen durch den Winter, Wintertage, Platz für Vorrat; Südisland: frische Kisten in der dunklen Zeit, Kisten je 100 kWh, Lampenstunden). Ein Zweck trägt sich in `ZWECK` ein (`28ta-zweck.js`), der übrige Code fragt nur dort. Sachangaben sind belegt, Quellen in `modell.md`. Kein Geld. Fehlt etwas, geht es langsamer, nie geht etwas verloren.

**Gärtner-Stufen:** Was einen Ort ausmacht (Schutt, Glashaus, seine Technik), ist dort nie gesperrt (`eigen` in `NEUES`, `12d-stufen.js`). Jedes Paket braucht genug Ziele, die ohne höhere Stufe gehen; `tests/stufen.spec.js` prüft das für jede Region.

### Startgärten (`g0`, gewürfelt nach `start`)
- Alle Beete sind vom Weg aus erreichbar, und nichts Hohes steht südlich der Beete.
- Schuppen, Kompost, Bäume und Beete überschneiden sich nicht; der Kompost steht im Halbschatten oder am Rand.
- Gelände (`gelaende`): kein Beet, Baum oder Kompost liegt auf einer Terrassenkante, auf der Veranda oder im Bach; Treppe, Trittsteine und Brücke bleiben frei (`gelBeet`, `gelSperre` in `29-gelaende.js`).
- Mindestens ein Sitzplatz, mindestens zwei Beete, mindestens ein Baum.
- Der Startgarten zeigt in den ersten Wochen etwas zum Ernten oder Tun.
- Die Tests behalten ihren festen Garten.

## 3. Neue Region anlegen

Ablauf, Fragerunde, Kataloge und Selbstabnahme stehen in [ABLAUF.md](ABLAUF.md). Den Stand zeigt `node tools/region-stand.js <k>`, den Vergleich aller Regionen `node tools/region-db.js --matrix`.

## 4. Felder des Pakets

<!-- SCHEMA ANFANG (erzeugt mit node tools/region-schema.js --doc, nicht von Hand ändern) -->
### Rahmen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `n` | immer | Name der Region auf Deutsch, nie ein Land oder eine Stadt; gleich `de` auf der Weltkarte (`WELT_REG`), dort stehen auch `local` (Landessprache) und `land` |
| `wip` | freiwillig | `true` = im Bau, in keinem Menü wählbar; erst auf `false`, wenn der Validator grün ist |
| `gardenName` | ja, eigener Wert | Name des Startgartens |
| `loc0` | immer | Standort des Startgartens (Schlüssel aus `LOCS`) |
| `startTag` | freiwillig | Erster Tag der Rechnung im Jahr, Standard 75 (Mitte März). Er darf höchstens fünf Tage nach dem ersten Säfenster (`win`) liegen, sonst wächst die frühe Saat nicht |
| `treibhaus` | freiwillig | Beheiztes Glashaus (`29t-treibhaus.js`, braucht `gelaende.innen`): `waerme` = Einheiten heißes Wasser am Tag und Anfangsverteilung auf Luft, Boden und heißen Topf, `lampen` = Lampenstunden am Tag für alle Beete und Stufe neuer Beete, `licht` = Licht unter Glas in mol je m² und Tag je Monat; `anbau` = Pflanztage je Kultur im Startgarten, auch vor Jahresbeginn; `ausfall`, `rinne`, `arm`, `topf` schalten Stromausfall, Hydroponik, Roboterarm und heißen Topf frei |
| `jahrAb` | freiwillig | Monat, in dem das Gartenjahr beginnt: 1 (Standard) oder 7 auf der Südhalbkugel. Alle Tageszahlen im Paket sind Gartentage ab diesem Monat (mit 7 ist Tag 1 der 1. Juli, also Winter); Zwölferlisten (Klima, `pvm`, Vögel `p`) stehen immer von Januar bis Dezember |
| `seas` | freiwillig | Eigene Termine im Kalender (Namen aus `SEASDEF`, `47-jahreszeiten.js`), vor allem Brauch und Regeln. `regenVon` und `regenBis` ersetzen die aus dem Klima gerechnete Regenzeit; `eisVon: 0, eisBis: 0` streicht die Eisheiligen |
| `jahr` | ja, eigener Wert | Jahr, in dem der Garten beginnt (E10, E33): steht in der Datumszeile und entscheidet mit `welt`, was es hier gibt (`ZEIT` in `12a-zeit.js`) |
| `welt` | ja, eigener Wert | Weltgegend für „gibt es ab“ (`WELTGEGEND` in `12a-zeit.js`). Eine neue Weltgegend braucht erst Einträge im Katalog; der Validator nennt die Lücken |
| `intro` | ja, eigener Wert | Einstieg beim ersten Besuch: drei Schritte [Titel, Text], was hier anders ist |

### Schalter
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `can` | ja, darf erben | Schalter: `lawn` Rasen und Mähen, `power` Strom (woher: `strom`), `tap` Wasserhahn als Rückfall. Abfrage nur über `regCan(…)` |
| `grund` | freiwillig | Warum es etwas hier nicht gibt, je ein deutscher Satz; Pflicht für alles, was fehlt (`rasen`, `strom`, `hahn`, `huette`, `kompost`, `speicher`, `baeume`, `hecken`, `katzen`, `tiere`). Steht im Spiel unter „Bauen“ |
| `erweiterung` | ja, eigener Wert | Neues Land ab dem zweiten Gartenjahr: Seite, Breite in Metern und vier Arbeitsabschnitte (`29b-land.js`) |
| `strom` | freiwillig | Woher der Strom kommt: `solar` Module auf dem Dach mit Akku (Standard), `netz` fester Anschluss am Haus. Gar keinen Strom gibt es mit `can.power: false`. Abfrage nur über `stromArt()` |
| `water` | ja, darf erben | Wasserquellen und Gießgeräte mit Wirkungsgrad; `art: bach` oder `hydrant` ersetzt das Leitungswasser als zweite Quelle, `becken` (Liter, offene m²) ist ein Überlaufbecken oberhalb des Speichers |
| `tanks` | ja, darf erben | Regenspeicher von Anfang an (Katalog `TANKART`), der erste steht im Startgarten; alle anderen ab Jahr 2. `[]` = hier gibt es keinen |

### Bauten
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `rankhilfen` | ja, darf erben | Rankhilfen von Anfang an (Katalog `RANKART`); alle anderen ab Jahr 2 |
| `komposte` | ja, darf erben | Kompost-Bauarten von Anfang an (Katalog `KOMPART`), die erste steht im Startgarten; alle anderen ab Jahr 2. `[]` = hier gibt es keinen |

### Figur
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `nachbarn` | freiwillig | Feste Nachbarn (`28t-nachbarn.js`): wer sie sind, ab wie vielen Beeten sie kommen, was sie sich wünschen, was sie nach 1, 3 und 6 Geschenken mitbringen, was sie in der Landessprache sagen |

### Sprache und Ziele
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `tisch` | freiwillig | Tisch am Zaun (`28u-tisch.js`): Zweck der Ernte, Stufen nach Tellern im Jahr. Braucht eine Straße und `kueche` |
| `kisten` | freiwillig | Frische Kisten in der dunklen Zeit als Zweck der Ernte (`28z-kisten.js`): `von`, `bis` erster und letzter Tag, `stufen` [Kisten in einem Winter, wen das versorgt, ein Satz], `spar` Marken in Kisten je 100 kWh, jede bringt mehr Lampenstunden. Braucht `treibhaus` |
| `vorrat` | freiwillig | Mit eigenem Vorrat durch den Winter als Zweck der Ernte (`28y-vorrat.js`): `von`, `bis` erster und letzter Wintertag, `stufen` [Tage, bis wohin das reicht, ein Satz], `platz` Ausbau je Art. Braucht `haltbar` mit `mahl` |
| `mauern` | freiwillig | Verfallene Trockenmauern mit Helfern wieder aufbauen als Zweck der Ernte (`28w-mauern.js`): `stufen` [Meter, was dann wieder steht, ein Satz]. Braucht einen Hang im Norden (`gelaende.mauer.N`) |
| `sorten` | freiwillig | Alte Sorten weitergeben als Zweck der Ernte (`28x-sorten.js`): `liste` mit belegter Herkunft (`her`) und Geschichte (`t`), Quellen in `docs/modell.md`; `d`, `y`, `bl`, `rk` wie in `VAR`; `gaerten` im Ort, was sie suchen (`mag`) und welche Sorte sie zurückgeben (`gibt`); `stufen` [Gärten, wer die Sorten dann kennt, ein Satz] |
| `kueche` | freiwillig | Rezepte zum Nachkochen zu Hause, je Kennung aus `recipes` Zutaten und Schritte für vier Personen |

### Figur
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `passanten` | freiwillig | Was Leute auf dem Bürgersteig sagen, in der Landessprache |

### Bauten
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `schutt` | freiwillig | Schutt im Startgarten (`28s-schutt.js`): Ziegel und Bretter je Karre, Karren am Tag von Hand. Die Haufen stehen in `g0().schutt` |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `feigePacken` | freiwillig | Feigen werden im Winter eingepackt (nur Bild) |

### Sprache und Ziele
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `pacht` | freiwillig | Pachtvertrag als Ziel, sobald Schutt weg, genug Beete da und Nachbarn beschenkt sind (`67t-blockfest.js`) |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `altboden` | freiwillig | Belasteter Boden: Anteil am Ertrag in Bodenbeeten, Schadstoff und Erklärung. Blatt- und Wurzelgemüse zählt dort nicht als Ernte, Hochbeete lösen das |

### Tiere
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `robo` | freiwillig | Roboter, die man hier bauen kann, Schlüssel aus `ROBO` (`28r-roboter.js`), dazu Namensvorschläge. Nur wo Strom und Zeit es hergeben (`ZEIT`, `robo:…`); Regionen der Vergangenheit schreiben `{}` |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `wald` | ja, eigener Wert | Bäume ohne Obst zur Wahl, Schlüssel aus `WALD` (`45b-wald.js`), dazu freiwillig eigener Name und Satz |

### Bauten
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `huelle` | ja, eigener Wert | Frühbeet, Folientunnel und Gewächshaus (`28h-huelle.js`): Farbe des Rahmens, dazu freiwillig eigener Name, Satz, `form` des Hauses (`glas` oder `rohr` mit Folie) und Farbe des Sockels |

### Schalter
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `waterCap` | freiwillig | Fassungsvermögen des Speichers in Litern, sonst nach Ausbau |
| `roofCatch` | freiwillig | Anteil des Dachregens, der im Speicher ankommt |
| `view` | ja, eigener Wert | Startkamera: Blickrichtung mit freier Sicht auf die Beete |
| `g0` | ja, eigener Wert | Startgarten: Grundstücksgröße (`lawn.w/d`), Wege, Beete, Bäume, Kompost, Schuppen, `deko` |
| `veraltet` | freiwillig | Sehr alte Spielstände erkennen, die neu beginnen müssen: `(Garten) => ja/nein` |
| `start` | ja, darf erben | Regeln für erzeugte Startgärten: Spannen für Breite und Tiefe (nur halbe Meter), Zahl der Beete und Bäume, Mindestabstand, Wegbreite, `suedfrei` = nichts Hohes südlich der Beete |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `trees` | ja, eigener Wert | Obstarten aus `OBST`, mindestens zwei oder `[]` = hier wächst kein Baum |
| `crops` | ja, eigener Wert | Kulturen aus `PLAN` |
| `gaeste` | ja, eigener Wert | Pflanzen anderer Regionen (`28g-gaeste.js`): Saatfenster, 1 für Obstbäume, oder ein Satz, warum sie hier nicht gedeihen. Jede fremde Pflanze braucht einen Eintrag |
| `win` | ja, eigener Wert | Saat- und Pflanzfenster je Kultur (Tag im Jahr) |
| `cropNames` | freiwillig | Namen der Kulturen in der Landessprache, für Sprechblasen |
| `hedges` | ja, eigener Wert | Hecken zur Wahl; `[]` = hier wächst keine |

### Tiere
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `birds` | immer | Mindestens 15 Vogelarten mit Monatskurve und Rollen `wurm`, `laus`, `beere` |
| `birdCalls` | ja, eigener Wert | Vogelstimmen aus `CALLK` |
| `fauna` | ja, eigener Wert | Wildtiere nach Rolle (`schnecke`, `mauer`, `laut` …) |
| `wild` | freiwillig | Wilder Gast mit Hunger: `k` = cinghiale, kaninchen oder saru (`WILDART` in `41-schaeden.js`, Bild `67b-wildschwein.js`); fehlt das Feld, kommt keiner |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `unkraut` | ja, eigener Wert | Unkraut in den Beeten (`28c-unkraut.js`): `stark` = Wuchs gegenüber Süddeutschland, `arten` mit Wuchsform, Farbe und Jahreszeit |

### Tiere
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `cats` | ja, eigener Wert | Nachbarskatzen, die zu Besuch kommen; `[]` = keine |
| `pets` | ja, eigener Wert | Haustiere: erlaubte `arten`, Startliste, Voreinstellung, Namenslisten je Art, `besuch` = erlaubte Besuchstiere |

### Figur
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `frei` | ja, eigener Wert | Kleider und Tiere, die hier zu Hause sind: von Anfang an frei, in anderen Regionen ab Jahr 2 (`UNLOCKS` mit `heimat`); `n` = Ort im Hinweis |
| `chr` | ja, eigener Wert | Kopfbedeckungen, Regenkleidung `regen` (Farbe, Schnitt, Stiefel) und Standardkleidung `def` |
| `names` | ja, eigener Wert | Namensliste der Figur für den Namenswürfel, passend zu Region und Zeit |
| `schneemann` | freiwillig | Schneemann aus zwei oder drei Kugeln; fehlt das Feld, sind es drei (`91d-winter-wasser.js`) |
| `gesten` | ja, darf erben | Leerlauf-Gesten mit Gewicht `p`, Uhrzeit `von`/`bis`, Wetter und Ort. Handy (`phone`) nur in der Gegenwart (E10) |
| `pause` | ja, eigener Wert | Pause: Orte, Essen und Trinken (`RASTDRAW`), Dauer, Sprüche |

### Bauten
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `shed` | ja, eigener Wert | Baukasten der Hütte: erlaubte Teile, Farben, Startbau `kit` |
| `shedStyle` | ja, eigener Wert | Bauart der Hütte (Katalog `SHEDSTIL`), je Region eine eigene; `engawa` ist die Veranda am Haus und ersetzt den Schuppen, `kiste` heißt: keine Hütte, nur eine Werkzeugkiste |
| `wiese` | freiwillig | `kraeuter` = Trockenwiese mit Wildkräutern statt Rasen (`93-wiese.js`), wird einmal im Jahr mit der Sense gemäht |
| `house` | freiwillig | Wohnhaus am Gartenrand: Bauart (Katalog `HAUSBILD`), Seite, Länge und Tiefe in Bastelgröße (× 1,75 m), Farben. Fehlt das Feld, steht dort keins |
| `gelaende` | freiwillig | Bausteine des Geländes, frei kombinierbar: `terrasse` (obere Ebene im Norden mit Treppe), `mauer` je Seite (Katalog `MAUERART`), `veranda` am Haus im Westen (ersetzt den Schuppen), `bach` mit Brücke, `strasse` vor dem Südrand (Breite von Bürgersteig und Fahrbahn, Hydrant und Tor in Metern ab dem Westrand; dort gehen Passanten), `innen` (Garten unter Glas, Klima aus `HUELLE`), `rahmen` (Farbe des Glasrahmens), `gruen` (Ranken an den Glaswänden, nur Bild), `hof` (Streifen im Freien am Südrand: `d` Tiefe in m, `tuer` und `topf` Abstand von Tür und heißem Topf zum Westrand, `boden` Farbe). Fehlt das Feld, ist der Garten eben. Aufbau und Folgen: `29-gelaende.js` |
| `pergola` | freiwillig | Pergola; `zN` = Abstand der Mitte vom Nordrand in m |
| `anker` | ja, darf erben | Woran Lichterketten hängen dürfen, `max` = größte Länge in m |
| `edge` | ja, darf erben | Einfassung je Seite (Katalog `EINFASSUNG`); `{}` = überall offen |
| `labels` | ja, eigener Wert | Bezeichnungen des Regenspeichers in der Oberfläche (deutsch) |
| `well` | ja, eigener Wert | Art des Brunnens (Katalog `BRUNNENART`) |
| `werkzeug` | ja, eigener Wert | Farben und Form von Spaten, Rechen, Gießkanne, Schirm, Mäher und Nistkasten (Katalog `WERKZEUG`) |
| `scheuche` | ja, eigener Wert | Art der Vogelscheuche (Katalog `SCHEUCHE`), Mantel und Hut in `props` |
| `monobloc` | freiwillig | Monobloc-Stuhl im Katalog |
| `deko` | ja, eigener Wert | Namen und Farben der Ausstattung (`DEKO_KAT`), bei `holzbank` auch die Bauform aus `BANKART`; was fehlt, nimmt den Standard |

### Aussehen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `ownLook` | freiwillig | Eigene Farben; außer in Süddeutschland immer `true` |
| `style` | ja, darf erben | Stil des Pakets |
| `farben` | ja, eigener Wert | Regionspalette: 8 bis 12 Namen aus dem Farbtopf (`STYLE.topf`), Rollen, Hintergrund, Oberfläche, abstrakter Modus und je 6 Kleiderfarben |
| `ground` | ja, eigener Wert | Erde, Wege, Bodenfarbe je Jahreszeit |
| `scene` | ja, eigener Wert | Himmel, Licht, Horizont; `polarlicht` = [von, bis] (Gartentage): Polarlicht am klaren Abendhimmel; `uhr` = feste Uhrzeit des Bildes (Himmel folgt übers Jahr dem Sonnenstand zu dieser Stunde, sonst immer Tag); `nacht` = Nachthimmel von oben nach unten |
| `props` | ja, eigener Wert | Farben fester Gegenstände |

### Klang
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `amb` | ja, eigener Wert | Umgebungsgeräusche aus `AMBK` |
| `music` | ja, eigener Wert | Tonart, Akkordfolgen, Klangfarbe aus `MUSV`; `takt` = Achtel je Takt; `weisen` = eigene kleine Melodien, acht Takte, eine Stelle je Achtel (Stufe der Tonleiter, „.“ hält, „-“ Pause); `zweit` = Abstand der zweiten Stimme in Stufen |

### Sprache und Ziele
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `say` | ja, eigener Wert | Sprüche: 100 % der `SAYS`-Schlüssel in der Landessprache |
| `moodLine` | außer Süd | Zustand eines Beets als Satzende |
| `treeMoodLine` | außer Süd | Zustand eines Baums als Satzende |
| `treeSay` | außer Süd | Baum als Satzanfang, je Art aus `trees` |
| `bedSay` | außer Süd | Beet als Satzanfang |
| `beetDe` | außer Süd | Deutsche Bedeutung der Beetnamen aus `g0`: steht klein auf dem Schild und in den deutschen Aufgaben |
| `listSep` | außer Süd | Wort für „und“ in Aufzählungen |
| `bloomMsg` | außer Süd | Meldungen zur ersten Blüte |
| `momente` | ja, eigener Wert | Anlässe im Zeitstreifen (Planen): sechs Augenblicke, an denen man das Jahr hier erkennt, `[Gartentag, Name]`, nach Tagen geordnet, Name höchstens 24 Zeichen |
| `feste` | freiwillig | Festtage (`88c-feste.js`): Gartentag, Name, ein deutscher Satz, Spruch der Figur; `bild: block` baut an dem Tag Tisch und Wimpel auf der Straße auf (`67t-blockfest.js`) |
| `haltbar` | freiwillig | Ernte haltbar machen (`28f-haltbar.js`): `ort` offen in der Sonne, unter dem Dach oder im Glashaus (`glas`), `sachen` mit Kultur, Menge, Tagen und Jahreszeit, `art` trocken (Standard), gaer (Steintopf), glas (einkochen) oder schnee (eingegraben), `mahl` Wintertage je Portion (`vorrat`). Fehlt das Feld, gibt es keine Verarbeitung. In Rezepten heißt Getrocknetes `h:id` |

### Tiere
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `nutz` | freiwillig | Nutztiere (`28n-nutztiere.js`): welche Arten es hier gibt, mit Rasse, Farben, Bauweise und Namen. Eine Art, die fehlt, gibt es in der Region nicht. In Rezepten heißen ihre Waren `n:id` |

### Sprache und Ziele
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `recipes` | außer Süd | Regionale Rezepte |
| `goals` | außer Süd | Ziele, mit den Hut-Zielen `korbT`, `folge`, `fleiss` |
| `kapitelFolge` | freiwillig | Kapitel folgen aufeinander statt den Jahreszeiten: weiter geht es, sobald höchstens ein Ziel offen ist |
| `kultNamen` | freiwillig | Namen von Kulturen, die man hier anders sagt |
| `chapters` | außer Süd | Kapitel aus gültigen Ziel-Kennungen; Pflicht, sobald es `goals` gibt |
<!-- SCHEMA ENDE -->

## 5. Signatur-Mechaniken (Orientierung)
| Region | Wasser / Klima | Architektur / Schatten | Flora / Fauna-Fokus |
|---|---|---|---|
| **Süddeutschland** (`sued`) | 4 Jahreszeiten, Tonne + Hahn | Holzschuppen, offene Wiese, Holzbank | Apfel, Zwetschge, Kirsche, Birne · 23 NABU-Vögel · Igel |
| **Ligurien** (`lig`) | Endliche Zisterne (1.200 l), 80 % Dach, kein Hahn | zwei Ebenen mit Treppe, Trockenmauer, Zisterne, Pergola | Olive, Feige, Zitrone, Artischocke, Fenchel, Aubergine, Rosmarin, Oregano · 23 Küsten-/Macchia-Vögel · Mauereidechse, Riccio, Zikade |
| **Japan / Tōhoku** (`jp`) | Schneewinter, Regenzeit (Tsuyu), Bach statt Leitung, Trocknen unterm Dach | Haus mit Veranda statt Schuppen, Bach mit Brücke, Kawara-Ziegel | Kaki, Yuzu, Daikon, Edamame, Shiso · Kröte, Zikade, Windspiel |
| **Island** (`is`) | Erdwärme-Gewächshaus, Pflanzenlicht, kurzer Sommer | Gewächshaus, dunkler Basalt/Kies | Nordische Kräuter, Beeren, Wurzelgemüse |
| **New York** (`nyc`) | Städtische Hitzeinsel, Hochkisten | Ziegelmauer, community garden boxes | Stadtvögel, Tomaten, Kräuter, Kürbis |
| **Levante** (`lev`) | Heiße Trockenzeit, Zisterne, Klostermauer | Kalksteinmauer, Schattenlaube | Granatapfel, Feige, Olive, Heilkräuter |
| **Kerala** (`kl`) | Monsun, Mehrstock-Agroforst | Lateritstein, Palmdach | Kokos, Banane, Pfeffer, Gewürze |
| **Kenia / Xochimilco (Chinampas)** | Regen-/Trockenzeiten, Kapillar-Bewässerung vom Kanal | Kanäle, *ahuejote*-Weiden, Schlamm-Beete | Mais, Bohne, Kürbis, Chili, Amaranth, Cempasúchil, Axolotl |
| **Aotearoa (Māra Kai)** | Südhalbkugel, *maramataka*-Mondkalender, *rua kūmara* | *Mānuka*-Windschutz, Kies-/Steinmulch, *puke*-Hügel | *Kūmara*, *taro*, *hue*, *uwhi*, *tī kōuka*, *karaka*, *tūī*, *pīwakawaka* |
