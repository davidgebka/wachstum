// ---------- Haustiere: eigene Katze und der Reiter „Haustiere“ im Charaktermenü (R6b) ----------
// Die Arten und ihre Voreinstellungen stehen in 16-haustiere.js, der Hund in 67-hund.js, die Wirkung im Modell in 41-schaeden.js.
// Die eigene Katze nutzt die Zeichnung der Nachbarskatzen (drawCat, CATC in 66-getier.js) mit eigenem Fell. Sie streift über den
// Rasen, sonnt sich, lässt sich streicheln und scharrt selten in frischer Saat (Tage aus dem Modell: SIM.cat mit own).
// Sichtbar laufen höchstens PETMAX Tiere: der Hund und bis zu zwei Katzen.
const PETCATPAL = {
  getigert: Object.assign({}, CATC), grau: CATPAL.luna, schwarz: CATPAL.bo, dreifarbig: CATPAL.nala,
  weiss: HAUSC.katzeWeiss
};
// mit dem Fell einer Katze zeichnen: die gemeinsame Palette CATC wird kurz getauscht (wie catTex) und danach wiederhergestellt
const withCatPal = (fur, fn) => {
  const keep = Object.assign({}, CATC); Object.keys(CATC).forEach((k) => delete CATC[k]); Object.assign(CATC, PETCATPAL[fur] || PETCATPAL.getigert, { band: halsband() });
  try { return fn(); } finally { Object.keys(CATC).forEach((k) => delete CATC[k]); Object.assign(CATC, keep); }
};
const PETCT = {};
const petCatTex = (fur, pose) => {
  const key = fur + halsband(); if (!PETCT[key]) { const T = {}; withCatPal(fur, () => CATPOSES.forEach(([p, n]) => { for (let f = 0; f < n; f++) T[p + f] = hiTex(128, 96, (g) => drawCat(g, p, f)); })); PETCT[key] = T; }
  return PETCT[key][pose];
};
PETSP.katze.draw = (g, p) => withCatPal(p.fur, () => drawCat(g, 'sit', 0));

// Haustiere sind in Gärtnern und beim Planen zu sehen, nur nicht beim Umbauen und in der Wurzelansicht
const tierDa = () => { if (st.roots || st.gedit || !SIM) return false; if (!GRID.free) buildGrid(); return true; }; // Wegenetz: beim Planen baut es sonst niemand
// Laufzustand je eigener Katze, in der Reihenfolge der Katzen in GARD.pets
const PCAT = [];
const pcatOf = (i) => PCAT[i] || (PCAT[i] = { m: mkFlat(...KATZG), x: 0, z: 0, st: 'sit', act: null, path: [], walk: 0, t0: 0, next: 0, day: -1, todo: [], heartT: 0 });
const pcatGo = (P, x, z) => { buildGrid(); let a = gIdx(P.x, P.z); if (a < 0 || !GRID.free[a]) a = nearestFree(P.x, P.z); const b = nearestFree(x, z), p = astar(a, b); P.path = p ? p.slice(1) : []; return !!p; };
const pcatStep = (P, dt, sp) => {
  if (!P.path.length) return false; const [tx, tz] = P.path[0], dx = tx - P.x, dz = tz - P.z, dist = Math.hypot(dx, dz), step = sp * dt;
  faceTo(P.m, dx, dz); P.walk += Math.min(step, dist);
  if (dist <= step) { P.x = tx; P.z = tz; P.path.shift(); } else { P.x += dx / dist * step; P.z += dz / dist * step; }
  return true;
};
// ein sonniger Platz, den man von der Kamera aus sieht (nicht hinter Schuppen, Kompost oder Beet)
const pcatSun = () => { buildGrid(); for (let q = 0; q < 30; q++) { const k = Math.floor(Math.random() * GRID.free.length); if (!GRID.free[k]) continue; const [x, z] = gPos(k); if (seenFromCam(x, z)) return [x, z]; } return null; };
// Tagesplan: an den Tagen, an denen das Modell sie scharren lässt, ans Beet gehen; sonst herumstreifen
const pcatPlanDay = (P, i, d) => {
  P.day = d; P.todo = [];
  const e = SIM.cat && SIM.cat.find((x) => x.own === i + 1 && x.d === d), c = e && cells[e.k];
  if (c) P.todo.push(['dig', c.x, c.z + c.b.d / 2 + 0.1]);
};
const animPetCats = (t, dt) => {
  const cats = ownCats(), on = cats.length > 0 && tierDa();
  PCAT.forEach((P, i) => { if (!on || i >= cats.length) P.m.visible = false; });
  if (!on) return;
  const d = Math.floor(st.day), fast = st.speed >= 0.9 || !!czSkip;
  cats.forEach((pet, i) => {
    const P = pcatOf(i);
    if (!P.m.visible) { const q = nearestFree(LAWN.x - 0.4 + i * 1.3, LAWN.z + LAWN.d * 0.15); [P.x, P.z] = q >= 0 ? gPos(q) : [LAWN.x, LAWN.z]; P.st = 'sit'; P.path = []; P.day = -1; P.next = t + 1500; }
    if (P.day !== d) pcatPlanDay(P, i, d);
    let pose = 'sit0';
    if (fast) { P.path = []; if (P.st !== 'sleep') { P.st = 'sleep'; P.t0 = t; } pose = 'sleep' + (REDUCE ? 0 : Math.floor(t / 1300) % 2); }
    else if (P.st === 'go') { if (!pcatStep(P, dt, 0.5)) { P.st = P.act || 'sit'; P.t0 = t; P.act = null; } pose = 'walk' + (Math.floor(P.walk / 0.06) % 4); }
    else if (P.st === 'dig') { pose = 'dig' + (Math.floor((t - P.t0) / 230) % 2); if (t - P.t0 > 3200) { P.st = 'sit'; P.next = t + 1500; } }
    else if (P.st === 'pet') { pose = 'belly' + (Math.floor((t - P.t0) / 380) % 2); if (t > P.heartT) { P.heartT = t + 650; popAt(P.x, 0.5, P.z, heartSm); } if (t - P.t0 > 3600) { P.st = 'sleep'; P.t0 = t; } }
    else if (P.st === 'rast') { // Pause der Figur: die eigene Katze setzt sich dazu
      pose = (t % 4200) < 160 ? 'blink0' : 'sit0'; if (t > P.heartT && Math.random() < dt * 0.4) { P.heartT = t + 4000; popAt(P.x, 0.5, P.z, heartSm); } if (!RAST.on) { P.st = 'sit'; P.next = t + 3000; }
    }
    else if (P.st === 'reit') { // sitzt auf dem Helfer und fährt mit (67r-roboter.js)
      if (!roboSitz() || t - P.t0 > 26000) { const q = nearestFree(P.x + 0.4, P.z + 0.3); if (q >= 0) [P.x, P.z] = gPos(q); P.st = 'sit'; P.next = t + 9000; } else [P.x, P.z] = roboSitz(); pose = (t % 4200) < 160 ? 'blink0' : 'sit0';
    }
    else if (P.st === 'sleep') { pose = 'sleep' + (REDUCE ? 0 : Math.floor(t / 1300) % 2); if (t - P.t0 > 12000 + i * 4000) { P.st = 'sit'; P.next = t + 800; } }
    else {
      pose = (t % 4200) < 160 ? 'blink0' : 'sit0';
      const rp = i === 0 ? rastPetAt('cat') : null;
      if (rp) { pcatGo(P, rp[0], rp[1]); P.st = 'go'; P.act = 'rast'; P.next = t + 6000; }
      else if (t > P.next) {
        P.next = t + 6000 + Math.random() * 8000;
        const job = P.todo.shift(), r = Math.random();
        if (job) { pcatGo(P, job[1], job[2]); P.st = 'go'; P.act = job[0]; }
        else if (i === 0 && roboSitz() && Math.random() < 0.45) { pcatGo(P, ...roboSitz()); P.st = 'go'; P.act = 'reit'; }
        else if (r < 0.3 && chr.visible && Math.hypot(FIG.x - P.x, FIG.z - P.z) > 1.4) { pcatGo(P, FIG.x + 0.5, FIG.z + 0.4); P.st = 'go'; P.act = 'sit'; }
        else if (r < 0.65) { const s = pcatSun(); if (s) { pcatGo(P, s[0], s[1]); P.st = 'go'; P.act = 'sleep'; } }
        else if (r < 0.9) { pcatGo(P, LAWN.x + (Math.random() - 0.5) * LAWN.w * 0.8, LAWN.z + (Math.random() - 0.5) * LAWN.d * 0.8); P.st = 'go'; P.act = 'sit'; }
        else { P.st = 'sleep'; P.t0 = t; }
      }
    }
    showFlat(P.m, P.x, terraceY(P.x, P.z) + (P.st === 'reit' ? roboForm(GARD.robo).sitz || 0 : 0.004), P.z, petCatTex(pet.fur, pose));
  });
};
const petOwnCat = (i) => {
  const P = pcatOf(i), pet = ownCats()[i]; if (!pet) return;
  if (isCozy() && chr.visible) { const dx = FIG.x - P.x, dz = FIG.z - P.z, L = Math.hypot(dx, dz) || 1; walkTo(P.x + dx / L * 0.48, P.z + dz / L * 0.48); FIG.look = { x: P.x, z: P.z }; FIG.queue = { pose: 'kneel', line: sayV('pet_own', pet.n), fx: heartSm }; }
  P.path = []; P.st = 'pet'; P.t0 = performance.now(); P.heartT = 0; purr(3);
};
const callOwnCat = (i) => { const P = pcatOf(i); pcatGo(P, FIG.x + 0.35, FIG.z + 0.1); P.st = 'go'; P.act = 'sit'; };

// ---------- Fenster „Tiere und Roboter“ (Menü ⋯, und wenn man ein Tier oder den Roboter antippt) ----------
// Je Tier ein Kasten mit Vorschau, Name und Aussehen aus PETSP[Art].opts. Die data-Attribute heißen je Art data-<pre>k, -v und -i
// (Hund: data-dk, data-dv, data-di; Katze: data-ck …). „on“ mit v=0 gibt das Tier ab, mit v=1 nimmt eine Art auf.
const petOpts = () => {
  const cnt = {}, att = (S, k, v, j) => 'data-' + S.pre + 'k="' + k + '" data-' + S.pre + 'v="' + v + '" data-' + S.pre + 'i="' + j + '"';
  const boxes = GARD.pets.map((p) => {
    const S = PETSP[p.sp], j = cnt[p.sp] = (cnt[p.sp] || 0) + 1, i = j - 1, id = S.id + (i ? i : ''), btn = (k, v, lab, on, bild) => '<button class="' + (bild ? 'th' : 'chipb') + '" ' + att(S, k, v, i) + ' aria-pressed="' + on + '">' + (bild ? '<canvas width="128" height="104" data-bild="' + k + '|' + v + '" aria-hidden="true"></canvas>' : '') + lab + '</button>';
    return '<section class="petBox" data-sp="' + p.sp + '"><div class="chrRow"><span>' + S.n + '</span><div class="chrOpts">' + btn('on', '0', S.n + ' abgeben', false) + '</div></div>'
      + '<div class="dogEd"><canvas id="' + id + 'Prev" width="256" height="192" aria-label="Vorschau: ' + esc(p.n) + '"></canvas><div>'
      + '<label class="chrRow"><span>Name</span><input id="' + id + 'Name" maxlength="18" data-' + S.pre + 'n="' + i + '" value="' + esc(p.n) + '"></label>'
      + S.opts.map(([k, lab, kind, list]) => '<div class="chrRow"><span>' + lab + '</span><div class="chrOpts">' + list.map(([v, l]) => btn(k, v, l, (p[k] || (S.leer && S.leer[k])) === v, kind === 'bild')).join('') + '</div></div>').join('')
      + '</div></div><div class="note">' + S.note + '</div></section>';
  }).join('');
  const add = petArten().filter((sp) => GARD.pets.length < PETMAX && GARD.pets.filter((p) => p.sp === sp).length < PETSP[sp].max)
    .map((sp) => '<button class="chipb" ' + att(PETSP[sp], 'on', '1', 0) + '>' + PETSP[sp].n + ' aufnehmen</button>').join('');
  return '<div class="chrRow"><span>Haustiere</span><div class="note">' + (GARD.pets.length ? GARD.pets.length + ' von höchstens ' + PETMAX : 'Noch keins. Höchstens ' + PETMAX + ' je Garten.') + '</div></div>'
    + boxes + (add ? '<div class="chrRow"><span>Dazu</span><div class="chrOpts">' + add + '</div></div>' : '') + roboKasten();
};
const tierTitel = () => (roboArten().length && (darf('robo') || GARD.robo) ? 'Tiere und Roboter' : 'Haustiere'), tierGibt = () => petArten().length > 0 || GARD.pets.length > 0 || tierTitel() !== 'Haustiere';
// ziel: Art des Tiers oder „robo“, i: das wievielte dieser Art; dieser Kasten ist gleich zu sehen. Erst nach modal springen, das stellt jedes Fenster auf den Anfang
const tierDialog = (ziel, i) => { modal('<h2 id="dlgT">' + tierTitel() + '</h2><div id="tierBox"></div>', (el) => {
  const box = el.querySelector('#tierBox'), neu = () => { box.innerHTML = petOpts(); petBind(box, neu); }; neu(); dlgFertig();
});
  const k = ziel && dlg.querySelectorAll('[data-sp="' + ziel + '"]')[i || 0]; if (k) k.scrollIntoView({ block: 'start' });
};
const petBind = (box, again) => {
  roboBind(box, again);
  const cnt = {};
  GARD.pets.forEach((p) => {
    const S = PETSP[p.sp], i = cnt[p.sp] = (cnt[p.sp] || 0), cv = box.querySelector('#' + S.id + (i ? i : '') + 'Prev'); cnt[p.sp]++;
    if (cv && S.draw) { const g = cv.getContext('2d'); g.clearRect(0, 0, 256, 192); g.save(); g.scale(2, 2); g.fillStyle = HAUSC.vorschauGras; g.beginPath(); g.ellipse(64, 90, 46, 6, 0, 0, 7); g.fill(); S.draw(g, p); g.restore();
      cv.closest('.petBox').querySelectorAll('[data-bild]').forEach((c) => { const [k, v] = c.dataset.bild.split('|'), q = c.getContext('2d'); q.save(); q.scale(1.05, 1.05); q.translate(-3, 2); S.draw(q, Object.assign({}, p, { [k]: v })); q.restore(); }); }
  });
  Object.keys(PETSP).forEach((sp) => {
    const x = PETSP[sp].pre;
    box.querySelectorAll('[data-' + x + 'k]').forEach((b) => {
      b.onclick = () => {
        const k = b.getAttribute('data-' + x + 'k'), v = b.getAttribute('data-' + x + 'v'), i = +b.getAttribute('data-' + x + 'i') || 0;
        if (k === 'on') { if (v === '1') CMD.petAdd(sp); else CMD.petDrop(sp, i); } else CMD.petSet(sp, i, k === 'rasse' ? Object.assign({ rasse: v }, HUNDRASSE[v].look) : { [k]: v });
        again();
      };
    });
    box.querySelectorAll('input[data-' + x + 'n]').forEach((nm) => { nm.onchange = () => CMD.petSet(sp, +nm.getAttribute('data-' + x + 'n') || 0, { n: nm.value }); });
  });
};
