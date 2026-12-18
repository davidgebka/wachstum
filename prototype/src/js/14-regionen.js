// ---------- Regionen: Rahmen (docs/10-regionen-umbau.md, R2) ----------
// Alles, was an einer Gegend hängt, steht in einem Datenpaket je Region (15-region-<schlüssel>.js). Kulturen und Tiere lesen
// nur vom aktiven Paket (REG, 15-region.js). Welche Region aktiv ist, steht im Profil (12-profil.js); jeder Standort in LOCS
// gehört zu genau einer Region. Eine Region wechseln heißt: Profil speichern und die Seite neu laden.
// Pflichtfelder eines Pakets: n (Name), loc0 (Standort des Standardgartens), win (Saatfenster), birds (Vögel, je Art mit ro = Rollen).
// Weitere Felder (R6): cats (Katzen der Nachbarschaft; ohne Eintrag kommt nur Willy), fauna (Wildtiere nach Rolle, z. B. schnecke).
// pets (R6b): { arten: ['hund', 'katze'], start: [Tier, …] }. arten sind Schlüssel aus PETSP (16-haustiere.js) und bestimmen, was man im
// Charaktermenü aufnehmen kann; start ist die Liste für den Standardgarten, je Tier { sp, n, … Aussehen }. Ohne Eintrag gibt es nur den
// Hund wie vor R6b. Ein Garten mit eigener Liste (GARD.pets, höchstens drei Tiere) behält sie.
// Vorgesehen, noch von keinem Paket genutzt: guests (wilde Gäste mit Schaden und Gegenmaßnahme, z. B. Japanmakak: holt Obst und
// Gemüse, Gegenmaßnahme Netz oder Zaun; wie die Katzen kein Haustier) und pests (Schädlinge mit Saison, heute fest in 40-simulation.js).
// Bild und Klang (R7): shed (erlaubte Wände, Dächer, Eindeckungen, Türen, Fenster und Farben des Schuppen-Baukastens, dazu kit = Startschuppen;
// ohne kit gilt der Standardschuppen), edge (Einfassung am Gartenrand: 'keine' | 'holzzaun' | 'trockenmauer' | 'bambus'; den Holzzaun gibt es noch
// nicht als Bild), ground (soil: zwei Erdtöne der Beete, path: Wegbelag, lawn: Rasenfarben je Jahreszeit und Rand), scene (sky: Himmel hell/dunkel,
// hemi: Himmels- und Bodenlicht, sun: Sonnenlicht, hill: Hügel am Horizont hell/dunkel, haze: Dunst), g0 (Standardgarten als Funktion; ohne Eintrag
// der Standardgarten aus 30-garten.js), amb (Umgebungsgeräusche: { k: 'glocke' | 'moewe' | 'zikade' | 'frosch' | 'windspiel', von, bis (Tag im Jahr),
// p (Gewicht) }), say (Sprüche nach Schlüssel: Liste ersetzt, null entfernt, { add: [...], del: [...] } ergänzt oder streicht einzelne Sätze).
// Etappe 1b: water (Wasserquellen: quellen und geraete mit Wirkungsgrad eff, Aufbau und Quelle der Werte in 15-region-sued.js) und pause (Vesper u. Ä.:
// Orte, Essen, Trinken, Dauer, Sprüche; Mechanik in 91-leben.js). Pakete ohne eigenes Feld übernehmen das von Süddeutschland (...S).
// Pakete mit wip: true sind in keinem Menü wählbar (nur über __api.switchRegion). Ein Paket, das auf Süddeutschland aufbaut, steht in REGDEF
// als Funktion (S) => Paket; 15-region.js legt sie an, sobald alle Dateien geladen sind (die Dateien liegen alphabetisch vor Süddeutschland).
const regMon = (on, v, off) => Array.from({ length: 12 }, (_, m) => (on.includes(m + 1) ? v : off || 0));
const regYr = (s, w) => regMon([1, 2, 3, 11, 12], w, s); // Sommerwert s, Winterwert w (November bis März)
const REGIONS = {}, REGDEF = {};
