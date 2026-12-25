// ---------- Strom vom Schuppendach (Roadmap Phase 6.5): Modell ----------
// Ertrag je Tag = Modulleistung × Monatsertrag je kWp × Wetter × Ausrichtung × Schatten.
// Monatsertrag je Standort aus dem PVGIS-Rechner der EU (PVGIS 5.3, abgerufen Dezember 2026): 1 kWp, 14 % Systemverluste,
// 15° nach Süden geneigt wie ein Pultdach; im Mittel der Jahre, also schon mit dem üblichen Wetter (Ulm 1 056 kWh im Jahr).
// Die Werte je Standort stehen in LOCS[k].pvm (40-simulation.js, dort mit Quelle); ein Standort ohne eigene Werte nimmt die von Ulm.
// Neigung und Ausrichtung (F6): Aus dem Monatswert wird die Globalstrahlung zurückgerechnet, in direkte und diffuse Strahlung geteilt
// (Erbs u. a. 1982) und auf die wirkliche Dachfläche umgelegt (Liu und Jordan 1963, Bodenreflexion 0,2). Geprüft an PVGIS für Ulm:
// 10° Süd 1 032 statt 1 027 kWh im Jahr, Satteldach 30° je zur Hälfte Ost und West 907 statt 908 kWh.
// Ein Modul hat 400 Wp. Zwei Module bringen in Ulm im Juni rund 3,7 kWh am Tag, im Dezember etwa 0,7 kWh.
// Akku 1 kWh (Lade- und Entladeverluste zusammen 10 %). Tagsüber versorgt das Dach die Tagverbraucher in der
// gewählten Reihenfolge, der Überschuss lädt den Akku, der Rest verfällt. Abends kommt alles aus dem Akku.
const pvmOf = () => (LOCS[GARD.loc] && LOCS[GARD.loc].pvm) || LOCS.ulm.pvm; // kWh je kWp und Tag, Januar bis Dezember
const PVKWP = 0.4, BATT = 1.0;
// Lage der Module: [Neigung, Abweichung von Süden (Ost negativ), Anteil] im Bogenmaß, dazu der Text. Pultdächer fallen zur Tür hin ab, der Schuppen lässt sich in vier Richtungen drehen.
const pvLage = (k) => {
  k = k || kitOf(); const D = shedDim(k).d, stil = stilOf(k), rot = GARD.shed.rot || 0, quer = rot % 180 !== 0, vorn = { 0: 0, 90: -90, 180: 180, 270: 90 }[rot], r = Math.PI / 180, n = Math.max(1, k.solar || 0), a = Math.ceil(n / 2) / n;
  if (k.roof === 'sattel') { const b = Math.atan(2 * (STEIG[stil] || STEIG.gartenhaus)); return { f: quer ? [[b, 0, a], [b, 180 * r, 1 - a]] : [[b, -90 * r, a], [b, 90 * r, 1 - a]], t: Math.round(b / r) + '° geneigt nach ' + (quer ? 'Süden und Norden' : 'Osten und Westen') }; }
  if (k.roof === 'flach') return { f: [[PVFLACH, vorn * r, 1]], t: 'mit 10° nach ' + TUERNACH[rot] + ' aufgeständert' };
  const b = Math.atan(0.3 * (stil === 'rustico' ? 0.75 : 1) + 0.05 / D); return { f: [[b, vorn * r, 1]], t: Math.round(b / r) + '° geneigt nach ' + TUERNACH[rot] };
};
// Tagessummen in Monatsmitte: Strahlung außerhalb der Lufthülle (kWh/m²) und direkte Strahlung auf der Fläche im Verhältnis zur Ebene
const pvGeo = (m, b, az) => {
  const n = monG([17, 47, 75, 105, 135, 162, 198, 228, 258, 288, 318, 344], m), de = 23.45 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + n) / 365), sL = Math.sin(LAT), cL = Math.cos(LAT), sd = Math.sin(de), cd = Math.cos(de); let h0 = 0, eb = 0, fl = 0;
  for (let i = -48; i <= 48; i++) { const w = i * 2.5 * Math.PI / 180, sh = sL * sd + cL * cd * Math.cos(w); if (sh <= 0.02) continue;
    const tr = Math.pow(0.7, Math.pow(1 / sh, 0.678)), sued = cd * Math.cos(w) * sL - sd * cL, west = cd * Math.sin(w);
    h0 += 1.367 * (1 + 0.033 * Math.cos(2 * Math.PI * n / 365)) * sh / 6; eb += tr * sh; fl += tr * Math.max(0, sh * Math.cos(b) + Math.sin(b) * (sued * Math.cos(az) + west * Math.sin(az))); }
  return [h0, fl / eb];
};
const pvRatio = (kt, rb, b) => { const fd = Math.max(0.15, Math.min(0.95, 1.311 - 3.022 * kt + 3.427 * kt * kt - 1.821 * kt * kt * kt)); return (1 - fd) * rb + fd * (1 + Math.cos(b)) / 2 + 0.2 * (1 - Math.cos(b)) / 2; };
// Faktor je Monat gegen das Pultdach mit 15° nach Süden, für das die Monatswerte gelten
const pvFaktor = (() => { let key = '', f = null; return (lage) => { const zurSonne = LAT < 0 ? Math.PI : 0; // die Monatswerte gelten für 15° zur Sonne hin, auf der Südhalbkugel also nach Norden
  const L = lage || pvLage(), k = JSON.stringify([GARD.loc, LAT, L.f]); if (k === key) return f; key = k; const B15 = 15 * Math.PI / 180;
  return (f = pvmOf().map((v, m) => { const h = v / 0.8, [h0, r15] = pvGeo(m, B15, zurSonne); let kt = 0.45; for (let i = 0; i < 25; i++) kt = Math.min(0.8, h / pvRatio(kt, r15, B15) / h0);
    return L.f.reduce((s, [b, az, w]) => s + w * pvRatio(kt, pvGeo(m, b, az)[1], b), 0) / pvRatio(kt, r15, B15); }));
}; })();
const pwrOf = () => GARD.power || PWR0();
const solarN = () => ((GARD.shed && GARD.shed.kit) ? GARD.shed.kit.solar || 0 : 0);
const netz = () => stromArt() === 'netz';
const stromDa = () => netz() || (stromArt() === 'solar' && solarN() > 0);
// Sonnenuntergang (Stunde, Ortszeit) am Tag d
const sunsetH = (d) => { const hm = mittag(); for (let h = Math.floor(hm + 11.75); h > hm; h -= 0.25) if (sunAt(d, h).el > 0) return h; return hm; }; // Mitternachtssonne: gegen Mitternacht, Polarnacht: mittags
const sunriseH = (d) => { const hm = mittag(); for (let h = Math.ceil(hm - 11.75); h < hm; h += 0.25) if (sunAt(d, h).el > 0) return h; return hm; };
// Bedarf eines Verbrauchers am Tag d: [Tag, Abend] in kWh
const lightHours = (d) => { const L = pwrOf().lights, ss = sunsetH(d) + 0.5; return L.timer ? Math.max(1, 22 - ss) : Math.max(0, 24 - ss + sunriseH(d) - 0.5); };
// Tage mit Vorkultur auf der Fensterbank (wie sillNow in 87-vorkultur.js, das beim ersten Rechnen noch nicht geladen ist)
let SILL = new Uint8Array(367);
const sillDays = () => { const a = new Uint8Array(367); cells.forEach((c) => c.plan.forEach((p) => { if (!preOf(p)) return; const s = p.a - PRE[p.k]; if (s < 1) return; for (let d = s; d < p.a && d <= 366; d++) a[d] = 1; })); return a; };
const consNeed = (k, d, wat) => {
  const P = pwrOf(); if (!P.on[k] || (kabelDa() && k !== 'lights')) return [0, 0]; // am Verlängerungskabel hängt nur Licht
  if (k === 'vork') return SILL[d] ? [0.45, 0.25] : [0, 0];
  if (k === 'pump') return GARD.ups && GARD.ups.pump ? [0.06 * (wat[d] || 0), 0] : [0, 0];
  if (k === 'drip') return d >= seas('tropfVon') && d <= seas('tropfBis') ? [0.05, 0] : [0, 0];
  if (k === 'fountain') return GARD.pond && d >= seas('brunnenVon') && d <= seas('brunnenBis') ? [0.3, 0] : [0, 0];
  if (k === 'robo') return [roboBedarf(d), 0];
  if (k === 'lights') return [0, (P.lights.col === 'bunt' ? 0.006 : 0.004) * lightHours(d)];
  if (k === 'lamp') return [0, 0.02];
  return [0, 0];
};
// Anteil der Sonne, der das Dach erreicht (Bäume und Hecken werfen Schatten), je Lichttag gewichtet nach Sonnenhöhe
const roofShade = (d) => {
  const k = kitOf(), S = shedDim(k), px = GARD.shed.x, pz = GARD.shed.z, py = S.h + 0.45, sun = sunSamples(d), TL = treeAt(d), HS = hedgeAt(st.year, d);
  let all = 0, lit = 0;
  sun.forEach(([, , sx, sy, sz]) => { all += sy; for (let u = 0; u < TL.length; u++) { const tr = TL[u], rr = tr[3]; if (rr <= 0) continue; const cx = tr[0] - px, cy = tr[2] - py, cz = tr[1] - pz, t = cx * sx + cy * sy + cz * sz; if (t > 0 && cx * cx + cy * cy + cz * cz - t * t < rr * rr) return; } if (HS.length && hedgeHit(HS, px, py, pz, sx, sy, sz)) return; lit += sy; });
  return all ? lit / all : 1;
};
// Wetterfaktor je Tag (Regen = trüb), je Monat auf den Mittelwert 1 gebracht
const pvWeather = () => {
  const w = new Float32Array(367), mo = monthOf;
  for (let d = 1; d <= 366; d++) { const r = WX.rain[d], r0 = WX.rain[d - 1] || 0; w[d] = r >= 5 ? 0.3 : r >= 1 ? 0.55 : r0 >= 2 ? 0.8 : 1.15; }
  const sum = new Float32Array(12), n = new Float32Array(12); for (let d = 1; d <= 366; d++) { sum[mo(d)] += w[d]; n[mo(d)]++; }
  for (let d = 1; d <= 366; d++) w[d] /= sum[mo(d)] / n[mo(d)] || 1;
  return w;
};
let POWER = null;
const powerSim = () => {
  const N = solarN(), y = st.year, P = pwrOf(), keys = P.order;
  const out = { n: N, gen: new Float32Array(367), soc: new Float32Array(367), spill: new Float32Array(367), shade: new Float32Array(367), need: {}, got: {} };
  keys.forEach((k) => { out.need[k] = new Float32Array(367); out.got[k] = new Float32Array(367).fill(1); });
  if (!stromDa()) { out.n = 0; keys.forEach((k) => out.got[k].fill(0)); return out; }
  SILL = sillDays();
  const wat = {}; ACTS.forEach((e) => { if (e.t === 'water' && (e.y || Y0) === y) wat[e.d] = (wat[e.d] || 0) + 1; });
  if (netz()) { out.n = 1; for (let d = 1; d <= 366; d++) keys.forEach((k) => { const q = consNeed(k, d, wat); out.need[k][d] = q[0] + q[1]; }); return out; } // Netz: jeder Bedarf ist gedeckt
  const PVM = pvmOf(), w = pvWeather(), dir = pvFaktor(), kwp = N * PVKWP;
  const shL = {}; LDAYS.forEach((d) => { shL[d] = roofShade(d); });
  const shAt = (d) => { const f = (d - LDAYS[0]) / 10, i = Math.max(0, Math.min(LDAYS.length - 2, Math.floor(f))), t = Math.max(0, Math.min(1, f - i)); return shL[LDAYS[i]] * (1 - t) + shL[LDAYS[i + 1]] * t; };
  let soc = BATT * 0.5;
  for (let d = 1; d <= 366; d++) {
    const sh = shAt(d), g = kwp * PVM[monthOf(d)] * w[d] * dir[monthOf(d)] * sh; out.gen[d] = g; out.shade[d] = sh;
    let pool = g; const need = {}; keys.forEach((k) => { need[k] = consNeed(k, d, wat); out.need[k][d] = need[k][0] + need[k][1]; });
    const take = (k, amt, fromPool) => { if (amt <= 0) return 1; let a = amt; if (fromPool) { const u = Math.min(pool, a); pool -= u; a -= u; } const b = Math.min(soc, a); soc -= b; a -= b; return 1 - a / amt; };
    const gotD = {}; keys.forEach((k) => { gotD[k] = take(k, need[k][0], true); });
    const room = BATT - soc, ch = Math.min(room, pool * 0.9); soc += ch; out.spill[d] = Math.max(0, pool - ch / 0.9);
    keys.forEach((k) => { const e = take(k, need[k][1], false), tot = need[k][0] + need[k][1]; out.got[k][d] = tot > 0 ? (need[k][0] * gotD[k] + need[k][1] * e) / tot : 1; });
    out.soc[d] = soc;
  }
  return out;
};
// Läuft der Verbraucher heute (eingeschaltet, Module da, Bedarf gedeckt)?
const powOk = (k, d) => !!(POWER && POWER.n && pwrOf().on[k] && POWER.got[k] && POWER.got[k][Math.max(1, Math.min(366, d))] >= 0.95);
const fountainOn = (d) => !!GARD.pond && d >= seas('brunnenVon') && d <= seas('brunnenBis') && powOk('fountain', d);
const dripOn = (d) => d >= seas('tropfVon') && d <= seas('tropfBis') && (stromArt() === 'ohne' || kabelDa() ? !!(GARD.ups && GARD.ups.gefaelle) : powOk('drip', d));
// Pumpe als Ausbau eingebaut, Module da und heute mit Strom versorgt: Die Tonne liefert Wasser an Schlauch und Sprenkler
const pumpOn = (d) => !!(GARD.ups && GARD.ups.pump) && powOk('pump', d);
// Nachtfalter am Licht bestäuben nicht: In beleuchteten Wiesen kamen nachts rund 60 % weniger Bestäuber an die Blüten,
// der Fruchtansatz sank um etwa 13 % (Knop et al. 2017, Nature). Hier: Anteil der nächtlichen Bestäubung, der dem Garten fehlt,
// je Nacht 0–1, nach Lichtfarbe (Anlockung wie die Falterzahl am Bild: warmweiß 2, bunt 5, kaltweiß 6) und Zeitschaltuhr
// (aus um 22 Uhr: die meisten Falter fliegen später). Nur in warmen Nächten der Saison und wenn die Kette Strom hat.
const mothLoss = (d) => { if (d < seas('nachtfalterVon') || d > seas('nachtfalterBis') || WX.tmin[d] < 5 || !powOk('lights', d)) return 0; const L = pwrOf().lights; return ({ warm: 0.33, kalt: 1, bunt: 0.83 })[L.col] * (L.timer ? 0.3 : 1); };
const NIGHTP = 0.1; // Anteil nachtaktiver Insekten an der Bestäubung von Kürbis, Gurke, Zucchini und Erdbeere (Größenordnung, plausibel)
// ---------- Wasserquellen (A4): Faktoren aus dem Paketfeld REG.water, Wasserhahn und Sprenkler ----------
// Rückfallwerte, wenn ein Paket kein water hat; Begründung der Werte (FAO) steht in 15-region-sued.js.
const WEFF0 = { kanne: 1, tropf: 0.78, sprenkler: 1.17 };
const waterEff = (k) => { const g = REG.water && REG.water.geraete && REG.water.geraete.find((x) => x.k === k); return g && g.eff != null ? g.eff : WEFF0[k]; };
// Zweite Quelle, wenn der Speicher leer ist: Leitungswasser, ein Bach oder ein Hydrant vor dem Garten (gleiche Menge, aus der Kanne geschöpft)
const wasserQ = (art) => ((REG.water || {}).quellen || []).some((q) => q.art === art), kanalQ = () => wasserQ('kanal'), bachQ = () => wasserQ('bach') || wasserQ('hydrant');
const zweitW = () => (kanalQ() ? 'Kanalwasser' : bachQ() && !hoseTap() ? (wasserQ('bach') ? 'Bachwasser' : 'Hydrantenwasser') : 'Leitungswasser');
// Offenes Becken (Ligurien, die Vasca an der oberen Mauer): nimmt den Überlauf der Zisterne und Regen auf und läuft bergab in sie zurück, sobald dort Platz ist
const beckenQ = () => ((REG.water || {}).quellen || []).find((q) => q.becken) || null;
const hahnOn = () => !!(GARD.ups && GARD.ups.hahn);
// Der Schlauch am Wasserhahn nimmt Leitungswasser und lässt die Tonne in Ruhe; GARD.hose = 'tonne' dreht das um (erst die Tonne leeren)
const hoseTap = () => hahnOn() && GARD.hose !== 'tonne';
// Sprenkler läuft, wenn er steht, Saison ist und eine Quelle da ist: der Wasserhahn oder die Tonne mit Pumpe (Strom)
const sprOn = (d) => !!(GARD.ups && GARD.ups.sprinkler) && d >= seas('tropfVon') && d <= seas('tropfBis') && (hahnOn() || pumpOn(d));
// Jungpflanzen mit Lampe gezogen: mindestens 80 % der Fensterbanktage mit Strom
const vorkOk = (p) => {
  if (!preOf(p) || !POWER || !POWER.n || !pwrOf().on.vork) return false; const s = p.a - PRE[p.k]; if (s < 1) return false;
  let ok = 0, n = 0; for (let d = s; d < p.a; d++) { n++; if (POWER.got.vork[d] >= 0.95) ok++; } return n > 0 && ok / n >= 0.8;
};
