# Wie das Spiel rechnet

Ein Tagesmodell für Licht, Wasser, Stickstoff, Wärme, Krankheiten und Tiere. Dieses Dokument erklärt, **warum** es so rechnet, und nennt die Quellen. Die gültigen Zahlen stehen im Code; weicht etwas ab, gilt der Code.

Erträge und Prognosen sind vereinfachte Modellwerte für Hausgärten, keine Anbauberatung.

## 1. Grundsätze

- **Eine Simulation für alle Stufen.** Zuschauen, Mithilfe, Gärtnern und Planen sind nur Ansichten. Jede Änderung am Garten läuft über `CMD` (`78-befehle.js`); Modell und Befehle kennen die Stufe nicht (`tests/modi.spec.js` prüft das). Die Figur zeigt eine Arbeit nur an, sie bewirkt nichts. Belohnungen sind kosmetisch.
- **Gleicher Garten, gleiches Ergebnis.** Zufall ist je Garten, Jahr und Ort fest ausgewürfelt. Darum darf `LOCS` nie umsortiert werden, und `tests/vergleich-sued.json` hält Süddeutschland fest.
- **Ehrlich über die Beleglage.** Jede Regel gehört zu einer Stufe:

  | Stufe | Bedeutung | Im Modell |
  |---|---|---|
  | belegt | verstanden und messbar, z. B. Schatten, Stickstoffkonkurrenz, Frost | wird gerechnet |
  | plausibel | Feldstudien, Wirkung schwankt, z. B. Nützlinge, Möhre neben Zwiebel | kleine Wirkung |
  | Überlieferung | Gärtnerwissen ohne solide Belege, z. B. viele Nachbarschaftstabellen | nur als Hinweis, nicht gerechnet |

- **Neue Kulturen und Mechaniken** bekommen gleich eine Quelle. Geschätztes wird als geschätzt bezeichnet.

## 2. Beete

Gerechnet wird je Feld (30 × 30 cm) und Tag in `40-simulation.js`; Kulturen, Abstände und Anbaupausen stehen in `20-kulturen.js`.

| Baustein | Rechnung | Grundlage |
|---|---|---|
| Entwicklung | Wärmesumme über der Basistemperatur der Kultur; Reife zwischen dem 0,6- und 1,6-Fachen der Normaldauer | Gradtage (UF/IFAS, Purdue, Oregon State) |
| Licht | alle 10 Tage Sonnenbahn des Orts gegen Schatten von Nachbarn, Bäumen, Hecken, Schuppen; unter 75 % der möglichen Sonne sinkt der Ertrag je nach Lichtbedarf | Lambert-Beer, vereinfacht |
| Wasser | Bodenspeicher je Feld; Verbrauch = Verdunstung ET0 × Kulturwert Kc; unter 45 % der nutzbaren Feldkapazität beginnt Stress | FAO-56, Tab. 12 |
| Stickstoff | Vorrat im Frühjahr, Mineralisierung nach Wärme, Kompost, Aufnahme nach Wachstum auch aus Nachbarfeldern, Auswaschung mit dem Sickerwasser; Bohnen und Erbsen binden selbst | DüV Anlage 4, IGZ (siehe 6) |
| Platz | zu eng: Ertrag je Pflanze × (Platz ÷ Bedarf)^0,6, je m² also etwas mehr | Dichteversuche |
| Frost und Hitze | Spätfrost schädigt empfindliche Kulturen, junge stärker; Vlies hält etwa 2,5 °C ab; der erste Herbstfrost beendet Tomate, Kürbis, Basilikum | belegt |
| Fruchtfolge | Anbaupause je Pflanzenfamilie (`PAUSE`), 2 bis 4 Jahre; ein Verstoß kostet je nach Familie 7 bis 40 % | belegt, Höhe geschätzt |
| Rest im Boden | Startwert im neuen Jahr: 55 % Grundwert + 45 % Rest, bei abgedecktem Beet 60 % | geschätzt |

Der Ertrag ist das Produkt aus Wasser und Stickstoff, Licht, Gesundheit zur Ernte, Anwachsen, Platz und Fruchtfolge. Die Erklärung im Spiel nennt den stärksten Engpass.

**Krankheiten und Tiere**
- **Krautfäule** nach dem Hutton-Kriterium: Nächte ab 10 °C mit mindestens 6 Stunden über 90 % Luftfeuchte erhöhen den Druck, er halbiert sich täglich. Kranke Nachbarn stecken an, ein Regendach schützt.
- **Schnecken** folgen Regentagen von April bis September und fressen junge Pflanzen. **Blattläuse** vermehren sich bei 17 bis 29 °C ohne Regen; Nützlinge folgen mit Verzug.
- **Bestäubung** (Kürbis, Erdbeere, Obst): Bienen fliegen ab etwa 8 °C, voll ab 16 °C, kaum bei Regen.
- **Unkraut, Kompost, Teich, Hecke, Strom, Nutztiere:** Annahmen und Quellen stehen am Kopf der Dateien `28c`, `28d`, `42`, `43`, `46`, `28n` bis `28n6`.

**Kompost:** Die Rotte verdoppelt ihr Tempo je 10 °C und hängt am Verhältnis Grün zu Braun, an Feuchte und Luft. Aus Frischmaterial wird etwa das halbe Volumen.

## 3. Wetter

- Neun Orte in Süddeutschland und Umgebung rechnen mit einer eigenen Jahreskurve, alle anderen mit Monatswerten 1991–2020 (`39-klima.js`, geprüft gegen `tests/klima-mittel.json`).
- Alle Regionen nutzen das heutige Klima, auch wenn sie in einer früheren Zeit spielen (E11).
- Auf Wunsch lädt das Spiel gemessene Tageswerte von Open-Meteo. Gesendet werden nur die Koordinaten des gewählten Orts.
- Jahreszeiten sind Namen statt fester Tage (`47-jahreszeiten.js`), damit der Frühling in Genua früher beginnt als in Ulm.

## 4. Obstbäume

Ein Baum hat Alter, fünf Astgruppen und vier Werte, die ins nächste Jahr tragen: Wuchsreiz, Schorf im Falllaub, Wicklerbestand, Monilia. `treeYear` (`45-baum.js`) rechnet daraus Tag für Tag ein Jahr.

| Baustein | Rechnung | Grundlage |
|---|---|---|
| Winterruhe | Kältestunden zwischen 0 und 7,2 °C, Bedarf je Art | Weinberger |
| Blüte | Wärmesumme über 4,5 °C, am DWD-Mittel ausgerichtet | DWD-Phänologie |
| Blütenfrost | kritische Temperaturen je Knospenstadium | WSU-Tabellen |
| Bestäubung | Selbstfruchtbarkeit je Sorte, triploide Sorten geben keinen Pollen, Bienenwetter in der Blüte | belegt |
| Alternanz | viel Behang heißt weniger Blütenknospen im nächsten Jahr; Ausdünnen hilft | belegt, Stärke geschätzt |
| Schorf | Blattnässe nach der Mills-Tabelle; Laubrechen senkt den Druck | belegt |
| Apfelwickler | Wärmesumme über 10 °C, zweite Generation nur in warmen Jahren | plausibel |
| Monilia | Regen in der Kirschblüte, Fruchtfäule, Mumien tragen weiter | plausibel |

- **Schnitt:** Winterschnitt regt an, Sommerschnitt beruhigt. Kirschen schneidet man nach der Ernte.
- **Veredeln:** Kopulation 72 %, Rindenpfropfen 85 %, Okulation 78 % Gelingen im passenden Zeitraum. Das Ergebnis ist je Baum, Ast und Tag fest.
- **Grenzen:** kein Feuerbrand, kein Mehltau. Pollen aus Nachbargärten ist ein fester Anteil. Stürme schaden bisher nur hohen Gemüsepflanzen, nicht den Bäumen.

## 5. Ertrag: Abgleich

- Kc-Werte für Kartoffel, Zwiebel, Möhre, Kohlrabi und Salat folgen FAO-56.
- Kartoffeln bringen etwa 4 bis 5 kg/m² (Feldertrag 300 bis 450 dt/ha).
- Ein mittlerer Boskoop trägt 4 bis 14 kg; Freiburg blüht mehr als fünf Tage vor Hamburg (`tests/obst.spec.js`).
- Plausible Spannen je Kultur und Ort prüft `tests/modell.spec.js`.

## 6. Geprüfte Daten

Stand der Prüfung: 14. Dezember 2026.

### Stickstoff (Düngeverordnung, Anlage 4, Tabellen 2 und 4)

Das Modell rechnet die **Aufnahme** der Pflanze (`NUP` in `40-simulation.js`). Der Bedarfswert der Verordnung enthält einen Vorrat im Boden, die Aufnahme liegt deshalb meist 30 bis 60 kg N/ha darunter und darf nicht darüber liegen.

| Kultur | Bedarfswert (Ertrag) | Modell | Bewertung |
|---|---|---|---|
| Buschbohne | 110 (120 dt/ha) | 110, davon 65 % selbst gebunden | passt |
| Kohlrabi | 230 (450 dt/ha) | 180 | passt |
| Endivie | 150–190 | 120 | passt |
| Möhre | 115–125 | 110 | passt |
| Zwiebel | 155 | 110 | passt |
| Kopfsalat | 150 (500 dt/ha) | 90 | eher niedrig |
| Feldsalat | 85 | 50 | passt |
| Kartoffel | 180 (450 dt/ha) | 150 | passt |
| Kürbis | 140 (400 dt/ha) | 130 | passt, war 190 |
| Erdbeere | 60 je Abschnitt | 90 im Jahr | passt |
| Lauch | 250 (600 dt/ha) | 160 | eher niedrig, Hausgarten erntet weniger |
| Gurke | 210 (800 dt/ha) | 140 | passt |
| Zucchini | 250 (650 dt/ha) | 170 | passt |
| Radieschen | 110 | 60 | passt |
| Spinat | 100–190 | 120 | passt |
| Petersilie | 160 bis zum 1. Schnitt | 110 | passt |
| Dill | 85 | 70 | passt |

### Gartenvögel im Mai (NABU, Stunde der Gartenvögel 2016, bundesweit)

Anteil der Gärten mit der Art in einer Zählstunde. Ein Monat im Garten sieht mehr als eine Stunde, das Modell darf also darüber liegen.

| Art | NABU | Modell | Art | NABU | Modell |
|---|---|---|---|---|---|
| Amsel | 97 % | 95 % | Ringeltaube | 44 % | 55 % |
| Kohlmeise | 86 % | 85 % | Feldsperling | 39 % | 45 % |
| Blaumeise | 77 % | 80 % | Rabenkrähe | 29 % | 40 % |
| Elster | 71 % | 72 % | Buntspecht | 29 % | 30 % |
| Haussperling | 64 % | 70 % | Hausrotschwanz | 23 % | 30 % |
| Rotkehlchen | 56 % | 56 % | Mauersegler | 20 % | 35 % |
| Star | 53 % | 60 % | Mehlschwalbe | 18 % | 25 % |
| Buchfink | 49 % | 50 % | Rauchschwalbe | 9 % | 15 % |
| Grünfink | 44 % | 45 % | | | |

### Solarstrom (PVGIS 5.3)

15° nach Süden wie das Pultdach des Schuppens, je Standort (`PVLOC` in `46-strom.js`); Ulm 1 056 kWh je kWp im Jahr. Neigung, Ausrichtung und Dachtyp rechnet seit `v0.39` eine Formel, geprüft gegen zwei bekannte Jahreswerte.

### Noch ohne Quelle

- **Stickstoff:** Tomate 200, Basilikum 80, Ringelblume 60, Phacelia 80 stehen nicht in der Verordnung. Mangold 150, Erbse 50, Rote Bete 160, Paprika 170, Schnittlauch 80, Thymian 40, Salbei 60, Pfefferminze 100 sind noch nicht nachgeschlagen, ebenso die Kulturen aus Ligurien und Japan.
- **Vögel:** Winterwerte und Werte je Bundesland. Eichelhäher (25 %) und Türkentaube (19 %) gehören zu den 20 häufigsten Arten, fehlen aber im Spiel.

## 7. Quellen

**Wachstum und Wasser**
- Allen, Pereira, Raes, Smith (1998): *Crop evapotranspiration*, FAO Irrigation and Drainage Paper 56. https://www.fao.org/3/X0490E/X0490E00.HTM
- de Wit et al. (2019): 25 years of the WOFOST cropping systems model. *Agricultural Systems* 168.
- Spitters, Schapendonk (1990): LINTUL, *Plant and Soil* 123. Monteith (1977): *Phil. Trans. R. Soc. B* 281.
- Heuvelink (1996): *Tomato growth and yield*, Wageningen. Jones et al. (1991): TOMGRO, *Trans. ASAE* 34.
- Forsythe et al. (1995): Tageslänge, *Ecological Modelling* 80.
- Gradtage: UF/IFAS AE428, https://edis.ifas.ufl.edu/publication/AE428; Oregon State EM 9305, https://extension.oregonstate.edu/catalog/em-9305-vegetable-degree-day-models-introduction-farmers-gardeners

**Stickstoff**
- Düngeverordnung, Anlage 4: https://www.gesetze-im-internet.de
- Feller et al. (2011): *Düngung im Freilandgemüsebau*, IGZ, Heft 4.
- LfL Bayern, Basisdaten Tab. 9c: https://lfl.bayern.de/mam/cms07/iab/dateien/basisdaten25_tabelle_9c_20241125.pdf
- Greenwood et al. (1990): *Annals of Botany* 66. Tei et al. (2002): *European Journal of Agronomy* 18.

**Tomate: Ausgeizen und Entblättern**
- Xiao et al. (2004): *Acta Hort.* 654. https://ishs.org/ishs-article/654_35/
- NIBIO (2023): ein- und zweitriebige Tomaten. https://doi.org/10.3389/fpls.2023.1221163

**Mischkultur**
- Brooker et al. (2015): *New Phytologist* 206.
- Metaanalysen zum Flächengewinn: https://edepot.wur.nl/632108, https://pmc.ncbi.nlm.nih.gov/articles/PMC9011192, Kohl: https://pmc.ncbi.nlm.nih.gov/articles/pmid/36595678
- Uvah, Coaker (1984): Möhre und Zwiebel, *Entomologia Experimentalis et Applicata* 36.
- Chalker-Scott: *The Myth of Companion Planting*. Franck (1980): *Gesunder Garten durch Mischkultur* (Überlieferung).

**Gartenbau allgemein**
- Krug, Liebig, Stützel (2002): *Gemüseproduktion*. Heistinger, Arche Noah (2010): *Handbuch Bio-Gemüse*. Meier (2018): *BBCH-Monografie*, JKI.
