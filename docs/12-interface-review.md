# 12 – Interface-Review: Bestandsaufnahme (Etappe 2b, Teil 1)

Stand: Branch `claude/vibrant-bohr-vez62v`, HEAD 047f072. Nur Bestand und Auffälligkeiten, keine Vorschläge. Spielcode wurde nicht verändert.

Konventionen: Fundstellen als `Datei` (alle unter `prototype/src/js/`, außer `shell.html`) mit Zeile oder Selektor. Was nur aus dem Code gelesen und nicht im laufenden Spiel nachgestellt wurde, steht ohne Zusatz als "Code"; was in einem Screenshot zu sehen ist, trägt den Dateinamen; was nicht untersucht wurde, ist mit "nicht geprüft" markiert. Screenshots liegen in `/tmp/claude-0/s/558714341856/scratchpad/ir/` (nicht im Repo).

Stufen: **Z** = Zuschauen, **G** = Gärtnern (Cozy), **P** = Planen (Planung). Umschalter: `#modeSeg` (`76-modus.js`, `stufeOf()`).

## 1. Handgriffe und ihre Wege

Wörter in Anführungszeichen sind die Beschriftungen wörtlich. "Kennung" ist der Schlüssel in `KENN` (`12b-kennung.js`), der im Tutorial sperrt; "–" heißt: keine Kennung.

| # | Handgriff | Wege (Selektor / Funktion) | Stufen | Desktop / Handy | Wörter | Kennung |
|---|---|---|---|---|---|---|
| 1 | Säen / Pflanzen | G: Beetkarte "Säen und pflanzen" / "Was danach?" öffnet Samenblatt `#seedSheet` (`czPick`, `83-cozy.js`); G: Aufgabenkarte "Säen" (`czTaskOf`); G: Wunschkarte "Säen"/"Pflanzen" (`czWish`/`czWishGo`, `85-spass.js`); P: Pflanzplan-Editor, Kandidaten pro Feld (`82-editor.js`), "Feld neu belegen"; P: Pinsel `#brushBar` ("Ganze Reihe", "Alle freien", "Fertig"); P: Aufgabe in der Liste; G: Pinsel nach Auswahl einer Samentüte ("Samentüte X: über freie Felder wischen") | G, P (Z automatisch) | Pinsel per Wischen: Desktop und Handy gleich; Blatt auf Handy im Panel unten | G "Säen und pflanzen", "Was danach?", "Säen"; P "Pflanzplan", "Frei lassen (Mulch)", "Ganze Saison planen", "Ab heute", "Mulch" (Pinsel) | `saeen` |
| 2 | Gießen | G: Beetkarte "Gießen"/"Gegossen" (`czAct`); G: Aufgabenkarte "Machen"; G: Werkzeug `#czTools [data-tool=water]` (ziehen oder antippen, dann Beet antippen, `85-spass.js` `toolUse`); G: Blase der Figur `MOODBTN` "Gießen"; G: Rundgang; G: Schalter "Ich gieße selbst" / `autoW` / `czWaterAsk` "Wer gießt?"; P: Aktionsbox `actRow` "Gießen" (10 l/m²); P: Schalter "Automatisch gießen, wenn ein Beet unter 40 % fällt"; Tonne/Haufen-Menü "Gießkanne füllen" (nur G) schaltet das Werkzeug scharf; Baum: "Gießen, 100 l" | G, P, Z (automatisch) | Werkzeug links unten, Handy 48 px | siehe links | `giessen` (sperrt nicht `[data-tool=water]`) |
| 3 | Ernten | G: Antippen der reifen Pflanze (`czTapRipe`, `70-kamera.js:120`); G: Beetkarte "Ernten: …"; G: Aufgabenkarte "Ernten"; G: Blase "Ernten"; P: Aufgabe/Aktion "Ernten"; P: Zellenpanel "Ernte eintragen"; Baum: reifer Baum antippen (`czPickShow`), Leiter-Auswahl | G, P | gleich | "Ernten", "Ernten: …", "Ernte eintragen" | `ernten` |
| 4 | Jäten (Blätter/Unkraut) | G: czAct "Blätter abzupfen"; Blase "Abzupfen"; P: actRow "Kranke Blätter entfernen" → "Entfernen"; Aufgabe | G, P | – | "Blätter abzupfen", "Abzupfen", "Kranke Blätter entfernen", "Entfernen" | – |
| 5 | Kompost geben | G: czAct "Kompost"/"Kompost liegt"; Werkzeug `[data-tool=comp]`; Haufenmenü "Kompost auf ein Beet" (nur G); Blase "Kompost"; Aufgabe; P: actRow "Kompost geben" → "Kompost" | G, P | – | "Kompost", "Kompost liegt", "Kompost auf ein Beet", "Kompost geben" | `kompost` (sperrt nicht `[data-tool=comp]`) |
| 6 | Haufen umsetzen | Haufenmenü (`85b-objekte.js`): "Umsetzen (die Rotte geht schneller)"; Antippen des Haufens in der Szene | G, P (Menü in Szene, `lvl==='garden'`) | – | "Umsetzen (die Rotte geht schneller)" | – |
| 7 | Mulchen | P: Pflanzplan-Kandidat "Frei lassen (Mulch)", Pinsel "Mulch"; Baum: "Baumscheibe mulchen" (P und G); G: Samenliste ohne Mulch (`CANDS.filter(x!=='.')`) | P, Baum G/P | – | "Mulch", "Baumscheibe mulchen" | – |
| 8 | Vlies | G: czAct "Vlies"; Blase "Vlies"; P: actRow "Vlies" → "Auflegen"/"Liegt"; Baum "Vlies über die Blüte" (P) | G, P | – | "Vlies", "Auflegen", "Liegt" | – |
| 9 | Schnecken absammeln | G: czAct "Schnecken sammeln"; Blase "Absammeln"; Aufgabe "Schnecken absammeln"; P: actRow "Schnecken absammeln" → "Sammeln"; Antippen der Schnecke in der Szene (`faunaTap` → `collectSlug`, `66-getier.js`); P: "Schneckenkragen" → "Setzen"/"Liegen" (nur P) | G, P | – | "Schnecken sammeln", "Absammeln", "Sammeln", "Setzen", "Liegen" | – |
| 10 | Baum pflanzen | P: Panel "+ Obstbaum pflanzen (jetzt ist Pflanzzeit)"; P: Gartenbau-Editor "Baum pflanzen" mit Selects Obstart/Sorte/Unterlage (`84-gartenbau.js`, nur P); Schuppenmenü "Obstbaum pflanzen" (P: `treePlaceStart` mit Vorgaben; G: `czTreeShop` "Welcher Baum soll es sein?"); G: Gartenkarte "Baum pflanzen" (Pflanzzeit) / "Obstbaum pflanzen"; Platzwahl `#placeBar` ("Hier pflanzen", "Abbrechen"; `84b-baumplatz.js`) | G, P | – | siehe links; "Kein Platz mehr frei" | `baeume` |
| 11 | Baum schneiden / ernten (Leiter) | P: Baumpanel `tCut` je `CUTK` mit Vorschau, dann "Abbrechen"/"Jetzt schneiden"; G: `czTCut` direkt ohne Vorschau; Ausdünnen, "Fallobst sammeln", "Laub rechen", "Fruchtmumien holen", "Monilia-Triebe schneiden", "Baumscheibe freihalten", "Netz gegen Stare", "Veredeln", "Reiser … schneiden/holen", G "‚Sorte‘ aufpfropfen"; reifer Baum: Leiter-Auswahl (`czPickShow`) | G, P | Baumpanel auf Handy im Blatt | "Ausdünnen", "Jetzt schneiden", "Baum roden" → "Wirklich roden?" | `baeume` |
| 12 | Rasen mähen | G: Gartenkarte "Mähen" (`czMow`); Schuppenmenü "Rasen mähen"; Grasschnitt-Dialog "Gemäht … wohin damit?", "Merken, nicht mehr fragen" (`93-wiese.js`, `93b-grasschnitt.js`); Menüzeile "Grasschnitt: … · ändern" | nur G/Z (`startMow` verlangt `isCozy()`) | – | "Mähen", "Rasen mähen" | – |
| 13 | Hecke schneiden | Heckenmenü (`85g`): "Auslichten"/"Formschnitt"; Hecke pflanzen: Schuppenmenü "Hecke pflanzen" → Dialog "Pflanzen"; P zusätzlich Gartenbau "Hecke pflanzen"; "Hecke roden" | G, P (Menü bei `lvl==='garden'`) | – | "Auslichten", "Formschnitt", "Hecke roden", "Pflanzen" | – |
| 14 | Teich | Schuppenmenü "Teich anlegen" → Dialog "Was für ein Teich?", "Platz wählen", `#placeBar` "Hier anlegen"; Teichmenü "Fische füttern", "Fische umsiedeln/einsetzen", "Umsetzen", "Zuschütten"; P: Gartenbau "Teich anlegen/ändern/Zuschütten" | G, P, Z (Menü) | – | siehe links | – |
| 15 | Nistkasten / Futterhaus / Nisthilfe | P: Faunakarte "Nistkasten aufhängen", "Futterhaus aufhängen"/"Futter nachfüllen", "Vogelbuch"; Aufgabenkarten; Baumpanel "Nistkasten für … aufhängen"; Vogelbuch-Dialog "Futterhaus aufhängen"; Baumpanel P "Nisthilfe für Mauerbienen aufhängen" vs G "Bienenhotel aufhängen" (beide `tStruct`/`hotel`); Wasserschale: Schuppenmenü "Wasserschale aufstellen", Menü "Ausspülen und frisch füllen" | G, P | – | siehe links | – |
| 16 | Vogelscheuche | Schuppenmenü "Vogelscheuche aufstellen"; Menü der Scheuche "Umsetzen", "Anziehen (Hut und Jacke wechseln)", "Abbauen" | G, P | – | siehe links | – |
| 17 | Tiere streicheln / Menü | Antippen in der Szene (`faunaTap`, `70-kamera.js:117`): Katze (`85d`) "Streicheln", "Rufen", "Verscheuchen"; Hund (`85e`) "Streicheln", "Rufen", "Fleck nachgießen", "Buddelecke anlegen"; eigene Katze (`85f`) "Streicheln", "Rufen"; Vögel: `#critTip` Tooltip; Igel, Bienen etc.: Tooltip | Hund und eigene Katzen nur G/Z (`67-hund.js:91`, `67-haustiere.js:41`); Streunerkatze und Wildtiere alle Stufen | Treffer-Radius `max(16 px, size·ppm·0.6)` | siehe links | – |
| 18 | Hund / Katze verwalten | G: Gartenkarte/Fuß "<Name> anpassen" → Dialog `chrEdit`, Reiter "Kopf", "Kleidung", "Extras", "Haustiere"; `petAdd` über API | G/Z | breiter Dialog (`.wide`) | "<Name> anpassen", "Würfeln", "Zurück" | – |
| 19 | Schuppen gestalten / bauen | Schuppenmenü "Schuppen gestalten" → Dialog (`85h`) mit Reitern Form, Dach, "Tür und Fenster", Farben, Ausbau; "Baustelle ansehen", "Baustelle abbrechen"; Ausbau: "Bauen, n Tage", "Abbauen", "Plan ändern"; P: Gartenbau "Schuppen" | G, P | breit | siehe links | – |
| 20 | Ausbauten (Tonne, Werkbank, Wasserhahn, Sprenkler, Werkzeugwand) | nur im Schuppendialog, Reiter "Ausbau" (`UPS`); Tonne: Menü "Zweite Tonne aufstellen/abbauen", Panel P "Zweite Regentonne anschließen (+… l)"/"Zweite Tonne wieder abbauen"; "Nur Leitung"/"Erst Tonne" | G, P | – | siehe links | – |
| 21 | Strom / Lichterkette | Schuppenmenü "Strom und Akku" / "Strom vom Dach" → Dialog "Stromkarte"; dort "Abend im Garten ansehen", `#eveBtn` "Zurück zum Tag" | G, P | – | siehe links | – |
| 22 | Vorkultur | `87-vorkultur.js`: Fensterbank-Dialog; Aufgabenkarte "Fensterbank: Endivie auf der Fensterbank säen" ("Machen", `desk-zuschauen-tiermenue.png`); P: Panelknopf "Fensterbank" | G (Karte), P (Knopf und Karte) | – | "Fensterbank" | – |
| 23 | Fruchtfolge | P: Panelknopf "Fruchtfolge" → Dialog: "Für <Jahr> übernehmen"/"vormerken", "Fruchtfolge-Assistent", "Beet X und Y tauschen"; kein Weg in G (Code, `80-panel.js:161`, `83-cozy.js:119`) | nur P | – | siehe links | – |
| 24 | Tagebuch | P: Panelknopf "Tagebuch" → `86-tagebuch.js` (Eintragen, "Ernte eintragen"); kein Weg in G (Code) | nur P | – | "Tagebuch", "Eintragen" | – |
| 25 | Vogelbuch / Sammeln | G: `#czVogel` (Zähler mit Vogel unten rechts) und `#czKorb` "0,0 kg" (Vorratskorb); P: Faunakarte "Vogelbuch"; Dialog `88b-vogelbuch.js` | alle | Handy: Zähler und Korb unten rechts | "Vogelbuch", "Vorratskorb und Rezepte" | – |
| 26 | Ziele / Samentüten | P: Knopf "Samentüten & Ziele" → `collAll` ("Samentüten und Ziele"); G: Gartenkarte-Fuß "Samentüten und Ziele" und `#czKorb` → `czColl` Titel "Vorratskorb und Rezepte" mit innerem Knopf "Samentüten und alle Ziele" | alle | – | siehe links | – |
| 27 | Wünsche | G: Gartenkarte "Wünschen"/Wunschkarte → Dialog "Deine Wunschgemüse" (`czWish`) | nur G/Z | – | "Wünschen", "Säen", "Pflanzen" | – |
| 28 | Rundgang | G: Gartenkarte "Rundgang – 7 Handgriffe auf einmal" (`czRund`, ruft `czRun` je Aufgabe) | nur G/Z | – | "Rundgang" | – |
| 29 | Pause der Figur (`rast`) | Antippen der Figur im Garten → Menü "Pause machen"/"Weiter geht’s" (`91b-rast.js:130`, OBJX `fig`); nur `isCozy() && chr.visible`, nur `lvl==='garden'` | G/Z | – | "Pause machen", "Weiter geht’s" | `rast` |
| 30 | Zeit: Tempo | G/Z: `#czTime` Knöpfe "Pause", "Spielen", "Schnell", "Vorspulen", "1 Woche" (`desk-gaertnern-zeit.png`); P: `.tempo` "Pause", "Echt", "Tag/Min", "Tag/Sek", "Woche/Sek"; Pausen-Pille `#pausePill` "Pausiert Weiter ▶" | alle (andere Bedienung je Stufe) | Handy: Reiter "Zeit" im Blatt | siehe links | – |
| 31 | Zeit: Jahresrad, Rückblick, Heute | P: `#wheel` Jahresrad, `.timeFoot` "Rückblick" (`#doAway`), "Heute" (`#toToday`), Zeitstreifen `#strip`; G: Jahreszeitenband `#czTime` | P (Rad), G (Band) | Handy: Reiter "Zeit" | "Rückblick", "Heute" | – |
| 32 | Ansichten (Wurzeln, Licht, …) | P: `.chips` `#mRoots`, `#mSun`, `#mSoil`, `#mWater`, `#mHealth`, `#mClose` "Nahansicht", `#mStrip` "Zeitstreifen" (`80-panel.js`); in G/Z per CSS `body.cozy` ausgeblendet | nur P | Handy: Reihe horizontal beschnitten ("Stickst…", `handy-planen-beet.png`) | "Wurzeln", "Licht", "Stickstoff", "Wasser", "Gesundheit", "Nahansicht", "Zeitstreifen" | – |
| 33 | Kamera: Würfel, Drehen, Folgen, Zuschauen | P: `#cubeBox` (Oben, Iso, Drehen, "45° · 30°"); G/Z: `#czNav` (Drehen links/rechts, Haus), `#czNav2` "Folgen", "Zuschauen", "Klang"; `#czWatch` "Zuschauen" ist zweiter Weg neben `#modeSeg`; `#czFollow` beendet in Z das Zuschauen | je Stufe | Handy: `#czNav2` Beschriftungen ab 700 px ausgeblendet, Knöpfe 38 px | "Folgen", "Zuschauen", "Klang", "Oben", "Iso" | `zuschauen` |
| 34 | Klang | G/Z: `#czSnd` Popover (Musik, Geräusche, Lautstärken); P: Panelknopf "Geräusche an/aus" (`ACT.sound`) | alle (zwei Bedienungen) | – | "Klang", "Geräusche an/aus" | – |
| 35 | Figur / Editor | G/Z: "<Name> anpassen" → Dialog Figur (siehe 18); Figur existiert in P nicht | G/Z | breit | "<Name> anpassen" | – |
| 36 | Gartenbau / Standort | P: Panelknopf "Garten bearbeiten" → `84-gartenbau.js`: Name, Standort `#gLoc`, "Echtes Wetter" (Laden/Neu laden), "Echter Kalender", Grundstück-Stepper, Schuppen, Teich, Hecke, Wasserschale, Beete ("Hochbeet"/"Bodenbeet", Größe, "×" → "sicher?"), "Beet hinzufügen", "Rückgängig", "Fertig". In G/Z nur über Schuppenmenü-Einträge erreichbar | nur P | – | siehe links | – |
| 37 | Region wechseln | P: `#gLoc` im Gartenbau; kein Weg in G/Z (Code) | nur P | – | "Standort" | – |
| 38 | Hilfe / Lupe / Info | `#infoBtn` (Kreis mit "i", `69-leiste-info.js`) → Dialog "Wachstum <Version>"; Lupe-Knopf neben dem Datum (nicht geprüft, was er öffnet); "?" an jeder G-Aufgabenkarte (Erklärung); GLOSS-Hinweise "Neu:" (`85-spass.js`) | alle | Handy: Kreis rechts neben dem Umschalter | – | – |
| 39 | Tour / Tutorial | Start: Fragen `tourAsk` "Wie möchtest du gärtnern?" → "Wie fängst du an?" (Mit Anleitung / Garten übernehmen / Selbst anlegen, "Überspringen", `95-tour.js`); Tutorial `85j-tutorial.js` 8 Schritte in `#coach`; P-Panel "Kurze Tour" (`ACT.tour`: G → alte 4-Schritt-`GUIDE`, sonst `TOUR` 6 Karten "Weiter"/"Los geht’s"/"Überspringen") | alle | Handy: Box oben links | "Überspringen", "Verstanden", "Weiter" | alle |
| 40 | Beet anwählen / Navigation | `#backG` "← Zurück zum Garten", `#crumbs` "Garten › Beet I" (P), Panel "‹ Garten", Haus `#czHome`; Beetzeilen (`data-act=bed`); Antippen der Beetfläche | alle | Handy: Beetlabels in der Szene (`handy-gaertnern-garten.png`) | "Garten", "‹ Garten", "← Zurück zum Garten", "Nah ran", "Zurück zum Beet" | – |
| 41 | Weitere Handgriffe (ohne Zeile in der Vorgabe) | Anbinden, Ausgeizen, Regendach ("Aufstellen"/"Dach steht"), Vogelnetz ("Auflegen"/"Liegt"), Läuse ("Abspritzen"/"Läuse abspritzen"), Katzenhaufen ("Wegräumen"/"Katzenhaufen weg", auch Antippen), Zweige stecken ("Stecken"), Laubhaufen anlegen, Beispielgarten zurücksetzen (zweistufig "Wirklich? …"), Exportieren, Einkaufsliste, Wetter laden, Beet löschen | G und/oder P (siehe Auffälligkeiten) | – | siehe links | – |

Anzahl Handgriffe in der Tabelle: 41 Zeilen (davon 40 benannt, Zeile 41 fasst neun weitere zusammen).

## 2. Auffälligkeiten

### 2.1 Doppelungen (mehrere Wege zum selben Befehl)

D1. **Gießen** läuft über mindestens sieben Wege, alle am Ende `CMD.act('water')` mit 10 mm (`78-befehle.js`): Beetkarte, Aufgabenkarte, Werkzeug, Blase `MOODBTN`, Rundgang, Planungs-`actRow`, Zuschauen automatisch. Rückmeldung unterscheidet sich: G Figurenanimation und Zustand "Gegossen"; P kein Gedrückt-Zustand, stilles Zusammenfassen; Werkzeug meldet "ist heute schon gegossen" (`toolUse`, `85-spass.js`).
D2. **Kompost geben**: In P keine Prüfung auf leeren Haufen (`78-befehle.js`), in G ist der Knopf bei leerem Haufen deaktiviert ("Haufen ist leer").
D3. **Schnecken**: Aufgabenkarte (P: "Schnecken unterwegs: Jungpflanzen schützen" mit Aktion `slug`; G: "Beet I Schnecken absammeln"), actRow "Sammeln", czAct "Schnecken sammeln", Antippen der Schnecke in der Szene (`faunaTap` → `collectSlug`), Blase "Absammeln". Meldung P "Schnecken in Beet X abgesammelt. Das hilft ein paar Tage." gegen Figurenzeile in G. "Schneckenkragen" nur P.
D4. **Katzenhaufen**: Antippen in der Szene (`faunaTap`, `CMD.act poop`), czAct "Katzenhaufen weg", actRow "Wegräumen", Aufgabe.
D5. **Baum pflanzen** auf vier Wegen (Zeile 10); P nimmt Vorgaben (`treePlaceStart`), G wählt erste Sorte und schwächste Unterlage ≥ 3 m (`czTreeShop`), Gartenbau-Editor zeigt Selects.
D6. **Nisthilfe** heißt P "Nisthilfe für Mauerbienen aufhängen" (`81-baum-panel.js:151`, Aufgabentext `45-baum.js:287`), G "Bienenhotel aufhängen" (`81-baum-panel.js:261`); selber Befehl `CMD.structure('hotel')`. Interne Bezeichnung "Mauerbienen-Haus" im Szenencode (`60-szene.js:134`).
D7. **Futterhaus**: Faunakarte, Vogelbuch-Dialog, Aufgabenkarte, Antippen des Futterhauses.
D8. **Zuschauen** erreichbar über `#modeSeg` und `#czWatch`; `#czFollow` schaltet in Z das Zuschauen aus (`91-leben.js`).
D9. **Ziele/Samentüten**: P "Samentüten & Ziele" (mit "&", `80-panel.js:161`), G "Samentüten und Ziele" (`83-cozy.js:119`), der aber einen Dialog "Vorratskorb und Rezepte" öffnet; `#czKorb` öffnet dasselbe. P öffnet "Samentüten und Ziele" (`88-sammeln.js:58`). "Samentüten" bezeichnet außerdem das Säblatt `#seedSheet` und den Pinsel ("Samentüte X").
D10. **Säen** auf fünf Wegen (Zeile 1), P und G mit verschiedenen Bedienungen.
D11. **Zeitsteuerung** doppelt gebaut: P `.tempo` + Jahresrad, G `#czTime` mit Band und fünf Knöpfen. Beide wirken auf dieselbe Geschwindigkeit; die Beschriftungen unterscheiden sich (siehe 2.3).
D12. **Klang**: `#czSnd` Popover gegen `ACT.sound` "Geräusche an/aus".
D13. **Garten zurück**: fünf Beschriftungen (Zeile 40).
D14. **Fensterbank** ist Aufgabenkarte (G und P) und Panelknopf (nur P).

### 2.2 Sonderwege (Handgriff nur in einer Stufe)

S1. **Nur P**: Garten bearbeiten inkl. Standort `#gLoc`, Echtes Wetter, Echter Kalender, Beete und Grundstück (`84-gartenbau.js`), Tagebuch, Fruchtfolge, Einkaufsliste, Fensterbank-Knopf, Exportieren, "Kurze Tour", Ansichten-Chips, Würfel, Jahresrad, Rückblick, Heute, Zeitstreifen, Schneckenkragen, Pflanzplan-Editor und Pinsel mit Mulch, Baumschnitt mit Vorschau, Wachstumsprognose, Veredeln/Reiser, "Beispielgarten zurücksetzen".
S2. **Nur G/Z**: Rasen mähen (`startMow` verlangt `isCozy()`), Rundgang, Wünschen, Figur-Editor und Haustiere, Pause der Figur, Hund und eigene Katzen sichtbar samt Menüs, Werkzeuge `#czTools`, "Gießkanne füllen", "Kompost auf ein Beet", Klang-Popover, Folgen, Zuschauen, Vorspulen, "1 Woche", "Ich gieße selbst".
S3. **Ausbauten** (Werkbank, Wasserhahn, Sprenkler, Werkzeugwand) nur im Schuppendialog Reiter "Ausbau" (`85h`); kein Eintrag im Panel.
S4. **"Abend im Garten ansehen"** nur in der Stromkarte (`85i`).
S5. **Region wechseln** nur über P-Gartenbau.
S6. **Vogelbuch**: G über `#czVogel`, P nur über Faunakarte (`80-panel.js:197ff`).
S7. **Umsetzen** hat zwei Bedeutungen: Haufen wenden (`85b`) und Verschieben von Scheuche, Teich, Wasserschale (`85c`, `85g`, `85h`).
S8. In P gibt es keine Figur, keinen Hund und kein Figurmenü (`64-figur.js:515`, `67-hund.js:91`, `91b-rast.js:130`). Eigene Katzen nur G/Z (`67-haustiere.js:41`).
S9. Altes Gartenführer-Pfad `GUIDE` (4 Schritte) bleibt über `ACT.tour` in G erreichbar (`95-tour.js`); P startet die 6-Karten-`TOUR`. Das Tutorial `85j-tutorial.js` ist ein dritter Weg.
S10. Der Esc-Handler (`80-panel.js:43`) schließt Platzwahl, Samenblatt, Pinsel und Beet-/Baumebene, aber nicht `#objMenu`. Auf dem Handy gibt es kein Esc (nicht geprüft, ob der Zurückknopf des Browsers etwas tut).

### 2.3 Wörter

Gleiche Wörter, andere Wirkung:
W1. "Pause": Zeitpause (`#czTime`, `.tempo`) gegen Figur-Pause "Pause machen" (`rast`). Die Pille "Pausiert Weiter ▶" gehört zur Zeit (`desk-gaertnern-garten.png`).
W2. "Umsetzen": Haufen wenden gegen Verschieben (S7).
W3. "Weiter": Tutorial/Tour-Karte, `#away` ("Weiter" im Winter, sonst "Weiter gärtnern"), Pille "Weiter ▶", Coach "Weiter" (neben "Verstanden").
W4. "Fertig": Pflanzplan/Pinsel (`#brushBar`), Gartenbau, Beetpanel "Fertig" (`renderPlant`). In G heißt der Abschluss des Samenblatts anders (nicht geprüft).
W5. "Garten": Panelknopf, Kruste (`#crumbs`), "‹ Garten", "Zurück zum Garten".
W6. "Zuschauen": Segment in `#modeSeg`, `#czWatch`-Knopf, Meldung "Zuschauen kommt im Tutorial."
W7. "Machen" (Aufgabenkarte G) gegen "Erledigt" (Plan-Haken `.tick`, Tagebuchtext "Erledigt: …").
W8. "Nah ran" (Zellenpanel) gegen "Nahansicht" (Chip `#mClose`).

Andere Wörter, gleiche Wirkung:
W9. Aufgabenkartenknopf G: "Machen", "Gut", "Säen", "Ernten", je nach Art (`czTaskOf`, `83-cozy.js`); der Rundgang heißt "7 Handgriffe auf einmal".
W10. Entfernen: "Abbauen", "Zuschütten", "Hecke roden", "Wegräumen", "Baum roden", "×", "Baustelle abbrechen".
W11. Platzieren: "Hier pflanzen", "Hier anlegen", "Hier aufstellen", "Hierher umsetzen".
W12. Gießen: "Gießen" (P-actRow, G-czAct), "Gegossen", "Gießen, 100 l" (Baum), "Gießkanne füllen" (Menü).
W13. Zeitgeschwindigkeit: P "Pause / Echt / Tag/Min / Tag/Sek / Woche/Sek" gegen G "Pause / Spielen / Schnell / Vorspulen / 1 Woche".
W14. Stufennamen: Segment "Zuschauen / Gärtnern / Planen"; Badge `#badge` zeigt "Prognose" bzw. "Plan · Gartenjahr"; Code und Kommentare sprechen von "Planungsmodus"/`plan`; `KENN` nennt die Stufe "Planen". In der Tour-Frage heißen die Wahlmöglichkeiten "Gärtnern/Zuschauen/Planen" (`95-tour.js`).
W15. Schließen: modale Dialoge "Schließen" (rot, unten, `88-sammeln.js:4`), Objektmenü "×", `#away` eigener Knopf, Platzwahl "Abbrechen", Tour "Überspringen", Coach "Verstanden".
W16. Wunsch/Ziel/Aufgabe: "Ziele" (44), "Wünsche", "Aufgaben" ("Was der Garten heute braucht"), `czQuests` Quests; Toast "Ziel erreicht: Erledigt" (`desk-zuschauen-tiermenue.png`; der Text "Erledigt" als Zielname fällt auf, Herkunft nicht geprüft).
W17. Die Aufgabenkarte "Fensterbank: Endivie auf der Fensterbank säen" in G trägt den Knopf "Machen" (`desk-zuschauen-tiermenue.png`), die Nisthilfe-Karte ebenso, obwohl der Handgriff ein anderer ist.
W18. Beispieltext "Fleißig, fleißig." in der Blase (`desk-gaertnern-beet.png`) ist ein Spruch und keine Bedienung; zählt nur als Fläche.

### 2.4 Antippen in der Szene

Reihenfolge in `endPtr` (`70-kamera.js`, Antippen mit Bewegung < 6 px; Zeile 117–124 nachgelesen):

1. Beim Drücken: Pinsel malt im Beet; Ziehen von Beet/Baum/Schuppen/Haufen im Gartenbau-Modus (`gedit`).
2. `tpTap` (Platzwahl).
3. Nur G: `toolTap(pick(…))` bei scharfem Werkzeug.
4. `faunaTap` (alle Stufen, wenn `faunaG.visible && !st.roots`): nächster Kandidat im Radius `max(16 px, size·ppm·0.6)`; Liste: Katze, Hund, eigene Katzen, Igel, Vögel, Schwalben, Futterhaus, Hummeln, Bienen, Schmetterlinge, Marienkäfer, Schnecken, Würmer, Katzenhaufen (`66-getier.js:585–626`). Ein Verdeckungstest findet nicht statt (Code).
5. `c = pick(x, y)` (Pflanzensprite mit alpha > 40 bis Höhenwinkel 75°, sonst Beetoberseite); `tp = pickTree` nur wenn kein Pinsel und (`lvl==='garden'` oder kein Beet getroffen). Bäume gewinnen im Gartenniveau vor Beeten, unabhängig vom Abstand; die Kronenränder zählen mit (Code).
6. Nur G: reife Pflanze → ernten (`czTapRipe`).
7. Nur G: reifer Baum → `czPickShow`.
8. Baum → `objClose(); selectTree`.
9. `!c && objTap`: nur `lvl==='garden'`, ohne Pinsel und ohne `gedit`; Kandidaten Haufen, Haufen 2, Tonne(n), Schuppen und OBJX-Meshes (Scheuche, Teich, Hecken N/W/O/S, Wasserschale, Figur `chr` nur G, Katzen, Hund); nächster nach Strahlabstand; ein Tipp daneben schließt ein offenes Menü und wird verschluckt.
10. G und `!c`: Figur läuft zum Bodenpunkt.
11. `c`: Beet fokussieren (Gartenebene oder anderes Beet), sonst Doppeltipp innerhalb 350 ms → Zelle fokussieren (P) bzw. Zelle wählen.

Fakten und Überschneidungen:
A1. Tiere fangen Tipps vor allem anderen ab, in großzügigem Radius, ohne Verdeckungstest (`66-getier.js:585–626`). Die Trefferprobe vom 14.12. nennt als Ursachen Tiere, Bäume vor Beeten, vorderes Beet verdeckt hinteres (`docs/09-roadmap.md` ~100–111): P 78/116 (67 %), G 91/116 (78 %). Eine neue Probe wurde hier nicht gefahren (nicht geprüft).
A2. Baumkrone über Beet: Baum gewinnt im Gartenniveau auch an Kronenrändern (`desk-gaertnern-garten.png`: Krone des großen Baums liegt über Beet III und Schuppen).
A3. Tier vor Objekt: Der Tippversuch auf den Hund traf in `desk-gaertnern-tiermenue.png` stattdessen den Baum (Baumpanel "Apfelbaum ‚Boskoop‘ (O1)" öffnete sich), in `desk-zuschauen-tiermenue.png` öffnete der Tipp das Teichmenü "Naturteich". Die Klickposition kam aus dem Skript und ist nicht gegen eine echte Fingerspitze geprüft; die Fälle zeigen aber, dass Bäume und Objekte mit den Tieren um denselben Fleck konkurrieren.
A4. Menü in Beetansicht: `99-start.js:11` ruft `objClose()` im nächsten Frame, wenn `st.lvl !== 'garden'`. Menüs, die `faunaTap` über `objOpen` für Katze/Hund öffnet, werden daher in der Beetansicht sofort wieder geschlossen (Code; im Lauf nicht nachgestellt: nicht geprüft).
A5. Figur und Haufen/Tonne/Schuppen sind in der Beetansicht nicht antippbar (`objTap` verlangt Gartenniveau).
A6. In P gibt es keine Figur; deshalb kein Pausenmenü.
A7. Schließen des Objektmenüs: Esc schließt es nicht (S10); die Skriptfahrt traf deshalb ungewollt "Wasserschale aufstellen" (Platzwahl-Hinweis "Wasserschale: Platz im Rasen antippen…").
A8. Der Baumpanel-Weg `ACT.tree` ruft `selectTree` ohne `objClose()` (`81-baum-panel.js:16`), der Szenenweg ruft `objClose()` (`70-kamera.js` Baumzweig). In der Fahrt blieb dadurch ein Objektmenü neben einem gewählten Baum offen; im echten Gebrauch über den Panelweg nicht nachgestellt.
A9. Das Werkzeug in G (Schritt 3) steht vor `faunaTap`: Ein scharfes Werkzeug gewinnt gegen Tiere, ein Tier gewinnt gegen Beet und Objekt.
A10. Beetlabels und Texte in der Szene fangen keine Tipps ab (nicht geprüft), liegen aber über der Szene (`desk-gaertnern-garten.png`, `handy-gaertnern-garten.png`).

### 2.5 Dialoge, Karten, Toasts

Aufbau und Schließwege:

| Typ | Aufbau | Schließen |
|---|---|---|
| `modal()` (`88-sammeln.js:4`) | optionale `.kicker`-Zeile, `h2`, Inhalt, angehängter Knopf "Schließen" | roter Knopf "Schließen", Backdrop, Esc |
| `#away` | eigener Dialog "Während du weg warst" | eigener Knopf "Weiter" (Winter) / "Weiter gärtnern"; Schließweg nicht wie `modal()` (Code) |
| `#tour` | Karten, drei Varianten (Fragen, Wahl, Schritte) | "Weiter", "Los geht’s", "Überspringen" |
| `#coach` | Tutorial/Guide-Box oben links | "Überspringen", "Verstanden", "Weiter" |
| `#objMenu` | Titel, "×", Text, Knöpfe | "×", Tipp daneben; nicht Esc |
| `#seedSheet`, `#placeBar`, `#brushBar` | Blatt/Leisten | Fertig / "Abbrechen"; Esc |
| `#toast` | Text, optional Knopf, Vorgabe "Rückgängig" | Zeitablauf |
| `#critTip`, `#bubble` | Tooltip / Sprechblase mit Knopf `MOODBTN` | Zeitablauf / Knopf |

Dialoge über `modal()`: Info, "Samentüten und Ziele", "Vorratskorb und Rezepte", Figur anpassen (`.wide`), "Schuppen gestalten" (`.wide`), "Stromkarte", Teich, Hecke, Baumwahl, "Deine Wunschgemüse", "Wer gießt?", Jahresbilanz, Grasschnitt, Tagebuch, "Ernte eintragen", Exportieren, Einkaufsliste, Fensterbank, Fruchtfolge, Vogelbuch.

Abweichungen:
K1. Dialoge haben teils eine Kickerzeile (`88-sammeln.js:58` "0 von 21 Samentüten · …"), teils nicht; teils `.wide`.
K2. Zwei Schließarten für Objekt-/Platzwahl: "×" gegen "Abbrechen" gegen roter "Schließen".
K3. `#away` hat einen eigenen Knopf und läuft nicht über `modal()`; Esc ist durch `dlg.open` im Esc-Handler (`80-panel.js:43`) für alle Dialoge ausgeschlossen.
K4. "Vorratskorb und Rezepte" öffnet in `handy-gaertnern-dialog.png` und `desk-gaertnern-dialog.png` am unteren Ende gescrollt (Knopf "Samentüten und alle Ziele", roter "Schließen"); der P-Dialog "Samentüten und Ziele" beginnt oben (`desk-planen-dialog.png`). Ursache nicht geprüft.
K5. Die Toast-Meldung "Ziel erreicht: …" liegt in P und Z über dem Zeitstreifen bzw. dem Tempo (`desk-planen-garten.png`, `desk-zuschauen-tiermenue.png`); in `handy-planen-beet.png` und `handy-zuschauen-zeit.png` bedeckt sie Listen oder den Zeitknopf "Vorspulen"; der Toast "Deine Figur hilft dir im Garten. Willst du ihr Aussehen ändern?" mit Knopf "Anpassen" ragt auf dem Handy über den rechten Rand (`handy-zuschauen-zeit.png`).
K6. Der Toastknopf hat als Vorgabe "Rückgängig", aber auch andere Beschriftungen ("Anpassen").
K7. Bestätigungen uneinheitlich: Baum roden zweistufig ("Wirklich roden?"), Beet löschen "sicher?", Zurücksetzen "Wirklich? Garten, Pläne, Tagebuch und Jahre gehen verloren"; Teich zuschütten, Hecke roden, Scheuche abbauen, Wasserschale wegräumen ohne Bestätigung (Code).
K8. Die Pausen-Pille `#pausePill` deckt bei Tempo 0 den Garten (`desk-gaertnern-garten.png`).

### 2.6 Handy (iPhone 13, 390×664 bei Faktor 1, `@media (max-width:820px)`, `shell.html:440`)

H1. Szene nur etwa 340 px hoch, darunter Blatt mit Reitern "Auswahl"/"Zeit" und Griff `#sheetTog` (`handy-gaertnern-garten.png`).
H2. Beetlabels überlappen die runden Knöpfe oben rechts: "Beet II" über "Klang", "Beet I" über "Zuschauen" (`handy-gaertnern-garten.png`, `handy-zuschauen-zeit.png`).
H3. P: Würfel `#cubeBox` (≈ 100 px) und seine Knöpfe liegen über dem Titel und der Chipzeile; die Chipreihe ist abgeschnitten ("Stickst…", `handy-planen-beet.png`).
H4. `#czNav2`-Knöpfe 38 px, Beschriftungen ab 700 px ausgeblendet; `#czTools` 48 px; `#sheetTog` 24 px (46 px eingeklappt); `.mini`-Stepper klein (Größen nur aus CSS gelesen, nicht gemessen: nicht geprüft).
H5. Tutorial-Box (Rect 16/70/358×88) überlappt `#czNav2` (Rect 340/62/38×82): Folgen und Klang sind verdeckt, die Blase mit "Nisthilfe für Mauerbienen aufhängen" / "Machen" bleibt daneben sichtbar (`handy-tutorial-schritt1.png`).
H6. Das Beetpanel in G beginnt weit unten im Blatt; die Beetkarte zeigt die erste Zelle ("Ringelblume · Schnecken · wächst · 53 %") erst nach Scrollen (`handy-gaertnern-tiermenue.png`).
H7. Im Reiter "Zeit" auf dem Handy ist das Jahresband sichtbar, die Tempoknöpfe sind unten beschnitten, ein Toast überdeckt sie (`handy-zuschauen-zeit.png`).
H8. Doppelte Namenszeile: Beetname in der Szene und im Panel gleichzeitig (`handy-gaertnern-tiermenue.png`).
H9. Antippen: Esc fehlt; Doppeltipp in P zur Zellenwahl (350 ms) ist auf dem Handy schwer vom Zoom-Tipp zu trennen (nicht geprüft).
H10. Vollständige Messung aller Elemente unter 44 px und aller Überlappungen wurde nicht gefahren: nicht geprüft.

### 2.7 Tutorial (`85j-tutorial.js`, `12b-kennung.js`)

T1. Schritt 1 sperrt (`__api.tut()`): zuschauen, planen, wetter, baeume, giessen; frei: saeen; Ziel `bed`. Gesperrte Elemente tragen `.gesperrt`; Klick erzeugt Toast "Das kommt im Tutorial: <Name>." (`85j-tutorial.js:73`).
T2. Nicht gesperrt (Code, teilweise `desk-tutorial-schritt1.png`/`handy-tutorial-schritt1.png`): Aufgabenkarten anderer Handgriffe ("Nisthilfe für Mauerbienen aufhängen", "Apfelbaum: Konkurrenztrieb entfernen" mit "Machen"), Rundgang, Wünschen, "Jahr abschließen", Blasenknopf, `#czTools [data-tool=water|comp]`, Antippen reifer Pflanzen, Tempo und Vorspulen, Vorratskorb/Vogelbuch, Figurmenü (Schritt 4 sperrt `rast` erst später). Dokumentiert als offen: Aufgabenliste und Gießknöpfe unten links.
T3. Der Text "Tippe auf ein Beet" verweist auf die Beete, deren Liste im Panel weit unterhalb der Aufgabenkarten liegt (`desk-tutorial-schritt1.png`).
T4. Der alte Anleitungspfad (`GUIDE`, vier Schritte) besteht neben dem neuen Tutorial; zwei Anleitungen (S9).
T5. Startfragen: erste Frage "Wie möchtest du gärtnern?", zweite "Wie fängst du an?" (`desk-start-frage1/2.png`, `handy-start-frage1/2.png`).
T6. `kennApply` arbeitet über `MutationObserver`; neu gerenderte Karten sind einen Frame lang ungesperrt (Code, nicht nachgestellt: nicht geprüft).
T7. `st.tut == null` heißt alles frei (alte Spielstände, Überspringen, Planen).

### 2.8 Sonstiges im Bild

B1. `desk-planen-garten.png`: Würfelknöpfe teils unter dem Beetlabel "Beet I Gemüsebeet West"; rechte Spalte zeigt Aufgaben, Jahresrad und Tempo gleichzeitig.
B2. `desk-gaertnern-beet.png`: czActs in drei Zeilen umbrochen; Zellengrid vom fest stehenden Zeitblock unten abgeschnitten.
B3. `desk-planen-beet.png`: obere Panelhälfte scrollt, Zeitblock bleibt stehen.
B4. Beide Baumpanels (`desk-planen-baum.png`, `desk-gaertnern-baum.png`) tragen verschiedene Wortwahl für gleiche Pflege (siehe D6, 81-baum-panel).
B5. Schuppenmenü erscheint oben links über dem Titel (`desk-*-schuppenmenue.png`); Einträge hängen vom Zustand ab (Rasen mähen nur G; Scheuche/Teich verschwinden nach dem Bau).
B6. Die Beetlabels liegen in G/Z immer über der Szene (`desk-gaertnern-garten.png`); in P bleiben sie in der Baumansicht sichtbar und abgedunkelt.

## 3. Screenshots

Ordner: `/tmp/claude-0/s/558714341856/scratchpad/ir/` (41 Dateien, Faktor 1; Desktop 1280×800, Handy iPhone 13).

| Gruppe | Dateien |
|---|---|
| Desktop Planen | `desk-planen-garten`, `-beet`, `-baum`, `-schuppenmenue`, `-tiermenue` (Vogel-Tooltip, weil kein Hund in P), `-zeit`, `-dialog` |
| Desktop Gärtnern | `desk-gaertnern-garten`, `-beet`, `-baum`, `-schuppenmenue`, `-tiermenue` (traf den Baum, siehe A3), `-zeit`, `-dialog` |
| Desktop Zuschauen | `desk-zuschauen-garten`, `-tiermenue` (Teichmenü, siehe A3), `-zeit` |
| Handy Planen | `handy-planen-garten`, `-beet`, `-baum`, `-schuppenmenue`, `-tiermenue`, `-zeit`, `-dialog` |
| Handy Gärtnern | `handy-gaertnern-garten`, `-beet`, `-baum`, `-schuppenmenue`, `-tiermenue` (Beetansicht), `-zeit`, `-dialog`, `-leiste-zu` |
| Handy Zuschauen | `handy-zuschauen-garten`, `-tiermenue`, `-zeit` |
| Start / Tutorial | `desk-start-frage1/2`, `handy-start-frage1/2`, `desk-tutorial-schritt1`, `handy-tutorial-schritt1` |

Nur die Dateien, die in Abschnitt 2 mit Befund genannt sind, wurden einzeln ausgewertet; die übrigen wurden angesehen, ohne dass über die dort genannten Punkte hinaus etwas auffiel (Handy-Baum, -Schuppenmenü und Planen-Zeit nur flüchtig: nicht geprüft).

## 4. Zusammenfassung der Zahlen

- Handgriffe: 41 Tabellenzeilen.
- Auffälligkeiten: Doppelungen 14, Sonderwege 10, Wörter 18, Antippen 10, Dialoge/Karten/Toasts 8, Handy 10, Tutorial 7, Sonstiges im Bild 6.

---

# Teil 2: Bewertung und Vorschläge

Grundlage sind die Funde aus Teil 1 (Kennzeichen in Klammern). Teil 2 trennt zwei Arten:
- **A – wird direkt umgesetzt**: klare Fehler oder Regeln, die schon feststehen (Phase 8 in `09`: „Was man sieht und genau trifft, gewinnt“, eine Stelle pro Handgriff, gleiche Wörter).
- **B – zur Entscheidung**: Umbauten, die das Spielgefühl ändern. Jeweils mit Empfehlung.

## A – wird direkt umgesetzt

### A1 Fehler beim Schließen und Öffnen
1. Esc schließt auch das Objektmenü `#objMenu` (S10, A7).
2. Der Panelweg zum Baum (`ACT.tree`) schließt ein offenes Objektmenü wie der Szenenweg (A8).
3. Tiermenüs in der Beetansicht: entweder sie bleiben offen, oder ein Tier ist dort gar nicht antippbar; nie öffnen und im nächsten Bild wieder schließen (A4).
4. Der Dialog „Vorratskorb und Rezepte“ öffnet oben, nicht ans Ende gescrollt (K4).

### A2 Gleiche Regel auf allen Wegen
1. Kompost geben prüft in allen Stufen den leeren Haufen (D2).
2. Gießen gibt auf allen Wegen dieselbe Rückmeldung: Zustand „Gegossen“ am Knopf und dieselbe Meldung, auch in Planen (D1).
3. Löschen und Abbauen: Wo heute weder Bestätigung noch „Rückgängig“ greift (Teich zuschütten, Hecke roden, Scheuche abbauen, Wasserschale wegräumen; K7), kommt der Toast mit „Rückgängig“. Zweistufige Bestätigung bleibt nur, wo viel verloren geht (Baum roden, Beet löschen, Garten zurücksetzen).

### A3 Wörter, wo die Sache eindeutig ist
1. Eine Bezeichnung für die Nisthilfe: „Nisthilfe für Mauerbienen“ in Planen und Gärtnern (D6).
2. „Samentüten und Ziele“ überall mit „und“; der gleichnamige Knopf in Gärtnern öffnet auch den Dialog „Samentüten und Ziele“, der Korb öffnet „Vorratskorb und Rezepte“ (D9).
3. „Umsetzen“ nur für den Kompost (Haufen wenden). Verschieben heißt „Versetzen“ (Scheuche, Teich, Wasserschale; S7, W2).
4. „Nah ran“ und „Nahansicht“ werden „Nahansicht“ (W8).
5. Zurück zum Garten: überall „‹ Garten“ (W5, Zeile 40).

### A4 Handy
1. Die Tutorialbox liegt nicht über den runden Knöpfen oben rechts (H5).
2. Die runden Knöpfe liegen über den Beetbeschriftungen, nicht darunter (H2).
3. Planen: Die Chipreihe scrollt waagerecht statt abgeschnitten zu werden; der Würfel liegt nicht über Titel und Chips (H3).
4. Toasts bleiben innerhalb des Bildschirms und verdecken nicht die Zeitknöpfe (K5, H7).

### A5 Tutorial
1. Während des Tutorials gehören auch Aufgabenkarten, Rundgang, Wünschen, Werkzeuge unten links, Blasenknopf und „Jahr abschließen“ zu einer Kennung und sind gesperrt, bis sie dran sind (T2). Zeit und Vorspulen bleiben frei (der Ernteschritt braucht sie).
2. Die Beetliste steht im ersten Schritt oben im Panel oder der Zeiger zeigt auf die Beete in der Szene (T3).
3. Neu gezeichnete Karten sind sofort gesperrt, nicht erst ein Bild später (T6).

### A6 Antippen: eine Regel
Die Regel steht seit Phase 8 fest: **Was man sieht und genau trifft, gewinnt.**
1. Ein Tipp prüft alle Kandidaten (Tiere, Figur, Objekte, Bäume, Pflanzen, Beete) auf einen **genauen Treffer** im Bild (Sprite mit Deckkraft, Mesh im Strahl) und nimmt den **vordersten**.
2. Kronenränder sind durchlässig: Ein Baum zählt nur, wo die Krone dicht ist (Deckkraft), sonst geht der Tipp zum Beet darunter (A2).
3. Tiere ziehen nur bei genauem Treffer vor; der großzügige Radius gilt nur, wenn sonst nichts getroffen ist (kleine Tiere bleiben antippbar) (A1, A3).
4. Neue Trefferprobe wie am 14.12. (Ziel: deutlich über 78 % in Gärtnern und 67 % in Planen), als Test.

### Stand A1–A5

A1 bis A5 sind umgesetzt (A6 und alles unter B nicht). Tests: `tests/etappe2b.spec.js`.

- **A1**: Esc schließt `#objMenu`; `ACT.tree` schließt es ebenfalls. Tiermenüs (Katze, Hund, eigene Katzen) sind nur in der Gartenansicht antippbar, in der Beetansicht gar nicht (Variante „nicht antippbar“). `modal()` setzt nach dem Öffnen die Scrollposition auf oben.
- **A2**: In Planen prüfen Gießen und Kompost jetzt wie in Gärtnern (`careAct` in `80-panel.js`): Knopf „Gegossen“ bzw. „Kompost liegt“, bei leerem Haufen „Haufen ist leer“, dieselben Meldungen („Beet I ist heute schon gegossen.“). Teich zuschütten, Hecke roden, Scheuche abbauen und Wasserschale wegräumen legen `pushUndo()` an und melden mit „Rückgängig“ (`undoToast`).
- **A3**: Nur Beschriftungen. Der Knopf „Samentüten und Ziele“ in Gärtnern öffnet nun wirklich den Dialog dieses Namens (neues `ACT.collAll`); der Korb öffnet „Vorratskorb und Rezepte“. „Versetzen“ gilt auch für die Texte „Hierher versetzen“ und „… ist versetzt“. Kein bestehender Test prüfte den alten Wortlaut.
- **A4**: Tutorialbox auf dem Handy schmaler, damit `#czNav2` frei bleibt; `#czNav` und `#czNav2` mit `z-index` über den Beetbeschriftungen (gilt auch am Rechner); Chipreihe mit Auslauf am rechten Rand und Platz neben dem Würfel (`.top{right:118px}`); Toasts stehen auf dem Handy über dem Blatt (Höhe wird beim Zeigen aus der Blattoberkante berechnet), der Toastknopf schrumpft nicht mehr. Geprüft in 390×664 und 360×640.
- **A5**: Neue Kennungen in `KENN`, die erst mit dem Ende des Tutorials frei werden: `nisthilfe`, `rundgang`, `wuenschen`, `jahr`, `werkzeug`, `blase`, `pflege` (Schnecken, Blätter, Vlies, Netz, Futterhaus, Rasen, Karten ohne eigene Handlung). Aufgabenkarten für Bäume (`T:*` außer Nisthilfe, Ausgeizen/Konkurrenztrieb) gehören zu `baeume`. Zeit und Vorspulen bleiben frei. Die Sperre wird in `renderPanel` und beim Zeichnen der Sprechblase sofort angewendet. A5.2 über die Beetliste: im ersten Schritt steht sie oben im Panel, vor den Aufgabenkarten.
- **Abweichung**: `tests/etappe2.spec.js` – die Liste `ALLE` enthält nun die neuen Kennungen. Die Planen-Tour und der alte Gartenführer sind unverändert.
- **Offen**: Die Tiermenü-Prüfung (A1.3) und der Scrollstand des Korbdialogs (A1.4) haben keinen eigenen Test; der Dialog hatte im Testlauf schon vorher Position oben. Das Tippen bleibt für A6.

### Stand A6

A6 ist umgesetzt. Tests: `tests/treffer.spec.js`.

- **Regel**: `hitAt(x, y)` (`70-kamera.js`) sammelt alle genauen Treffer und nimmt den vordersten (kleinster Abstand zur Kamera an der Tippstelle). Kandidaten: Pflanze (Sprite mit Deckkraft) und Beet (`pickAt`), Baum (`pickTree`, Geometrie der Krone, also Kronenränder durchlässig), Objekte und Figur (`objPick`, Mesh im Strahl, Texturen nur mit Deckkraft, nur sichtbare Teile), Tiere (Mesh im Strahl mit Deckkraft). Ergebnis `{ k: 'tier'|'figur'|'obj'|'baum'|'pflanze'|'beet', ref, dist }`; `endPtr` handelt danach. Platzwahl, Pinsel, scharfes Werkzeug in Gärtnern und das Ziehen im Gartenbau-Modus gehen wie bisher vor. `faunaTap` ist entfallen.
- **Tiere**: ziehen nur bei genauem Treffer vor. Tiere unter 14 px Bildbreite (Marienkäfer, Schnecken, Bienen) haben eine Mindestfläche mit 7 px Radius. Der große Radius `max(16 px, size·ppm·0.6)` gilt nur noch, wenn sonst nichts getroffen ist.
- **Beetansicht**: Bäume zählen jetzt auch dort nach Abstand und Deckkraft, nicht mehr nur, wenn kein Beet getroffen ist.
- **Trefferprobe** (fester Stand: drei Bäume, Hund, Katze, Vögel, Schnecken, Marienkäfer auf Beeten, Haufen, Tonne, Schuppen; Kamera 45°/30°; Wahrheit aus einem Farb-ID-Bild mit derselben Kamera; Tippstellen: alle Beetfelder plus Raster über Bäume, Tiere und Objekte): Planen 220/308 (71,4 %) vorher, 297/308 (96,4 %) nachher; Gärtnern 237/354 (66,9 %) vorher, 337/354 (95,2 %) nachher. Nur Beetfelder: Planen 82,5 % auf 93,9 %, Gärtnern 81,6 % auf 93,0 %. Der Test verlangt je Stufe mindestens 90 % (gesamt und nur Beetfelder) und mehr als vorher; die Fehltreffer stehen im Testprotokoll. Die Werte der Probe vom 14.12. (67 %, 78 %) sind wegen anderer Tierlage nicht unmittelbar vergleichbar.
- **Offene Fehltreffer**: (1) Beetfelder, deren Mitte weniger als 7 px neben einer Schnecke oder einem Käfer liegt, gehen an das Tier (gewollt, damit sie antippbar bleiben); (2) wenige Randpixel zwischen Baum, Schuppen, Tonne und zweitem Haufen (Abstände fast gleich, Kantenglättung des Farbbilds); (3) Tiere unter Pflanzensprites: Der Tipp trifft das Tier, auch wo das Blattwerk es im Bild halb verdeckt.
- **C8**: kein Fehler. `#stage` trägt `touch-action:none`, damit löst der Doppeltipp keinen Browser-Zoom aus; zwei Tipps in 350 ms auf dasselbe Feld wählen auf dem Handy die Zelle (Test mit Touch, 412×839).

### Stand Teil 3a

B1, B2, B5, B7, C3, C4 und C7 sind umgesetzt (B3, B4, B6, C1, C2, C5, C6 folgen unter „Stand Teil 3b“). Tests: `tests/etappe2b.spec.js`, Block „Teil 3a“.

- **B1 Zeitbedienung**: In allen drei Stufen dieselbe Gruppe `.tempo` mit „Pause · Spielen · Schnell · Vorspulen“, am selben Ort (unter Jahresband bzw. Jahresrad, im Reiter „Zeit“ auf dem Handy). Abbildung der Tempi: **Spielen = 0,05 Tage je Sekunde** (bisher Gärtnern „Spielen“; in Planen war „Tag/Min“ = 1/60, der Start-Wert steht jetzt auch auf 0,05), **Schnell = 1 Tag je Sekunde** (wie „Schnell“ und „Tag/Sek“), **Vorspulen = bis zum nächsten wichtigen Ereignis** (Tempo 6, Regel `czDay`/`czSkipDay` jetzt auch in Planen; die Meldung beim Anhalten kommt dort als Toast). „Woche/Sek“ und „1 Woche“ entfallen als Knöpfe; **Umschalt + Vorspulen** spult eine Woche. „Echt“ ist kein Knopf mehr, bleibt über „Echter Kalender“ im Gartenbau erreichbar (setzt das Tempo auf einen Tag je Tag; ohne Kalender wieder Spielen). Alte Spielstände: ein gespeichertes Tempo unter 0,5 wird Spielen, darüber Schnell (außer bei echtem Kalender). Planen hat zusätzlich Jahresrad, Rückblick, Heute und Zeitstreifen.
- **B2 Vesper**: Paketfeld `pause.kopf` in `15-region-sued.js` heißt jetzt „Vesper machen“; Menü und Tutorialschritt (Titel und Text) lesen es aus dem Paket. Ligurien und Japan erben Süd.
- **B5 Dialoge**: `modal()` und `#away` setzen den Titel mit „×“ rechts oben in eine Kopfzeile (`dlgHead`), der rote Knopf „Schließen“ unten entfällt, Handlungsknöpfe stehen unten rechts. Esc und Tipp auf den Hintergrund schließen (nativ, im Test für alle 16 Dialoge der Liste in 2.5 geprüft). Das Objektmenü hatte „×“ und Esc schon (A1).
- **B7 Handy**: Das Blatt hat drei Stellungen in `st.sheetMin`: 0 halb (Start, 40 % der Höhe, Szene gut 60 %), 1 eingeklappt, 2 ganz. Antippen des Griffs: halb oder eingeklappt wird ganz, ganz wird halb; Wischen nach oben/unten geht eine Stellung weiter. Beet oder Baum antippen holt eine eingeklappte Leiste auf halb. Im halben Blatt ist die Datumszeile von Gärtnern ausgeblendet (steht oben im Bild), damit die Aufgaben Platz haben. Alte Spielstände: `true` wird eingeklappt, `false` halb.
- **C3 Pille**: 30 px hoch, am unteren Rand zwischen Werkzeugen und Korb; auf dem Handy 44 px und ohne das Wort „Pausiert“ bei schmalen Bildern.
- **C4 Panel (Rechner)**: Handgriffe als Raster mit drei Spalten (fünf Handgriffe in zwei Reihen), Panel läuft unten mit einem Ausblenden aus und scrollt bis zum Ende frei (vor dem Zeitblock endet es mit Abstand; der Test prüft das Ende), Würfel liegt mit `z-index` über den Beetbeschriftungen.
- **C7 Tippziele**: Gemessen mit `getBoundingClientRect` an allen sichtbaren Knöpfen, Reitern, Feldern und Zusammenfassungen im Handy (390×664) in drei Stufen, in Garten, Beet, Baum, Objektmenü, Info-Dialog und allen 15 Dialogen aus 2.5 (Gärtnern und Planen), in Planen zusätzlich „Garten bearbeiten“. **Vorher: 90 verschiedene Ziele von 133 unter 44 px** (u. a. `#sheetTog` 24, `#czNav2` 38, `.tick` 22, Würfelknöpfe 32, Chips 34, Stufenumschalter 36, Reiter 40, Tempo 40–42, Dialogreiter 36, Eingabefelder 40–42, `#awayOk` 20 wegen Schrumpfen). **Nachher: 0 von 129.** Der Test (`C7`, 390×664 und 360×640) hält das fest.
- **Abweichungen bestehender Tests** (nur Auswahl der Knöpfe): `.czTempo [...]` wird zu `.tempo [...]`; „1 Woche“ ist Umschalt + Vorspulen; „Pause machen“ heißt „Vesper machen“ (`etappe1`); in `mobil.spec.js` startet das Blatt halb, das Einklappen geschieht deshalb mit einer Wischgeste statt mit einem Tipp (ein Tipp öffnet nun ganz).
- **Offen**: Die Beetbeschriftungen auf dem Handy sind jetzt 44 px hoch und liegen dichter; die Bildschirmprüfung bei 360×640 nutzt dieselbe Messung. Das halbe Blatt zeigt auf dem Handy etwa eine Aufgabenkarte; mehr gibt es erst beim Hochziehen.

### Stand Teil 3b

B3, B4, B6, C1, C2, C5 und C6 sind umgesetzt. Tests: `tests/etappe2b.spec.js`, Block „Teil 3b“.

- **B3 Stufen**: Planen hat jetzt im Panel „Rasen mähen“ (gleiches Ergebnis wie Gärtnern: ganze Wiese gemäht, dieselbe Grasschnitt-Frage), „Wünsche“ und „Rundgang“. Gärtnern hat in der Gartenkarte „Mehr“ (`85k-mehr.js`): Tagebuch, Fruchtfolge, Garten bearbeiten, Vogelbuch, jeweils derselbe Dialog wie in Planen. Nur Analyse bleibt Planen: Ansichten, Prognose, Jahresrad, Zeitstreifen, Pflanzplan-Pinsel, Baumschnitt mit Vorschau. Keine Regionswahl in Gärtnern (kommt mit der Weltkarte).
- **B4 Einstieg**: Das alte Vier-Schritte-Anleitungsfeld (`GUIDE` in `85-spass.js`) ist entfernt. „Garten übernehmen“ (Mitte Mai, bepflanzt) und „Selbst anlegen“ (Ende März, leer) starten beide das Tutorial (`tutBegin`); Schritt 1 heißt bei „übernehmen“ „Ein Feld bepflanzen“. `TOUR` bleibt die kurze Einführung in Planen, `ACT.tour` startet in Gärtnern das Tutorial. Alte Spielstände mit `guide` laden, das Feld wird verworfen.
- **B6 Wege**: Tabelle `WEGE` in `78b-wege.js` (je Handgriff und Stufe höchstens drei Wege: Ort, Liste, Werkzeug), vom Test geprüft. Gestrichen: der Knopf in der Sprechblase der Figur (acht Handgriffe: Gießen, Düngen, Abzupfen, Abspritzen, Vlies, Absammeln, Ernten, Säen; die Blase zeigt nur noch die Stimmung und schweigt im Tutorial), der Panelknopf „Fensterbank“ in Planen (die Karte bleibt), die Auswahlfelder im Baumeditor von Planen (siehe C6).
- **C1 Verben**: Aufgabenkarten tragen das Verb („Gießen“, „Düngen“, „Ernten“, „Säen“, „Aufhängen“, „Ausgeizen“ …), reine Hinweise „Verstanden“ statt „Gut“.
- **C2 Wörter**: Aufgaben = heute fällig („Aufgaben heute“, „Aufgaben diese Woche“), Wünsche = Wunschgemüse, Ziele = lange Ziele („Ziele im Sommer“); „Quests“ bleibt intern. **Ursache von „Ziel erreicht: Erledigt“**: Das Ziel `abhaken` (erste Aufgabe abgehakt) hieß in `88-sammeln.js` wörtlich „Erledigt“; es heißt jetzt „Erste Aufgabe“.
- **C5 Schuppenmenü**: neu „Ausbauen“ (öffnet den Schuppendialog auf dem Reiter „Ausbau“) und, mit Solarmodulen, „Abend ansehen“.
- **C6 Baumwahl**: Alle vier Wege (Planen-Panel, Karte, Schuppenmenü, Baumkarte) öffnen `treeChoose()` (`84b-baumplatz.js`): Obstart und Sorte, in Planen zusätzlich Unterlage; in Gärtnern ist die Unterlage automatisch (schwächste ab 3 m). Danach die Platzwahl wie zuvor. Form wie alle Dialoge (× oben rechts, Aktion unten rechts, Esc schließt).
- **Abweichungen bestehender Tests**: Einstieg über `data-g=fresh` statt `tutorial` (B4); `.tourPick [data-g=take]` startet nun das Tutorial statt der Anleitung, daher Text „Ein Feld bepflanzen“, `st.tut` statt `st.guide` (B4); Kennung „blase“ aus den Listen gestrichen (B6); Überschrift „Ziele im Sommer“ (C2); Baumwahl in runde12 klickt nach der Obstart `#treeGo` (C6); Sprechblase schweigt im Tutorial (runde9).
- **Offen**: Regionswechsel in Gärtnern erst mit der Weltkarte (Etappe 4). Die Wege-Tabelle ist eine Prüfliste, keine Steuerung: neue Wege müssen dort eingetragen werden.

## B – zur Entscheidung

**B1 Eine Zeitbedienung für alle Stufen** (D11, W13). Heute: Planen „Echt, Tag/Min, Tag/Sek, Woche/Sek“, Gärtnern „Spielen, Schnell, Vorspulen, 1 Woche“. *Empfehlung*: überall dieselben vier Knöpfe „Pause · Spielen · Schnell · Vorspulen“; Planen hat zusätzlich Jahresrad, Rückblick und Heute.

**B2 Zwei Pausen** (W1). Die Zeit-Pause und die Pause der Figur heißen gleich. *Empfehlung*: Die Figur nennt ihre Pause so, wie die Region sie nennt: „Vesper“ in Süddeutschland, später „Caffè“ in Ligurien, „お茶“-Pause in Tōhoku (Feld im Paket). „Pause“ bleibt der Zeit.

**B3 Was in welcher Stufe geht** (S1, S2). *Empfehlung als Grundsatz*: Die Stufen unterscheiden sich in **Tiefe und Ansicht**, nicht darin, welche Handgriffe es gibt. Also: Rasen mähen, Wünsche und Rundgang auch in Planen (über das Panel, ohne Figur); Tagebuch, Fruchtfolge und Garten bearbeiten auch in Gärtnern (über das Schuppenmenü oder einen Knopf „Mehr“). Nur Werkzeuge der Analyse bleiben Planen vorbehalten (Ansichten, Prognose, Jahresrad, Zeitstreifen, Pflanzplan-Pinsel).

**B4 Ein Einstieg statt drei** (S9, T4). Heute: neues Tutorial, alter Vier-Schritte-Einstieg („Garten übernehmen“, „Selbst anlegen“) und Tour in Planen. *Empfehlung*: Das Tutorial ersetzt den alten Einstieg; „Garten übernehmen“ und „Selbst anlegen“ werden zwei Startpunkte für dasselbe Tutorial (bepflanzt im Mai oder leer im März); die Tour bleibt als kurze Einführung in Planen. Dafür müssen bestehende Tests angepasst werden, die am alten Einstieg hängen.

**B5 Eine Form für Dialoge und Menüs** (K1–K3, W15). *Empfehlung*: Jeder Dialog und jedes Menü hat oben den Titel und rechts oben „×“, unten rechts die Handlung; Esc und Tipp daneben schließen. Der rote Knopf „Schließen“ unten entfällt.

**B6 Gießen und andere Handgriffe mit vielen Wegen** (D1, D3, D10). *Empfehlung*: höchstens drei Wege je Handgriff: am Ort (Beet, Baum, Objekt), in der Aufgabenliste und als Werkzeug (Gärtnern). Der Knopf in der Sprechblase der Figur entfällt; die Blase bleibt Stimmung.

**B7 Handy: mehr Garten** (H1, H6). Heute ist die Szene etwa 340 px hoch. *Empfehlung*: Das Blatt startet halb eingeklappt (Aufgaben sichtbar, Rest beim Hochziehen), die Szene bekommt etwa 60 % der Höhe.

## Entscheidung zu B (18.12.)
Alle Empfehlungen B1 bis B7 sind angenommen (Roadmap E13).

## C – weitere Funde (werden mit B umgesetzt)
Funde aus Teil 1, die weder unter A noch unter B fallen.
- **C1 Knöpfe der Aufgabenkarten nennen die Handlung** („Gießen“, „Aufhängen“, „Ernten“) statt allgemein „Machen“ (W7, W9, W17).
- **C2 Begriffe festlegen**: *Aufgaben* = was heute ansteht, *Wünsche* = Wunschgemüse, *Ziele* = langfristige Erfolge; „Quests“ nur intern. Der Toast „Ziel erreicht: Erledigt“ (W16) wird untersucht: Ein Ziel darf nicht „Erledigt“ heißen.
- **C3 Pausen-Pille** „Pausiert · Weiter“ deckt bei angehaltener Zeit den Garten (K8): kleiner und an den Rand.
- **C4 Desktop-Panel**: Handgriffe im Beet nicht dreizeilig umbrechen, Zellenraster nicht vom fest stehenden Zeitblock abschneiden, Würfel nicht unter Beetbeschriftungen (B1–B3 in 2.8).
- **C5 Ausbauten und „Abend ansehen“** sind nur tief im Schuppendialog bzw. in der Stromkarte erreichbar (S3, S4): je ein Eintrag im Schuppenmenü.
- **C6 Baum pflanzen** auf vier Wegen mit verschiedenen Vorgaben (D5): ein gemeinsamer Auswahldialog; Gärtnern zeigt ihn vereinfacht, Planen mit Unterlage.
- **C7 Tippziele mindestens 44 px** auf dem Handy (H4): `#czNav2` (38 px), `#sheetTog` (24 px), kleine Stepper. Vorher messen.
- **C8 Doppeltipp zur Zellenwahl in Planen** auf dem Handy (H9) mit der neuen Trefferregel (A6) prüfen.
- Ohne eigenen Punkt, weil durch B erledigt: Vogelbuch nur über Faunakarte in Planen (S6, durch B3), Fensterbank als Karte und Knopf (D14, durch B6), doppelte Namenszeile auf dem Handy (H8, durch B7).
