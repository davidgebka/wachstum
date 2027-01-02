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
- **Reifezeichen („So erkennst du es“, `REIF` in `88b2-gartenbuch-texte.js`)** beschreiben, was man an der echten Pflanze sieht. Sie ändern nichts an der Rechnung. Quellen: Erntehinweise der Hochschulen [Iowa State](https://yardandgarden.extension.iastate.edu/how-to/vegetable-harvest-guide), [New Mexico State](https://pubs.nmsu.edu/_h/H216/), [Purdue](https://www.purdue.edu/hla/sites/yardandgarden/timing-is-critical-to-harvest-vegetables-at-their-peak/), [Michigan State](https://www.canr.msu.edu/resources/vegetable_harvest_tip_sheet), South Dakota State ([Tomatillo](https://extension.sdstate.edu/tomatillos-harvest-and-storage), [Edamame](https://extension.sdstate.edu/edamame-harvest-and-storage)) und [Kalifornien (Chayote)](https://ucanr.edu/node/137350); deutsch [Gartenjournal](https://www.gartenjournal.net/gemuese-ernten) und [Ökotest (Kräuter)](https://www.oekotest.de/freizeit-technik/basilikum-petersilie-minze-co-so-erntet-man-kraeuter-richtig_601439_1.html); [Amarant](https://www.gardeningknowhow.com/edible/grains/amaranth/harvesting-amaranth-plants.htm), [Daikon](https://homesandgardens.com/gardens/when-to-harvest-daikon-radish). Gelesen nur als Zusammenfassung aus der Suche, nicht im Volltext. Ohne Beleg blieb die Zeile leer: Dill, Feldsalat, Johannisbeere, Rosmarin, Negi, Senfspinat, Wasabi, Culantro, Romerito, Nopal.

## 2. Beete

Gerechnet wird je Feld (30 × 30 cm) und Tag in `40-simulation.js`; Kulturen, Abstände und Anbaupausen stehen in `20-kulturen.js`.

| Baustein | Rechnung | Grundlage |
|---|---|---|
| Entwicklung | Wärmesumme über der Basistemperatur der Kultur; Reife zwischen dem 0,6- und 1,6-Fachen der Normaldauer (Orte mit Monatswerten: 0,4 bis 2) | Gradtage (UF/IFAS, Purdue, Oregon State) |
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
- **Blühender Salat** (`blu`, `20-kulturen.js`): Ab der Entscheidung wird das Feld nicht mehr geerntet. Blüten etwa 30 Tage nach der ersten Ernte, reifer Samen nach 55 Tagen; ab der Blüte zählt das Feld wie Ringelblume und Dill als Nahrung für Bestäuber und Nützlinge. Im beheizten Glashaus, kurz vor der nächsten Kultur und im Spätherbst geht es nicht. Zeiten plausibel, nicht belegt.
- **Unkraut, Kompost, Teich, Hecke, Strom, Nutztiere:** Annahmen und Quellen stehen am Kopf der Dateien `28c`, `28d`, `42`, `43`, `46`, `28n` bis `28n6`.

**Kompost:** Die Rotte verdoppelt ihr Tempo je 10 °C und hängt am Verhältnis Grün zu Braun, an Feuchte und Luft. Aus Frischmaterial wird etwa das halbe Volumen.

### Frühbeet, Folientunnel, Gewächshaus (`28h-huelle.js`)
Eine Hülle gehört zu einem Beet und ändert nur dort das Klima. Ohne Hülle rechnet das Spiel genau wie vorher.

| Was | Wie | Beleg |
|---|---|---|
| Wärme am Tag | mehr bei Sonne und geschlossenen Fenstern, wenig nach dem Lüften | Größenordnung belegt (5–20 °C im Folienhaus), Werte je Bauart geschätzt |
| Wärme in der Nacht | wenige Grad, am wenigsten im Folientunnel | belegt, Werte geschätzt |
| Säen und pflanzen | drei bis vier Wochen früher, im Herbst länger; nie vor dem Beginn der Rechnung Mitte März | belegt für Tomaten |
| Wasser | kein Regen, dafür weniger Verdunstung | plausibel, Werte geschätzt |
| Krautfäule | kein Regen auf den Blättern, deshalb kaum Befall | belegt wie beim Regendach |
| Hitze | ab etwa 30 °C fallen Blüten ab, ab 38 °C verbrennen Pflanzen | belegt, Stärke geschätzt |
| Längere Ernte | Wurzel aus dem Verhältnis der Erntezeiten, höchstens ein Drittel mehr | geschätzt |

- **Lüften** kennt zwei Regeln: „bleibt zu“ und „wird gelüftet“ (am Tag offen, in kühlen Nächten zu). Beim Frühbeet liegen die Fenster an warmen Tagen ganz daneben, dann regnet es hinein. Der Fensteröffner mit Wachs macht es von selbst.
- **Versäumtes Lüften** zählt nur an Tagen, die man erlebt. War das Spiel zu, hat die Figur gelüftet. Reifetermine rechnen immer mit guter Lüftung, damit sie nicht springen.
- **Grenzen:** keine Schneelast, keine reißende Folie, keine Heizung, keine Weiße Fliege.

### Dauerkulturen und Beerensträucher (`28i-dauer.js`)

| Kultur | Aufbau (Pflanzjahr, 2., 3., 4. Jahr) | Ernte im vollen Ertrag | Beleg |
|---|---|---|---|
| Rhabarber | 0 / 40 / 80 / 100 % | 3,5 kg je Stock, Mitte April bis 24. Juni | Menge und Ende belegt (3–5 kg), Aufbau geschätzt |
| Topinambur | trägt im ersten Winter | 1,4 kg je Pflanze, Ende Oktober bis Dezember | 8–10 Knollen und Erntezeit belegt, Gewicht geschätzt |
| Johannisbeere | 0 / 35 / 75 / 100 % | 2,8 kg je Strauch, Ende Juni bis Juli | geschätzt |
| Himbeere | 0 / 70 / 100 % | 0,6 kg je Feld, Ende Juni bis Juli | geschätzt |

- **Schnitt:** Nach der Ernte alte Triebe herausschneiden (belegt). Wer es lässt, verliert im nächsten Jahr ein Fünftel, nach zwei Jahren zwei Fünftel (geschätzt). War das Spiel zu, hat die Figur geschnitten.
- **Ausläufer:** Topinambur und Himbeere erobern wie die Minze jedes Jahr ein freies Nachbarfeld (belegt, Tempo geschätzt).
- **Vögel** holen Johannisbeeren wie Erdbeeren, Himbeeren kaum (geschätzt). Topinambur erntet das Spiel nur bis Jahresende, in Wirklichkeit geht es bis März.
- **Ligurien** hat nur Topinambur und Himbeere: Rhabarber und Johannisbeere brauchen kalte Winter.

### Bäume ohne Obst (`28m-wald.js`)
Linde, Birke, Eiche, Walnuss und Kiefer in Süddeutschland, Fächerahorn, Rotkiefer und Birke in Japan, Pinie, Zypresse und Steineiche in Ligurien (Paketfeld `wald`). Höchstens drei je Garten, jeder startet mit 2,2 m.

- **Wuchs:** je Art 0,22 bis 0,6 m im Jahr, im ersten Jahr nur 12 cm (Anwachsen). Bei 10 m ist Schluss: Höher würde der Baum den Garten sprengen. Die Werte sind geschätzt; Baumschulen nennen je nach Standort 0,15 bis über 1 m.
- **Schatten:** Kronenkugeln wie beim Obstbaum. Ohne Laub kein Schatten, Immergrüne beschatten das ganze Jahr, die Birke lässt mehr Licht durch.
- **Wurzeln:** trinken und zehren im Umkreis der Krone mit, die Birke am stärksten.
- **Walnuss:** Tomate, Kartoffel, Paprika und Aubergine verlieren über ihren Wurzeln bis zu 35 % Ertrag. Der Hemmstoff Juglon ist belegt, die Stärke im Garten nicht: Die Angaben zu Tomaten stammen von der amerikanischen Schwarznuss, ein Versuch der Uni Kassel mit Weizen, Erbse und Wicke fand kurzfristig keine Wirkung. Im Spiel als „schwach belegt“ gekennzeichnet.
- **Laub:** kommt auf den Kompost. Laub von Eiche und Walnuss und Nadeln bremsen die Rotte um bis zu 45 %.
- **Nadeln und Boden:** Das Spiel lässt den Boden nicht sauer werden. Frische Nadeln sind sauer, eine Mulchschicht verschiebt den Boden aber kaum (weniger als 0,3 pH-Einheiten).
- **Tiere:** Die Linde zählt im Juni und Juli als Bienentracht. Eichen und andere Bäume mit Nüssen oder Zapfen locken Eichelhäher und Eichhörnchen, hohe Bäume den Buntspecht. Die Häufigkeiten sind geschätzt.
- **Umsetzen** geht in den ersten drei Jahren, Fällen großer Bäume nur von Oktober bis Februar (Brutzeit).

### Permakultur (`28j-form.js`)
Ein Beet kann eine Form haben (`form` im Beet). Daraus bekommt jedes Feld Höhe, Wasserspeicher, zusätzlichen Stickstoff und einen Anteil am Regen. Beete ohne Form rechnen wie vorher.

- **Hügelbeet:** anfangs 50 cm hoch, nach fünf Jahren 20 cm, danach ein normales Beet mit etwas besserem Boden. Belegt sind Wärme und Nährstoffe aus der Rotte, das Zusammensacken, die Lebensdauer von etwa sechs Jahren, der höhere Wasserbedarf und die Reihenfolge Starkzehrer, Mittelzehrer, Schwachzehrer. Geschätzt sind die Zahlen: 14 Tage früher säen in den ersten zwei Jahren, 7 in den nächsten zwei, bis 1 °C Schutz in Frostnächten, bis 20 % weniger Regen und 22 % weniger Wasserspeicher auf dem Kamm.
- **Kräuterspirale:** oben trocken, unten feucht (belegt). Der Wasserspeicher fällt von 112 % am Fuß auf 57 % in der Mitte. Mediterrane Kräuter bringen unten bis 15 % weniger, Minze und Schnittlauch oben bis 5 % weniger als normal (geschätzt).
- **Schlüssellochbeet:** Ein Korb in der Mitte nimmt gut die Hälfte der Küchenabfälle, die dann im Kompost fehlen. Nah am Korb ist der Stickstoff am höchsten. Bauweise belegt, Wirkung geschätzt. Echte Schlüssellochbeete sind rund und haben eine Einbuchtung, im Spiel folgt das Beet dem Raster.
- **Zuckermais:** Der Wind bestäubt. Mit weniger als vier Maispflanzen im Umkreis von einem Meter bleiben die Kolben lückig, einzeln zur Hälfte (Richtung belegt, Stärke geschätzt).
- **Drei Schwestern:** Mais, 16 Tage später Stangenbohnen, dazu Kürbis an zwei Ecken. Die Bohne nutzt den Mais als Stütze (85 % einer Rankhilfe, geschätzt). Mehr rechnet das Spiel dafür nicht: Versuche finden mehr Ertrag je Fläche für die Mischung im Ganzen, nicht für jede Pflanze.
- **Wurmfarm:** Erster Humus nach drei Monaten (belegt: NABU), dann alle drei Monate Humus für drei Beete. Eine Gabe wirkt wie Kompost und bringt dazu sofort verfügbaren Stickstoff, weil Wurmkompost reich an Nitrat ist (belegt); wie viel, ist geschätzt (so viel wie eine Gabe Brennnesseljauche). Er macht Schwachzehrer nicht anfälliger.
- **Kaninchen (`28n9-kaninchen.js`):** nie allein, mindestens 6 m² für zwei, täglich Heu und Wasser, Grünes langsam steigern (belegt: TVT-Merkblatt 157). Mist je Tier, die Zahl der Tage bis sie zahm sind und die Temperatur, ab der draußen Futter wächst, sind geschätzt.
- **Haustierpflege (`67e-tierpflege.js`):** Fellwechsel im Frühling und Herbst, das Bad nach dem Winterschlaf und die Abstände beim Käfer sind geschätzt. Ein halber Liter Haare je Bürsten kommt als Grünes auf den Kompost. Wer nichts tut, verliert nichts.
- **Nashornkäfer (`67f-kaefer.js`):** ausgewachsen Juni bis August, die übrige Zeit als Larve in der Erde (belegt). Nur Bild und Aufgabe.
- **Nur Bild:** Hunderassen, Erntegefäße (`82g-gefaess.js`) und Rauchen (`91-leben.js`) ändern keine Rechnung. Was es wann wo gab, steht in `ZEIT`. Die Jahre der Gefäße, von Zigarette und Joint sind Schätzwerte ohne eigene Quelle; für 1490 belegt ist das Rohr mit Tabak.
- **Ausgeizen und Einkürzen (`28e2-geiz.js`):** Tomate: Geiztriebe. Gurke an der Rankhilfe: Seitentriebe bis etwa 50 cm Höhe, für luftige Blätter (belegt; dass es mehr Ertrag bringt, ist es nicht). Paprika: Königsblüte ausbrechen, das regt Triebe und Fruchtansatz an (belegt: Sächsische Gartenakademie). Kürbis: im Juli Ranken nach dem fünften Blatt kappen, weniger und größere Früchte (eine Quelle). Der Mehrertrag von 3 bis 5 % ist geschätzt. Wer nichts tut, erntet wie bisher.
- **Jauche:** 1 kg auf 10 l, zwei Wochen, 1 : 10 verdünnt (belegt). Der Stickstoff je Gabe ist geschätzt. Brennnesseljauche macht Schwachzehrer anfälliger für Blattläuse. Beinwelljauche gibt Fruchtgemüse 2 % je Gabe, höchstens 6 % (Überlieferung).
- **Totholzhecke:** steht sofort 1,10 m hoch und sackt 14 cm im Jahr (geschätzt). Äste nachlegen geht von Oktober bis Februar. Igel, Vögel und Marienkäfer nutzen sie sofort.
- **Zonen:** Der Plan zeigt den Abstand zur Tür (bis 4 m, bis 8 m, weiter). Er rät nur und ändert keinen Ertrag (Überlieferung).

### Wilde Ecke und Bewohner (`29y-wildnis.js`, `43b-bewohner.js`)
Ein aufgezogenes Stück Garten, das niemand mäht. Seine Kraft geht von 0 bis 1: voll ab 4 m² und nach zwei Jahren. Sie wirkt an vier Stellen, immer zum Guten: Bestäuber bis +5 %, Nützlinge gegen Läuse wie bei ein paar Blühpflanzen mehr (+0,3), Schneckenfraß bis −8 %, Läuse am Obstbaum etwas weniger (+0,008 am Tag).
Gemessen mit dem Startgarten jeder Region, 17,6 m² nach drei Jahren: Beete +0,4 bis +4,6 %, Obst +0,3 bis +1,5 %. Ohne wilde Ecke ist jede Zahl genau wie vorher (Test „Wirkung der wilden Ecke“).
Vorbild: Blühstreifen stärken die Schädlingsbekämpfung auf dem Feld daneben im Mittel um 16 %, beim Ertrag schwanken die Studien stark ([Albrecht u. a. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7540530)). Die Größen oben sind daraus vorsichtig geschätzt. Was in eine wilde Ecke gehört: [NABU](https://www.nabu.de/aktiv-werden/naturnah-gaertnern/tiere-im-garten/insektenfreundlicher-garten).
Die Liste der Bewohner (wer zieht wo ein) rechnet nichts. Was Nistkasten, Igel und Teich bewirken, steht bei ihnen. Auch eine Meise in Hecke oder Baumhöhle ist nur zu sehen.

### Langes Gedächtnis (`29z-alter.js`, `59e-alter-bild.js`, `85zh-alter.js`)
Nur Bild, keine Rechnung: Moos, silbernes Holz, ausgetretene Wege, dunkler Boden, dicke Stämme. Die Stärke folgt dem Alter seit Gartenbeginn oder seit der letzten Pflege: 0 bis zu einem halben Jahr, 12 % nach einem, 60 % nach vier, 100 % nach neun Jahren. Wie gern Moos und Flechten wachsen, steht im Paket (`patina`), geschätzt nach dem Klima. Boden zählt die Jahre, in denen ein Beet Kompost oder eine Decke bekam. Alte Spielstände wissen nicht, wo jemand ging: Sie bekommen Pfade von der Hütte zu den Beeten angerechnet.

### Samen, Jungpflanze oder veredelt (`28k-herkunft.js`)
Kulturen mit Vorkultur merken sich, woher die Pflanze kommt (`hk`). Ohne Angabe, also in alten Spielständen, rechnen sie wie früher. Geld gibt es im Spiel nicht; der Preis steht nur im Vergleich.

- **Samen:** brauchen die Tage der Vorkultur auf der Fensterbank, danach Pikieren und Abhärten. Ertrag wie bisher.
- **Jungpflanze:** kommt sofort ins Beet, ohne Fensterbank. Aus dem Gewächshaus ist sie Sonne und Wind nicht gewöhnt (belegt). Im Spiel kostet das 4 % Ertrag, und Schnecken schaden 15 % mehr (geschätzt).
- **Veredelt** (Tomate, Paprika, Aubergine, Gurke, Melone): 12 % mehr Ertrag, 60 % der Fruchtfolge-Einbuße fallen weg, dafür 12 % mehr Nährstoffe und 5 % mehr Wasser. Eine Auswertung von 159 Arbeiten zu Tomaten fand im Mittel 37 % mehr Ertrag, in 65 % der Fälle aber keinen gesicherten Unterschied. Deshalb rechnet das Spiel vorsichtig; die Zahlen sind geschätzt.

### Tisch am Zaun (`28u-tisch.js`)
Alle Zahlen sind Spielwerte. 250 g rohe Ernte sind ein Teller, gekocht reicht dieselbe Menge doppelt so weit, ein Gericht gibt mindestens vier. Kochen und Auftischen verbraucht die Ernte wie das Haltbarmachen (`st.verbr`).

- **Leute am Tag:** zwei, dazu jeder beschenkte Nachbar und jedes verschiedene Gericht, höchstens vier. Bei mehr als 6 mm Regen halb so viele.
- **Tisch:** 14, 24 oder 40 Teller. Eine Hand hilft nach je 25 gegessenen Tellern.
- **Stufen:** 30, 110, 230 und 400 Teller im Jahr. Durchgespielt: Zwei Beete mit wenigen Sorten schaffen etwa 135, vier bunt bepflanzte etwa 525.
- **Andere Gärten** stehen beim Wechseln still. Wer nur die Seite schließt, findet wie bisher bis zu sieben Tage später weiter.

### Alte Sorten weitergeben (`28x-sorten.js`)

Zweck der Ernte in Süddeutschland. Maß: Gärten im Ort (12), in denen eigene Sorten wachsen. Grenze: Platz, Mischung und die eigene Ernte.

- **Belegt:** Herkunft und Geschichte jeder Sorte (Tabelle). Zwiebel, Mangold und Kohlrabi blühen erst im zweiten Jahr. Bohne, Erbse, Salat und Tomate bestäuben sich meist selbst, rund 3 m Abstand reichen; Zwiebel, Mangold, Kohlrabi und Radieschen sind Fremdbestäuber, dort trägt am besten nur eine Sorte im Jahr Samen. In echt braucht es mehrere hundert Meter zu fremden Beständen, das rechnet das Spiel nicht.
- **Spielwerte (geschätzt):** Wer Samen stehen lässt, verliert dort 40 % der weiteren Ernte (`SAMTEIL`). Tage bis zur Samenreife (`SAMREIF`), ein bis drei Tütchen je Feld, bei Mischung die Hälfte. Reifezeit, Ertrag und Anfälligkeit je Sorte (`d`, `y`, `bl`) sind aus den Beschreibungen abgeleitet, nicht gemessen.
- **Vereinfacht:** Das Winterhäuptchen sät man eigentlich im September und erntet im April; im Spiel wächst es wie anderer Salat ab dem Frühjahr. Die Schwabenbohne ist eine Feuerbohne, zählt aber als Bohne. Die zwölf Gärten sind erfunden.

| Sorte | Woher | Quelle |
|---|---|---|
| Bunte Hockerbohne, Rote Einbohne, Schäfermädle, Schwabenbohne, Hecker-Tomate, Siebenbürger Ochsenherz, Winterhäuptchen | Familiensorten, Sortenfunde des Genbänkle | genbaenkle.de, Sortenseiten |
| Langenauer Stangenbohne | im 18. Jh. ins Banat, 2010 zurück | genbaenkle.de, leo-bw.de („Regionalität“) |
| Rote Söflinger Zwiebel, Stuttgarter Riesen, Früher blauer Ulmer Glaskohlrabi | Lokalsorten | genbaenkle.de |
| Höri-Bülle, Bamberger Hörnla, Sennfelder Stiel | Arche des Geschmacks | slowfood.de, stadt.bamberg.de (Sortengarten) |
| Altöttinger Großkopfada, Krimberger Erbse, Würzburger Riesen | bayerische Lokalsorten, wenig überliefert | genbaenkle.de |

Samenbau: alte-gemuesesorten-erhalten.de.

### Die Mauern am Hang (`28w-mauern.js`)

Zweck der Ernte in Ligurien. Maß: Meter Trockenmauer, die wieder stehen. Grenze: Steine und Helfer.

- **Belegt:** Zwölf Freiwillige bauen 4 bis 6 m Trockenmauer am Tag, Anfänger allein 0,5 bis 1 m (conservationhandbooks.com, lowimpact.org), daher 0,4 m je Helfer. Rund eine Tonne Stein je Meter. Angaben für freistehende Mauern, für Stützmauern am Hang fand sich keine eigene Zahl. In den Cinque Terre halbierte sich die Einwohnerzahl seit 1921, viele Terrassen verfielen; Freiwillige und der Park bauen sie wieder auf (parconazionale5terre.it, atlasobscura.com). Nur aus Suchergebnissen, nicht am Volltext geprüft.
- **Spielwerte (geschätzt):** ein Teller Vesper je Helfer, wie viele kommen (`mauerLeute`), zwei Tonnen je Steinfuhre, alle drei Tage. Über 3 mm Regen wird verschoben.
- **Vereinfacht:** 15 m Mauer sind die eigene dritte Terrasse. Das kürzt die Baustelle „Grundstück erweitern“ bis auf die Erde ab.

### Durch den Schneewinter (`28y-vorrat.js`)
Gilt nur für Tōhoku. Der Winter zählt 121 Tage, vom 1. Dezember bis 31. März; eine lange Schneedecke liegt dort ab Ende November (Dossier, JMA Shinjō).

- **Belegt:** Rettich, Kohl und Möhren lagerten im Schneeland in Stroh unter dem Schnee, knapp über dem Gefrierpunkt (MLIT, Texte zu Tokamachi; Dossier: 0 bis 2 °C). Nishiwaga in Iwate legt ganze Rettiche mit Salz im Holzfass ein.
- **Geschätzt:** Mengen je Ladung, Dauer und wie viele Wintertage eine Portion reicht (4 bis 9). Gemeint ist die eigene Beilage auf dem Tisch, nicht die ganze Ernährung.
- **Spielregeln:** Zwei Plätze je Art, jeder Ausbau bringt zwei dazu, höchstens zwei Ausbauten. Eingegrabenes wird nur unter 6 °C richtig süß. Reicht der Vorrat nicht, gibt es Gekauftes.
- **Chinakohl:** Saat Mitte Juli bis Ende August, Ernte ab Ende Oktober, 1,4 kg je Feld (geschätzt, auf 60 × 45 cm).

### Die grüne Kiste (`28z-kisten.js`)
Gilt nur für Südisland, vom 1. November bis 28. Februar.

- **Strom:** 200 µmol je m² und s bei 3 µmol je Joule (gute LED-Lampen, Annahme für 2030) sind 0,067 kW je m² Beet. Mit 36 Lampenstunden am Tag sind das rund 6,6 kWh am Tag und 760 kWh in der dunklen Zeit.
- **Kiste:** je Kultur eine übliche Menge, 1 kg Tomaten, 300 g Salat oder 100 g Kräuter (Spielregel, wie bei den Nachbarn in New York), höchstens 7 Tage alt.
- **Gemessen:** ein ganzes Haus voll einer Kultur bringt je 100 kWh etwa 20 Kisten Salat oder Spinat, 12 Grünkohl, 11 Radieschen, 10 Petersilie, 2 Tomaten.
- **Sparmarken:** 6, 12 und 18 Kisten je 100 kWh am Ende des Winters bringen je 8 Lampenstunden am Tag, ab 8 Kisten.

### Glashaus (`29t-treibhaus.js`)
Gilt nur für Regionen mit `gelaende.innen` und `treibhaus`, bisher Island.

- **Wärme:** Heißes Wasser gibt es am Tag in ganzen Einheiten für Luft, Boden und heißen Topf. Eine Einheit Luft bringt 4 °C (geschätzt), Ventile halten höchstens 22 °C am Tag und 17 °C nachts, im kühlen Haus 15 und 9 °C. Frostfrei bleibt es immer, erfrieren kann nichts. Die Nacht ist nie wärmer als der Tag.
- **Licht:** Tageslicht unter Glas je Monat aus Sonnenstunden und Breite gerechnet, 65 % kommen durch (geschätzt). Eine Lampe bringt 0,72 mol je Stunde (200 µmol je m² und s). Bedarf 6 bis 20 mol je m² und Tag nach Lichtbedarf der Kultur (Größenordnung nach Michigan State University Extension, nur aus Suchtreffern). Lampen brennen nur, wenn Sonne fehlt.
- **Wirkung:** Zu wenig Licht oder Wärme verlängert die Reife und kostet Ertrag, höchstens die Hälfte durch Licht und 40 % durch Kälte (geschätzt). Was am Jahresende steht, wächst im neuen Jahr weiter.
- **Bestäuben:** Mit Hummelkasten zählt ein Tag 0,95, mit dem Pinsel 0,8 (hält 5 Tage), sonst 0,12. Ein Kasten hält 70 Tage (Ohio State und Manitoba: 8 bis 12 Wochen, nur Suchtreffer).
- **Frühe Saat:** Wer an Standorten mit Monatswerten früher sät als üblich, braucht trotzdem die Wärmesumme des üblichen Termins. Ligurien rechnet ab Tag 20 (`startTag`), sonst ab Tag 75. Der Startvorrat an Stickstoff gilt für Mitte März, bis dahin wäscht nichts aus. Wirkung auf den Startgarten Ligurien im Mittel von vier Jahren: 4 % weniger Ernte, Zisternenwasser fast gleich; die anderen Regionen unverändert.
- **Hydroponik:** wächst 1,3-mal so schnell (geschätzt), Nährlösung reicht 14 Tage. Ohne Strom verliert die Rinne am Tag 40 % ihres Wassers.
- **Roboterarm:** gießt, jätet und erntet an einem Beet und braucht dafür 2 Lampenstunden am Tag (Spielregel).
- **Stromausfall:** einzelne Sturmtage im Winterhalbjahr, zwei Tage vorher angesagt (Spielregel).
- **Solarstrom:** Monatswerte der drei Orte sind geschätzt (rund 770 bis 810 kWh je kWp und Jahr); PVGIS war am 23.12.2026 nicht erreichbar.
- **Klima:** Normalwerte 1991–2020 für Reykjavík und Akureyri. Hveragerði hat keine eigene Reihe und bekommt die Werte von Reykjavík.
- **Grenzen:** keine Luftfeuchte, kein CO₂, kein Schattieren. Schädlinge kommen wie im Freien.

## 3. Wetter

- Neun Orte in Süddeutschland und Umgebung rechnen mit einer eigenen Jahreskurve, alle anderen mit Monatswerten 1991–2020 (`39-klima.js`, geprüft gegen `tests/klima-mittel.json`).
- Alle Regionen nutzen das heutige Klima, auch wenn sie in einer früheren Zeit spielen (E11).
- Auf Wunsch lädt das Spiel gemessene Tageswerte von Open-Meteo. Gesendet werden nur die Koordinaten des gewählten Orts.
- **Zu kühl heißt, es reift nicht** (Orte mit Monatswerten): Verglichen wird die Wärmesumme bis zum Ende der Pflanzung mit der, die dieselbe Kultur in Ulm braucht. Wärmeliebende Kulturen (Basis ab 7 °C) tragen unter 60 % nichts und ab 100 % voll, die übrigen werden kleiner (30 bis 100 %). Bäume ebenso, gemessen von der Blüte bis zur Ernte über 7 °C. Die Schwellen sind gesetzt, nicht gemessen. In Reykjavík reift so im Freien keine Tomate, unter Glas schon.
- **Gartenjahr:** Tag 1 liegt kurz nach der Wintersonnenwende, auf der Südhalbkugel am 1. Juli (`jahrAb: 7`). Das Jahr heißt dort 2026/27. Alle Tageszahlen sind Gartentage, erst die Anzeige macht ein Datum daraus (`10-datum.js`).
- **Ohne Winter** (wärmstes und kältestes Monatsmittel weniger als 8 Grad auseinander, immer über 8 °C) teilen Regen- und Trockenzeit das Jahr. Regenzeit ist, wenn mehr fällt als im Monatsmittel des Jahres. Beete werden auch dort erst ab Mitte März gerechnet (Grenze des Modells).
- **Sonne nach Ortszeit:** Der Höchststand folgt aus Länge und Zeitzone (`tz`). Süddeutschland und Ligurien behalten 13:20 Uhr. Für das Licht am Beet zählt nur der Abstand zum Höchststand, deshalb ändert die Uhrzeit keine Ernte.
- **Das Bild hat keine Tageszeit:** Gerechnet wird in ganzen Tagen, gezeigt wird immer etwa anderthalb Stunden nach dem Höchststand. Bei „Spielen“ dauert ein Tag 20 Sekunden, ein Wechsel von Tag und Nacht würde flackern. Regionen mit `scene.uhr` (Südisland: 18 Uhr) zeigen das ganze Jahr diese Uhrzeit; der Himmel wird dann nach dem Sonnenstand hell oder dunkel (`dunkelK`, `85h-strom.js`). Auf Ernte, Licht am Beet und Arbeit hat das keinen Einfluss.
- Jahreszeiten sind Namen statt fester Tage (`47-jahreszeiten.js`), damit der Frühling in Genua früher beginnt als in Ulm.

**Wind (`39b-wind.js`, bisher Ligurien):** Die Tramontana weht vor allem von Spätherbst bis Frühlingsanfang, kalt und trocken bei klarem Himmel (belegt). Häufigkeit je Ort (etwa 15 bis 30 Tage im Jahr, bei Genua am meisten) und Wirkung sind geschätzt: 40 % mehr Verdunstung, 3 bis 3,5 °C kühler, Laub bleibt trocken. Die übrigen Tage gleichen das aus, die Monatsmittel ändern sich nicht. Eine Trockenmauer im Rücken oder eine Hecke auf der Windseite nimmt 70 % der Mehrverdunstung weg, bis zehn Heckenhöhen weit (dass Hecken 5 bis 10 Höhen weit die Verdunstung senken, ist belegt). Gemessenes Wetter bringt keinen Wind mit.

**Mehrere Teiche:** höchstens drei. Für den Garten zählt der am besten besiedelte; Goldfische stören nur im eigenen Teich.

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
- **Grenzen:** kein Feuerbrand, kein Mehltau. Pollen aus Nachbargärten ist ein fester Anteil. Stürme gibt es nur an Standorten mit Taifunen (Japan).
- **Sortenvergleich beim Pflanzen (E49):** Reife ist die Rechnung für einen gedachten erwachsenen Baum im laufenden Jahr, Krankheit und Befruchter stehen in `OSORT`. Herkunft und Eigenschaften neuer Sorten: belegt (Quellen unten, „Obstsorten“), Zahlen für Behang und Fruchtgewicht geschätzt. Bei Xitomacapolin und Elocapolin ist nur der Name überliefert, alle Zahlen sind geschätzt. Mal secco (Zitrone) steht im Text, gerechnet wird es nicht.
- **Schwerer Behang:** Äpfel und Birnen brechen in guten Jahren unter der eigenen Last. Ab 60 % des vollen Behangs und 5 kg am Baum bricht zwanzig Tage vor der Ernte der schwerste Leitast, wenn weder gestützt noch ausgedünnt ist: Er verliert die Hälfte seiner Früchte und ein Viertel seiner Länge. Richtung und beide Gegenmittel sind belegt, Schwelle und Verlust geschätzt. **Änderung am Vergleichsstand Süddeutschland (26.12.2026):** Obst ohne Stützen in Ulm 2027 13,8 statt 15,1 kg, Freiburg 2028 8,0 statt 9,1, Wien 2026 12,4 statt 13,5 und 2027 12,0 statt 13,0. Alle anderen Orte und Jahre, Gemüse und Wasserhaushalt sind unverändert.
- **Sturm:** Er wirft ab etwa fünf Wochen nach der Blüte einen Teil der hängenden Früchte ab, 8 % unreif bis 25 % reif. Stützen senken das auf ein Drittel; in drei von zehn Stürmen brechen sie und bremsen dann kaum noch. Von fast reifem Fallobst sind 60 % brauchbar, wenn man es binnen zehn Tagen aufsammelt. Alle Zahlen sind geschätzt.
- **Wilde Gäste (`WILDART` in `41-schaeden.js`):** Wildschwein (Ligurien), Kaninchen (Süddeutschland), Makaken (Japan) kommen je Saison höchstens zwei- bis viermal. Kaninchen fressen nur, was sie mögen, Makaken nehmen ein Viertel der noch hängenden Früchte je reifem Baum. Ein Zaun hält alle ab, ein Hund in sechs von zehn Fällen, ein Beetzaun schützt gegen Kaninchen, ein Netz den Baum gegen Makaken. Zeiten und Mengen sind geschätzt. In bestehenden Gärten kommen Kaninchen und Makaken erst zehnzehn Tage nach dem ersten Laden, alte Ernten bleiben also gleich. Im Schnee schaut an etwa jedem vierten Tag ein Gast vorbei, der nichts frisst; das ist nur Bild (`91d-winter-wasser.js`), ebenso Schneemann, Duschen und Baden.

## 5. Ertrag: Abgleich

- Kc-Werte für Kartoffel, Zwiebel, Möhre, Kohlrabi und Salat folgen FAO-56.
- Kartoffeln bringen etwa 4 bis 5 kg/m² (Feldertrag 300 bis 450 dt/ha).
- Ein mittlerer Boskoop trägt 4 bis 14 kg; Freiburg blüht mehr als fünf Tage vor Hamburg (`tests/obst.spec.js`).
- Plausible Spannen je Kultur und Ort prüft `tests/modell.spec.js`.

## 6. Geprüfte Daten

Stand der Prüfung: 23. Dezember 2026.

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
| Rote Bete | 250 (600 dt/ha) | 160 | eher niedrig, Hausgarten erntet weniger |
| Daikon | 230 (Rettich, japanisch, 1 000 dt/ha) | 135 | passt |

### Stickstoff aus anderen Quellen (Etappe V, I2)

Für diese Kulturen hat die Verordnung keinen Wert. Die Zahlen stammen aus Auszügen der genannten Quellen, nicht aus den ganzen Tabellen. Am Modell war nichts zu ändern.

| Kultur | Quelle, kg N/ha | Modell | Bewertung |
|---|---|---|---|
| Mangold | Bedarf 180 bei 400 dt/ha (LWK NRW) | 150 | passt |
| Erbse | 85 (Gemüseerbse, LWK NRW, Nmin-Richtwert 2018) | 50 | passt |
| Fenchel | 200 bei 400 dt/ha (LWK NRW, Nmin-Richtwert 2018) | 130 | passt |
| Tomate | Aufnahme 197–398 im geschützten Anbau (ISHS); im Freiland Floridas nur 52–72 | 200 | unteres Ende des geschützten Anbaus, passt zu langer Ernte |
| Paprika | Aufnahme 133–149, in einem Versuch bis 226 (IAEA) | 170 | passt |
| Aubergine | 3–3,5 kg N je t Früchte (Hegde), also 190 bei gut 55 t/ha | 190 | eher hoch, nur bei voller Ernte |
| Artischocke | Aufnahme 112–279 (Übersicht), einzeln bis 400 (ISHS) | 140 | passt |
| Daikon | Aufnahme 120–160 (Präfektur Nagano), 135–150 (Versuch Chiba) | 135 | passt |
| Phacelia | Aufnahme 40–90 (BOKU, Kiel, Kolbe) | 80 | passt |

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
| Grünfink | 44 % | 45 % | Eichelhäher | 25 % | 28 % |
| Türkentaube | 19 % | 22 % | | | |

Im Winter (NABU, Stunde der Wintervögel, Ergebnistabelle mit 102 440 Gärten, Jahr dort nicht genannt): Eichelhäher 19,6 %, Modell 25 %; Türkentaube 13,4 %, Modell 16 %.

### Biberach (Startort Süddeutschland, seit `v0.75`, vorher Buchbach)

Mittel 1991–2020 des Deutschen Wetterdienstes (opendata.dwd.de): Warthausen-Birkenhard (599 m, 3 km entfernt) 8,5 °C und 858 mm, Biberach-Bergerhausen (604 m) 888 mm, Laupheim (539 m) 8,9 °C; Ulm-Mähringen als Bezug 8,6 °C und 792 mm. Für die Stadt auf etwa 530 m folgen `r` 1,1 und `t` 0,1, fast wie vorher in Buchbach (1,08 und 0,1). Solarwerte: Mittel aus Ulm, München und Zürich, weil PVGIS nicht erreichbar war (geschätzt).

### Solarstrom (PVGIS 5.3)

15° nach Süden wie das Pultdach des Schuppens, je Standort (`PVLOC` in `46-strom.js`); Ulm 1 056 kWh je kWp im Jahr. Neigung, Ausrichtung und Dachtyp rechnet seit `v0.39` eine Formel, geprüft gegen zwei bekannte Jahreswerte.

### Noch ohne Quelle

- **Stickstoff:** Basilikum 80, Ringelblume 60, Schnittlauch 80, Thymian 40, Salbei 60, Pfefferminze 100, Rosmarin 45, Oregano 55, Melone 120, Edamame 80, Shiso 85, Negi 155, Komatsuna 110, Rhabarber 170, Topinambur 110, Johannisbeere 80, Himbeere 80. Gefunden sind nur Düngeversuche (Basilikum 104–200, Oregano 80–120 kg N/ha als beste Gabe, Thymian reagiert kaum), das ist keine Aufnahme. Werte für Kräuter stehen in LfL Bayern, Basisdaten, Tabelle 9d.
- **Vögel:** Winterwerte der übrigen Arten und Werte je Bundesland.

### Roboter (`28r-roboter.js`)
Höchstens einer je Garten, nur in Regionen mit `robo` im Paket und passender Zeit. Ohne genug Strom steht er still.

- **Mähroboter:** fährt in der Wachstumszeit jeden zweiten oder dritten Tag, bei 3 mm Regen und mehr gar nicht. 0,15 kWh je Fahrt und 0,01 kWh am Tag für die Station, zusammen etwa 15 kWh im Jahr. Übliche Angaben liegen bei 18 bis 29 kWh für größere Flächen.
- **Nur am Tag:** Nachts sind Igel unterwegs und werden von Mährobotern verletzt (belegt).
- **Weniger Blüten:** In einem Versuch mit 16 Gärten in Massachusetts blühte im selten gemähten Rasen bis zu 2,5-mal so viel, die meisten Bienen kamen bei Mahd alle zwei Wochen (belegt). Im Spiel kommen ohne wilde Ecken 10 % weniger Bestäuber, mit zwei Ecken 6 %, mit vier 1,5 % (geschätzt).
- **Kein Grasschnitt:** Die Halme bleiben liegen. Eine Düngewirkung auf die Beete rechnet das Spiel nicht.
- **Helfer (auf Rollen, Roboterhund, Geländewagen, Drohne):** erfunden. Die Form ändert nur das Aussehen. Er gießt am Tag höchstens das trockenste Beet ohne Roboterarm mit 10 mm und braucht 0,1 kWh.

### Baulücke: Schutt, alter Boden, Nachbarn (`28s-schutt.js`, `28t-nachbarn.js`)
Nur in Regionen mit `schutt`, `altboden` oder `nachbarn` im Paket, bisher New York.

- **Alter Boden:** Unter abgerissenen Häusern steckt Blei aus Farbe und Benzin. Blätter und Wurzeln zählen im Bodenbeet nicht als Ernte, Früchte schon; Hochbeete mit frischer Erde lösen das. Der Anteil am Ertrag im alten Boden (70 %) ist geschätzt.
- **Material (Spielwerte):** 20 Ziegel und 2 Bretter je Karre, 8 Ziegel und 1 Brett je Meter Beetkante, 40 Ziegel und 14 Bretter für die Casita. Ist der Schutt weg, bringt der Sperrmüll alle 14 Tage 10 Ziegel und 3 Bretter.
- **Nachbarn (Spielwerte):** Ein Wunsch gilt 24 Tage, danach 9 Tage Ruhe, Dank nach 1, 3 und 6 Geschenken.
- **Samenbomben:** je Stelle 2 % mehr Bestäuber, höchstens sechs Stellen (geschätzt).
- **Tauben:** Mist je Tier und die Chance, dass eine fremde Taube bleibt (14 % je Flug), sind geschätzt. Eier und Fleisch gibt es nicht.
- **Rundes Beet und Autobeet:** Vorbilder sind Gärten in New York um 1980; Höhen und Wasserhaltung sind geschätzt.
- **Casita:** Das Blechdach zählt mit 5,2 m² als Regenfläche (Spielmaß).

### Kanal und Schlamm (`28zb-schlamm.js`, `29k-kanal.js`)
Nur in Regionen mit `gelaende.kanal` und `schlamm`, bisher Xochimilco.

- **Belegt:** Chinampas sind schmale Beete zwischen Kanälen, aus Seeschlamm und Pflanzen aufgeschichtet, mit Weiden (*ahuejote*) am Rand; Schlamm vom Kanalgrund düngt sie, Setzlinge wachsen in Schlammwürfeln (*chapín*, etwa 7 cm). Wasser steigt aus dem Kanal in den Wurzelraum. Der Markt von Tlatelolco war alle fünf Tage besonders groß, Kakaobohnen dienten als Kleingeld.
- **Schlamm (Spielwerte):** 80 l je Fahrt, eine Fahrt am Tag, 6 l je m² Beet, Platz für 320 l am Ufer, 240 l für eine neue Insel.
- **Kanal (Spielwerte):** Ohne Schöpfen wächst er in 420 Tagen zu, jede Fahrt macht ihn um 11 % klarer. Voller Schlamm senkt das Wasser von unten und die Ladung des Boots. Es geht nichts verloren.
- **Wasser von unten (geschätzt):** Unter 35 % des Speichers saugt der Boden täglich ein Zehntel der Lücke nach, bei zugewachsenem Kanal nur bis 15 % und langsamer. Das Wasser mildert Nachtfrost auf den Streifen um 1,5 °C.
- **Inseln und Brücken (Spielwerte):** bis zu drei neue Inseln, je vier Abschnitte Arbeit; höchstens zwei eigene Brücken je Kanal, je zwei Tage Arbeit. Das Hochklappen für Boote ist erfunden.
- **Truthühner:** Eierzahl und Mist sind geschätzt.
- **Verdunstung:** aus Temperatur und Sonnenstunden gerechnet; der Abgleich mit Messreihen steht noch aus.

### Zeit: was es wann und wo gab (`ZEIT` in `12a-zeit.js`)

Jede Region hat ein Jahr und eine Weltgegend (`jahr`, `welt` im Paket): Süddeutschland 2020, Ligurien 1990, Tōhoku 1980, Südisland 2030, New York 1970, Xochimilco 1490. Gerechnet wird überall gleich, nur die Jahreszahl in der Anzeige ist verschoben; mit echtem Kalender gilt das echte Jahr. Die Jahre im Katalog heißen „spätestens“: Sie sperren nur, was es sicher noch nicht gab, und sagen nicht, dass etwas üblich war.

- **Belegt:** Tomate in Europa 1544, Mais, Bohne, Kürbis und Chili nach 1492; Kartoffel in Japan 1598, Zwiebel dort 1871, Tomate als Zierpflanze im 17. Jahrhundert, viele westliche Gemüse ab 1868; erstes Gewächshaus mit Erdwärme in Island 1924; Wurmkiste 1982, Monobloc 1972, Kräuterspirale 1978, Schlüssellochbeet Mitte der 1990er im südlichen Afrika, kleine Regenspeicher in Tokio ab 1982, 1 000-Liter-Container Ende der 1970er, erster Mähroboter im Handel 1995.
- **Maßstab (E36):** ob es technisch möglich war, nicht der Verkaufsstart. Deshalb stehen Wurmkiste, Bokashi, Hügelbeet, Kräuterspirale, Schlüssellochbeet und Nisthilfe auf 1950, Thermokomposter 1955, Kunststoffstuhl und Amamizu-Tank 1960, Solarmodul 1990, obwohl die belegten Produkte oben zum Teil später kamen.
- **Geschätzt:** alle übrigen Jahre, vor allem Kleidung, Möbel, Zierbäume, Nordeuropa außer Glas, und das Hügelbeet. Der Helfer auf Rollen (2028) ist erfunden.
- **Annahme:** Ab 1970 gab es fremdes Saatgut im Versand, auch wo die Pflanze keine Tradition hat (`HANDEL`).
- **Kleidung und Möbel** folgen derselben Regel. In Mexiko vor 1525 gibt es nur, was in `MAZEIT` steht: keine Brille, keine Stiefel, keine Knöpfe, kein Vlies (dafür Rohrgeflecht); Kleidung aus Baumwolle und Agavenfaser.

### Musik (`92-klang.js`, `REG.music`)

Alles wird im Browser erzeugt. Die Weisen sind für das Spiel geschrieben und zitieren kein bestehendes Stück. Eine Weise dauert acht Takte, kommt einmal wieder und macht dann acht Takte Pause; Regen, Schnee und Nacht verlängern die Ruhe. Alle Regionen sind gleich laut (`laut` je Stimme, geprüft in `klang.spec.js`).

| Region | Was klingt | Belegt | Frei gewählt |
|---|---|---|---|
| Süddeutschland 2020 | Hackbrett und Gitarre, Ländler im Dreiertakt, zweite Stimme darunter | Stubenmusik mit Hackbrett, Zither, Gitarre und Bass wird um Biberach gespielt; Ländler prägten die Notenbücher der Dorfmusikanten | Tempo |
| Ligurien 1990 | Mandoline im Sechsachtel, mehrere Stimmen | Trallalero aus Genua: mehrstimmig, eine Stimme ahmt die Gitarre nach | Mandoline und Sechsachtel, mixolydische Tonart |
| Tōhoku 1980 | Shamisen, Shakuhachi, leise Trommel, fünf Töne ohne Halbtonschritte | Min'yō und Tsugaru-Shamisen erlebten in den 1970ern einen Aufschwung; Tonvorrat do re mi sol la | Tempo, Trommel |
| New York 1970 | E-Piano, Bass, Congas, Clave 3-2 | Salsa, Boogaloo und Soul in Loisaida; Congas und E-Piano in Salsa-Bands; die Clave als Rückgrat | dorische Tonart |
| Südisland 2030 | Langspil mit Bordun, zweite Stimme in Quinten | Langspil: eine Melodiesaite, Bordun in Oktave und Quinte; Tvísöngur in gleichen Quinten; seit den 1960ern wiederbelebt | dass man es 2030 so spielt, die schwebende Glocke |
| Xochimilco 1490 | Tonflöte, Rassel, Holztrommel | Flöten aus Ton, Rasseln und die Schlitztrommel *teponaztli* sind aus Funden bekannt | alle Weisen, Tonleiter und Rhythmus: Noten aus dieser Zeit gibt es nicht |

## 7. Quellen

**Zeit**
- Tomate in Europa: https://pmc.ncbi.nlm.nih.gov/articles/PMC8772448/; Kolumbianischer Austausch: https://www.worldhistory.org/Columbian_Exchange/
- Tomate in Japan: https://www.ishs.org/ishs-article/100_10; Kartoffel und Zwiebel in Japan: The Japan Times (22.4.2017), Slow Food „Sapporo Onion“
- Gewächshäuser in Island: https://www.on.is; Schlüssellochbeet: FAO und Wikipedia „Keyhole garden“; Regenspeicher in Sumida: ICLEI
- IBC: https://www.werit.eu; Mähroboter seit 1995: https://www.husqvarna.com

**Roboter**
- Igel: Rasmussen u. a. (2024), *Animals* 14, 122, https://doi.org/10.3390/ani14010122
- Mähen und Bienen: Lerman u. a. (2018), *Biological Conservation*, https://research.fs.usda.gov/treesearch/55816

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
- Landwirtschaftskammer NRW, Bedarfswerte Gemüse: https://www.landwirtschaftskammer.de/gartenbau/beratung/pdf/n-bedarf-gemuese-nrw.pdf und https://www.landwirtschaftskammer.de/gartenbau/beratung/pdf/n-beiblatt.pdf
- Tomate: https://ishs.org/ishs-article/807_47/; Paprika: IAEA-TECDOC-1266; Nachtschattengewächse: Hegde, *Nutrient requirements of solanaceous vegetable crops*.
- Artischocke: https://www.ishs.org/ishs-article/730_37, Übersicht: https://doi.org/10.3390/nitrogen2010004
- Daikon: Präfektur Nagano, https://www.pref.nagano.lg.jp/nogi/documents/29daikon.pdf; Chiba: https://agriknowledge.affrc.go.jp/RN/2030732385.pdf
- Phacelia: BOKU (2017), Zwischenfrüchte und Wurzel; Uni Kiel (2006), *Mitt. Ges. Pflanzenbauwiss.* 18; Kolbe (LfULG 2003).
- Greenwood et al. (1990): *Annals of Botany* 66. Tei et al. (2002): *European Journal of Agronomy* 18.

**Tomate: Ausgeizen und Entblättern**
- Xiao et al. (2004): *Acta Hort.* 654. https://ishs.org/ishs-article/654_35/
- NIBIO (2023): ein- und zweitriebige Tomaten. https://doi.org/10.3389/fpls.2023.1221163

**Gurke, Paprika, Kürbis, Wurmhumus, Stützen** (nur über die Websuche gelesen, die Seiten selbst waren aus der Arbeitsumgebung nicht erreichbar)
- Gurke: https://www.plantura.garden/gemuese/gurken/gurken-ausgeizen. Paprika: https://www.gartenakademie.sachsen.de/download/12_Fachtext_Paprika_GWH_Soe.pdf, https://www.gartenjournal.net/koenigsbluete. Kürbis: https://www.gartenjournal.net/kuerbis-ausgeizen
- Wurmhumus: https://www.nabu.de/umwelt-und-ressourcen/oekologisch-leben/balkon-und-garten/pflege/duengung/24146.html, https://wikifarmer.com/library/de/article/was-ist-wurmkompost-verschiedene-arten-und-wie-man-sie-ueberwacht
- Stützen und Ausdünnen: https://www.gartenjournal.net/apfelbaum-abstuetzen, https://www.schwaebische.de/regional/ostalb/ellwangen/jetzt-muss-ausgeduennt-werden-275440

**Wind**
- Tramontana: https://www.meteoweb.eu/2012/11/la-tramontana-il-famoso-vento-ligure-che-accompagna-i-travasi-di-aria-fredda-padana-verso-il-golfo-di-genova-portando-persino-la-neve-sulle-coste/161575/
- Hecken: https://pure.mpg.de/pubman/item/item_1773312_4/component/file_3047949/Annalen-Meteorologie-27-1992-146.pdf, https://noe.gv.at/noe/Agrarstruktur-Bodenreform/Bodenschutzanlagen_(Windschutzhecken__Mehrnutzenhecken).html

**Mischkultur**
- Brooker et al. (2015): *New Phytologist* 206.
- Metaanalysen zum Flächengewinn: https://edepot.wur.nl/632108, https://pmc.ncbi.nlm.nih.gov/articles/PMC9011192, Kohl: https://pmc.ncbi.nlm.nih.gov/articles/pmid/36595678
- Uvah, Coaker (1984): Möhre und Zwiebel, *Entomologia Experimentalis et Applicata* 36.
- Chalker-Scott: *The Myth of Companion Planting*. Franck (1980): *Gesunder Garten durch Mischkultur* (Überlieferung).

**Unter Glas und Folie**
- Pflanzzeiten: https://www.heimwerker.de/tomatengewaechshaus/, https://de.wikibooks.org/wiki/Handbuch_Gem%C3%BCsebau/_Tomate
- Wärmegewinn: Purdue University, https://www.purdue.edu/hla/sites/hla-happenings/article/high-tunnels-found-effective-for-finishing-cold-tolerant-annuals/; Michigan State University, https://www.canr.msu.edu/hrt/uploads/535/78622/HT-LightTempManagement-2013-10pgs.pdf; Utah State University, https://extension.usu.edu/yardandgarden/research/extending-the-garden-season.pdf
- Hitze und Lüften: Stiftung Warentest, https://www.test.de/Pflanzen-vor-Hitze-schuetzen-Fuer-eine-gruene-Oase-6222061-0/; Fensteröffner: https://www.bauhaus.info/gewaechshaus-zubehoer/vitavia-gewaechshaus-luefter-thermovent/p/25034914

**Dauerkulturen und Beerensträucher**
- Rhabarber: LWG Bayern, https://www.lwg.bayern.de/mam/cms06/gartenakademie/dateien/infoschrift_rhabarber.pdf; Ökotest, https://www.oekotest.de/freizeit-technik/Rhabarber-pflanzen-Mit-diesen-Tipps-gelingt-eine-reiche-Ernte_13804_1.html
- Beerenobst: Sachsen, https://www.gartenbau.sachsen.de/download/Beerenobst_fuer_den_Garten.pdf; Schnitt der Johannisbeere: LWG Bayern, https://www.lwg.bayern.de/mam/cms06/gartenakademie/dateien/schnitt_johannisbeere_infoschrift_3165.pdf
- Topinambur: https://www.gartenjournal.net/topinambur, https://utopia.de/ratgeber/topinambur-einmal-pflanzen-jahrelang-ernten_128815/

**Zugvögel (E49)**

Nur ein Bild, ohne Wirkung. Zeitfenster in `REG.zug`; wo unten nur der Winteraufenthalt belegt ist, sind die Tage geschätzt (Singschwäne in Tōhoku, Kanadagänse im Frühling, Nashornpelikane: nach den Wintermonaten im Vogelbuch).

- Kraniche, Süddeutschland: [NABU](https://www.nabu.de/natur-und-artenwissen/voegel/vogelwissen-und-verhalten/der-kranichzug-2025-zum-nachlesen), [Schwäbische Zeitung](https://www.schwaebische.de/regional/bodensee/ein-gaensehauterlebnis-seltenes-naturschauspiel-ueber-dem-bodensee-2058877); Ligurien: [mentelocale](https://www.mentelocale.it/genova/72073-migrazione-delle-gru-su-genova-tra-i-19-500-e-i-22-mila-uccelli-in-volo-giornata-record.htm)
- Kurzschnabelgänse, Island: Abzug Ende September [Morgunblaðið](https://www.mbl.is/greinasafn/grein/819771/), Winter auf den Britischen Inseln, Ankunft im April [RSPB](https://community.rspb.org.uk/placestovisit/marshside/b/ribble-estuary-blog/posts/postcard-from-iceland)
- Singschwäne überwintern am Kitakami: [Umweltministerium](https://www.env.go.jp/nature/dobutsu/bird_flu/migratory/migration_route.html); Atlantikzugstraße über New York: [NYC Parks](https://prd2.nycgovparks.org/learn/wildlife-in-new-york-city/spring-and-fall-migration), [NYS DEC](https://dec.ny.gov/sites/default/files/2025-04/geeseproblem.pdf)
- Atotolin: [Nahuatl Dictionary](https://nahuatl.wired-humanities.org/node/210527)

**Obstsorten (E49)**

- Liberty: Cornell, [FLS 73](https://ecommons.cornell.edu/bitstream/handle/1813/5079/FLS-073.pdf;sequence=1); Newtown Pippin: [Hudson Valley Apples](https://projects.eh.bard.edu/hvapples/cultivars/newtown-pippin); Reifefolge und Lagerdauer japanischer Äpfel: [Weathernews](https://weathernews.jp/news/202511/170166/)
- Safir und Ungarische Traubige: [LWG Bayern](https://www.lwg.bayern.de/mam/cms06/gartenakademie/dateien/3160b_steinobst.pdf), [Sachsen](https://publikationen.sachsen.de/bdb/artikel/13958/documents/36748)
- Femminello und Monachello (Mal secco): [UC Riverside 3392](https://citrusvariety.ucr.edu/crc3392), [3388](https://citrusvariety.ucr.edu/crc3388); Gentile Bianco: [ckbk, Fico](https://app.ckbk.com/reference/comp88310c10s001ss001e025/fico)
- Saijō: [Präfektur Yamaguchi](https://www.pref.yamaguchi.lg.jp/uploaded/attachment/207363.pdf); Bungo: [Komeri](https://www.komeri.com/contents/howto/html/01060.html), Selbstfruchtbarkeit: [NIFS](https://repository.naro.go.jp/record/2167/files/nifs_report_No16p1-12p.pdf); Tadanishiki: [Yamaguchi](https://www.pref.yamaguchi.lg.jp/uploaded/attachment/207348.pdf)
- Reliance und Contender: [University of Maine](https://extension.umaine.edu/highmoor/wp-content/uploads/sites/48/2025/07/PeachVarieties.pdf); Wellington und Geraldi Dwarf: [Portland Nursery](https://portlandnursery.com/wp-content/uploads/2026/04/Mulberries.pdf), [Raintree](https://raintreenursery.com/collections/all/products/wellington-mulberry)
- Tlacazolahuacatl und Quilahuacatl: [Nahuatl Dictionary](https://nahuatl.wired-humanities.org/node/175987); Xitoma capolin und Helo capolin bei Ray: [Aztec Glyphs](https://aztecglyphs.wired-humanities.org/content/capolin-mdz33r)

**Bäume ohne Obst**
- Rotte von Laub: https://www.gartenjournal.net/laub-kompostieren; Laub im Wald (Linde zwei, Roteiche drei Jahre): Landwirtschaftliches Wochenblatt, https://www.lw-heute.de/mediaarchiv/grab_pic.php?id=17225
- Walnuss: Uni Kassel, https://agroforst-info.de/wp-content/uploads/2025/11/P2.10_Grass_Textor_Uni_Kassel.pdf; University of Wisconsin (Schwarznuss), https://hort.extension.wisc.edu/articles/landscaping-in-spite-of-black-walnuts/
- Nadeln und Boden: https://www.gartenjournal.net/boden-ansaeuern, https://www.promessedefleurs.ie/gardening-tips/the-blog/pine-needles-and-soil-acidity-a-myth-debunked/
- Wuchs: https://www.gartenjournal.net/walnussbaum-wachstum-pro-jahr; Stadt Brandenburg, https://stadt-brandenburg.de/fileadmin/pdf/29/B%C3%BCrgerwald/Steckbriefe_B%C3%A4ume_f%C3%BCr_Baumpatenschaft_2025.pdf

**Permakultur**
- Hügelbeet: https://www.obi.at/magazin/garten/beet/huegelbeet-anlegen, https://www.greencity.de/wp-content/uploads/01_Hügelbeete.pdf, https://utopia.de/ratgeber/huegelbeet-so-legst-du-es-an
- Kräuterspirale: https://www.gartenjournal.net/kraeuterspirale-anlegen, https://utopia.de/ratgeber/kraeuterspirale-bauen-und-bepflanzen-darauf-musst-du-achten_75697/, https://www.obi.at/magazin/garten/beet/kraeuterschnecke-bauen
- Schlüssellochbeet: https://de.wikipedia.org/wiki/Schl%C3%BCssellochgarten, https://www.selbst.de/schlussellochgarten-keyhole-beet-anlegen-47725.html
- Mais: https://utopia.de/ratgeber/zuckermais-anbauen-standort-zeitpunkt-und-ernte, https://www.gartenjournal.net/zuckermais-pflanzen, https://www.gartenjournal.net/zuckermais-ernte
- Drei Schwestern: https://mdpi.com/2077-0472/15/16/1737, https://pmc.ncbi.nlm.nih.gov/articles/PMC7881131, https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2023.1115490/full
- Jauche: https://www.greencity.de/wp-content/uploads/02_Pflanzenjauchen.pdf, https://www.verbraucherzentrale.nrw/node/13643
- Totholz: https://www.nabu.de/aktiv-werden/naturnah-gaertnern/gartenelemente/kraterbeet/aus-totholz-wird-neues-leben, https://utopia.de/ratgeber/benjeshecke-richtig-anlegen-und-schichten_197276/

**Haustiere, Kaninchen, Tabakrohr**
- Kaninchen: https://www.landkreis-passau.de/media/10279/tvt-mb_157_heimtiere-kaninchen_092019.pdf; Mist: https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/garten/duengen-mist
- Nashornkäfer: https://en.wikipedia.org/wiki/Japanese_rhinoceros_beetle, https://www.tofugu.com/japan/pet-beetles-in-japan/, https://animalia.bio/japanese-rhinoceros-beetle
- Hunderassen: https://csmonitor.com/The-Culture/Family/2013/0205/What-is-the-best-dog-breed-The-most-popular-pooches-in-US-since-1880/1960-1982-Poodles-reign-supreme, https://en.wikipedia.org/wiki/Volpino_Italiano, https://en.wikipedia.org/wiki/Lagotto_Romagnolo, https://www.akc.org/expert-advice/dog-breeds/akita-history-hachiko-japanese-breed/, https://en.wikipedia.org/wiki/Icelandic_Sheepdog
- Tabakrohr (acayetl): https://aztecglyphs.wired-humanities.org/content/acayetl-mdz42r, https://mayadecipherment.com/2024/05/17/tobacco-tubes-and-cigarette-history/

**Samen, Jungpflanze oder veredelt**
- Vergleich: https://utopia.de/ratgeber/gute-ernte-gemuese-selbst-saeen-oder-jungpflanzen-kaufen-was-ist-was-besser_808558/, https://www.oekotest.de/freizeit-technik/tomaten-fuer-den-garten-aussaeen-oder-jungpflanzen-kaufen-was-ist-besser_601021_1.html
- Abhärten: https://kleingarten-bund.de/wp-content/uploads/2026/03/2604_gartentipp.pdf, https://www.gartenjournal.net/tomaten-rausstellen
- Veredeln: Grieneisen u. a. (2018), https://link.springer.com/article/10.1007/s13593-018-0507-5; https://toom.de/selbermachen/garten-freizeit/pflanzen/gemuese-anbauen/veredeltes-gemuese/; Veredelungsstelle über der Erde: https://www.plantura.garden/gemuese/gurken/gurken-veredeln

**Gartenbau allgemein**
- Krug, Liebig, Stützel (2002): *Gemüseproduktion*. Heistinger, Arche Noah (2010): *Handbuch Bio-Gemüse*. Meier (2018): *BBCH-Monografie*, JKI.

**Musik**
- Süddeutschland: https://www.schwaebische.de/regional/biberach/kappel/ueber-allem-leuchtet-der-stern-237807, https://www.schwaebische.de/regional/allgaeu/hergatz/isnyer-stubenmusik-erzaehlt-deutsche-geschichte-339647; Ländler: https://www.museum-digital.de/data/bawue/resources/documents/202210/21155620958.pdf
- Ligurien: https://en.wikipedia.org/wiki/Trallalero, https://www.mdw.ac.at/ive/emm/?PageId=65
- Tōhoku: https://en.wikipedia.org/wiki/In_scale, https://www.senzoku-online.jp/traditional/English/contents/07-tsugaru.html, https://sites.google.com/view/akitaminy/home
- New York: https://carnegiehall.org/Explore/Articles/2024/12/20/Salsas-New-York-History, https://www.latinxproject.nyu.edu/intervenxions/where-we-were-safe-mapping-resilience-in-the-1970s-salsa-scene, https://nyfolklore.org/voices-archives/2011/37-1-2/VOICES-ss2011-37-1-2_24-31-jottar.pdf
- Südisland: https://en.wikipedia.org/wiki/Langspil, https://en.wikipedia.org/wiki/Icelandic_folk_music

**Eigene Wege**
- Süddeutschland, Rindenmulch und Kies: https://www.gartenjournal.net/gartenweg-rindenmulch, https://www.obi.de/magazin/garten/gartengestaltung/gartenweg-mit-rindenmulch-anlegen; alte Ziegel ohne eigene Quelle für die Gegend.
- Ligurien, Crêuza (Ziegelstreifen zwischen Kieseln): Universität Genua, https://iris.unige.it/handle/11567/1096564; Platten aus dem Stein der Trockenmauern ohne eigene Quelle.
- Tōhoku, Trittsteine: https://projects.mcah.columbia.edu/jaanus/node/646, https://japanesegardens.jp/elements/japanese-garden-paths-part-2/
- New York, Ziegel, Beton und Schiefer aus Abbruchhäusern: https://sideways.nyc/2014/06/clinton-garden/. Holzhackschnitzel sind für 1970 nicht belegt und fehlen deshalb.
- Xochimilco, gestampfte Böden: INAH, https://www.revistas.inah.gob.mx/index.php/arqueologia/article/download/22391/23909/48597. Rohrmatten sind belegt (Dossier, Inselbau), als Wegbelag aber angenommen.
- Südisland, Holzbohlen und rote Schlacke (rauðamöl): keine Quelle gefunden, angenommen.
