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

1. **Kataloge sind global, die Auswahl ist regional.** Das Paket nennt nur Schlüssel. Fehlt etwas, kommt es zuerst in den Katalog.
2. **Nichts still erben.** Ein Paket beginnt mit `...S` (Süddeutschland); Felder mit „eigener Wert“ überschreibt es.
3. **Neue Felder zuerst ins Schema,** danach `node tools/region-schema.js --doc`.
4. **Sprache:** Oberfläche, Menüs und Tooltips sind deutsch. Alles, was die Figur sagt, kommt aus `say`, `moodLine`, `treeMoodLine`, `treeSay`, `bedSay` und `pause.sprueche` und ist in der Landessprache.
5. **Zeit (E10, E33):** Ort **und** Jahr bestimmen bei allem, was es gibt: Pflanzen, Tiere, Geräte, Baustoffe, Möbel, Kleidung, Rezepte, Musik, Sprüche, Handgriffe.
   - Jedes zeitgebundene Ding hat ein „gibt es ab“ **je Weltgegend** (`12a-zeit.js`): Um 1500 gab es Tomaten in Mexiko, aber nicht in der Levante. Fehlt der Eintrag, gilt es dort als „gab es nicht“, und die Prüfung meldet die Lücke. Jahreszahlen brauchen eine Quelle.
   - **Maßstab ist die Technik, nicht der Handel (E36):** Es zählt, ob man das Ding damals dort hätte bauen oder haben können. Gartenideen aus reiner Handarbeit (Kräuterspirale, Wurmkiste) gelten ab 1950 (`MODERN`), echte Techniksprünge (Solar, Roboter, Folie) behalten ihr Jahr.
   - Die Regel schließt nur das Unmögliche aus. Was typisch ist, entscheidet das Dossier, und der einzelne Garten geht vor (Ligurien: kein Strom auf der Terrasse, `can`).
   - Was nicht passt, erscheint **gar nicht**, auch nicht gesperrt.
   - **Gilt auch für Kleidung und Spaß (David, 26.12.):** Editor, Würfel und Möbel zeigen nur, was es dort und damals gab. Eine Figur aus einem anderen Garten legt Unpassendes ab (`kleidZeit`). Für eine Weltgegend ohne Verbindung zur Alten Welt steht in `MAZEIT.kleid`, was es gab; alles andere fehlt.
   - **Auch Kleinigkeiten prüfen:** Brille, Gummistiefel, Tasse mit Henkel, Gesten (Buch, Telefon), Hilfsmittel (Vlies, Leimring), Sortennamen, Bildzeichen. `node tools/region-bilder.js <k> figur` zeigt Kleidung bei jedem Wetter sowie Essen und Trinken in der Hand.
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
16. **Gleiche Tiefe überall:** Jede neue Funktion bekommt in jeder spielbaren Region einen eigenen, passenden Wert, bevor sie erscheint. Was in einer Region gut ankommt, kommt in alle, oder es steht da, warum nicht. Rezepte: 22 bis 26 je Region, jedes zum Nachkochen (`kueche`).
17. **Zweck der Ernte (E35):** Jeder Garten hat ein **Ziel**, ein **Maß** dafür und eine **Grenze**, die man überwinden kann (Süddeutschland: Sorten weitergeben, Gärten im Ort, Platz und Mischung; die anderen in Abschnitt 4). Er trägt sich in `ZWECK` ein (`28ta-zweck.js`), der übrige Code fragt nur dort. Sachangaben sind belegt (`modell.md`). Kein Geld. Fehlt etwas, geht es langsamer, nie geht etwas verloren. Jede Region nennt ihr Ziel in `ziel` mit einem Satz, den man ohne Vorwissen versteht: Er schließt die Begrüßung ab und steht auf der Weltkarte. Jede erreichte Stufe meldet `zweckDank`.
18. **Wege (Spieletest 9):** Jeder Garten bringt mindestens zwei eigene Beläge mit (`wege`), aus Material, das es dort und damals gab, mit Quelle im Dossier oder in `docs/modell.md`. Farben aus der Palette der Region.
19. **Feste und Geschichte (E40):** Jede neue Region bringt mindestens vier Feste mit (`feste`), davon mindestens zwei im Garten sichtbar (`bau`) und zwei große (`gross`), dazu eine Geschichte in vier Kapiteln (`geschichte`), die den Stufen des Ziels folgt und nach jedem Kapitel etwas stehen lässt. Bräuche mit Quelle im Dossier, passend zu Ort und Jahr. Keine Frist, kein Verlieren, keine Gottesdienste.

**Gärtner-Stufen:** Was einen Ort ausmacht (Schutt, Glashaus, seine Technik), ist dort nie gesperrt (`eigen` in `NEUES`, `12d-stufen.js`). Jedes Paket braucht genug Ziele, die ohne höhere Stufe gehen; `tests/stufen.spec.js` prüft das für jede Region.

### Startgärten (`g0`, gewürfelt nach `start`)
- Alle Beete sind vom Weg aus erreichbar, und nichts Hohes steht südlich der Beete.
- Schuppen, Kompost, Bäume und Beete überschneiden sich nicht; der Kompost steht im Halbschatten oder am Rand.
- Gelände (`gelaende`): kein Beet, Baum oder Kompost liegt auf einer Terrassenkante, auf der Veranda oder im Bach; Treppe, Trittsteine und Brücke bleiben frei (`gelBeet`, `gelSperre` in `29-gelaende.js`).
- Mindestens ein Sitzplatz, mindestens zwei Beete, mindestens ein Baum.
- Der Startgarten zeigt in den ersten Wochen etwas zum Ernten oder Tun.
- Die Tests behalten ihren festen Garten.

## 3. Felder des Pakets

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
| `nordjahr` | freiwillig | `true`, wenn `jahrAb: 7` auf der Nordhalbkugel gilt (z. B. Sahel): `mj()` dreht dann Monatsnamen in Kerntexten **nicht** um sechs Monate |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `hitzeplus` | freiwillig | Hitzetoleranz-Zuschlag in °C je Kultur für angepasste Sorten heißer Gegenden (addiert auf `HEAT[k]` in `40-simulation.js`) |

### Rahmen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `seas` | freiwillig | Eigene Termine im Kalender (Namen aus `SEASDEF`, `47-jahreszeiten.js`), vor allem Brauch und Regeln. `regenVon` und `regenBis` ersetzen die aus dem Klima gerechnete Regenzeit; `eisVon: 0, eisBis: 0` streicht die Eisheiligen |
| `jahr` | ja, eigener Wert | Jahr, in dem der Garten beginnt (E10, E33): steht in der Datumszeile und entscheidet mit `welt`, was es hier gibt (`ZEIT` in `12a-zeit.js`) |
| `welt` | ja, eigener Wert | Weltgegend für „gibt es ab“ (`WELTGEGEND` in `12a-zeit.js`). Eine neue Weltgegend braucht erst Einträge im Katalog; der Validator nennt die Lücken |
| `intro` | ja, eigener Wert | Einstieg beim ersten Besuch: zwei Schritte [Titel, Text], was hier anders ist. Der letzte Schritt kommt von selbst und nennt `ziel` |
| `ziel` | ja, eigener Wert | Worum es in diesem Garten geht, ein bis zwei kurze Sätze: steht in der Begrüßung und auf der Weltkarte. Das Maß dazu kommt aus `ZWECK` |

### Schalter
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `can` | ja, darf erben | Schalter: `lawn` Rasen und Mähen, `power` Strom (woher: `strom`), `tap` Wasserhahn als Rückfall. Abfrage nur über `regCan(…)` |
| `grund` | freiwillig | Warum es etwas hier nicht gibt, je ein deutscher Satz; Pflicht für alles, was fehlt (`rasen`, `strom`, `hahn`, `huette`, `kompost`, `speicher`, `baeume`, `hecken`, `katzen`, `tiere`). Steht im Spiel unter „Bauen“ |
| `erweiterung` | ja, eigener Wert | Neues Land ab dem zweiten Gartenjahr: Seite, Breite in Metern und vier Arbeitsabschnitte (`29b-land.js`), am Kanal mit Litern Schlamm als vierter Angabe; `wald` = Baum, der dabei an die Kante kommt; `baum` / `baumN` = alte Obstbäume, die auf dem neuen Stück schon stehen |

### Bauten
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `wege` | ja, eigener Wert | Beläge für selbst angelegte Wege (`29w-wege.js`), mindestens zwei, wie es sie dort und damals gab: `n` Name im Menü, `t` ein Satz, `bild` Muster aus `WEGMALER`, `f` Farben, `wo` nur unter Glas oder nur draußen |

### Schalter
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `wind` | freiwillig | Kalter, trockener Wind der Gegend (`39b-wind.js`): Name, Windseite, Erklärung, Gedanken der Figur in ihrer Sprache. Wie oft er weht, steht am Standort (`KLIMA…wind`, Windlagen je Monat) |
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

### Garten
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `patina` | freiwillig | Wie gern Moos und Flechten mit den Jahren auf Steinen, Dächern und Stämmen wachsen (`29z-alter.js`); ohne Eintrag 0.7 und 0.5 |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `wildnis` | ja, eigener Wert | Die wilde Ecke (`29y-wildnis.js`): Name, ein, zwei Sätze, Ort für den Satz „Wohnt …“ (`wo`) und was dort von selbst wächst: Bauart `b` aus `WILDMAL`, Farben [Kraut, Blüte, Mitte], Höhe in Metern, Anzahl je m², `ab` erst nach so vielen Jahren, `bl` Blüte in Kalendertagen |

### Figur
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `haendler` | ja, eigener Wert | Wer hier mit Tauschware vorbeikommt (`88e-ereignisse.js`): Name, ein, zwei Sätze, Gepäck (`bild`), Rufe in der Landessprache, Aussehen wie bei Nachbarn |

### Tiere
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `zug` | ja, eigener Wert | Zugvögel, die im Keil über den Garten ziehen: Mehrzahl, ein Satz, Zeitfenster in Kalendertagen, Farben [Körper, Flügel, Spitzen], Halslänge; `vogel` = Art im Vogelbuch, die ein Tipp einträgt |

### Figur
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `besuch` | ja, eigener Wert | Wie belebt der Garten ist, passend zum Ort: `zaun` = an so vielen Tagen in vier Wochen steht jemand am Zaun (Gärten an Straße und Kanal haben eigene Passanten und Boote), `helfer` = so viele Leute packen höchstens gleichzeitig mit an (`85zi-mithilfe.js`), `say` = ihre Rufe in der Landessprache |
| `nbPause` | freiwillig | Ruhezeit in Tagen zwischen zwei Nachbarwünschen (Standard: `NBPAUSE` = 9 Tage; ruhige Regionen nutzen 27) |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `schlamm` | freiwillig | Schlamm aus dem Kanal statt Kompost (`28zb-schlamm.js`): Liter je Bootsfahrt, Liter je m² Beet, Platz am Ufer; `gast` = Tier, das sich im klaren Wasser zeigt (`67zc-axolotl.js`). Braucht `gelaende.kanal` |

### Schalter
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `traenke` | freiwillig | Wasser teilen zwischen Beeten und Viehtränke (`28zd-traenke.js`): `nacht` = nächtlicher Zufluss in Litern, `beckenMax`/`beckenGross` = Fassungsvermögen, `wunsch` = täglicher Wunsch der Tränke (Jan–Dez, Liter), `eff` = [undicht, dicht], `leckTage` = Tage bis zum nächsten Schlauchleck, `stoss` = Stoßzeiten [[von, bis], …] |

### Sprache und Ziele
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `markt` | freiwillig | Mit dem Boot zum Markt als Zweck der Ernte (`28zc-markt.js`): alle wie viele Tage Markt ist, Körbe im Boot, Waren mit Preis in Körben und was sie freischalten, `stufen` nach getauschten Körben. Braucht `gelaende.kanal` |
| `tisch` | freiwillig | Tisch am Zaun (`28u-tisch.js`): Zweck der Ernte, Stufen nach Tellern im Jahr. Braucht eine Straße und `kueche` |
| `kisten` | freiwillig | Frische Kisten in der dunklen Zeit als Zweck der Ernte (`28z-kisten.js`): `von`, `bis` erster und letzter Tag, `stufen` [Kisten in einem Winter, wen das versorgt, ein Satz], `spar` Marken in Kisten je 100 kWh, jede bringt mehr Lampenstunden. Braucht `treibhaus` |
| `vorrat` | freiwillig | Mit eigenem Vorrat durch den Winter als Zweck der Ernte (`28y-vorrat.js`): `von`, `bis` erster und letzter Wintertag, `stufen` [Tage, bis wohin das reicht, ein Satz], `platz` Ausbau je Art. Braucht `haltbar` mit `mahl` |
| `mauern` | freiwillig | Verfallene Trockenmauern mit Helfern wieder aufbauen als Zweck der Ernte (`28w-mauern.js`): `stufen` [Meter, was dann wieder steht, ein Satz]. Braucht einen Hang im Norden (`gelaende.mauer.N`) |
| `sorten` | freiwillig | Alte Sorten weitergeben als Zweck der Ernte (`28x-sorten.js`): `liste` mit belegter Herkunft (`her`) und Geschichte (`t`), Quellen in `docs/modell.md`; `d`, `y`, `bl`, `rk` wie in `VAR`; `gaerten` im Ort, was sie suchen (`mag`) und welche Sorte sie zurückgeben (`gibt`); `stufen` [Gärten, wer die Sorten dann kennt, ein Satz] |
| `kueche` | ja, eigener Wert | Zum Nachkochen zu Hause: je Kennung aus `recipes` Zutaten mit Mengen für vier Personen, Schritte in eigenen Worten und die Quelle, an der beides geprüft ist (steht nicht im Spiel) |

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
| `wald` | ja, eigener Wert | Bäume ohne Obst zur Wahl, Schlüssel aus `WALD` (`28m-wald.js`), dazu freiwillig eigener Name und Satz |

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
| `start` | ja, darf erben | Regeln für erzeugte Startgärten: Spannen für Breite und Tiefe (nur halbe Meter), Zahl der Beete und Bäume, Mindestabstand, Wegbreite, `suedfrei` = nichts Hohes südlich der Beete, `pflanzen` = je Beet des Startgartens eine ruhigere Bepflanzung (zusammen höchstens 8 Kulturen), `deko` = Deko des Startgartens bleibt, weil sie den Ort ausmacht |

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

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `pilze` | freiwillig | Schlüssel der Wildpilze aus `PILZ_ARTEN` (`00-neu-pilze.js`), die hier wachsen |

### Tiere
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `tiere` | freiwillig | Schlüssel der entdeckbaren Gartentiere aus `TIER_ARTEN` (`00-neu-tiere.js`), die hier leben |
| `tierLat` | freiwillig | Regionale wissenschaftliche Namen für geteilte Vogel-, Tier- oder Wildgast-Schlüssel (`wild` = Wildgast) |
| `wild` | freiwillig | Wilder Gast mit Hunger: `k` = cinghiale, kaninchen oder saru (`WILDART` in `41-schaeden.js`, Bild `67b-wildschwein.js`); fehlt das Feld, kommt keiner |

### Pflanzen
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `unkraut` | ja, eigener Wert | Unkraut in den Beeten (`28c-unkraut.js`): `stark` = Wuchs gegenüber Süddeutschland, `arten` mit Wuchsform, Farbe und Jahreszeit |

### Tiere
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `cats` | ja, eigener Wert | Nachbarskatzen, die zu Besuch kommen; `[]` = keine |
| `pets` | ja, eigener Wert | Haustiere: erlaubte `arten`, `rassen` = Hunderassen zur Auswahl (`HUNDRASSE`), Startliste, Voreinstellung, Namenslisten je Art, `besuch` = erlaubte Besuchstiere |

### Figur
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `frei` | ja, eigener Wert | Kleider und Tiere, die hier zu Hause sind: von Anfang an frei, in anderen Regionen ab Jahr 2 (`UNLOCKS` mit `heimat`); `n` = Ort im Hinweis |
| `chr` | ja, eigener Wert | Kopfbedeckungen, Regenkleidung `regen` (Farbe, Schnitt, Stiefel), Standardkleidung `def` und Auswahl-Pools `pool` für örtliche Vorschläge |
| `names` | ja, eigener Wert | Namensliste der Figur für den Namenswürfel, passend zu Region und Zeit |
| `schneemann` | freiwillig | Schneemann aus zwei oder drei Kugeln; fehlt das Feld, sind es drei (`91d-winter-wasser.js`) |
| `gesten` | ja, darf erben | Leerlauf-Gesten mit Gewicht `p`, Uhrzeit `von`/`bis`, Wetter und Ort. Handy (`phone`) nur in der Gegenwart (E10) |
| `gefaess` | ja, eigener Wert | Worin geerntet wird: im Beet und vom Baum (Katalog `GEFAESS`, 82g-gefaess.js); zu sehen an der Figur, in den Zeichen und vor dem Schuppen |
| `pause` | ja, eigener Wert | Pause: Orte, Essen und Trinken (`RASTDRAW`), Dauer, Sprüche; `nur`: Sprüche (Nummer ab 0), die nur im `schatten`, wenn es `warm` ist oder an einem Platz passen |

### Bauten
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `shed` | ja, eigener Wert | Baukasten der Hütte: erlaubte Teile, Farben, Startbau `kit` |
| `shedStyle` | ja, eigener Wert | Bauart der Hütte (Katalog `SHEDSTIL`), je Region eine eigene; `engawa` ist die Veranda am Haus und ersetzt den Schuppen, `kiste` heißt: keine Hütte, nur eine Werkzeugkiste |
| `wiese` | freiwillig | `kraeuter` = Trockenwiese mit Wildkräutern statt Rasen (`93-wiese.js`), wird einmal im Jahr mit der Sense gemäht |
| `house` | freiwillig | Wohnhaus am Gartenrand: Bauart (Katalog `HAUSBILD`), Seite, Länge und Tiefe in Bastelgröße (× 1,75 m), Farben. Fehlt das Feld, steht dort keins |
| `waldMax` | freiwillig | Höchstzahl der Bäume ohne Obst, sonst 3 |
| `gelaende` | freiwillig | Bausteine des Geländes, frei kombinierbar: `terrasse` (obere Ebene im Norden mit Treppe), `mauer` je Seite (Katalog `MAUERART`), `kanal` (Ufer im Norden, davor Beetstreifen mit Kanälen und Stegen, Maße in m, Farben beim Namen; `29k-kanal.js`), `veranda` am Haus im Westen (ersetzt den Schuppen), `bach` mit Brücke, `strasse` vor dem Südrand (Breite von Bürgersteig und Fahrbahn, Hydrant und Tor in Metern ab dem Westrand; dort gehen Passanten), `innen` (Garten unter Glas, Klima aus `HUELLE`), `rahmen` (Farbe des Glasrahmens), `gruen` (Ranken an den Glaswänden, nur Bild), `umgebung` (ruhiger ca. 5-m-Rand rund um den Garten: `bahn`, `lava`, `chinampa`; `60e-umgebung.js`), `zugang` (Weg von der Bildkante in den Garten: Seite, Meter bis zur Kante, `bei` = Abstand vom Anfang des Hauptwegs, Tor; `29x-zugang.js`), `hof` (Streifen im Freien am Südrand: `d` Tiefe in m, `weg` Farbe des Wegs, der von der Tür bis an die Bildkante führt und frei bleibt, `tuer` und `topf` Abstand von Tür und heißem Topf zum Westrand, `boden` Farbe). Fehlt das Feld, ist der Garten eben. Aufbau und Folgen: `29-gelaende.js` |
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
| `farben` | ja, eigener Wert | Regionspalette: 8 bis 12 Namen aus dem Farbtopf (`STYLE.topf`), Rollen, Hintergrund, Oberfläche, abstrakter Modus und je 6 Kleiderfarben |
| `ground` | ja, eigener Wert | Erde, Wege, Bodenfarbe je Jahreszeit |
| `scene` | ja, eigener Wert | Licht (`hemi` Himmel und Boden, `sun` Sonne); `berg` = Hügel auf der Weltkarte; `polarlicht` = [von, bis] (Gartentage): Polarlicht am klaren Abendhimmel; `sakura` = [von, bis] (Gartentage): fallende Kirschblütenblätter bei trockenem Wetter; `uhr` = feste Uhrzeit des Bildes (Himmel folgt übers Jahr dem Sonnenstand zu dieser Stunde, sonst immer Tag); `nacht` = Nachthimmel von oben nach unten |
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
| `feste` | ja, eigener Wert | Festtage (`88c-feste.js`), mindestens vier, davon zwei im Garten sichtbar (`bau`) und zwei große (`gross`): Gartentag, Name, ein deutscher Satz, Spruch der Figur am Tag (`say`) und vier Tage vorher (`vor`). `bau` = Schmuck aus `FESTBAU` (`67t2-festbau.js`) mit `farben` und `fahne`, `bild: block` = Tisch und Wimpel auf der Straße (`67t-blockfest.js`). `gross` = eins der zwei großen Feste: Das Spiel wird langsam, man kann etwas mitbringen (`dank`). `kleid` = Festkleidung zum Anbieten |
| `geschichte` | ja, eigener Wert | Die Geschichte des Gartens (`88d-geschichte.js`): vier Kapitel mit den Namen aus `chapters`. `auf` eröffnet, `t` und `zu` schließen ab, `bau` bleibt danach im Garten stehen (nur wo eine Straßenzaun-Linie passt, z. B. NYC), `sagt` sprechen die Bekannten am Abend. `ende` = Fest, an dem das letzte Kapitel endet |
| `erinnern` | freiwillig | Was Nachbarn sagen, die im Vorjahr etwas bekommen haben: Sätze mit `{k}`, dazu die Namen der Kulturen in der Sprache des Gartens |
| `haltbar` | freiwillig | Ernte haltbar machen (`28f-haltbar.js`): `ort` offen in der Sonne, unter dem Dach oder im Glashaus (`glas`), `sachen` mit Kultur, Menge, Tagen und Jahreszeit, `art` trocken (Standard), gaer (Steintopf), glas (einkochen) oder schnee (eingegraben), `mahl` Wintertage je Portion (`vorrat`). Fehlt das Feld, gibt es keine Verarbeitung. In Rezepten heißt Getrocknetes `h:id` |

### Tiere
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `nutz` | freiwillig | Nutztiere (`28n-nutztiere.js`): welche Arten es hier gibt, mit Rasse, Farben, Bauweise und Namen. Eine Art, die fehlt, gibt es in der Region nicht. In Rezepten heißen ihre Waren `n:id` |

### Sprache und Ziele
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `recipes` | ja, eigener Wert | Rezepte der Gegend, 22 bis 26: [Kennung, Name, { Kultur: kg }]. Jedes braucht einen Eintrag in `kueche` |
| `goals` | außer Süd | Ziele, mit den Hut-Zielen `korbT`, `folge`, `fleiss` |
| `kapitelFolge` | freiwillig | Kapitel folgen aufeinander statt den Jahreszeiten: weiter geht es, sobald höchstens ein Ziel offen ist |

### Garten
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `anzucht` | freiwillig | Wo Jungpflanzen gezogen werden, wenn nicht auf der Fensterbank (`ANZ` in `20-kulturen.js`): Namen in Fällen, `wuerfel` = in Schlammwürfeln ohne Pikieren und Abhärten, `herk` = eigene Worte und Werte für `HERK` (`28k-herkunft.js`) |

### Sprache und Ziele
| Feld | Pflicht | Bedeutung |
|---|---|---|
| `buch` | freiwillig | Kurze Texte zu Ort und Zeit im Gartenbuch, je Reiter [Titel, Text] |
| `pflText` | freiwillig | Steckbriefe im Gartenbuch, die hier anders lauten: Art, Herkunft, Text, Samenhinweis |
| `kultNamen` | freiwillig | Namen von Kulturen, die man hier anders sagt |
| `chapters` | außer Süd | Kapitel aus gültigen Ziel-Kennungen; Pflicht, sobald es `goals` gibt |
<!-- SCHEMA ENDE -->

## 4. Die gebauten Regionen im Überblick
Geplante Regionen stehen in der [Roadmap](../11-roadmap.md#neue-regionen), Zahlen zeigt `node tools/region-db.js --matrix`.

| Region | Eigene Mechanik | Zweck der Ernte | Bild |
|---|---|---|---|
| **Süddeutschland** (`sued`, 2020) | vier Jahreszeiten, Tonne und Hahn, Mähroboter | alte Sorten weitergeben | Holzschuppen, Jägerzaun, Wiese, Obstbäume |
| **Ligurien** (`lig`, 1990) | zwei Ebenen, knappes Wasser aus der Zisterne, kein Strom | verfallene Terrassen retten | Trockenmauern, Pergola, Oliven, Zitronen, Meer |
| **Tōhoku** (`jp`, 1980) | Schneewinter, Bach statt Leitung, Trocknen unterm Dach | mit eigenem Essen durch den Winter | Haus mit Veranda, Bach mit Brücke, Kaki |
| **Südisland** (`is`, 2030) | Garten unter Glas mit Erdwärme, Lampen und Strom; Hydroponik, Roboterarm | frische Kisten in der dunklen Zeit | Glashaus im Schnee, Basalt, rosa Licht, heißer Topf |
| **New York** (`nyc`, 1970) | Schutt räumen und daraus Hochbeete mauern, Blei im alten Boden, Nachbarn mit Wünschen, Hydrant | den Block satt machen, Tisch am Zaun | Baulücke zwischen Ziegelwänden, belebter Gehweg, Wandbild, Tauben |
| **Xochimilco** (`xoc`, 1490) | Inselbeete im See: Schlamm schöpfen als Dünger und Baustoff, Wasser von unten, Saatwürfel, neue Inseln und eigene Brücken | das Boot zum Markt beladen und tauschen | ockerfarbenes Ufer, geflochtene Ränder, Weiden, Strohhütte, Dampfbad, Boot |
| **Widou Thiengoly** (`wid`, 1986, *wip: ausgeblendet*) | Trockenzeit-Bewässerung mit der Viehtränke teilen, Schlauchlecks, Harmattan-Wind | den Familiengarten durch die Trockenzeit bringen | Laterit-Sand, Wellblech/Akazie, runder Speicher, Esel & Rinder |
