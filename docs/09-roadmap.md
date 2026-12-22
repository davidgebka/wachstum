# 09 – Roadmap

> **Abgelöst am 17. Dezember** durch `11-roadmap.md` (Gesamtplan mit Regionen, Spielgrafik, Bedienung und Pflege). Dieses Dokument bleibt als Nachschlagewerk.

Stand: 14. Dezember 2026. Diese Roadmap fasst drei Quellen zusammen:

- die offenen Vorhaben aus `08-oekosystem-und-regionen.md` (Punkte 5, 6 und „Für später“),
- die Beobachtungen aus dem Test vom 12. Dezember (Bugs, Bedienung, Inhalte, Bild, Klang),
- die offenen Prüfungen aus `05-modell-und-funktionen.md` und `08-oekosystem-und-regionen.md`.

Doppelte Wünsche sind zusammengelegt: Die „Katzen mit mehr Abwechslung“ aus dem Test sind Teil von Punkt 5 aus `08`. Das „einheitliche Antippen“ enthält Kompost, Tonne und Schuppen. Die Ausbaustufen von Schuppen und Tonne gehören zur Planungsrunde für Gartenelemente.

Die Reihenfolge folgt einer Regel: Zuerst wird repariert, was das Spielen stört. Danach kommt, was die Bedienung leichter macht, und erst dann kommen neue Inhalte.

Am 14. Dezember kamen neue Wünsche dazu: ein Info-Knopf mit Version und Neuerungen, eine einklappbare Leiste auf dem Handy, ein großes Interface-Review vor den Regionen, die beliebtesten Pflanzen je Region, später Nutztiere sowie Frühbeet, Gewächshaus und die Wahl zwischen Samen, Jungpflanzen und veredelten Pflanzen.

## Überblick

| Phase | Thema | Umfang | Stand |
|---|---|---|---|
| 0 | Fehler, die das Spielen stören | klein | umgesetzt |
| 1 | Säen und Navigation ohne Scrollen | mittel | umgesetzt |
| 2 | Alles antippbar, jeder Zustand sichtbar | mittel bis groß | umgesetzt |
| 3 | Mehr Kulturen und der Grasschnitt-Kreislauf | mittel | umgesetzt |
| 4 | Katzen, Hund, Schäden, Vogelscheuche (`08`, Punkt 5) | groß | umgesetzt |
| 5 | Arbeit sichtbar machen und Baumkronen neu (`08`, Punkt 6) | mittel | umgesetzt |
| 6 | Planungsrunde Gartenelemente: Teich, Schuppen-Baukasten, Ausbaustufen | groß | umgesetzt: Teich, Hecke, Wasserschale, Schuppen-Baukasten, Bauen mit Zeit und Wetter samt Ausbau, Strom, dazu die offenen Punkte vom 14.12. (das Regal ist bewusst weggelassen) |
| 7 | Nächste Veröffentlichung: Info-Knopf, Leiste einklappen | klein | umgesetzt (Version 0.15) |
| 8 | Großes Interface-Review | groß | offen |
| 9 | Weitere Regionen: Umbau (`10-regionen-umbau.md`), dann Ligurien und Japan, mit den beliebtesten Pflanzen je Region; Sprache passend zur Region (?) | groß | Umbau läuft: R0–R3, R4a, R5, R6 Teil 1, R6b und R7 umgesetzt |
| 10 | Nutztiere: Hühner, Bienen, Laufenten, Ziege, Schaf (Stand und Reihenfolge in `11`) | groß | offen, nach den Regionen |
| später | Frühbeet und Gewächshaus; Samen, Jungpflanzen oder veredelte Pflanzen | groß | Idee, noch ohne Phase |
| laufend | Daten prüfen (NABU, DüV, PVGIS) | klein | am 14.12. geprüft; offen: Stickstoff der neuen Kulturen, Vögel je Bundesland und im Winter |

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

Anforderung (entschieden): Die Zeit darf für einen Dialog anhalten, läuft aber im alten Tempo weiter, sobald man fertig ist (gesät, zugeklappt, Frage beantwortet). Wer die Zeit vorher selbst auf „Pause“ gestellt hatte, behält die Pause. Hält das Spiel aus einem anderen Grund an, steht sichtbar „Pausiert“ mit einem Knopf „Weiter“ im Bild. Ein Test prüft jeden der genannten Wege.

### 0.3 Hummelsummen zu laut und zu schrill
Das Summen ist ein Dauerton aus zwei Sägezahn-Oszillatoren mit 182 und 193 Hz (`BUZZ` in `92-klang.js`). Es wird mit der Zahl sichtbarer Hummeln lauter, bis zum Dreifachen.
- Deutlich leiser machen und weicher klingen lassen: Sinus oder Dreieck statt Sägezahn, ein schmalerer Filter.
- Nur hörbar, wenn eine Hummel nahe an der Kamera fliegt, und kurz an- und abschwellen lassen statt dauernd.
- Fledermäuse haben zurzeit kein eigenes Geräusch. Kommt eines dazu, dann nur leise und selten.

---

## Phase 1 – Säen und Navigation ohne Scrollen

### 1.1 Säen ohne Scrollen
Nach dem Tipp auf ein Feld liegen die Samentüten oben im Panel, und man muss hochscrollen.
- Entschieden: Die Samentüten öffnen sich in einer festen Leiste am unteren Bildrand. Auf dem Handy ist das ein Blatt, das man höher ziehen kann; am Rechner eine Leiste über dem Garten. Das Feld bleibt dabei im Bild.
- Die Leiste zeigt die sechs besten Tüten in einer Reihe, „Alle Tüten“ klappt sie auf. Nach der Wahl wird sie zur Leiste der Samentüte mit den Pflanzarten aus 1.2. Es gibt also einen Ort für den ganzen Ablauf.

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

| Objekt | Handgriffe | Stand (geprüft am 14.12.) |
|---|---|---|
| Beet | Feld wählen, säen, ernten, gießen, mulchen | antippbar, trifft aber nicht immer (siehe unten) |
| Baum | schneiden, ernten, Baumscheibe pflegen (2.3) | antippbar |
| Komposthaufen | Füllstand ansehen, Grüngut einbringen (3.2), umsetzen, reifen Kompost entnehmen | umgesetzt: Menü mit Füllstand, Kompost auf ein Beet (Cozy), Umsetzen, Grasschnitt |
| Regentonne | Füllstand, leeren, flicken, zweite Tonne | umgesetzt: Menü mit Füllstand, Gießkanne füllen (Cozy), zweite Tonne; Leeren und Flicken stehen im Menü, sobald sie als Aufgabe anstehen |
| Schuppen | Werkzeuge, Baukasten und Ausbau (Phase 6) | umgesetzt: Baukasten oder Baustelle, Strom, Mähen, Baum, Vogelscheuche, Teich, Hecke, Wasserschale |
| Vogelscheuche, Teich, Hecke, Wasserschale, Katze, Hund | je eigene Handgriffe | umgesetzt (Phase 4 und 6) |
| Futterhaus | nachfüllen, ansehen | teils: Antippen zeigt einen Text und zählt fürs Vogelbuch, Nachfüllen nur über Aufgaben |
| Nistkasten, Laubhaufen | ansehen | offen: nicht antippbar (der Igel davor schon) |

**Trefferprobe Beete (14.12.):** Ein Playwright-Lauf hat in der Gartenansicht jedes Feld der drei Beete einmal angetippt. In der Planung öffnete in 78 von 116 Fällen das richtige Beet (67 %), in Cozy in 91 von 116 (78 %). Die Fehltreffer haben drei Ursachen:
- **Tiere fangen den Tipp ab.** Schnecken, Vögel und Insekten werden vor den Beeten geprüft und haben großzügige Trefferflächen. Ein Tipp auf ein Feld sammelt dann Schnecken ab oder zeigt einen Vogeltext.
- **Bäume gehen vor.** In der Gartenansicht wird eine Krone vor dem Beet gewählt, auch wenn man durch ihren Rand aufs Beet zielt.
- **Ein vorderes Beet verdeckt das hintere.** Das ist richtig so, denn man trifft, was man sieht.

Die ersten beiden gehören ins Interface-Review (Phase 8): Tiere nur bei einem genauen Treffer vorziehen, Kronenränder durchlässig machen.

Erst kommen die Handgriffe, die es im Modell schon gibt. Neue Mechaniken folgen in Phase 3 und 6.

### 2.2 Jeder Zustand ist im Bild zu sehen
Welche Zustände rechnet das Modell, und welche davon sieht man? Am 14.12. gegen den Code geprüft (`68-zustaende.js`, `55-pflanzenbild.js`, `60-szene.js`, `66-getier.js`):

| Zustand | im Bild? |
|---|---|
| Vlies über Blüten am Baum („Blüten vor Frost schützen“) | ja: weiße, halb durchsichtige Haube über der Krone, fünf Tage |
| Vlies über Beeten | ja: Vliestunnel über dem Beet, fünf Tage |
| gegossen, nasser oder trockener Boden | ja: Bodenfarbe (nur in der normalen Ansicht und ohne Mulch) |
| gedüngt, Kompost gegeben | ja: frischer Kompost färbt die Erde zwei Wochen lang |
| gemulcht | ja: Mulch im Editor, Grasschnitt-Mulch vier Wochen |
| abgedeckt im Winter | ja |
| Leimring und Raupengürtel am Baum | ja: heller Gürtel am Stamm |
| Netz über Beet oder Krone | ja |
| Baumscheibe frei oder gemulcht | ja |
| Schnecken | ja: Schnecken am Boden, antippbar |
| Krautfäule | ja: braune, hängende Blätter |
| Schorf | ja: olivbraune Krone ab dem Sommer |
| Trockenstress, Stickstoffmangel | ja: blasse oder hängende Pflanzen |
| Blattläuse | **nein**: nur als Text im Panel und als Aufgabe. Marienkäfer erscheinen erst in der Beetansicht. Gehört zum offenen Punkt „Ameisen und Läuse mit Leimring“ aus Phase 4 |
| erntereif | ja (Gesicht, Obst) |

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

**Stand (umgesetzt):** Neu sind Gurke (am Rankgitter), Zucchini, Radieschen, Spinat, Petersilie und Dill, jeweils mit Saatfenster, Wärmesumme, Platz, Familie, Stickstoff, Wasserbedarf (FAO-56), Blühfenster für die Bestäubung, Pflanzenbild, Samentüte und Rezept. Der Grasschnitt-Dialog kommt nach jedem Mähen (`93b-grasschnitt.js`). Auf den Kompost geht höchstens ein Viertel des Haufens, mindestens 15 l. Mulch auf dem Beet hält Feuchte und bringt Stickstoff, lockt aber Schnecken (×1,3). Liegen lassen zeigt Heu auf dem Rasen. „Merken“ lässt sich im Schuppenmenü zurücksetzen.

**Stand (14. Dezember, weitere Kulturen):** Dazu kommen Mangold, Erbse (Markerbse am Reisig), Rote Bete und Paprika (Jungpflanze nach den Eisheiligen) sowie die mehrjährigen Kräuter Schnittlauch, Thymian, Salbei und Pfefferminze (im Topf gekauft). Jede hat Saatfenster, Wärmesumme, Familie (Fuchsschwanz-, Hülsenfrucht-, Nachtschatten-, Lauch- und Lippenblütlergewächse), Stickstoffbedarf, Kc-Wert nach FAO-56, Schnecken-, Frost- und Läuseempfindlichkeit, Pflanzenbild mit Blüte, Samentüte und Rezept.
- **Erbse** sammelt wie die Bohne Stickstoff (`LEGUM`): Sie braucht kaum Dünger und lässt etwas Stickstoff im Boden.
- **Kräuter** bleiben über den Jahreswechsel stehen (`PEREN`), ziehen im Winter ein und blühen im Sommer (Schnittlauch und Salbei Juni, Thymian Juni bis Juli, Minze August). Dann kommen Bienen und Hummeln.
- **Pfefferminze** wuchert: Jedes Jahr erobert sie ein freies Nachbarfeld im selben Beet, das Tagebuch vermerkt es. Neben ihr steht nichts gut (Mischkultur „belegt“).


---

## Phase 4 – Katzen, Hund, Schäden, Vogelscheuche

Das ist Punkt 5 aus `08-oekosystem-und-regionen.md`. Die Entscheidungen von dort gelten weiter: Der Hund gehört zum eigenen Haushalt, Schäden sind sichtbar und wirken auf die Ernte, und es gibt keine Minuspunkte. Aus dem Test kommen dazu:

- **Mehrere Nachbarskatzen** (getigert, schwarz, grau, dreifarbig) mit Charakter (scheu, verschmust, Jägerin). Sie kommen an verschiedenen Tagen.
- **Menü beim Antippen einer Katze**: streicheln (nur die verschmuste lässt sich), verscheuchen, rufen. Die Katze reagiert nach ihrem Charakter.
- **Hund**: Reiter „Hund“ im Charaktermenü, streicheln, rufen. Er verjagt Katzen, gräbt und hinterlässt gelbe Flecken.
- **Schäden mit Gegenmaßnahme**: wie in der Tabelle in `08`.
- **Vogelscheuche** (neu) als Gegenmaßnahme zu Amseln und Staren an Beeren und Kirschen, neben dem Netz. Beim Aufstellen ist der Schutzkreis zu sehen. Damit das Modell ehrlich bleibt: Vögel gewöhnen sich nach einigen Wochen daran, und die Wirkung sinkt. Umsetzen frischt sie auf. Das ist belegt und gibt einen schönen Handgriff. Antippen bietet umsetzen und anziehen (Hut, Jacke) an.

**Stand (umgesetzt):**
- **Katzen** (`41-schaeden.js`, `66-getier.js`, `85d-tiermenue.js`): Mimi (getigert, verschmust), Luna (grau, Jägerin), Karlo (schwarz, scheu) und Paula (dreifarbig, neugierig). Wer an einem Besuchstag kommt, hängt an Tag und Jahr. Die Neugierige scharrt öfter, der Scheue seltener. Antippen öffnet ein Menü mit Streicheln, Rufen und Verscheuchen, die Katze antwortet nach ihrem Charakter. Verscheuchen ist ein Eingriff im Modell: An dem Tag scharrt sie nicht mehr.
- **Hund** (`67-hund.js`): Reiter „Hund“ im Charaktermenü mit Name, Fell (braun, schwarz, hell, gefleckt), Größe, Ohren und „Kein Hund“. Er läuft mit, jagt eine sichtbare Katze weg („Wuff!“) und legt sich bei schnellem Tempo hin. Mit Hund bleiben nur 40 % der Katzen-Scharrtage. Etwa alle drei Wochen gräbt er ein Loch ins Beet (Schaden an der Pflanze). Mit einer Buddelecke im Rasen gräbt er dort. Gelbe Flecken bleiben drei Wochen, außer man gießt am selben oder nächsten Tag nach. Sein Menü bietet Streicheln, Rufen, „Fleck nachgießen“ und „Buddelecke anlegen“. Der Hund ist von Anfang an da (Fiete); „Kein Hund“ im Charaktermenü bleibt gespeichert.
- **Vögel an Erdbeeren und Kirschen**: Amseln holen ohne Schutz etwa ein Viertel der Erdbeeren, Stare etwa ein Drittel der Kirschen. Das steht in der Ertragserklärung unter „Vögel“. Angepickte Beeren sind im Pflanzenbild zu sehen. Das Netz übers Beet (Cozy-Knopf und Planung) und das Netz über die Kirschkrone (Baumpflege, mit Aufgabe zur Reife) halten 90 % ab und sind im Garten zu sehen.
- **Vogelscheuche** (`85c-vogelscheuche.js`): Sie wird im Schuppenmenü aufgestellt, mit Platzwahl wie beim Baum. Ihr Schutzkreis hat 3 m Radius und ist beim Antippen zu sehen. Sie wirkt anfangs zu 60 %, die Wirkung halbiert sich alle zwei Wochen (Gewöhnung). Umsetzen frischt sie auf. Anziehen wechselt Hut und Jacke.
- **Läuse, Ameisen und Leimring** (`45-baum.js`, Bild in `68-zustaende.js`): An Apfel, Kirsche, Zwetschge und Birne wachsen ab dem Austrieb Blattläuse an warmen Tagen. Ameisen melken sie und vertreiben Marienkäfer und Florfliegen: Mit Ameisen wachsen die Kolonien schneller und werden kaum gefressen. Meisen (Nistkasten), Marienkäfer und ab Juli harte Triebe bremsen sie. Läuse kosten Triebwachstum und bis zu einem Drittel der Ernte. Der neue Handgriff „Leimring gegen Ameisen“ (Februar bis Juni oder im Oktober) hält die Ameisen unten, dann bleiben die Läuse etwa bei einem Fünftel. Im Frühjahr schlägt eine Aufgabe den Ring vor. Am Stamm sieht man die Ameisenstraße und den grünen Leimring.
- **Braune Spitzen durch den Hund** (`41-schaeden.js`): Alle drei bis fünf Wochen markiert der Hund eine Pflanze am Beetrand. Gießt man das Beet am selben oder nächsten Tag oder regnet es kräftig, passiert nichts. Sonst werden die Blattspitzen drei Wochen braun, und die Pflanze verliert etwas Ertrag. Die Pflanze zeigt „markiert“ mit Tipp, das Hundemenü bietet „Pflanze abspülen“.
- **Schwanzform**: Rute, Ringelschwanz, buschig oder Stummel, im Charaktermenü.

---

## Phase 5 – Arbeit sichtbar machen, Baumkronen neu

### 5.1 Werkzeuge (`08`, Punkt 6)
- Leiter: anlehnen, hochsteigen, in der Krone schneiden oder pflücken, wieder herunter.
- Spaten (der Fuß drückt), Rechen (hin und her), Gießkanne (Wasserstrahl).

**Stand (umgesetzt):** Mit einem großen Werkzeug in der Hand wird aus der allgemeinen Haltung die passende Bewegung (`64-figur.js`, `startWork`). Mit Spaten oder Grabgabel setzt die Figur das Blatt auf, tritt es mit dem Fuß ein, hebelt und hebt Erde heraus. Mit dem Rechen zieht sie hin und her, Krümel und Blätter rollen vor dem Rechen. Aus der Gießkanne fließt ein Strahl, unten spritzt es. Die Leiter ist ein 3D-Objekt: Sie lehnt vom Standplatz schräg an der Krone. Die Figur steigt hinauf, schneidet mit der Schere oder pflückt (eine Frucht in der Hand, dann fliegt das Obst in den Korb) und steigt wieder herunter. Solange sie oben ist, wird die Krone halb durchsichtig. Die Rechnung ändert das nicht.

### 5.2 Baumkronen, Blätter und Blüten
Die Kronen aus eckigen Kugeln wirken klobig. Neu sind lockere Blattbüschel: viele kleine, leicht gedrehte Flächen oder weiche Blobs entlang der fünf Astgruppen aus `45-baum.js`. Blüten erscheinen als helle Tupfen an den Zweigspitzen. Schnitt, Ausdünnen und Blütenknospen müssen weiter sichtbar bleiben. Vorher entstehen zwei oder drei Entwürfe als Bilder zum Vergleichen, auch wegen der Leistung auf dem Handy.

**Stand (umgesetzt):** Gewählt wurde Entwurf C aus `kronen-entwuerfe.png`, die Low-Poly-Büschel. Jeder Laubballen besteht aus sechs kleinen eckigen Klumpen, die oberen sind heller. Sie sind zu einem Mesh mit zwei Farben zusammengefasst, deshalb hat ein Baum nicht mehr Einzelteile als vorher. Die Blüten sind helle Tupfen außen an den Zweigspitzen, als Instanzen je Baum. Sie erscheinen nur in der Blütezeit, die Krone ist dann frisch hellgrün mit einem Hauch Blütenfarbe. Schnitt, Ausdünnen, Austrieb, Herbstfarben und Früchte laufen wie vorher über die Ballen.

---

## Phase 6 – Planungsrunde Gartenelemente

Diese Runde war in `08` schon als eigene Runde für die Planung vorgesehen. Sie sammelt alles, was man im Gartenbau platziert oder ausbaut.

### 6.1 Neue Elemente platzieren
Futterhaus, Netz, Hecke, Wasserschale, Buddelecke (aus `08`) sowie Vogelscheuche und Teich.

**Stand (umgesetzt):** Futterhaus, Netz, Buddelecke, Vogelscheuche und Teich gab es schon. Neu sind Hecke und Wasserschale (`43-hecke.js` für das Modell, `85f-hecke.js` für Bild und Menü), beide über das Schuppenmenü und den Gartenbau.
- **Hecke** an einer der vier Seiten, auf einem Pflanzstreifen außen am Rasen. Drei Arten: Wildhecke (Weißdorn, Hundsrose, Schlehe, Holunder, Hasel; Blüte im April und Mai, rote Beeren im Herbst, im Winter kahl), Hainbuche (braunes Laub bleibt im Winter hängen), Liguster (wintergrün, Blüte im Juni, schwarze Beeren). Gepflanzt wird mit 60–80 cm, sie wächst 40–50 cm im Jahr, vor allem im Mai und Juni.
- Ein Formschnitt hält Hainbuche und Liguster auf 1,8 bzw. 1,6 m. Erlaubt ist er ab Ende Juni (Johanni) bis Februar, denn von März bis Juni brüten Vögel in der Hecke. Eine Wildhecke wird nur von Oktober bis Februar ausgelichtet. Ohne Schnitt wird die Hecke höher und breiter.
- **Schatten im Lichtmodell**: Die Hecke ist eine Wand mit ihrer Höhe am Tag; Sonnenstrahlen zu den Feldern werden an ihr geprüft, auch in der Sonnenansicht. Der Dialog sagt vorher, wie viele Felder bei Schnitthöhe im Juni eine Stunde Sonne oder mehr verlieren: Im Westen ist das abends, im Osten morgens. Im Norden gibt es Schatten nur früh und spät im Sommer, wenn die Sonne im Nordosten bzw. Nordwesten steht. Kahle Wildhecken werfen keinen Schatten.
- **Vögel**: Ab 1 m Höhe kommen Heckenbrüter (Mönchsgrasmücke, Gimpel, Grünfink, Rotkehlchen, Buchfink, Stieglitz) öfter. Zur Beerenzeit kommen Stare, Gimpel und Grasmücken, dazu ein Gast mehr am Tag. Vögel sitzen auch oben auf der Hecke.
- Hecken auf der Kameraseite werden durchscheinend, damit sie den Garten nicht verdecken.
- **Wasserschale**: eine Tonschale auf kurzem Fuß, frei im Rasen platziert. Frisches Wasser hält bei Hitze zwei Tage, sonst vier; starker Regen füllt sie auf, bei Frost friert sie ein. Ist sie von Mai bis September voll, kommen Gäste öfter und es gibt einen Gast mehr am Tag. Vögel setzen sich an den Rand und baden, mit Spritzern. Das Menü erinnert daran, das Wasser im Sommer täglich zu wechseln (Hygiene, NABU-Empfehlung).
- In der Sonnenansicht liegt der Schatten von Hecken und Schuppen als Fläche auf dem Rasen.
- Unter einer Wildhecke, die mindestens ein Jahr steht und 1 m hoch ist, überwintert ein Igel im Laub, auch ohne Laubhaufen. Er frisst dann Schnecken wie der Igel aus dem Laubhaufen.

### 6.2 Gartenteich
- Anlegen im Gartenbau: Form und Größe wählen, flache Uferzone.
- Leben: Frösche und Molche wandern ein und fressen Schnecken (der gleiche Weg wie beim Igel). Libellen kommen dazu, Vögel trinken und baden.
- **Fische und Füttern**: sichtbar schwimmende Fische, Füttern über das Menü. Entschieden: eine **Wahl beim Anlegen**, später umstellbar. Ein **Fischteich** hat Fische, die man sieht und füttern kann; Fische fressen aber Laich und Kaulquappen, Frösche und Molche bleiben aus. Ein **Naturteich** hat keine Fische, dafür Frösche, Molche und mehr Libellen, und die Schnecken werden weniger. Beides ist belegt. Zu viel Futter trübt das Wasser und lässt Algen wachsen.
- **Springbrunnen** als Ausbau: Wasserbewegung im Bild, leises Plätschern. Er läuft mit Solarstrom (6.5).

**Stand (umgesetzt):** Ein Teich wird über das Schuppenmenü oder im Gartenbau angelegt (`42-teich.js` für das Modell, `85e-teich.js` für Bild und Menü). Zuerst wählt man die Art (Natur- oder Fischteich) und die Größe (klein 1,4 × 1,0 m, mittel 2,0 × 1,4 m, groß 2,6 × 1,8 m), dann den Platz wie beim Baum. Der Teich braucht Rasen rundherum und Abstand zu Beeten, Weg, Schuppen und Stämmen. Im Bild hat er einen welligen Umriss, ein flaches Ufer mit Steinen und Schilf mit Rohrkolben. Im Naturteich gibt es Seerosen, ab Juni blühend.
- Naturteich: Grasfrösche und Bergmolche kommen zur Laichzeit. Ist der Teich vor Ende März fertig, kommen sie im selben Frühjahr zur Hälfte, voll besiedelt ist er ein Jahr später. Sie senken den Schneckenschaden an Jungpflanzen um bis zu ein Viertel, zusammen mit Igel, Kragen und Absammeln. Ein Frosch sitzt an warmen Tagen am Ufer, quakt im Frühjahr und springt ins Wasser. Libellen fliegen im Hochsommer über dem Wasser.
- Fischteich: Fünf Goldfische schwimmen sichtbar und kommen beim Füttern zum Futter. Amphibien gibt es nur zu 15 %. Mehr als drei Futtergaben in einer Woche düngen das Wasser, an heißen Tagen wird es dann grün. Ohne Futter klärt es sich in einigen Wochen. Der Wechsel zwischen den Arten geht über das Menü, die Frösche fangen dann von vorn an.
- Regen macht Ringe auf dem Wasser, bei strengem Frost friert der Teich zu. Das Menü bietet Füttern, Art wechseln, Umsetzen und Zuschütten.
- Springbrunnen: kam mit 6.5 (läuft mit Strom und bremst die Algen). Zum Trinken und Baden für Vögel gibt es die Wasserschale aus 6.1.

### 6.3 Schuppen-Baukasten
Antippen des Schuppens öffnet einen Baukasten mit Vorschau, aufgebaut wie das Charaktermenü:
- Wand: Holz, Blech, Mauerwerk.
- Dachform: Flachdach, Pultdach, Satteldach.
- Dacheindeckung: Wellblech, Trapezblech, Holz, Bitumen, Faserzementplatten.
- Türen (einfache Tür, Doppeltür) und Fenster in mehreren Größen.
- Farben für Wand, Dach, Tür und Fensterrahmen.
- Solarmodule auf dem Dach, sichtbar und mit Wirkung (6.5).
- Gespeichert in `GARD` und sofort im Garten zu sehen. Die Dachfläche für die Regentonne richtet sich nach Form und Größe.

**Stand (umgesetzt):** „Schuppen gestalten“ im Schuppenmenü und im Gartenbau öffnet den Baukasten (`28-schuppen.js` Modell, `60b-schuppen.js` Bild, `85g-baukasten.js` Dialog). Links dreht sich eine 3D-Vorschau mit Tonne, rechts gibt es die Bereiche Form, Dach, Tür und Fenster sowie Farben. Seit 6.4 ist die Wahl ein Plan: Die Vorschau zeigt ihn, gebaut wird er mit „Bauen“ (siehe 6.4).
- Größen: klein (2,4 × 1,9 m), mittel (3 × 2,4 m, wie bisher) und groß (3,9 × 3 m). Der Schuppen ist im Bild etwa auf ein Drittel verkleinert. Eine Größe ist gesperrt, wenn neben dem Schuppen samt Tonne kein Platz ist.
- Wände: Holz, Blech oder Mauerwerk. Dächer: Flach-, Pult- (nach Süden geneigt) oder Satteldach (Flächen nach Osten und Westen). Eindeckung: Wellblech, Trapezblech, Holzschindeln, Bitumenschindeln oder Faserzementplatten. Dazu einfache oder Doppeltür, Fenster kein, klein oder groß, und Farben für Wand, Dach, Tür und Rahmen.
- Regenrinne und Fallrohr folgen der Dachform: beim Pultdach vorn, sonst an der Tonnenseite.
- **Folge im Modell**: Für die Tonne zählt die Grundfläche des Daches mit Überstand (klein 6, mittel 9, groß 14 m²), nicht die Neigung. Der Abflussbeiwert hängt an der Eindeckung: Blech 0,95, Bitumen und Faserzement 0,9, Holzschindeln 0,8. Der Standardschuppen rechnet wie vorher mit 9 m² × 0,9.
- Solarmodule: zwei bis vier Plätze je nach Größe, sichtbar auf dem Dach. Ihren Ertrag rechnet 6.5.
- **Schatten**: Der Schuppen wirft im Lichtmodell Schatten (vier Wände in Traufhöhe plus halbe Dachhöhe), auf Beete und in der Sonnenansicht.
- **Umsetzen**: „Schuppen umsetzen“ im Schuppenmenü (nicht während einer Baustelle). Tonne, Werkbank und Pumpe ziehen mit. Die Vorschau sagt, wie vielen Feldern der Schuppen am neuen Platz im Juni eine Stunde Sonne nimmt.

### 6.4 Ausbaustufen für Schuppen und Regentonne
- Schuppen: mehr Werkzeug, eine Werkbank (Vogelscheuche und Nistkasten bauen), ein Regal für Saatgut und Reiser.
- Regentonne: größere Tonne, zweite Tonne (gibt es schon), Pumpe mit Schlauch (Gießen ohne Laufen, braucht Strom aus 6.3).

Entschieden: **keine Währung, keine Ziele zum Freischalten.** Alles ist von Anfang an wählbar. Die Grenzen kommen aus dem Garten selbst, so wie beim Säen:
- **Bauen braucht Zeit und Wetter.** Die Figur baut sichtbar über einige Tage. Mauern und Fundamente gehen nicht bei Frost; Dach und Module nicht bei Regen.
- **Alles braucht Platz und wirft Schatten.** Ein größerer Schuppen oder eine Hecke nimmt den Beeten Licht, das zeigt die Vorschau mit dem bestehenden Lichtmodell.
- **Alles hat eine Folge im Modell**: eine größere Tonne fängt nur so viel, wie das Dach hergibt, eine Pumpe braucht Strom, ein Fischteich verdrängt Frösche.
- Rückbau geht jederzeit.

**Stand (umgesetzt):** Modell in `28-schuppen.js`, Gerüst, Ausbau-Modelle und Ablauf in `85i-bauen.js`.
- Der Baukasten plant nur. Unter der Vorschau stehen die Arbeitsschritte, die der Plan braucht, mit der Wetterregel und dem voraussichtlichen Fertigtag nach dem Modellwetter. „Bauen“ startet die Baustelle, „Plan ändern“ ersetzt sie, „Baustelle abbrechen“ lässt den Schuppen, wie er ist. Es läuft immer nur eine Baustelle.
- Schritte aus dem Unterschied zwischen altem und neuem Schuppen: neue Größe heißt Fundament (3 Tage, nicht bei Frost), Wände (Mauerwerk 4 Tage, nicht bei Frost; Holz und Blech 2 Tage), Dachstuhl (2 Tage) und Eindeckung (1 Tag, beide nicht bei Regen). Eine andere Dachform braucht Dachstuhl und Eindeckung, eine neue Eindeckung nur die Eindeckung. Tür und Fenster brauchen 1 Tag bei jedem Wetter, Solarmodule und Streichen je 1 Tag, nicht bei Regen.
- Frost heißt: Tiefstwert unter −1 °C oder Höchstwert höchstens 3 °C. Im Modellwetter für Ulm gibt es im Januar und Februar fast keinen Tag fürs Fundament, im März etwa zehn. Regen heißt: ab 1 mm am Tag.
- Gearbeitet wird ab dem Tag nach dem Plan, ein Schritt-Tag je passendem Tag. In Cozy geht die Figur an jedem Bautag zum Schuppen und sagt, woran sie arbeitet oder warum es heute nicht geht. Fertig gilt das Neue erst, wenn alles gebaut ist; bis dahin rechnen Tonne und Strom mit dem alten Schuppen. Während des Baus steht ein Gerüst mit Plane um den Schuppen, davor liegen Bretter und Steine.
- Ausbau (Bereich „Ausbau“ im Baukasten), jeder Teil als eigene kleine Baustelle und jederzeit wieder abbaubar (1 Tag):
  - **Werkbank** (2 Tage), an der Westwand: Mit Licht im Schuppen (Verbraucher „Lampe“ mit Strom, aus 6.5) wird abends weitergebaut, ein halber Schritt-Tag mehr je Tag.
  - **Werkzeugwand** (1 Tag), vorn neben der Tür: Bauen geht ein Viertel schneller.
  - **Große Regentonne** (1 Tag): 500 statt 300 l. Sie füllt sich nur so schnell, wie das Dach Regen liefert; die zweite Tonne bleibt wie bisher.
- Schuppenmenü und Gartenbau zeigen den Fortschritt: Schritt, Wetterregel, Grund für heute und Fertigtag.
- **Werkbank**: Mit Werkbank entstehen Vogelscheuche und Nistkasten dort, je zwei Arbeitstage bei jedem Wetter. Das Werkstück liegt auf der Bank. Die fertige Vogelscheuche stellt man über das Schuppenmenü auf, der Nistkasten hängt gleich am Baum. Ohne Werkbank geht beides wie bisher sofort.
- **Pumpe mit Schlauch** ist ein eigenes Ausbauteil (ein Tag): Tauchpumpe in der Tonne, Schlauchtrommel daneben. Hat sie Strom, holt die Figur zum Gießen den Schlauch statt der Kanne und gießt mit Strahl. Es ist dasselbe Wasser aus der Tonne. Ohne Pumpe sagt die Stromkarte „noch nicht eingebaut“.
- **Regal**: Es wird nicht gebaut. Es hätte im Modell keine Wirkung, und die Regel lautet: Alles hat eine Folge im Modell.

### 6.5 Strom vom Schuppendach
Solarmodule auf dem Schuppen liefern Strom für Dinge, die das Gärtnern leichter oder den Abend schöner machen. Damit es kein Selbstzweck ist, rechnet es das bestehende Modell:

- **Ertrag** aus Modulfläche und den Sonnenstunden am Dach. Die gibt es schon im Lichtmodell (`sunHours`), samt Schatten vom Baum. Ein Apfelbaum neben dem Schuppen kostet also Strom. Grob: zwei Module bringen im Juni etwa 4–5 kWh am Tag, im Dezember weniger als 0,5 kWh. Die genauen Werte kommen aus dem PVGIS-Rechner der EU für den Standort.
- **Ein kleiner Akku** im Schuppen speichert den Überschuss für den Abend.
- **Eine Stromkarte** zeigt: heute erzeugt, Akku, wer was bekommen hat. Reicht es nicht, wählt man die Reihenfolge der Verbraucher. Im Winter wird es knapp, im Sommer bleibt viel übrig.

Verbraucher, jeder mit einer echten Wirkung:

| Verbraucher | Wozu | im Modell |
|---|---|---|
| **Pumpe an der Regentonne** mit Schlauch | Gießen, ohne mit der Kanne zu laufen; die Figur steht mit dem Schlauch am Beet | gleiche Wassermenge aus der Tonne, nur bequemer und schneller |
| **Tropfschlauch** in Beeten | gießt durstige Beete von selbst aus der Tonne, solange Wasser und Strom da sind | weniger Verdunstung als von oben gegossen; Wert aus Quelle |
| **Springbrunnen** im Teich | Wasserbewegung und Plätschern | mehr Sauerstoff an heißen Tagen (Fische leiden weniger), Mücken legen kaum Eier in bewegtes Wasser |
| **Heizmatte und Pflanzenlampe** für die Vorkultur (`87-vorkultur.js`) | Tomaten, Paprika und Kürbis keimen schneller und vergeilen nicht | Keimtemperatur und Licht der Jungpflanzen; im Februar und März ist der Strom knapp, da muss man abwägen |
| **Lichterkette** | ein gemütlicher Abend im Garten: am Schuppen, im Baum oder am Zaun aufhängen, warmweiß oder bunt | siehe unten |
| **Lampe im Schuppen** | abends an der Werkbank bauen (Vogelscheuche, Nistkasten) | Bauen geht auch nach Sonnenuntergang |

**Lichterkette**, damit sie nicht nur süß ist:
- Sie geht in der Dämmerung an und leuchtet weich auf Rasen und Beeten. Ort und Farbe wählt man beim Aufhängen; man kann sie umhängen.
- Licht lockt Nachtfalter an, und Fledermäuse jagen dann am Licht. Das sieht man. Warmweißes Licht lockt deutlich weniger Insekten an als kaltweißes oder buntes; das ist belegt.
- Eine **Zeitschaltuhr** (zum Beispiel aus um 22 Uhr) ist die freundliche Einstellung. Ohne sie leuchtet die Kette bis der Akku leer ist, und der Garten hat weniger Nachtfalter, die nachts Blüten bestäuben.
- Vorher prüfen: Wie dunkel wird der Garten abends heute? Gibt es keine richtige Dämmerung im Bild, braucht die Lichterkette zuerst einen Abend (Himmel, Licht, Schatten).

Was bewusst fehlt: Ein Mähroboter. Das Mähen von Hand ist ein eigener schöner Handgriff im Spiel.

**Stand (umgesetzt):** Modell in `46-strom.js`, Verbraucher in `28-schuppen.js`, Stromkarte, Abend, Lichterkette und Springbrunnen in `85h-strom.js`. Die Stromkarte ist über das Schuppenmenü („Strom und Akku“) und den Gartenbau erreichbar. Ohne Module verweist sie auf den Baukasten.
- **Ertrag**: Jedes Modul hat 400 Wp. Die Wetterfolge kommt aus dem Modellwetter: Regentage sind trüb, der Monatsmittelwert bleibt gleich. Die Ausrichtung zählt (Pultdach nach Süden 1,0, Flachdach aufgeständert 0,97, Satteldach Ost-West 0,86). Schatten von Bäumen und Hecken auf dem Dach wird nach Sonnenhöhe gewichtet. **Geprüft (14. Dezember):** Monatswerte und Ausrichtung kommen aus dem PVGIS-Rechner der EU (Version 5.3, 1 kWp, 14 % Verluste, 15° nach Süden), je Standort (`PVLOC` in `46-strom.js`). Ulm liefert 1 056 kWh je kWp im Jahr. Zwei Module auf dem Pultdach liefern in Ulm im Juni etwa 3,7 kWh am Tag, im Dezember 0,7 kWh, im Jahr rund 850 kWh.
- **Akku** 1 kWh mit 10 % Verlust. Tagsüber versorgt das Dach die Tagverbraucher in der gewählten Reihenfolge, der Überschuss lädt den Akku, der Rest verfällt. Abends kommt alles aus dem Akku. Die Karte zeigt den Tag (erzeugt, Akku am Abend, verfallen), Monatsbalken für erzeugt und gebraucht und je Verbraucher, ob er heute versorgt ist. Die Reihenfolge stellt man mit ▲▼ um, jeder Verbraucher lässt sich ein- und ausschalten.
- **Verbraucher mit Wirkung im Modell:**
  - Tropfschlauch (April bis Anfang Oktober): gießt durstige Beete aus der Tonne mit etwa einem Fünftel weniger Wasser. Fehlt Wasser, springt der Regner aus der Leitung ein.
  - Springbrunnen: läuft, wenn er Strom hat, und bremst dann die Algen. Im Teich steigt ein kleiner Strahl.
  - Heizmatte und Pflanzenlampe: an Fensterbanktagen 0,7 kWh. Bekommen die Jungpflanzen an mindestens 80 % ihrer Tage Strom, leiden sie nach dem Auspflanzen 30 % weniger unter Schnecken (kräftig statt vergeilt).
  - Pumpe: 0,06 kWh je Gießgang.
  - Lampe im Schuppen: für 6.4.
- **Abend im Garten**: Ein Knopf in der Stromkarte hält die Zeit an. Himmel und Licht wechseln zur Dämmerung, die Kamera schwenkt zur Lichterkette, die Vögel schlafen. „Zurück zum Tag“ beendet den Abend, ebenso das Weiterlaufen der Zeit.
- **Lichterkette** am Schuppen oder vom Schuppen zum nächsten Baum, in warmweiß, kaltweiß oder bunt. Sie leuchtet nur, wenn der Akku sie trägt. Nachtfalter flattern am Licht (warmweiß 2, kaltweiß 6, bunt 5, nur bei warmen Nächten), ab zwei Faltern jagt eine Fledermaus. Mit Zeitschaltuhr brennt sie bis 22 Uhr, sonst bis zum Morgen.
- **Nachtfalter und Bestäubung**: Eine Lichterkette, die in warmen Nächten brennt, zieht Nachtfalter von den Blüten weg. In Versuchen kamen auf beleuchteten Wiesen rund 60 % weniger nächtliche Bestäuber an die Blüten, der Fruchtansatz sank um etwa 13 % (Knop et al. 2017, Nature). Im Modell tragen Nachtfalter ein Zehntel der Bestäubung von Kürbis, Gurke, Zucchini und Erdbeere. Kaltweiß die ganze Nacht nimmt davon alles, bunt 83 %, warmweiß ein Drittel; die Zeitschaltuhr (aus um 22 Uhr) lässt nur 30 % übrig. Die Stromkarte nennt den Verlust.
- Der Schlauch ist im Bild der Figur zu sehen (siehe 6.4, Pumpe).

---

## Phase 7 – Nächste Veröffentlichung

Zwei kleine Dinge, die in die nächste Veröffentlichung sollen.

### 7.1 Info-Knopf
Ein kleiner Knopf (ⓘ) öffnet eine Karte mit drei Teilen:
- **Version**: Versionsnummer und Datum der Veröffentlichung.
- **Neu seit der letzten Version**: eine kurze Liste in Spielsprache, nicht in Entwicklersprache.
- **Geplant**: die nächsten Schritte aus dieser Roadmap in wenigen Zeilen.

Damit die Karte nicht veraltet, kommen Version, Neuerungen und Plan aus einer Datei, die beim Bauen (`build.py`) eingelesen wird. Mit der Versionsnummer lässt sich auch der Service Worker (`sw.js`) versionieren.

**Stand (umgesetzt):** Der Knopf ⓘ steht neben „Planung | Cozy“ (`69-leiste-info.js`). Inhalt aus `prototype/src/info.json`; `build.py` setzt ihn als `INFO` ein und schreibt die Version in den Cache-Namen des Service Workers. Die Karte zeigt die Version mit Datum, „Neu in dieser Version“, aufklappbar „Frühere Versionen“ und „Geplant“. Ein Punkt am Knopf zeigt eine Version, die man noch nicht angesehen hat. Beim ersten Besuch gibt es keinen Punkt; wer schon einen Garten gespeichert hatte, sieht ihn einmal. Die Versionsnummer zählt die Entwicklungsrunden: 0.15 ist Runde 15. Bei jeder Veröffentlichung wird `info.json` nachgezogen (Hinweis in der Datei).

### 7.2 Untere Leiste einklappen (Handy)
Auf dem Handy kann man die untere Leiste mit allen Knöpfen nach unten wegklappen, in Cozy und in der Planung. Dann sieht man nur den Garten und kann zuschauen. Ein schmaler Griff oder Pfeil holt die Leiste zurück. Der Zustand bleibt gespeichert. Die Zeit läuft dabei weiter.

**Stand (umgesetzt):** Oben an der Leiste sitzt ein Griff (`#sheetTog`). Antippen oder nach unten wischen klappt die Leiste auf einen Streifen „Leiste zeigen“ zusammen, der Garten bekommt den Platz. Antippen oder hochwischen holt sie zurück. Wer ein Beet oder einen Baum antippt oder den Rundgang startet, will etwas tun: Dann geht die Leiste von selbst auf. Die Knöpfe im Garten (Werkzeuge, Korb, Vogelbuch, Kamera) bleiben. Auf dem Desktop gibt es den Griff nicht.

---

## Phase 8 – Großes Interface-Review

Die Bedienung ist über viele Runden gewachsen. Dabei haben sich Doppelungen, Sonderwege und Logiken eingeschlichen, die man erst sieht, wenn man alles nebeneinanderlegt. Dieses Review kommt **vor den Regionen**, weil die Regionen neue Auswahl, Texte und Karten bringen und auf einer aufgeräumten Bedienung aufbauen sollen.

Vorgehen:
1. **Bestandsaufnahme**: Alle Wege zu einem Handgriff aufschreiben (Panel, Cozy-Leiste, Objektmenü, Aufgaben, Schuppenmenü, Gartenbau), dazu jeden Dialog und jede Karte, getrennt nach Planung und Cozy, Desktop und Handy.
2. **Doppelungen und Sonderwege** finden: Was geht auf zwei Wegen unterschiedlich? Wo führt ein Knopf woandershin als ein gleichnamiger? Was ist nur in einem Modus erreichbar, ohne dass es einen Grund gibt?
3. **Antippen und Vorrang** klären: Tiere, Bäume, Objekte und Beete greifen in fester Reihenfolge (siehe Trefferprobe in 2.1). Eine Regel für alle: Was man sieht und genau trifft, gewinnt.
4. **Neu denken**: eine einheitliche Struktur für Menüs, Karten und Leisten. Eine Stelle pro Handgriff, gleiche Wörter für gleiche Dinge.
5. **Tests** für die neue Struktur, dann umbauen, in kleinen Schritten.

---

## Phase 9 – Weitere Regionen

Entschieden am 14.12.: Die Erweiterung startet mit **Süddeutschland, Ligurien (flach, Trockenmauer am Rand) und Japan**. Norddeutschland dient intern als erste Probe und kommt danach. Brasilien, Kenia und Kanada folgen in einer zweiten Erweiterung mit Südhalbkugel und Regenzeiten.

Vor den Inhalten wird die App umgebaut, damit Regionen reine Datenpakete werden: Profil und Gärten getrennt, Klima aus Monatswerten, Wachstum über Wärmesumme und über den Jahreswechsel, Jahreszeiten statt fester Tage, Rollen statt Arten, Hütte und Umgebung je Region. Der Plan mit den Schritten R0 bis R9 steht in `10-regionen-umbau.md`. Die Sichtungsdaten kommen aus GBIF, Klimadaten vom DWD und von Open-Meteo.

### 9.1 Die beliebtesten Pflanzen je Region (Recherche)
Für jede Region, auch die mediterrane, werden die **rund 100 beliebtesten Pflanzen im Hausgarten** recherchiert: Gemüse, Kräuter, Obst, Beeren und Blumen. Je Pflanze: Saat- oder Pflanzfenster, Platz, Familie, Stickstoff (DüV, wo vorhanden), Wasserbedarf (FAO-56), Blüte und eine Quelle. Daraus ergibt sich, welche Kulturen das Spiel als Nächstes braucht. Die offenen Kulturen aus Phase 3 (Mangold, Erbse, Rote Bete, Paprika, Schnittlauch, Thymian, Salbei, Pfefferminze) gehen in diese Liste ein.

Mögliche Quellen: Aussaatkalender und Sortenlisten der Landesanstalten, Verkaufszahlen von Saatgut und Jungpflanzen, Gartenumfragen; für den Mittelmeerraum die Anbaukalender aus Italien, Spanien und Südfrankreich.

### 9.2 Sprache passend zur Region (Fragezeichen)
Noch offen, ob und wie weit. Die Idee: Der Garten klingt nach seiner Gegend. In Süddeutschland schwäbelt die Figur ein bisschen, in Ligurien spricht sie Italienisch, in der Bretagne Französisch. Denkbar in Stufen, wählbar in den Einstellungen:
1. **Aus**: Alles bleibt Deutsch.
2. **Nur die Sprechblasen**: Was die Figur in Cozy sagt (`64-sprueche.js`), kommt im Dialekt oder in der Landessprache. Menüs, Karten und Erklärungen bleiben Deutsch.
3. **Mehr Lokalkolorit**: dazu regionale Namen für Pflanzen und Gerichte in den Rezepten, eventuell später die ganze Oberfläche.

Zu klären: Wer schreibt und prüft die Texte (Dialekt soll liebevoll klingen, nicht als Witz)? Versteht man die Sprechblasen noch, wenn man die Sprache nicht kann? Vielleicht mit der deutschen Übersetzung beim Antippen. Stufe 2 wäre der kleinste Schritt, weil die Sprüche schon an einer Stelle gesammelt sind.

---

## Phase 10 – Nutztiere (nach den Regionen)

Ein Erweiterungspaket für später: Tiere, die man selbst hält.
- **Hühner** zuerst: Stall und Auslauf, Futter, Eier, Mist für den Kompost. Hühner scharren und fressen Schnecken, aber auch Jungpflanzen.
- **Enten und Laufenten**: Laufenten sind bekannt als Schneckenjäger, brauchen aber Wasser (Teich aus 6.2).
- **Ziege oder Schaf**: Wiese statt Mähen, braucht Platz und einen Unterstand.

Wie bei den Wildtieren hat jedes Tier eine Wirkung im Modell, mit Quelle. Welche Tiere und Rassen angeboten werden, hängt von der Region ab (Phase 9).

---

## Für später (noch ohne Phase)

Ideen, die gut ins Spiel passen, aber noch keinen Platz in der Reihenfolge haben.

### Frühbeet und Gewächshaus
Ein **Frühbeet** (Kasten mit Glas- oder Folienklappe) und ein **Gewächshaus** oder Folientunnel verlängern die Saison: früher säen, später ernten, wärmeliebende Kulturen wie Tomate, Paprika und Gurke sicherer. Im Modell wirken sie auf Temperatur, Frost, Regen und Krautfäule: Unter Dach bleiben die Blätter trocken, dafür muss man gießen und lüften, sonst wird es zu heiß. Sie brauchen Platz, werfen Schatten und werden wie der Schuppen gebaut (6.4). Die Vorkultur auf der Fensterbank (`87-vorkultur.js`) und die Heizmatte (6.5) sind die Vorstufe.

### Samen, Jungpflanzen, veredelte Pflanzen
Beim Besorgen wählt man, **in welcher Form** eine Kultur in den Garten kommt:
- **Samen**: günstig, große Sortenwahl, aber selbst vorziehen oder direkt säen, mit Ausfällen.
- **Jungpflanzen oder Setzlinge** aus der Gärtnerei: später kaufen, sofort pflanzen, weniger Risiko, weniger Sorten.
- **Veredelte Pflanzen**: zum Beispiel Tomate, Gurke oder Aubergine auf einer kräftigen Unterlage. Sie sind robuster gegen Bodenkrankheiten und Kälte und tragen mehr. Bei Obstbäumen gibt es die Unterlage schon (`07-obstbaeume.md`).

Im Modell ändert die Wahl den Start (Pflanzdatum, Größe), das Risiko (Keimung, Schnecken an Keimlingen) und die Robustheit. Die Wirkung kommt wie immer aus Quellen.

---

## Laufend – Daten prüfen

### Ergebnis vom 14. Dezember

**Solarstrom (PVGIS):** PVGIS 5.3 ist erreichbar. Zwei Abfragen am selben Tag: einmal Ulm mit 35° (nahe am Optimum, 1 115 kWh je kWp im Jahr), einmal je Standort mit 15° nach Süden wie das Pultdach des Schuppens (Ulm 1 056 kWh). Das Modell nutzt die zweite Abfrage, je Standort (`PVLOC` in `46-strom.js`), weil die Module auf dem flachen Pultdach liegen. Die Faktoren für die Ausrichtung kommen aus derselben Abfrage: flach aufgeständert (10° Süd) 0,97, Satteldach Ost-West (30°) 0,86. Zwei Module liefern in Ulm im Juni rund 3,7 kWh am Tag, im Dezember 0,7 kWh, im Jahr rund 850 kWh.

**Gartenvögel (NABU):** Die Ergebnisse je Bundesland sind über nabu.de nicht mehr zu bekommen. Die alten Ergebnisseiten sind nach dem Umbau der Seite verschwunden. Geprüft wurde deshalb gegen die bundesweite Tabelle der Stunde der Gartenvögel 2016, die die deutsche Wikipedia mit Quelle NABU zitiert (Anteil der Gärten mit der Art in einer Zählstunde im Mai). Ein Monat im Garten sieht mehr als eine Stunde, deshalb darf das Modell nicht darunter liegen und bei Arten, die nur überfliegen, etwas darüber.

| Art | NABU 2016 | Modell vorher (Mai) | Modell jetzt |
|---|---|---|---|
| Amsel | 97 % | 95 % | 95 % |
| Kohlmeise | 86 % | 85 % | 85 % |
| Blaumeise | 77 % | 70 % | 80 % |
| Elster | 71 % | 50 % | 72 % |
| Haussperling | 64 % | 85 % | 70 % |
| Rotkehlchen | 56 % | 50 % | 56 % |
| Star | 53 % | 60 % | 60 % |
| Buchfink | 49 % | 45 % | 50 % |
| Grünfink | 44 % | 35 % | 45 % |
| Ringeltaube | 44 % | 55 % | 55 % |
| Feldsperling | 39 % | 45 % | 45 % |
| Rabenkrähe | 29 % | 40 % | 40 % |
| Buntspecht | 29 % | 20 % | 30 % |
| Hausrotschwanz | 23 % | 40 % | 30 % |
| Mauersegler | 20 % | 60 % | 35 % |
| Mehlschwalbe | 18 % | 35 % | 25 % |
| Rauchschwalbe | 9 % | 30 % | 15 % |

Offen: **Eichelhäher** (25 %) und **Türkentaube** (19 %) gehören zu den 20 häufigsten Arten, fehlen aber im Spiel. Sie brauchen ein eigenes Vogelbild. Die Winterwerte (Stunde der Wintervögel) sind bei Wikipedia nur als Vögel je Garten angegeben, nicht als Anteil der Gärten. Sie bleiben ungeprüft, bis die NABU-Auswertung wieder erreichbar ist.

**Stickstoff (DüV):** Geprüft gegen die Düngeverordnung, Anlage 4, Tabelle 4 (Gemüse und Erdbeeren) und Tabelle 2 (Kartoffel), von gesetze-im-internet.de. Das Modell rechnet die **Aufnahme** der Pflanze (`NUP` in `40-simulation.js`). Die Bedarfswerte der DüV für Gemüse schließen einen Vorrat im Boden zur Ernte ein, die Aufnahme liegt deshalb meist 30 bis 60 kg N/ha darunter. Sie darf nicht darüber liegen.

| Kultur | DüV-Bedarfswert (Ertrag) | Modell (Aufnahme) | Bewertung |
|---|---|---|---|
| Buschbohne | 110 (120 dt/ha) | 110, davon 65 % selbst gebunden | passt |
| Kohlrabi | 230 (450 dt/ha) | 180 | passt |
| Endivie | 150–190 | 120 | passt |
| Möhre | 115–125 (Bund-, Waschmöhre) | 110 | passt |
| Zwiebel | 155 (Trockenzwiebel) | 110 | passt |
| Kopfsalat | 150 (500 dt/ha) | 90 | eher niedrig |
| Feldsalat | 85 | 50 | passt |
| Kartoffel | 180 (Tabelle 2, 450 dt/ha) | 150 | passt |
| **Kürbis** | **140 (400 dt/ha)** | **190 → 130** | lag über dem Bedarfswert, gesenkt |
| Erdbeere | 60 je Abschnitt (Frühjahr, nach der Ernte) | 90 im Jahr | passt |
| Porree (Lauch) | 250 (600 dt/ha) | 160 | eher niedrig; Hausgarten erntet weniger als 600 dt/ha |
| Gurke (Einleger) | 210 (800 dt/ha) | 140 | passt bei Hausgarten-Ertrag |
| Zucchini | 250 (650 dt/ha) | 170 | passt bei Hausgarten-Ertrag |
| Radieschen | 110 | 60 | passt |
| Spinat | 100 (Baby) bis 190 (Standard) | 120 | passt |
| Petersilie | 160 bis zum 1. Schnitt | 110 | passt |
| Dill | 85 (Frischmarkt) | 70 | passt |
| Tomate, Basilikum, Ringelblume, Phacelia | nicht in der Tabelle | 200, 80, 60, 80 | Quelle fehlt noch |
| Mangold, Erbse, Rote Bete, Paprika, Schnittlauch, Thymian, Salbei, Pfefferminze (neu in Phase 3) | noch nicht nachgeschlagen | 150, 50, 160, 170, 80, 40, 60, 100 | offen, siehe unten |

### Weiter offen
- **Vogelhäufigkeiten je Bundesland und im Winter**: sobald NABU die Auswertung wieder anbietet, sonst über die LBV-Ergebnisse für Bayern.
- **Eichelhäher und Türkentaube** ins Spiel aufnehmen.
- **Stickstoff** für Tomate, Basilikum, Ringelblume und Phacelia aus einer anderen Quelle belegen (zum Beispiel Düngeempfehlungen der Landesanstalten).
- **Stickstoff der neuen Kulturen** (Mangold, Erbse, Rote Bete, Paprika, Schnittlauch, Thymian, Salbei, Pfefferminze) in Tabelle 4 nachschlagen. In der Runde, die sie angelegt hat, war gesetze-im-internet.de nicht erreichbar.
- Neue Kulturen und Mechaniken gleich mit Quellen anlegen.

---

## Entscheidungen (13. Dezember)

1. **Pausen** (0.2): Die Zeit darf für Dialoge anhalten, läuft danach aber von selbst weiter.
2. **Säen** (1.1): feste Leiste am unteren Rand, auf dem Handy ein Blatt.
3. **Teich** (6.2): Wahl zwischen Fischteich und Naturteich.
4. **Ausbaustufen** (6.4): keine Währung, keine Ziele. Alles ist wählbar; Zeit, Wetter, Platz, Schatten und Folgen im Modell setzen die Grenzen.
5. **Solarstrom** (6.3, 6.5): mit Wirkung. Pumpe, Tropfschlauch, Springbrunnen, Vorkultur, Lichterkette und Schuppenlampe.
