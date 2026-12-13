// ---------- Datum ----------
// "Heute": im Beispiel der 21. Mai 2026, mit echtem Kalender das heutige Datum (Tag im Jahr ohne Schalttag)
let TODAY = 141, NOWY = 2026;
const realNow = () => { const n = new Date(), y = n.getFullYear(), leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0); let d = Math.floor((Date.UTC(y, n.getMonth(), n.getDate()) - Date.UTC(y, 0, 1)) / 864e5) + 1; if (leap && n.getMonth() > 1) d--; return [y, Math.min(365, d)]; };
const setCalendar = (real) => { if (real) [NOWY, TODAY] = realNow(); else { NOWY = 2026; TODAY = 141; } };
const WDN = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const wdOf = (y, d) => { const [dd, m] = dm(d); return WDN[new Date(y, m, dd).getDay()]; }; // Tag im Jahr ohne Schalttag
const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const MONL = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const dm = (doy) => { let d = Math.max(1, Math.min(365, Math.floor(doy))), m = 0; while (m < 11 && d > MD[m]) { d -= MD[m]; m++; } return [d, m]; };
const fmt = (doy) => { const [d, m] = dm(doy); return d + '. ' + MON[m]; };
const mFrac = (doy) => { const [d, m] = dm(doy); return m + (d - 1 + (doy % 1)) / MD[m]; };
const fromM = (mf) => { mf = ((mf % 12) + 12) % 12; const m = Math.floor(mf); let d = 0; for (let i = 0; i < m; i++) d += MD[i]; return d + 1 + (mf - m) * MD[m]; };
const SS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const cl01 = (v) => Math.max(0, Math.min(1, v));
const kg = (v) => (v < 10 ? v.toFixed(1) : Math.round(v).toString()).replace('.', ',');
