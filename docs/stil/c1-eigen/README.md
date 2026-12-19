# C1: eigene Mockups (neue Formen)

Ergänzung zu den Mockups in `docs/stil/c1/`: Diese legen die Richtungen A, B und C als Überzug auf das echte Spiel, mit den heutigen Formen. Hier steht dagegen eine **eigenständige kleine Szene** mit neuen Formen (`szene.html`, three.js r128 aus `prototype/lib`, sonst nichts). Sie zeigt, was dazukommt, wenn sich auch die Geometrie ändert:

- Pflanzen als kleine 3D-Körper (Salat, Tomate am Stab, Möhrenkraut, Mohn) statt Bildtafeln. Sie bekommen Licht, Schatten und Abendfarbe.
- Kronen aus Low-Poly-Ballen, unten dunkel, oben hell, Äpfel als Tupfen.
- Der Garten als Platte mit Erdschichten an der Seite (Vorbilder 11, 12).
- Farbige Schatten, Körnung und Holzmaserung im Material, kein Zusatz-Pass.

Zwei Varianten, je Mittag und Abend:
- **M Mischform** (Empfehlung des Stilblatts): A Papier und Gouache am Mittag, am Abend Licht, Dunst-Hügel, Glühwürmchen und leuchtendes Fenster aus C.
- **D Holzschnitt** nach den Shin-hanga-Vorbildern 8–10: Himmel mit Bokashi-Verlauf, Preußischblau, tiefe Blaugrüns, rotbraune Stämme, waagerechte Maserung. Am Abend rosa Wolkenbänder, violette Schatten, orange angestrahlte Kronen.

Live ansehen: `szene.html` im Browser öffnen, oben Stil und Tageszeit wählen, „Drehen“ schaltet die Drehung, rechts oben die Bildrate. Für Screenshots: `?stil=M|D&tz=mittag|abend&still=1`.

## Messung (`messung.json`)
Erde gegen Rasen ist im gerenderten Bild gemessen, mit ausgeblendeten Pflanzen (Median aus 7×7 Pixeln, WCAG-Kontrast). Heute im Spiel: 1,6 bis 2,1:1.

| Bild | Erde/Rasen | Renderzeit (SwiftShader) | Draw Calls | Dreiecke |
|---|---|---|---|---|
| M Mittag | 7,1:1 | 48 ms | 137 | 2812 |
| M Abend | 3,9:1 | 47 ms | 178 | 2894 |
| D Mittag | 7,2:1 | 46 ms | 137 | 2812 |
| D Abend | 3,7:1 | 45 ms | 138 | 2814 |

Die Renderzeit ist Software-Rendering ohne Grafikkarte (Desktop 1280×800 mit Schatten), nur zum Vergleich untereinander und mit `docs/stil/c1/` brauchbar. Auf dem Handy die Live-Seite öffnen und die Anzeige ablesen.

## Grenzen
- Die Szene ist nicht das Spiel. Beet, Baum und Schuppen sind neu gebaut, nur in Maß und Anordnung ähnlich.
- Jedes Teil ist ein eigenes Mesh (137 Draw Calls für eine kleine Szene). Im Spiel müsste man gleiche Teile als Instanzen bündeln.
- Schatten werden jedes Bild neu berechnet. Im Spiel steht die Szene meist still, die Schattenkarte könnte nur bei Änderungen neu entstehen.
