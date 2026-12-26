# Spieletest 9: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-8.md` (Punkte 129 bis 133).

- **Codestand:** `9247897` zu Beginn (Punkte 131 und 132 sind darin behoben), `fda3313` (v0.92) am Ende

## Überblick

**Sofort beheben:** **135** Xochimilco startet nach dem Düngen nicht mehr (nachgestellt, Ursache gefunden). Der Garten bleibt gespeichert

**Danach:** 136 (Handy: Tempo und Modus als je ein Knopf, der aufklappt)

**Größer:** 134 (Wege selbst anlegen und ändern, mit eigenen Belägen je Region)

## Alle Punkte

### 134. Wege selbst anlegen und verändern (Verbesserung, neue Funktion, Bauen, alle Regionen)
- **Beobachtung und Frage:** „Wie legt man einen Weg oder Pfad an oder verändert ihn?“
- **Antwort aus dem Code (gelesen und nachgerechnet, `9247897`):** Das geht nicht. Wege gehören zum Startgarten (`GARD.paths`, `60-szene.js:66-68`), und ich habe keine Stelle gefunden, an der man sie anlegt, verschiebt oder entfernt. Xochimilco hat keine Wege. Eine passende Deko wie Trittsteine gibt es auch nicht.
  - Die Suche hilft nicht weiter: „Weg anlegen“ findet „Neues Beet anlegen“, „Pfad“ findet „Teich anlegen“ und „Weg“ findet „Zonen im Garten“.
  - Die alten Wege stören beim Umbauen: Kompost, Teich, Permakultur-Beet und anderes dürfen nicht darauf stehen (`onPath`). Wer Beete umsetzt, behält also einen Weg, der nirgends mehr hinführt und trotzdem Platz sperrt.
- **Idee:**
  - Unter „Bauen“, „Beete & Boden“ ein Eintrag „Weg anlegen“: mit dem Finger oder der Maus ziehen, dabei entstehen die Platten. Zum Ändern den Weg antippen: verlängern, versetzen, entfernen.
  - Belag je Region, siehe unten.
  - Kleine Wirkung: Die Figur geht lieber auf Wegen, und dort wächst kein Gras.
  - Bis dahin zeigt die Suche ehrlich: „Wege kann man noch nicht ändern.“
- **Wunsch (Ergänzung, David):** Die Wege sollen auch regionalisiert sein.
- **Vorschläge je Region (von mir, Material vor dem Bauen an Quellen prüfen):**

  | Garten | Wege |
  |---|---|
  | Süddeutschland | Rindenmulch, Kies, alte Ziegel |
  | Ligurien | Natursteinplatten, Stufen aus Trockenmauerstein |
  | Japan | Trittsteine mit Abstand, Kies |
  | Südisland | Holzbohlen im Glashaus, draußen Lavakies |
  | New York | Ziegel und Betonplatten aus dem Schutt, Holzhackschnitzel |
  | Xochimilco | gestampfte Erde und Rohrmatten am Ufer |

  Als Feld im Regionspaket anlegen, mit Farben aus der Palette der Region und einem eigenen Namen im Menü. Ins Regelwerk aufnehmen, damit jede neue Region ihre Wege mitbringt.
- **Zu bedenken:** Beete, Bäume und Mauern sperren den Weg oder umgekehrt. Alte Spielstände behalten ihre Wege.
- **Verwandt:** Punkt 112 (Garten von Grund auf selbst planen), Punkt 133 (Dinge einfach verschieben), Punkt 98 (Suche).

### 135. Xochimilco startet nicht mehr: „Cannot access 'compNeed' before initialization“ (Fehler, sehr dringend, Xochimilco)
- **Beobachtung (mit Bildschirmfoto, Handy, Chrome):** Beim Öffnen von Mexiko kommt „Fehler beim Laden. Uncaught ReferenceError: Cannot access 'compNeed' before initialization (10637:298)“. Das neue Fehlerfenster bietet die anderen Gärten und „Gärten sichern“ an.
- **Nachgestellt (`fda3313`, v0.92):** Sobald in Xochimilco im laufenden Jahr einmal ein Beet mit Schlamm gedüngt wurde, lässt sich der Garten nach dem nächsten Laden nicht mehr öffnen.
- **Ursache im Code:** Derselbe Fehlertyp wie Punkt 131. `28zb-schlamm.js:15` braucht `compNeed` schon bei der ersten Rechnung, angelegt wird es erst später in `83-cozy.js:111`.
- **Geprüft:** Zwölf Arbeiten (Düngen, Gießen, Jäten, Mulchen, Jauche, Schnecken, Ernten, Lüften, Schließen, Schöpfen, Nährlösung, Pinsel) in allen sechs Gärten auf alle Startbeete eingetragen, gespeichert, neu geladen. Nur Düngen in Xochimilco scheitert. Nicht geprüft: Tiere, Bauformen, Teich, Deko und Stromausfall in Kombination.
- **Idee:**
  - `compNeed` vor die erste Rechnung ziehen, zum Beispiel nach `28zb-schlamm.js` oder zu `hasAct` in `40-simulation.js`.
  - **Damit das nicht ein drittes Mal passiert:** Das Probespiel (`tests/probespiel.spec.js`) baut und benutzt in jedem Garten ohnehin alles. Am Ende dort speichern und neu laden.

### 136. Handy: Tempo und Modus brauchen oben zu viel Platz (Verbesserung, Bedienung, Handy, alle Regionen)
- **Beobachtung:** Die Knöpfe für Tempo und Modus nehmen am Handy zu viel Platz ein.
- **Wunsch:** Für jedes nur ein Knopf. Er klappt nach unten auf oder schaltet beim Tippen durch, und ein Hinweis macht klar, was gerade gilt.
- **Nachgemessen (`fda3313`, v0.92, 393 Punkte breit):** Das Tempo besteht seit v0.92 aus drei Knöpfen und ist 132 breit, der Modus 44, die Suche 44, das Datum 127. Zusammen ist die Zeile 359 breit und damit voll. Die drei Tempo-Knöpfe kamen durch Punkt 127 (siebter Test), weil ein einzelner Knopf nicht verstanden wurde.
- **Idee:**
  - Am Handy ein Tempo-Knopf mit dem Zeichen für das, was gerade gilt. Antippen klappt darunter drei Zeilen auf, mit Zeichen und Wort: „Pause“, „Läuft“, „Schnell“. Die aktive ist hervorgehoben, ein Tipp wählt und klappt zu. So bleibt es klar wie bei drei Knöpfen und braucht nur ein Drittel der Breite.
  - Nach dem Wählen kurz ein Hinweis direkt unter dem Knopf: „Zeit angehalten“, „Zeit läuft“, „Zeit läuft schnell“.
  - Der Modus-Knopf klappt genauso auf, statt ein großes Fenster zu öffnen.
  - Steht die Zeit, bleibt der Knopf farbig, damit man es nicht vergisst.
  - Aufklappen statt Durchschalten, weil das Durchschalten schon bei beiden nicht verstanden wurde (Punkte 103 und 127).
  - Am Computer bleiben die drei Knöpfe, dort ist Platz.
- **Verwandt:** Punkt 103 (Modi), Punkt 127 (Tempo-Knopf).
