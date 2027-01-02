// ---------- Die Geschichte des Gartens in vier Kapiteln (Spieletest 10, Punkt 138; Regeln und Spielstand: 28y-feste.js) ----------
// Jedes Kapitel beginnt mit einem Zettel und endet, sobald seine Stufe des Gartenziels erreicht ist: Am selben Abend sitzt eine kleine Runde zusammen, und danach
// bleibt etwas im Garten stehen (REG.geschichte.kapitel[].bau). Das letzte endet am großen Fest. Keine Frist, nichts geht verloren, und den Abend darf man auslassen.
const GESCH = REG.geschichte || null, geschFest = () => (GESCH ? FESTE.find((f) => f.bild === GESCH.ende || festN(f) === GESCH.ende) : null);
const geschLen = () => (GESCH && Array.isArray(GESCH.kapitel) ? GESCH.kapitel.length : 4);
const kapName = (i) => (CZCH[i] && CZCH[i][0]) || (GESCH && GESCH.kapitel[i] && GESCH.kapitel[i].t) || ('Kapitel ' + (i + 1)), kapAuf = () => Math.min(geschLen() - 1, st.gesch.k);
// Der Dank am Tisch fällt weg, wenn dieselbe Stufe ein Kapitel abschließt; bei der letzten kündigt er das Fest an
const geschDank = (s) => { if (!GESCH || st.gesch.k >= geschLen()) return false; if (s >= geschLen()) { const f = geschFest(); zweckDank('Als Nächstes: ' + festN(f), GESCH.warte, () => festDialog(f)); } return true; };
// Überschrift und Rest auf der Karte „Dein Ziel hier“
const geschMass = () => (!GESCH ? null : (voll, E, j) => { const k = st.gesch.k, len = geschLen(), v = k === len - 1 && geschStufe() >= len ? geschFest() : null; return { kopf: k >= len ? GESCH.fertig : 'Kapitel ' + (k + 1) + ' von ' + len + ': ' + kapName(k), rest: v ? 'Als Nächstes: ' + festN(v) + ', ' + festWann(festIn(v, Math.floor(st.day))) : voll ? (tischAn() ? j + ' Teller in diesem Jahr' : GESCH.fertig) : (tischAn() ? 'Als Nächstes: ' + E[1] + ' versorgen, noch ' + (E[0] - j) + ' Teller' : 'Als Nächstes: ' + (E[1] || kapName(k))) }; });
const geschTag = (d) => {
  sommerBild(d); if (!GESCH || st.tut != null) return; const g = st.gesch, s = geschStufe(), f = festHeute(), len = geschLen();
  if (g.k < len - 1 && s > g.k) { kapitelEnde(); return; }
  if (g.k === len - 1 && s >= len && f && f === geschFest()) { kapitelEnde(); return; }
  if (g.k < len && g.an <= g.k && !zetAn) { g.an = g.k + 1; const K = GESCH.kapitel[g.k]; if (isCozy() && !st.watch) zettel({ i: 'kapitel', k: 'Kapitel ' + (g.k + 1) + ' von ' + len, t: kapName(g.k), x: K.auf, b: 'Ansehen' }); else toast('Kapitel ' + (g.k + 1) + ': ' + kapName(g.k), () => geschDialog(), 'Ansehen', 8000); save(); }
};
const kapitelEnde = () => {
  const g = st.gesch, i = g.k, len = geschLen(), K = GESCH.kapitel[i]; g.k = i + 1; JOUR.push({ t: 'note', y: st.year, d: Math.floor(st.day), txt: 'Kapitel ' + (i + 1) + ', ' + kapName(i) + ': ' + K.zu });
  if (czSkip) czSkipStop(); if (st.speed >= 0.5 && st.festRuh !== false && !st.watch) setSpeed(0.05);
  if (isCozy() && !st.watch) zettel({ i: 'runde', k: i < len - 1 ? 'Kapitel ' + (i + 1) + ' ist geschafft' : 'Die Geschichte dieses Gartens', t: K.t, x: K.zu, b: i < len - 1 ? 'Zum Abend' : 'Mitfeiern' }); else { toast(K.t + '. ' + K.zu, () => geschDialog(), 'Ansehen', 9000); kapBild(i); } save();
};
const kapBild = (i) => { const o = festPlatz() || { x: 0, z: 0 }; setTimeout(() => { try { const s = gartenBild(o.x, o.z, 8); if (JPIC.test(s) && s.length < 40000) { st.gesch.p[i + 1] = s; save(); } } catch (e) { /* ohne Bild geht es auch */ } }, 700); };
// ---- Die Runde am Abend: Bekannte sitzen am Tisch (oder ein ruhiger Abend allein im Garten), man bleibt, solange man mag ----
const ABRUNDE = { an: false, L: [], next: 0, i: 0, txt: [], kap: -1 };
const rundeGeht = () => !st.roots && isCozy() && !eveOn && !GEL.innen;
const rundeStart = (f) => {
  if (!rundeGeht()) return; if (st.lvl !== 'garden') goGarden(); const o = festPlatz(), len = geschLen(), k = GESCH && (!f || (f === geschFest() && st.gesch.k >= len && !st.gesch.p[len])) ? Math.max(0, Math.min(len - 1, st.gesch.k - 1)) : -1 /* der Abend am letzten Fest schließt die Geschichte ab */, wer = nbListe().filter((q) => nbDa(q)).slice(0, 5), S = k >= 0 ? GESCH.kapitel[k].sagt : wer.map((q) => [q.id, satz(f && f.dank ? q.say.danke : q.say.gruss)]);
  eveSet(true); ABRUNDE.an = true; ABRUNDE.o = o; ABRUNDE.kap = k; ABRUNDE.txt = (S || []).slice(); ABRUNDE.next = performance.now() + 2600; if (typeof PASSANT !== 'undefined' && PASSANT.L) PASSANT.L.forEach((p) => { if (p.da) passantWeg(p); }); if (typeof haubeP !== 'undefined' && haubeP && haubeP.da) passantWeg(haubeP);
  const hoch = f && f.feuerwerk; animTo({ tx: o.x, tz: o.z, ty: hoch ? 3.4 : 0.75, ppm: Math.min(vp.w / 6.2, vp.h / (hoch ? 10 : 5.6)), az: 150, el: hoch ? 12 : 20 }, 1);
  const lang = o.l > 2.5, mitte = Math.floor(wer.length / 2), platz = (i) => o.x + (i - wer.length / 2) * 0.72; ABRUNDE.L.forEach(passantWeg); /* an der langen Tafel in einer Reihe dahinter, man selbst mittendrin */ wer.forEach((q, i) => { let p = ABRUNDE.L[i]; if (!p) ABRUNDE.L[i] = p = { m: mkFlat(1, 1), tex: {} }; const links = i % 2 ? 1 : -1, r = Math.floor(i / 2); Object.assign(p, { da: true, nb: q, bas: nbChr(q), h: q.klein ? 0.76 : 0.98, x: lang ? platz(i < mitte ? i : i + 1) : o.x + links * (o.l / 2 + 0.36 + r * 0.42), z: lang ? o.z - 0.66 : o.z + (r % 2 ? 0.46 : -0.05), s: lang ? (i < mitte ? 1 : -1) : -links }); p.ch = passantKleid(p); });
  FIG.path = []; FIG.queue = null; FIG.act = { pose: 'idle', until: performance.now() + 9e8, t0: performance.now() }; FIG.x = wer.length && lang ? platz(mitte) : o.x + 0.3; FIG.z = o.z + (wer.length && lang ? -0.62 : 0.62); FIG.look = { x: FIG.x, z: o.z };
  if (f) setTimeout(() => { if (eveOn) jourBau(festN(f) + (STR ? ': am Abend mit dem Block' : ': am Abend im Garten'), { x: o.x, z: o.z, w: 7 }); }, 2600); if (k >= 0) kapBild(k);
};
const rundeG = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color: MOESC.lichtWarm, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); rundeG.rotation.x = -Math.PI / 2; rundeG.renderOrder = 2; rundeG.visible = false; scene.add(rundeG); // Kerzen und Lampen am Tisch: warmer Schein am Boden
const rundeTick = (t) => {
  rundeG.visible = ABRUNDE.an && eveK > 0.05; if (rundeG.visible) { const o = ABRUNDE.o; rundeG.position.set(o.x, 0.03, o.z); rundeG.scale.set(o.l + 5, 5, 1); rundeG.material.opacity = 0.55 * eveK; }
  if (!ABRUNDE.an) return; if (!eveOn) { ABRUNDE.an = false; FIG.act = null; ABRUNDE.L.forEach(passantWeg); return; }
  const rx = camDir(st.az, st.el).z; ABRUNDE.L.forEach((p, i) => { if (!p.da) return; const h = CHRH * p.h; Object.assign(p.m.userData, { w: h * CW / CH, h, face: p.s * rx > 0 ? 1 : -1 }); showFlat(p.m, p.x, STR && p.z > strZ() + STR.gehweg ? -0.12 : -0.016, p.z, passantTex(p, 'idle', Math.floor(t / 520 + i * 0.5) % 2, 'q')); });
  if (ABRUNDE.txt.length && t > ABRUNDE.next) { const [id, s] = ABRUNDE.txt.shift(), p = ABRUNDE.L.find((q) => q.da && q.nb.id === id); ABRUNDE.next = t + (p ? 3900 : 3500); if (p) ruf(p.m, s, 3700); else if (isCozy()) say(s, 3300); }
};
[0, 1, 2, 3, 4].forEach((i) => OBJX.push({ k: 'gast' + i, mesh: () => { const p = ABRUNDE.an && ABRUNDE.L[i]; return p && p.da ? p.m : null; }, def: () => null, tipp: () => ruf(ABRUNDE.L[i].m, satz(ABRUNDE.L[i].nb.say.gruss)) }));
// ---- Der Garten im Sommer, jedes Jahr ein Bild vom selben Tag: Rückblick „vor einem Jahr und heute“ ----
const sommerBild = (d) => { if (d !== jt(196, 'm') || st.gesch.j[st.year]) return; const y = st.year; try { const s = gartenBild(0, 0, Math.max(GARD.lawn.w, GARD.lawn.d) * 1.25); if (JPIC.test(s) && s.length < 40000) { st.gesch.j[y] = s; Object.keys(st.gesch.j).slice(0, -3).forEach((k) => { delete st.gesch.j[k]; }); } } catch (e) { /* ohne Bild geht es auch */ } };
const jahrPaar = (y) => {
  const J = st.gesch.j, L = [y - 1, y].filter((q) => J[q]);
  if (!L.length) return '';
  if (L.length === 1) return '<h3>Dein Garten im Sommer</h3><div class="bildP"><figure><img src="' + J[L[0]] + '" alt="Der Garten im Sommer ' + jahrT(L[0]) + '"><figcaption>' + jahrT(L[0]) + '</figcaption></figure></div>';
  return '<h3>Dein Garten, damals und jetzt</h3><div class="bildSlider"><img src="' + J[L[0]] + '" alt="' + jahrT(L[0]) + '"><img class="top" src="' + J[L[1]] + '" alt="' + jahrT(L[1]) + '"><input type="range" min="0" max="100" value="50" aria-label="Vergleich damals und heute" oninput="this.previousElementSibling.style.clipPath=\'inset(0 0 0 \' + this.value + \'%)\'"></div><div class="bildCap"><span>' + jahrT(L[0]) + '</span><span>' + jahrT(L[1]) + '</span></div>';
};
// ---- Fenster: was war, was ist, was kommt ----
const geschDialog = () => {
  if (!GESCH) return; const g = st.gesch, len = geschLen(), y = st.gesch.j[st.year] ? st.year : st.year - 1; let jetzt = ''; try { jetzt = gartenBild(0, 0, Math.max(GARD.lawn.w, GARD.lawn.d) * 1.25); } catch (e) { /* ohne Bild geht es auch */ }
  modal('<div class="kicker">' + esc(REG.n) + '</div><h2 id="dlgT">' + esc(GESCH.n) + '</h2>' + GESCH.kapitel.map((K, i) => (i > g.k ? '' : '<h3>' + (i + 1) + '. ' + esc(kapName(i)) + '</h3>' + (g.p[i + 1] ? '<img class="festP" src="' + g.p[i + 1] + '" alt="' + esc(K.t) + '">' : i === g.k && JPIC.test(jetzt) ? '<img class="festP" src="' + jetzt + '" alt="Der Garten heute">' : '') + '<p class="geschT">' + esc(i < g.k ? K.zu : K.auf) + '</p>')).join('')
    + (g.k < len ? (tischAn() ? tischZeile().replace(/^<button/, '<button data-gz="1"') : '<div class="note">' + esc(zweckKurz()) + '</div>') : '<div class="note">' + esc(GESCH.fertig) + '. ' + esc(GESCH.endeText || (STR ? 'Der Garten bleibt, und der Block kommt weiter zum Essen.' : 'Der Garten bleibt und wächst weiter.')) + '</div>') + jahrPaar(y), (el) => { const b = el.querySelector('[data-gz]'); if (b) b.onclick = () => tischDialog(); });
};
ACT.gesch = () => geschDialog();
