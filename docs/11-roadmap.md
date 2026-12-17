# 11 – Roadmap (Gesamtplan ab 17. Dezember)

Stand: 17. Dezember 2026. Diese Roadmap löst `09-roadmap.md` als Arbeitsplan ab. Sie fasst zusammen:
- die offenen Phasen aus `09-roadmap.md`: 8 Interface-Review, 9 Regionen, 10 Nutztiere, „Für später“, Daten prüfen;
- den Regionen-Umbau aus `10-regionen-umbau.md` (R0–R9, Stand nach R7);
- die neue Liste vom 17. Dezember: Bugs, Defaults, Modi, Tutorial, Weltkarte, neue Regionenauswahl;
- das neue Vorhaben **visuelles Umstyling der Spielgrafik**.

`09` und `10` bleiben als Nachschlagewerk für Details, Quellen und Entscheidungen.

---

## Überblick: vier Spuren

| Spur | Inhalt | Umfang | Wer arbeitet daran |
|---|---|---|---|
| **A – Pflege** | Bugs, Standardwerte, kleine Erweiterungen | klein | Sonnet (genaue Aufträge), Prüfung durch Opus |
| **B – Regionen** | Regionen-Umbau zu Ende führen, dann Inhalte je Region und neue Szenarien | groß | Simulation: Sonnet; Architektur: Opus |
| **C – Spielgrafik** | Stil-Schicht für die 3D-Szene, dann der neue Look | groß | Look-Studie und Architektur: Opus; Umbau Objekt für Objekt: Sonnet |
| **D – Bedienung** | Modi und Komplexität, Interface-Review, Weltkarte, Tutorial | mittel bis groß | Opus (Konzept), Sonnet (Umsetzung) |

Später kommen dazu: Nutztiere, Frühbeet und Gewächshaus, Saatgut in verschiedenen Formen.

### Reihenfolge in Etappen

| Etappe | Inhalt | Warum an dieser Stelle |
|---|---|---|
| **1** | A1 Bugs, A2 Standardwerte | klein, sofort machbar, kein Risiko |
| **2** | Entscheidungen E1–E6 (unten), Look-Studie C1 mit den Inspirationsbildern | Ohne Zielbild wird die Stil-Schicht falsch geschnitten. |
| **3** | C2 Stil-Schicht. Parallel B1: Regionen-Simulation (Tōhoku-Klima, R4b/R4c, Schnee, Kältebedarf) | Die Simulation hängt nicht am Stil. |
| **4** | C3 neuer Look für Süddeutschland | Erst danach regionale Assets bauen, sonst entsteht alles doppelt. |
| **5** | D1 Modi und Komplexität, D2 Interface-Review, D3 Weltkarte und „Meine Gärten“ (R8), A3 Deko-Katalog | Die Weltkarte soll schon im neuen Look entstehen. |
| **6** | B2 Ligurien und Japan (Tōhoku) als volle Pakete, R9 Tests, Start der Erweiterung | |
| **7** | D4 Tutorial | Setzt die neue Modi-Struktur und das Freischalten aus R8 voraus. |
| **8** | B3 Island als erstes Innenraum-Szenario (mit Gewächshaus-Technik) | neue Technik: Klima unter Dach, Kunstlicht |
| **9** | B4 Stufe 2: Tropen und Südhalbkugel (Kerala, Levante, Kenia, Costa Rica) | neue Technik: Kalender nach Regen statt nach Temperatur |

D4 (Tutorial) kann auch vor Etappe 6 kommen, falls die Erweiterung mit Tutorial starten soll (siehe E6).

---

## Spur A – Pflege

### A1 Bugs (klein)
1. **Lichterkette am Schuppen**: Der Endpunkt hängt an einer festen Weltposition. Wird der Schuppen versetzt, bleibt die Kette stehen. Lösung: Der Schuppen bekommt einen **Befestigungspunkt** (Socket) in seinem eigenen Koordinatensystem. Die Kette liest ihn bei jedem Aufbau neu aus. Dateien: `85h-strom.js` (Lichterkette ab Zeile 56), `60b-schuppen.js` oder `28-schuppen.js` für den Punkt. Test: Schuppen versetzen, Kettenende liegt am neuen Ort.
2. **Leiter am Baum**: Die Leiter steht zu weit weg oder im Stamm, weil der Abstand aus der ganzen Krone berechnet wird. Lösung: Abstand aus dem **Stammradius** in Arbeitshöhe. Der Drehpunkt der Leiter liegt dort, wo die Holme den Stamm oder Ast berühren. Datei: `64-figur.js` (Leiter ab Zeile 451). Test: bei jungem und altem Baum und bei Spalier liegt die Spitze der Leiter am Stamm, ohne ihn zu durchdringen.

### A2 Standardwerte (klein)
- **Hund**: Name **Wolle**, Fell **schwarz-weiß**, später änderbar. Heute ist `DOG0` in `16-haustiere.js` „Fiete, braun“. Für schwarz-weiß braucht es ein neues Fell mit Flecken; heute hat jedes Fell nur Grund-, Dunkel- und Hellton. Bestehende Spielstände behalten ihren Hund.
- **Besuchskatzen**: fester Namenspool **Willy, Bo, Nala, Luna**. Heute heißen sie Mimi, Luna, Karlo und Paula (`15-region-sued.js`). Charaktere und Fellfarben werden neu verteilt, Luna bleibt. Ziele und Texte, die „Mimi“ nennen (z. B. „Schmusekatze“), werden angepasst. Zu klären: Gilt der Pool für alle Regionen (siehe E5)?
- **Eigene Katze**: Der Standard ist heute „Minka, weiß“. Mit dem Pool abstimmen, damit keine Namen doppelt vorkommen.

### A3 Gartenklischee-Deko (mittel, nach C2)
Weißer Plastikstuhl, Bank, Metalltisch, Außendusche, jeweils mit regionalen Varianten (z. B. Ligurien: Eisenstuhl und Mosaiktisch; Japan: Holzbank (Engawa-Stil), Bambusdusche). Dafür gibt es einen **Deko-Katalog** wie den Schuppen-Baukasten. Jeder Eintrag hat Varianten je Region und kann im Profil freigeschaltet werden (R8). Die Teile kommen erst nach der Stil-Schicht, damit sie nicht zweimal gebaut werden.

### A4 Laufend
- Daten prüfen (aus `09`, „Laufend“): Stickstoff für Tomate, Basilikum, Ringelblume und Phacelia; Eichelhäher und Türkentaube.
- Bekannte wackelige Tests: runde12:195, runde14:78. Bei Gelegenheit robuster machen.

---

## Spur B – Regionen

### Wo wir stehen
Umgesetzt sind R0–R3, R4a, R5, R6 Teil 1, R6b und R7. Damit sind Regionen technisch Datenpakete:
- Profil und Gärten sind getrennt.
- Das Klima kommt aus Monatswerten.
- Jahreszeiten-Kalender statt fester Tage.
- Tiere werden über ihre Rollen angesprochen.
- Haustiere sind je Garten eingetragen.
- Hütte, Einfassung, Boden, Klang, Strom und Sprüche stehen im Paket.

Ligurien und Japan sind bisher ein **Gerüst**. Es ist in keinem Menü wählbar und übernimmt Tiere und Pflanzen noch von Süddeutschland.

### Neue Regionenauswahl (17.12.)
**Kern-Regionen**, jede mit deutlich anderem Spielgefühl:

| Region | Garten | Spielgefühl | Neue Technik |
|---|---|---|---|
| **Süddeutschland** | Stückle / Gütle | gemäßigt, vier Jahreszeiten, das ausgewogene Grundspiel | – (vorhanden) |
| **Japan, Tōhoku** | Katei saien (Inspiration: *Little Forest*) | Regenzeit (Tsuyu), kompakt, langer schneereicher Winter, Einmachen und Vorrat | Schneedecke, Vorräte für den Winter |
| **Ligurien** | Orto / Fasce | mediterran, Steinterrassen, Trockenmauern, Schatten und Wasserknappheit | Wasser als knappe Ressource; Terrassen (siehe E2) |
| **Island** | Gróðurhús | Gewächshaus mit Erdwärme, man spielt **drinnen**, das Wetter draußen ist Kulisse | Innenraum-Szenario: Klima unter Dach, Heizung, Kunstlicht im dunklen Winter |

**Stufe 2**:

| Region | Garten | Neue Technik |
|---|---|---|
| Südindien / Kerala | mehrstöckiger Agroforst-Hausgarten | Schichten übereinander: Kokospalme, Bananen, Pfeffer, Gemüse; Lichtmodell mit mehreren Ebenen |
| Syrien / Levante | Bustān / Innenhofgarten | Mikroklima im Hof, Zisterne, Schatten durch Mauern und Weinlaube |
| Kenia | Shamba / Urban Farming | Trockenzeit, Wassertanks, Sackgärten |
| Costa Rica | Huertas caseras | Regen- und Trockenzeit, sehr schnelles Wachstum |

**Optional**: Andenraum (Hochland-Terrassen), arider Wüstenrand (Milpa, Olla-Bewässerung), Südhalbkugel mit umgekehrten Jahreszeiten.

**Gegenüber dem 14.12. geändert**: Brasilien und Kanada fallen weg, Island, Kerala, Levante und Costa Rica kommen dazu. Japan wird Tōhoku statt Tokio, Kyōto und Kanazawa. Norddeutschland wird nicht mehr genannt (siehe E4).

### B1 Regionen-Simulation zu Ende (Etappe 3, unabhängig vom Stil)
- **Tōhoku-Klima**: Monatswerte für zwei oder drei Standorte, etwa Morioka (Iwate, nahe am Schauplatz von *Little Forest*), Sendai und Yamagata. Dazu Taifun-Wahrscheinlichkeiten (in Tōhoku seltener als in Tokio). Die vorhandenen Daten für Tokio, Kyōto und Kanazawa bleiben als Reserve.
- **Schneedecke**: Prüfen, ob das Modell Schnee als Zustand kennt (Boden gefroren, Beete ruhen, Schnee schützt vor Kahlfrost). Wenn nicht: einbauen. Süddeutschland darf sich dadurch nicht ändern, oder nur bewusst und mit Begründung (Vergleichsstand).
- **R4b**: Pflanzungen über den Jahreswechsel (Knoblauch, Saubohne, Winterzwiebel, Wintersalat). Wichtig für Ligurien, dort ist der Winter die Hauptsaison.
- **R4c**: immergrüne Obstbäume (Zitrone, Olive) mit Frostgrenze; dazu, dass zu wenig Kälte die Blüte schwächt (bisher treibt der Baum nach mildem Winter nur später aus).
- **Wasserknappheit** (Ligurien): Regentonne und Zisterne mit begrenztem Vorrat, Gießen kostet Wasser, Mulch und Schatten sparen es. Der Wasserhaushalt im Modell ist vorhanden; neu ist der Vorrat als Grenze.

### B2 Ligurien und Japan als volle Pakete (Etappe 6)
Je Paket:
- Kulturen (Recherche 9.1, rund 30 für den Start), Obst, Vögel und Wildtiere über Rollen, Haustiere, Besuchskatzen und -tiere (in Japan z. B. Affen als wilde Gäste);
- Hütte und Einfassung im neuen Look, Klang, Sprüche, Rezepte, Ziele, Kleidung;
- Standardgarten (`g0`).

Danach R9: Rauchtest je Region, Paketprüfung, Wechsel der Gärten. Dann **Start der Erweiterung**.

### B3 Island – das erste Innenraum-Szenario (Etappe 8)
Ein Szenario ist mehr als ein Reskin. Das Paket bekommt die Art `drinnen`:
- **Klima unter Dach**: Die Temperatur kommt aus Erdwärme und Lüften, nicht aus dem Außenwetter. Frost gibt es nur bei einem Ausfall. Die Luftfeuchte ist ein eigener Wert (Schimmel, Krautfäule).
- **Licht**: Im isländischen Winter gibt es kaum Tageslicht, also Pflanzenlampen mit Strom (an Phase 6.5 anknüpfen). Im Sommer ist es fast immer hell, also schattieren.
- **Kulisse**: Draußen sieht man Wetter, Schnee, Polarlicht und Mitternachtssonne durch Glas. Das Wetter wirkt nur indirekt (Schneelast, Sturm, Licht).
- **Kein Regen**: Gießen und Bewässerung sind Pflicht; Bestäubung durch Hummelkasten oder von Hand.
- Dieselbe Technik dient später dem **Frühbeet und Gewächshaus** in allen Regionen (bisher „Für später“ in `09`). Deshalb hat Island Vorrang vor Stufe 2.

### B4 Stufe 2: Tropen und Südhalbkugel (Etappe 9)
- **Kalender nach Regen**: Der Jahreszeiten-Kalender aus R5 richtet sich nach der Temperatur (Frühlingsbeginn, Sommerspitze, Herbstende). In den Tropen gibt es keinen Winter. Dort zählen Regen- und Trockenzeit. `SEASDEF` bekommt deshalb eine zweite Art von Bezugspunkt: Beginn und Ende der Regenzeit.
- **Südhalbkugel**: Monatswerte sind schon je Standort hinterlegt. Zu prüfen sind feste Annahmen wie „Tag 1 ist Winter“ und der Jahreswechsel mitten in der Saison (R4b).
- **Schichten** (Kerala): Bäume über Beeten gibt es schon (Baumschatten). Neu sind mehrere Ebenen und Kletterpflanzen am Baum (Pfeffer).
- **Innenhof** (Levante): Mauern auf allen Seiten, Schatten aus dem Sonnenstand, Zisterne als Wasservorrat (aus B1).

### Später
- **Nutztiere** (Phase 10 aus `09`): Hühner, Laufenten, Ziege, Schaf, je Region andere Rassen.
- **Saatgut, Jungpflanze, veredelte Pflanze** (aus `09`, „Für später“).
- **Sprache passend zur Region** (9.2 in `09`): weiter mit Fragezeichen.

---

## Spur C – Spielgrafik

Ziel: Die Spielgrafik bekommt einen neuen Look nach den Inspirationsbildern: Screenshots von Cozy Games als Nordstern für die Grafik, Kunstdrucke für Farbe und Stimmung. Die Bedienoberfläche ist ein eigenes Thema (Spur D).

### Einschätzung zur Reihenfolge
Die Idee ist richtig: zuerst die Grafik so umbauen, dass der Stil wechselbar ist, ohne dass die Simulation darunter etwas merkt. Zwei Ergänzungen:

1. **Vor der Stil-Schicht steht eine kurze Look-Studie.** Erst wenn klar ist, was der neue Look braucht, weiß man, wo man schneiden muss. Mögliche Bausteine:
   - nur andere Farben und Licht;
   - weichere Formen, Umrisslinien;
   - gemalte Texturen;
   - Nachbearbeitung wie Körnung, Unschärfe in der Ferne, Farbstimmung;
   - andere Pflanzenformen.

   Wer die Schicht vorher baut, abstrahiert leicht das Falsche.
2. **Region und Stil sind zwei getrennte Achsen.** Die Region sagt, *was* da steht: Trockenmauer, Kawara-Dach, Plastikstuhl. Der Stil sagt, *wie* es aussieht: Farbpalette, Materialien, Licht, Linien, Nachbearbeitung. So muss jedes regionale Teil nur einmal gebaut werden und erscheint in jedem Stil. Das ist auch der Grund, den neuen Look **vor** den regionalen Inhalten umzusetzen.

### C1 Look-Studie (Etappe 2; braucht die Inspirationsbilder)
- Bilder sammeln und einordnen: Was gefällt an jedem Bild (Farbe, Licht, Formen, Dichte, Kamera, Bewegung)?
- Daraus ein **Stilblatt**: Palette je Jahreszeit und Tageszeit, Materialarten, Licht und Schatten, Umrisse ja oder nein, Nachbearbeitung, Pflanzen- und Baumformen.
- **Prototyp an einer Szene**, als Kopie und ohne Umbau: ein Beet, ein Baum, der Schuppen, ein Stück Wiese im neuen Look. Dazu Vorher-Nachher-Bilder und ein Messwert für die Bildrate auf dem Handy.
- Ergebnis: eine Liste, was die Stil-Schicht können muss.

### C2 Stil-Schicht (Etappe 3)
- **Ein Stil-Paket `STYLE`**, analog zu den Regionspaketen. Darin stehen:
  - Palette mit Namen statt Farbwerten im Code (`erde`, `rasen`, `holz-dunkel`, `laub-sommer` …);
  - Materialfabrik;
  - Licht und Himmel;
  - Nachbearbeitung;
  - Pflanzen- und Baum-„Künstler“, wie in `02-theme-architektur.md` (2.4b) schon angedacht.
- **Szene-Code fragt nur nach Namen.** Kein Bauteil setzt mehr selbst einen Farbwert. Heute stehen die Farben verstreut in den Modulen (Schuppen, Hecke, Bäume, Tiere, Boden). Das ist der eigentliche Umbau, mechanisch und gut in Teilen machbar.
- **Der heutige Look wird der Stil „klassisch“** und muss nach dem Umbau gleich aussehen. Neu dazu kommt ein **Bildvergleich**: feste Szenen (Sommer, Winter, Nacht, Regen; Süd, Ligurien, Japan) als Screenshot. Abweichungen über einer Schwelle sind ein Fehler. Das ist das Gegenstück zum Vergleichsstand der Simulation.
- Wechsel zur Laufzeit: zuerst nur als Entwicklerschalter für Vorher-Nachher. Ob Spielende den Stil wählen dürfen, entscheiden wir später (E3).
- Grenzen: Das Spiel ist eine einzelne HTML-Datei. Texturen also möglichst prozedural oder sehr klein, und die Bildrate auf dem Handy muss halten.

### C3 Neuer Look (Etappe 4)
Schritt für Schritt nach dem Stilblatt, in dieser Reihenfolge:
1. Licht, Himmel und Palette (größte Wirkung, kleinste Arbeit);
2. Boden, Rasen, Wege;
3. Pflanzen;
4. Bäume;
5. Hütte und Objekte;
6. Tiere und Figur;
7. Wetter-Effekte;
8. Hintergrund mit echten Hügeln, Meer und Bambushang (bisher nur Farbverlauf, siehe R7 offen).

Jeder Schritt bringt Vorher-Nachher-Bilder.

---

## Spur D – Bedienung

### D1 Modi und Komplexität (Etappe 5, vor dem Interface-Review)
Heute gibt es Planung und Cozy, dazu „Zuschauen“ als Unterform. Das ist gewachsen, nicht geplant. Vorschlag zur Diskussion: **eine Achse „wie viel will ich steuern“** mit drei klar benannten Stufen:
1. **Zuschauen**: Der Garten läuft, die Figur arbeitet allein, man schaut und streichelt.
2. **Gärtnern** (heute Cozy): Man macht die Handgriffe selbst, mit Hinweisen.
3. **Planen** (heute Planung): Beetplan, Prognose, Daten, alle Werkzeuge.

Dazu die Frage, ob die Stufe je Garten oder im Profil gilt. Die Stufen sind zugleich die Grundlage für das Tutorial.

### D2 Interface-Review (Phase 8 aus `09`, unverändert)
Bestandsaufnahme aller Wege zu jedem Handgriff, Doppelungen finden, eine Regel für das Antippen, eine Stelle pro Handgriff, gleiche Wörter. Mit der neuen Modi-Struktur aus D1 als Rahmen.

### D3 Weltkarte und „Meine Gärten“ (R8)
- **Weltkarte** im Stil des Spiels (nach C3) zur Regionenauswahl: jede Region als kleine Szene oder Vignette, dazu Jahr und Stand des Gartens.
- **R8** wie geplant: Kleidung als Katalog mit Herkunft, Ziele nach Art (Können, Garten, Region), Naturbuch, Rezepte je Region.
- **Ein gemeinsamer Mechanismus zum Freischalten im Profil** für Kleidung, Deko (A3), Regionen (falls gewünscht) und die Schritte des Tutorials.

### D4 Tutorial (Etappe 7)
Schrittweise Einführung, die Funktionen nach und nach erklärt **und freischaltet**:
- Baut auf D1 (Stufen) und D3 (Freischalten) auf. Jede Funktion bekommt eine Kennung, das Tutorial schaltet Kennungen frei.
- Ablauf etwa: erstes Beet säen → gießen → Wetter lesen → ernten → Kompost → Bäume → Planung.
- Wer schon spielt, kann es überspringen. Alte Spielstände gelten als „alles frei“.
- Je Region ein kurzer Einstieg, der das Besondere zeigt: Regenzeit, Wasserknappheit, Gewächshaus.

---

## Entscheidungen, die vor Etappe 2 fallen sollten

| | Frage | Vorschlag |
|---|---|---|
| **E1** | Japan: Tōhoku statt Tokio, Kyōto, Kanazawa – auch für den Start? | Ja, Tōhoku passt zu *Little Forest* und bringt Schnee als Kontrast zu Ligurien. Klima neu holen (B1). |
| **E2** | Ligurien: Am 14.12. hieß es „flach mit Trockenmauer am Rand“, die neue Liste nennt Steinterrassen (Fasce). | Start flach mit Trockenmauer. Terrassen kommen später als Ausbau. Heute ist der Garten eine Ebene; Höhenstufen ändern Raster, Kamera, Wasserlauf und Platzierung. Das ist ein eigenes großes Paket. |
| **E3** | Soll der Stil für Spielende wählbar sein oder nur intern? | Zuerst nur intern. Wählbar nur, wenn beide Stile gepflegt werden sollen; das verdoppelt die Arbeit an jedem neuen Teil. |
| **E4** | Norddeutschland: weiter als interne Probe-Region? | Nicht mehr nötig, Ligurien und Japan haben den Weg schon gezeigt. Streichen oder als kleines Paket für später. |
| **E5** | Besuchskatzen-Namen Willy, Bo, Nala, Luna: für alle Regionen oder nur Süddeutschland? | Für Süddeutschland. Andere Regionen bekommen eigene Gäste (Japan z. B. Affen). |
| **E6** | Start der Erweiterung mit drei Regionen (Süd, Ligurien, Japan) und Island als Nächstes – oder alle vier Kern-Regionen gleichzeitig? Mit oder ohne Tutorial? | Drei Regionen zum Start, Island danach (eigene Technik). Tutorial vor dem Start, wenn neue Spielende angesprochen werden sollen. |

---

## Arbeitsweise (bleibt)
- Arbeit auf dem Branch `claude/vibrant-bohr-vez62v`, der Hauptstand bleibt spielbar.
- Simulation: **Vergleichsstand Süddeutschland** muss gleich bleiben (`tests/vergleich-sued.json`).
- Grafik: ab C2 zusätzlich der **Bildvergleich**.
- Gut beschriebene Pakete gehen an Sonnet. Opus schreibt die Aufträge, prüft (Build, Vergleich, volle Testreihe, Screenshots) und pusht.
- Nie zwei Testläufe gleichzeitig (gemeinsamer Port 4173).
