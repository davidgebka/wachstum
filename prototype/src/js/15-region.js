// ---------- Aktive Region ----------
// Aus dem Profil; eine unbekannte Region (älterer oder fremder Stand) fällt auf Süddeutschland zurück.
const REGK = REGIONS[PROFILE.reg] ? PROFILE.reg : 'sued', REG = REGIONS[REGK];
const birdOf = (k) => REG.birds.find((b) => b.k === k);
// Monat (0–11) zu einem Tag im Jahr
const monthOf = (d) => Math.min(11, Math.floor((Math.max(1, d) - 1) / 30.5));
