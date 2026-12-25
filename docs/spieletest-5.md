# Spieletest 5: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-4.md` (Punkte 74 bis 84).

- **Codestand zu Beginn:** `55b3f77` (v0.86)
- **Gerät:** Handy (Android, Chrome)

## Überblick

**Vorgeschlagene Reihenfolge (beim Sammeln):**
1. **85** Echte Rezepte zum Nachkochen für alle Gärten, danach als Pflicht in die Regeln
2. **86** Regeln für neue Regionen überarbeiten, vor der nächsten neuen Region

## Alle Punkte

### 85. Echte Rezepte zum Nachkochen in allen Gärten (Verbesserung, Rezepte, alle Regionen außer New York)
- **Beobachtung (mit Bildschirmfoto, Ligurien):** Gefundene Rezepte wie „Pesto alla genovese“ zeigen nur den Namen und die Zutaten aus dem Garten.
- **Wunsch:** Echte Rezepte, die man zu Hause wirklich nachkochen kann.
- **Im Code (gelesen):** Das gibt es schon, aber nur für New York: Dort haben alle 18 Rezepte Zutaten mit Mengen und Schritte für vier Personen (`kueche` in `15-region-nyc.js:244`, Fenster `rezeptDialog` in `85z6-tisch.js:99`). In Ligurien (17), Japan (18), Island (17) und Süddeutschland (Standardliste in `85-spass.js:177`) fehlt `kueche`, deshalb erscheint dort auch kein Knopf. Es fehlen also vor allem Texte, kaum Technik.
- **Wunsch (Ergänzung):** Das soll auch in den Regeln zum Aufbauen neuer Regionen stehen, damit jeder neue Garten echte Rezepte mitbringt.
- **Dazu in den Regeln (gelesen):** `docs/regionen/REGELWERK.md:104` führt `kueche` bisher als „freiwillig“, ebenso das Schema (`tools/region-schema.js:93`).
- **Umsetzung der Regel (Vorschlag):** Im Schema zur Pflicht machen und die Feldtabelle mit `--doc` neu schreiben, in `docs/regionen/ABLAUF.md` bei Recherche und Abnahme aufnehmen: zu jedem Rezept Zutaten mit Mengen, Schritte und geprüfte Quelle. Erst zur Pflicht machen, wenn die vorhandenen Gärten gefüllt sind, sonst schlägt die Prüfung dort fehl.
- **Idee:** `kueche` für die übrigen Gärten füllen, am besten mit Ligurien beginnen. Ein Test prüft, dass jedes Rezept eine Anleitung hat, auch in neuen Regionen.
- **Zu bedenken:** Jedes Rezept an verlässlichen Quellen der Region prüfen und in eigenen Worten schreiben. Beim Einmachen und bei Wildem auf Sicherheit achten. Süddeutschland hat kein eigenes `recipes`, dort gehört die Anleitung zur Standardliste.
- **Verwandt:** Punkt 45 (zweiter Test), Punkt 65 (dritter Test: Knopf „Nachkochen“ tat nichts).

### 86. Regeln zum Bauen neuer Regionen mit den Erfahrungen aus New York überarbeiten (Aufgabe, Dokumente, Regionen)
- **Wunsch:** Das Regelwerk für neue Regionen noch einmal insgesamt ansehen, mit dem, was beim Bau von New York gelernt wurde. Am besten vor der nächsten neuen Region.
- **Stand (gelesen):** Betroffen sind `docs/regionen/ABLAUF.md` und `docs/regionen/REGELWERK.md`. Acht Fehler aus New York stehen schon in der Tabelle „Bekannte Fehler“ (`ABLAUF.md:203-210`), und der Zweck der Ernte ist Regel 17. Nicht in der Tabelle steht, was erst in den Spieletests danach auffiel.
- **Vorschlag, was dazukommen könnte:**

  | Erfahrung aus New York | Mögliche Regel |
  |---|---|
  | Leute liefen rückwärts (61), eine Frau steckte im Auto (63) | Alles, was sich bewegt, in Bewegung und aus jeder Richtung ansehen, nicht nur auf Standbildern |
  | Schutt verschwand ohne Schubkarre (62) | Jede wichtige Arbeit ist an der Figur zu sehen |
  | Knöpfe wie „Nachkochen“ taten nichts (65) | Die Regel „mit echten Klicks zu Ende spielen“ gibt es schon (Phase 6) und sie hat es nicht verhindert. Also als automatische Prüfung: jeden Knopf in jedem Fenster antippen |
  | Zu viel auf einmal am Anfang (64, nicht vom Tester bestätigt) | Die ersten zehn Minuten eines neuen Spielstands am Handy durchspielen, höchstens ein Hinweis auf einmal |
  | Echte Rezepte gab es nur hier (85) | Was in einer Region gut ankommt, auf alle übertragen oder begründen, warum nicht |
  | New York brauchte nach der Veröffentlichung noch mehrere Runden | Den Test durch David als feste Phase vor „Fertig“ einplanen, und jeder Fund wird zu einer Regel oder einer Prüfung |

- **Schon jetzt veraltet:** Die Übersicht der Regionen beschreibt New York noch wie vor dem Bau („Hochkisten, community garden boxes, Kürbis“, `REGELWERK.md:266`). Schutt, alter Boden, Nachbarn, Gehweg und Tisch am Zaun fehlen dort.
- **Gelernt:** Es fehlt weniger an Regeln als daran, dass sie eingehalten werden. Die Regeln umfassen zusammen rund 480 Zeilen. Wo es geht, ist eine automatische Prüfung besser als ein weiterer Satz.
- **Idee zum Vorgehen:** Beide Dokumente dabei auch kürzen. Doppeltes zusammenführen, Überholtes streichen, und was eine automatische Prüfung schon abfängt, braucht keine lange Regel mehr. Danach zur Probe eine neue Region nur auf dem Papier damit durchgehen.
- **Verwandt:** Punkt 85.
