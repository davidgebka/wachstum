# Meldungen und Fenster

Drei Formen, mehr gibt es nicht. Grundsatz: Was von selbst kommt, sperrt nie den Garten.

| Form | Wofür | Verhalten | Code |
|---|---|---|---|
| **Meldung** | Rückmeldung auf eine Handlung, höchstens zwei Sätze | verschwindet nach wenigen Sekunden; ein Knopf ist möglich, meist „Rückgängig“; liegt auch über offenen Fenstern | `toast(text, fn, label)` |
| **Karte** | Das Spiel meldet sich von selbst: Bericht nach einer Pause, Begrüßung, Frage zum Gießen | steht neben dem Garten, alles bleibt bedienbar; Berichte schließen sich nach 45 Sekunden allein, außer man liest gerade darin; ein Tipp daneben schließt sie auch. Nur Fragen (`data-w`) bleiben stehen | `karte(html, bind, onClose, ms)` |
| **Fenster** | Der Mensch hat es geöffnet: Gartenbuch, Bauen, Figur | liegt über dem Garten; „×“, Esc und ein Tipp daneben schließen es | `modal(html, bind, onClose)` |

Knöpfe:

- Es gibt genau einen Knopf zum Schließen, das „×“ oben rechts. Kein zusätzliches „Weiter“, „Fertig“ oder „OK“, das nur dasselbe tut.
- Andere Knöpfe tun etwas und heißen danach („Pflanzen“, „Abbauen“). „Abbrechen“ steht nur da, wo es eine begonnene Handlung beendet, etwa beim Platzieren.
- Was sich zurücknehmen lässt, fragt nicht vorher, sondern bietet danach „Rückgängig“ an.

Hinweise zu Knöpfen (`93-tooltip.js`): Maus kurz ruhen lassen, mit der Tastatur ansteuern oder auf dem Handy lange drücken. Der Text kommt aus `data-tip`, sonst aus `title` oder `aria-label`. Jeder Knopf, der nur ein Zeichen zeigt, braucht deshalb ein deutsches `aria-label`.
