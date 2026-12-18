// ---------- Strom vom Schuppendach (Roadmap Phase 6.5): Modell ----------
// Ertrag je Tag = Modulleistung × Monatsertrag je kWp × Wetter × Ausrichtung × Schatten.
// Monatsertrag: PVGIS 5.3 der EU (re.jrc.ec.europa.eu, Strahlung SARAH3 2005–2023) für Ulm (48,40° N, 9,99° O),
// Module 35° nach Süden (nahe am Optimum), 14 % Systemverluste: 1 115 kWh je kWp und Jahr. Die Werte je Standort stehen
// in LOCS[k].pvm (40-simulation.js, dort mit Quelle); ein Standort ohne eigene Werte nimmt die von Ulm. Die Faktoren für die
// Ausrichtung passen zu PVGIS: Ost-West mit 25° Neigung 0,83, flach aufgeständert mit 10–15° 0,92–0,95.
// Ein Modul hat 400 Wp. Zwei Module bringen im Juni gut 3,5 kWh am Tag, im Dezember knapp 1 kWh.
// Akku 1 kWh (Lade- und Entladeverluste zusammen 10 %). Tagsüber versorgt das Dach die Tagverbraucher in der
// gewählten Reihenfolge, der Überschuss lädt den Akku, der Rest verfällt. Abends kommt alles aus dem Akku.
const pvmOf = () => (LOCS[GARD.loc] && LOCS[GARD.loc].pvm) || LOCS.ulm.pvm; // kWh je kWp und Tag, Januar bis Dezember
const PVKWP = 0.4, BATT = 1.0;
const PVDIR = { pult: [1.0, 'nach Süden geneigt'], flach: [0.95, 'flach aufgeständert'], sattel: [0.82, 'nach Osten und Westen'] };
const pwrOf = () => GARD.power || PWR0();
const solarN = () => ((GARD.shed && GARD.shed.kit) ? GARD.shed.kit.solar || 0 : 0);
// Sonnenuntergang (Stunde, Ortszeit) am Tag d
const sunsetH = (d) => { for (let h = 23; h > 12; h -= 0.25) if (sunAt(d, h).el > 0) return h; return 16; };
const sunriseH = (d) => { for (let h = 2; h < 12; h += 0.25) if (sunAt(d, h).el > 0) return h; return 8; };
// Bedarf eines Verbrauchers am Tag d: [Tag, Abend] in kWh
const lightHours = (d) => { const L = pwrOf().lights, ss = sunsetH(d) + 0.5; return L.timer ? Math.max(1, 22 - ss) : 24 - ss + sunriseH(d) - 0.5; };
// Tage mit Vorkultur auf der Fensterbank (wie sillNow in 87-vorkultur.js, das beim ersten Rechnen noch nicht geladen ist)
let SILL = new Uint8Array(367);
const sillDays = () => { const a = new Uint8Array(367); cells.forEach((c) => c.plan.forEach((p) => { if (!PRE[p.k] || isPerennial(p.k)) return; const s = p.a - PRE[p.k]; if (s < 1) return; for (let d = s; d < p.a && d <= 366; d++) a[d] = 1; })); return a; };
const consNeed = (k, d, wat) => {
  const P = pwrOf(); if (!P.on[k]) return [0, 0];
  if (k === 'vork') return SILL[d] ? [0.45, 0.25] : [0, 0];
  if (k === 'pump') return [0.06 * (wat[d] || 0), 0];
  if (k === 'drip') return d >= seas('tropfVon') && d <= seas('tropfBis') ? [0.05, 0] : [0, 0];
  if (k === 'fountain') return GARD.pond && d >= seas('brunnenVon') && d <= seas('brunnenBis') ? [0.3, 0] : [0, 0];
  if (k === 'lights') return [0, (P.lights.col === 'bunt' ? 0.006 : 0.004) * lightHours(d)];
  if (k === 'lamp') return [0, 0.02];
  return [0, 0];
};
// Anteil der Sonne, der das Dach erreicht (Bäume und Hecken werfen Schatten), je Lichttag gewichtet nach Sonnenhöhe
const roofShade = (d) => {
  const k = kitOf(), S = shedDim(k), px = GARD.shed.x, pz = GARD.shed.z, py = S.h + 0.25, sun = sunSamples(d), TL = treeAt(d), HS = hedgeAt(st.year, d);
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
  if (!N) { keys.forEach((k) => out.got[k].fill(0)); return out; }
  SILL = sillDays();
  const wat = {}; ACTS.forEach((e) => { if (e.t === 'water' && (e.y || Y0) === y) wat[e.d] = (wat[e.d] || 0) + 1; });
  const PVM = pvmOf(), w = pvWeather(), dir = (PVDIR[kitOf().roof] || PVDIR.sattel)[0], kwp = N * PVKWP;
  const shL = {}; LDAYS.forEach((d) => { shL[d] = roofShade(d); });
  const shAt = (d) => { const f = (d - LDAYS[0]) / 10, i = Math.max(0, Math.min(LDAYS.length - 2, Math.floor(f))), t = Math.max(0, Math.min(1, f - i)); return shL[LDAYS[i]] * (1 - t) + shL[LDAYS[i + 1]] * t; };
  let soc = BATT * 0.5;
  for (let d = 1; d <= 366; d++) {
    const sh = shAt(d), g = kwp * PVM[monthOf(d)] * w[d] * dir * sh; out.gen[d] = g; out.shade[d] = sh;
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
const dripOn = (d) => d >= seas('tropfVon') && d <= seas('tropfBis') && powOk('drip', d);
// ---------- Wasserquellen (A4): Faktoren aus dem Paketfeld REG.water, Wasserhahn und Sprenkler ----------
// Rückfallwerte, wenn ein Paket kein water hat; Begründung der Werte (FAO) steht in 15-region-sued.js.
const WEFF0 = { kanne: 1, tropf: 0.78, sprenkler: 1.17 };
const waterEff = (k) => { const g = REG.water && REG.water.geraete && REG.water.geraete.find((x) => x.k === k); return g && g.eff != null ? g.eff : WEFF0[k]; };
const hahnOn = () => !!(GARD.ups && GARD.ups.hahn);
// Der Schlauch am Wasserhahn nimmt Leitungswasser und lässt die Tonne in Ruhe; GARD.hose = 'tonne' dreht das um (erst die Tonne leeren)
const hoseTap = () => hahnOn() && GARD.hose !== 'tonne';
// Sprenkler läuft, wenn er steht, Saison ist und eine Quelle da ist: der Wasserhahn oder die Tonne mit Pumpe (Strom)
const sprOn = (d) => !!(GARD.ups && GARD.ups.sprinkler) && d >= seas('tropfVon') && d <= seas('tropfBis') && (hahnOn() || (solarN() > 0 && powOk('pump', d)));
// Jungpflanzen mit Lampe gezogen: mindestens 80 % der Fensterbanktage mit Strom
const vorkOk = (p) => {
  if (!PRE[p.k] || !POWER || !POWER.n || !pwrOf().on.vork) return false; const s = p.a - PRE[p.k]; if (s < 1) return false;
  let ok = 0, n = 0; for (let d = s; d < p.a; d++) { n++; if (POWER.got.vork[d] >= 0.95) ok++; } return n > 0 && ok / n >= 0.8;
};
