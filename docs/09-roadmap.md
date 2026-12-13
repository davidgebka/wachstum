# 09 – Roadmap

Stand: 13. Dezember 2026. Diese Roadmap fasst drei Quellen zusammen:

- die offenen Vorhaben aus `08-oekosystem-und-regionen.md` (Punkte 5, 6 und „Für später“),
- die Beobachtungen aus dem Test vom 12. Dezember (Bugs, Bedienung, Inhalte, Bild, Klang),
- die offenen Prüfungen aus `05-modell-und-funktionen.md` und `08-oekosystem-und-regionen.md`.

Doppelte Wünsche sind zusammengelegt: Die „Katzen mit mehr Abwechslung“ aus dem Test sind Teil von Punkt 5 aus `08`. Das „einheitliche Antippen“ enthält Kompost, Tonne und Schuppen. Die Ausbaustufen von Schuppen und Tonne gehören zur Planungsrunde für Gartenelemente.

Die Reihenfolge folgt einer Regel: Zuerst wird repariert, was das Spielen stört. Danach kommt, was die Bedienung leichter macht, und erst dann kommen neue Inhalte.

## Überblick

| Phase | Thema | Umfang |
|---|---|---|
| 0 | Fehler, die das Spielen stören | klein |
| 1 | Säen und Navigation ohne Scrollen | mittel |
| 2 | Alles antippbar, jeder Zustand sichtbar | mittel bis groß |
| 3 | Mehr Kulturen und der Grasschnitt-Kreislauf | mittel |
| 4 | Katzen, Hund, Schäden, Vogelscheuche (`08`, Punkt 5) | groß |
| 5 | Arbeit sichtbar machen und Baumkronen neu (`08`, Punkt 6) | mittel |
| 6 | Planungsrunde Gartenelemente: Teich, Schuppen-Baukasten, Ausbaustufen | groß |
| 7 | Weitere Regionen | groß |
| laufend | Daten prüfen (NABU, DüV) | klein |

---

## Phase 0 – Fehler, die das Spielen stören

### 0.1 „Ganze Reihe“ tut nichts
Der Knopf in der Leiste der Samentüte (`#brushRow`, `czRow` in `82-editor.js`) sät nicht und gibt keine Rückmeldung.
- Nachstellen und die Ursache finden. Möglich ist, dass `paintCell` die Felder verwirft (Platzbedarf, Saatfenster, `czFree`) oder dass `st.sel` beim Tipp nicht mehr auf das Feld zeigt.
- Wird nichts gesät, muss immer eine Meldung kommen, die den Grund nennt, etwa „außerhalb des Saatfensters“ oder „braucht 2 Felder“.
- Ein Test kommt dazu: Die Reihe in einem leeren Beet füllt alle Felder der Reihe.

### 0.2 Das Spiel hält an und läuft nicht weiter
Mehrere Stellen setzen die Zeit stumm auf null (`setSpeed(0)`):
- „Säen und pflanzen“ öffnen (`ACT.czPick` in `83-cozy.js`). Nach dem Säen oder Zuklappen läuft die Zeit nicht wieder an. Das ist sehr wahrscheinlich der beobachtete Fall.
- Die Frage, ob man selbst gießen will (`czWaterAsk`, `85-spass.js`).
- Das Ende des Vorspulens (`czSkipStop`) und der Jahreswechsel (`ACT.czYear`).
- Das Ende des Rundgangs (`85-spass.js`).

Anforderung: Wer die Zeit für einen Dialog angehalten hat, setzt sie beim Schließen auf das alte Tempo zurück. Hält das Spiel aus einem anderen Grund an, steht sichtbar „Pausiert“ mit einem Knopf „Weiter“ im Bild. Ein Test prüft jeden der genannten Wege.

### 0.3 Hummelsummen zu laut und zu schrill
Das Summen ist ein Dauerton aus zwei Sägezahn-Oszillatoren mit 182 und 193 Hz (`BUZZ` in `92-klang.js`). Es wird mit der Zahl sichtbarer Hummeln lauter, bis zum Dreifachen.
- Deutlich leiser machen und weicher klingen lassen: Sinus oder Dreieck statt Sägezahn, ein schmalerer Filter.
- Nur hörbar, wenn eine Hummel nahe an der Kamera fliegt, und kurz an- und abschwellen lassen statt dauernd.
- Fledermäuse haben zurzeit kein eigenes Geräusch. Kommt eines dazu, dann nur leise und selten.

---

## Phase 1 – Säen und Navigation ohne Scrollen

### 1.1 Säen ohne Scrollen
Nach dem Tipp auf ein Feld liegen die Samentüten oben im Panel, und man muss hochscrollen.
- Die Samentüten öffnen sich in einer festen Leiste am unteren Bildrand, so wie die Leiste der Samentüte. Auf dem Handy wird das ein Blatt, das man hochzieht.
- Alternativ springt das Panel beim Öffnen zu den Tüten. Das ist die kleinere Lösung und gut für den Anfang.

### 1.2 Pflanzmodi klar anbieten
In der Leiste der Samentüte stehen vier benannte Knöpfe nebeneinander:
- **Einzeln**: über Felder wischen (gibt es schon),
- **Reihe** (gibt es schon, siehe 0.1),
- **Alle freien Felder im Beet** (neu),
- **Fertig**.

Ein kurzer Hinweis beim ersten Öffnen erklärt das Wischen.

### 1.3 Deutlicher Weg zurück zum Garten
In jeder herangezoomten Ansicht (Beet, Baum) gibt es oben links einen großen Knopf „← Garten“. Die Taste Esc und die Zurück-Geste auf dem Handy machen dasselbe.

### 1.4 Bäume pflanzen: finden und Ort wählen
- Den Knopf „Baum pflanzen“ an eine sichtbare Stelle bringen: Gartenansicht, Cozy-Karte im Herbst und Frühjahr (Pflanzzeit).
- Nach der Wahl von Art und Sorte zeigt der Garten Plätze, an denen ein Baum stehen kann. Abstand zu Beeten, anderen Bäumen und Schuppen sowie die Schattenwirkung auf die Beete werden angezeigt. Man tippt auf den Platz, statt dass er automatisch gewählt wird. Die Vorschau zeigt den Schatten der ausgewachsenen Krone.

### 1.5 Layout prüfen
Für jede Aktion in beiden Modi prüfen: Bleibt das, was man als Nächstes braucht, sichtbar? Geprüft wird auf dem Handy (hoch und quer) und am Rechner. Daraus entsteht eine Liste der Stellen, an denen man scrollen muss. Sie wird nach Häufigkeit abgearbeitet; 1.1 ist der erste Eintrag. Ein Playwright-Test hält fest, dass die Hauptknöpfe nach jeder Aktion im Bild sind.

---

## Phase 2 – Alles antippbar, jeder Zustand sichtbar

### 2.1 Ein Prinzip für alle Gartenobjekte
Antippen öffnet überall ein kleines Menü am Objekt mit den Handgriffen, die gerade gehen. Die Handgriffe laufen über `CMD`, wie heute bei Beeten und Bäumen, damit beide Modi gleich rechnen.

| Objekt | Handgriffe | Stand |
|---|---|---|
| Beet | Feld wählen, säen, ernten, gießen, mulchen | antippbar, aber nicht überall gleich gut treffbar: prüfen |
| Baum | schneiden, ernten, Baumscheibe pflegen (2.3) | antippbar |
| Komposthaufen | Füllstand ansehen, Grüngut einbringen (3.2), umsetzen, reifen Kompost entnehmen | „Umsetzen“ gibt es als Aufgabe; Antippen bewirkt nichts |
| Regentonne | Füllstand, leeren, flicken, zweite Tonne | Handgriffe nur über Karten und Aufgaben |
| Schuppen | Werkzeuge, später Baukasten und Ausbau (Phase 6) | nur verschiebbar |
| Futterhaus, Nistkasten, Laubhaufen | nachfüllen, ansehen | teils antippbar |

Erst kommen die Handgriffe, die es im Modell schon gibt. Neue Mechaniken folgen in Phase 3 und 6.

### 2.2 Jeder Zustand ist im Bild zu sehen
Systematisch prüfen: Welche Zustände rechnet das Modell, und welche davon sieht man? Vorläufige Liste:

| Zustand | im Bild? |
|---|---|
| Vlies über Blüten am Baum („Blüten vor Frost schützen“) | nein: das war die beobachtete „Tüte über der Blüte“ |
| Vlies über Beeten | vermutlich nein: im Szenencode gibt es keine Stelle, die es zeichnet |
| gegossen, nasser Boden | prüfen |
| gedüngt, Kompost gegeben | prüfen |
| gemulcht | ja (Mulch im Editor) |
| abgedeckt im Winter | ja |
| Leimring und Raupengürtel am Baum | prüfen |
| Läuse, Schnecken, Krautfäule, Schorf | teils |
| erntereif | ja (Gesicht, Obst) |

Für alles mit „nein“ entsteht ein eigenes Bild. Der erste Fall ist eine weiße, leicht durchscheinende Haube über der Krone oder den Blütenbüscheln.

### 2.3 Baumscheibe pflegen
Antippen des Baums bietet „Baumscheibe freihalten“ (jäten) und „Baumscheibe mulchen“ (mit Grasschnitt oder Kompost) an. Beides ist sichtbar: offene Erde oder Mulchkreis statt Rasen bis zum Stamm. Im Modell gibt es weniger Konkurrenz um Wasser und Stickstoff zwischen Rasen und Baum. Bei Jungbäumen ist der Effekt deutlich, bei alten gering. Die Stärke wird aus der Literatur zu Baumscheiben im Obstbau abgeleitet.

---

## Phase 3 – Mehr Kulturen und der Grasschnitt-Kreislauf

### 3.1 Mehr Gemüse und Kräuter
Heute gibt es 15 Kulturen: Tomate, Kartoffel, Buschbohne, Möhre, Zwiebel, Lauch, Kohlrabi, Salat, Endivie, Feldsalat, Kürbis, Erdbeere, Basilikum, Ringelblume und Phacelia.

- **Gurke** (gewünscht): Freilandgurke, Wärmesumme und Frost wie Kürbis, Ranke am Spalier.
- Weiteres Gemüse, nach Beliebtheit im Hausgarten: Zucchini, Radieschen, Spinat, Mangold, Erbse, Rote Bete, Paprika.
- Kräuter: Schnittlauch, Petersilie, Dill, Thymian und Salbei (mehrjährig), Pfefferminze (wuchert).

Jede neue Kultur braucht Saatfenster, Wärmesumme, Platzbedarf, Familie für die Fruchtfolge, Stickstoffbedarf, Pflanzenbild und Samentüte. Pro Runde kommen nur so viele, wie sauber belegt werden können. Die Gurke ist die erste.

### 3.2 Grasschnitt nutzen
Nach dem Mähen fragt eine kleine Auswahl, mit „Merken“ für die nächsten Male:
- **Auf den Kompost**: Der Füllstand steigt, und der Haufen bekommt mehr Stickstoff. Zu viel auf einmal fault, also nur bis zu einer Grenze.
- **Als Mulch**: auf Beete oder Baumscheiben (2.3). Der Boden bleibt feuchter, und es wächst weniger Unkraut. Zu dick gegen Schnecken wirkt umgekehrt.
- **Liegen lassen** (Mulchmähen): Der Rasen bleibt grüner und braucht keinen Dünger. Sichtbar wird das als feine Halme, die nach einigen Tagen verschwinden.

Heute verschwindet der Schnitt ohne Wirkung. Die Werte kommen aus Quellen zu Grasschnitt als Mulch und Kompostmaterial.

---

## Phase 4 – Katzen, Hund, Schäden, Vogelscheuche

Das ist Punkt 5 aus `08-oekosystem-und-regionen.md`. Die Entscheidungen von dort gelten weiter: Der Hund gehört zum eigenen Haushalt, Schäden sind sichtbar und wirken auf die Ernte, und es gibt keine Minuspunkte. Aus dem Test kommen dazu:

- **Mehrere Nachbarskatzen** (getigert, schwarz, grau, dreifarbig) mit Charakter (scheu, verschmust, Jägerin). Sie kommen an verschiedenen Tagen.
- **Menü beim Antippen einer Katze**: streicheln (nur die verschmuste lässt sich), verscheuchen, rufen. Die Katze reagiert nach ihrem Charakter.
- **Hund**: Reiter „Hund“ im Charaktermenü, streicheln, rufen. Er verjagt Katzen, gräbt und hinterlässt gelbe Flecken.
- **Schäden mit Gegenmaßnahme**: wie in der Tabelle in `08`.
- **Vogelscheuche** (neu) als Gegenmaßnahme zu Amseln und Staren an Beeren und Kirschen, neben dem Netz. Beim Aufstellen ist der Schutzkreis zu sehen. Damit das Modell ehrlich bleibt: Vögel gewöhnen sich nach einigen Wochen daran, und die Wirkung sinkt. Umsetzen frischt sie auf. Das ist belegt und gibt einen schönen Handgriff. Antippen bietet umsetzen und anziehen (Hut, Jacke) an.

---

## Phase 5 – Arbeit sichtbar machen, Baumkronen neu

### 5.1 Werkzeuge (`08`, Punkt 6)
- Leiter: anlehnen, hochsteigen, in der Krone schneiden oder pflücken, wieder herunter.
- Spaten (der Fuß drückt), Rechen (hin und her), Gießkanne (Wasserstrahl).

### 5.2 Baumkronen, Blätter und Blüten
Die Kronen aus eckigen Kugeln wirken klobig. Neu sind lockere Blattbüschel: viele kleine, leicht gedrehte Flächen oder weiche Blobs entlang der fünf Astgruppen aus `45-baum.js`. Blüten erscheinen als helle Tupfen an den Zweigspitzen. Schnitt, Ausdünnen und Blütenknospen müssen weiter sichtbar bleiben. Vorher entstehen zwei oder drei Entwürfe als Bilder zum Vergleichen, auch wegen der Leistung auf dem Handy.

---

## Phase 6 – Planungsrunde Gartenelemente

Diese Runde war in `08` schon als eigene Runde für die Planung vorgesehen. Sie sammelt alles, was man im Gartenbau platziert oder ausbaut.

### 6.1 Neue Elemente platzieren
Futterhaus, Netz, Hecke, Wasserschale, Buddelecke (aus `08`) sowie Vogelscheuche und Teich.

### 6.2 Gartenteich
- Anlegen im Gartenbau: Form und Größe wählen, flache Uferzone.
- Leben: Frösche und Molche wandern ein und fressen Schnecken (der gleiche Weg wie beim Igel). Libellen kommen dazu, Vögel trinken und baden.
- **Fische und Füttern**: sichtbar schwimmende Fische, Füttern über das Menü. *Zur Entscheidung:* Fische fressen Laich und Kaulquappen, sodass Frösche und Molche dann ausbleiben. Das ist belegt und wäre eine echte Wahl im Spiel: Fischteich oder Naturteich.
- **Springbrunnen** als Ausbau: Wasserbewegung im Bild, leises Plätschern, nur wenn Strom da ist (siehe 6.3).

### 6.3 Schuppen-Baukasten
Antippen des Schuppens öffnet einen Baukasten mit Vorschau, aufgebaut wie das Charaktermenü:
- Wand: Holz, Blech, Mauerwerk.
- Dachform: Flachdach, Pultdach, Satteldach.
- Dacheindeckung: Wellblech, Trapezblech, Holz, Bitumen, Faserzementplatten.
- Türen (einfache Tür, Doppeltür) und Fenster in mehreren Größen.
- Farben für Wand, Dach, Tür und Fensterrahmen.
- Solarmodule: sichtbar. Optional versorgen sie Springbrunnen oder Pumpe.
- Gespeichert in `GARD` und sofort im Garten zu sehen. Die Dachfläche für die Regentonne richtet sich nach Form und Größe.

### 6.4 Ausbaustufen für Schuppen und Regentonne
- Schuppen: mehr Werkzeug, eine Werkbank (Vogelscheuche und Nistkasten bauen), ein Regal für Saatgut und Reiser.
- Regentonne: größere Tonne, zweite Tonne (gibt es schon), Pumpe mit Schlauch (Gießen ohne Laufen, braucht Strom aus 6.3).

*Zur Entscheidung:* Wie schaltet man Ausbaustufen frei? Über Ziele und Kapitel (passt zum bisherigen Spiel ohne Währung) oder über eine Währung aus der Ernte?

---

## Phase 7 – Weitere Regionen

Aus `08`, „Für später“: Norddeutschland, Alpenraum und mediterran als Datenpakete in `15-region.js`, dazu eine Auswahl im Spiel. Die Sichtungsdaten kommen aus GBIF, Klimadaten vom DWD und von Open-Meteo.

---

## Laufend – Daten prüfen

- **Vogelhäufigkeiten** in `15-region.js` mit den NABU-Ergebnissen der „Stunde der Gartenvögel“ und der „Stunde der Wintervögel“ für Bayern und Baden-Württemberg abgleichen. nabu.de ist inzwischen erreichbar.
- **Stickstoffbedarf** je Kultur gegen die DüV, Anlage 4, Tabelle 4, prüfen (`05-modell-und-funktionen.md`).
- Neue Kulturen und Mechaniken (Phase 3 und 6) gleich mit Quellen anlegen.

---

## Offene Entscheidungen

1. **Pausen** (0.2): Soll die Zeit beim Öffnen der Samentüten überhaupt anhalten, oder nur langsamer laufen?
2. **Säen** (1.1): Leiste am unteren Rand (größerer Umbau) oder Sprung im Panel (klein, schnell)?
3. **Teich** (6.2): Fische ja oder nein, oder als Wahl zwischen Fischteich und Naturteich?
4. **Ausbaustufen** (6.4): über Ziele freischalten oder über eine Währung?
5. **Solarstrom** (6.3): nur Deko oder mit Wirkung (Springbrunnen, Pumpe)?
