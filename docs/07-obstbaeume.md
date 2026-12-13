# Obstbäume: Schnitt, Veredeln, Bestäubung

Runde 7 macht aus dem Apfelbaum am Rand ein eigenes Thema. Ein Baum lebt über viele Jahre: Was du im Winter schneidest, zeigt sich im Sommer und im nächsten Jahr. Was du veredelst, trägt erst in zwei oder drei Jahren. Er beschattet die Beete, nimmt ihnen Wasser und Stickstoff und wirft im Herbst Laub auf den Kompost.

Im Garten können bis zu sechs Bäume stehen: Apfel, Birne, Sauerkirsche und Zwetschge, je mit Sorte und Unterlage. Der Beispielgarten hat einen zwölfjährigen Boskoop auf MM106 im Nordosten und eine siebenjährige Hauszwetschge auf Wavit in der Wegschleife. Die Zwetschge ist selbstfruchtbar und als Steinobst kein Pollenspender für den Apfel. Beerensträucher gehören noch nicht dazu: Sie werden anders geschnitten und stehen im Beet, nicht auf dem Rasen.

## 1. Was man sieht und tut

**Planung.** Einen Baum im Bild oder in der Liste im Gartenpanel antippen. Das Panel zeigt:

- **Entwicklungsstand**: Winterruhe (Kälte sammeln), Knospenstadien, Blüte, Fruchtansatz, Junifruchtfall, Erntezeit, Laubfall.
- **Kennzahlen**:
  - Ernteprognose
  - Ernte bis heute
  - Höhe und Krone
  - Licht in der Krone
  - Blütenknospen fürs nächste Jahr
  - Wasser im Wurzelraum
- **Was den Ertrag bremst**: Blütenfrost, fehlender Pollenspender, Bienenwetter, Schorf, Wickler, Monilia, Trockenheit, Schatten in der Krone. Jeweils in Prozent, mit Beleglage.
- **Seitenansicht von Süden**: Stamm, fünf Astgruppen (Mitte, drei Leitäste, Konkurrenztrieb), Laub, Früchte, Wasserschosse und der Platz, den die Unterlage dem Baum lässt. Eine Astgruppe lässt sich antippen.
- **Schnitt**: Vorschläge nach Dringlichkeit und sieben Schnittarten (Wasserschosse, Konkurrenztrieb, Auslichten, Ableiten, Verjüngen, Stark einkürzen, Flach binden). Ein Tipp zeigt zuerst die **Vorschau**:
  - Ernte dieses Jahr
  - Blütenknospen nächstes Jahr
  - Wasserschosse im Herbst
  - Licht
  - Kronenradius
  - Fruchtgröße

  Danach wird geschnitten. Die Vorschau rechnet dasselbe Jahr mit demselben Wetter noch einmal, mit dem zusätzlichen Eingriff.
- **Pflege**: Ausdünnen, Gießen (100 l), Vlies in der Blüte, Wellpappgürtel, Fallobst, Laub rechen, Fruchtmumien, Monilia-Triebe. Es erscheint nur, was gerade passt.
- **Bestäubung**: ob die Sorte selbstfruchtbar ist, welche Pollenspender im Garten zur selben Zeit blühen, wie viele Blütentage Bienenwetter hatten. Nisthilfe für Mauerbienen und Nistkasten für Meisen (derselbe wie im Getier-Teil: Meisen ziehen ein und dämpfen dann die Wickler).
- **Veredeln**: Sorte und Methode wählen, auf die gewählte Astgruppe veredeln. Edelreiser vom eigenen Baum schneiden oder von der Reiserbörse holen.
- **Die nächsten zehn Jahre**: Ertrag und Höhe ohne Schnitt gegen Erhaltungsschnitt mit Ausdünnen, mit Wetter aus dem Klimamodell.
- **Eingriffe des Jahres**, jeder einzeln zurücknehmbar.

Im Gartenpanel stehen die Bäume als eigene Zeilen. Ihre Aufgaben laufen in „Diese Woche“ mit:

- Schnitt im Winter
- Junischnitt
- Binden
- Reiserbörse, wenn ein Pollenspender fehlt
- Umveredeln
- Frost in der Blüte
- Ausdünnen
- Wellpappgürtel
- Fallobst
- Gießen
- Monilia
- Pflücken mit Lagerhinweis
- Laub
- Mumien
- Nisthilfe

Unter „Garten bearbeiten“ pflanzt und rodest du Bäume. Die Sorte und die Unterlage sind wählbar; der Baum bekommt einen freien Platz, bevorzugt im Norden. Danach lässt er sich wie Beete verschieben.

**Cozy.** Bäume haben eine eigene Karte mit Stimmung:

- ruht
- blüht
- friert
- durstig
- trägt schwer
- krank (Schorf)
- erntereif
- zu dicht
- zufrieden

Ein Tipp führt die Figur zum Baum. Große Knöpfe zeigen nur, was heute geht: die dringendsten Schnitte, Pflege, Aufpfropfen, wenn Reiser bereitliegen, Bienenhotel. Die Lupe zeigt Gründe und Ertrag. Die Samentüten haben eine **Reiserbank** mit allen Sorten, die im Garten wachsen oder deren Reiser du geholt hast.

Ziele:

- erster Obstbaum
- Schnitt
- Ausdünnen
- erste Obsternte
- angewachsene Veredlung
- Familienbaum mit drei Sorten
- Mauerbienen
- Meisen

## 2. Das Modell

Jeder Baum hat einen **Zustand am Jahresbeginn**: Alter, fünf Astgruppen und vier Werte, die ins nächste Jahr tragen.

- **Astgruppe**: Richtung, Winkel aus der Senkrechten, Länge, Dichte, Wasserschosse, Alter des Fruchtholzes, Sorte, Blütenknospen.
- **Wuchsreiz**: aus Schnitten im Spätherbst.
- **Schorf-Inokulum**: im Falllaub.
- **Wickler-Population**.
- **Monilia-Druck**.

`treeYear` (in `45-baum.js`) rechnet daraus Tag für Tag ein Jahr und gibt den Zustand fürs nächste Jahr zurück. Beim Jahreswechsel wird der Endzustand zum neuen Startzustand.

| Baustein | Rechnung | Quelle, Beleglage |
|---|---|---|
| Winterruhe | Kältestunden 0–7,2 °C ab 1. November; Bedarf je Art (Apfel 1000 h). Nach milden Wintern treiben Knospen unregelmäßig aus (bis −30 % Ansatz) | Chilling-Hours-Modell (Weinberger); belegt, Werte gerundet |
| Austrieb und Blüte | Wärmesumme über 4,5 °C nach erfülltem Kältebedarf, verglichen mit dem Mittel von Ulm 2001–2012 zur bekannten Vollblüte der Art; Sorten blühen bis vier Tage früher oder später | DWD-Phänologie; plausibel. Freiburg blüht im Modell gut eine Woche vor Hamburg |
| Blütenfrost | Kritische Temperaturen je Knospenstadium (10 % und 90 % Ausfall, z. B. Vollblüte −2,2 / −4 °C), bis zwei Wochen nach der Blüte für junge Früchte. Vlies: +2,5 °C bei Bäumen bis 2,8 m, sonst kaum | WSU-Tabellen; belegt |
| Bestäubung | Selbstfruchtbarkeit je Sorte; triploide Sorten (Boskoop, Gravensteiner) geben keinen Pollen. Pollenspender: diploide Sorte derselben Art im Garten, Blüte höchstens sechs Tage versetzt, nicht erfroren. Ohne Spender Pollen aus Nachbargärten (Apfel 50 %). Bienenwetter: Blütentage über 13 °C, mit Mauerbienen 11 °C | belegt (Befruchtersorten, Mauerbienen) |
| Fruchtansatz | Blütenknospen × Frostüberleben × Bestäubung × Bienenwetter × Kälte; Junifruchtfall wirft einen Teil des Überbehangs ab | plausibel |
| Ausdünnen | höchstens eine Frucht je Büschel: weniger Äpfel, größere Früchte, und der Baum legt fürs nächste Jahr wieder Blütenknospen an | belegt (Alternanz, Fruchtgröße) |
| Alternanz | Blütenknospen fürs nächste Jahr sinken mit dem diesjährigen Behang, je nach Sorte (Boskoop und Elstar stark, Rewena schwach) | belegt; Stärke geschätzt |
| Ertrag | Kronenfläche × Ertrag je m² (Apfel 4 kg) × Behang × Fruchtgröße × verwertbarer Anteil (Schorf, Wickler, Monilia) | Erfahrungswerte; plausibel |
| Schorf | Infektion, wenn die Blattnässe die Mills-Tabelle erreicht (z. B. 9 h bei 12 °C). Ascosporen bis Ende Juni an Regentagen, danach Konidien von vorhandenen Flecken. Dichte Kronen bleiben länger nass. Laubrechen senkt das Inokulum fürs Frühjahr deutlich | Mills-Tabelle; belegt |
| Wickler | Wärmesumme über 10 °C: erste Generation 230–520, zweite 850–1100 nur in warmen Jahren. Wellpappgürtel, Fallobst und Meisen senken die Population | plausibel |
| Monilia | Sauerkirsche: Spitzendürre bei Regen in der Blüte, Schnitt bis ins gesunde Holz. Apfel und Zwetschge: Fruchtfäule, Mumien tragen sie weiter | plausibel |
| Wasser | Wurzelraum je Unterlage (M9 65 mm, Sämling 170 mm), Verdunstung nach Laub. Trockenstress kostet Fruchtgröße und Triebwachstum | plausibel |
| Triebwachstum | vom Austrieb bis Ende Juli, nach Unterlage, Alter, Wuchsreiz, Wasser und Behang. Stößt an Höhe und Breite der Unterlage | Modell |
| Licht in der Krone | aus Dichte der Astgruppen, Wasserschossen und Konkurrenztrieb; wirkt auf Fruchtgröße, Blütenknospen und Schorf | Modell |

### Schnitt

Jeder Schnitt ändert Astgruppen und setzt einen Wuchsreiz:

- **Winterschnitt** regt an. Was nach dem 1. November geschnitten wird, wirkt erst im nächsten Jahr.
- **Sommerschnitt** (Mitte Juni bis August) beruhigt.

| Schnitt | Wirkung |
|---|---|
| Wasserschosse entfernen | im Winter geschnitten treiben sie neu, im Sommer ausgerissen kaum |
| Konkurrenztrieb entfernen | Krone heller und niedriger, etwas weniger Früchte im selben Jahr |
| Auslichten | Dichte sinkt, mehr Licht; im Winter kostet es ein paar Blütenknospen |
| Ableiten | Ast kürzer und flacher. Schlägt das Modell vor, wenn ein Ast über ein Beet ragt oder für die Unterlage zu lang wird |
| Verjüngen | altes Fruchtholz zurück auf jung: kleinere Ernte jetzt, größere Früchte später |
| Stark einkürzen | Ast halb so lang, starker Reiz: viele Wasserschosse. Zeigt, warum man nicht kappt |
| Flach binden | steile junge Äste sinken über einige Wochen auf etwa 60°: ruhigerer Wuchs, mehr Blütenknospen |

Kirschen schneidet man nach der Ernte, Apfel, Birne und Zwetschge im Winter. Ableiten, Auslichten und Wasserschosse gehen auch im Sommer.

### Veredeln

| Methode | Zeit | Gelingen | Besonderheit |
|---|---|---|---|
| Kopulation | März bis kurz nach dem Austrieb | 72 % | braucht einen jungen, bleistiftdicken Trieb |
| Rindenpfropfen | ab Austrieb, wenn sich die Rinde löst, bis Ende Mai | 85 % | Ast wird auf einen Stummel gekürzt |
| Okulation | Mitte Juli bis Ende August | 78 % | das Auge treibt im nächsten Frühjahr |

Rindenpfropfen und Kopulation brauchen Edelreiser, die im Winter geschnitten wurden. Okulation braucht frische Triebe der Sorte aus dem Garten. Das Gelingen hängt zusätzlich von der Temperatur der folgenden zwei Wochen und vom Zeitpunkt ab. Ob ein Reis anwächst, wird aus Baum, Ast, Jahr, Tag, Sorte und Methode fest abgeleitet. Dieselbe Handlung gibt also immer dasselbe Ergebnis, in beiden Modi. Birnen auf Quitte vertragen nicht jede Sorte (Williams nur mit Zwischenveredlung).

Mit drei Sorten auf einem Baum entsteht ein Familienbaum. Eine diploide Sorte auf einem Ast des Boskoop macht ihn zum eigenen Pollenspender.

### Verbindung zu den Beeten

- **Schatten**: Die Krone ist eine Kugel, deren Größe und Laub sich mit dem Tag ändern; sie geht in die Lichtrechnung jedes Feldes ein.
- **Wurzeln**: In Feldern unter der Krone, abhängig von Abstand, Unterlage und Alter, nehmen sie den Kulturen Wasser und Stickstoff.
- **Gießen**: 100 l kommen aus der Regentonne, solange sie reicht.
- **Laub**: Das Herbstlaub kommt auf den Kompost.
- **Ernte**: Obst zählt zur Ernte des Gartens, im Vorratskorb und im Jahresrückblick.

## 3. Prüfung

`tests/obst.spec.js`:

1. Der Beispiel-Boskoop trägt im mittleren Jahr 4–14 kg (Ulm, Hamburg, Freiburg, Berlin, Wetter 2018–2025); Freiburg blüht mehr als fünf Tage vor Hamburg.
2. Zwei diploide Sorten im Garten heben den Ertrag des triploiden Boskoop um mehr als 30 %. Danach schlägt das Modell Ausdünnen vor. Ausdünnen senkt die Menge, macht die Früchte größer und hebt die Blütenknospen fürs nächste Jahr um mindestens die Hälfte.
3. Konkurrenztrieb entfernen bringt Licht. Wasserschosse im Sommer gerissen treiben weniger nach als im Winter geschnitten. Starkes Einkürzen treibt viele neue. Konkurrenztrieb geht nur im Winter.
4. Schorf: Topaz unter einem Drittel von Boskoop, Elstar über Boskoop. Laubrechen senkt das Inokulum um mehr als 40 %.
5. Veredeln geht nicht ohne Reiser und nicht vor dem Austrieb. Mit Reisern von der Börse wächst ein Rindenpfropfen mit 40–95 % an, und der Ast trägt im nächsten Jahr die neue Sorte.
6. Sauerkirsche, Birne und Zwetschge tragen in den ersten beiden Jahren kaum und ab dem fünften Jahr 2–25 kg.
7. Bedienung in der Planung: Baum antippen, Schnitt-Vorschau, schneiden, Astgruppe wählen, Zehn-Jahres-Rechnung; die Eingriffe überstehen das Neuladen.
8. Cozy: Baumkarte, Stimmung „ruht“ im Februar, ein Schnitt über denselben Befehl.
9. Manipulierte Spielstände: Baum-IDs, Arten, Unterlagen, Zahlen, Eingriffe und Reiserbank werden bereinigt.

`tests/modi.spec.js` prüft zusätzlich, dass `25-obst.js` und `45-baum.js` den Modus nicht kennen und dass Baum-Befehle in beiden Modi dieselben Daten und dieselbe Prüfsumme ergeben. Die Prüfsumme enthält jetzt auch Ertrag, Laub und Wasser aller Bäume.

## 4. Code

| Datei | Inhalt |
|---|---|
| `js/25-obst.js` | Arten, Sorten, Unterlagen, Beispielbaum, Prüfung gespeicherter Bäume |
| `js/45-baum.js` | Baumjahr (`treeYear`), Vorschau, Zehn-Jahres-Rechnung, Schnittvorschläge, Aufgaben, Prüfung jedes Eingriffs (`treeCan`) |
| `js/81-baum-panel.js` | Baum-Panel (Planung), Seitenansicht, Baumkarte und Stimmung (Cozy), Bäume im Gartenbau, Reiserbank |
| `js/78-befehle.js` | `CMD.tact`, `untact`, `structure`, `plantTree`, `removeTree`; Baumaufgaben über `CMD.task` |

Gespeichert werden:

- die Bäume in `gard.trees`
- die Eingriffe in `tacts` (Art, Baum, Tag, Jahr, Astgruppe, Schnitt oder Methode, Sorte)
- die Reiserbank in `st.reiser`

Ältere Spielstände mit `gard.tree` werden beim Laden in einen Boskoop auf MM106 an derselben Stelle übertragen, oder in keinen Baum, wenn er ausgeschaltet war.

## 5. Grenzen

- Astgruppen statt einzelner Äste. Der Schnitt wirkt auf eine ganze Gruppe.
- Kein Feuerbrand, kein Mehltau, keine Blattläuse am Baum, keine Spritzmittel.
- Pollenspender aus Nachbargärten sind ein fester Anteil, kein Zufall.
- Das Gelingen einer Veredlung ist fest abgeleitet, damit beide Modi gleich rechnen; es gibt also kein „nochmal würfeln“ am selben Tag.
- Werte sind gerundete Lehrbuch- und Baumschulangaben. Der Ertrag passt zu Hausgarten-Erfahrungen, ist aber nicht an Messreihen kalibriert.
