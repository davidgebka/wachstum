// ---------- Regionen: Rahmen (docs/10-regionen-umbau.md, R2) ----------
// Alles, was an einer Gegend hängt, steht in einem Datenpaket je Region (15-region-<schlüssel>.js). Kulturen und Tiere lesen
// nur vom aktiven Paket (REG, 15-region.js). Welche Region aktiv ist, steht im Profil (12-profil.js); jeder Standort in LOCS
// gehört zu genau einer Region. Eine Region wechseln heißt: Profil speichern und die Seite neu laden.
// Pflichtfelder eines Pakets: n (Name), loc0 (Standort des Standardgartens), win (Saatfenster), birds (Vögel, je Art mit ro = Rollen).
// Weitere Felder (R6): cats (Katzen der Nachbarschaft; ohne Eintrag kommt nur Mimi), fauna (Wildtiere nach Rolle, z. B. schnecke).
// pets (R6b): { arten: ['hund', 'katze'], start: [Tier, …] }. arten sind Schlüssel aus PETSP (16-haustiere.js) und bestimmen, was man im
// Charaktermenü aufnehmen kann; start ist die Liste für den Standardgarten, je Tier { sp, n, … Aussehen }. Ohne Eintrag gibt es nur den
// Hund wie vor R6b. Ein Garten mit eigener Liste (GARD.pets, höchstens drei Tiere) behält sie.
// Vorgesehen, noch von keinem Paket genutzt: guests (wilde Gäste mit Schaden und Gegenmaßnahme, z. B. Japanmakak: holt Obst und
// Gemüse, Gegenmaßnahme Netz oder Zaun; wie die Katzen kein Haustier) und pests (Schädlinge mit Saison, heute fest in 40-simulation.js).

const regMon = (on, v, off) => Array.from({ length: 12 }, (_, m) => (on.includes(m + 1) ? v : off || 0));
const regYr = (s, w) => regMon([1, 2, 3, 11, 12], w, s); // Sommerwert s, Winterwert w (November bis März)
const REGIONS = {};
