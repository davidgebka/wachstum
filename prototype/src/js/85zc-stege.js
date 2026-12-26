// ---------- Brücken quer über den Kanal, selbst gebaut (Regeln: 29k-kanal.js) ----------
// Zwei Tage Arbeit, dann liegt die Brücke. Kommt ein Boot durch den Kanal, klappt sie hoch und danach wieder herunter.
const STEGSCHRITTE = [['any', 1, 'Stämme spalten'], ['any', 1, 'Über den Kanal legen']];
const stegOrt = (s) => { const q = querVon(s); return q ? { x: q.x0 - 0.15, z: q.z, look: { x: q.x, z: q.z } } : kanuPlatz(); };
const stegFreiKanal = () => { const S = kanalPlan().streifen, L = GARD.stege || []; return S.slice(1).some((q, i) => L.filter((s) => s.i === i).length < STEGMAX); };
const stegNein = () => (GARD.build ? (GARD.build.k === 'steg' ? 'Eine Brücke entsteht gerade.' : 'Erst muss die andere Baustelle fertig sein.') : !stegFreiKanal() ? 'Über jeden Kanal führen schon genug Brücken.' : '');
// Platz am nächsten Kanal; an beiden Enden müssen Beete, Bäume und Möbel den Weg frei lassen
const stegPlatzAt = (x, z) => {
  const S = kanalPlan().streifen, L = GARD.stege || []; let i = -1; S.slice(1).forEach((q, k) => { if (Math.abs(x - (S[k].x1 + q.x0) / 2) < KAN.kanal / 2 + 0.5) i = k; });
  if (i < 0 || z < S[0].z0 + 0.5 || z > S[0].z1 - 0.5) return null; const s = { i, v: Math.round((z - S[0].z0) * 20) / 20 }, q = querVon(s);
  if (L.filter((o) => o.i === i).length >= STEGMAX || L.some((o) => o.i === i && Math.abs(o.v - s.v) < STEGAB)) return null;
  if (blockers().some(([t, bx, bz, a, b]) => [q.x0, q.x1].some((e) => Math.abs(bx - e) < a + 0.14 && Math.abs(bz - q.z) < (t === 'r' ? b : a) + STEGB - 0.05))) return null;
  return { x: q.x, z: q.z, i, v: s.v };
};
CMD.steg = (s) => { const q = KAN && sanStege([s])[0], p = q && querVon(q); if (!p || stegNein() || !stegPlatzAt(p.x, p.z)) return false; CMD.build({ k: 'steg', steg: q, steps: STEGSCHRITTE }); return true; };
const stegSetz = (L) => { if (L.length) GARD.stege = L; else delete GARD.stege; buildGrid(); save(); };
CMD.stegWeg = (n) => { const L = GARD.stege || [], s = L[n], q = s && querVon(s); if (!q) return false; pushUndo(); FIG.path = []; if (Math.abs(FIG.z - q.z) < 0.6 && FIG.x > q.x0 && FIG.x < q.x1) { FIG.x = q.x0 - 0.1; FIG.z = q.z; } stegSetz(L.filter((o, i) => i !== n)); return true; };
const stegFertig = (B) => { stegSetz(sanStege((GARD.stege || []).concat([B.steg]))); toast('Die Brücke liegt. Kommt ein Boot, klappt sie hoch.', null, null, 6000); if (isCozy()) say(sayV('build_done'), 3200); };
const stegPlatz = () => {
  if (stegNein()) { toast(stegNein()); return; } if (st.lvl !== 'garden') goGarden(); objClose(); const zu = (s) => querVon(s);
  treePlace = { pick: null, gen: {
    spotAt: stegPlatzAt, rect: (p) => { const q = zu(p); return [q.x0, q.x1, q.z - STEGB, q.z + STEGB]; },
    draw: (G, p) => { if (!p) return; const H = new THREE.Group(); stegBau(H, zu(p), 5); G.add(H); },
    text: (p) => (p ? 'Hier führt die Brücke hinüber. Zwei Tage Arbeit.' : 'Tippe auf den Kanal, über den die Brücke führen soll'), go: 'Hier bauen', no: 'Dort passt keine Brücke: An beiden Ufern muss der Weg frei sein.',
    done: (p) => { if (!CMD.steg({ i: p.i, v: p.v })) { toast(stegNein() || 'Dort passt keine Brücke.'); return; } const e = buildEta(GARD.build); toast('Die Stämme liegen bereit.' + (e ? ' Fertig etwa am ' + fmt(e) + '.' : '')); if (isCozy()) figDo(stegOrt(p), 'kneel', sayV('build_go')); renderPanel(); }
  } };
  holdTime(); tpBuild(); tpBar();
};
// ---- Bild: halbe Stämme wie bei den Stegen vom Ufer, Drehpunkt am linken Ufer ----
const stegBau = (G, q, n) => {
  const T = bauTeile(G), l = q.x1 - q.x0; G.position.set(q.x0, 0.02, q.z);
  for (let i = 0; i < n; i++) T.rund(0.085, 0.085, l + (i % 2) * 0.12, 7, kf(KANF.steg[i % KANF.steg.length]), l / 2, 0, (i - 2) * 0.165, 0, 0, Math.PI / 2);
  if (n > 4) [0.1, l - 0.1].forEach((x) => T.rund(0.05, 0.05, 2 * STEGB, 6, kf(KANF.pfahl), x, -0.02, 0, Math.PI / 2, 0, 0)); T.fertig();
};
const stegG = new THREE.Group(); scene.add(stegG); let stegK = '', stegT = 0;
const stegTick = (t) => {
  const B = GARD.build && GARD.build.k === 'steg' ? querVon(GARD.build.steg) : null, Q = st.roots ? [] : querStege(), key = st.roots ? '' : JSON.stringify([Q, B, B && buildNow().step]);
  if (key !== stegK) { stegK = key; stegG.children.slice().forEach((g) => { teileWeg(g); stegG.remove(g); }); Q.concat(B && !st.roots ? [B] : []).forEach((q, n) => { const g = new THREE.Group(); g.userData = { i: q.i, bau: n >= Q.length }; stegBau(g, q, n < Q.length ? 5 : 1 + 2 * Math.min(1, buildNow().step)); stegG.add(g); }); }
  const dt = Math.min(0.1, (t - stegT) / 1000); stegT = t;
  stegG.children.forEach((g) => { const auf = (g.userData.i === 0 && KANU.st) || (g.userData.i === 1 && BESUCH.st) ? 1.3 : 0, r = g.rotation.z; g.rotation.z = REDUCE ? auf : r + Math.max(-dt, Math.min(dt, auf - r)); });
};
for (let n = 0; n < STEGMAX * 5; n++) OBJX.push({ k: 'steg' + n, mesh: () => { const g = KAN && stegG.children[n]; return g && !g.userData.bau ? g : null; }, def: () => ({ t: 'Brücke', i: 'Ein kurzer Weg von Beet zu Beet. Kommt ein Boot, klappt sie hoch.', a: [['weg', 'Abbauen', true]] }), run: () => { objClose(); if (CMD.stegWeg(n)) toast('Die Brücke ist abgebaut.', () => undo()); } });
