# Oberfläche: Rollen und Maße

Regeln in `prototype/src/css/` nennen **Aufgaben und Namen**, nie Farbwerte oder eigene Größen. Die Farbe einer Aufgabe kommt aus der Palette der Region: Rot ist nicht überall Rot. `tests/check-regions.js` meldet feste Farbwerte, unbekannte Variablen, eigene Größen, Ecken und Schriftstärken.

## Wo eine Regel steht (seit `v0.176`)

`prototype/src/css/` hat eine Datei je Bereich und darin einen Abschnitt je Bauteil (`/* Beetschild: … */`). `build.py` fügt die Dateien nach Namen zusammen.

- Alles zu einem Bauteil steht in seinem Abschnitt: zuerst, was immer gilt, dahinter jede Bedingung (`@media`) genau einmal. Eine Regel je Zeile, kein Selektor zweimal.
- Später gewinnt: `00`–`21` gelten für alle, `30`–`55` sind die Bauteile, `60-zustand.css` liegt über allem (Maus, Finger, Tastatur, Hervorhebung, und Listen, was in welchem Modus verschwindet).
- Bedingungen kommen aus der Liste in `check-regions.js`. Die beiden üblichen: **schmal** `(max-width:820px) and (max-aspect-ratio:5/4)`, **breit** `(min-width:821px),(min-aspect-ratio:5/4)`.

`check-regions.js` (Styling) prüft das alles.

## Rollen

| Rolle | Aufgabe | ohne Angabe |
|---|---|---|
| `--haupt`, `--on-haupt` | der eine gefüllte Hauptknopf einer Ansicht | Akzent der Region, Papierweiß |
| `--weg` | löschen, abbauen, abbrechen einer Baustelle; umrandeter Knopf, immer mit Wort | Akzent als Schrift |
| `--eilt` | dringend, Warnung, passt nicht; immer mit Wort oder Zeichen | Akzent als Schrift |
| `--wahl`, `--on-wahl` | ausgewählt oder eingeschaltet | Tinte und Papier der Region |
| `--fokus` | Tastaturrahmen, getönte Karte, auf die das Tutorial zeigt | Akzent |
| `--ok`, `--tg` / `--warn`, `--tw` / `--wa`, `--gold` | gut / Aufmerksamkeit / Wasser, Sterne | aus `farben.ui` |

Eine Region legt eine Rolle um, indem sie in `farben.ui` einen Namen aus ihrer Palette einträgt, zum Beispiel `weg: 'terrakotta'` (Felder `haupt`, `weg`, `eilt`, `wahl`, `fokus`). `15c-oberflaeche.js` macht daraus für helles und dunkles Papier lesbare Farben.

## Papier (S2c)

Knöpfe und Fenster sehen aus wie ausgeschnittenes Papier: **kein Rand, kein Schatten**, dafür leicht schiefe Kanten (höchstens 3 px). Knöpfe haben vier Formen, `--schnitt` bis `--schnitt4`: 1 und 3 sind oben breiter, 2 und 4 unten. **Nebeneinander wechseln sich oben breit und unten breit immer ab**, dann laufen die Lücken parallel; das macht eine Regel über `:nth-child` von selbst, nur der Kopf und Reihen mit versteckten Knöpfen sind einzeln gesetzt. Große Flächen haben `--schnittG`, in Rastern im Wechsel mit `--schnittG2`. Die Listen stehen am Ende der Regeln in `shell.html` unter „Papier“.

| Fläche | wofür |
|---|---|
| `--flaeche` | alles, was über dem Garten schwebt, auch die Schublade am Handy: 80 % Papier, dahinter weichgezeichnet (`--weich`, große Flächen `--weichG`) |
| `--panel` | Fenster und Menüs, in denen gelesen und entschieden wird: deckend |
| `--karte` | Karten zum Antippen in einem Fenster |
| `--knopf` | Nebenknöpfe |

**Zeiger des Tutorials (`.kennZeig`):** Es kommt nie etwas um ein Ding herum dazu, das Ding selbst wechselt die Farbe. Knopf, Beetschild und Aufgabe tragen `--haupt` mit `--on-haupt`, Karten (Tüte, Beet, Feld, Tag) einen hellen Ton aus `--fokus` mit `--ink`. Ist die Tippfläche größer als das Bild, färbt sich nur das Bild. `tests/farben.spec.js` misst die Schrift dabei in jeder Region.

Ein Rand bleibt nur an Eingabefeldern (`--line`), an ausgewählten Karten (`--wahl`), am Hinweis des Tutorials (`--fokus`) und an „Löschen“ (`--weg`). Eine Karte, die ausgewählt sein kann, bekommt keinen schiefen Schnitt, sonst fehlt ihr ein Stück Rand. Pflegeknöpfe am Beet tragen ihre Farbe als Streifen unten.

## Ausgewählt

Knöpfe, Reiter und kurze Felder sind gefüllt mit `--wahl`. Karten mit Bild oder längerem Text bekommen einen Rand in `--wahl`. Andere Formen gibt es nicht.

## Knöpfe

| Art | Klasse | Wann |
|---|---|---|
| Hauptknopf | `.btn` | höchstens einer je Ansicht; im Fenster unten und beim Blättern sichtbar |
| Nebenknopf | `.btn.ghost` | alles andere; Fläche `--knopf` |
| Löschen | `.btn.weg` | entfernt etwas; die Tonne kommt von selbst |
| Leise | `.btn.leise` | Text zum Antippen |
| Rund | | nur ein Zeichen, mit deutschem `aria-label` |
| Aufgabe | `.czGo` (`tunKnopf`) | in Leiste und Schublade gleich: nur ein Zeichen aus `TUNZ` (`12e-zeichen.js`), das Wort als `aria-label` und bei langem Drücken; neue Verben dort eintragen |

Mit dem Finger ist jedes Ziel mindestens 44 px groß.

**Geht ein Fenster unten weiter,** blendet sein Rand aus und ein Pfeil zeigt nach unten (`.mehr`, setzt sich in `88-sammeln.js` von selbst).

**Was nie geht, steht nicht da; was gerade nicht geht, nennt seinen Grund.** Passt etwas in diesem Garten grundsätzlich nicht, fehlt es in der Auswahl. Ist es nur im Moment gesperrt, bleibt der Knopf stehen und der Grund steht sichtbar dabei: im Menü an einem Ding als vierter Wert `[id, Text, an, Grund]`, in Fenstern als `<p class="sperr">`.

**Noch Gesperrtes** steht nicht als blasse Karte in der Auswahl. `data-sperr="Ab Jahr 2"` an der Karte genügt: `modal` fasst sie am Ende in eine Zeile, „Ab Jahr 2: Holzfass, Zisterne“.

## Maße

| Schrift | | Ecke | |
|---|---|---|---|
| `--s-klein` | 12 px | `--e-klein` | 3 px |
| `--s-neben` | 13 px | `--e-knopf` | 4 px |
| `--s-text` | 14 px | `--e-karte` | 5 px |
| `--s-gross` | 16 px | `--e-fenster` | 7 px |
| `--s-titel` | 20 px | `--e-rund` | rund, nur Balken, Schalter, Punkte |
| `--s-kopf` | 24 px | | |

Schriftstärken: 400, 600, 800. Ausnahmen sind nur der Druck, Schrift in gezeichneten Karten und Diagrammen und der Abendhimmel.

## Pflege im Beet: drei Stufen

`pflegeStufen` (`83-cozy.js`) ordnet jeden Handgriff ein. **Jetzt nötig** heißt: Ohne ihn wächst es schlechter, der Grund steht am Knopf („Lauch: durstig“). **Hilft** nützt gerade, ist aber nicht dringend. Alles andere steht hinter **Mehr**. Ein neuer Handgriff gehört in `HILFTA` oder `HILFTF`, sonst landet er unter „Mehr“. Ist nichts nötig, steht dort „Dem Beet geht es gut.“

## Ein Name, ein Ort

- Ein Beet heißt überall wie auf seinem Schild: `beetN(b)` als Name, `beetQ(b)` im Satz („Beet „Gemüsebeet““). Namen in der Landessprache tragen eine kleine deutsche Bedeutung (`beetDe` im Paket); die deutschen Aufgaben benutzen sie. Die Figur sagt den Namen in ihrer Sprache.
- Oben links steht der Gartenname (Weltkarte). Am Handy hat der Kopf zwei Zeilen (`kopfSatz`): Name, rechts Suche und Menü; darunter Tempo am Datum, rechts Modus, Drehen und Ansicht. „Ganzer Garten“ liegt dort hinter dem Auge. Auf breiten Bildschirmen stehen dieselben Knöpfe in zwei Gruppen links und rechts. Das Tempo (`#tempoBtn`) sind drei Knöpfe nebeneinander: Pause, Spielen, Schnell; der geltende ist hervorgehoben. Der Modus-Knopf öffnet eine Auswahl mit je einem Satz (`modeDialog`). Am Handy sind Tempo (`#tempoEin`) und Modus je ein Knopf mit dem Zeichen für das, was gilt; darunter klappt die Auswahl mit Zeichen und Wort auf (`klappAuf`), nach der Wahl steht dort kurz ein Satz. Steht die Zeit, ist der Tempo-Knopf farbig. Nie durchschalten. Alle vier Tempi stehen im Bereich „Zeit“.
- Handy und Rechner haben dieselbe Oberfläche (seit `v0.81`): fünf Zeichen unten, darüber eine kurze Karte (`#kurz`), alles Weitere im Blatt. Neues wird einmal gebaut und nur anders gelegt:
  - **schmal** (`max-width:820px` und hochkant, `schmal`/`mq` im Code): Das Blatt kommt von unten und hat einen Griff.
  - **breit** (Rechner, Tablet, Handy quer): Die Zeichen stehen in einer kurzen Leiste unten in der Mitte, das Blatt schwebt rechts und schließt mit ×, Esc oder einem zweiten Klick. Der Garten rückt zur Seite (`vp.s`), Meldungen und die Figur sprechen oben in der Mitte.
- Neue Regeln für das Handy gelten ohne Media-Query auch am Rechner. Unter eine Bedingung gehört nur, was wirklich anders liegt.

## Zeichen (seit `v0.174`)

Jedes Zeichen steht genau einmal in `ZEICHEN` (`12e-zeichen.js`), alle mit derselben Strichdicke (2,2 auf 24), und bedeutet überall dasselbe. Im Code `zeichen('name', { g: 20 })`, in `shell.html` `ZEICHEN(name)`. × ‹ › + − in Knöpfen sind gezeichnet, nie Schrift. `check-regions.js` (Abschnitt 8) prüft das.

Der Code schreibt das Wort in den Knopf. `NURZ` macht daraus ein Zeichen, `WORTZ` stellt das Zeichen davor; das Wort kommt weiter mit der Maus, bei langem Drücken und in Vorleseprogrammen. Neue Wörter zuerst dort eintragen.

| Nur Zeichen | bedeutet |
|---|---|
| Haken | Fertig, Übernehmen, Eintragen, hier aufstellen. Grün: alles ist schon gespeichert |
| × | schließen oder abbrechen, **nie löschen** |
| Ortsnadel | Platz oder Beet wählen |
| Pfeil nach links | zurück |
| Spross, Hammer | säen und pflanzen; bauen, aufstellen, anlegen (die Bauzeit steht daneben) |
| Vier Pfeile, Kreispfeil, Rahmen mit Ecken | verschieben, drehen, Größe |
| Pfeil zurück | rückgängig, auch in Meldungen |
| Würfel, Blitz, Pinsel, Auge, Napf | würfeln, Stromkarte, Aussehen, ansehen, Futter nachfüllen |
| Pfeil in den Kasten, zwei Blätter, drei Punkte | als Bild speichern, kopieren, teilen |
| Lupe | Schnellsuche |

| Zeichen und Wort | wo |
|---|---|
| Tonne | abbauen, löschen, abgeben, abbrechen einer Baustelle. In engen Listen nur die Tonne, dann mit „Rückgängig“ in der Meldung |
| alle Einträge im Menü eines Dings | `DINGZ` ordnet die Kennung zu, `DINGW` das Wort; dieselben Zeichen im Kreismenü und in den Aufgaben (`TUNZ`, `aufgabeZ`). Fehlt eins, meldet `dingZ` einen Fehler |

**Auswahlreihen:** Reiter im Gartenbuch sind Zeichen, nur der offene zeigt Wort und Zähler. Tageszeit: Sonne und Mond. Jahreszeiten: Blüte, Sonne, Blatt, Flocke. Himmelsrichtung: eine Windrose mit N, W, O, S an ihrer Stelle. Gruppen in „Bauen“ haben Zeichen und Wort.

**Bilder in „Bauen“:** jeder Eintrag hat links ein kleines Bild (Feld 36 × 36, Flächen in Topffarben, Linien nur für dünne Teile). Neue Einträge zeichnet `BAUBILD` (`85j2-baubild.js`), neue Deko `DEKO_ICON` (`85m2-deko198.js`). `suche.spec.js` prüft, dass keins fehlt.

Nur ein Wort bleibt, wo es kein Zeichen gibt, das man ohne Erklärung versteht, und bei seltenen Handlungen („Zurücksetzen“, „Fruchtfolge“).

**Schnellsuche (`92b-suche.js`):** Neues in „Bauen“ kommt in `bauenItems`, Neues im Menü in `smItems`, dann ist es auch in der Suche. Fenster, die man sonst nur an einem Ding im Garten öffnet, in `sucheListe` eintragen; verwandte Wörter in `SUCHW`.

## Warten
Wo man wartet, steht immer, worauf und wie lange noch. Baustellen: Restzeit in Tagen („noch 4 Tage“, bei Regen oder Frost „Pause, noch etwa 5 Tage“) am Schild, bei den Aufgaben und im Fenster, alles aus `bauStand()`; das Datum steht nur im Fenster. Gesperrtes nennt die Stufe, die fehlenden Ziele und den spätesten Termin (`landWarum()`).
