# Oberfläche: Rollen und Maße

Regeln in `prototype/src/shell.html` nennen **Aufgaben und Namen**, nie Farbwerte oder eigene Größen. Die Farbe einer Aufgabe kommt aus der Palette der Region: Rot ist nicht überall Rot. `tests/check-regions.js` meldet feste Farbwerte, unbekannte Variablen, eigene Größen, Ecken und Schriftstärken.

## Rollen

| Rolle | Aufgabe | ohne Angabe |
|---|---|---|
| `--haupt`, `--on-haupt` | der eine gefüllte Hauptknopf einer Ansicht | Akzent der Region, Papierweiß |
| `--weg` | löschen, abbauen, abbrechen einer Baustelle; umrandeter Knopf, immer mit Wort | Akzent als Schrift |
| `--eilt` | dringend, Warnung, passt nicht; immer mit Wort oder Zeichen | Akzent als Schrift |
| `--wahl`, `--on-wahl` | ausgewählt oder eingeschaltet | Tinte und Papier der Region |
| `--fokus` | Tastaturrahmen, Zeiger des Tutorials | Akzent |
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

Ein Rand bleibt nur an Eingabefeldern (`--line`), an ausgewählten Karten (`--wahl`), am Hinweis des Tutorials (`--fokus`) und an „Löschen“ (`--weg`). Eine Karte, die ausgewählt sein kann, bekommt keinen schiefen Schnitt, sonst fehlt ihr ein Stück Rand. Pflegeknöpfe am Beet tragen ihre Farbe als Streifen unten.

## Ausgewählt

Knöpfe, Reiter und kurze Felder sind gefüllt mit `--wahl`. Karten mit Bild oder längerem Text bekommen einen Rand in `--wahl`. Andere Formen gibt es nicht.

## Knöpfe

| Art | Klasse | Wann |
|---|---|---|
| Hauptknopf | `.btn` | höchstens einer je Ansicht; im Fenster unten und beim Blättern sichtbar |
| Nebenknopf | `.btn.ghost` | alles andere; Fläche `--knopf` |
| Löschen | `.btn.weg` | entfernt etwas |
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
- Neue Regeln für das Handy gelten ohne Media-Query auch am Rechner. In die beiden Blöcke am Ende von `shell.html` gehört nur, was wirklich anders liegt.

## Zeichen (seit `v0.86`)

Jedes Zeichen bedeutet überall dasselbe. Der Code schreibt das Wort in den Knopf; steht es in `KNOPFZ` (`12e-zeichen.js`), zeigt der Knopf das Zeichen. Das Wort kommt mit der Maus, bei langem Drücken und in Vorleseprogrammen.

| Zeichen | bedeutet |
|---|---|
| Haken | Fertig, erledigt. Grün: alles ist schon gespeichert |
| × | Schließen, ohne dass etwas offen ist |
| Vier Pfeile | an einen anderen Platz verschieben |
| Kreispfeil | drehen (rechts herum, gespiegelt links herum) |
| Pfeil zurück | letzten Schritt rückgängig |
| Würfel | neu würfeln |
| Blitz | Stromkarte |
| Pinsel | Aussehen, Malen |
| Auge | ansehen |
| Napf | Futter nachfüllen |
| Tonne, immer mit Wort | abbauen, entfernen, löschen |
| Lupe | Schnellsuche (ab 1100 px Breite ein Feld mit „Suchen“) |

Dazu kommen die Zeichen der Aufgaben (`TUNZ`, gleiche Datei). Ein Wort bleibt, wo etwas verloren geht, wo die Handlung selten ist oder wo sie nur an dieser Stelle vorkommt. Neue Zeichen erst hier und in `KNOPFZ` eintragen.

**Schnellsuche (`92b-suche.js`):** Neues in „Bauen“ kommt in `bauenItems`, Neues im Menü in `smItems`, dann ist es auch in der Suche. Fenster, die man sonst nur an einem Ding im Garten öffnet, in `sucheListe` eintragen; verwandte Wörter in `SUCHW`.

## Warten
Wo man wartet, steht immer, worauf und wie lange noch. Baustellen: Restzeit in Tagen („noch 4 Tage“, bei Regen oder Frost „Pause, noch etwa 5 Tage“) am Schild, bei den Aufgaben und im Fenster, alles aus `bauStand()`; das Datum steht nur im Fenster. Gesperrtes nennt die Stufe, die fehlenden Ziele und den spätesten Termin (`landWarum()`).
