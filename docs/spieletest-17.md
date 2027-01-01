# Spieletest 17: gesammelte Fehler und Verbesserungen

Reine Sammlung. Am Code wurde dafür nichts geändert, in der Roadmap ist nichts davon eingeplant. Vorherige Sammlung: `docs/spieletest-16.md` (Punkte 209 bis 226).

- **Codestand:** `5b92ae4` zu Beginn, `5b92ae4` am Ende
- **Geprüft wurde wenig:** Alles ist nur mitgeschrieben, bei 231 wurde kurz im Code gelesen. Ideen „von mir“ sind Vorschläge, keine Vorgaben von David.

## Überblick

Vorgeschlagene Reihenfolge:

1. **Bedienung:** 231 (Dinge überall gleich mit Ziehen verschieben)
2. **Island, am besten zusammen:** 233 (Außenbereich doppelt so tief, Zaun, Pfad zur Tür), 228 (Islandpferde auf der Nachbarweide, ersetzt das Schaf-Beispiel aus 224), 229 (Gewächshaus startet zu voll)
3. **Audits, zuerst eine Liste für David:** 230 (Startgärten), 234 (Zugang zum Garten in allen Regionen)
4. **Gemeinsam mit David planen:** 232 (nach und nach freischalten, mit etwas Zufall, zusammen mit 202)
5. **Recherche:** 227 (Dachgarten in einer tropischen Großstadt, 2040, Stadt ist offen, neue Regionen ruhen laut Roadmap E44)

## Alle Punkte

### 227. Neue Region: Dachgarten in einer tropischen Großstadt, 2040 (Recherche, neue Region)
- **Wunsch (David):** Recherche starten über einen Dachgarten in einer südamerikanischen, afrikanischen oder asiatischen tropischen Großstadt im Jahr 2040.
- **Auftrag:** Die Recherche macht, wer diese Sammlung bekommt, nach `docs/regionen/ABLAUF.md`. Hier ist nur festgehalten, dass David sie will. Die Stadt ist nicht entschieden.
- **Vorarbeit (von mir, 31.12.):** Alles Folgende stammt aus fünf Suchen, nur Suchtreffer, keine Seite ganz gelesen. Es ist ein Anfang und bindet niemanden.
- **Vorher zu klären:**
  - Neue Regionen ruhen laut Roadmap seit dem 27.12. (E44), zuerst werden die spielbaren Gärten besser. Nur Recherche oder die Pause aufheben?
  - **Havanna** ist schon als Dachgarten geplant (Jahr 2000: Küchenreste, Kaninchen, Hühner, Traglast des Dachs). Zwei Dachgärten müssen sich klar unterscheiden, oder der neue ersetzt Havanna.
  - **Kenia** 2070 ist schon als Garten mit Solardächern geplant. Eine Stadt in Afrika braucht also eine andere Hauptidee.
  - 2040 passt in die Reihe: Von 1960 bis 2030 hat bisher jedes Jahrzehnt einen Garten.

- **Vergleich der Städte:**

  | Stadt | Was dafür spricht | Was dagegen spricht |
  |---|---|---|
  | **Dhaka**, Bangladesch | Gelebte Praxis auf Wohnhäusern: ein Verein hat über 5.000 Dachgärten angelegt, 60 befragte Gärten rechnen sich (Nutzen zu Kosten 1,32). Mischung aus Obst und Gemüse. Viele Tage über 35 °C von März bis Juni | Genaue Zahl der Dachgärten fehlt, in einem Stadtteil waren es etwa 2 % der Dächer |
  | **Bangkok**, Thailand | Dachfarm der Thammasat-Universität: 22.000 m² Dach, davon 7.000 m² Anbau, Terrassen wie Reisfelder, bremst Starkregen, Teiche kühlen | Großanlage einer Universität, kein kleiner Garten. Zahlen meist vom Büro, das sie entworfen hat |
  | **São Paulo**, Brasilien | „Horta na Laje“: Frauen in Paraisópolis lernen, zu Hause und auf dem Dach in Gefäßen anzubauen. Kompost aus Essensresten auf dem Dach eines Einkaufszentrums | Klima eher subtropisch als tropisch (eigenes Wissen, prüfen) |
  | **Lagos** oder **Abidjan** | Lagos: begrünte Wände in einfachen Vierteln senkten die Höchsttemperatur um bis zu 2,9 °C. Abidjan: Gemüse ohne Erde auf Dächern | Zu Dachgärten dort in dieser Runde kaum Quellen gefunden |

- **Empfehlung (von mir): Dhaka.** Dort sind Dachgärten Alltag und keine Vorzeigeanlage, das Klima ist klar tropisch bis feucht-heiß, und der Monsun gibt dem Jahr einen starken Bogen. Unterschied zu Havanna: nicht Mangel und Kreislauf, sondern Hitze und zu viel Wasser.
- **Mögliche eigene Mechanik (von mir, Idee):**
  - **Monsun auf dem Dach:** Im Sommer kommt zu viel Regen auf einmal, im Winter fast keiner. Man fängt ihn in Tanks auf, hält Abflüsse frei und kommt damit durch die Trockenzeit. Nasse Erde ist schwer, das Dach trägt nur eine bestimmte Last.
  - **Kühlen:** Je mehr wächst, desto kühler wird die Wohnung darunter. Das ist der Zweck neben der Ernte, die Nachbarn im Haus merken es.
  - **2040:** Solarmodule als Schattendach, Tropfbewässerung mit Fühlern, leichtes Pflanzsubstrat, Nachbardächer durch Stege verbunden. Nur, was sich aus heutiger Technik begründen lässt.
- **Als Nächstes zu recherchieren:** Klima vom Wetterdienst und Prognosen für 2040 (dazu wurde nichts Stadtgenaues gefunden, Hinweis der Suche: Climate Change Knowledge Portal der Weltbank), Kulturen mit Saatzeiten für Dächer, Traglast, Vögel und Tiere, Feste, Rezepte, Sprache (Bengalisch).
- **Heikel, in die Fragerunde:** Armut, Hitze und Überschwemmung ernst nehmen, ohne Katastrophenbild. Religion und Speisegebote. Sprüche auf Bengalisch müssen geprüft werden.
- **Quellen (Suchtreffer, noch zu lesen):**
  - Dhaka: https://dhakafoodsystems.wenr.wur.nl/narratives/rooftopGardening/, https://www.banglajol.info/index.php/JBAU/article/view/82589/53758, https://asianews.network/dhakas-rooftops-could-feed-the-city-but-law-keeps-getting-in-the-way/, https://www.ted.com/ideas/megacities-rooftop-gardens-reduce-urban-heat-island-effect/
  - Hitze in Dhaka: https://www.seforall.org/taxonomy/term/43?page=2
  - Bangkok: https://www.asla.org/2020/09/30/asias-largest-urban-rooftop-farm-is-a-model-of-integrated-design/, https://weforum.org/agenda/2019/12/with-few-green-spaces-bangkok-plants-asias-biggest-rooftop-farm
  - São Paulo: https://www.archdaily.com/1124213/paraisopolis-favela-in-sao-paulo-gets-a-community-garden, https://www.torontomu.ca/carrotcity/board_pages/rooftops/Shopping_Eldorado.html
  - Lagos und Abidjan: https://africa.com/top-10-news/study-with-vertical-greening-systems-in-low-income-communities-in-lagos-and-dar-es-salaam, https://irishtechnews.ie/tag/rooftop-hydroponics/

### 228. Island: Islandpferde statt Schafe auf der Nachbarweide (Verbesserung, Umgebung und Tiere, Island)
- **Wunsch (David):** Die Schafe auf der Nachbarweide werden durch Island-Ponys ersetzt, mit eigenen Sprites, eigenen Einträgen im Gartenbuch, und man soll sie anklicken können und so weiter.
- **Ändert Punkt 224:** Dort war Island das Beispiel dafür, das vorhandene Schaf-Modell auf die Weide zu stellen. Das entfällt für diese Weide, der Rest von 224 gilt weiter. Schafe als eigene Nutztiere im Garten bleiben.
- **Idee (von mir, nicht im Code geprüft):**
  - Zeichnungen im Papierschnitt wie bei den anderen Tieren: stehen, grasen, gehen, tölten, liegen, aus allen Blickrichtungen. Dichte Mähne und kräftiger Körper, mehrere Fellfarben aus der Palette, im Winter zotteliges Fell.
  - Verhalten: grasen, dösen, sich gegenseitig das Fell kraulen, bei Sturm mit dem Hinterteil zum Wind stehen. Ab und zu tölten sie über die Weide.
  - Antippen: Eines kommt an den Zaun, schnaubt, lässt sich streicheln oder nimmt eine Möhre aus dem Garten. Name und kurzer Text.
  - Gartenbuch: Eintrag mit eigenem Bild, Merkmalen und dem Tölt als besonderer Gangart. Sie zählen zu den entdeckten Tieren.
  - Zusammen mit Sprüchen auf Isländisch und einem leisen Geräusch.
- **Zu bedenken:** In Island heißen sie Pferde, nicht Ponys, auch wenn sie klein sind. Im Spiel also besser „Islandpferd“ (isländische Schreibweise beim Umsetzen prüfen). Sie gehören dem Nachbarhof, man kann sie besuchen, aber nicht abgeben oder verschieben.
- **Verwandt:** Punkt 224 (Umgebung in Gartenqualität), Punkte 212 und 213 (Einträge im Gartenbuch).

### 229. Island: Gewächshaus ist beim Neuanfang zu voll (Verbesserung, Startgarten, Island)
- **Beobachtung (David):** Das Gewächshaus wirkt relativ voll. Auch bei einem neuen Garten steht schon ziemlich viel herum, auch Möbel. In anderen Gärten stehen am Anfang keine Deko-Artikel.
- **Wunsch (David):** Am Anfang keine Deko.
- **Idee (von mir, nicht im Code geprüft):**
  - Zum Start nur, was man zum Gärtnern braucht: wenige Beete, Wasser, Licht und Wärme, freie Wege.
  - Möbel und Deko kommen später dazu, durch eigenes Bauen, als Geschenk der Nachbarn oder nach den ersten Aufgaben.
  - Vorhandene Gärten behalten alles.
- **Zu bedenken:** Ein leeres Glashaus darf nicht kahl wirken. Licht, Pflanzen und Dampf reichen für die Stimmung.
- **Verwandt:** Punkt 230.

### 230. Audit: Wie voll und komplex sind die Startgärten? (Auftrag, Startgarten, alle Regionen)
- **Wunsch (David):** Ein Audit, wie komplex die Startgarten-Konfiguration in den Regionen ist. **Ausdrücklich nicht in dieser Sitzung, das macht, wer die Sammlung bekommt.**
- **Idee (von mir):**
  - Je Region zählen, was am ersten Tag da ist: Beete, bepflanzte Fläche, Kulturen, Bäume, Tiere, Gebäude, Technik, Möbel, Deko, freie Fläche.
  - Dazu, was der Anfang vom Spieler verlangt: Zahl der Aufgaben, Knöpfe und Meldungen in der ersten Woche.
  - Als Tabelle nebeneinander, mit Bild vom ersten Tag aus derselben Blickrichtung.
  - Danach mit David eine gemeinsame Regel festlegen, etwa eine Obergrenze und „keine Deko am Anfang“, mit begründeten Ausnahmen. Ein Test hält sie fest.
- **Verwandt:** Punkt 205 (Erhebung über alle Regionen), Punkt 202 (Fortschritt im ersten Jahr).
- **Hinweis:** Die Nachricht brach mit „Entschuldigung, wieso ist der“ ab. Vielleicht fehlt noch etwas.

### 231. Dinge direkt mit Ziehen verschieben, überall gleich (Verbesserung, Bedienung, alle Regionen)
- **Beobachtung (David):** Bei manchen Sachen geht Ziehen anscheinend, bei manchen nicht.
- **Wunsch (David):** Verschieben durch Ziehen, ohne extra Knopf, und ohne dass es mit den anderen Gesten kollidiert.
- **So ist es heute (gelesen, `5b92ae4`, `70-kamera.js:160` ff., `84c-platz.js`, `93b-ziehen.js`, nicht ausprobiert):**
  - **Maus:** Erst 0,38 Sekunden still gedrückt halten, dann ziehen. Bewegt man sich vorher, verschiebt oder dreht sich die Ansicht. Beim Halten zeigt nichts an, dass gleich etwas passiert. Es geht nur in der Gartenansicht, nicht im Beet-Fokus, nicht beim Zuschauen und nicht mit Werkzeug in der Hand.
  - **Finger:** Kein direktes Ziehen. Langes Drücken öffnet das Kontextmenü (Punkt 216).
  - **Beim Umbauen des Gartens** (`st.gedit`): sofort ziehen, ohne Warten.
  - **In der Vorschau beim Setzen:** Die Vorschau lässt sich ziehen, daneben bewegt sich die Ansicht.
  - Was sich mit gehaltener Maus greifen lässt, steht in `schiebFuer`. Was dort fehlt, lässt sich nicht ziehen.
- **Vorschlag (von mir):** Entscheidend ist, wo die Geste beginnt und ob man kurz hält.

  | Geste | Leere Fläche | Auf einem Ding |
  |---|---|---|
  | Tippen | hingehen | auswählen, Menü |
  | Sofort ziehen | Ansicht bewegen | nicht ausgewählt: Ansicht bewegen, **ausgewählt: verschieben** |
  | Kurz halten, dann ziehen | Ansicht bewegen | **verschieben** |
  | Halten und loslassen | Kontextmenü | Kontextmenü |
  | Zwei Finger | zoomen, drehen | zoomen, drehen |

  - Damit löst sich der Zusammenstoß mit dem Kontextmenü am Handy: Es öffnet erst beim Loslassen, Ziehen heißt verschieben.
  - Beim Halten hebt sich das Ding leicht an, am Handy mit kurzem Vibrieren. Mit der Maus zeigt der Zeiger eine Hand.
  - Beim Loslassen auf einem gültigen Platz steht es dort, mit „Rückgängig“. Ungültig: Es gleitet zurück und nennt den Grund. Escape bricht ab.
  - Eine Liste für alles Verschiebbare. Was nicht geht (Haus, Fluss), wackelt kurz und sagt warum.
  - Dieselbe Regel beim Umbauen und beim Setzen. Der Vier-Pfeile-Knopf bleibt als zweiter Weg, auch für die Tastatur.
  - Test: Jedes verschiebbare Ding in jeder Region mit Maus und Finger ziehen, dazu prüfen, dass Schwenken, Zoomen und Tippen unverändert bleiben.
- **Verwandt:** Punkte 133, 174, 190, 216, 173 (Rückgängig).

### 232. Dinge nach und nach freischalten, mit etwas Zufall (Idee, Spielablauf und Motivation, alle Regionen, Anlass Island)
- **Wunsch (aus dem Test, eine Psychologin spielt mit):** Intermittierende Verstärkung für mehr Spielspaß. Nicht gleich alle Deko-Artikel und Optionen sind frei, sondern sie kommen nach und nach, auch mit einem gewissen Zufallsfaktor. Aufgefallen in Island.
- **Status:** Grundsätzliche Idee. Gehört in die Planung mit David zu Punkt 202.
- **Idee (von mir, nicht im Code geprüft):**
  - **Fest und verlässlich:** Alles, was man zum Gärtnern braucht, wird nach Plan frei, damit niemand festhängt.
  - **Überraschend:** Deko, Kleidung, alte Sorten, Rezepte und Farben kommen zu wechselnden Zeiten: Ein Nachbar bringt etwas vorbei, am Strand liegt Treibholz, im Boden steckt ein altes Teil, auf dem Flohmarkt gibt es etwas.
  - Die Gelegenheiten entstehen beim normalen Gärtnern, etwa beim Ernten, Umgraben, Helfen oder nach einem Sturm.
  - Zufall mit Netz: Nach längerer Zeit ohne Fund kommt sicher einer, und nie etwas doppelt (Punkt 182).
  - Im Katalog stehen offene Dinge als Umriss mit kleinem Hinweis. Das macht neugierig.
  - Jeder Garten beginnt mit einer etwas anderen Auswahl.
- **Zu bedenken:** Dieselbe Technik nutzen auch Glücksspiele. Zum gemütlichen Spiel passt sie nur ohne Druck: kein Verfallsdatum, keine tägliche Pflicht, nichts zum Kaufen, und alles ist irgendwann erreichbar. Wer alles sofort will, kann es freischalten. Bestehende Gärten behalten, was sie haben.
- **Verwandt:** Punkt 202 (Fortschritt), Punkt 229 (Island startet zu voll), Punkt 230 (Startgärten), Punkt 189 (nur zeigen, was es hier gibt), Punkt 138 (Motivation).

### 233. Island: Außenbereich doppelt so tief, Zaun zur Pferdeweide, Pfad zur Tür (Verbesserung, Grundriss, Island)
- **Wunsch (David):**
  - Der Außenbereich könnte doppelt so tief (breit) sein, damit man mehr Platz hat.
  - Dadurch grenzt er mit einem Zaun an die künftige Pferdeweide.
  - Ein kleiner Pfad führt zur Tür des Gewächshauses und läuft aus dem Bild hinaus.
- **Idee (von mir, nicht im Code geprüft):**
  - Am Zaun treffen sich Garten und Weide: Dort kommen die Pferde hin, wenn man sie antippt (Punkt 228).
  - Der Pfad aus Kies oder Trittsteinen in Farben der Palette, wird genau am Bildrand abgeschnitten (Punkt 199). Nachbarn und Besuch kommen auf ihm.
  - Der neue Platz bleibt am Anfang leer (Punkt 229). Er reicht für Ställe, bei denen die Tür frei liegt (Punkt 226).
- **Zu bedenken:** Bestehende Gärten: Alles behält seinen Platz, der neue Streifen kommt außen dazu. Der Boden ringsum behält dieselbe Farbreferenz (Punkt 209). Der größere Garten muss am Handy noch gut ins Bild passen.
- **Verwandt:** Punkte 199, 209, 224, 226, 228, 229.

### 234. Zugang zum Garten in allen Regionen überprüfen: Pfad, Tor, Tür (Auftrag, Grundriss, alle Regionen)
- **Wunsch (David):** Wie in Island (Punkt 233) in allen Regionen überprüfen, ob es einen Zugang zum Garten gibt, also Pfade und Tore oder Türen. **Noch offen, hier wurde nichts geprüft.**
- **Idee (von mir):**
  - Je Region festhalten: Wo kommt man herein? Führt ein Pfad von außen, der aus dem Bild läuft, bis zu Tor oder Tür und weiter in den Garten?
  - Der Zugang passt zum Ort: Gartentor in Süddeutschland, Stufen in Ligurien, Tor im Maschendraht in New York, Steg und Boot in Xochimilco.
  - Tor oder Tür ist nicht zugestellt, liegt nicht in einer Wand und öffnet sich, wenn jemand hindurchgeht.
  - Nachbarn und Besuch kommen dort herein, statt plötzlich dazustehen.
  - Davor lässt sich nichts bauen. Nach dem Erweitern des Gartens rückt der Zugang mit.
  - Test: In jeder Region gibt es einen freien Weg vom Bildrand durch Tor oder Tür zu Beeten, Hütte und Ställen, am Anfang und nach jeder Erweiterung.
- **Verwandt:** Punkt 233, Punkt 226 (Stalltüren), Punkt 199 (Bildrand), Punkt 224 (Umgebung), Punkt 134 (Wege).
