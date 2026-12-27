// ---------- Unkraut (F6, #30): keimt je Feld, nimmt Wasser, Stickstoff und jungen Pflanzen das Licht ----------
// Bewuchs 0..1 je Feld. Er zählt ab dem Tag, an dem ein Garten die Mechanik kennenlernt (GARD.unkraut), nie rückwirkend. Auf Wasser, Stickstoff und
// Ertrag wirkt er nur an gelebten Tagen (bis st.day); Vorschau und Sterne nehmen an, dass künftig gejätet wird.
// Belegt ist die Größenordnung: kritisch sind die ersten vier bis sechs Wochen nach Saat oder Pflanzung. Die einzelnen Zahlen sind geschätzt.
const UK = {
  rate: 0.15,     // Zuwachs je Tag bei 20 °C und feuchtem Boden: ein ungejätetes Beet ist nach sechs bis acht warmen Wochen halb zugewachsen
  neu: 0.03,      // nach dem Jäten bleiben Keimlinge
  mulch: 0.2,     // unter Stroh oder Grasschnitt wächst es fünfmal langsamer und bleibt lückig
  hoch: 0.6,      // Kompostfüllung im Hochbeet bringt weniger Samen mit als Gartenboden
  schatten: 0.7,  // ein geschlossener Bestand nimmt dem Unkraut so viel Platz
  licht: 0.65, wasser: 0.3, stick: 0.006, // Verlust je Tag bei vollem Bewuchs
  aufgabe: 0.35, dringend: 0.6
};
const ukBank = (b) => { const v = GARD.unkraut && GARD.unkraut.bank && GARD.unkraut.bank[b.id]; return v || 1; }; // Samenvorrat im Boden, 1 = üblich
const ukVon = (y) => { if (!GARD.unkraut) GARD.unkraut = { y: st.year, d: Math.floor(st.day) }; const u = GARD.unkraut; return u.y < y ? 1 : u.y === y ? u.d : 999; };
const ukBis = (y) => (y < st.year ? 366 : Math.floor(st.day));
const sanUnkraut = (g) => {
  const u = g.unkraut; if (!u || typeof u !== 'object' || !Number.isFinite(+u.y)) { delete g.unkraut; return; }
  const bank = {}; Object.entries(u.bank || {}).forEach(([k, v]) => { if (/^[A-Za-z0-9]{1,5}$/.test(k)) bank[k] = fin(v, 0.5, 2, 1); });
  g.unkraut = Object.assign({ y: Math.round(fin(u.y, 2000, 2200, Y0)), d: Math.round(fin(u.d, 1, 366, 1)) }, Object.keys(bank).length ? { bank } : {});
};
// ein Tag Wachstum: Wärme (ab 4 °C), Feuchte, Mulch, Boden, Schatten der Kultur (g = Bestand 0..1), Region
const ukWarm = (b, d) => { const K = b && b._hk && b._hk.th ? b._hk : null; return K ? [K.tx[d], K.tn[d]] : [WX.tmax[d], WX.tmin[d]]; }; // im beheizten Glashaus zählt die Luft drinnen
const ukTag = (u, b, d, W, g, mu) => {
  if (!bedKann(b, 'weed')) return 0;
  const K0 = b && b._hk && b._hk.th ? b._hk : null;
  const tx = K0 ? K0.tx[d] : WX.tmax[d], tn = K0 ? K0.tn[d] : WX.tmin[d], tm = (tx + tn) * 0.5;
  if (tn < -4) return Math.max(UK.neu, u * 0.97);
  const r = UK.rate * ((REG.unkraut || {}).stark || 1) * Math.min(1.2, Math.max(0, (tm - 4) / 16)) * Math.min(1, W / (0.4 * b.wc)) * (mu ? UK.mulch : 1) * (b.type === 'hoch' ? UK.hoch : 1) * ukBank(b);
  const K = (1 - UK.schatten * g) * (mu ? 0.3 : 1); return u > K ? u - 0.02 * (u - K) : u + r * u * (1 - u / K);
};
const ukAt = (c, d) => (c.us ? c.us[dI(d)] : 0);
const ukBeet = (b, d) => b.cells.reduce((s, c) => s + ukAt(c, d), 0) / Math.max(1, b.cells.length);
// welche Arten gerade wachsen
const ukArten = (d) => ((REG.unkraut || {}).arten || []).filter((a) => d >= a.von && d <= a.bis);
const ukNamen = (d) => { const a = ukArten(Math.floor(d)).map((x) => x.n); return a.length ? listK(a) : 'Unkraut'; };
// Junge Pflanzen im Beet? Dann drängt es: sie werden überwachsen
const ukJung = (b, d) => b.cells.some((c) => { const p = phaseOf(c, d); return p && !isPerennial(p.k) && SS(p.a, p.m, d) < 0.5; });
// Bei Kälte wächst kaum etwas, und der Bewuchs schützt den nackten Boden vor dem Auswaschen: Dann meldet sich keine Aufgabe (Wochenmittel unter 8 °C)
const ukZeit = (d, b) => { let s = 0; const q = dI(d); for (let i = 0; i < 7; i++) { const e = Math.max(1, q - i); const w = ukWarm(b, e); s += (w[0] + w[1]) / 14; } return s >= 8; };
const ukTask = (b, d) => { const u = ukBeet(b, d); return ukZeit(d, b) && u > UK.aufgabe && !recent('weed', b, Math.floor(d), 3) ? { n: u > UK.dringend || ukJung(b, d), u } : null; };
const ukSatz = (b, d) => {
  const u = ukBeet(b, d), bk = ukBank(b);
  return 'Bewuchs ' + pct(u) + ': ' + ukNamen(d) + '. ' + (grassMulchOn(b, d) ? 'Der Mulch hält das meiste klein. ' : 'Mulch würde das meiste davon abhalten. ') + (bk > 1.25 ? 'Im Boden liegen noch viele Samen vom letzten Jahr. ' : bk < 0.8 ? 'Weil du letztes Jahr fleißig warst, keimt hier weniger. ' : '');
};
// Neuer Tag: neu rechnen, sobald der Bewuchs etwas ausmacht, höchstens einmal je Woche (ein Durchlauf kostet 20 bis 80 ms)
let ukD = 0;
const ukNeuerTag = (d) => { if (Math.abs(d - ukD) < 7) return; ukD = d; if (BEDS.some((b) => ukBeet(b, d) > 0.15)) { runSim(); scheduleThumbs(); } };
// Jahreswechsel: „Ein Jahr Samen, sieben Jahre Jäten“ – was lange stand, hat ausgesamt
const ukJahr = () => {
  if (!GARD.unkraut) return; const bank = {};
  const u0 = jt(120, 's'), u1 = jt(300, 'a'); BEDS.forEach((b) => { const v = b.cells.reduce((s, c) => { let m = 0; for (let d = u0; d <= u1; d++) m += ukAt(c, d) > 0.5 ? 1 : 0; return s + m; }, 0) / b.cells.length / (u1 - u0), von = ukVon(st.year); if (von > 200) { bank[b.id] = ukBank(b); return; } bank[b.id] = +Math.max(0.5, Math.min(2, ukBank(b) * 0.75 + 0.05 + 1.6 * v)).toFixed(2); });
  GARD.unkraut.bank = bank;
};
