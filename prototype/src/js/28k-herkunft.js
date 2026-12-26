// ---------- Samen, Jungpflanze oder veredelt (Etappe W, I13) ----------
// Eine Pflanzung merkt sich, woher sie kommt: hk = 's' (selbst gezogen), 'j' (Jungpflanze gekauft), 'v' (veredelt gekauft).
// Ohne Angabe (alte Spielstände) rechnet sie wie früher. Geld gibt es im Spiel nicht: Bezahlt wird mit Arbeit, Risiko und Hunger.
// y Ertrag, n Nährstoffbedarf, w Wasserbedarf, kr Schneckenschaden, rot Anteil der Fruchtfolge-Einbuße, der wegfällt. Quellen: docs/modell.md
const HERK = {
  s: { n: 'Samen', lang: 'Selbst gezogen', y: 1, n2: 1, w: 1, kr: 1, rot: 0, preis: 1, arbeit: 3, risiko: 2, robust: 2, beleg: 'belegt', t: 'Wochen auf der Fensterbank, dann pikieren und abhärten. Du hast die größte Auswahl, und die Pflanzen kennen das Wetter schon.' },
  j: { n: 'Jungpflanze', lang: 'Jungpflanze gekauft', y: 0.96, n2: 1, w: 1, kr: 1.15, rot: 0, preis: 2, arbeit: 1, risiko: 1, robust: 1, beleg: 'belegt', t: 'Kommt sofort ins Beet. Sie stammt aus dem Gewächshaus, ist noch weich und stockt draußen ein paar Tage.' },
  v: { n: 'Veredelt', lang: 'Veredelt gekauft', y: 1.12, n2: 1.12, w: 1.05, kr: 1, rot: 0.6, preis: 3, arbeit: 2, risiko: 1, robust: 3, beleg: 'plausibel', t: 'Steht auf der kräftigen Wurzel einer anderen Pflanze. Trägt oft mehr und verträgt müden Boden, braucht aber mehr Kompost und Wasser. Die Veredelungsstelle bleibt über der Erde.' }
};
Object.entries(ANZ.herk).forEach(([k, o]) => Object.assign(HERK[k], o)); // eigene Worte und Werte der Region (REG.anzucht)
const VEREDELT = kat('VEREDELT', { T: 1, I: 1, e: 1, U: 1, W: 1 });
const herkArten = (k) => (PRE[k] && k !== 'P' && !isPerennial(k) ? VEREDELT[k] && ANZ.veredelt ? ['s', 'j', 'v'] : ['s', 'j'] : []);
const sanHerk = (k, h) => (herkArten(k).includes(h) ? h : null);
const herkOf = (p, f) => (p.hk && HERK[p.hk] ? HERK[p.hk][f] : 1);
const herkRot = (p, rot) => (p.hk ? rot + (1 - rot) * HERK[p.hk].rot : rot);
// Tage auf der Fensterbank; 0, wenn die Pflanze gekauft wird
const preOf = (p) => (PRE[p.k] && !isPerennial(p.k) && p.hk !== 'j' && p.hk !== 'v' ? PRE[p.k] : 0);
// Woher eine neue Pflanzung ab Tag a kommt: der letzte Wunsch (st.hpick), sonst Samen, solange die Zeit auf der Fensterbank reicht
const herkWahl = (k, a, d) => { const A = herkArten(k), w = st.hpick && st.hpick[k]; if (!A.length) return null; const zeit = a - PRE[k] >= d; return w && A.includes(w) && (w !== 's' || zeit) ? w : zeit ? 's' : 'j'; };
const herkSetz = (pl, alt, d) => { pl.forEach((p) => { if (alt.includes(p) || p.hk || p.a < d) return; const h = herkWahl(p.k, p.a, d); if (h) p.hk = h; }); return pl; };
// Frühester Pflanztag aus Samen, wenn heute gesät wird; null = in diesem Jahr zu spät
const herkSaat = (c, k, d) => { const w = winIn(k, c.b), a = Math.max(w[0], d + PRE[k]); return a <= w[1] ? a : null; };
