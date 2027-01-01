// ---------- Wilde Ecke: Bild, Aufziehen und Menü (Regeln: 29y-wildnis.js); Igel und Schnecke, Seite „Wer wohnt hier?“ (43b-bewohner.js) ----------
// Malt eine Pflanze. p: { b Bauart, c [Kraut, Blüte], h Höhe }, k: Größe 0–1, bl: blüht, T: Teile, r: Zufall
const WILDMAL = {
  gras: (T, x, y, z, p, k, bl, r) => { for (let i = 0; i < 5; i++) { const a = r() * 6.3, h = p.h * k * (0.6 + 0.5 * r()); T.rund(0.002, 0.011, h, 3, TOPF[p.c[0]], x + Math.cos(a) * 0.045, y + h / 2, z + Math.sin(a) * 0.045, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); } if (bl) for (let i = 0; i < 2; i++) { const a = r() * 6.3, h = p.h * k * 1.15; T.rund(0.003, 0.018, 0.13, 5, TOPF[p.c[1]], x + Math.cos(a) * 0.05, y + h, z + Math.sin(a) * 0.05, 0.25, 0, 0.2); T.rund(0.003, 0.005, h, 3, TOPF[p.c[0]], x + Math.cos(a) * 0.04, y + h / 2, z + Math.sin(a) * 0.04); } },
  dolde: (T, x, y, z, p, k, bl, r) => { const h = p.h * k * (0.8 + 0.3 * r()); T.rund(0.006, 0.01, h, 4, TOPF[p.c[0]], x, y + h / 2, z); [0.3, 0.55].forEach((f, i) => T.kasten(0.16, 0.006, 0.06, TOPF[p.c[0]], x, y + h * f, z, 0.2, i * 1.7 + r() * 3, 0.25)); if (bl) for (let i = 0; i < 5; i++) { const a = i * 1.26; T.rund(0.045, 0.015, 0.024, 7, TOPF[p.c[1]], x + Math.cos(a) * 0.075, y + h + 0.01 + (i % 2) * 0.012, z + Math.sin(a) * 0.075); } },
  korb: (T, x, y, z, p, k, bl, r) => { for (let i = 0; i < 3; i++) { const a = r() * 6.3, h = p.h * k * (0.7 + 0.4 * r()), px = x + Math.cos(a) * 0.07, pz = z + Math.sin(a) * 0.07; T.rund(0.005, 0.007, h, 4, TOPF[p.c[0]], px, y + h / 2, pz); if (bl) { T.rund(0.055, 0.04, 0.016, 8, TOPF[p.c[1]], px, y + h, pz, 0.35, 0, 0.1); T.rund(0.02, 0.02, 0.022, 6, TOPF[p.c[2] || 'ocker'], px, y + h + 0.006, pz + 0.002, 0.35, 0, 0.1); } } T.kasten(0.13, 0.008, 0.05, TOPF[p.c[0]], x, y + 0.05, z, 0, r() * 3, 0.3); },
  kerze: (T, x, y, z, p, k, bl, r) => { for (let i = 0; i < 2; i++) { const a = r() * 6.3, h = p.h * k * (0.75 + 0.35 * r()), px = x + Math.cos(a) * 0.05, pz = z + Math.sin(a) * 0.05; T.rund(0.006, 0.01, h, 4, TOPF[p.c[0]], px, y + h / 2, pz); [0.25, 0.45, 0.62].forEach((f, j) => T.kasten(0.13 - j * 0.025, 0.006, 0.045, TOPF[p.c[0]], px, y + h * f, pz, 0, j * 1.3 + a, 0.2)); T.rund(0.004, 0.035, h * 0.34, 6, TOPF[bl ? p.c[1] : p.c[0]], px, y + h, pz); } },
  stern: (T, x, y, z, p, k, bl, r) => { const h = p.h * k; if (!bl) { T.kasten(0.16, 0.006, 0.02, TOPF[p.c[0]], x, y + 0.03, z, 0, r() * 3, 0.2); return; } T.rund(0.005, 0.007, h, 4, TOPF[p.c[0]], x, y + h / 2, z); for (let i = 0; i < 7; i++) { const a = i * 0.9; T.rund(0.002, 0.006, 0.09, 3, TOPF[p.c[1]], x + Math.cos(a) * 0.035, y + h + 0.03, z + Math.sin(a) * 0.035, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); } },
  farn: (T, x, y, z, p, k, bl, r) => { const o = r() * 6; for (let i = 0; i < 6; i++) { const a = o + i * 1.05, l = p.h * k; T.kasten(l, 0.007, l * 0.26, TOPF[p.c[i % 2]], x + Math.cos(a) * l * 0.42, y + l * 0.3, z - Math.sin(a) * l * 0.42, 0, a, 0.5); } },
  rohr: (T, x, y, z, p, k, bl, r) => { for (let i = 0; i < 4; i++) { const a = r() * 6.3, h = p.h * k * (0.7 + 0.4 * r()), px = x + Math.cos(a) * 0.09, pz = z + Math.sin(a) * 0.09; T.rund(0.007, 0.011, h, 4, TOPF[p.c[0]], px, y + h / 2, pz, 0.06 * Math.sin(a), 0, -0.06 * Math.cos(a)); if (i < 2 && bl) T.rund(0.02, 0.02, 0.13, 7, TOPF[p.c[1]], px, y + h, pz); } },
  matte: (T, x, y, z, p, k, bl, r) => { T.geo(new THREE.SphereGeometry(1, 7, 4, 0, 6.3, 0, 1.57).scale(0.17 * (0.7 + 0.3 * k), p.h * (0.5 + 0.5 * k), 0.15 * (0.7 + 0.3 * k)), TOPF[p.c[0]], x, y, z, 0, r() * 3, 0); if (bl) for (let i = 0; i < 5; i++) T.rund(0.014, 0.012, 0.012, 5, TOPF[p.c[1]], x + (r() - 0.5) * 0.2, y + p.h * 0.95, z + (r() - 0.5) * 0.18); },
  busch: (T, x, y, z, p, k, bl, r) => { const s = p.h * k * 0.82; for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(), q = s * (0.34 + 0.12 * r()); T.geo(new THREE.IcosahedronGeometry(q, 0), TOPF[p.c[0]], x + Math.cos(a) * s * 0.28, y + q * 0.85 + (i % 2) * s * 0.3, z + Math.sin(a) * s * 0.28, r(), r() * 3, 0); } if (bl) for (let i = 0; i < 9; i++) { const a = r() * 6.3; T.geo(new THREE.OctahedronGeometry(0.02, 0), TOPF[p.c[1]], x + Math.cos(a) * s * 0.55, y + s * (0.35 + 0.6 * r()), z + Math.sin(a) * s * 0.55); } },
  stein: (T, x, y, z, p, k, bl, r) => { const s = p.h * (0.6 + 0.6 * r()); T.geo(new THREE.DodecahedronGeometry(s, 0).scale(1.2, 0.7, 1), TOPF[p.c[r() < 0.6 ? 0 : 1]], x, y + s * 0.35, z, 0, r() * 3, 0); },
  holz: (T, x, y, z, p, k, bl, r) => { const a = r() * 3; T.rund(p.h, p.h * 1.1, 0.75, 9, TOPF[p.c[0]], x, y + p.h, z, Math.PI / 2, 0, a); T.rund(p.h * 0.8, p.h * 0.8, 0.765, 9, TOPF[p.c[1]], x, y + p.h, z, Math.PI / 2, 0, a); }
};
const WILDIMMER = { stein: 1, holz: 1 };
const wildDuerr = (d) => !KAN && !GEL.innen && (d < seas('wieseTretVon') - 10 || d > seas('wieseTretBis') + 25);
// L: Felder [x, z, t]; jetzt: Gartentag. Jede Art steht an festen, zufällig gewählten Feldern, große ab ihrem Jahr (p.ab)
const wildMale = (G, L, y, d, probe) => {
  const T = bauTeile(G), A = REG.wildnis.p, duerr = !probe && wildDuerr(d);
  const M = L.length > 8 ? L.reduce((a, w) => [a[0] + w[0] / L.length, a[1] + w[1] / L.length], [0, 0]) : null, mitte = M && L.slice().sort((a, b) => Math.hypot(a[0] - M[0], a[1] - M[1]) - Math.hypot(b[0] - M[0], b[1] - M[1]))[0]; // dort wächst der erste Strauch
  L.forEach(([x, z, t]) => {
    let s = Math.abs(Math.round(x * 100) * 7919 + Math.round(z * 100) * 104729) % 2147483646 + 1; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; r(); r(); const a = probe || Math.max(0, (tagNr(y, d) - t) / 365), by = terraceY(x, z), rand = wildRand(x, z, L);
    A.forEach((p) => { let n = p.n * WEGC * WEGC; n = Math.floor(n) + (r() < n % 1 ? 1 : 0); if (p.ab > 2 && mitte && mitte[0] === x && mitte[1] === z) n = 1; for (let i = 0; i < n; i++) { const px = x + (r() - 0.5) * 0.42, pz = z + (r() - 0.5) * 0.42, q = r(); const k = WILDIMMER[p.b] ? 1 : Math.min(1, (a - (p.ab || 0)) / (p.ab ? 3 : 0.2) + (p.ab ? 0.25 : 0.15)) * (rand && !WILDIMMER[p.b] ? 0.72 : 1); if (a < (p.ab || 0) || (rand && p.ab)) continue; const bl = !duerr && p.bl && d >= p.bl[0] && d <= p.bl[1] && a > 0.1 && q < 0.8; WILDMAL[p.b](T, px, by, pz, duerr && !WILDIMMER[p.b] && p.b !== 'matte' ? { ...p, c: ['lehm', 'bronze', 'bronze'], h: p.h * 0.8 } : p, k, bl, r); } });
  });
  T.fertig(); G.children.forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
};
const wildRand = (x, z, L) => L.length > 8 && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => L.some((w) => Math.abs(w[0] - x - a * WEGC) < 0.1 && Math.abs(w[1] - z - b * WEGC) < 0.1)).length < 3;
const wildG = new THREE.Group(); scene.add(wildG); let wildBK = '';
const wildnisBild = () => {
  wildG.visible = !st.roots; const L = GARD.wildnis, d = Math.floor(st.day); if (!L) { if (wildBK) { wildBK = ''; teileWeg(wildG); } return; }
  const key = [wildSig(), REG.wildnis.p.map((p) => (p.bl && d >= p.bl[0] && d <= p.bl[1] ? 1 : 0)).join(''), wildDuerr(d), Math.floor(wildAlter(st.year, d) * 5), BEDS.map((b) => [b.x, b.z, b.w, b.d].join()).join(';'), (GARD.wege || []).length, gelKey()].join('|'); if (key === wildBK) return; wildBK = key;
  // Was inzwischen Beet oder Weg geworden ist, gehört nicht mehr dazu
  const ok = L.filter(([x, z]) => !wegAn(x, z) && inLawn(x, z, 0) && !BEDS.some((b) => Math.abs(b.x - x) < b.w / 2 + 0.1 && Math.abs(b.z - z) < b.d / 2 + 0.1)); if (ok.length < L.length) { if (ok.length) GARD.wildnis = ok; else delete GARD.wildnis; wildBK = ''; refresh(true); return; }
  teileWeg(wildG); wildMale(wildG, L, st.year, d);
};
CMD.wildSetz = (L) => { pushUndo(); if (L.length) GARD.wildnis = L.slice(0, WILDMAX); else delete GARD.wildnis; refresh(true); save(); return true; };
CMD.wild = (P) => { buildGrid(); const F = wildFeld(), da = new Set(F.M.keys()), neu = [], t = tagNr(st.year, today()); P.forEach(([x, z]) => { const i = F.i(x), j = F.j(z), s = i + ',' + j; if (da.has(s) || !wildGeht(F.x(i), F.z(j))) return; da.add(s); neu.push([F.x(i), F.z(j), t]); }); return neu.length ? CMD.wildSetz((GARD.wildnis || []).concat(neu)) : false; };
// ---- Aufziehen: Der Finger malt breit, ein Tipp setzt oder nimmt ein Feld ----
const wildStart = () => {
  const W = REG.wildnis; if (!W) return; if (st.lvl !== 'garden') goGarden(); objClose(); buildGrid(); const F = wildFeld(), frei = WILDMAX - F.n, M = new Map(), ok = (i, j) => { const s = i + ',' + j; if (!M.has(s)) M.set(s, !F.M.has(s) && wildGeht(F.x(i), F.z(j))); return M.get(s); };
  const da = () => (treePlace.pick ? treePlace.pick.L : []), setz = (L) => { const l = L[L.length - 1]; treePlace.pick = l ? { x: l[0], z: l[1], L } : null; tpBuild(); tpBar(); };
  const eins = (L, i, j) => (ok(i, j) && L.length < frei && !L.some((w) => F.i(w[0]) === i && F.j(w[1]) === j) ? L.concat([[F.x(i), F.z(j), 0]]) : L), breit = (L, i, j) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].reduce((q, [a, b]) => eins(q, i + a, j + b), L);
  treePlace = { pick: null, gen: {
    spotAt: (x, z) => { const i = F.i(x), j = F.j(z); return ok(i, j) ? { x: F.x(i), z: F.z(j) } : null; }, rect: pzMitte(WEGC / 2), start: () => null,
    startCtx: (o) => { const L = breit([], F.i(o.x), F.j(o.z)); return L.length ? { x: L[0][0], z: L[0][1], L } : null; },
    mal: (a, b) => { const vor = da(), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (WEGC * 0.6))); let L = vor; for (let q = 0; q <= n; q++) L = breit(L, F.i(a.x + (b.x - a.x) * q / n), F.j(a.z + (b.z - a.z) * q / n)); if (L !== vor) setz(L); },
    zurueck: (p) => { treePlace.pick = p; tpBuild(); tpBar(); },
    tap: (sx, sy) => { const g = groundAt(sx, sy); if (!g) return; const i = F.i(g.x), j = F.j(g.z), L = da(), ohne = L.filter((w) => F.i(w[0]) !== i || F.j(w[1]) !== j); if (ohne.length < L.length) { setz(ohne); return; } const neu = breit(L, i, j); if (neu === L) toast(frei <= L.length ? 'Größer wird sie nicht: Der Rest bleibt Garten.' : treePlace.gen.no, null, null, undefined, true); else setz(neu); },
    draw: (G, p) => { if (p) wildMale(G, p.L, st.year, Math.floor(st.day), 0.6); },
    text: (p) => W.n + (p ? ': ' + m1t(p.L.length * WEGC * WEGC) + ' m². Weiter ziehen, antippen nimmt ein Stück weg' : '. Über den Boden ziehen, wo es wachsen darf, wie es will'), go: 'Wachsen lassen',
    no: 'Hier geht es nicht: Es fehlt der Platz neben Beeten, Wegen und Mauern.',
    done: (p) => { if (!CMD.wild(p.L)) return; undoToast(W.n + ' angelegt'); const l = wildMitte(); if (isCozy() && l) figDo({ x: l.x, z: l.z }, 'kneel', sayV('deko'), heart); renderPanel(); }
  } };
  holdTime(); tpBuild(); tpBar();
};
const wildText = () => { const a = wildAlter(st.year, st.day), L = bewohner().filter((b) => { const h = wohnHeim(b.id); return h && REG.wildnis && h.t === REG.wildnis.wo; }).map(bwName); return (a < 0.1 ? 'Gerade erst angelegt.' : a < 1 ? 'Wächst seit ' + Math.max(1, Math.round(a * 12)) + (Math.round(a * 12) < 2 ? ' Monat' : ' Monaten') + ', wie sie will.' : 'Seit ' + (Math.floor(a) === 1 ? 'einem Jahr' : Math.floor(a) + ' Jahren') + ' sich selbst überlassen.') + (L.length ? ' Hier wohnen: ' + L.join(', ') + '.' : ' Bald ziehen die ersten Tiere ein.') + ' Sie helfen den Beeten ein wenig.'; };
OBJX.push({ k: 'wildnis', mesh: () => (wildG.children.length && wildG.visible ? wildG : null), def: () => (GARD.wildnis ? { t: REG.wildnis.n, i: wildText(), a: [['wildMehr', 'Vergrößern', GARD.wildnis.length < WILDMAX], ['wildAb', 'Wieder mähen', true]] } : null),
  tipp: () => { const p = tippPkt && tippPkt.clone(); objOpen('wildnis', p ? wegPunkt(p) : wildG); }, run: (a) => { objClose(); if (a === 'wildMehr') wildStart(); if (a === 'wildAb') { CMD.wildSetz([]); undoToast(REG.wildnis.n + ' gemäht'); renderPanel(); } } });
// Blüten in der wilden Ecke, auf denen Falter sitzen (66-getier.js)
const wildBlumen = () => (GARD.wildnis && wildKraft(st.year, st.day) > 0 ? GARD.wildnis.filter((_, i) => i % 3 === 0).map(([x, z]) => ({ x, z, wy: terraceY(x, z) + 0.34 })) : []);

// ---- Igel oder Kröte erwischt eine Schnecke ----
const beuteM = mkFlat(0.1, 0.04); let beuteT = 0;
const beuteTick = (t) => {
  const J = hog.visible ? hog : NEUTIER.kroete.visible && fauna('schnecke').k === 'kroete' ? NEUTIER.kroete : null, u = hog.visible ? ((t - hogOff) % 46000) / 46000 : (t % 26000) / 26000;
  if (!J || st.lvl !== 'garden' || u < 0.86 || u > 0.97 || !slugT) { beuteM.visible = false; return; } const k = u < 0.92 ? 1 : Math.max(0.05, 1 - (u - 0.92) / 0.05), s = J.scale.x > 0 ? 1 : -1; beuteM.userData.w = 0.1 * k; beuteM.userData.h = 0.04 * k;
  const cd = camDir(st.az, st.el), w = 0.2 + 0.05 * k; showFlat(beuteM, J.position.x + cd.z * s * w, J.position.y, J.position.z - cd.x * s * w, slugT[0]); if (u > 0.965 && t > beuteT) { beuteT = t + 5000; popFx(J.position.x, J.position.z, heartSm); }
};
const wildTick = (t) => { wildnisBild(); beuteTick(t); };

// ---- Gartenbuch: Wer wohnt hier? ----
const wohnHtml = () => {
  const B = bewohner(), pic = (b) => (b.id === 'meise' ? '<canvas class="nbImg" width="96" height="80" data-k="' + KL + '" data-s="1" aria-hidden="true"></canvas>' : nbTierSvg(b.pic ? b.pic() : b.id, true)), L = B.filter((b) => wohnHeim(b.id)), F = B.filter((b) => !wohnHeim(b.id));
  return '<h3>Wer wohnt hier?</h3><div class="note">' + (L.length ? L.length + ' von ' + B.length + (L.length === 1 ? ' Plätzen ist bewohnt. ' : ' Plätzen sind bewohnt. ') : 'Noch wohnt hier niemand. ') + 'Wer ein Zuhause hat, bleibt und hilft ein wenig mit.</div>'
    + (L.length ? '<div class="nbGrid">' + L.map((b) => nbCardHtml({ yes: true, pic: pic(b), title: esc(bwName(b)), lat: '', sub: 'Wohnt ' + wohnHeim(b.id).t + '. ' + b.hilft[0].toUpperCase() + b.hilft.slice(1) + '.' })).join('') + '</div>' : '')
    + (F.length ? '<h4>Freie Plätze</h4><div class="nbGrid">' + F.map((b) => nbCardHtml({ lock: true, pic: pic(b), title: esc(bwName(b)), lat: '', sub: 'Braucht: ' + b.frei + '.' })).join('') + '</div><div class="btnrow"><button class="btn ghost" data-act="wohnBau">Etwas für sie anlegen</button></div>' : '');
};
ACT.wohnBau = () => { zuDlg(); ACT.bauen('Bäume & Natur'); };
