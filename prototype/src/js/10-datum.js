// ---------- Datum ----------
// "Heute": im Beispiel der 21. Mai 2026, mit echtem Kalender das heutige Datum (Tag im Jahr ohne Schalttag)
let TODAY = 141, NOWY = 2026;
// Gartenjahr: Tag 1 liegt immer kurz nach der Wintersonnenwende. Auf der Südhalbkugel ist das der 1. Juli (Regionsfeld `jahrAb: 7`).
// Alle Tageszahlen im Spiel und in den Paketen sind Tage im Gartenjahr; nur hier und bei der Sonne wird daraus ein Datum. Das Jahr heißt nach seinem Anfang.
let MVOR = 0; // so viele Monate beginnt das Gartenjahr nach dem Januar; setzt 15-region.js
const tagInJahr = (m, d) => { for (let i = 0, q = m; i < 12; i++, q = (q + 11) % 12) { if (q === MVOR % 12) return d; d += MD[(q + 11) % 12]; } return d; }; // Monat 0–11 und Tag → Tag im Gartenjahr
const jahrVon = (y, m) => (m < MVOR ? y + 1 : y); // Kalenderjahr zu Gartenjahr und Monat
let ZVOR = 0, ECHTKAL = false; // Zeit der Region: Das Spiel rechnet überall ab 2026, gezeigt wird ab REG.jahr (15-region.js); mit echtem Kalender gilt das echte Jahr
const jahrZ = (y) => (ECHTKAL ? y : y + ZVOR); // Jahr, wie es im Garten heißt
const jahrT = (y0, y = jahrZ(y0)) => (MVOR ? y + '/' + String((y + 1) % 100).padStart(2, '0') : '' + y);
const dreh12 = (a, n = MVOR) => (n && Array.isArray(a) && a.length === 12 ? a.slice(n).concat(a.slice(0, n)) : a); // Januar … Dezember → ab Beginn des Gartenjahrs
const realNow = () => { const n = new Date(), m = n.getMonth(); return [n.getFullYear() - (m < MVOR ? 1 : 0), Math.min(365, tagInJahr(m, m === 1 ? Math.min(28, n.getDate()) : n.getDate()))]; };
// Heute im Spiel: der Tag, bis zu dem wirklich gespielt wurde. Mit echtem Kalender ist es das echte Datum.
// Wer am Rad oder an der Zeitleiste dreht, schaut in „Planen“ nur voraus oder zurück; läuft die Zeit von heute aus weiter, geht heute mit (99-start.js).
const HEUT = { y: 2026, d: 141 };
const setCalendar = (real) => { ECHTKAL = !!real; if (real) [NOWY, TODAY] = realNow(); else { NOWY = 2026; TODAY = 141; } if (real) { HEUT.y = NOWY; HEUT.d = TODAY; } };
const WDN = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const wdOf = (y, d) => { const [dd, m] = dm(d); return WDN[new Date(jahrZ(jahrVon(y, m)), m, dd).getDay()]; }; // Tag im Jahr ohne Schalttag
const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const MONL = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const dm = (doy) => { let d = Math.max(1, Math.min(365, Math.floor(doy))), i = 0, m = MVOR; while (i < 11 && d > MD[m]) { d -= MD[m]; i++; m = (m + 1) % 12; } return [d, m]; }; // Tag im Gartenjahr → [Tag, Monat 0–11]
const fmt = (doy) => { const [d, m] = dm(doy); return d + '. ' + MON[m]; };
const monG = (a, i) => a[(i + MVOR) % 12]; // i-ter Monat des Gartenjahrs aus einer Liste Januar … Dezember
const mFrac = (doy) => { const [d, m] = dm(doy); return (m - MVOR + 12) % 12 + (d - 1 + (doy % 1)) / MD[m]; };
const fromM = (mf) => { mf = ((mf % 12) + 12) % 12; const m = Math.floor(mf); let d = 0; for (let i = 0; i < m; i++) d += monG(MD, i); return d + 1 + (mf - m) * monG(MD, m); };
// Monatsnamen in Texten des Spiels meinen das Jahr der Nordhalbkugel; mj('im Juni') sagt auf der Südhalbkugel „im Dezember“ (nicht bei nordjahr: true)
let NORDJAHR = false;
const mj = (t) => (MVOR && !NORDJAHR && t ? t.replace(/(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)(?![a-zäöü])/g, (w) => monG(MONL, MONL.indexOf(w))) : t);
const SS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const cl01 = (v) => Math.max(0, Math.min(1, v));
const kg = (v) => (v < 10 ? v.toFixed(1) : Math.round(v).toString()).replace('.', ',');
