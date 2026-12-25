# Wachstum: Ergebnisse aus dem vierten Spieletest

- **Codestand zu Beginn:** Commit `d93feb6` (v0.77, Branch `claude/vigilant-curie-2dicyl`)
- **Späterer Stand:** ab Punkt 77 gelesen bei `e101743` (v0.82). Die Punkte 74 bis 76 sind dort noch offen.
- **Gerät:** Handy (Android, Chrome), Punkt 83 am Computer
- **Nummerierung:** läuft nach dem dritten Test (54 bis 73, `docs/spieletest-3.md`) weiter und beginnt bei 74.
- **Stand:** 74, 75, 78 und 82 sind mit `v0.83` behoben, 76, 77, 79, 83 und 84 mit `v0.84`. 81 mit `v0.85`. 80 ist eingeplant (Roadmap, Etappe Q).

„Beobachtung“ und „Wunsch“ stammen aus dem Test. „Im Code“ wurde nur nachgelesen, außer wo „nachgestellt“ dabeisteht. „Idee“ und „Zu bedenken“ kamen beim Sammeln dazu und sind nicht entschieden. Pfade gelten ab `prototype/src/js/`.

## Überblick

**Zuerst beheben (Vorschlag beim Sammeln):**
1. **74** „Mehr Wasser“: langer Knopf zerdrückt den Text
2. **78** Roboter angetippt, bei den Katzen gelandet
3. **75** Figur ohne Haare: Kopf schräg von hinten eingedrückt (nachgestellt)
4. **82** Schrift mitliefern statt von Google laden, kurze Datenschutzseite, Quellenangabe für Open-Meteo

**Weitere Verbesserungen:** 76 (Schnee auf dem Glasdach), 77 (Vorratskorb in Spalten), 79 (Speichern erkennbar), 83 (Beetgröße beim Anlegen), 84 (Falten und Wangen als Schalter)

**Größere Aufträge:** 81 (Schnellsuche für alles), 80 (Zeichen statt Text)

## Alle Punkte

### 74. „Mehr Wasser“: Text steht Wort für Wort untereinander, Knopf liegt darüber (Fehler, Darstellung, Island, Handy)
- **Beobachtung (mit Bildschirmfoto):** Im Fenster „Mehr Wasser“ steht bei „Pumpe mit Schlauch“ in jeder Zeile nur ein Wort. Der Knopf „Erst Wasserhahn (Wasseranschluss) f…“ liegt über dem Text und ist rechts abgeschnitten.
- **Erwartet:** Der Text nutzt die ganze Breite, der Knopf ist vollständig lesbar.
- **Im Code (Stand `d93feb6`, v0.77, gelesen):** Läuft schon eine Baustelle, steht auf dem Knopf „Erst … fertig bauen“ mit dem vollen Namen (`85o2-wasser.js:3`). Knöpfe brechen nie um (`.btn` mit `white-space:nowrap`, `shell.html:329`). Der lange Knopf nimmt dem Text daneben den ganzen Platz weg. Der Fehler tritt also nur auf, während etwas mit langem Namen gebaut wird, und in jeder Region mit diesen Ausbauten.
- **Idee:** Der Knopf heißt immer nur „Bauen“ und ist solange gesperrt. Der Grund steht einmal oben im Fenster: „Gerade wird gebaut: Wasserhahn“. Zusätzlich am Handy Text und Knopf untereinander setzen, damit kein langer Knopf den Text mehr zerdrückt.
- **Zu prüfen:** Dieselbe Zeile aus Text und Knopf wird auch in anderen Fenstern benutzt, zum Beispiel beim Tisch am Zaun (`zeileB` in `85z6-tisch.js:69`). Ein Test mit laufender Baustelle und dem längsten Namen würde das absichern.

### 75. Figur ohne Haare: Kopf schräg von hinten ist zu klein und eingedrückt (Fehler, Figur, alle Regionen)
- **Beobachtung (mit Bildschirmfoto, Island):** Der Kopf sieht komisch aus. Unter der Mütze ist er zu schmal, hinten fehlt ein Stück Schädel, und der Hals sitzt wie ein dünner Stiel darunter.
- **Nachgestellt (Stand `d93feb6`, v0.77, eigene Kopie, acht Frisuren mit und ohne Mütze):** Es passiert nur mit der Frisur „ohne“ und nur in der Ansicht schräg von hinten (`qb`), auch ohne Mütze. Gerade von hinten ist der Kopf richtig, die sieben anderen geprüften Frisuren zeigen das nicht.
- **Ursache:** Die Kopfvorlage ist in dieser Ansicht hinten offen, weil sie mit vollem Haar rechnet. Für alle anderen Frisuren wird deshalb ein ganzer Schädel daruntergelegt. Für „ohne“ ist das ausdrücklich ausgenommen (`00n2-puppe-zeichnen.js`, Zeile mit `isQb && c.hair !== 'glatze'`), obwohl der Kopf es gerade dort braucht.
- **Idee:** Den Schädel auch ohne Haare unterlegen, in der Größe wie bei „kurz“ und passend zur Ansicht gerade von hinten. Danach mit jedem Hut und beim Laufen, Gießen und Knien ansehen. Ohr und Kinnschatten stehen in dieser Ansicht ebenfalls etwas verloren da, das gleich mitprüfen.
- **Betrifft auch:** Passanten und Nachbarn, falls sie ohne Haare gewürfelt werden, denn sie benutzen dieselbe Zeichnung.

### 76. Island: vordere Dachseite des Glashauses stärker ausblenden, vor allem den Schnee (Verbesserung, Darstellung, Island)
- **Beobachtung (mit Bildschirmfoto, Mithilfe, 23. Dezember, abends):** Die vordere obere Dachkante verdeckt, was drinnen passiert. Vor allem der Schnee darauf blockiert stark: Er liegt genau vor den Beeten und wird von den Lampen rosa angeleuchtet.
- **Wunsch:** Immer die Seite, die gerade zur Kamera zeigt, besser ausblenden, damit man hineinsehen kann.
- **Im Code (Stand `d93feb6`, v0.77, gelesen):** Das Prinzip gibt es schon, beim Schnee fehlt es:
  - **Scheiben:** vorn 5 % deckend, hinten 30 % (`GLASNAH`, `GLASFERN` in `60c-einfassung.js:454`).
  - **Regen:** vorn auf weniger als die Hälfte abgeschwächt (`glasTick`, Zeile 459).
  - **Schnee:** auf beiden Seiten gleich stark, bis 80 % deckend (gleiche Zeile). Das ist sehr wahrscheinlich der Grund. Dazu sammelt er sich im Bild unten an der Traufe (`glasBild`), also genau vor den Beeten.
  - `glasFern(…)` weiß schon für jede Drehung, welche Seite zur Kamera zeigt.
- **Idee:**
  - Schnee auf der Kameraseite fast ganz weglassen, zum Beispiel nur ein schmaler Rand direkt an der Traufe. Auf der hinteren Seite bleibt er voll liegen, so sieht man weiter, dass Winter ist.
  - Die vorderen Dachsprossen ebenfalls dünner oder durchscheinend zeigen. Traufe und First bleiben als Umriss.
  - Beim Drehen weich überblenden statt umspringen.
- **Zu bedenken:** In allen vier Blickrichtungen prüfen, bei Schnee, bei Regen und abends, wenn das Glas warm leuchtet. In der Nahansicht eines Beets sollte das Dach vorn ganz verschwinden.

### 77. Vorratskorb: Körbe stehen unruhig, besser in festen Spalten (Verbesserung, Darstellung, alle Regionen, Handy)
- **Beobachtung (mit Bildschirmfoto):** Die Übersicht mit den Körben sieht unordentlich aus. In jeder Zeile stehen zwei oder drei Körbe an anderer Stelle.
- **Wunsch:** Ausgerichtet wie Blocksatz.
- **Im Code (gelesen):** `.czPantry` ist eine umbrechende Reihe (`shell.html:207-208`), jeder Korb ist so breit wie sein Text („16 kg · Rekord 8,2 kg“). Deshalb passen die Spalten nie zueinander.
- **Idee:** Festes Raster mit drei gleich breiten Spalten am Handy, mehr am Computer. „Rekord“ kommt in eine eigene kleine Zeile darunter.

### 78. Auf „Roboter“ getippt, bei den Katzen gelandet (Fehler, Bedienung, Island)
- **Beobachtung:** Unter „Bauen & Gestalten“ führt der Eintrag zum Helfer in das Fenster mit den Tieren, und zwar nach oben zu den Katzen statt zum Roboter.
- **Erwartet:** Ein gemeinsames Fenster ist in Ordnung, aber es soll gleich beim Roboter stehen.
- **Im Code (gelesen):** Das Fenster soll seit v0.80 zum Roboter springen (`tierDialog('robo')` in `67-haustiere.js:106-109`). Die gemeinsame Funktion `modal` setzt aber direkt danach die Blätterstellung wieder auf 0 (`88-sammeln.js:20`), und beim ersten Öffnen läuft der Sprung sogar, bevor das Fenster sichtbar ist. Der Sprung wirkt also nie. Dasselbe gilt für Tiere, die man im Garten antippt.
- **Idee:** Erst nach dem Öffnen springen. Noch klarer: oben Reiter „Katze · Hund · Roboter“, sodass man immer nur eins sieht und der richtige Reiter schon offen ist.
- **Verwandt:** Punkt 72 (Haustiere als eigener Bereich).

### 79. „Tiere und Roboter“: unklar, ob das X speichert (Verbesserung, Bedienung, alle Fenster mit Einstellungen)
- **Beobachtung:** Wie früher im Figuren-Editor ist im Roboter-Menü nicht klar, ob Änderungen gespeichert sind, wenn man das kleine X drückt.
- **Überlegungen aus dem Test:** Das X durch ein OK ersetzen, es grün machen, unten „Alles speichern“ anbieten oder ein Diskettensymbol auf dem Knopf. Die Lösung soll überall gleich sein.
- **Im Code (gelesen):** Alles wird sofort gespeichert. Die Zeile „Alles ist gespeichert“ mit dem Knopf „Fertig“ (`dlgFertig` in `88-sammeln.js:30`) wird nur im Figuren-Editor benutzt (`83-cozy.js:546`), im Fenster „Tiere und Roboter“ fehlt sie.
- **Idee:** In jedem Fenster, das sofort speichert, dieselbe Lösung: ein deutlicher Haken statt des X, unten derselbe Haken als Knopf. Nach jeder Änderung erscheint kurz „Gespeichert“.
- **Zu bedenken:** Eine Diskette legt nahe, dass ohne Antippen etwas verloren geht. Hier wird aber immer gespeichert, deshalb passt der Haken besser. Fenster, die nur etwas zeigen, behalten das X.
- **Verwandt:** Punkte 15 und 17 (zweiter Test).

### 80. Verständliche Zeichen statt Text, Erklärung bei langem Drücken (Verbesserung, größere Umstellung, ganze Oberfläche)
- **Wunsch:** Knöpfe mit verständlichen Zeichen. Die Erklärung kommt beim Darüberfahren mit der Maus oder bei langem Drücken, statt überall so viel Text zu zeigen.
- **Im Code (gelesen):** Die Technik gibt es schon für alle Knöpfe (`93-tooltip.js`: Maus kurz ruhen lassen, am Handy lange drücken), ebenso einen Satz Zeichen für Aufgaben (`12e-zeichen.js`).
- **Idee:** Fenster für Fenster umstellen und mit häufigen, eindeutigen Handlungen beginnen (Fertig, Umsetzen, Abbauen, Würfeln, Strom).
- **Zu bedenken:** Langes Drücken findet man nicht von allein. Seltene oder folgenreiche Handlungen wie Abbauen sollten ein Wort behalten. Eine Liste aller Zeichen gehört in `docs/stil/oberflaeche.md`, damit jedes immer dasselbe bedeutet.
- **Verwandt:** Punkte 24 und 54 (weniger Text).

### 81. Schnellsuche für alles: Command Palette (Verbesserung, großes Thema, Handy und Computer)
- **Wunsch:** Eine Suche, die überall schnell erreichbar ist, zusätzlich zum normalen Weg.
  - Am Computer öffnet sie sich per Tastenkürzel als Fenster über dem Spiel und lässt sich ganz mit der Tastatur bedienen. Am Handy ist sie ebenso schnell erreichbar.
  - Jede Funktion und jede Einstellung des Spiels ist darüber zu finden und wird direkt ausgeführt, ohne Weg durch Menüs.
  - Sie sucht sehr unscharf: Wer den Schuppen meint, tippt vielleicht „Scheune“ oder „Haus“.
- **Im Code (gelesen):** Eine Suche gibt es nur in „Bauen & Gestalten“ (`85k-mehr.js:52-70`). Sie findet nur, was wörtlich im Text steht. Ein guter Anfang ist trotzdem da: `bauenItems()` liefert die Einträge schon als Liste mit Name, Erklärung und Handlung, und viele Funktionen liegen in `ACT`. Tastenkürzel stehen in `93a-maus-tasten.js`.
- **Idee:**
  - **Öffnen:** Strg+K (Mac: Cmd+K), dazu eine Lupe, die auf Handy und Computer immer zu sehen ist.
  - **Bedienen:** Pfeiltasten wählen, Enter führt aus, Esc schließt. Ohne Eingabe stehen die zuletzt benutzten und gerade sinnvollen Einträge da.
  - **Inhalt:** Bauen und Deko, Einstellungen, Modi und Ansichten, Beete und Bäume mit Namen, Pflanzen und Sorten, Handgriffe („Tomaten gießen“), Rezepte, Tiere, Gärten und Regionen, Hilfe.
  - **Unschärfe:** Tippfehler, Wortteile, Umlaute (ae/ä) und eine gepflegte Liste verwandter Wörter je Eintrag, zum Beispiel Schuppen: Scheune, Haus, Hütte, Laube, Gartenhaus. Auch die Namen in der Landessprache zählen.
  - **Kein Treffer:** Die nächstliegenden drei Einträge anbieten statt „nichts gefunden“.
- **Zu bedenken:**
  - Gesperrtes zeigen und sagen, wodurch es frei wird. Was es in Ort und Zeit nicht gibt, erscheint nicht (Regel 5).
  - Folgenreiches wie Abbauen oder „Neuen Garten anfangen“ fragt weiter nach.
  - Ein Test soll prüfen, dass jeder Menüeintrag auch in der Suche steht, sonst veraltet sie.
  - Alles läuft im Browser ohne Internet und ohne Sprachmodell.
- **Verwandt:** Punkt 28 (viele Funktionen), Punkt 80.

### 82. Rechtliches prüfen: Impressum, Datenschutz, Cookie-Banner (Aufgabe, vor breiter Veröffentlichung)
- **Frage:** Braucht das Spiel einen Hinweis, ein Cookie-Banner oder ein Impressum?
- **Erste Einschätzung (nach Recherche, keine Rechtsberatung, angenommen: Betrieb aus Deutschland):**

  | Thema | Befund | Einschätzung |
  |---|---|---|
  | Cookie-Banner | Keine Cookies und kein Tracking gefunden. Spielstand und Einstellungen liegen im `localStorage` des Geräts. | Voraussichtlich nicht nötig: § 25 Abs. 2 TDDDG nimmt aus, was für den gewünschten Dienst unbedingt erforderlich ist. Ein Beleg genau zu Spielständen wurde nicht gefunden. |
  | Google-Schrift | Manrope wird bei jedem Besuch von Google-Servern geladen (`shell.html:9-10`, `sw.js:11`). Dabei geht die IP-Adresse an Google. | **Beheben.** Das LG München I hielt das ohne Einwilligung für rechtswidrig (20.01.2022, 3 O 17493/20). Schrift mitliefern, dann ist das Thema erledigt. |
  | Datenschutzerklärung | Es gibt keine. GitHub Pages kann IP-Adressen der Besucher speichern, „Echtes Wetter laden“ fragt Open-Meteo ab. | Empfehlenswert: kurze Seite zu GitHub Pages, Open-Meteo und Speicherung auf dem Gerät. |
  | Impressum | Es gibt keins. | Rein private Seiten sind meist ausgenommen (§ 5 DDG, § 18 MStV), die Grenze ist aber eng: Werbung, Spenden, Verkauf oder Bezug zum Beruf können genügen. Zu klären. |
  | Open-Meteo | Klimadaten im Spiel und das echte Wetter stammen von dort (CC BY 4.0). Der Knopf nennt den Namen, eine Quellenangabe mit Link und Lizenz wurde in der Oberfläche nicht gefunden. | Quelle mit Link und Lizenz nennen. Der kostenlose Dienst ist nur für nicht kommerzielle Nutzung. |
  | Lizenz des Spiels | Das Repo ist öffentlich, eine eigene Lizenz fehlt. Die von three.js liegt bei. | Entscheiden, ob andere den Code nutzen dürfen. |

- **Idee:** Ein kleiner Eintrag „Rechtliches & Quellen“ im Menü und auf der Startseite, mit Datenschutz, Quellen, Lizenzen und falls nötig Impressum.
- **Zu bedenken:** Ein Impressum veröffentlicht Name und Anschrift. Das vor dem Einbau bewusst entscheiden, bei Geld oder Werbung vorher fachlich beraten lassen.
- **Quellen:** [LFK zur Impressumspflicht](https://lfk.de/impressumspflicht), [§ 25 TDDDG](https://lxgesetze.de/tdddg/25), [DSK-Orientierungshilfe Digitale Dienste](https://datenschutzkonferenz-online.de/media/oh/OH_Digitale_Dienste.pdf), [Urteil zu Google Fonts](https://www.gesetze-bayern.de/Content/Document/Y-300-Z-GRURRS-B-2022-N-612), [Open-Meteo Lizenz](https://open-meteo.com/en/licence) und [Bedingungen](https://open-meteo.com/en/terms), [GitHub Datenschutz](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Gelesen wurden Suchauszüge, nicht die vollständigen Texte.
- **Entschieden (David):** Das Spiel bleibt privat und kostenlos, ohne Spenden, Werbung oder Verkauf.
- **Was daraus folgt (Einschätzung, keine Rechtsberatung):** Ein Impressum ist dann voraussichtlich nicht nötig, und der kostenlose Dienst von Open-Meteo passt. Zu tun bleiben: Schrift mitliefern, kurze Datenschutzseite, Quellenangabe für Open-Meteo. Ändert sich das mit dem Geld, neu prüfen.

### 83. Neues Beet: Größe beim Anlegen nicht einstellbar (Verbesserung, Bauen, Computer)
- **Beobachtung:** Beim Anlegen eines Beets am Computer ist nicht zu finden, wo man die Größe einstellt.
- **Im Code (gelesen):** Ein neues Beet ist immer 4 × 2 Felder groß und lässt sich beim Platzieren nur drehen. Dort steht „Die Größe änderst du danach“, aber nicht wo (`bedPlaceStart` in `84d-umsetzen.js:4-24`). Breite und Tiefe stehen erst unter Bauen, „Beete & Gartengröße bearbeiten“ (`84-gartenbau.js:21`). Nach dem Anlegen öffnet sich dieser Bereich nicht.
- **Idee:** Beim Platzieren Breite und Tiefe direkt mit Minus und Plus neben „Drehen“ einstellen, die Vorschau wächst mit. Am Computer zusätzlich an den Kanten ziehen. Passt die Größe nicht an den Platz, wird die Vorschau rot.

### 84. Figuren-Editor: Falten und rote Wangen zu den Sommersprossen (Verbesserung, Editor)
- **Wunsch:** Falten und rote Wangen kommen dorthin, wo die Sommersprossen sind. Aus den Gesichtern, in denen sie jetzt fest stecken, verschwinden sie.
- **Im Code (gelesen):** Sommersprossen sind ein eigener Schalter unter „Haut“ (`83-cozy.js:441`). Die Falten gehören fest zum Gesicht „Lachfalten“ (`reif` in `drawGesicht`, `00n2-puppe-zeichnen.js`): Linien an den Augen und am Mund.
- **Idee:** Unter „Haut“ drei Schalter, die sich frei kombinieren lassen: Sommersprossen, Falten, rote Wangen. Dann passt jede Falte zu jedem Gesicht. Das Gesicht „Lachfalten“ behält Augen, Brauen und Mund und bekommt einen neuen Namen, zum Beispiel „freundlich“.
- **Zu bedenken:** Vorhandene Figuren sollen gleich aussehen: Wer „Lachfalten“ gewählt hat, bekommt beim Laden den Schalter „Falten“ dazu, bei den Wangen genauso. Die roten Wangen stecken in der Kopfvorlage selbst (`cheek`, `00m2-puppe-formen.js`), nicht nur in einzelnen Gesichtern.
