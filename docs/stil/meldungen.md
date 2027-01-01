# Meldungen und Fenster

Alle Meldungen, Leisten und Hinweise sind heller Papiergrund (`--panel`), nie schwarze Kästen. Kein Rand, kein Schatten (`oberflaeche.md`, „Papier“). **Wo du etwas tun kannst, ist die Meldung deckend und trägt einen Knopf.** Eine Meldung, die nur informiert, scheint durch, die Sprechblase auch. Hinweise und Tiererklärungen sind zartgrün (`--tg`), damit sie nicht wie die Sprechblase der Figur aussehen; dunkle Tinte (`--wahl`) markiert nur, was ausgewählt ist. Rollen, Knopfarten und Maße: [oberflaeche.md](oberflaeche.md).

Vier Formen, mehr gibt es nicht. Grundsatz: Was von selbst kommt, sperrt nie den Garten.

| Form | Wofür | Verhalten | Code |
|---|---|---|---|
| **Meldung** | Rückmeldung auf eine Handlung, höchstens zwei Sätze | verschwindet nach wenigen Sekunden; ein Knopf ist möglich, meist „Rückgängig“; liegt auch über offenen Fenstern | `toast(text, fn, label)` |
| **Zettel** | Wichtiges, das man zum Verstehen braucht: Ziel des Gartens, nächstes Kapitel, neue Stufe, Hinweis auf Unbekanntes | steht fest am Rand des Gartenbilds, immer nur einer, bis man ihn schließt, zur Seite wischt, Esc drückt oder das Gemeinte tut. Ein Tipp daneben schließt ihn nicht. Der Garten bleibt bedienbar, die Figur schweigt so lange | `zettel({ i, k, t, x, b })` in `85y-zettel.js` |
| **Karte** | Das Spiel meldet sich von selbst: Bericht nach einer Pause, Begrüßung, Frage zum Gießen | steht am Rechner in der Seitenleiste, am Handy über dem Blatt, alles bleibt bedienbar; Berichte schließen sich nach 45 Sekunden allein, außer man liest gerade darin; ein Tipp daneben schließt sie auch. Nur Fragen (`data-w`) bleiben stehen | `karte(html, bind, onClose, ms)` |
| **Fenster** | Der Mensch hat es geöffnet: Gartenbuch, Bauen, Figur | liegt über dem Garten; „×“, Esc und ein Tipp daneben schließen es | `modal(html, bind, onClose)` |

Rangfolge am Handy, von hinten nach vorn. Es liegt nie mehr als ein Ding im Vordergrund:

1. **Garten** mit Beetschildern und Sprechblase.
2. **Feste Knöpfe:** Datum und Garten oben links, Kamera oben rechts, „Zentrieren“ unten rechts. Am Rechner Schnellknöpfe unten links. Am Handy ganz unten fünf Zeichen (Aufgaben, Garten, Bauen, Bücher, Zeit), darüber eine Karte: im Garten die nächste Aufgabe, am Beet oder Baum die wichtigsten Handgriffe. Das Blatt öffnet sich erst auf Tippen und ersetzt die Karte.
3. **Genau ein Vordergrund:** Menü eines Dings, Platzwahl oder Samentüten. Er kommt als Blatt von unten und deckt Navigation und Karte ganz zu. Schnellknöpfe, „Zentrieren“ und Sprechblase sind so lange weg.
4. **Meldungen** oben unter dem Gartennamen, nie über Menü, Leiste oder Knöpfen. Am Rechner unten in der Mitte.
5. **Karte** und **Fenster** ganz vorn.

**Verpasst?** Jede Meldung steht mindestens 2,6 Sekunden, auch wenn schon die nächste wartet. Die letzten zwölf stehen im **Briefkasten** (Umschlag oben bei den Aufgaben), darüber alle Zettel. Ungelesenes zählt der Umschlag, jeder Zettel lässt sich dort wieder öffnen.

**Erfolg** zeigt sich am Ort: Wenn die Figur die Arbeit tut, erscheint dort ein Haken mit einem Wort oder der Menge (`FXWORT`, `fxWort`), keine Meldung.

**Lange Erklärungen** (`.note` ab 190 Zeichen) zeigen in Fenstern zwei Zeilen und „Mehr dazu“; das setzt sich von selbst.

Kommt vieles zugleich, geht es der Reihe nach: Einführung der Region, dann das Tutorial, dann Hinweise zur Figur. Während einer Einführung kommt nichts anderes von selbst. Hält Vorspulen an, steht der Grund vorn; Ziele kommen danach, Überholtes entfällt (`toastFrisch`).

**Was zählt als wichtig?** Nur, was man ohne Erklärung nicht versteht oder worauf man stolz sein darf. Rückmeldungen bleiben Meldungen, Tagesarbeit bleibt eine Aufgabe, Stimmung bleibt Sprechblase.

**Im passenden Moment** (`85z-einmal.js`), alles als Zettel:

- **Kapitel** (`KAPITEL`, Schritte in `TUTWEG`): Das Ankommen hat fünf Schritte, danach spielt man frei. Pflegen, Erste Ernte, Entdecken und Gestalten laden später ein. In einem späteren Kapitel ist nichts gesperrt. Alle stehen im Menü unter „Was du schon kannst“.
- **Einmal** (`EINMAL`): neue Spiele, jedes genau einmal. Was schon bekannt ist, wird still abgehakt.
- **Hinweise** (`HINWEIS`): auch alte Spielstände, nur für nie Benutztes (`PROFILE.nutzt`, nur auf dem Gerät). Höchstens einer je Sitzung, jeder höchstens zweimal, „Kenne ich schon“ beendet ihn.

**Platzwahl** beginnt mit einem Vorschlag, der Knopf zum Bestätigen ist sofort da. Erlaubte und gesperrte Flächen sind schattiert, Griffe für die Größe sichtbar.

**Tasten am Rechner** (`93a-maus-tasten.js`): Leertaste Pause, Pfeile drehen, `+` und `−` zoomen, `1` bis `4` Stufen. Sie stehen im Hinweis des Knopfs.

Knöpfe:

- Es gibt genau einen Knopf zum Schließen, das „×“ oben rechts. Titel und „×“ bleiben beim Blättern stehen. Kein zusätzliches „Weiter“, „Fertig“ oder „OK“, das nur dasselbe tut. Ausnahmen: am Handy „Fertig“ mit „Alles ist gespeichert“ in langen Fenstern, in denen jede Änderung sofort gilt (`dlgFertig()`, zum Beispiel Figur anpassen); Tutorial („Weiter“) und Jahresrückblick („Weiter ins neue Jahr“), dort ist der Knopf der Weg nach vorn.
- Andere Knöpfe tun etwas und heißen danach („Pflanzen“, „Abbauen“). Löschen ist ein umrandeter Knopf (`.btn.weg`) mit Wort. „Abbrechen“ steht nur da, wo es eine begonnene Handlung beendet, etwa beim Platzieren.
- Was sich zurücknehmen lässt, fragt nicht vorher, sondern bietet danach „Rückgängig“ an.

Hinweise zu Knöpfen (`93-tooltip.js`): Maus kurz ruhen lassen, mit der Tastatur ansteuern oder auf dem Handy lange drücken. Der Text kommt aus `data-tip`, sonst aus `title` oder `aria-label`. Jeder Knopf, der nur ein Zeichen zeigt, braucht deshalb ein deutsches `aria-label`.

## Antippen im Garten

**Beim Zuschauen** zeigt jeder Tipp nur Name und Beschreibung, ohne Handgriffe (`schauTipp`, `85b-objekte.js`).

**Das Haus** oben führt immer zum Anfang zurück: ganzer Garten, „Aufgaben“, Werkzeug, Platzwahl, Menüs und Ansichten aus.

**Was man sieht und genau trifft, gewinnt.** `hitAt(x, y)` (`70-kamera.js`) sammelt alle genauen Treffer und nimmt den vordersten.

- Baumkronen zählen nur, wo sie dicht sind; am Rand geht der Tipp zum Beet darunter.
- Tiere haben Vorrang nur bei genauem Treffer. Der großzügige Umkreis gilt erst, wenn sonst nichts getroffen ist. Sehr kleine Tiere haben eine Mindestfläche von 7 px Radius.
- In der Beetansicht sind Katze und Hund nicht antippbar.
- `tests/treffer.spec.js` verlangt mindestens 90 % richtige Treffer.

**Ziehen ist überall gleich.** Was „Verschieben“ kann, lässt sich auch ziehen: gedrückt halten (Finger und Maus, 0,4 s), dann bewegen. Ist ein Ding schon ausgewählt, zieht die Maus sofort. `schiebFuer(h)` (`93b-ziehen.js`) ist die einzige Liste dafür.

- Beim Ziehen hebt sich das Ding ein Stück, erlaubte Plätze sind hell. Loslassen auf einem verbotenen Platz legt es zurück und nennt den Grund.
- Festes wackelt kurz und sagt, warum es bleibt (`festGrund`). Lebendiges tut nichts.
- Halten ohne Bewegen öffnet das Menü. Ein zweiter Finger bricht ab und zoomt. Kurz wischen dreht immer die Ansicht.

Für jeden Handgriff gilt: eine Stelle, höchstens drei Wege dorthin, überall dieselben Wörter. „Umsetzen“ gibt es nur beim Kompost (wenden), sonst heißt es überall „Verschieben“.
