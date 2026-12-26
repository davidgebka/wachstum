# Spieletest 10: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-9.md` (Punkte 134 bis 136).

- **Codestand zu Beginn:** `eea89bb` (v0.93)

## Überblick

Beide Punkte sind größere Inhalte und gehören zusammen: Die Feste sind die Höhepunkte der Geschichte.

1. **137** Kalender und Ankündigung für die vorhandenen Feste, danach sichtbare Feste und die drei Gärten ohne Feste
2. **138** Geschichte je Garten, zuerst nur in New York ausprobieren

## Alle Punkte

### 137. Mehr regionales Flair: Feste, Besuche und Ereignisse über das Jahr (Verbesserung, Inhalt, alle Regionen)
- **Wunsch:** Ereignisse, die zufällig oder an einem bestimmten Datum kommen: Besuch, Festlichkeiten, Feiertage. Dazu ein Kalender, in dem man sieht, wann was kommt. Vielleicht gehören sie zur Geschichte des Gartens, vielleicht nicht.
- **Frage:** Wann kommt das Blockfest? **Antwort:** In New York am 18. August. Regnet es, rutscht es auf den ersten trockenen Tag, höchstens eine Woche. Dann stehen ein langer Tisch und Wimpel auf der Straße, und es kommen mehr Leute.
- **Im Code (gelesen und ausgelesen, `eea89bb`, v0.93):**

  | Garten | Feste heute |
  |---|---|
  | New York | 7: Dreikönigstag 6. Jan., Chinesisches Neujahr 3. Feb., Puerto Rican Day Parade 10. Juni, Unabhängigkeitstag 4. Juli, Blockfest 18. Aug., Halloween 31. Okt., Erntedank 22. Nov. |
  | Südisland | 6: Þorrablót 22. Jan., Erster Sommertag 23. Apr., Nationalfeiertag 17. Juni, Mittsommer 24. Juni, erster Weihnachtsgeselle 12. Dez., Heiligabend 24. Dez. |
  | Xochimilco | 4: Huey Tozoztli 22. Apr., Fest des Maisbreis 6. Juni, Blumenfest 24. Juli, Fest der Berge 23. Okt. |
  | Süddeutschland, Ligurien, Japan | keine |

  - Zu sehen ist nur das Blockfest. Alle anderen sind eine Meldung und ein Satz der Figur (`REG.feste`, `88c-feste.js`). Kurz weggeschaut, und das Fest ist vorbei.
  - Angekündigt wird nichts. In einem Zeitstreifen beim Planen stehen sechs Augenblicke je Garten (`REG.momente`), darunter Johannistag, Ferragosto, Kirschblüte und Obon. Dort passiert aber nichts.
- **Idee:**
  - **Kalender im Buch und bei der Zeit:** „Nächstes Fest: Blockfest, in 12 Tagen.“ Ein paar Tage vorher sagt es die Figur, dann kann man etwas vorbereiten.
  - **Jedes Fest sieht man im Garten.** Kleine, wiederverwendbare Bausteine reichen: Lichter, Laternen, Wimpel, Tisch, Feuer, Schmuck am Haus, Festkleidung.
  - **Etwas Kleines zum Mitmachen, nie Pflicht:** etwas aus dem Garten mitbringen, ein Festgericht kochen (es füllt das Rezeptbuch), Laternen aufhängen. Als Andenken bleibt ein Bild oder eine Deko.
  - **Fehlende Gärten füllen** (Vorschläge, Datum und Brauch vor dem Bauen an Quellen prüfen und an die Zeit des Gartens anpassen):
    - Süddeutschland: Maibaum, Johannisfeuer, Kräuterbuschen zu Mariä Himmelfahrt, Erntedank, Martinsumzug mit Laternen, Nikolaus.
    - Ligurien: Feuer zu San Giovanni, Essen im Freien an Ferragosto, Weinlese, neues Öl kosten, Krippe.
    - Japan: Setsubun (Bohnen werfen), Puppenfest, Kirschblüte, Tanabata mit Wunschzetteln, Obon, Mondschau im Herbst.
  - **Zufällige Ereignisse**, selten und je Garten eigen: ein Wanderhändler mit seltenen Samen, Verwandte zu Besuch, Schulklasse, Straßenmusik, Polarlicht, ein Schwarm Zugvögel, ein entlaufenes Schaf. Immer gutartig, ohne Zeitdruck, höchstens etwa eins im Monat.
- **Zu bedenken:** Beim schnellen Vorspulen kurz anhalten oder das Fest hinterher im Tagebuch zeigen, sonst verpasst man alles. Religiöse Feste mit Respekt und ohne Klischees. Ins Regelwerk aufnehmen: Jede Region bringt mindestens vier Feste mit, davon zwei sichtbar im Garten.
- **Verwandt:** Punkt 138 (Geschichte), Punkt 114 (Ziel jedes Gartens).

### 138. Eine Geschichte je Garten, die Fortschritt zeigt und zum Weiterspielen motiviert (Verbesserung, Spielziel, alle Regionen)
- **Wunsch:** Man soll das Gefühl haben, dass es vorangeht, und motiviert werden, weiterzumachen.
- **Im Code (gelesen, `eea89bb`, v0.93):** Die Teile dafür sind da, aber sie erzählen nichts zusammenhängend:
  - Jeder Garten hat vier Kapitel aus kleinen Zielen und ein eigenes großes Ziel (Punkt 114).
  - Nachbarn mit Wünschen und Geschenken gibt es nur in New York und Xochimilco.
  - New York hat mit dem Pachtvertrag schon einen echten Höhepunkt der Geschichte: Erst räumt man Schutt, dann kommen Nachbarn, am Ende gehört der Garten offiziell zum Viertel.
  - Punkt 114 ist für v0.94 eingeplant (Etappe K4). Dieser Punkt geht weiter.
- **Idee:**
  - **Eine kurze Geschichte in vier Kapiteln je Garten.** Jedes Kapitel beginnt mit ein bis zwei Sätzen und einem Bild und endet mit etwas, das sich im Garten sichtbar ändert. New York ist das Vorbild.
  - Beispiele:

    | Garten | Worum es geht | Sichtbar am Ende |
    |---|---|---|
    | Süddeutschland | Alte Sorten der Großeltern wiederfinden | Samenschrank im Schuppen, Tauschtag am Zaun |
    | Ligurien | Verfallene Terrassen zurückholen | Eine Mauer nach der anderen steht wieder |
    | Japan | Erster Winter allein auf dem Hof | Volle Vorratskammer, Besuch zum Neujahr |
    | Südisland | Das Café durch den dunklen Winter bringen | Gäste, Schild mit dem Namen des Gartens |
    | New York | Aus einer Baulücke wird ein Garten für alle | Pachtvertrag, Wandbild, Blockfest |
    | Xochimilco | Aus dem See wächst eine neue Insel | Klares Wasser, Axolotl, Markt am Boot |

  - **Zwei bis drei feste Bekannte je Garten**, auch in den vier Gärten ohne Nachbarn. Sie kommen vorbei, erinnern sich („Deine Tomaten vom letzten Jahr!“) und bringen die Geschichte voran.
  - **Feste als Höhepunkte:** Die Kapitel enden an einem Fest (Punkt 137), zum Beispiel New York mit dem Blockfest.
  - **Immer etwas in Aussicht:** eine Zeile „Als Nächstes: …“ und ein Rückblick mit Bildern vom Garten vor einem Jahr und heute.
- **Zu bedenken:** Ruhig bleiben: keine Fristen, kein Verlieren, keine langen Dialoge. Wer nicht mag, spielt einfach weiter. Zuerst mit einem Garten ausprobieren, am besten New York, dann David spielen lassen und erst danach die anderen.
- **Verwandt:** Punkt 114 (Ziel jedes Gartens), Punkt 106 (Tutorial), Motivation (zweiter Test).
