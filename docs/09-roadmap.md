# 09 – Roadmap

Stand: 14. Dezember 2026. Diese Roadmap fasst drei Quellen zusammen:

- die offenen Vorhaben aus `08-oekosystem-und-regionen.md` (Punkte 5, 6 und „Für später“),
- die Beobachtungen aus dem Test vom 12. Dezember (Bugs, Bedienung, Inhalte, Bild, Klang),
- die offenen Prüfungen aus `05-modell-und-funktionen.md` und `08-oekosystem-und-regionen.md`.

Doppelte Wünsche sind zusammengelegt: Die „Katzen mit mehr Abwechslung“ aus dem Test sind Teil von Punkt 5 aus `08`. Das „einheitliche Antippen“ enthält Kompost, Tonne und Schuppen. Die Ausbaustufen von Schuppen und Tonne gehören zur Planungsrunde für Gartenelemente.

Die Reihenfolge folgt einer Regel: Zuerst wird repariert, was das Spielen stört. Danach kommt, was die Bedienung leichter macht, und erst dann kommen neue Inhalte.

## Überblick

| Phase | Thema | Umfang | Stand |
|---|---|---|---|
| 0 | Fehler, die das Spielen stören | klein | umgesetzt |
| 1 | Säen und Navigation ohne Scrollen | mittel | umgesetzt |
| 2 | Alles antippbar, jeder Zustand sichtbar | mittel bis groß | umgesetzt |
| 3 | Mehr Kulturen und der Grasschnitt-Kreislauf | mittel | umgesetzt |
| 4 | Katzen, Hund, Schäden, Vogelscheuche (`08`, Punkt 5) | groß | umgesetzt |
| 5 | Arbeit sichtbar machen und Baumkronen neu (`08`, Punkt 6) | mittel | umgesetzt |
| 6 | Planungsrunde Gartenelemente: Teich, Schuppen-Baukasten, Ausbaustufen | groß | umgesetzt (das Regal ist bewusst weggelassen) |
| 7 | Weitere Regionen | groß | offen |
| laufend | Daten prüfen (NABU, PVGIS, DüV) | klein | NABU und PVGIS geprüft, DüV offen |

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
- **Ertrag**: Jedes Modul hat 400 Wp. Die Wetterfolge kommt aus dem Modellwetter: Regentage sind trüb, der Monatsmittelwert bleibt gleich. Die Ausrichtung zählt (Pultdach nach Süden 1,0, Flachdach aufgeständert 0,95, Satteldach Ost-West 0,82). Schatten von Bäumen und Hecken auf dem Dach wird nach Sonnenhöhe gewichtet. **Geprüft (14. Dezember):** Die Monatswerte kommen jetzt aus dem PVGIS-Rechner der EU (Version 5.3, 1 kWp, 14 % Verluste, 15° nach Süden), je Standort (`PVLOC` in `46-strom.js`). Ulm liefert 1 056 kWh je kWp im Jahr. Flachdach (0,97) und Ost-West-Satteldach (0,86) sind ebenfalls mit PVGIS gerechnet. Zwei Module auf dem Pultdach liefern in Ulm im Juni etwa 3,7 kWh am Tag, im Dezember 0,7 kWh, im Jahr rund 850 kWh.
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

## Phase 7 – Weitere Regionen

Aus `08`, „Für später“: Norddeutschland, Alpenraum und mediterran als Datenpakete in `15-region.js`, dazu eine Auswahl im Spiel. Die Sichtungsdaten kommen aus GBIF, Klimadaten vom DWD und von Open-Meteo.

---

## Laufend – Daten prüfen

- **Vogelhäufigkeiten** (geprüft am 14. Dezember): Die Werte in `15-region.js` sind gegen die NABU-Zählungen abgeglichen. Der Mai folgt dem „Anteil der Gärten“ der Stunde der Gartenvögel, der Winter den Vögeln je Garten der Stunde der Wintervögel 2025, dazu die Trends der Pressemeldung vom 26. Mai 2026 (Haussperling −9 %, Mauersegler −25 %, Mehlschwalbe −12 %). Es sind bundesweite Werte: Zahlen allein für Bayern und Baden-Württemberg zeigt der NABU nur in seiner interaktiven Karte, und die ist nicht maschinenlesbar.
- **Solarertrag** (geprüft am 14. Dezember): Monatswerte je Standort aus PVGIS (siehe 6.5).
- **Stickstoffbedarf** je Kultur gegen die DüV, Anlage 4, Tabelle 4, prüfen (`05-modell-und-funktionen.md`). **Noch offen:** gesetze-im-internet.de bricht die Verbindung aus der Entwicklungsumgebung ab (zuletzt am 14. Dezember versucht), andere Quellen der Tabelle sind dort gesperrt. Die neuen Kulturen haben Werte in derselben Größenordnung wie die bestehenden.
- Neue Kulturen und Mechaniken (Phase 3 und 6) gleich mit Quellen anlegen.

---

## Entscheidungen (13. Dezember)

1. **Pausen** (0.2): Die Zeit darf für Dialoge anhalten, läuft danach aber von selbst weiter.
2. **Säen** (1.1): feste Leiste am unteren Rand, auf dem Handy ein Blatt.
3. **Teich** (6.2): Wahl zwischen Fischteich und Naturteich.
4. **Ausbaustufen** (6.4): keine Währung, keine Ziele. Alles ist wählbar; Zeit, Wetter, Platz, Schatten und Folgen im Modell setzen die Grenzen.
5. **Solarstrom** (6.3, 6.5): mit Wirkung. Pumpe, Tropfschlauch, Springbrunnen, Vorkultur, Lichterkette und Schuppenlampe.
