# Wachstum – Recherche & Grundkonzept

*Stand: 12.12.2026 · Arbeitsdokument, Version 0.1*

Ein gemütliches Idle-/Simulationsspiel rund um den Gemüsegarten. Es soll so genau rechnen, dass man es auch zum Planen eines echten Beets benutzen kann. Dieses Dokument hält fest, **auf welcher fachlichen Grundlage** die Simulation stehen soll, **wie** sie aufgebaut wird und **was** in eine erste Version gehört.

---

## 1. Leitidee

> „Ein Beet, das sich verhält wie ein echtes – nur dass man die Zeit vor- und zurückdrehen und hineinschauen kann.“

Drei Versprechen:

1. **Ehrlich.** Jede Regel im Spiel hat eine Quelle und eine sichtbare *Evidenzstufe* (siehe §4). Was nur Gärtnerfolklore ist, wird auch so gekennzeichnet – das ist selbst ein Spielinhalt.
2. **Gemütlich.** Kein Scheitern-Druck, kein Grind. Die Zeit läuft von allein (Idle), man greift ein, wenn man Lust hat: Pflanzen setzen, ausgeizen, gießen, mulchen, ernten.
3. **Nützlich.** Was im Spiel geplant wird (Beetplan, Aussaatkalender, Fruchtfolge, Düngung), lässt sich exportieren und im echten Garten verwenden – mit realen Klimadaten des eigenen Standorts.

---

## 2. Fachliche Grundlage: Wie Pflanzenwachstum modelliert wird

Die Agrarwissenschaft hat seit den 1970ern (Wageningen-Schule um C. T. de Wit) **prozessbasierte Pflanzenwachstumsmodelle** entwickelt. Deren Grundprinzip ist erstaunlich spieltauglich, weil es aus wenigen, anschaulichen Bausteinen besteht. Wir übernehmen die Struktur, vereinfachen aber dort, wo der Spieler den Unterschied nicht merken würde.

**Referenzmodelle, an denen wir uns orientieren:**

| Modell | Wofür | Warum relevant |
|---|---|---|
| **SUCROS / LINTUL** (Goudriaan & van Laar 1994; Spitters & Schapendonk 1990) | Generisches Wachstum aus Licht | Einfachste solide Basis: Lichtaufnahme → Biomasse |
| **WOFOST** (de Wit et al. 2019) | Generisches Feldmodell, Tagesschritt | Wasser- und Nährstofflimitierung, offen dokumentiert, Parameter für viele Kulturen |
| **TOMSIM / TOMGRO** (Heuvelink 1996; Jones et al. 1991) | Tomate im Detail | Trauben/Früchte als einzelne „Sinks“ → Basis für das Ausgeizen |
| **FAO-56** (Allen et al. 1998) | Wasserbedarf | Standardverfahren Kc × ET₀, Tabellen für fast alle Gemüse |
| **N-Expert** (IGZ Großbeeren; Feller et al. 2011) | Stickstoffbedarf Gemüse | Deutsche Referenz für N-Aufnahme im Freilandgemüse |

### 2.1 Entwicklung: Wärmesumme statt Kalendertage

Pflanzen „zählen“ nicht Tage, sondern Wärme. Die Entwicklungsstufe (Keimung → Blattbildung → Blüte → Fruchtreife) wird über **Wachstumsgradtage (°Cd)** berechnet:

```
GDD_Tag = max(0, (T_min + T_max) / 2 − T_basis)        (mit Obergrenze T_max,cap)
```

| Kultur | T_basis (Literatur) | Bemerkung |
|---|---|---|
| Salat, Möhre, Erbse, Spinat | ≈ 4 °C | „kühle“ Kulturen |
| Zwiebel, Kohl | ≈ 3–6 °C | sortenabhängig |
| Tomate, Bohne, Mais, Basilikum | ≈ 10 °C | wärmeliebend |
| Gurke, Kürbis | ≈ 10–15 °C | sehr wärmeliebend |

Quellen: UF/IFAS AE428, Purdue MRCC, Oregon State EM 9305. Die Gradtag-Summen bis zur Ernte sind sorten- und standortabhängig und müssen pro Kultur kalibriert werden.

Die Stadien werden in der **BBCH-Skala** (Meier 2018; Feller et al. 1995 für Gemüse) geführt. Das Spiel zeigt sie in Klartext („Blüte der 1. Traube“), der Fachcode (BBCH 61) steht daneben – das macht das Spiel zugleich zum Lernwerkzeug.

**Zusätzliche Entwicklungsschalter:**
- **Tageslänge (Photoperiode):** Zwiebeln bilden Knollen erst ab einer kritischen Tageslänge (Langtagzwiebeln); Salat und Spinat schießen bei Langtag und Hitze. Tageslänge wird astronomisch aus Breitengrad und Datum berechnet (Forsythe et al. 1995).
- **Vernalisation:** Kohlrabi, Sellerie, Rote Bete können nach Kältephasen im Jungpflanzenstadium schossen.
- **Frost / Kälteschäden:** Tomate, Bohne, Basilikum, Gurke sterben bei Frost; Basilikum leidet schon unter ≈ 10 °C. → „Eisheilige“ werden zur echten Spielmechanik, nicht zur Deko.

### 2.2 Wachstum: Licht → Zucker → Biomasse

```
Lichtaufnahme  = PAR × (1 − e^(−k · LAI))       (Lambert-Beer)
Zuwachs [g/m²] = RUE × Lichtaufnahme × f(Temp) × f(Wasser) × f(N)
```

- **LAI** (Blattflächenindex) wächst mit der Pflanze; **k** ist der Lichtextinktionskoeffizient (Tomate ≈ 0,7–0,8).
- **RUE** (Radiation Use Efficiency, Monteith 1977) – g Biomasse je MJ aufgenommenes Licht; kulturspezifisch.
- Die Faktoren f(…) liegen zwischen 0 und 1 und bilden Stress ab. Der *kleinste* Faktor bremst (in Anlehnung an Liebigs Minimumgesetz – im Modell meist multiplikativ oder als Minimum, das wählen wir pro Faktor).

**Für das Beet entscheidend:** Licht wird **pro Rasterzelle** verteilt. Hohe Pflanzen (Tomate) fangen Licht über niedrigen (Kohlrabi) ab – das ist die stärkste und am besten belegte Form von Konkurrenz im Gemüsebeet und lässt sich mit Höhe, Blattfläche und Sonnenstand sauber berechnen.

### 2.3 Wasser

- Tagesverdunstung nach **FAO-56**: `ET_c = K_c × ET₀`, ET₀ aus Wetterdaten (Penman-Monteith oder vereinfacht Hargreaves).
- K_c-Kurve je Kultur mit Phasen *initial – Entwicklung – Mitte – Ende* (FAO-56 Tab. 11/12), z. B. Tomate ≈ 0,6 → 1,15 → 0,7–0,9.
- Boden als „Eimer“ (Bucket-Modell) je Zelle und Schicht: Füllstand in % der **nutzbaren Feldkapazität (nFK)**. Bodenart (Sand/Lehm/Ton nach KA5) bestimmt die Eimergröße.
- Mulch senkt die Verdunstung, Regen und Gießen füllen auf. Trockenstress senkt f(Wasser) und bei Tomaten zusätzlich das Fruchtwachstum (Blütenendfäule als spätere Erweiterung).

### 2.4 Nährstoffe – hier entsteht Konkurrenz und Kooperation

Wir modellieren zuerst **Stickstoff (N)**, weil er im Gemüsebau den größten Einfluss hat und gut untersucht ist. P und K kommen später als langsamere Bodenwerte dazu.

- **N-Bedarf über die kritische N-Verdünnungskurve** (Greenwood et al. 1990; für Tomate Tei et al. 2002): je größer eine Pflanze, desto niedriger ihr nötiger N-Gehalt. Daraus folgt eine tägliche N-Nachfrage.
- **Boden-N (Nmin)** pro Zelle und Schicht (0–30, 30–60, 60–90 cm), gespeist aus Mineralisierung (temperaturabhängig), Kompost/Dünger und Ernteresten.
- **Wurzelräume überlappen:** Jede Pflanze hat eine wachsende Wurzelzone (Breite und Tiefe kulturtypisch: Salat flach, Tomate bis > 1 m). Wo sich Zonen überlappen, wird das verfügbare N nach Wurzellängendichte aufgeteilt. Das ist die **unterirdische Konkurrenz**.
- **Starkzehrer / Mittelzehrer / Schwachzehrer** ergeben sich so aus dem Modell, statt als feste Etiketten.
- Richtwerte für den Bedarf je Kultur: **DüV Anlage 4** (z. B. Tabellen der LfL Bayern, LfULG Sachsen, LKSH) und Feller et al. (2011), *Düngung im Freilandgemüsebau* (IGZ).

### 2.5 Verteilung der Biomasse (Source–Sink) – Grundlage fürs Ausgeizen

Die Zuckerproduktion der Blätter (*Source*) wird auf die Organe (*Sinks*) aufgeteilt: Wurzel, Stängel, Blätter, Früchte. Bei Tomaten ist das besonders gut erforscht:

- In TOMSIM ist jede Traube ein eigener Sink, dessen Anziehungskraft mit dem Alter wächst; alle Organe schöpfen aus einem **gemeinsamen Assimilat-Pool** (Heuvelink 1996).
- **Geiztriebe** sind zusätzliche vegetative Sinks (und später zusätzliche Blattfläche, also auch Source).
- **Ausgeizen** entfernt diese Sinks: mehr Zucker für die vorhandenen Früchte → größere Früchte, frühere Reife, aber weniger Blattfläche und weniger Früchte insgesamt. Mehrtriebige Pflanzen bringen tendenziell mehr, dafür kleinere Früchte (NIBIO 2023: der Ertragsverlust bei zweitriebigen Pflanzen lag vor allem an kleineren Früchten).
- **Blätter entfernen** (Entblättern unter der reifenden Traube) senkt die Gesamtbiomasse, kaum aber den Ertrag (Xiao, van der Ploeg, Bakker & Heuvelink 2004, Acta Hort. 654).
- **Gipfeln** (Spitze kappen im Spätsommer) stoppt neue Trauben, damit die vorhandenen noch reifen.

**Spielmechanik daraus:** Die Tomate wird in einer Detailansicht als Struktur aus Knoten, Blättern, Trauben und Seitentrieben gezeigt. Jeder Eingriff (ausgeizen, entblättern, gipfeln, aufbinden) verändert die Source-Sink-Bilanz, und das Spiel zeigt die Folgen als Prognose („+0,6 kg, Reife 5 Tage früher“). Das Gleiche lässt sich später auf Gurke, Paprika und Kürbis übertragen.

### 2.6 Wetter & Klima

- **Standort wählen** (Postleitzahl/Koordinaten) → Klimanormalwerte 1991–2020 des **DWD** (Climate Data Center, frei nutzbar).
- Daraus erzeugt ein **Wettergenerator** realistische, aber zufällige Tage (Markov-Kette für Regen, Temperatur mit Streuung; Richardson 1981 / WGEN-Prinzip). Mit Seed reproduzierbar.
- Optional: das echte Wetter dieses Jahres nachspielen (historische DWD-/Open-Meteo-Daten).

---

## 3. Mischkultur: was wirklich belegt ist

Hier ist die Faktenlage gemischt, und das Spiel soll das ehrlich zeigen.

**Gut belegt (Mechanismen, die wir rechnen):**
- **Intercropping kann Fläche sparen.** Metaanalysen finden mittlere *Land Equivalent Ratios* um 1,2–1,3, also ≈ 18–23 % weniger Fläche für den gleichen Ertrag (z. B. Martin-Guay et al. 2018; Metaanalyse 2023 über 226 Feldversuche). Für Gemüse speziell: Kohl-Metaanalyse (76 Studien, 81 Standorte, 2023) – Vorteile v. a. mit **niedrig wachsenden Partnern oder solchen, die später gesät werden** und damit früh wenig konkurrieren.
- **Licht- und Wurzel-Konkurrenz** (§2.2, §2.4): Höhe, Abstand, Wurzeltiefe. Unterschiedliche Wurzeltiefen und Zeitpunkte („zeitliche Nischen“) sind *der* Hauptgrund, warum Mischkulturen funktionieren können (Brooker et al. 2015, *New Phytologist*).
- **Leguminosen binden Luftstickstoff.** Der direkte Transfer zum Nachbarn in derselben Saison ist meist klein; der Nutzen entsteht vor allem, weil die Bohne weniger Boden-N verbraucht, und über die Erntereste für die **Folgekultur**.
- **Mykorrhiza:** Kreuzblütler (Kohl, Kohlrabi, Rauke) gehen keine Mykorrhiza ein, Lauchgewächse sind stark davon abhängig. Das beeinflusst die P-Versorgung.
- **Fruchtfolge / Anbaupausen** gegen bodenbürtige Krankheiten (z. B. Kohlhernie bei Kreuzblütlern: mehrjährige Pause).
- **Blühpflanzen fördern Nützlinge** (Schwebfliegen, Schlupfwespen) – belegt, Effekt auf den Ertrag im Kleingarten aber stark kontextabhängig.

**Teilweise belegt / kontextabhängig:**
- **Möhre + Zwiebel gegen Möhren- und Zwiebelfliege:** Wirkung nur bei starkem Überhang der Zwiebeln und nur solange deren Laub wächst (Uvah & Coaker 1984). Ein Kulturschutznetz wirkt zuverlässiger.
- **Basilikum neben Tomate** gegen Weiße Fliege/Thripse: einzelne Studien, uneinheitlich.

**Überlieferung (kaum oder nicht belegt):**
- Viele Einträge klassischer „Gute/Schlechte Nachbarn“-Tabellen (u. a. nach Gertrud Franck, *Gesunder Garten durch Mischkultur*). Siehe auch Chalker-Scott, *The Myth of Companion Planting* (Washington State University).

---

## 4. Evidenzstufen im Spiel

Jede Wechselwirkung und jede Regel bekommt ein sichtbares Etikett:

| Stufe | Bedeutung | Beispiel | Im Modell |
|---|---|---|---|
| **belegt** | physikalisch/physiologisch verstanden, quantitativ messbar | Beschattung, N-Konkurrenz, Frost | wird gerechnet |
| **plausibel** | Feldstudien vorhanden, Effekt schwankt | Nützlingsförderung, Möhre/Zwiebel | gerechnet mit vorsichtigem, kleinem Effekt und Streuung |
| **Überlieferung** | Gärtnerwissen ohne solide Belege | viele Nachbarschaftstabellen | **nicht** gerechnet, nur als Info |

Jede Regel verweist auf ihre Quelle (Literaturliste im Spiel, „Wissen“-Bereich).

---

## 5. Spielkonzept

### 5.1 Kernschleife

1. **Planen:** Beet anlegen (Größe, Bodenart, Ausrichtung), Kulturen auf ein Raster setzen (Standard 10–30 cm), Aussaat-/Pflanztermine wählen.
2. **Laufen lassen:** Die Zeit läuft im Tagesschritt. Tempo stufenlos: Pause · 1 Tag/Minute · 1 Tag/Sekunde · 1 Woche/Sekunde. Offline läuft die Simulation deterministisch weiter (Idle).
3. **Beobachten:** Pflanzen wachsen sichtbar, Overlays zeigen Licht, Wasser, Stickstoff und Wurzelräume. Hinweise kommen sanft („Tomate 3 hat drei Geiztriebe“).
4. **Eingreifen:** gießen, mulchen, düngen (Kompost), ausgeizen, entblättern, gipfeln, aufbinden, ernten, Netz auflegen, nachsäen.
5. **Ernten & lernen:** Ernte wird gewogen, das Jahr ausgewertet (Was hat Licht gekostet? Wo fehlte Wasser?). Das nächste Jahr baut auf dem Boden des Vorjahres auf (Fruchtfolge, N-Reste).

### 5.2 Gemütlichkeit

- Kein Game-over. Eine erfrorene Tomate ist ein Lernmoment, keine Strafe.
- Sanfte Benachrichtigungen statt Alarmen. Viel „Hineinschauen“: Querschnitt durch den Boden, Lupe auf Blattachseln, Zeitraffer.
- Sammelaspekte: Sortenbuch (alte Sorten), Herbarium/Tagebuch, das sich von selbst füllt.

### 5.3 Planungswerkzeug

- **Export:** Beetplan (PDF/PNG), Aussaat- und Pflanzkalender (iCal), Einkaufsliste Saatgut, Düngeplan.
- **Prognosen mit Unsicherheit:** Erntemenge und -zeitraum als Bandbreite (Monte-Carlo über mehrere Wetterjahre).
- **Vergleich von Varianten:** „Mit/ohne Ausgeizen“, „Kohlrabi vor statt hinter die Tomaten“ – nebeneinander simuliert.
- **Mehrjahresplanung:** Fruchtfolge mit Anbaupausen nach Pflanzenfamilie.

---

## 6. Technische Architektur (Vorschlag)

```
┌───────────────┐   Zustand/Events  ┌──────────────────┐
│  Sim-Kern (TS) │ ───────────────▶ │  Darstellung       │
│  rein, determ. │ ◀─────────────── │  (DOM/SVG/Canvas)  │
└──────┬────────┘   Aktionen        └──────────────────┘
       │ liest
┌──────▼────────┐   ┌──────────────┐
│ Kulturdaten    │   │ Klima/Wetter  │
│ (JSON + Quelle)│   │ (DWD, Seed)   │
└───────────────┘   └──────────────┘
```

- **Web-App in TypeScript**, als PWA offline nutzbar. Läuft im Browser, später auch als Desktop-App.
- **Simulationskern** ohne Abhängigkeiten von der Darstellung, deterministisch (Seeded RNG) → testbar, schnell (Jahre in Millisekunden), läuft in einem Web Worker.
- **Kulturdaten als Dateien**, ein Datensatz je Kultur/Sorte mit Parametern *und* Quellenangabe je Wert (`T_basis: 10, quelle: "UF/IFAS AE428"`).
- **Validierung:** Automatische Tests prüfen, ob simulierte Erträge, Erntetermine und Wasserbedarf in den Bandbreiten der Literatur liegen (z. B. KTBL, LfL, FAO-56).
- Darstellung je nach gewähltem Design: DOM/SVG reicht für die meisten Richtungen; Canvas/WebGL (z. B. PixiJS) nur, falls das gewählte Design viel Animation braucht.

---

## 7. Vorschlag erste Version (MVP)

**Umfang:** 1 Beet, 1 Standort (wählbar per PLZ), 8 Kulturen, 1 Saison.

| Kultur | Warum |
|---|---|
| Tomate | Detailansicht, Ausgeizen, Source–Sink |
| Buschbohne | Leguminose, N-Bindung |
| Kohlrabi | Kreuzblütler, schnell, schattenempfindlich |
| Kopfsalat | flachwurzelnd, schießt bei Langtag/Hitze |
| Möhre | tiefwurzelnd, lange Kultur |
| Zwiebel | Photoperiode (Knollenbildung) |
| Basilikum | kälteempfindlich, „Überlieferungs“-Nachbar |
| Ringelblume | Blühpflanze, Nützlinge |

**Modelle im MVP:** Wärmesumme + BBCH, Licht pro Zelle (Höhe/LAI), Bucket-Wasser, N-Pool mit Wurzelzonen, Source–Sink nur für Tomate, Frost. **Später:** P/K, Krankheiten und Schädlinge, Mehrjahres-Fruchtfolge, Gewächshaus/Folientunnel, weitere Kulturen.

---

## 8. Offene Fragen an dich

1. **Design-Richtung:** Welches der 10 Designs (oder welche Mischung)?
2. **Plattform:** Browser/PWA reicht als Start? Oder Desktop/Tablet als Ziel?
3. **Standort:** Mit welchem Ort/Klima soll die erste Version kalibriert werden (z. B. dein eigener Garten)?
4. **Tiefe vs. Zugänglichkeit:** Fachbegriffe (BBCH, nFK, °Cd) sichtbar mit Klartext daneben – oder lieber im „Expertenmodus“ versteckt?
5. **Echtes Wetter:** Nur generiertes Wetter, oder auch echtes, aktuelles Wetter des Standorts?

---

## 9. Quellen

**Fachbücher & Standardwerke**
- Allen, R. G., Pereira, L. S., Raes, D., Smith, M. (1998): *Crop evapotranspiration – Guidelines for computing crop water requirements.* FAO Irrigation and Drainage Paper 56. https://www.fao.org/3/X0490E/X0490E00.HTM (Tab. 11 Phasenlängen: https://www.fao.org/4/x0490e/x0490e0b.htm)
- Goudriaan, J., van Laar, H. H. (1994): *Modelling Potential Crop Growth Processes.* Kluwer.
- Heuvelink, E. (1996): *Tomato growth and yield: quantitative analysis and synthesis.* Dissertation Wageningen. https://agris.fao.org/search/es/records/669f6a5200eb85b7d72cce59
- Heuvelink, E. (Hrsg.) (2018): *Tomatoes.* 2. Aufl., CABI.
- Krug, H., Liebig, H.-P., Stützel, H. (2002): *Gemüseproduktion.* Ulmer.
- Heistinger, A. / Arche Noah (2010): *Handbuch Bio-Gemüse.* Löwenzahn.
- Feller, C. et al. (2011): *Düngung im Freilandgemüsebau.* Schriftenreihe des IGZ, Heft 4.
- Meier, U. (Hrsg.) (2018): *Entwicklungsstadien mono- und dikotyler Pflanzen – BBCH-Monografie.* JKI.

**Modelle**
- de Wit, A. et al. (2019): 25 years of the WOFOST cropping systems model. *Agricultural Systems* 168.
- Jones, J. W. et al. (1991): TOMGRO – a dynamic tomato growth and yield model. *Trans. ASAE* 34.
- Spitters, C. J. T., Schapendonk, A. H. C. M. (1990): Evaluation of breeding strategies for drought tolerance in potato (LINTUL). *Plant and Soil* 123.
- Monteith, J. L. (1977): Climate and the efficiency of crop production in Britain. *Phil. Trans. R. Soc. B* 281.
- Greenwood, D. J. et al. (1990): Decline in percentage N of C3 and C4 crops with increasing plant mass. *Annals of Botany* 66.
- Tei, F., Benincasa, P., Guiducci, M. (2002): Critical nitrogen concentration in processing tomato. *European Journal of Agronomy* 18.
- Forsythe, W. C. et al. (1995): A model comparison for daylength as a function of latitude and day of year. *Ecological Modelling* 80.

**Tomate: Schnitt & Source–Sink**
- Xiao, S., van der Ploeg, A., Bakker, M., Heuvelink, E. (2004): Two instead of three leaves between tomato trusses. *Acta Hort.* 654. https://ishs.org/ishs-article/654_35/
- NIBIO (2023): Ein- vs. zweitriebige Tomaten, *Frontiers in Plant Science*. https://doi.org/10.3389/fpls.2023.1221163
- Triebschnitt und Traubenausdünnung als Source–Sink-Steuerung (Feldstudie, PMC4456573). https://pmc.ncbi.nlm.nih.gov/articles/PMC4456573

**Wärmesummen**
- UF/IFAS AE428: Growing degree days. https://edis.ifas.ufl.edu/publication/AE428
- Purdue MRCC: Growing degree day description. https://mrcc.purdue.edu/resources/growing-degree-day-description
- Oregon State EM 9305: Vegetable degree-day models. https://extension.oregonstate.edu/catalog/em-9305-vegetable-degree-day-models-introduction-farmers-gardeners

**Stickstoff (Deutschland)**
- LfL Bayern, Basisdaten Tab. 9c – N-Bedarfswerte Gemüse (2024). https://lfl.bayern.de/mam/cms07/iab/dateien/basisdaten25_tabelle_9c_20241125.pdf
- LfULG Sachsen, N-Bedarf Gemüse (2025). https://landwirtschaft.sachsen.de/download/Tab_9_N-Bedarf_Gemuese_u_Erdb_Ertrag_Nmin_2025_01_01.pdf
- LKSH, Stickstoffbedarfswerte für Gemüsekulturen. https://www.lksh.de/fileadmin/PDFs/Landwirtschaft/Duengung/Stickstoffbedarfswertefuer_Gemuesekulturen_und_Erdbeeren.pdf
- Feller, C.: Düngebedarf und Bedarfsermittlung mit N-Expert (BZL-Webseminar 2022). https://praxis-agrar.de/fileadmin/Medien/02_Klima_und_Umwelt/00_Sammlung/Klima/Web-Seminare/Feller_Duenebedarf-_und_Bedarfsermittlung.pdf

**Mischkultur / Intercropping**
- Brooker, R. W. et al. (2015): Improving intercropping: a synthesis of research in agronomy, plant physiology and ecology. *New Phytologist* 206.
- Metaanalyse 226 Feldversuche, Landersparnis (WUR). https://edepot.wur.nl/632108
- Metaanalyse LER (Mittel 1,26). https://pmc.ncbi.nlm.nih.gov/articles/PMC9011192
- Kohl-Mischkultur-Metaanalyse. https://pmc.ncbi.nlm.nih.gov/articles/pmid/36595678
- Datensatz Obst-/Gemüse-Intercropping inkl. LER. https://link.springer.com/article/10.1038/s41597-023-02831-7
- Uvah, I. I. I., Coaker, T. H. (1984): Effect of mixed cropping on some insect pests of carrots and onions. *Entomologia Experimentalis et Applicata* 36.
- Chalker-Scott, L.: *The Myth of Companion Planting.* Washington State University.
- Franck, G. (1980): *Gesunder Garten durch Mischkultur.* (Referenz für überlieferte Nachbarschaftstabellen)

> Hinweis: Mehrere Zahlen oben (T_basis, K_c, Gradtag-Summen) sind Größenordnungen aus der Literatur. Vor der Umsetzung werden sie pro Kultur aus den Originaltabellen übernommen und mit Quelle in den Kulturdaten hinterlegt.
