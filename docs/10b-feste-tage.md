# 10b – Inventur der festen Tage (R0)

Erzeugt am 14.12.2026 aus `prototype/src/js` (Suche nach Vergleichen eines Tages mit einer festen Zahl, etwa `d >= 305`). Das ist die Arbeitsliste für R5 in `10-regionen-umbau.md`. Die Spalte „Art“ ist in R5 ausgefüllt (14.12.2026): **B** Biologie (hängt am Klima), **R** Brauch oder Regel, **K** Bild und Klang, **M** Modell-Rechenschritt (Schleifengrenze, kein Jahreszeitbezug).
Gefunden: 305 Stellen (in 178 Zeilen der Tabelle) in 31 Dateien. Die Spalte „Neu oder bleibt“ nennt den Namen im Jahreszeiten-Kalender (`47-jahreszeiten.js`) oder den Grund, warum die Zahl bleibt. Die Zeilen von `40-simulation.js` sind seit R3 und R4 verschoben und stehen hier mit den aktuellen Nummern. Zahlen von Tests (`__api` in `99-start.js`) und Schleifengrenzen bleiben.


| Datei | Zeile | Zahlen | Art | Neu oder bleibt |
|---|---|---|---|---|
| `40-simulation.js` | 185 | | B | katzeVon, katzeBis |
| `40-simulation.js` | 193 | | B | katzeGrabVon, katzeBis |
| `40-simulation.js` | 215 | | B | erdbBlueteVon, erdbBlueteBis |
| `40-simulation.js` | 275 | | B | insektVon, insektBis |
| `40-simulation.js` | 279 | | B | huttonVon, schneckenNassVon, schneckenNassBis |
| `40-simulation.js` | 281 | | B | frostTonneVon |
| `40-simulation.js` | 292 | | B | baumNVon, baumNBis |
| `40-simulation.js` | 305 | | B | laeuseVon, laeuseBis |
| `40-simulation.js` | 307 | | B | brutVon, brutBis |
| `40-simulation.js` | 308 | | B | laeuseWachsVon, laeuseWachsBis |
| `40-simulation.js` | 313 | | B | laeuseBlueteVon, laeuseBlueteBis |
| `40-simulation.js` | 337 | | B | krautfaeuleVon |
| `40-simulation.js` | 64 | | M | bleibt: alte Kurve für Süddeutschland (Spätfrost um die Eisheiligen), Standorte mit clim haben ihre Ereignisse im Klimapaket |
| `40-simulation.js` | 161 | | M | bleibt: Reifegrenzen in Tagen, kein Jahreszeitenbezug |
| `40-simulation.js` | 204 | | M | bleibt: Dauer in Tagen |
| `40-simulation.js` | 413 | | M | bleibt: Fenster in Tagen |
| `40-simulation.js` | übrige | 366, 365 | M | bleibt: Schleifengrenzen und Jahreslängen (die Zeilen aus R0 sind seit R3 und R4 verschoben, hier stehen die aktuellen) |
| `41-schaeden.js` | 25 | 270 | B | hundGrabVon, hundGrabBis |
| `41-schaeden.js` | 26 | 300 | B | hundMarkVon, hundMarkBis |
| `42-teich.js` | 15 | 90, 90 | B | teichBewuchsVon |
| `42-teich.js` | 24 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `43-hecke.js` | 43 | 274, 60, 176, 60 | R | heckeWildVon, heckeSchnittVon, heckeSchnittBis |
| `43-hecke.js` | 44 | 60, 176 | B | heckeBrutVon, heckeBrutBis |
| `43-hecke.js` | 76 | 60, 330 | B | traenkeVon, traenkeBis |
| `43-hecke.js` | 79 | 121, 273 | B | badVon, badBis |
| `45-baum.js` | 33 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `45-baum.js` | 52 | 300, 235 | B | baumWinterVon, baumSommerBis |
| `45-baum.js` | 54 | 80, 330, 150 | B | reiserBis, reiserVon, sauerSchnittVon |
| `45-baum.js` | 64 | 365 | B | bleibt: Kältebedarf zählt ab Tag 305 des Vorjahrs, Obstmodell |
| `45-baum.js` | 66 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `45-baum.js` | 69 | 220 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `45-baum.js` | 83 | 215, 160, 250 | B | bleibt: Obstmodell (Gürtel, Fallobst, Mumien), mit dem Obstpaket |
| `45-baum.js` | 84 | 200, 300 | B | baumWinterVon (die 200 bleibt: Obstmodell) |
| `45-baum.js` | 91 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `45-baum.js` | 100 | 300 | B | baumWinterVon |
| `45-baum.js` | 101 | 300 | B | baumWinterVon |
| `45-baum.js` | 102 | 300 | B | baumWinterVon |
| `45-baum.js` | 103 | 300 | B | baumWinterVon |
| `45-baum.js` | 104 | 300 | B | baumWinterVon |
| `45-baum.js` | 105 | 300 | B | baumWinterVon |
| `45-baum.js` | 130 | 260 | B | bleibt: Laubfall im Obstmodell, mit dem Obstpaket |
| `45-baum.js` | 157 | 250 | B | bleibt: Schorfmodell, mit dem Obstpaket |
| `45-baum.js` | 161 | 178, 150 | B | bleibt: Schorfmodell, mit dem Obstpaket |
| `45-baum.js` | 162 | 178 | B | bleibt: Schorfmodell, mit dem Obstpaket |
| `45-baum.js` | 167 | 245 | B | bleibt: Wicklermodell, mit dem Obstpaket |
| `45-baum.js` | 169 | 210 | B | bleibt: Blüte bis Fruchtansatz im Obstmodell |
| `45-baum.js` | 180 | 160, 215 | B | bleibt: Lichtmittel Juni bis August im Obstmodell |
| `45-baum.js` | 199 | 280 | B | harkeVon |
| `45-baum.js` | 279 | 100, 235 | B | bindenVon, bindenBis |
| `45-baum.js` | 280 | 150, 235 | B | sauerSchnittVon, baumSommerBis |
| `45-baum.js` | 281 | 300, 160, 235 | B | baumWinterVon, baumSommerVon, baumSommerBis |
| `45-baum.js` | 282 | 300 | B | baumWinterVon |
| `45-baum.js` | 287 | 40, 95 | B | hotelVon, hotelBis |
| `45-baum.js` | 292 | 315 | B | schnittWinterBis, schnittWinterVon |
| `45-baum.js` | 294 | 165, 215 | B | wasserschossVon, wasserschossBis |
| `45-baum.js` | 295 | 120, 200 | B | tippBindenVon, tippBindenBis |
| `45-baum.js` | 299 | 20, 70 | B | boerseVon, boerseBis |
| `45-baum.js` | 302 | 145 | B | rindeVon, rindeBis |
| `45-baum.js` | 311 | 160, 190 | B | guertelVon, guertelBis |
| `45-baum.js` | 312 | 185, 245 | B | fallobstVon, fallobstBis |
| `45-baum.js` | 314 | 110, 270 | B | baumDurstVon, baumDurstBis |
| `45-baum.js` | 321 | 300, 350 | B | laubVon, laubBis |
| `45-baum.js` | 322 | 330, 60 | B | mumienVon, mumienBis |
| `45-baum.js` | 328 | 300, 56 | B | mulchBis |
| `45-baum.js` | 330 | 330, 80, 15, 80 | B | reiserVon, reiserBis, boerseOffenVon |
| `45-baum.js` | 335 | 140, 215 | B | guertelRegelVon, guertelRegelBis |
| `45-baum.js` | 336 | 160, 260 | B | fallobstRegelVon, fallobstRegelBis |
| `45-baum.js` | 337 | 280 | B | harkeVon |
| `45-baum.js` | 338 | 300, 90 | B | baumWinterVon, mumienRegelBis |
| `45-baum.js` | 340 | 80, 300 | B | baumWasserVon, baumWasserBis |
| `45-baum.js` | 341 | 75, 280 | B | scheibeVon, scheibeBis |
| `45-baum.js` | 343 | 90, 260 | B | mulchVon, mulchRegelBis |
| `46-strom.js` | 21 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `46-strom.js` | 26 | 100, 280 | B | tropfVon, tropfBis |
| `46-strom.js` | 27 | 100, 290 | B | brunnenVon, brunnenBis |
| `46-strom.js` | 42 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `46-strom.js` | 43 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `46-strom.js` | 44 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `46-strom.js` | 59 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `46-strom.js` | 72 | 100, 290 | B | brunnenVon, brunnenBis |
| `46-strom.js` | 73 | 100, 280 | B | tropfVon, tropfBis |
| `55-pflanzenbild.js` | 20 | 165, 206 | M | bleibt: Stadium nach Entwicklungstag (Wärmesumme, Bezug Ulmer Normaljahr), nicht nach Kalender |
| `55-pflanzenbild.js` | 23 | 160, 186 | M | bleibt: Stadium nach Entwicklungstag (Wärmesumme, Bezug Ulmer Normaljahr), nicht nach Kalender |
| `55-pflanzenbild.js` | 24 | 198, 165, 194 | M | bleibt: Stadium nach Entwicklungstag (Wärmesumme, Bezug Ulmer Normaljahr), nicht nach Kalender |
| `55-pflanzenbild.js` | 25 | 185, 238, 212, 242 | M | bleibt: Stadium nach Entwicklungstag (Wärmesumme, Bezug Ulmer Normaljahr), nicht nach Kalender |
| `55-pflanzenbild.js` | 28 | 115, 152, 145, 194, 157 | M | bleibt: Stadium nach Entwicklungstag (Wärmesumme, Bezug Ulmer Normaljahr), nicht nach Kalender |
| `60-szene.js` | 90 | 36 | M | bleibt: Schleife oder Zahl, kein Tag |
| `60-szene.js` | 103 | 200, 280, 160 | K | laubJungBis, laubHerbstVon, schorfFleckVon |
| `60-szene.js` | 171 | 95 | B | laubdeckeBis |
| `60-szene.js` | 183 | 26 | M | bleibt: Schleife oder Zahl, kein Tag |
| `60-szene.js` | 185 | 30 | M | bleibt: Schleife oder Zahl, kein Tag |
| `60-szene.js` | 215 | 160 | M | bleibt: Stadium nach Entwicklungstag (Buschbohne) |
| `62-tiere.js` | 5 | 22 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `62-tiere.js` | 20 | 85, 305 | B | igelVon, igelBis |
| `63-wetter.js` | 18 | 150, 150, 280, 260, 320 | K | rasenGruenVon/-Bis, rasenSommerVon/-Bis, rasenTrockenBis, rasenHerbstVon/-Bis, rasenWinterVon/-Bis |
| `63-wetter.js` | 53 | 70, 250 | B | vogelrufVon, vogelrufBis |
| `64-figur.js` | 34 | 15 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `64-figur.js` | 135 | 48 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `65-aktualisieren.js` | 48 | 28 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `66-getier.js` | 88 | 40 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `66-getier.js` | 89 | 18 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `66-getier.js` | 185 | 26 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `66-getier.js` | 237 | 305, 90 | R | futterVon, futterBis |
| `66-getier.js` | 280 | 40 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `66-getier.js` | 303 | 24 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `66-getier.js` | 423 | 85, 290 | B | meiseVon, meiseBis |
| `66-getier.js` | 424 | 60, 300 | B | amselVon, amselBis |
| `66-getier.js` | 440 | 105, 185 | B | brutVon, brutBis |
| `66-getier.js` | 496 | 65, 295 | B | bieneVon, bieneBis |
| `66-getier.js` | 505 | 75, 285 | B | falterVon, falterBis |
| `66-getier.js` | 506 | 150, 150, 120, 265, 150, 200 | B | falterMitte, kohlfalterVon, kohlfalterBis, falterSpaetBis |
| `66-getier.js` | 526 | 90, 290 | B | schneckeVon, schneckeBis |
| `66-getier.js` | 532 | 60, 330 | B | wurmVon, wurmBis |
| `66-getier.js` | 594 | 105, 185 | B | brutVon, brutBis |
| `67-hund.js` | 82 | 21 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `68-zustaende.js` | 9 | 225 | B | netzBis |
| `68-zustaende.js` | 19 | 28 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `78-befehle.js` | 83 | 105 | B | brutVon |
| `80-panel.js` | 96 | 95, 115, 152, 194 | B | erdbWinterBis, erdbBlueteVon, erdbBlueteBis, erdbReifBis |
| `80-panel.js` | 104 | 80, 128, 135, 172, 266, 355 | K | winterEnde, eisVon, eisBis (R), fruehlingEnde, sommerEnde, herbstEnde |
| `80-panel.js` | 125 | 358 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `80-panel.js` | 160 | 290 | R | jahrAbschlussVon |
| `80-panel.js` | 190 | 280 | R | winterfestVon |
| `80-panel.js` | 195 | 300 | R | giessBis |
| `80-panel.js` | 201 | 105, 185 | B | brutVon, brutBis |
| `80-panel.js` | 234 | 190 | M | bleibt: Frostgrenze über frostSplit, 365 ist Jahresende |
| `80-panel.js` | 255 | 245 | B | auswaschVon |
| `80-panel.js` | 281 | 280, 335 | R | harkeVon, laubhaufenBis |
| `80-panel.js` | 283 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `80-panel.js` | 284 | 295 | R | tonneVon |
| `80-panel.js` | 286 | 285, 350 | R | abdeckenVon, abdeckenBis |
| `80-panel.js` | 289 | 300, 340 | R | futterAufhaengenVon, futterAufhaengenBis |
| `80-panel.js` | 290 | 30, 100 | B | nistVon, nistBis |
| `81-baum-panel.js` | 53 | 280 | K | laubHerbstVon |
| `81-baum-panel.js` | 238 | 280 | K | laubHerbstVon |
| `82-editor.js` | 7 | 100 | R | planungBis |
| `83-cozy.js` | 107 | 320 | R | jahrAbschlussCozyVon |
| `83-cozy.js` | 153 | 30 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `83-cozy.js` | 288 | 79, 80, 171, 172, 265, 266, 354, 355 | K | winterEnde, fruehlingEnde, sommerEnde, herbstEnde (Streifen der Jahreszeiten, nachträglich gefunden: Zahlen in einer Liste, nicht im Vergleich) |
| `84b-baumplatz.js` | 88 | 285, 340, 60, 105 | B | pflanzHerbstVon/-Bis, pflanzFruehVon/-Bis |
| `85-spass.js` | 260 | 80, 335, 172, 266 | K | winterEnde, kapitelWinterVon, fruehlingEnde, sommerEnde |
| `85-spass.js` | 317 | 230 | R | fuehrungBis |
| `85e-teich.js` | 51 | 95, 270 | B | teichWarmVon, teichWarmBis |
| `85e-teich.js` | 58 | 120, 290, 160, 240 | B | seerosenblattVon/-Bis, seerosenBlueteVon/-Bis |
| `85e-teich.js` | 72 | 170 | B | froschRufBis |
| `85e-teich.js` | 77 | 150, 250 | B | libelleVon, libelleBis |
| `85h-strom.js` | 5 | 365 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `85h-strom.js` | 82 | 90, 290 | B | mottenVon, mottenBis |
| `85h-strom.js` | 96 | 100, 280 | B | fledermausVon, fledermausBis |
| `88-sammeln.js` | 47 | 240 | R | tonneZielVon |
| `88-sammeln.js` | 49 | 105, 185 | B | brutVon, brutBis |
| `88-sammeln.js` | 51 | 280 | R | winterfestVon |
| `88-sammeln.js` | 67 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `89-fruchtfolge.js` | 52 | 75 | R | fruchtfolgeBis |
| `91-leben.js` | 60 | 80, 340, 172, 266 | K | seasonAt |
| `92-klang.js` | 29 | 80, 340, 172, 266 | K | seasonAt |
| `92-klang.js` | 80 | 100, 170 | B | kuckuckVon, kuckuckBis |
| `93-wiese.js` | 6 | 180 | B | rasenWachsVon, rasenWachsMitte, rasenWachsEnde (Kurve je Standort) |
| `93-wiese.js` | 54 | 115, 265 | B | wieseBlueteVon, wieseBlueteBis |
| `93-wiese.js` | 89 | 80, 300 | B | wieseTretVon, wieseTretBis |
| `93b-grasschnitt.js` | 11 | 100, 260 | B | maehVon, maehBis |
| `99-start.js` | 9 | 366 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `99-start.js` | 50 | 365 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `99-start.js` | 53 | 365 | M | bleibt: Schleifengrenze, Rechenschritt oder Zahl, kein Tag im Jahr |
| `99-start.js` | 76 | 100, 280, 100, 280 | M | bleibt: Testhilfe |
| `99-start.js` | 79 | 300 | M | bleibt: Testhilfe |
| `99-start.js` | 83 | 300 | M | bleibt: Testhilfe |
| `99-start.js` | 84 | 160 | M | bleibt: Testhilfe |
