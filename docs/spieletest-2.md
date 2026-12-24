# Wachstum: Ergebnisse aus dem zweiten Spieletest

- **Codestand beim Nachlesen:** Commit `b862b60` (Branch `claude/vigilant-curie-2dicyl`, nach v0.64). Region und getestete Version sind nicht festgehalten; der durchschaltende Tempo-Knopf aus Punkt 13 kam mit v0.62.
- **Gerät:** Punkte 8 bis 12 am Computer, ab Punkt 13 alles am Handy
- **Nummerierung:** läuft nach dem ersten Test (1 bis 7) weiter. Am Code wurde nichts geändert.

„Beobachtung“ und „Wunsch“ stammen aus dem Test. „Im Code“ wurde nur nachgelesen, außer wo „nachgestellt“ dabeisteht. Der gelesene Stand steht jeweils beim Punkt, am Ende war es `7daffdb` (v0.67). „Idee“ und „Zu bedenken“ kamen beim Sammeln dazu und sind nicht entschieden. Pfade gelten ab `prototype/src/js/`.

## Großes Thema Oberfläche

Im Test kam der Wunsch, alles zur Oberfläche als ein großes Thema zusammenzufassen. Die Punkte hängen zusammen und sollten gemeinsam entworfen werden, nicht einzeln. Punkt 25 (UX-Durchgang) ist der Rahmen dafür. Gruppen und Reihenfolge sind ein Vorschlag.

1. **Aufteilung des Bildschirms:** 50 (nur Navigation unten, Aufgaben oben), 40 (Menü braucht zu viel Platz), 13 (Modus-Umschalter), 20 (Leiste unzuverlässig), 9 und 10 (Bauen und Schnellknöpfe)
2. **Meldungen, Aufgaben und Rückmeldung:** 18 (Status und Aufgabe trennen), 21 (Sprechblasen), 24 (weniger Text), 31 und 34 (hat es geklappt?)
3. **Zurechtfinden:** 32 (Haus-Knopf), 17 und 15 (Schließen und Speichern), 39 und 53 (Auswahl und mögliche Ziele hervorheben), 52 (Beete umbenennen), 37 (Kamera), 12 (Antippen beim Zuschauen), 14 (Vorschau im Editor), 19 (Ansicht „Gesundheit“)
4. **Übersicht und Gartenwechsel:** 30 (Bestand), 41 und 42 (meine Gärten), 16 (läuft der andere Garten weiter?), 35 und 36 (Weltkarte)
5. **Einstieg:** 26, 27 und 28
6. **Aussehen:** 47, 48 und 49, dazu 38 und 51 (Beetbeschriftung)

Erst Aufteilung und Meldungen klären, das Aussehen zuletzt. Reine Fehler (20, 21, 22, 31, 35, 38) lassen sich unabhängig davon vorab beheben; ob sich 20 noch lohnt, hängt an Punkt 50.

## Alle Punkte

### 8. Mehr als einen Teich bauen (Verbesserung, Garten)
- **Wunsch:** Mehr als einen Teich bauen können.
- **Im Code:** Es ist nur ein Teich vorgesehen. `GARD.pond` ist ein einzelnes Objekt (`42-teich.js`), und „Teich anlegen“ verschwindet aus dem Bauen-Menü, sobald einer da ist (`85k-mehr.js:21`).
- **Zu bedenken:** Mehrere Stellen fragen genau diesen einen Teich ab, zum Beispiel Enten, Platzprüfung und Vorhaben der Figur. Alte Spielstände müssen weiter laden.

### 9. „Bauen & Gestalten“ direkt erreichbar machen (Verbesserung, Bedienung)
- **Beobachtung:** Der erste Klick ging zum Bauen-Menü. Es scheint also wichtig zu sein, liegt aber hinter ein paar Klicks.
- **Wunsch:** Das Menü direkt ansprechbar machen.
- **Im Code:** Der Knopf „+ Bauen & Gestalten“ steht in der Seitenleiste im Reiter „Garten“ (`83-cozy.js:132`), beim Start ist sonst „Heute“ offen.
- **Idee:** Ein fester Bauen-Knopf bei den vier Knöpfen unten links.
- **Verwandt:** Punkt 6 aus dem ersten Test (Werkzeugkiste in Island als Zugang zum Bauen).

### 10. Knöpfe unten links nach Nutzung belegen (Verbesserung, Bedienung)
- **Wunsch:** Was man am meisten benutzt, landet automatisch auf den vier Knöpfen unten links.
- **Im Code:** Die vier Knöpfe sind fest belegt: Gartenbuch, Figur ändern, Gießkanne, Kompost (`#schnell` und `#czTools` in `prototype/src/shell.html`).
- **Zu bedenken:** Wechselnde Plätze können verwirren, weil man Knöpfe nach ihrer Position wiederfindet. Gießkanne und Kompost lassen sich außerdem auf ein Beet ziehen, sind also Werkzeuge und keine reinen Menüknöpfe.
- **Idee:** Einige Knöpfe fest lassen und nur ein oder zwei Plätze automatisch belegen, oder sie selbst belegen lassen.

### 11. Klettern auf der Leiter sieht unsauber aus (Verbesserung, Figur und Animation)
- **Beobachtung:** Die Animation beim Klettern auf der Leiter wirkt noch „ein bisschen sketchy“. Was genau stört, ist noch offen.
- **Im Code (mögliche Ursache):** Die Papierfigur kennt fürs Klettern nur starr erhobene Arme (`00n2-puppe-zeichnen.js:882`), eine Schrittbewegung der Beine ist dort nicht vorgesehen. Sie gleitet also vermutlich in einer festen Haltung die Leiter hoch und runter. Die ältere Pixelfigur bewegt Arme und Beine im Wechsel (`64-figur.js:240` und `:258`). Außerdem gilt die Kletterhaltung schon auf dem kurzen Weg zum Fuß der Leiter (`climbAt`, `64-figur.js:577`).
- **Idee:** Arme und Beine abwechselnd und passend zu den Sprossen bewegen, die Kletterhaltung erst an der Leiter beginnen.

### 12. Zuschauen: Antippen soll etwas zeigen (Verbesserung, Bedienung)
- **Beobachtung:** Im Zuschauen-Modus passiert bei den meisten Sachen nichts, wenn man sie anklickt.
- **Wunsch:** Auch ohne Aktionen eine Reaktion bekommen. Beispiel Hund: Er bellt oder sein Name erscheint. Bei den meisten anderen Sachen erscheint eine kurze Beschreibung.
- **Im Code (mögliche Ursache):** Name und Beschreibung gibt es für antippbare Objekte und Haustiere schon, sie stehen oben im kleinen Menü (`objRender` in `85b-objekte.js`, Hund und Katzen in `85d-tiermenue.js`). Beim Zuschauen blendet `prototype/src/shell.html:436` genau dieses Menü aus (`body.watch #objMenu`).
- **Im Code (Hund):** Eine Bell-Haltung und ein sichtbares „Wuff!“ gibt es bereits (`67-hund.js:114`, `callDog` in Zeile 146). Ein Bellgeräusch war in `92-klang.js` nicht zu finden.
- **Idee:** Das Menü beim Zuschauen als reine Infokarte zeigen, also Name und Beschreibung ohne Aktionsknöpfe. Tiere reagieren zusätzlich kurz, der Hund zum Beispiel mit „Wuff!“ und auf Wunsch einem Geräusch.

### 13. Modus-Umschalter wie den Zeit-Knopf bauen (Verbesserung, Bedienung)
- **Wunsch:** Ein kleiner Knopf, der beim Klicken durch die Modi schaltet, so wie der Zeit-Knopf. Er sitzt oben mit in der Leiste und braucht keine eigene Zeile mehr.
- **Vorbild im Code:** Der Tempo-Knopf `#tempoBtn` (`83-cozy.js:368` bis `:371`) schaltet reihum durch drei Stufen. Auf großen Bildschirmen ist er nur beim Zuschauen zu sehen, sonst stehen dort die einzelnen Tempo-Knöpfe (`prototype/src/shell.html:703` bis `:706`).
- **Im Code:** Heute sind es vier Knöpfe nebeneinander: Zuschauen, Mithilfe, Gärtnern, Planen (`#modeSeg` in `prototype/src/shell.html:808`). Sie stehen zusammen mit dem Menü-Knopf in einer eigenen Zeile (`.asHead`). Umgeschaltet wird mit `setStufe` (`76-modus.js`).
- **Mit anpassen:** Tasten 1 bis 4 klicken die vier Knöpfe direkt (`93a-maus-tasten.js:38` und `:42`), die Tour zeigt auf die Leiste (`95-tour.js:8`), und mehrere Tests nutzen `#modeSeg`. Im Tutorial sind einzelne Modi noch gesperrt, die müsste das Durchschalten überspringen.
- **Zu bedenken:** Beim Durchschalten kommt man an Modi vorbei, die man gar nicht will. „Planen“ stellt dabei die ganze Ansicht um und beendet ein laufendes Tutorial (`setUiMode`).
- **Idee:** Erst kurz nach dem letzten Klick wirklich umschalten, damit Durchklicken nichts auslöst.

### 14. Charaktereditor am Handy: Vorschau immer sichtbar (Verbesserung, Editor, nur Handy)
- **Beobachtung:** Beim Scrollen verschwindet das Vorschaubild, man sieht nicht mehr, was man gerade ändert.
- **Wunsch:** Das Vorschaubild soll immer sichtbar sein.
- **Im Code (Stand `d781fd8`, v0.66):** Auf breiten Bildschirmen bleibt die Vorschau beim Scrollen stehen (`.chrStage` mit `position:sticky`, `prototype/src/shell.html:245`). Bis 600 px Breite wird genau das abgeschaltet (`:247`, `position:static`).
- **Idee:** Am Handy eine kleinere Vorschau oben anheften. Die Knöpfe unter dem Bild (Ansicht, Wetter, Würfeln) dürfen wegscrollen, sonst bleibt zu wenig Platz für die Auswahl.

### 15. Charaktereditor am Handy: Schließen und Speichern unklar (Verbesserung, Editor, nur Handy)
- **Beobachtung:** Es ist immer noch nicht eindeutig, wie man schließt, wie man speichert und dass Schließen gleich Speichern ist. Schließen geht nur über das kleine X, besonders weiter unten im Editor fällt das auf.
- **Wunsch:** Schließen und Speichern eindeutig erkennbar machen, auch wenn man weiter unten ist.
- **Im Code (Stand `d781fd8`, v0.66):** Änderungen werden mit `keep()` laufend übernommen, nicht erst beim Schließen (`chrEdit` in `83-cozy.js`). Der Hinweis „wird von selbst gespeichert“ steht schon da, aber nur klein über der Überschrift ganz oben. Einen Knopf „Fertig“ gibt es im Editor nicht.
- **Idee:** Ein Knopf „Fertig“, der unten am Rand immer sichtbar bleibt, dazu ein kurzer Hinweis wie „Änderungen sind gespeichert“. Bei den Wunschgemüsen gibt es den Knopf „Fertig“ seit v0.63 schon.

### 16. Gartenwechsel: unklar, ob die anderen Gärten weiterlaufen (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung:** Es ist nicht eindeutig, ob das Spiel in einem Garten weiterläuft, wenn man den Garten wechselt und woanders unterwegs ist.
- **Im Code (Stand `d781fd8`, v0.66):** Beim Wechsel wird der Garten gespeichert. Beim Zurückkommen holt er die vergangene Zeit im zuletzt gewählten Tempo nach, aber nur bis zu einer Obergrenze (7 Gartentage, im Planen-Modus 120) und höchstens bis zum Jahresende. War er pausiert, bleibt er stehen. Mit echtem Kalender gilt das heutige Datum. Ab zwei vergangenen Tagen kommt der Bericht „Während du weg warst“ (`load` in `50-zustand.js`, `showAway` in `90-zeit.js`).
- **Idee:** Beim Wechseln auf der Weltkarte kurz sagen, was mit dem jetzigen Garten passiert, und je Garten den Stand zeigen, zum Beispiel „läuft weiter“ oder „pausiert“.
- **Zu entscheiden:** Ob andere Gärten überhaupt weiterlaufen sollen oder besser stehen bleiben, bis man zurückkommt.

### 17. Menüs am Handy: Schließen und Speichern unklar (Verbesserung, Bedienung, nur Handy, alle Fenster)
- **Beobachtung:** Das X steht oben und verschwindet beim Scrollen. Außerdem ist nicht klar, ob X heißt, dass alles übernommen wird (tatsächlich ist es so). Am Desktop klickt man einfach neben das Menü, dann ist es zu und gespeichert. Am Handy ist nicht eindeutig, wie man herauskommt und ob gespeichert wird.
- **Wunsch:** Am Handy soll eindeutig sein, wie man ein Menü verlässt und dass gespeichert wird.
- **Im Code (Stand `d781fd8`, v0.66):** Alle Fenster nutzen dieselbe Funktion (`modal` und `dlgHead` in `88-sammeln.js`). Die Kopfzeile mit dem X scrollt mit dem Inhalt weg. Ein Tipp daneben schließt auch am Handy, dort ist neben dem Fenster aber nur wenig Platz (Rand 12 px links und rechts, Höhe bis 84 %).
- **Idee:** An dieser einen Stelle lösen: Kopfzeile mit Titel und X oben anheften, und in Fenstern mit Einstellungen unten ein fester Knopf „Fertig“. Ein fester Knopf am unteren Rand ist im Stil schon vorgesehen (`prototype/src/shell.html:733`). Fenster, in denen erst ein Knopf etwas auslöst (zum Beispiel Bauen oder Pflanzen), sollten kein „Gespeichert“ versprechen.
- **Zu entscheiden:** `docs/stil/meldungen.md` verbietet bisher einen zusätzlichen Knopf „Fertig“, der nur schließt. Entweder die Regel für das Handy ändern (Punkte 15 und 17) oder nur X und Hinweis anheften.
- **Verwandt:** Punkt 15 ist derselbe Fall im Charaktereditor. Am besten zusammen lösen.

### 18. Zu viel Text auf einmal, Wichtiges und Unwichtiges nicht zu unterscheiden (Verbesserung, Meldungen)
- **Beobachtung:** Oft steht viel Text gleichzeitig auf dem Bildschirm, und Nachrichten kommen schnell hintereinander. Man hat das Gefühl, etwas zu verpassen, etwas nicht gemacht zu haben oder reagieren zu müssen. Man erkennt nicht, welche Nachricht etwas von einem will und welche nur Information oder Deko ist.
- **Wunsch:** Diese Arten von Nachrichten deutlicher unterscheiden.
- **Im Code (Stand `d781fd8`, v0.66):** Es gibt drei Formen, Meldung, Karte und Fenster (`docs/stil/meldungen.md`), dazu die Sprechblase der Figur. Sie sind nach Auslöser und Verhalten getrennt, nicht danach, ob man handeln muss. Meldungen, Karten und Leisten haben bewusst denselben hellen Papiergrund. Stauen sich Meldungen, werden sie sogar kürzer gezeigt: Eine einzelne steht 3,6 Sekunden, bei Andrang kann schon nach etwa 1,7 Sekunden die nächste kommen (`toast` in `88-sammeln.js:66`). Das passt zum Gefühl, etwas zu verpassen.
- **Idee:** Drei klar erkennbare Stufen: „Du kannst etwas tun“ (mit Knopf, bleibt stehen), „Zur Information“ (ruhig, verschwindet von selbst) und „Nur Stimmung“ (Sprechblase, klein). Mehr Abstand zwischen Meldungen, nicht mehrere Texte zugleich, und eine Stelle, an der man Verpasstes nachlesen kann.
- **Später im Test bestätigt:** Die Trennung zwischen Statusmeldungen und klickbaren Aufgaben ist nicht klar. Das wird noch wichtiger, wenn „Aufgaben heute“ nach oben zu den Meldungen wandert (Punkt 50).
- **Noch offen:** Bei welchen Nachrichten es besonders aufgefallen ist.

### 19. Planen: Ansicht „Gesundheit“ zeigt keinen erkennbaren Zustand (Verbesserung, Bedienung, Planen-Modus)
- **Beobachtung:** Wer im Planen-Modus „Gesundheit“ einschaltet, sieht eine Leiste, die wie ein Slider aussieht. Darauf stehen „gesund“, „leicht“ und die schlechteste Stufe, aber nicht, wo der Garten gerade liegt. Unklar ist auch, was die Farben bedeuten („braun ist wahrscheinlich schlecht?“) und dass der Zustand über Farbe gezeigt wird.
- **Wunsch:** Den aktuellen Zustand klar erkennen und die Farben verstehen.
- **Im Code (Stand `d781fd8`, v0.66):** Die Leiste ist nur eine Farblegende ohne Markierung für den aktuellen Wert. Beschriftet ist sie mit „Krautfäule und Schneckenfraß“ und „gesund, leicht, stark“ (`LEG` in `80-panel.js`). Der Zustand steckt in der Farbe der Felder: Beim Einschalten färbt sich der Boden jedes Feldes danach (`60-szene.js:310`). Ist alles gesund, haben alle Felder dieselbe Farbe, dann fällt nichts auf. Gezählt werden nur Krautfäule und Schneckenfraß, nicht etwa Durst oder Blattläuse, obwohl der Name mehr verspricht. Eine Karte „Gesundheit“ mit Werten in Worten gibt es im Panel (`healthCard`).
- **Idee:** Zustand in Worten dazuschreiben, zum Beispiel „Alles gesund“ oder „2 Felder befallen“, und die betroffenen Felder im Garten markieren. An der Legende sagen, dass die Farbe der Felder gemeint ist, und den aktuellen Wert mit einem Zeiger zeigen.
- **Verwandt:** „Boden“ und „Wasser“ nutzen dieselbe Leiste und haben vermutlich dasselbe Problem.

### 20. Leiste unten reagiert unzuverlässig auf Wischen und Tippen (Fehler, Bedienung, Handy)
- **Beobachtung:** Die Leiste unten hoch und runter zu wischen reagiert nicht besonders zuverlässig. Beim Antippen und beim Wischen ist unklar, was passiert.
- **Im Code (Stand `d781fd8`, v0.66; mögliche Ursachen):** Alles steckt in `69-leiste-info.js:21` bis `:23`.
  - Die Leiste folgt dem Finger nicht. Erst beim Loslassen wird entschieden, und erst ab 24 px Weg zählt es als Wischen, sonst als Tippen.
  - Wischen geht nur auf dem schmalen Griff. Die Reiter liegen 18 px darüber (`prototype/src/shell.html:672`), vom 44 px hohen Griff bleiben also etwa 26 px. Wischen auf den Reitern oder dem Inhalt bewegt die Leiste nicht.
  - Es gibt drei Höhen (zu, halb, ganz). Wischen geht eine Stufe weiter, Tippen springt dagegen zwischen halb und ganz und öffnet eine geschlossene Leiste gleich ganz. Schließen geht nur durch Wischen.
  - Bricht das Handy die Berührung ab, wird das nicht behandelt (kein `pointercancel`).
- **Idee:** Die Leiste beim Ziehen mit dem Finger mitlaufen und an der nächsten Höhe einrasten lassen, auch die Zeile mit den Reitern als Griff nutzen, und Tippen und Wischen dieselben Stufen gehen lassen.

### 21. Sprechblasen verdecken, was man antippen will (Fehler, Bedienung, Handy)
- **Beobachtung:** Sprechblasen und ähnliche Texte verdecken manchmal das, was man antippen will. Beispiel Gießen: Die Figur sagte etwas, und danach ließ sich das Beet nicht anklicken. Herausgezoomt sind die Blasen am Handy sehr groß im Verhältnis zum Garten.
- **Wunsch:** Sprechblasen hängen nicht mehr am Sprecher, sondern weichen absichtlich aus: in die freie Fläche oberhalb des Gartens, sodass sie nichts vom Garten verdecken.
- **Im Code (Stand `d781fd8`, v0.66):** Die Größe der Sprechblase hängt nicht vom Zoom ab, sie ist am Handy fest bis 190 px breit (`prototype/src/shell.html:474`). Laut Code geht ein Tipp durch die Blase hindurch (`pointer-events:none`, `:286`). Dass das Beet nicht reagierte, ist damit nicht erklärt und muss am Handy nachgestellt werden. Möglich ist, dass man das Beet unter der Blase nicht mehr sah und danebentippte, oder dass etwas anderes davor lag, zum Beispiel eine Meldung mit Knopf, die Tipps abfängt (`#toast.act`, `:417`).
- **Idee (ergänzend):** Solange man ein Beet wählen soll, etwa mit der Gießkanne, keine Blase über den Beeten zeigen.
- **Verwandt:** Punkt 18 (zu viel Text auf einmal).
- **Zu bedenken:** Ohne Verbindung zum Sprecher muss erkennbar bleiben, wer spricht, denn auch Nachbarn haben Sprechblasen (`85z4-nachbarn.js`). Ein kleines Gesicht oder der Name in der Blase könnte reichen. Oben erscheinen am Handy auch die Meldungen, beide dürfen sich nicht überdecken. Hineingezoomt gibt es oft keine freie Fläche, dafür braucht es eine eigene Regel.

### 22. Nistkasten aufhängen führt plötzlich in ein Beet (Fehler, Handy)
- **Beobachtung:** Bei „Nistkasten aufhängen“ landete die Ansicht plötzlich in einem Beet. Es ist unklar, warum das passiert und was der Nistkasten mit dem Beet zu tun hat.
- **Erwartet:** Die Ansicht bleibt im Garten oder zeigt den Baum, an dem der Kasten hängt.
- **Im Code (Stand `d781fd8`, v0.66):** Keiner der gelesenen Wege zum Aufhängen (Bauen-Menü `85k-mehr.js:26`, Aufgabe `czRun` in `83-cozy.js`, Baum-Panel `81-baum-panel.js:196`) öffnet absichtlich ein Beet. Die Ursache ist offen und muss am Handy nachgestellt werden. Zu prüfen wäre, ob nach dem Verschwinden der Aufgabe oder des Fensters der Tipp auf dem landet, was darunter liegt.
- **Noch offen:** Über welchen Knopf der Nistkasten aufgehängt wurde (Aufgabe, Bauen-Menü oder am Baum).

### 23. Rauchen als Idle-Animation (Verbesserung, neue Funktion, Figur)
- **Wunsch:** Als Option soll die Figur im Leerlauf rauchen können: eine Zigarette oder einen Joint (Cannabis-Zigarette).
- **Im Code (Stand `d781fd8`, v0.66):** Es gibt schon Pausen, in denen sich die Figur hinsetzt, isst und trinkt (`91b-rast.js`, Inhalt je Region in `REG.pause`). Dort würde es am ehesten hineinpassen.
- **Zu bedenken:** Als Einstellung, die ab Werk aus ist, denn Rauchen und Cannabis können die Altersfreigabe beeinflussen, falls das Spiel einmal in einem Store erscheint. Außerdem gilt im Projekt die Regel, dass Ort und Jahr bestimmen, was vorkommt.

### 24. Weniger Text ab Werk, mehr Informationen nur auf Wunsch (Verbesserung, Grundsatz für die ganze Oberfläche)
- **Wunsch:** Ausgangspunkt ist eine sehr einfache Oberfläche mit wenig Text und eindeutigen Aktionen. Zusätzliche Informationen blendet man sich selbst ein, zum Beispiel über ein Dropdown. Sie sollen entdeckbar sein, aber nicht von selbst erscheinen.
- **Im Code (Stand `d781fd8`, v0.66):** Ansätze gibt es schon: Die Lupe (`czLupe`, `83-cozy.js:100`) schaltet Zahlen und Erklärungen ein, und an Aufgaben öffnet ein „?“ die Begründung (`czWhy`, `85-spass.js:47`). Aufklappbare Abschnitte (`<details>`) kommen nur an zwei Stellen vor (`69-leiste-info.js`, `82c-planen.js`).
- **Idee:** Einen festen Aufbau für alle Karten, Menüs und Fenster: ein kurzer Satz, eine klare Aktion, darunter eingeklappt „Mehr dazu“. Überall dasselbe Zeichen verwenden, damit man es einmal lernt. Mit den textreichsten Fenstern anfangen.
- **Verwandt:** Punkt 18 (zu viel Text auf einmal) und Punkt 21 (Sprechblasen). Dieser Punkt ist der gemeinsame Grundsatz dahinter, am besten zuerst entscheiden.

### 25. Das ganze Spiel einmal nach UX-Prinzipien durchgehen (Plan für die Zukunft)
- **Wunsch:** Einmal mit allen UX-Prinzipien durchs ganze Spiel gehen. Die mentale (kognitive) Belastung soll so gering wie möglich sein, das Spiel so intuitiv wie möglich, mit möglichst wenigen Reibungspunkten für die Nutzer:innen.
- **Idee:** Als eigene Etappe planen, getrennt für Handy und Computer. Je Bildschirm festhalten: Was will man hier tun, wie viele Schritte braucht es, was lenkt ab, was ist unklar? Vorlage sind die Punkte aus diesem Test, vor allem 9, 13, 15, 17, 18, 19, 20, 21 und 24. Danach mit neuen Spieler:innen prüfen.
- **Zu bedenken:** Einige Regeln in `docs/stil/` widersprechen den Wünschen aus dem Test, zum Beispiel „kein Knopf Fertig“ (Punkt 17). Die Regeln gehören mit auf den Prüfstand.

### 26. Tutorial, bei dem Knöpfe und Komplexität nach und nach dazukommen (Verbesserung, Einstieg)
- **Gewicht:** Der Einstieg wurde im Test als extrem wichtig bezeichnet.
- **Beobachtung:** Am Anfang gibt es zu viele Möglichkeiten und Informationen auf einmal. Man weiß nicht, wo, wie und was, und dann kommen noch Meldungen wie „mach dies, du kannst das machen“. Das ist zu viel Auswahl und kann leicht überfordern.
- **Ziel:** Der Anfang soll so einladend und intuitiv wie möglich sein. Die vielen Möglichkeiten dürfen später bleiben, weil man sie dann durch das Spielen lernt.
- **Dazu bestätigt:** Mit einem einfacheren Anfang zum Mitlernen, bei dem Dinge erst nach und nach dazukommen, sind die vielen Optionen eine Stärke. Auch wer sich schon sicher fühlt, kann dann noch Neues entdecken.
- **Wunsch:** Das Tutorial zeigt nicht nur Dinge, sondern Knöpfe kommen erst mit der Zeit dazu. Die Komplexität des Spiels nimmt also wirklich langsam zu. Wer kein Tutorial will, sagt das am Anfang und springt ins kalte Wasser. Wer es macht, wird an die Hand genommen und kann erst einmal nichts falsch machen. Der Planen-Modus, der komplexeste, ist vielleicht nicht von Anfang an verfügbar.
- **Im Code (Stand `d781fd8`, v0.66):** Das Freischalten je Schritt gibt es schon (`85j-tutorial.js`, Verzeichnis `KENN` in `12b-kennung.js`). Drei Unterschiede zum Wunsch:
  - Gesperrte Knöpfe sind meist nicht weg, sondern stehen blass da und melden beim Antippen „Das kommt im Tutorial“ (`shell.html:126`). Ganz ausgeblendet werden nur einige, zum Beispiel Werkzeuge am Handy (`:478`).
  - Das Tutorial hat höchstens acht Schritte. Danach ist auf einmal alles frei, auch Planen.
  - Einzelne Themen kommen später als einmalige Karte (`85z-einmal.js`), das betrifft aber Hinweise, nicht die Knöpfe.
- **Idee (Anfang):** Zu jedem Zeitpunkt nur einen klaren nächsten Schritt zeigen. Solange er offen ist, keine weiteren Vorschläge oder Hinweise.
- **Idee:** Noch nicht Freigeschaltetes ganz weglassen. Nach dem Tutorial weiter in Stufen freischalten, zum Beispiel je Jahreszeit oder erreichtem Ziel, und jede neue Funktion kurz vorstellen. Planen erst nach dem ersten Gartenjahr oder auf ausdrücklichen Wunsch. In den Einstellungen „Alles freischalten“ anbieten.
- **Zu entscheiden:** Was „nichts falsch machen“ heißt, zum Beispiel dass am Anfang keine Pflanze eingeht. Und wann genau Planen dazukommt.
- **Verwandt:** Punkt 13 (Modus-Umschalter: hat am Anfang dann weniger Stufen), Punkte 24 und 25.

### 27. Unentdeckte Funktionen später von selbst vorstellen (Verbesserung, Einstieg)
- **Beobachtung:** Die Testperson hat den Schuppen („Scheune“) noch nie angeklickt und weiß gar nicht, was man dort alles machen kann.
- **Wunsch:** Nach einer Weile Bescheid sagen, dass es solche Möglichkeiten gibt. Weitere Gärten sollen ebenfalls erst später als Funktion dazukommen, zum Beispiel „Starte jetzt deinen weiteren Garten in Japan“, damit man überhaupt davon erfährt.
- **Im Code (Stand `d781fd8`, v0.66):** Dafür gibt es schon einmalige Karten (`EINMAL` in `85z-einmal.js`).
  - Weitere Gärten: Eine Karte „Es gibt mehr als einen Garten“ kommt nach der ersten eigenen Ernte, frühestens 21 Gartentage nach dem Start.
  - Schuppen: Dafür fehlt eine Karte. Nur Regionen ohne Schuppen haben eine, für die rote Werkzeugkiste.
  - Einschränkungen: Die Karten kommen nur in neuen Spielen, nicht beim Zuschauen oder im Planen-Modus, nur einmal, und schließen sich nach 45 Sekunden von selbst. Wer sie verpasst, sieht sie nicht wieder.
- **Idee:** Eine Karte für den Schuppen ergänzen, wenn man ihn nach einigen Tagen noch nie angetippt hat. Verpasste Hinweise an einer Stelle nachlesbar machen, zum Beispiel „Noch nicht entdeckt“ im Gartenbuch. Den zweiten Garten als eigenen Meilenstein feiern, etwa nach dem ersten Gartenjahr.
- **Zu bedenken:** Nicht noch mehr Text auf einmal (Punkte 18 und 24), also höchstens ein Hinweis zur selben Zeit und selten.
- **Verwandt:** Punkt 26 (Komplexität nach und nach), Punkt 9 (Bauen-Menü direkt erreichbar), Punkt 6 aus dem ersten Test (Werkzeugkiste).

### 28. Grundsatzproblem: sehr viele Funktionen, aber unklar, wie man sie entdeckt (Grundsatz, ganzes Spiel)
- **Beobachtung:** Es gibt wahnsinnig viele Funktionen. Wie sie entdeckt werden, ist vielleicht ein grundsätzliches Problem. Beispiel: Die Rezepte wurden im Test nur zufällig entdeckt. Ein Walkthrough durch alles würde ewig dauern, eine Lösung dafür ist noch offen.
- **Einordnung:** Das ist die gemeinsame Ursache hinter mehreren Einzelpunkten: 6 und 9 (Zugang zum Bauen), 12 (Antippen ohne Reaktion), 16 (Gartenwechsel), 26 (Freischalten) und 27 (unentdeckter Schuppen). Einzeln gelöst entstehen leicht noch mehr Hinweise und damit mehr Text (Punkte 18 und 24).
- **Idee:** Vor den Einzelpunkten einmal alle Funktionen auflisten und für jede festlegen: Wie wichtig ist sie, wann soll man sie kennenlernen, und wodurch (von selbst sichtbar, beim Antippen, durch eine Aufgabe oder ein Ziel, durch einen Hinweis)? Selten Genutztes zusammenlegen, tiefer einordnen oder weglassen. Statt eines langen Walkthroughs nur den Kern erklären (säen, gießen, ernten) und alles andere erst zeigen, wenn es gerade passt, zum Beispiel die Rezepte direkt bei der ersten Ernte mit den passenden Zutaten.
- **Reihenfolge:** Zusammen mit Punkt 25 (UX-Durchgang) zuerst angehen, danach 24, 26 und 27.

### 29. Es fehlt eine motivierende Spielmechanik (offene Grundsatzfrage, ganzes Spiel)
- **Beobachtung:** Irgendwie fehlt eine motivierende Spielmechanik. Es ist nicht klar, wofür man das alles macht, außer zum Spaß.
- **Wunsch:** Irgendein Feedback von Fortschritt, das nicht Geld sein muss. Man soll sehen, dass die ganze Mühe nicht umsonst ist.
- **Rahmen:** Dass es kein Geld gibt, war eine bewusste Entscheidung.
- **Stand:** Noch keine Antwort, darüber muss erst nachgedacht werden. Nicht ohne Entscheidung umsetzen.
- **Im Code (Stand `d781fd8`, v0.66):** Es gibt schon Ziele, Kapitel, Rezepte, Samensammlung und Vogelbuch. Belohnungen sind laut `docs/modell.md` kosmetisch, etwa Hüte und Deko. In New York kann man Ernte an Nachbarn verschenken, dort bekommt sie also schon einen Zweck.
- **Weitergedacht im Test:** Motivation ist ein toller Garten, viel ernten und Rezepte machen. Aber woran misst man das, wo sind die Grenzen und wie erreicht oder überwindet man sie? Andere Spiele haben dafür Punkte (Candy Crush) oder etwas, das man zum Bauen braucht (SimCity). Eine Begrenzung kann motivieren, sie zu überwinden. Es soll trotzdem kein kapitalistisches Spiel werden. Der Vorschlag dazu steht in Punkt 46.
- **Kleiner erster Schritt (Vorschlag):** Vorhandenen Fortschritt sichtbar machen, bevor eine neue Mechanik entsteht, zum Beispiel ein Vorher-Nachher-Bild des Gartens, „so viel mehr als letztes Jahr“, neu eingezogene Tiere und ein Regal, das sich mit Vorräten füllt.
- **Denkrichtungen (Vorschläge, alle ohne Geld):**
  - **Für jemanden gärtnern:** Nachbarn, Familie oder ein Dorffest wünschen sich etwas, und Beziehungen wachsen dadurch. New York wäre der Ansatz zum Ausbauen.
  - **Einen Ort wieder lebendig machen:** Der Garten beginnt karg, und Tiere, Boden und Vielfalt kehren sichtbar zurück.
  - **Die Funktionen selbst als Belohnung:** Ziele schalten Funktionen, Pflanzen und neue Gärten frei. Das würde zugleich die Punkte 26 bis 28 lösen.
  - **Eine Geschichte über die Regionen:** Jeder Garten trägt etwas bei, zum Beispiel Saatgut für eine gemeinsame Sammlung.
- **Zu entscheiden:** Soll das Spiel ein klares Ziel haben oder ein ruhiger Ort ohne Druck bleiben? Davon hängt ab, wie stark die Mechanik ziehen darf.

### 30. Übersicht über Ernte und Bestand fehlt auf den ersten Blick (Verbesserung, Bedienung und Fortschritt)
- **Beobachtung:** Eine Übersicht über die Ernte und den Bestand ist nicht auf den ersten Blick zu finden.
- **Wunsch:** Eine Zusammenfassung des Gartens, eine Art Dashboard: Was hast du, was kannst du, was wurde gemacht? Zum Beispiel „3 Hühner, 100 Eier“ und wie viel Salat. Sie öffnet sich, wenn man oben auf den Gartennamen („Mein Stückle“) tippt, und zeigt dann den Bestand als Liste.
- **Im Code (Stand `d781fd8`, v0.66):** Vieles davon gibt es, aber versteckt. Das Fenster „Vorratskorb und Rezepte“ zeigt Ernte je Gemüse, Rekorde, Haltbargemachtes und Tierprodukte (`czColl` in `85-spass.js:267`). Der Korb-Knopf im Garten, der dorthin führte, ist ausgeblendet; sein Inhalt soll laut Kommentar im Reiter „Bücher“ stehen (`prototype/src/shell.html:613`). Ein Tipp auf den Gartennamen öffnet schon ein Fenster „Dein Garten“, darin stehen aber nur Name, Ort, Beete und Fläche (`gartenDialog` in `85n-weltkarte.js`).
- **Idee:** Dieses Fenster „Dein Garten“ zur Übersicht ausbauen: oben Bestand (Gemüse, Eier, Haltbares) und Tiere, darunter was dieses Jahr geschafft wurde. Name und Größe ändern rücken nach unten.
- **Verwandt:** Punkt 29. Der Bestand ist zugleich das gewünschte Feedback von Fortschritt.

### 31. Haltbar machen: nicht erkennbar, ob der Knopf etwas getan hat (Fehler, Rückmeldung, Handy)
- **Beobachtung:** Beim Haltbarmachen war nach dem Drücken nicht erkennbar, ob etwas haltbar gemacht wurde oder ob es nicht ging. Es sah aus, als sei nichts passiert.
- **Erwartet:** Eine eindeutige Antwort: was haltbar gemacht wurde und wann es fertig ist, oder warum es gerade nicht geht.
- **Im Code (Stand `d781fd8`, v0.66; mögliche Ursachen):** Alles in `haltDialog` in `85s-haltbar.js`.
  - Geht es nicht (falsche Jahreszeit, zu wenig Ernte im Korb, kein Platz), ist der Knopf nur blass und reagiert gar nicht. Der Grund steht klein am Ende des Textes auf der Karte.
  - Geht es, schließt sich das Fenster und es kommt nur eine kurze Meldung („… trocknet jetzt“). Fertig ist es oft erst nach Tagen.
- **Idee:** Gesperrte Knöpfe beim Antippen den Grund sagen lassen, zum Beispiel „Dir fehlen noch 0,5 kg Tomaten“. Bei Erfolg das Fenster offen lassen und oben zeigen, was gerade läuft und wie lange noch.
- **Noch offen:** Was genau haltbar gemacht werden sollte und in welcher Region.

### 32. Haus-Knopf soll zum Ausgangspunkt zurückführen, nicht nur die Ansicht ändern (Verbesserung, Bedienung, Handy)
- **Beobachtung:** Der Haus-Knopf ändert nur die Ansicht. Hat man sich in den Unterauswahlen verlaufen, hilft er nicht zurück.
- **Wunsch:** Ein Druck auf das Haus führt immer zur Basis zurück, also zum Ausgangspunkt des Menüs.
- **Im Code (Stand `7daffdb`, v0.67):** Der Knopf ruft nur `goGarden(true)` auf (`83-cozy.js:411`, `70-kamera.js:57`). Das zeigt den ganzen Garten und verlässt Beet- und Baumansicht. Der gewählte Reiter unten bleibt, wie er war, ebenso ein ausgewähltes Werkzeug. Offene Fenster liegen über dem Knopf, dort ist er also gar nicht erreichbar.
- **Idee:** Der Haus-Knopf setzt alles zurück: ganzer Garten, Reiter „Heute“, Leiste in normaler Höhe, kleine Menüs zu, Werkzeug und Platzwahl aus. In Fenstern mit mehreren Ebenen zusätzlich „‹ Zurück“ anbieten, damit man eine Ebene zurück kann, ohne alles zu schließen.
- **Zu bedenken:** Wer nur die Ansicht zurücksetzen will, verliert dabei das gewählte Werkzeug. Beim Platzieren von etwas sollte klar sein, dass abgebrochen wird.
- **Verwandt:** Punkt 17 (Menüs schließen), Punkt 20 (Leiste unten).

### 33. Hund Wolle zeigt im Planen-Modus keine Reaktion (Verbesserung, Tiere, Handy)
- **Beobachtung:** Im Planen-Modus zeigt der Hund Wolle „kein Gefühl“, also kein sichtbares Zeichen wie ein Herz. Im Test war das nicht ganz eindeutig, zwischendurch klang es so, als käme doch etwas.
- **Wunsch:** Eine sichtbare Reaktion vom Hund.
- **Im Code (Stand `7daffdb`, v0.67):** Beim Streicheln legt sich der Hund auf den Rücken, und Herzen steigen auf (`petDog` und `animDog` in `67-hund.js`). Das läuft nur in Zuschauen, Mithilfe und Gärtnern. Im Planen-Modus wird der Hund gar nicht gezeichnet, dort kann also keine Reaktion erscheinen.
- **Idee:** Tiere auch beim Planen zeigen und reagieren lassen. Falls sie dort absichtlich fehlen, das Streicheln dort nicht anbieten.
- **Verwandt:** Punkt 12 (Tiere reagieren beim Zuschauen).
- **Noch offen:** Wo genau der Hund im Planen-Modus angetippt wurde.

### 34. Erfolgsmeldung nach Ernte und erledigten Aufgaben (Verbesserung, Rückmeldung, Handy)
- **Wunsch:** Wenn man etwas erntet oder eine Aufgabe erledigt, kommt eine Rückmeldung, dass es geschafft ist.
- **Im Code (Stand `7daffdb`, v0.67):** Rückmeldungen gibt es, sie sind aber leise und verteilt.
  - Aufgaben: Die Figur geht hin, sagt etwas und zeigt ein Symbol. Eine Meldung „Erledigt“ war in den gelesenen Stellen nicht zu finden. Im Planen-Modus wird die Aufgabe nur abgehakt.
  - Ernte: Früchte fliegen in den Vorratskorb, dazu ein Klang, falls Geräusche an sind (`flyFruit` und `pling` in `85-spass.js`). Der Korb-Knopf als Ziel ist aber ausgeblendet (`prototype/src/shell.html`, `body.cozy #czKorb`). Die Früchte fliegen dadurch vermutlich in die linke obere Ecke statt in einen Korb. Das sollte geprüft werden.
- **Idee:** Ein einheitliches kleines Erfolgszeichen, zum Beispiel ein Haken mit „+0,8 kg Tomaten“ oder „Beet gegossen“, das kurz am Ort erscheint. Keine zusätzliche Textmeldung, damit Punkt 18 nicht schlimmer wird. Den Korb als sichtbares Ziel zurückholen, das hilft auch Punkt 30.
- **Verwandt:** Punkt 29 (Gefühl von Fortschritt), Punkt 31 (Haltbar machen).

### 35. Weltkarte: Zoomen vergrößert das ganze Browserfenster statt der Karte (Fehler, Weltkarte, Handy)
- **Beobachtung:** Beim Zoomen auf der Weltkarte wurde nicht die Karte größer, sondern das ganze Browserfenster.
- **Erwartet:** Nur die Karte zoomt.
- **Im Code (Stand `7daffdb`, v0.67; wahrscheinliche Ursache):** Die Weltkarte hat keinen eigenen Zoom, sie lässt sich am Handy nur seitlich schieben (`.wkRoll` in `prototype/src/shell.html:589`). Die Zwei-Finger-Geste fängt dort niemand ab, also zoomt der Browser die Seite. Auf der Gartenansicht ist das per `touch-action:none` verhindert (`shell.html:23`).
- **Idee:** Der Karte einen eigenen Zoom mit zwei Fingern geben und das Seitenzoomen nur auf der Karte abschalten. Nicht im ganzen Spiel, sonst können Menschen mit schlechten Augen Texte nicht mehr vergrößern.

### 36. Weltkarte: nicht eindeutig, welche Länder spielbar und welche nur geplant sind (Verbesserung, Weltkarte, Handy)
- **Beobachtung:** Es ist nicht eindeutig, welche Länder wirklich anklickbar sind und welche nicht. Der Unterschied ist nur leicht zu sehen, und die Kennzeichnung „geplant“ ist ein bisschen klein.
- **Wunsch:** Spielbare und geplante Länder deutlich unterschiedlich kennzeichnen.
- **Im Code (Stand `7daffdb`, v0.67):** Beide Arten sind Punkte mit Namen (`weltMapSVG` in `85n-weltkarte.js`). Geplante haben einen etwas kleineren, helleren Punkt und leicht blassere Schrift. Antippen lassen sich alle, bei geplanten kommt nur eine Infokarte ohne Knopf zum Wechseln. „Geplant“ steht in kleiner Schrift dort und in der Legende unter der Karte.
- **Idee:** Spielbare Orte als großes, farbiges Zeichen, zum Beispiel ein kleines Gartenbild. Geplante nur als blasser Punkt mit „bald“ direkt am Namen. So braucht man die Legende nicht.
- **Verwandt:** Punkt 27 (weitere Gärten später vorstellen).

### 37. Kamera soll nicht automatisch heranzoomen und mit der Figur mitlaufen (Verbesserung, Kamera, Handy)
- **Beobachtung:** Beim Holen der Sackkarre lief die Kamera plötzlich mit. Man verliert den Überblick über den ganzen Garten, vor allem am Anfang.
- **Beobachtung:** Es gibt einen Folgen-Knopf, der war aber nicht eindeutig genug. Er war dann auch wieder weg, sodass unklar war, wie man das Folgen ausschaltet.
- **Wunsch:** Kamera und Blickwinkel gehen nicht von allein mit der Figur mit. Die Figur sieht man je nach Zoom trotzdem. Selbst heranzoomen soll weiter möglich sein, und wer will, kann das Folgen einschalten.
- **Wunsch:** Ist die Figur außerhalb des Bildes, zeigt ein Pfeil am Rand in ihre Richtung.
- **Im Code (Stand `7daffdb`, v0.67):**
  - Ist Folgen an, zoomt jeder Auftrag an die Figur heran und die Kamera läuft mit (`figDo` und `camFollow` in `64-figur.js:463-478`). In neuen Spielen ist Folgen aus.
  - „Zuschauen“ schaltet Folgen aber ein, und beim Verlassen wird es dort nicht wieder ausgeschaltet (`91-leben.js:140`). Die Einstellung wird gespeichert. Das ist wahrscheinlich der Grund, warum die Kamera „plötzlich“ mitläuft.
  - Es gibt zwei Knöpfe: „Folgen“ zum Ein- und Ausschalten steckt oben rechts im Auge-Menü. „Zentrieren“ (`#zentr`) erscheint im Garten nur, wenn man die Kamera bei eingeschaltetem Folgen selbst bewegt hat. Er schaltet das Folgen wieder ein, nicht aus, und verschwindet dann.
- **Idee:** Folgen beim Verlassen von „Zuschauen“ auf den vorherigen Stand zurücksetzen. Den Pfeil am Rand zugleich als Knopf nutzen: Ein Tipp bringt die Figur einmal ins Bild, ohne dauerhaft zu folgen.
- **Verwandt:** Punkt 26 (einfacher Einstieg), Punkt 32 (Haus-Knopf zeigt wieder den ganzen Garten).

### 38. New York: Beetbeschriftung rutscht oben aus dem weißen Feld (Fehler, Darstellung, Handy)
- **Beobachtung:** In New York ist eine Beetbeschriftung so lang oder falsch eingestellt, dass der Text schon oberhalb des weißen Feldes anfängt.
- **Nachgestellt (v0.67, simuliertes iPhone 13, eigene Kopie):** Die Beschriftung hat dort zwei Zeilen, zum Beispiel „Tomatoes & basil“ und darunter „Tomaten & Basilikum“. Der Text sitzt zu hoch: oben nur 1 Pixel Abstand zum Rand, unten 8 Pixel. Ein Herausragen war so nicht zu sehen, auf einem echten Handy mit etwas anderer Schrift reicht der eine Pixel aber leicht nicht aus.
- **Ursache im Code:** Es liegt an der Höhe, nicht an der Länge. Text und weißes Feld werden getrennt ausgerichtet (`.bedLbl` und `.bedLbl::before` in `prototype/src/shell.html:690-691`, zweizeilig in Zeile 742).
- **Betrifft auch:** Island, Japan und Ligurien, dort gibt es ebenfalls zweizeilige Beetnamen.
- **Idee:** Das weiße Feld aus der Größe des Textes ableiten, mit gleichem Abstand oben und unten.

### 39. Ausgewähltes deutlich hervorheben, Rest leicht verblassen (Verbesserung, Bedienung und Darstellung, Handy)
- **Beobachtung:** Es ist nicht ganz klar, was gerade ausgewählt ist. Es zoomt etwas heran und der Name steht da, auch bei den Beeten, das reicht aber nicht.
- **Wunsch:** Das Ausgewählte ist hervorgehoben, zum Beispiel indem alles drumherum leicht verblasst. Man soll sicher wissen: Jetzt bin ich bei diesem Baum, jetzt bei diesem Beet.
- **Im Code (Stand `7daffdb`, v0.67):** Genau das gibt es schon, aber nur im Planen-Modus. Ist dort ein Beet oder ein Baum gewählt, werden die anderen Beete, Bäume und einige Dinge wie Kompost, Tonne und Schuppen auf 55 % Deckkraft verblasst (`selTarget` und `updFade` in `60-szene.js:440-455`, Wert `SELDIM`). In Zuschauen, Mithilfe und Gärtnern ist es ausdrücklich abgeschaltet (`isCozy() ? null`). Dort verblasst höchstens, was das gewählte Beet verdeckt.
- **Idee:** Das vorhandene Verblassen auch in den anderen Modi einschalten, wenn man selbst etwas auswählt.
- **Zu bedenken:** Figur und Tiere sollten nicht verblassen. Solange die Figur von allein arbeitet, sollte nichts blass werden, sonst flackert der Garten. Warum es dort abgeschaltet ist, steht nicht im Code, das vorher klären.
- **Verwandt:** Punkt 12 (Antippen beim Zuschauen), Punkt 32 (Haus-Knopf hebt die Auswahl auf), Punkt 37 (Kamera).

### 40. Handy: Menü braucht viel Platz, das Spiel verschwindet schnell (Verbesserung, Aufteilung, nur Handy)
- **Beobachtung:** Der Spielbildschirm ist auf dem Handy ohnehin recht klein. Das Spielmenü braucht viel Platz, und der Garten verschwindet dann oft schnell.
- **Wunsch:** Garten und Menü besser verbinden, sodass man immer die Übersicht behält.
- **Im Code (Stand `7daffdb`, v0.67):**
  - Die Leiste unten hat drei Stellungen: halb (Start), ganz offen und eingeklappt (`69-leiste-info.js:7-25`). Auf einem simulierten iPhone 13 nahm sie halb offen zusammen mit der Modusleiste rund 43 % der Höhe ein. Ganz offen kann allein die Leiste bis zu 56 % einnehmen.
  - Ein Tipp auf die eingeklappte Leiste öffnet sie gleich ganz statt halb.
  - Tippt man bei eingeklappter Leiste ein Beet oder einen Baum an, geht sie von selbst wieder halb auf (`sheetOpen`).
  - Dazu kommen Knöpfe, Karten und Hinweise über dem Garten. Viele Dialoge öffnen als Fenster über dem Garten.
- **Idee:** Die Leiste standardmäßig klein halten und nur den nächsten Schritt zeigen, eine Zeile hoch. Nach dem Antippen eines Beets oder Baums nur zwei bis drei passende Knöpfe direkt daran zeigen, alles Weitere auf Wunsch. Ein Tipp auf die eingeklappte Leiste öffnet sie nur halb.
- **Idee:** Bei offener Leiste den Garten so verschieben, dass das Ausgewählte im freien Teil sichtbar bleibt.
- **Verwandt:** Punkt 13 (Modus-Umschalter ohne eigene Zeile spart Höhe), Punkt 17 (Menüs), Punkt 20 (Leiste reagiert unzuverlässig), Punkt 21 (Sprechblasen), Punkt 24 (weniger Text), Punkt 39 (Auswahl hervorheben).

### 41. Gartenwechsel: eigene Gärten zuerst zeigen und mit einem Tipp wechseln (Verbesserung, Weltkarte, Handy)
- **Beobachtung:** Es war nicht sofort klar, wie man zum anderen Garten wechselt. „Meine Gärten“ ist nur ein Knopf auf der Weltkarte.
- **Wunsch:** Die eigenen Gärten stehen gleich als Liste da. Wählt man dort einen aus, wechselt man direkt. So wenige Schritte wie möglich.
- **Im Code (Stand `7daffdb`, v0.67):** Heute sind es fünf Tipps: Gartenname, „Weltkarte“, „Meine Gärten“, Garten antippen, „Nach … wechseln“. In der Liste steht zwar „Öffnen“, der Tipp zeigt aber nur die Infokarte auf der Weltkarte (`weltDialog` in `85n-weltkarte.js`).
- **Idee:** Gespeicherte Gärten schon im Fenster hinter dem Gartennamen auflisten, „Öffnen“ wechselt sofort. Dann sind es zwei Tipps.
- **Verwandt:** Punkt 16 (läuft der andere Garten weiter?), Punkt 30 (Übersicht hinter dem Gartennamen), Punkt 36.

### 42. „Meine Gärten“: Wort „Aktiv“ ist missverständlich (Fehler oder Verbesserung, Weltkarte, Handy)
- **Beobachtung:** Andere Gärten wirkten in der Liste aktiv, Süddeutschland aber nicht, obwohl dort angefangen wurde. Unklar, warum.
- **Im Code (Stand `7daffdb`, v0.67):** „Aktiv“ heißt dort nur „gerade geöffnet“, das kann immer nur ein Garten sein. Gespeicherte Gärten tragen „Öffnen“ und die Zeile „Gespeichert · Jahr …“, nie gestartete „Noch nicht gestartet“ (`weltGardenMeta` und `mineCards` in `85n-weltkarte.js`).
- **Idee:** „Du bist hier“ statt „Aktiv“. Angefangene Gärten und noch nicht begonnene Regionen in zwei Gruppen trennen.
- **Noch offen:** Was genau bei Süddeutschland stand. „Noch nicht gestartet“ wäre ein echter Fehler, dann wäre der Spielstand nicht gefunden worden. Nicht nachgestellt.

### 43. Mit der Ernte etwas anfangen: teilen, tauschen, Gemeinschaft (Verbesserung, neue Spielmechanik)
- **Beobachtung:** Im Vorrat liegen 261 Eier, und es ist unklar, was man damit machen kann. Im Moment hortet man die Ernte nur. Einkochen geht, aber auch da ist unklar, wofür.
- **Ideen aus dem Test:**
  - Spenden oder eine Zu-verschenken-Kiste.
  - Tauschen mit Nachbarn: Eier geben und vom Nachbarn, der Handwerker ist, einen Tisch bekommen. Selbst bauen geht weiterhin.
  - Eine Gemeinschaft oder ein Kollektiv, das sich mit einem eigenen Hof selbst versorgt. Passt am ehesten zu New York mit den Nachbarschaftsgärten.
- **Rahmen:** Kein Geld und kein Verkaufen.
- **Im Code (Stand `7daffdb`, v0.67):**
  - New York hat schon Nachbarn mit Wünschen, die sich für Geschenke bedanken, etwa mit Baumaterial, Samen oder Hilfe (`28t-nachbarn.js`, `85z4-nachbarn.js`). Die anderen vier Regionen haben das nicht. Gewünscht werden nur Pflanzen, keine Eier.
  - Eier zählen als Zutat für einige Rezepte und für ein Ziel bei 100 Eiern.
- **Idee:** Die Nachbarn aus New York auf alle Regionen ausweiten, Eier, Honig und Eingemachtes als Geschenk zulassen und als Dank auch Möbel geben.
- **Verwandt:** Punkt 29 (Motivation), Punkt 30 (Bestand), Punkt 31 (Haltbar machen).

### 44. Selbstversorgung als mögliches Ziel (Verbesserung, neue Spielmechanik)
- **Beobachtung:** Es fehlt ein Anreiz, warum man gerade Endivie oder Tomate anpflanzen soll und was einem 40 Tonnen Spinat bringen.
- **Idee aus dem Test:** Die Figur soll sich aus dem Garten selbst versorgen können. Dann weiß man zum Beispiel: Ich habe 261 Eier, jetzt brauche ich noch Salat. Das schafft einen Grund für Vielfalt.
- **Idee (von mir):** Eine Anzeige „So bunt war der Speiseplan diese Woche“ statt Hunger. So belohnt sie Abwechslung, und niemand kann verlieren, wenn etwas fehlt.
- **Zu entscheiden:** Ob ein Mangel Folgen haben darf. Das würde das ruhige Spiel verändern.
- **Verwandt:** Punkt 29 (dort als offene Frage nach dem Ziel des Spiels).

### 45. Rezepte: alle sammeln und wirklich nachkochbar machen (Verbesserung, Rezepte)
- **Ideen aus dem Test:**
  - Ein Ziel „alle Rezepte gekocht“, 100 %. Dass die Rezepte regional sind, kam sehr gut an.
  - Jedes Rezept lässt sich als echtes Rezept aufrufen, das man zu Hause kochen könnte. Nur als Zusatzinformation, die erst einmal eingeklappt ist.
- **Im Code (Stand `7daffdb`, v0.67):** Jede Region hat eigene Rezepte (Süddeutschland die Standardliste in `85-spass.js`, sonst `recipes` im Regionspaket). Ein Rezept wird freigeschaltet, sobald genug geerntet wurde, gekocht wird nicht und es verbraucht nichts. Gespeichert sind nur Name und Zutaten mit Mengen, keine Zubereitung. Das Ziel „Kochbuch“ ist schon bei fünf Rezepten erreicht.
- **Idee:** Einen Knopf „Kochen“ ergänzen, der Zutaten verbraucht. So bekommen auch Eier und Eingemachtes einen Zweck.
- **Zu bedenken:** Die Mengen im Spiel sind keine Kochmengen. Echte Rezepte müssen für jede Region geschrieben und geprüft werden.
- **Verwandt:** Punkt 28 (Rezepte wurden nur zufällig entdeckt), Punkt 43.

### 46. Jeder Garten bekommt sein eigenes Ziel und System (Verbesserung, neue Spielmechanik, alle Regionen)
- **Idee aus dem Test:** Die Mechanik muss nicht überall gleich sein. Jeder Garten hat ein anderes Ziel, das zu Ort und Zeit passt, und damit ein eigenes Maß, eine eigene Grenze und einen eigenen Weg, sie zu überwinden.
  - **New York:** Gemeinschaftsgarten, es geht um die Nachbarschaft.
  - **Island:** kommerzielles Gewächshaus, hier darf es ausdrücklich um Geld gehen.
  - **Japan:** Hausgarten, zum Beispiel eingemachtes Gemüse als Vorrat.
  - **Permakultur (noch keinem Garten fest zugeordnet):** Der Erde geht es nach der Saison besser als davor.
- **Rahmen:** Kein kapitalistisches Spiel, „aber teilweise vielleicht schon“, also Geld höchstens dort, wo es zum Garten passt. Das weicht von der bisherigen Entscheidung ab, dass es im Spiel gar kein Geld gibt (`docs/modell.md:102`).
- **Im Code (Stand `7daffdb`, v0.67):**
  - Ziele und Kapitel sind schon je Region möglich (`goals` und `chapters` im Regionspaket). New York und Island haben eigene Kapitel, in Ligurien und Japan enthalten die Kapitel genau dieselben Ziele.
  - New York hat schon eine echte Grenze: Hochbeete brauchen Ziegel und Bretter, die man durch Schutträumen und von Nachbarn bekommt. Das kann als Vorbild dienen.
  - Haltbar machen gibt es (`28f-haltbar.js`), das passt zu Japan.
  - Der Stickstoff im Boden wird schon ins nächste Jahr mitgenommen (`CARRY` in `40-simulation.js:282`), das passt zur Permakultur. Ein umfassender Bodenzustand (Humus, Bodenleben) war bei kurzer Suche nicht zu finden.
- **Vorschlag zum Sortieren (von mir), je Garten Ziel, Maß und Grenze:**

  | Garten | Ziel | Maß | Grenze, die man überwindet |
  |---|---|---|---|
  | New York | den Block versorgen | wie viele Nachbarn man versorgt | Material und helfende Hände |
  | Island | das Gewächshaus trägt sich | Einnahmen gegen Kosten für Licht und Wärme | Strom und Platz |
  | Japan | gut über den Winter kommen | Gläser und Töpfe im Vorrat | Zeit bis zum ersten Schnee |
  | Ligurien | mit wenig Wasser auskommen | Ernte je Liter Wasser | die Zisterne |
  | Süddeutschland | der Boden wird besser (Permakultur) | Bodenzustand vor und nach der Saison | Kompost und Fruchtfolge |

- **Zu bedenken:** Fünf Systeme sind mehr zu lernen als eines. Aufbau und Anzeige sollten überall gleich sein (ein Ziel, ein Maß, eine Grenze), nur der Inhalt wechselt. Erst mit einem Garten ausprobieren, am ehesten New York, weil dort am meisten schon da ist.
- **Zu entscheiden:** Ob in Island wirklich Geld vorkommt, und was passiert, wenn man das Ziel nicht erreicht.
- **Verwandt:** Punkt 29 (Grundfrage), Punkt 43 (teilen und tauschen), Punkt 44 (Selbstversorgung), Punkt 45 (Rezepte).

### 47. Passt die Oberfläche schon gut genug zur Ästhetik des Spiels? (offene Stilfrage, nicht dringend)
- **Beobachtung:** Menüführung und Knöpfe gefallen gut und nutzen dieselbe Farbpalette. Im Kontrast zur Grafik wirken die Knöpfe aber vielleicht noch etwas zu sehr nach „Software as a Service“.
- **Wunsch:** Oberfläche und Grafik könnten noch mehr zusammenpassen. Was genau fehlt, ist noch offen, darüber soll erst nachgedacht werden. Ausdrücklich kein Auftrag, jetzt etwas zu ändern.
- **Im Code (Stand `7daffdb`, v0.67):** Die Spielwelt soll laut `docs/stil/regelwerk.md` wie ein Siebdruck wirken, mit Figuren und Pflanzen wie aus Papier geschnitten, ohne Umrisslinien. Die Knöpfe haben dagegen dünne dunkle Umrisse, gleichmäßig runde Ecken und Pillenform (`docs/stil/oberflaeche.md`, `prototype/src/shell.html`). Die Farben stimmen also überein, die Formsprache nicht.
- **Denkrichtungen (von mir):**
  - Knöpfe wie ausgeschnittenes Papier: ohne Umriss, leicht unregelmäßige Kante, nur Schatten.
  - Gegenstände aus dem Garten statt neutraler Kästen, zum Beispiel Pflanzschild, Samentüte, Holzkiste, Notizzettel.
  - Schrift mit mehr Charakter für Überschriften, Fließtext bleibt gut lesbar.
- **Zu bedenken:** Lesbarkeit und klar erkennbare Knöpfe gehen vor, sonst verschlimmert es Punkt 24 und 25. Erst an einem einzigen Fenster als Entwurf ausprobieren.
- **Konkretisiert im Test:** Siehe Punkte 48 und 49 (Transparenz, ohne schwarzen Rand und ohne Schatten, mehr Luft). Der Vorschlag „nur Schatten“ oben passt dazu nicht mehr.
- **Verwandt:** Punkt 25 (UX-Durchgang). Erst die Menüführung klären, dann das Aussehen.

### 48. Menü unten und Knöpfe leicht durchscheinend, damit der Bildschirm nicht zweigeteilt wirkt (Verbesserung, Darstellung, Handy)
- **Beobachtung:** Die weiße Box unten grenzt sich hart vom Garten ab, der Bildschirm wirkt zweigeteilt.
- **Wunsch:** Das Menü unten bekommt eine leichte Transparenz, ein bisschen wie Glas, sodass der Garten darunter noch erkennbar ist. Die anderen Knöpfe ebenso. Nur leicht, damit es nicht so krass weiß ist. Vorbild ist das Wetterfeld oben, das schon durchscheint.
- **Im Code (Stand `7daffdb`, v0.67):**
  - Das Wetterfeld hat 90 % Deckkraft (`prototype/src/shell.html:26`). Menü und Knöpfe sind ganz deckend (`--panel`).
  - Transparenz allein reicht beim Menü nicht: Garten und Menü liegen am Handy untereinander in getrennten Zeilen (`shell.html:468-469`, `663`), nur 18 Pixel überlappen. Der Garten müsste erst bis unter das Menü reichen.
- **Zu bedenken:**
  - Reicht der Garten unter das Menü, muss die Kamera weiter auf den freien Teil zentrieren, sonst liegt das Gewählte verdeckt.
  - Text muss auf jeder Gartenfarbe und auch nachts lesbar bleiben. Ein leichter Weichzeichner hilft, kann auf älteren Handys aber bremsen. Dort testen.
- **Verwandt:** Punkt 40 (Menü braucht viel Platz), Punkt 47.

### 49. Knöpfe ohne schwarzen Rand und ohne Schatten, dafür mehr Luft (Verbesserung, Darstellung)
- **Beobachtung:** Alle Knöpfe haben einen schwarzen Rand, das wirkt eher eng. Auch der Schatten ist wahrscheinlich nicht nötig, zum Beispiel an den vier Knöpfen unten links.
- **Wunsch:** Den schwarzen Rand weglassen, vermutlich auch den Schatten. Mehr Weißraum, damit es sich öffnet. Knöpfe leicht transparent, und erst beim Antippen oder wenn sie aktiv sind deutlicher. Am Computer beim Darüberfahren deutlicher, mit einem kurzen Hinweistext. Am Handy gibt es kein Darüberfahren.
- **Im Code (Stand `7daffdb`, v0.67):** Rand (1,5 px) und Schatten (`--sch-1`) sind zum Beispiel an den vier Knöpfen direkt eingetragen (`#schnell button`, `shell.html:570`). Die Stilregel schreibt für Meldungen, Leisten und Knöpfe ausdrücklich „Rand und Schatten“ vor (`docs/stil/meldungen.md`). Sie müsste mitgeändert werden.
- **Zu bedenken:** Ohne Rand, ohne Schatten und durchscheinend zugleich verschwinden Knöpfe leicht vor einem bunten Garten. Mindestens ein klares Merkmal sollte bleiben, zum Beispiel eine recht deckende helle Fläche. Am Handy müssen Zeichen ohne Hinweistext verständlich sein.
- **Idee:** Erst als Entwurf mit zwei oder drei Varianten vergleichen, jeweils bei Tag, bei Nacht und im Schnee.
- **Verwandt:** Punkt 10 (Knöpfe unten links), Punkt 47.

### 50. Unten nur die Navigation, Inhalte erst auf Tippen, „Aufgaben heute“ nach oben (Verbesserung, Aufteilung, Handy)
- **Beobachtung:** Es ist fraglich, ob es die Schublade unten überhaupt als geschlossene Schublade braucht.
- **Wunsch:**
  - Im Standard sieht man einfach den Garten und unten nur eine Navigationszeile: Heute, Garten, Bücher, Zeit.
  - Erst wenn man einen Punkt antippt, erscheinen seine Inhalte, durchscheinend über dem Garten.
  - „Aufgaben heute“ löst sich aus der Schublade und wandert nach oben zu Datum und Wetter, darunter aufgelistet wie Benachrichtigungen auf dem Handy.
- **Bedenken aus dem Test:** Dass am Ende das halbe Bild mit 20 Knöpfen gefüllt ist.
- **Im Code (Stand `7daffdb`, v0.67):**
  - Die Leiste startet halb offen mit „Heute“ und den Aufgaben. Klappt man sie ein, verschwinden auch die vier Reiter, übrig bleibt nur der Griff (`prototype/src/shell.html:474-475`). Eine Stellung „nur Navigation“ gibt es also nicht.
  - Darunter liegt noch die Zeile mit Zuschauen, Mithilfe, Gärtnern und Planen. Zusammen sind das zwei Leisten übereinander.
- **Idee (von mir):**
  - Oben höchstens eine Aufgabe zeigen, dazu eine Zahl wie „+3“. Ein Tipp klappt die Liste auf. So füllt sich das Bild nicht.
  - Wandern die Aufgaben nach oben, braucht es unten „Heute“ vielleicht nicht mehr. Dann bleiben drei Punkte: Garten, Bücher, Zeit.
  - Noch einmal auf denselben Punkt oder in den Garten tippen schließt die Inhalte wieder.
- **Zu bedenken:** Oben erscheinen auch Meldungen und Hinweiskarten. Aufgaben und Meldungen müssen klar zu unterscheiden sein und dürfen sich nicht überdecken (Punkt 18).
- **Verwandt:** Punkt 13 (Modus-Umschalter nach oben, dann bleibt unten nur eine Leiste), Punkt 20 (das unzuverlässige Wischen der Leiste fiele weg), Punkt 26 (Einstieg), Punkt 40 (dies ist der konkrete Lösungsvorschlag dazu), Punkt 48 (Transparenz).

### 51. Beetnamen nach einer Weile ausblenden (Verbesserung, Darstellung, Handy)
- **Beobachtung:** Die Beschriftungen der Beete nehmen viel Platz ein und verdecken schon bei drei Beeten viel.
- **Wunsch:** Am Anfang sind sie da, verschwinden nach einer gewissen Zeit und kommen wieder, wenn man auf ein Beet tippt oder sie anders einblendet.
- **Im Code (Stand `7daffdb`, v0.67):** Das gibt es schon, aber nur beim Zuschauen: Sechs Sekunden nach dem letzten Tipp verschwinden die Schilder (`90-zeit.js:210`, `.still` in `prototype/src/shell.html:688`). In Mithilfe, Gärtnern und Planen bleiben sie in der Gartenansicht stehen.
- **Idee:** Dasselbe in den anderen Modi einschalten. Solange man ein Beet auswählen soll, bleiben die Schilder sichtbar (Punkt 53).
- **Verwandt:** Punkt 38 (Beschriftung in New York), Punkt 40.

### 52. Beete umbenennen ist versteckt, „Eigenes Beet“ sagt nichts aus (Verbesserung, Bedienung, Handy)
- **Beobachtung:** Es war unklar, wofür „Eigenes Beet“ steht und ob man es umbenennen kann. Die Möglichkeit steckt irgendwo beim Gestalten des Gartens und ist nicht intuitiv zu finden.
- **Wunsch:** „Eigenes Beet“ braucht es eigentlich nicht.
- **Im Code (Stand `7daffdb`, v0.67):**
  - Beginnt man mit leeren Beeten, heißen alle Beete gleich „Eigenes Beet“ (`78-befehle.js:179`). Der Name unterscheidet sie also nicht.
  - Umbenennen geht nur im Garten-Umbau, in der Liste der Beete (`84-gartenbau.js:20`), nicht am Beet selbst.
- **Idee:** Ohne eigenen Namen kein Schild anzeigen, oder den Namen aus dem ableiten, was darin wächst, zum Beispiel „Tomaten & Basilikum“. Umbenennen direkt am Beet: Beet antippen, auf den Namen tippen, ändern.
- **Verwandt:** Punkt 51, Punkt 30 (Name des Gartens).

### 53. Bei einer Aktion hervorheben, worauf man sie anwenden kann (Verbesserung, Bedienung, Handy)
- **Beobachtung:** Am Komposthaufen wählt man, ein Beet zu düngen, und soll dann auf ein Beet tippen. Es ist aber nicht hervorgehoben, was ein Beet ist und was nicht. Tippt man versehentlich in den Teich, bricht das Düngen ab.
- **Wunsch:** Alles, worauf man die aktuelle Aktion anwenden kann, ist hervorgehoben. Ein Tipp daneben bricht die Aktion nicht ab.
- **Im Code (Stand `7daffdb`, v0.67):** Nach „Kompost auf ein Beet“ erscheint nur die Meldung „Welches Beet bekommt Kompost? Tippe darauf.“, hervorgehoben wird nichts. Jeder Tipp legt das Werkzeug weg, auch einer daneben (`toolTap` in `85-spass.js:128`). Danach steht dort „Zieh den Kompost auf ein Beet“, obwohl man gerade tippen sollte. Dasselbe gilt für die Gießkanne. Nur beim Ziehen wird das Schild des Beets unter dem Finger farbig (`toolHL`).
- **Idee:** Solange das Werkzeug gewählt ist, passende Beete hervorheben und alles andere verblassen. Beete, die heute schon gedüngt sind oder bei denen es nicht geht, bleiben blass. Ein Tipp daneben ändert nichts, beendet wird mit einem sichtbaren „Abbrechen“.
- **Idee (Technik):** Das Verblassen aus Punkt 39 kann schon mehrere Beete auf einmal hervorheben (`selTarget` mit `bs` in `60-szene.js`).
- **Verwandt:** Punkt 39 (Auswahl hervorheben), Punkt 32 (Haus-Knopf legt das Werkzeug weg).
