# Spieletest 11: gesammelte Fehler und Verbesserungen

Reine Sammlung aus dem Testspiel auf `v0.99`. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-10.md` (Punkte 137 und 138).

- **Codestand:** `de94035` (`v0.99`)
- **Getestet:** interaktives Testspiel im Browser (lokal über `prototype/index.html`) in Süddeutschland (2020), Xochimilco (1490), Tōhoku (1980) und Ligurien (1990), dazu `node tests/check-regions.js`, `node tools/region-db.js --check`, `node tools/region-schema.js` (alle bestanden) und eine Codeprüfung der neuen `v0.98`/`v0.99`-Dateien.
- **Nicht gelaufen:** Playwright-E2E-Tests (`@playwright/test` war lokal nicht in `tests/node_modules` installiert).

## Überblick

1. **139** Obstbaum-Karten zeigen das rohe Simulationsjahr (`2026`) statt `jahrT(st.year)`
2. **140** „Pflanze abspülen“ (`dwash`) kann das falsche markierte Beet gießen
3. **141** `403 Forbidden` beim Laden von `manrope-latin-ext.woff2`
4. **142** Überlappende Tooltips, Hinweise, Toasts und Dialoge
5. **143** Kleinere Fehler bei `Weltkarte`, Tutorial-Ring, Hundefell-Vorschau, Modalen und `Ansicht`-Menü
6. **144** Tutorial unterbricht laufende Beet-Aktionen und lässt das Spiel danach pausiert
7. **145** „Alles freischalten“ aktualisiert den Rangtext in „Mein Stückle“ nicht
8. **146** Veraltete, doppelte oder unpassende Texte (`Gartenbau`, Bestäuber, `heute heute`, Seitentitel u. a.)
9. **147** Defensives `.filter(Boolean)` in den Tiermenüs `tort` und `kaefer`

---

## Fehler in Funktion und Daten

### 139. Obstbaum-Karten zeigen `Ernte 2026` statt des Gartenjahres (Fehler, alle Regionen)
- **Beobachtet:** Im Reiter **Garten** stand auf allen Obstbaum-Karten `Ernte 2026`, unabhängig vom Jahr der Region:
  - Süddeutschland (Spieljahr 2020): `Apfelbaum ‚Boskoop‘ · Ernte 2026 7,9 kg, ab 28. Sep`
  - Xochimilco (Spieljahr 1490): `Kapulinbaum ‚Capulín‘ · Ernte 2026 3,4 kg, ab 11. Apr`
  - Ligurien (Spieljahr 1990): `Olivenbaum ‚Taggiasca‘ · Ernte 2026 5,1 kg, ab 1. Sep` und `Zitronenbaum ‚Sfusato (Limone)‘ · Ernte 2026 5,8 kg, ab 11. Okt`
- **Im Code (`prototype/src/js/81-baum-panel.js:207`):** `treeRows()` schreibt `'Ernte ' + st.year` statt `jahrT(st.year)`. In derselben Datei (Zeile 115) wird bereits `jahrT(st.year)` verwendet.

### 140. „Pflanze abspülen“ (`dwash`) prüft nicht, ob das Beet schon gegossen wurde (Fehler, Logik)
- **Im Code (`prototype/src/js/85d-tiermenue.js:34` und `:44`):**
  - `def()` sucht mit `!actsOf('water', e.b, st.year).some((w) => w.d >= e.d)` nach einem noch nicht gegossenen markierten Beet.
  - `run()` (`a === 'dwash'`) nutzt `SIM.mark.find((e) => d - e.d <= 1 && d >= e.d)` **ohne** diese Prüfung. Sind zwei Beete markiert und das erste bereits gegossen, gießt der Knopf erneut das erste statt des zweiten.

### 141. `403 Forbidden` beim Laden von `lib/manrope-latin-ext.woff2` (Fehler, Netz/Konsole)
- **Beobachtet:** Nach dem Öffnen von **Bauen & Gestalten** (erweiterte lateinische Zeichen wie `Tōhoku`) meldete die Konsole `Failed to load resource: the server responded with a status of 403 (Forbidden)` für `/lib/manrope-latin-ext.woff2`.
- **Hinweis:** Die Datei liegt in `prototype/lib/`. Prüfen, ob Ursache am lokalen Testserver oder an der Auslieferung/Zugriffsrechten liegt.

### 147. Fehlendes `.filter(Boolean)` in `tort`- und `kaefer`-Menü (Kleinigkeit, Robustheit)
- **Im Code (`prototype/src/js/85d-tiermenue.js:53` und `:59`):** Anders als bei `dog` (Zeile 35) und `pcat` (Zeile 67) wird das Aktionsarray mit `pflegeKnopf(...)` nicht mit `.filter(Boolean)` bereinigt. Heute unkritisch, weil weder Schildkröte noch Käfer `fur === 'nackt'` haben.

---

## Darstellung und Überlagerungen

### 142. Überlappende Tooltips, Benachrichtigungen und schwebende Dialoge (Darstellung)
- **Tooltips:**
  - Nach Rückkehr über `‹ Garten` legt sich der Tooltip `„Vorrat, Name und Weltkarte“` über die Tempo-Leiste und den linken Teil von `Gärtnern`.
  - Im Schuppen-Menü verdeckt der Tooltip `„Verschieben“` den Knopf `„Schuppen gestalten“` darüber.
  - In **Planen** (`Wurzeln`) verdeckt der Tooltip `„Spielen“` den Beet-Titel (`Erdbeeren & Lauch`).
- **Hinweise und Toasts:**
  - Die Karte `„Nächstes Kapitel: Ein Vogel ist da“` überdeckt in **Planen** `Wurzeln`, `Licht`, `Stickstoff` und teilweise `Wasser`.
  - Ein zweizeiliger Toast oben (z. B. nach dem Bau eines Naturteichs) berührt bzw. überdeckt die Oberkante der Suchleiste `Suchen Strg+K`.
  - Ein Toast unten (`„Neu in deiner Samensammlung: Radieschen“`) überdeckt im geöffneten **Haustiere**-Fenster `„Alles ist gespeichert“` und den grünen Bestätigen-Knopf.
- **Schwebende `„Was tun?“`-Dialoge** (`Schuppen`, `Naturteich`, `Kaninchen`) überlagern den `Strg+K`-Teil der Suchleiste sowie den Knopf `Nahansicht` in **Planen**.

### 143. Weitere Darstellungsfehler (Darstellung)
- **Weltkarte:** Die Karte `Regionsdetails` unten links verdeckt den Pin und die Beschriftung von **Xochimilco**, sobald Xochimilco ausgewählt ist.
- **Tutorial Schritt 4 (`Vesper machen`):** Das Beet-Schild `„Erdbeeren & Lauch“` liegt direkt über der markierten Figur und dem roten Tutorial-Ring.
- **Haustiere / Fellvorschau Hund:** Die Vorschau für `„hell“` wirkt dunkler/rötlicher als `„braun“` (gesehen bei Mischling/Spitz in Süddeutschland und Shiba in Tōhoku).
- **Haustiere / Scroll-Modal:** Die Überschrift `„Ohren“` wird von der unteren Leiste angeschnitten; der grüne Bestätigen-Knopf (`Fertig`) erscheint doppelt (oben und unten).
- **Schuppen gestalten / Mein Stückle:** Die untersten Knöpfe (`Mehr dazu`, `Vorratskorb und Rezepte`) stehen direkt unter dem Scroll-Pfeil/Fade.
- **Ligurien, `Ansicht`-Menü:** Bei geöffneter rechter Seitenleiste öffnet sich das Dropdown des Auges oben rechts weit links (`~x=690`) statt direkt unter dem Knopf.

---

## Ablauf und Bedienung

### 144. Tutorial unterbricht Beet-Aktionen und endet im Pause-Zustand (Bedienung)
- **Schritt 1 (`Ein Feld bepflanzen`):** Nach dem Säen (`Lauch`) schließen sich Beet-Ansicht und Säleiste sofort.
- **Schritt 3 (`Gießen`):** Nach dem Gießen springt das Tutorial zeitgesteuert zu Schritt 4 weiter und schließt das Panel, bevor `„Schnecken sammeln“` gedrückt werden kann. Zudem schneidet die gezoomte Beet-Kamera während `„Schau zu, wie deine Figur gießt“` den Kopf/Körper der Figur oben ab.
- **Schritt 5 (`Los geht’s`):** Nach Abschluss erscheint `„Viel Freude im Garten!“`, aber **Pause (`||`)** bleibt aktiv, bis man selbst auf `Spielen` klickt.

### 145. `„Alles freischalten“` aktualisiert den Rangtext nicht (Bedienung)
- **Schritte:** **Menü & Einstellungen** → **Gärtner-Stufe** → **Alles freischalten**, danach **Mein Stückle** öffnen.
- **Beobachtet:** Es steht weiterhin `„Hobbygärtner · Noch 3 Ziele bis ‚Beetkenner‘“`.

---

## Texte und Konsistenz

### 146. Veraltete, doppelte oder unpassende Texte
- **Veralteter Menüname (`prototype/src/js/80-panel.js:140`):** Im Reiter **Aufgaben** unter `Aussicht (Modellwetter)` steht `„Echtes Wetter und Wetterbericht lädst du im Gartenbau unter ‚Echtes Wetter‘.“` — das Menü heißt inzwischen **Menü & Einstellungen**.
- **Bestäuber-Text nicht regional (`prototype/src/js/80-panel.js:241`):** `„Bienen und Hummeln · bestäuben Kürbis und Erdbeeren.“` steht auch in Xochimilco und Ligurien, selbst wenn dort keine Erdbeeren im Garten sind.
- **Doppeltes `„heute“` (`prototype/src/js/90-zeit.js:89-91`):** Im Reiter **Zeit** heißt der Zeitstreifen-Knopf `„6. Jun · heute heute“`, weil `' · heute'` ans Datum angehängt wird und der Span-Text selbst noch `'heute'` lautet.
- **Seitentitel (`prototype/src/shell.html:6`):** `<title>` lautet weiterhin `Wachstum Prototyp`.
- **Startdialog:** Im Untertitel von `„Zuschauen“` steht das Wort `„um“` allein in der zweiten Zeile (`…und stellt / um`).
- **Charakterwahl:** Die Vorlage `„Gärtnerin“` zeigt ein bärtiges Porträt (prüfen, ob so gedacht).
- *(Kein Fehler)* In Xochimilco ist `Chilli` mit Untertitel `Chili` über `beetDe` in `prototype/src/js/15-region-xoc.js:289` und `:476` absichtlich so hinterlegt.

---

## Erfolgreich geprüft

- **Kernablauf:** Beete öffnen, Säen (`Lauch`), Gießen, Düngen, Apfelbaum-Ansicht/Ausdünnen, Schuppen-Baukasten, `Bücher`- und `Zeit`-Reiter liefen ohne Abstürze oder JS-Fehler.
- **Neue `v0.98`/`v0.99`-Funktionen:**
  - `Rauchen`-Einstellung schaltet sauber (`aus` → `Zigarette` → `Joint` → `aus`).
  - Tiere (Hund, Vögel, Schmetterlinge, Kaninchen) sind in **Planen** sichtbar und animiert; `Wurzeln`-Schnittansicht funktioniert.
  - Bau von **Wurmfarm**, **Naturteich** und **Kaninchen** (`Flöckchen & Hoppel`), Teich verschieben und Grünfutter geben funktionieren.
  - Regionale Tiere in **Tōhoku** (`Shiba`, `Akita`, **Nashornkäfer** `Kabuto`) und die Option **Seidenraupen** in **Bauen & Gestalten** laden sauber.
- **Regionen:** Süddeutschland, Xochimilco, Tōhoku und Ligurien laden beim Regionswechsel sauber ohne JS-Fehler.
