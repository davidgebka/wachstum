# Papier-Puppen-Stil – Verbindlicher Stil-Vertrag (Baseline ab 21.12.2026)

Dieser Vertrag hält den abgenommenen **Bézier-Hybrid-Stil** der Gärtnerin (`deefa24`, Etappe 3c) verbindlich fest. Alle künftigen Ergänzungen im Charakter-Editor (`PUP_KAT`), neue regionale Kleidungsstücke/Requisiten sowie die neuen Papier-Puppen-Tiere (`TIER_FORMEN` / `TIER_KAT`) müssen sich an diese Regeln halten.

---

## 1. Geltende Ausgangslage (Baseline)

- **Figuren-Geometrie:** `prototype/src/js/00m2-puppe-formen.js` (`PUP_FORMEN`) – kubische Bézier-Pfade (`Path2D`) für Kopf, Gesichtslinien, Brille, Vorder-/Rückhaar und Dutt in allen 5 Ansichten (`f`, `q`, `s`, `qb`, `b`).
- **Figuren-Renderer & Katalog:** `prototype/src/js/00n-puppe-katalog.js` (`PUP_KAT`, `NATIV_PUP`).
- **Live-Ansichten im Garten:** `prototype/src/js/64-figur.js` nutzt die lebendigen 3/4-Ansichten (`q`, `qb`, `b`, `s`).
- **Palette:** `prototype/src/js/00l-paletten-labor.js` (`siebdruck`, inkl. `Haut4` und `Grau`).
- **Abgeleiteter Tier-Rig:** `prototype/src/js/00m3-tier-formen.js` (`TIER_FORMEN`) + `prototype/src/js/00o-tier-katalog.js` (`TIER_KAT`, `NATIV_TIER`).

---

## 2. Raster, Proportionen und Ansichten

### Figuren (`200×240`)
- Logische Zeichenfläche: `200×240`, horizontale Mitte `x = 100`, Standlinie/Boden `y = 231`.
- Pflichtansichten: `f` (vorn), `q` (3/4 vorn), `s` (Seite), `qb` (3/4 hinten), `b` (hinten). Spiegeln deckt die übrigen Richtungen ab.
- Silhouette:
  - kompakter Kopf mit weicher Haut-Außenkontur (ohne Löcher);
  - klar sichtbarer, kurzer gebogener Hals in runden Kragen (kein „Schulterzucken“);
  - abgerundete Raglan-Schultern, höhere Taille, schlanke Beine;
  - weiche, wuchtige Flachpapier-Requisiten (z. B. Werkzeuggürtel, Gießkanne, Spaten, Strohhut).

### Größere Tiere (`128×96`)
- Logische Zeichenfläche: `128×96`, Bodenlinie `y = 90`, Blickrichtung nach rechts (Spiegeln für links).
- Gleiche Papier-Proportionen wie die Gärtnerin: leicht gedrungener, freundlicher Körper, klar lesbare Silhouette auch bei kleiner Spielfigur.

---

## 3. Farbe, Kanten und Schattierung

1. **Keine harte schwarze Außenkontur** um die Gesamtfigur oder das Gesamttier (`Papierkante` bleibt komplett aus). Trennung entsteht allein über Flächenkontrast und Tonstufen.
2. **Flache Papierflächen** mit genau **zwei abgeleiteten Stufen** je Material:
   - `dk(col, amt)` für Schatten/Ferne (z. B. hinteres Bein, hinteres Ohr, Rückhaar im Profil);
   - `lt(col, amt)` für helle Aufsätze (z. B. Krempe, Brustfleck, Krempelkante, Pfoten).
3. **Rollenfarben statt hartcodierter Hex-Werte:** Kleidung, Haut, Haar, Fell, Schuhe und Akzente werden über `inkPal()` / `roleCol()` aus der aktiven Palette bezogen. Ausnahmen nur für rein technische Neutrale/Halbtransparenzen (z. B. Wasserstrahl, Metallglanz, Augenglanz).
4. **Gesichts- und Augenlinien:** weiche, ausreichend dicke Bézier-Striche oder gefüllte Ringflächen (z. B. Brillenränder), damit sie auch in kleiner Darstellung (`#chrPrev`, Optionen `.th`, Handy) nicht flimmern.

---

## 4. Ebenen-Reihenfolge (Schichtung)

### Figur (`NATIV_PUP.draw`)
1. Rückhaar / Zopf (`hairB`, `bun`, `zopf`)
2. Rück-Requisiten
3. Beine & Schuhe (fernes Bein dunkler über `dk`)
4. Torso / Oberteil / Mantel (bei `regen`/`winter` mit `coatPad` nach außen versetzte Ärmel und Fäustlinge)
5. Gürtel / Latzhose (`isBack` = **nur** gekreuzte X-Träger, **kein** vorderer Brustlatz)
6. Hals
7. Kopf (feste Haut-Außenkontur)
8. Bart, Gesichtslinien (Brauen, Augen/Blink, Nase, Wangen, Mund), Sommersprossen, Brille
9. Vorderhaar (`hairF`)
10. Kopfbedeckung (`hat`, `full` beachtet Haarkontur)
11. Front-Requisiten (Gießkanne, Schlauch, Korb, Spaten/Grabgabel, Rechen, Erntestück)

### Größere Tiere (`NATIV_TIER`)
1. Rute (`tail`)
2. Fernes Hinter- und Vorderbein (`legBackFar`, `legFrontFar`, abgedunkelt über `dk`)
3. Körper / Bauch / Brustfleck / Fellmuster (`body`, `chest`, `marking`)
4. Nahes Hinter- und Vorderbein (`legBackNear`, `legFrontNear`)
5. Fernes Ohr (`earBack`)
6. Kopf & Schnauze (`head`, `muzzle`, `maske`)
7. Nahes Ohr (`earFront`)
8. Gesicht (Auge nach Stimmung `open`/`closed`/`happy`, Nase, Mund/Zunge, Schnurrhaare/Wangen)
9. Posen-Effekte (z. B. Schlaf-`z z`, Grab-Krümel)

---

## 5. Kompositions- und Sicherheitsregeln für neue Katalog-Einträge

- **Daten vor Code (E18):** Neue Frisuren, Bärte, Hüte, Kleidung, Muster, Schuhe, Extras und Tiere werden **zuerst** in `PUP_KAT` bzw. `TIER_KAT` mit Metadaten angelegt (`full`, `long`, `bare`, `bun`, `ears`, `tail`, `pattern`).
- **Keine hartcodierten Regionen im Renderer:** Regionale Teile (z. B. `sugegasa`, künftige Trachten oder Wildtiere) nutzen dieselben Zeichen-Helfer (`p2d`, `rrect`, `dk`, `lt`, `inkPal`).
- **Bruchzahlige Frame-Werte absichern:** Jede Posen- oder Requisiten-Tabelle greift **immer** über `Math.floor(Math.abs(f)) % N` zu, niemals über `f % N`.
- **Geschlossene Übergänge bei Hocke/Sitz:** Bei `kneel`/`sit` immer das Becken/Oberschenkel-Segment mitzeichnen, damit keine Lücke zwischen Taille und Knien entsteht.
- **Abwärtskompatible Aufruf-Signaturen:** `drawChr`, `drawDog(g, o, pose, f)` und `drawCat(g, pose, f)` behalten ihre bestehenden Signaturen.

---

## 6. Pflichtprüfung vor Übernahme neuer Optionen

1. `python3 prototype/build.py` läuft ohne Fehler durch.
2. `tests/puppe-katalog.spec.js` (und `tests/runde13.spec.js` / `tests/runde16.spec.js`) sind grün:
   - 0 Konsolen- und Seitenfehler beim Laden;
   - jeder `PUP_KAT`-Eintrag und jede Tier-Pose liefert `>= 2000` (Figur) bzw. `>= 700` (Tier) opake Pixel;
   - `water` ≠ `water + { tool: 'hose' }`.
3. Kontaktbogen visuell gegen die Referenz-Gärtnerin prüfen (keine Lücken, keine überdeckten Fäustlinge/Werkzeuge, kein vorderer Latz auf dem Rücken).
