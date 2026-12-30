// ---------- Figur im Cozy-Modus ----------
// Flach gezeichnet wie die Pflanzen. Reine Darstellung: die Figur ändert nie Modelldaten.
const FIGC = STYLE.g('figuren'); // Farben der Figur im Stil-Paket (00c-stil-figuren.js)
const PUP_AN = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].puppeAn); // Stil mit Vektorpuppe (abgelöst durch native 2D-Figur in 00n-puppe-katalog.js)
const PUPPE = { an: false, fehler: false, aus() {} }; // P3-1: ersetzt 64b-puppe.js + 00j-puppe-daten.js (~392 KB eingespart)
const NATIV_PUP_AN = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].puppeNativ && typeof NATIV_PUP !== 'undefined'); // P1: offener Katalog + scharfe native 2D-Figur (00n-puppe-katalog.js)
const CW = 200, CH = 240; // etwas breiter als die Figur, damit Krempe und Gießkanne Platz haben
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; };
// Farben der Wetterkleidung
// Werkzeug: eine Quelle für getragen, abgestellt und in Arbeit (Pixel-Figur, Papierpuppe und Leiter). Die Region wählt ihre Art (REG.werkzeug);
// was eine Art nicht nennt, kommt von „stahl“. blatt: Länge des Spatenblatts, zinke: Länge der Rechenzinken
const WERKZEUG = kat('WERKZEUG', {
  stahl: { holz: FIGC.holz, holzD: FIGC.holzD, stahl: FIGC.stahl, zinken: FIGC.stahl, kanne: FIGC.kanne, kanneRand: FIGC.kanneRand, kanneHenkel: FIGC.kanneHenkel, schlauch: FIGC.schlauch, duese: FIGC.duese, blatt: 30, zinke: 10,
    vlies: FIGC.kissen, vliesOben: FIGC.kissenOben, kasten: FIGC.kiste, kastenDach: FIGC.kisteDeckel, schirm: FIGC.decke, schirmHell: FIGC.deckeHell, maeher: FIGC.rucksack },
  terrakotta: { holz: TOPF.holz, holzD: TOPF.dunkelholz, stahl: TOPF.schiefer, zinken: TOPF.schiefer, kanne: TOPF.bronze, kanneRand: TOPF.terrakotta, kanneHenkel: TOPF.terrakotta, schlauch: TOPF.waldgruen,
    vlies: TOPF.papier, vliesOben: TOPF.papier, kasten: TOPF.sand, kastenDach: TOPF.terrakotta, schirm: TOPF.waldgruen, schirmHell: TOPF.maigruen, maeher: TOPF.bronze },
  bambus: { holz: TOPF.oliv, holzD: TOPF.dunkelholz, stahl: TOPF.indigo, zinken: TOPF.stroh, kanne: TOPF.schieferblau, kanneRand: TOPF.indigo, kanneHenkel: TOPF.indigo, schlauch: TOPF.meer, blatt: 26, zinke: 14,
    vlies: TOPF.schnee, vliesOben: TOPF.schnee, kasten: TOPF.holz, kastenDach: TOPF.dunkelholz, schirm: TOPF.indigo, schirmHell: TOPF.schieferblau, maeher: TOPF.schiefer }
});
const TOOLC = Object.assign({}, WERKZEUG.stahl, WERKZEUG[regF('werkzeug')]);
// Gießkanne: linke obere Ecke bei x, y; dieselbe Zeichnung beim Tragen und beim Gießen
const drawKanne = (g, x, y) => {
  const rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  if (TOOLC.schale) { g.fillStyle = TOOLC.kanne; g.beginPath(); g.moveTo(x + 2, y + 4); g.quadraticCurveTo(x + 4, y + 22, x + 19, y + 22); g.quadraticCurveTo(x + 34, y + 20, x + 40, y); g.closePath(); g.fill(); rr(x + 2, y, 38, 5, 2.5, TOOLC.kanneRand); return; } // Schale zum Schöpfen
  g.lineCap = 'round'; g.strokeStyle = TOOLC.kanneHenkel; g.lineWidth = 3.5; g.beginPath(); g.arc(x + 15, y + 2, 10, Math.PI, 0); g.stroke();
  g.strokeStyle = TOOLC.kanne; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 26, y + 12); g.lineTo(x + 42, y - 2); g.stroke();
  rr(x, y, 30, 24, 6, TOOLC.kanne); rr(x, y, 30, 6, 3, TOOLC.kanneRand);
};
const COATC = FIGC.mantel, GLOVEC = FIGC.handschuh, SCARFC = FIGC.schal;
// wie stark das Haar den Hut weitet
const HATFIT = { kurz: 1, bob: 1.04, lang: 1.03, zopf: 1, locken: 1.12, dutt: 1, glatze: 0.96, scheitel: 1.01, pony: 1.03, pferdeschwanz: 1.02 };

// Ebenen: Haar hinten → Körper → Kopf → Pony → Hut. Jeder Hut schneidet das Haar oberhalb seiner Kante ab,
// damit nichts durch ihn hindurchragt; die Hutgröße folgt dem Haarvolumen.
// pose: idle | walk | kneel | water | basket | dig | rake | climb | reach | sit (Pause, ex.rast = 'Getränk|Essen'); f: Bild 0–3 (im Stand: Atmen); back: von hinten; blink: Augen zu
// dig: Spaten oder Grabgabel (ex.tool), der Fuß drückt; rake: Rechen hin und her; climb/reach: auf der Leiter (von hinten)
// Werkzeug in der Hand beim Arbeiten (im selben Bild wie die Figur, damit Hand und Stiel zusammenpassen)
const workTool = (g, pose, f, hb, hf, tool, by) => {
  const wood = TOOLC.holz, woodD = TOOLC.holzD, steel = TOOLC.stahl, soil = FIGC.erde, soilL = FIGC.erdeH, gy = 228;
  const line = (x0, y0, x1, y1, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const blob = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  if (pose === 'dig') {
    // Spitze des Blatts je Bild: aufsetzen, eintreten, hebeln, Erde heben
    const B = [[118, 226], [118, 238], [128, 228], [134, 200]][f], dx = B[0] - hb[0], dy = B[1] - hb[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, bl = 34;
    const top = [B[0] - ux * bl, B[1] - uy * bl];
    if (f === 1 || f === 2) blob(B[0] - 2, gy + 3, 30, 8, soil);
    line(hb[0] - ux * 6, hb[1] - uy * 6, top[0], top[1], 6.5, wood); line(hb[0] - ux * 6 - nx * 10, hb[1] - uy * 6 - ny * 10, hb[0] - ux * 6 + nx * 10, hb[1] - uy * 6 + ny * 10, 5, woodD);
    g.save(); if (f === 1) { g.beginPath(); g.rect(-40, 0, 260, gy + 1); g.clip(); }
    if (tool === 'gabel') { line(top[0] - nx * 12, top[1] - ny * 12, top[0] + nx * 12, top[1] + ny * 12, 5, steel); [-10, -3.5, 3.5, 10].forEach((o) => line(top[0] + nx * o, top[1] + ny * o, top[0] + nx * o + ux * 32, top[1] + ny * o + uy * 32, 3.2, steel)); }
    else { g.fillStyle = steel; g.beginPath(); g.moveTo(top[0] - nx * 12, top[1] - ny * 12); g.lineTo(top[0] + nx * 12, top[1] + ny * 12); g.lineTo(B[0] + nx * 11, B[1] + ny * 11); g.quadraticCurveTo(B[0] + ux * 4, B[1] + uy * 4, B[0] - nx * 11, B[1] - ny * 11); g.closePath(); g.fill(); g.fillStyle = FIGC.blattGlanz; g.fillRect(top[0] - 6, top[1] + 2, 3, 14); }
    g.restore();
    if (f === 1) { blob(B[0] - 12, gy + 1, 7, 3, soilL); blob(B[0] + 10, gy + 2, 6, 3, soilL); }
    if (f === 3) { blob(B[0] + 2, B[1] - 14, 16, 10, soil); blob(B[0] - 2, B[1] - 19, 8, 4, soilL); [[-20, 186], [22, 176], [30, 198]].forEach(([ox, y]) => blob(B[0] + ox, y, 4, 3.4, soil)); blob(118, gy + 2, 22, 6, soil); }
  } else if (pose === 'rake') {
    const o = [0, 0.5, 1, 0.5][f], H = [128 + 30 * o, 226], dx = H[0] - hb[0], dy = H[1] - hb[1];
    line(hb[0] - dx * 0.08, hb[1] - dy * 0.08, H[0], H[1], 4.5, wood);
    line(H[0] - 17, H[1], H[0] + 17, H[1], 5, TOOLC.zinken); for (let q = -15; q <= 15; q += 6) line(H[0] + q, H[1], H[0] + q - 2, H[1] + 8, 2.2, TOOLC.zinken);
    // Spur und ein paar Blätter/Krümel vor dem Rechen
    g.fillStyle = FIGC.rechenSpur; g.fillRect(122, gy + 3, H[0] - 122 + 14, 4);
    [[0, FIGC.krumeGelb], [1, FIGC.krumeGruen], [2, FIGC.krumeBraun]].forEach(([k, c]) => blob(H[0] + 20 + k * 6 - o * 4, gy + 4 - (k % 2) * 3, 3.2, 2, c));
  }
};
// Pause: Tasse in der Hand (am Mund, im Schoß), zwischendurch ein Bissen; Getränk und Essen kommen aus dem Paketfeld pause.
// Eine Quelle für beide Figuren (Pixel hier, Papierpuppe in 00n2-puppe-zeichnen.js). hx, hy2: Handfläche; f: Bild 0–3
const rastHand = (g, hx, hy2, kit, f, skin) => {
  const circ = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const ell = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  const [dr, fo] = (kit || '|').split('|'), glass = dr === 'apfelsaft', moka = dr === 'moka', ocha = dr === 'ocha';
  const wieTisch = (k) => { g.save(); g.translate(hx - 1, hy2 - 3); g.scale(1.55, 1.55); RASTDRAW[k](g, 0, 0); g.restore(); }; // alles ohne eigene Zeichnung sieht in der Hand aus wie auf dem Tablett (91b-rast.js)
  if (f === 3 || f === 2 && fo === 'radi') {
    if (fo === 'brezel') { g.strokeStyle = FIGC.brezel; g.lineWidth = 4; g.beginPath(); g.ellipse(hx - 2, hy2 - 7, 8, 6, 0, 0, 7); g.stroke(); g.fillStyle = FIGC.brezelSalz; [[-6, -10], [1, -13], [4, -4]].forEach(([a, b]) => g.fillRect(hx + a, hy2 + b, 1.6, 1.6)); }
    else if (fo === 'radi') { circ(hx - 2, hy2 - 8, 6.5, FIGC.radi); ell(hx - 2, hy2 - 3, 2.4, 3.6, FIGC.radiWeiss); g.strokeStyle = FIGC.radiGruen; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 2, hy2 - 14); g.lineTo(hx + 1, hy2 - 20); g.stroke(); }
    else if (fo === 'focaccia') { rr(hx - 11, hy2 - 12, 24, 10, 4, TOPF.lehm); rr(hx - 10, hy2 - 12, 22, 4, 2, TOPF.stroh); [[-5, -9], [2, -7], [7, -9]].forEach(([a, b]) => circ(hx + a, hy2 + b, 1.1, TOPF.oliv)); }
    else if (fo === 'onigiri') { g.fillStyle = TOPF.schnee; g.beginPath(); g.moveTo(hx, hy2 - 18); g.lineTo(hx + 10, hy2 - 2); g.lineTo(hx - 10, hy2 - 2); g.closePath(); g.fill(); rr(hx - 6, hy2 - 9, 12, 7, 1.5, TOPF.kohle); }
    else if (fo === 'hoshigaki') { ell(hx, hy2 - 9, 8.5, 6.5, TOPF.terrakotta); ell(hx, hy2 - 10.5, 6.5, 4, TOPF.ocker); }
    else if (fo !== 'brot' && RASTDRAW[fo]) wieTisch(fo);
    else { rr(hx - 10, hy2 - 14, 22, 12, 5, FIGC.brot); rr(hx - 10, hy2 - 14, 22, 4, 3, FIGC.brotKruste); [[-4, -8], [3, -6], [7, -9]].forEach(([a, b]) => circ(hx + a, hy2 + b, 1, FIGC.brotKorn)); }
    circ(hx + 5, hy2 + 1, 5, skin);
  } else if (moka) {
    rr(hx - 6, hy2 - 10, 12, 11, 3, TOPF.papier); rr(hx - 5, hy2 - 9, 10, 3, 1.5, TOPF.dunkelholz);
    g.strokeStyle = TOPF.sand; g.lineWidth = 2; g.beginPath(); g.arc(hx + 7, hy2 - 5, 3.6, -1.2, 1.2); g.stroke(); circ(hx - 6, hy2 + 1, 4.6, skin);
  } else if (ocha) {
    rr(hx - 6, hy2 - 11, 13, 12, 3, TOPF.holz); rr(hx - 5, hy2 - 10, 11, 3, 1.5, TOPF.oliv);
    circ(hx - 6, hy2 + 1, 4.6, skin);
  } else if (dr !== 'most' && !glass && RASTDRAW[dr]) { wieTisch(dr); circ(hx - 6, hy2 + 1, 4.6, skin);
  } else {
    rr(hx - 7, hy2 - 12, 14, 16, 3, glass ? FIGC.glas : FIGC.flaschenBecher); rr(hx - 6, hy2 - 9, 12, 10, 2, FIGC.saft); if (!glass) rr(hx - 7, hy2 - 14, 14, 4, 2, FIGC.schaum);
    g.strokeStyle = glass ? FIGC.glasRand : FIGC.becherRand; g.lineWidth = 2.4; g.beginPath(); g.arc(hx + 8, hy2 - 5, 4.5, -1.2, 1.2); g.stroke(); circ(hx - 6, hy2 + 1, 4.6, skin);
  }
};
const drawChr = (g, ch, pose, f, back, blink, ex) => {
  ex = ex || {}; // ex.jacket: Regenjacke; ex.hold: 'schirm' (Arm hält den Schirm) oder 'push' (Mäher schieben)
  if (NATIV_PUP_AN) { NATIV_PUP.draw(g, ch, pose, f, back, blink, ex); return; }
  g.save(); g.translate((CW - 160) / 2, 0); // gezeichnet wird auf 160 px Breite, mittig
  // Kleidung nach Wetter (siehe dressFor): Regenjacke oder Jacke über allem, kurze Sachen bei Hitze, Gummistiefel oder Sandalen
  const wear = ch.wear || '', feet = ch.feet || '', hot = wear === 'heiss', cold = wear === 'kalt' || wear === 'schnee';
  const coat = wear === 'regen' ? COATC.regen : cold ? COATC.kalt : null, gloves = wear === 'schnee';
  // die im Schuppen geholte Jacke (ex.jacket) nur, wenn das Wetter nicht schon eine Jacke angezogen hat
  const jk = !!ex.jacket && !coat;
  const skin = CHR.skin[ch.skin], hairC = CHR.hairC[ch.hairC], top = jk ? FIGC.jackeGelb : CHR.top[ch.top], pants = CHR.pantsC[ch.pantsC], boots = CHR.boots[ch.boots];
  const hs = CHR.hair[ch.hair], hat = ch.hat, fit = HATFIT[hs];
  const ph = f / 4 * Math.PI * 2, walk = pose === 'walk', sw = walk ? Math.sin(ph) : 0, bob = walk ? -Math.abs(Math.cos(ph)) * 4 : pose === 'idle' ? (f % 2) * 1.2 : 0;
  let stepLeg = null; // Fuß auf dem Spatenblatt: nach dem Werkzeug noch einmal darüber zeichnen
  const dig = pose === 'dig', rake = pose === 'rake', climb = pose === 'climb', reach = pose === 'reach';
  const kneel = pose === 'kneel', sit = pose === 'sit', low = kneel ? 42 : sit ? 40 : dig && f === 1 ? 4 : 0, cx = 80, by = bob + low;
  // leichte Dreivierteldrehung in Blickrichtung; beim Umschauen dreht sich der Kopf weiter oder schaut nach oben
  const look = pose === 'look', tn = back ? -3 : look ? [11, -7, 4, 4][f] : pose === 'phone' ? 2 : 4, eyeUp = look && f === 2 ? -3 : pose === 'phone' || pose === 'scrape' ? 3 : 0;
  const rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  const circ = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const ell = (x, y, a, b, col, a0, a1) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0, a0 || 0, a1 == null ? 7 : a1); g.fill(); };
  const hy = 70 + by, hr = 36, ty = 100 + by;
  const hairD = shade(hairC, 0.82), hairL = shade(hairC, 1.18);

  // ---- Hut: wo er sitzt und was er vom Haar übrig lässt ----
  // cut: Haar ist nur unterhalb dieser Linie sichtbar (der Hut deckt alles darüber)
  const H = {
    stroh: { cut: hy - 14 }, sonne: { cut: hy - 17 }, muetze: { cut: hy - 1 }, kappe: { cut: hy - 7 }, kranz: { cut: -1e3 }, keiner: { cut: -1e3 }, kapuze: { cut: -1e3 }
  }[hat];
  // Dutt unter Hüten: Kappe → Pferdeschwanz durch die Lasche, Mütze/Hüte → verschwindet darunter
  const bun = hs === 'dutt' && (hat === 'keiner' || hat === 'kranz') ? 'bun' : hs === 'dutt' && hat === 'kappe' ? 'tail' : '';
  const clipHair = (fn) => { g.save(); g.beginPath(); g.rect(-20, H.cut, 200, 3000); g.clip(); fn(); g.restore(); };

  // ---- Haarteile ----
  const lockRing = (rad, r, a0, a1, n, col) => { for (let q = 0; q <= n; q++) { const a = a0 + (a1 - a0) * q / n; circ(cx + Math.cos(a) * rad, hy + Math.sin(a) * rad * 0.95, r, col); } };
  const hairBehind = () => { // hinter Kopf und Körper
    if (hs === 'lang' && !back) { rr(cx - hr - 5, hy - 12, 2 * hr + 10, 84, 22, hairD); }
    if (hs === 'bob') { rr(cx - hr - 6, hy - 18, 2 * hr + 12, 50, 20, hairC); if (!back) { g.fillStyle = hairD; g.fillRect(cx - hr + 4, hy + 18, 2 * hr - 8, 14); }; }
    if (hs === 'locken') { lockRing(hr + 3, 12, Math.PI * 0.82, Math.PI * 2.18, 13, hairD); lockRing(hr - 2, 12, Math.PI * 0.9, Math.PI * 2.1, 11, hairC); }
    if (bun === 'bun') { circ(cx - tn * 0.5, hy - hr - 4, 15, hairC); circ(cx - tn * 0.5 + 4, hy - hr - 8, 5, hairL); }
    if (bun === 'tail' && !back) { g.fillStyle = hairD; g.beginPath(); g.moveTo(cx - hr + 10, hy - 10); g.quadraticCurveTo(cx - hr - 12, hy + 4, cx - hr - 4, hy + 42); g.quadraticCurveTo(cx - hr + 6, hy + 20, cx - hr + 18, hy - 2); g.fill(); }
  };
  const hairCap = () => { // Haarkappe auf dem Kopf (vorn mit Pony)
    if (hs === 'glatze') return;
    g.fillStyle = hairC; g.beginPath();
    if (back) { // von hinten deckt das Haar den ganzen Hinterkopf
      g.arc(cx, hy, hr + 1.5, Math.PI * 0.94, Math.PI * 2.06);
      const nape = hs === 'kurz' || hs === 'dutt' || hs === 'zopf' ? 14 : 24;
      g.lineTo(cx + hr * 0.92, hy + nape); g.quadraticCurveTo(cx, hy + nape + 12, cx - hr * 0.92, hy + nape); g.fill();
      return;
    }
    const L = cx - hr - 1.5, R = cx + hr + 1.5;
    g.arc(cx, hy, hr + 1.5, Math.PI * 1.0, Math.PI * 2.0);
    if (hs === 'dutt') { // nach hinten gekämmt, Scheitel ohne Pony
      g.lineTo(R, hy + 4); g.quadraticCurveTo(cx + 20, hy - 24, cx + tn, hy - 22); g.quadraticCurveTo(cx - 22, hy - 24, L, hy + 4);
    } else if (hs === 'bob' || hs === 'lang') { // Seitenscheitel, Pony schräg
      g.lineTo(R, hy + 16); g.lineTo(R - 7, hy + 16); g.quadraticCurveTo(cx + 22, hy - 16, cx + 2 + tn, hy - 18);
      g.quadraticCurveTo(cx - 18, hy - 6, cx - 28, hy + 6); g.lineTo(L, hy + 16);
    } else if (hs === 'locken') {
      g.lineTo(R, hy - 6); g.lineTo(L, hy - 6);
    } else { // kurz, zopf: Schwung zur Blickrichtung
      g.lineTo(R, hy + 6); g.quadraticCurveTo(R - 4, hy - 8, cx + 16 + tn, hy - 14);
      g.quadraticCurveTo(cx + 2, hy - 4, cx - 12 + tn, hy - 14); g.quadraticCurveTo(cx - 22, hy - 8, L, hy + 6);
    }
    g.closePath(); g.fill();
    if (hs === 'locken') lockRing(hr - 8, 9.5, Math.PI * 1.12, Math.PI * 1.88, 6, hairC);
    // Glanzlicht
    g.strokeStyle = hairL; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(cx - 6, hy - 4, hr - 6, Math.PI * 1.22, Math.PI * 1.38); g.stroke();
  };
  const hairOver = () => { // über dem Körper: Zopf, lange Haare von hinten, Locken an den Seiten
    if (hs === 'zopf') {
      const x0 = back ? cx + 4 : cx - hr + 4, y0 = hy + 10;
      for (let q = 0; q < 5; q++) { const r = 8.5 - q * 0.7; circ(x0 + (back ? 0 : -q * 1.2), y0 + q * 10, r, q % 2 ? hairD : hairC); }
      circ(x0 + (back ? 0 : -6), y0 + 50, 4, FIGC.zopfBand);
    }
    if (hs === 'lang' && back) { g.fillStyle = hairC; g.beginPath(); g.moveTo(cx - hr - 1, hy); g.lineTo(cx - hr + 2, hy + 66); g.quadraticCurveTo(cx - 18, hy + 80, cx, hy + 72); g.quadraticCurveTo(cx + 18, hy + 80, cx + hr - 2, hy + 66); g.lineTo(cx + hr + 1, hy); g.closePath(); g.fill(); g.strokeStyle = hairD; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 10, hy + 20); g.lineTo(cx - 8, hy + 66); g.moveTo(cx + 12, hy + 24); g.lineTo(cx + 10, hy + 64); g.stroke(); }
    if (hs === 'lang' && !back) { [-1, 1].forEach((s) => rr(cx + s * (hr - 2) - 8, hy + 4, 16, 52, 8, s * tn > 0 ? hairC : hairD)); }
    if (hs === 'locken' && !back) { [-1, 1].forEach((s) => { circ(cx + s * (hr + 2), hy + 10, 10, hairC); circ(cx + s * (hr - 1), hy + 24, 9, hairD); }); }
    if (bun === 'bun' && back) circ(cx, hy - hr + 2, 15, hairC);
    if (bun === 'tail' && back) { g.fillStyle = hairC; g.beginPath(); g.moveTo(cx - 9, hy - 10); g.quadraticCurveTo(cx - 16, hy + 26, cx, hy + 44); g.quadraticCurveTo(cx + 16, hy + 26, cx + 9, hy - 10); g.fill(); }
  };

  // ---- Hut: hinterer Teil (vor dem Kopf gezeichnet) und vorderer Teil ----
  const hatBack = () => {
    if (hat === 'kranz') { g.strokeStyle = FIGC.kranzZweig; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, hy - 14, (hr + 2) * fit, 12, 0, Math.PI, Math.PI * 2); g.stroke(); }
  };
  const hatFront = () => {
    const k = fit;
    if (hat === 'stroh') {
      const yb = hy - 14, straw = FIGC.stroh, strawD = FIGC.strohD;
      ell(cx, yb + 2, 57 * k, 14, strawD); ell(cx, yb, 56 * k, 13, straw);
      g.strokeStyle = FIGC.strohRille; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, yb, 44 * k, 9.5, 0, 0, 7); g.stroke();
      g.save(); g.beginPath(); g.moveTo(cx - 27 * k, yb + 1); g.lineTo(cx - 26 * k, yb - 18); g.bezierCurveTo(cx - 25 * k, yb - 34, cx + 25 * k, yb - 34, cx + 26 * k, yb - 18); g.lineTo(cx + 27 * k, yb + 1); g.closePath();
      g.fillStyle = FIGC.strohKopf; g.fill(); g.clip(); g.fillStyle = FIGC.strohSchatten; g.fillRect(cx + 11 * k, yb - 40, 20 * k, 44); g.restore(); // Schattenseite
      g.fillStyle = FIGC.strohBand; g.fillRect(cx - 27 * k, yb - 10, 54 * k, 8);
    } else if (hat === 'sonne') {
      const yb = hy - 17; g.fillStyle = FIGC.sonneRand; g.beginPath();
      for (let q = 0; q <= 48; q++) { const a = q / 48 * Math.PI * 2, w = 1 + 0.04 * Math.sin(a * 6); g.lineTo(cx + Math.cos(a) * 65 * k * w, yb + 3 + Math.sin(a) * 15 * w); } g.fill();
      ell(cx, yb, 63 * k, 13, FIGC.sonneHut);
      ell(cx, yb - 4, 30 * k, 24, FIGC.sonneHut, Math.PI, Math.PI * 2);
      g.fillStyle = FIGC.sonneBand; g.fillRect(cx - 30 * k, yb - 12, 60 * k, 8);
      circ(cx + 22 * k, yb - 10, 6.5, FIGC.sonneMohn); circ(cx + 22 * k, yb - 10, 2.4, FIGC.sonneMitte); circ(cx + 14 * k, yb - 7, 4.5, FIGC.sonneWeiss);
    } else if (hat === 'muetze' || hat === 'woll') {
      const mc = hat === 'woll' ? FT.schieferblau : CHR.top[(ch.top + 2) % CHR.top.length], y0 = hy - 6;
      g.fillStyle = mc; g.beginPath(); g.moveTo(cx - (hr + 3) * k, y0); g.bezierCurveTo(cx - (hr + 3) * k, y0 - 52, cx + (hr + 3) * k, y0 - 52, cx + (hr + 3) * k, y0); g.fill();
      g.fillStyle = shade(mc, 0.88); g.beginPath(); g.moveTo(cx + 8, y0 - 36); g.bezierCurveTo(cx + 26 * k, y0 - 32, cx + (hr + 3) * k, y0 - 16, cx + (hr + 3) * k, y0); g.lineTo(cx + 16, y0); g.fill();
      rr(cx - (hr + 5) * k, y0 - 8, 2 * (hr + 5) * k, 15, 7, shade(mc, 0.8));
      g.strokeStyle = shade(mc, 0.68); g.lineWidth = 2; g.beginPath(); for (let x = -hr; x <= hr; x += 7) { g.moveTo(cx + x * k, y0 - 5); g.lineTo(cx + x * k, y0 + 4); } g.stroke();
      circ(cx, y0 - 44, 10, FIGC.bommel); circ(cx + 3, y0 - 42, 6, FIGC.bommelD); circ(cx - 3, y0 - 47, 3, FIGC.bommelLicht);
    } else if (hat === 'kappe') {
      const kc = CHR.pantsC[(ch.pantsC + 1) % CHR.pantsC.length], y0 = hy - 7;
      g.fillStyle = kc; g.beginPath(); g.arc(cx, y0, (hr + 2) * k, Math.PI, 0); g.fill();
      g.fillStyle = shade(kc, 0.86); g.beginPath(); g.arc(cx, y0, (hr + 2) * k, Math.PI * 1.65, 0); g.lineTo(cx, y0); g.fill();
      g.strokeStyle = shade(kc, 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + tn * 2, y0 - (hr + 2) * k); g.quadraticCurveTo(cx + tn * 3, y0 - 14, cx + tn * 3, y0); g.stroke();
      circ(cx + tn * 2, y0 - (hr + 2) * k, 3.5, shade(kc, 0.75));
      if (!back) { ell(cx + 16 + tn, y0 + 1, 32, 6.5, shade(kc, 0.68)); ell(cx + 16 + tn, y0 - 0.5, 31, 5.5, shade(kc, 0.84)); }
      else { ell(cx, y0 - 4, 9, 6, shade(kc, 0.55)); }
    } else if (hat === 'kapuze') { // Kapuze der Regenjacke: rundum, vorn bleibt das Gesicht frei
      const R = (hr + 6) * k; g.fillStyle = COATC.regen; g.beginPath(); g.arc(cx, hy + 1, R, 0, 7);
      if (!back) { g.moveTo(cx + tn + hr - 6, hy + 9); g.ellipse(cx + tn, hy + 9, hr - 6, hr - 5, 0, 0, 7); }
      g.fill('evenodd');
      if (!back) { g.strokeStyle = shade(COATC.regen, 0.8); g.lineWidth = 3; g.beginPath(); g.ellipse(cx + tn, hy + 9, hr - 5, hr - 4, 0, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
      else { g.strokeStyle = shade(COATC.regen, 0.85); g.lineWidth = 2; g.beginPath(); g.moveTo(cx, hy + 1 - R + 4); g.lineTo(cx, hy + R - 8); g.stroke(); }
    } else if (hat === 'kranz') {
      const cols = FIGC.kranzBlumen;
      g.strokeStyle = FIGC.kranzBlatt; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, hy - 14, (hr + 2) * fit, 12, 0, 0, Math.PI); g.stroke();
      cols.forEach((col, q) => { const a = Math.PI * (0.06 + q * 0.148), x = cx + Math.cos(a) * (hr + 2) * fit, y = hy - 14 + Math.sin(a) * 12;
        ell(x - 6, y + 3, 5, 2.5, FIGC.kranzBlatt); circ(x, y, 7, col); circ(x, y, 2.6, FIGC.kranzMitte); });
    }
  };
  // Schatten der Krempe auf Stirn und Haar
  const hatShadow = () => {
    if (hat === 'keiner' || hat === 'kranz' || hat === 'kapuze' || back) return;
    const y = hat === 'stroh' ? hy - 6 : hat === 'sonne' ? hy - 2 : hy + 4;
    g.save(); g.beginPath(); g.arc(cx, hy, hr, 0, 7); g.clip(); ell(cx + 4, y - 4, hr + 6, 10, FIGC.hutSchatten); g.restore();
  };

  // ======== Zeichnen ========
  ell(cx, 233, 36, 6.5, FIGC.bodenSchatten);
  if (!back) clipHair(hairBehind);
  // Beine und Stiefel (Spitze zeigt in Blickrichtung)
  const boot = (x, y, col, stand) => {
    if (feet === 'sandale') { const sk = shade(skin, 0.96); rr(x + 2, y + 8, 20, 13, 6, sk); rr(x + (back ? -2 : 6), y + 12, 22, 9, 4.5, sk);
      rr(x - 1 + (back ? -2 : 4), y + 19, 28, 4, 2, FIGC.stiefelSohle); g.fillStyle = col; g.fillRect(x + (back ? 0 : 8), y + 13, 18, 3.5); g.fillRect(x + 3, y + 9, 18, 3); return; }
    if (feet === 'gummi' && stand) { rr(x + 1, y - 22, 22, 32, 5, col); rr(x - 1, y - 24, 26, 6, 3, shade(col, 0.78)); g.fillStyle = FIGC.stiefelGlanz; g.fillRect(x + 5, y - 17, 3.5, 30); }
    rr(x, y, 24, 22, 9, col); rr(x + (back ? -2 : 6), y + 10, 24, 12, 6, col); g.fillStyle = FIGC.stiefelSchatten; g.fillRect(x + 2, y + 18, 26, 4); };
  const scr = pose === 'scrape' ? [0, 9, 15, 7][f] : 0; // mit dem Fuß scharren
  if (kneel) {
    rr(cx - 26, 188, 52, 22, 10, pants); boot(cx - 32, 206, boots); boot(cx + 4, 208, shade(boots, 0.85));
  } else if (sit) { // sitzt auf Boden, Schwelle oder Rand: Oberschenkel nach vorn, Unterschenkel hinunter (hinteres Bein etwas höher und dunkler)
    [-1, 1].forEach((s2) => { const far = s2 < 0, dx = far ? -8 : 0, dy = far ? -5 : 0, c = far ? shade(pants, 0.88) : pants, sc = far ? shade(skin, 0.9) : skin;
      rr(cx - 12 + dx, 190 + dy, 60, 22, 10, c); rr(cx + 32 + dx, 196 + dy, 20, 36, 8, hot ? sc : c); if (hot) rr(cx + 32 + dx, 196 + dy, 20, 12, 6, c); boot(cx + 29 + dx, 212 + dy, far ? shade(boots, 0.85) : boots, false); });
  } else {
    [-1, 1].forEach((s) => { const step = dig && s > 0 && f < 2, o = s * sw * 9 + (s > 0 ? scr : 0) + (step ? 22 : 0), lift = walk && s * sw > 0.3 ? -5 : s > 0 && scr > 8 ? -4 : step ? (f ? -24 : -32) : climb && (f % 2 === 0) === s > 0 ? -16 : 0, x = cx + s * 12 - 10 + o, far = s < 0;
      const leg = () => { if (hot) { rr(x + 2, 150 + by, 16, 58 + lift, 7, far ? shade(skin, 0.9) : skin); rr(x, 150 + by, 20, 26, 8, far ? shade(pants, 0.88) : pants); } // kurze Hose
        else rr(x, 150 + by, 20, 58 + lift, 8, far ? shade(pants, 0.88) : pants);
        boot(x - 3, 206 + by + lift, far ? shade(boots, 0.85) : boots, true); };
      leg(); if (step) stepLeg = leg; });
  }
  if (back) clipHair(hairBehind);
  // Arm hinten (hinter dem Rumpf)
  const arm = (s, ang, len) => { const x0 = cx + s * 25, y0 = ty + 12, mx = x0 + Math.sin(ang) * len * 0.55 * s, my = y0 + Math.cos(ang) * len * 0.55, x1 = x0 + Math.sin(ang) * len * s, y1 = y0 + Math.cos(ang) * len;
    const far = s < 0; g.lineCap = 'round';
    const sl = hot ? 0.3 : coat ? 0.9 : 0.55, sx = x0 + (x1 - x0) * sl, sy = y0 + (y1 - y0) * sl, slC = coat || top, hc = gloves ? GLOVEC : skin;
    g.strokeStyle = far ? shade(skin, 0.9) : skin; g.lineWidth = 11; g.beginPath(); g.moveTo(mx, my); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = far ? shade(slC, 0.86) : slC; g.lineWidth = coat ? 17 : 16; g.beginPath(); g.moveTo(x0, y0); g.lineTo(sx, sy); g.stroke();
    circ(x1, y1 + 2, gloves ? 8.5 : 7.5, far ? shade(hc, 0.9) : hc); return [x1, y1 + 2]; };
  let angs;
  if (pose === 'water') angs = [[0.15, 44], [1.25, 40]];
  else if (dig) angs = [[[-1.45, 46], [0.22, 42]], [[-1.45, 46], [0.22, 42]], [[-1.0, 46], [0.5, 42]], [[-1.75, 40], [0.95, 40]]][f];
  else if (rake) { const o = [0, 0.5, 1, 0.5][f]; angs = [[-1.15 - 0.35 * o, 46], [0.55 + 0.45 * o, 44]]; }
  else if (climb) angs = f % 2 ? [[2.75, 46], [2.3, 40]] : [[2.3, 40], [2.75, 46]];
  else if (reach) angs = [[2.5, 46], [2.95 - 0.3 * (f % 2), 48]];
  else if (pose === 'basket') angs = [[0.55, 40], [0.55, 40]];
  else if (sit) angs = [[[0.5, 40], [0.95, 40]], [[0.5, 40], [2.35, 30]], [[0.5, 40], [1.25, 38]], [[0.5, 40], [2.2, 27]]][f % 4];
  else if (kneel) angs = [[0.6, 46], [0.5, 48]];
  else if (pose === 'stretch') angs = f ? [[2.55, 46], [2.55, 46]] : [[2.8, 46], [2.8, 46]];
  else if (pose === 'phone') angs = [[0.2, 46], [-1.15, 27]];
  else if (ex.hold === 'push') angs = [[-0.95, 44], [0.95, 44]];
  else angs = [[0.16 - sw * 0.45, 46], [0.16 + sw * 0.45, 46]];
  if (ex.hold === 'schirm' && !kneel && pose !== 'water' && pose !== 'basket') angs[1] = [2.55, 40];
  const handB = arm(-1, angs[0][0], angs[0][1]);
  // Rumpf mit Muster und Schattenseite
  g.save(); g.beginPath(); g.moveTo(cx - 29 + 20, ty); g.arcTo(cx + 29, ty, cx + 29, ty + 64, 20); g.arcTo(cx + 29, ty + 64, cx - 29, ty + 64, 10); g.arcTo(cx - 29, ty + 64, cx - 29, ty, 10); g.arcTo(cx - 29, ty, cx + 29, ty, 20); g.closePath();
  g.fillStyle = top; g.fill(); g.clip();
  if (jk) { g.fillStyle = FIGC.jackeSaum; g.fillRect(cx - 30, ty + 30, 60, 3); }
  else if (ch.pattern === 'streifen') { g.fillStyle = shade(top, 1.25); for (let y = ty + 6; y < ty + 64; y += 12) g.fillRect(cx - 30, y, 60, 5); }
  if (ch.pattern === 'karo' && !jk) { g.fillStyle = FIGC.karo; for (let y = ty + 4; y < ty + 64; y += 14) g.fillRect(cx - 30, y, 60, 6); for (let x = cx - 26; x < cx + 30; x += 14) g.fillRect(x, ty, 6, 64); }
  g.fillStyle = FIGC.seiteSchatten; g.fillRect(cx + 15, ty, 20, 64);
  g.restore();
  if (!back && jk) { g.strokeStyle = shade(top, 0.75); g.lineWidth = 2; g.beginPath(); g.moveTo(cx + 2, ty + 4); g.lineTo(cx + 2, ty + 62); g.stroke(); [16, 32].forEach((y) => circ(cx + 8, ty + y, 2.4, shade(top, 0.7))); }
  if (!back) { g.fillStyle = shade(top, 1.12); g.beginPath(); g.moveTo(cx - 12, ty + 1); g.lineTo(cx, ty + 12); g.lineTo(cx + 12, ty + 1); g.closePath(); g.fill(); }
  // Hose / Latz
  if (ch.pants === 'latz') {
    rr(cx - 22, ty + 26, 44, 40, 10, pants); rr(cx - 29, ty + 50, 58, 16, 8, pants);
    if (!back) { rr(cx - 10, ty + 33, 20, 13, 4, shade(pants, 0.84)); circ(cx - 17, ty + 30, 3.2, FIGC.knieFleck); circ(cx + 17, ty + 30, 3.2, FIGC.knieFleck); }
    g.strokeStyle = pants; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 17, ty + 30); g.lineTo(cx - 20, ty + 4); g.moveTo(cx + 17, ty + 30); g.lineTo(cx + 20, ty + 4); g.stroke();
  } else { rr(cx - 29, ty + 48, 58, 18, 8, pants); g.fillStyle = shade(pants, 0.8); g.fillRect(cx - 29, ty + 48, 58, 4); }
  // Gürtel mit Kleinzeug: Handschaufel, Schere und Bindfaden sind immer dabei; Großes holt die Figur aus dem Schuppen
  if (pose !== 'basket') {
    rr(cx - 29, ty + 44, 58, 6, 3, FIGC.guertel);
    if (!back) {
      rr(cx + 10, ty + 46, 14, 15, 4, FIGC.tascheLeder); rr(cx + 15, ty + 35, 4, 13, 2, FIGC.schaufelHolz); rr(cx + 13, ty + 31, 8, 7, 2, FIGC.schaufelStahl);
      g.strokeStyle = FIGC.schereGriff; g.lineWidth = 2.4; [cx - 21, cx - 14].forEach((x) => { g.beginPath(); g.arc(x, ty + 53, 3, 0, 7); g.stroke(); }); g.strokeStyle = FIGC.schereKlinge; g.beginPath(); g.moveTo(cx - 19, ty + 56); g.lineTo(cx - 15, ty + 64); g.moveTo(cx - 16, ty + 56); g.lineTo(cx - 20, ty + 64); g.stroke();
      circ(cx - 3, ty + 55, 4, FIGC.bindfaden); g.strokeStyle = FIGC.bindfadenD; g.lineWidth = 1.2; g.beginPath(); g.arc(cx - 3, ty + 55, 2, 0, 7); g.stroke();
    }
  }
  if (coat) { // Regenjacke (lang, mit Kapuze) oder warme Jacke mit Kragen
    const long = wear === 'regen', jh = long ? 76 : 62;
    rr(cx - 31, ty - 2, 62, jh, 14, coat); g.fillStyle = FIGC.seiteSchatten; g.fillRect(cx + 16, ty + 6, 14, jh - 14);
    if (!back) {
      g.strokeStyle = shade(coat, 0.72); g.lineWidth = 2; g.beginPath(); g.moveTo(cx + tn * 0.5, ty + 6); g.lineTo(cx + tn * 0.5, ty + jh - 3); g.stroke();
      [-1, 1].forEach((s) => rr(cx + s * 19 - 7, ty + 38, 14, 12, 3, shade(coat, 0.86)));
      if (!long) { g.fillStyle = shade(coat, 1.15); g.beginPath(); g.moveTo(cx - 20, ty - 1); g.lineTo(cx - 3, ty + 14); g.lineTo(cx - 6, ty - 1); g.moveTo(cx + 20, ty - 1); g.lineTo(cx + 3, ty + 14); g.lineTo(cx + 6, ty - 1); g.fill(); }
    }
  }
  // Hals
  rr(cx - 8, hy + 26, 16, 12, 5, shade(skin, 0.86));
  if (cold) { const sc = SCARFC[ch.top % SCARFC.length]; rr(cx - 23, ty - 9, 46, 14, 7, sc); if (!back) { rr(cx + 5, ty - 1, 11, 30, 4, shade(sc, 0.9)); g.fillStyle = shade(sc, 1.2); g.fillRect(cx + 5, ty + 18, 11, 3); g.fillRect(cx + 5, ty + 23, 11, 3); } }
  else if (extraListe(ch.extra).some((k) => k !== 'guertel')) { g.fillStyle = extraListe(ch.extra).includes('seidentuch') ? FT.kirschbluete : FIGC.halstuch; g.beginPath(); g.moveTo(cx - 17, ty - 2); g.lineTo(cx + 17, ty - 2); g.lineTo(cx + 4, ty + 16); g.closePath(); g.fill(); circ(cx + 2, ty + 1, 2, FIGC.halstuchPunkt); circ(cx - 8, ty + 2, 2, FIGC.halstuchPunkt); }
  // Arm vorn, Werkzeug
  const hand = arm(1, angs[1][0], angs[1][1]);
  if (dig || rake) { workTool(g, pose, f, handB, hand, ex.tool, by); if (stepLeg) stepLeg(); }
  if (reach && ex.tool === 'pick') { circ(hand[0] + 2, hand[1] - 10, 8, FIGC.pflueckApfel); g.strokeStyle = FIGC.stiel; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hand[0] + 2, hand[1] - 15); g.lineTo(hand[0] + 5, hand[1] - 22); g.stroke(); }
  if (reach && ex.tool !== 'pick') { g.strokeStyle = FIGC.leiterStange; g.lineWidth = 4; const o = f % 2 ? 7 : 0; g.beginPath(); g.moveTo(hand[0] - 4, hand[1] - 6); g.lineTo(hand[0] - 8 - o, hand[1] - 28); g.moveTo(hand[0] + 4, hand[1] - 6); g.lineTo(hand[0] + 8 + o, hand[1] - 28); g.stroke(); g.strokeStyle = FIGC.leiterSprosse; g.lineWidth = 3; g.beginPath(); g.arc(hand[0] - 5, hand[1] + 2, 4, 0, 7); g.arc(hand[0] + 5, hand[1] + 2, 4, 0, 7); g.stroke(); }
  if (pose === 'water' && ex.tool === 'hose') { const [hx, hy2] = hand; g.strokeStyle = TOOLC.schlauch; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx + 2, hy2 + 2); g.quadraticCurveTo(hx - 30, hy2 + 40, hx - 70, CH - 12); g.stroke(); rr(hx - 2, hy2 - 5, 20, 9, 3, TOOLC.duese); g.fillStyle = FIGC.wasserTropfen; for (let q = 0; q < 9; q++) { const k = (q * 7 + f * 5) % 63; g.beginPath(); g.arc(hx + 22 + k * 0.6, hy2 - 4 + k * 0.03 * k, 2.2 - k * 0.015, 0, 7); g.fill(); } }
  else if (pose === 'water') { const [hx, hy2] = hand; drawKanne(g, hx - 4, hy2 - 6); g.fillStyle = FIGC.wasserTropfen; for (let q = 0; q < 6; q++) { const k = (q * 8 + f * 4) % 48; g.beginPath(); g.arc(hx + 42 + k * 0.28 + (q % 2) * 2, hy2 - 6 + k * 1.4, 2.4 - k * 0.02, 0, 7); g.fill(); }
    g.strokeStyle = FIGC.wasserStrahl; g.lineWidth = 1.6; const sy = hy2 + 62; if (sy < 236) [-1, 1].forEach((d) => { g.beginPath(); g.arc(hx + 58 + d * (5 + f), Math.min(234, sy), 3, Math.PI, Math.PI * 1.9); g.stroke(); }); }
  if (pose === 'basket') { const yb = ty + 52; g.strokeStyle = FIGC.korbHenkel; g.lineWidth = 4; g.beginPath(); g.arc(cx, yb, 20, Math.PI, 0); g.stroke(); circ(cx - 10, yb - 2, 7, FIGC.korbApfel); circ(cx + 6, yb - 4, 7, FIGC.korbBirne); rr(cx - 26, yb, 52, 26, 8, FIGC.korb); g.fillStyle = FIGC.korbBand; g.fillRect(cx - 26, yb + 9, 52, 3); g.fillRect(cx - 26, yb + 17, 52, 3); }
  // Kopf
  hatBack();
  const earsVisible = !back && hs !== 'lang' && hs !== 'bob' && hs !== 'locken' && hat !== 'muetze' && hat !== 'woll' && hat !== 'kapuze';
  if (earsVisible) [-1, 1].forEach((s) => { circ(cx + s * (hr - 1), hy + 6, 7.5, shade(skin, 0.92)); circ(cx + s * (hr - 1), hy + 6, 3.5, shade(skin, 0.8)); });
  circ(cx, hy, hr, skin);
  if (!back) {
    // Gesicht
    const ex = cx + tn, ey = hy + 7 + eyeUp, sleepy = pose === 'stretch';
    if (blink || sleepy) { g.strokeStyle = FIGC.auge; g.lineWidth = 2.6; g.lineCap = 'round'; [-12, 12].forEach((d) => { g.beginPath(); g.arc(ex + d, ey - 1, 4, 0.2, Math.PI - 0.2); g.stroke(); }); }
    else [-12, 12].forEach((d) => { circ(ex + d, ey, 4.2, FIGC.auge); circ(ex + d + 1.3, ey - 1.6, 1.4, FIGC.augeLicht); });
    g.strokeStyle = hs === 'glatze' ? shade(skin, 0.7) : hairD; g.lineWidth = 2.4; g.lineCap = 'round';
    [-12, 12].forEach((d) => { g.beginPath(); g.moveTo(ex + d - 5, ey - 9 + (d < 0 ? 0.5 : 0)); g.quadraticCurveTo(ex + d, ey - 12, ex + d + 5, ey - 9); g.stroke(); });
    g.fillStyle = FIGC.wange; g.beginPath(); g.ellipse(ex - 21, hy + 17, 6.5, 4.5, 0, 0, 7); g.ellipse(ex + 21, hy + 17, 6.5, 4.5, 0, 0, 7); g.fill();
    ell(ex + 2, hy + 13, 3.2, 2.4, shade(skin, 0.86));
    if (sleepy) ell(ex, hy + 19, 5, f ? 6.5 : 4, FIGC.mund); // Gähnen
    else { g.strokeStyle = FIGC.mund; g.lineWidth = 2.6; g.beginPath(); g.arc(ex, hy + 16, 5.5, 0.3, Math.PI - 0.3); g.stroke(); }
    if (ch.freckles || ch.extra === 'sommersprossen') { g.fillStyle = shade(skin, 0.72); [[-24, 12], [-20, 15], [-17, 11], [17, 11], [20, 15], [24, 12], [-4, 9], [4, 8], [-13, 14], [13, 15], [-14, -9], [-3, -12], [9, -10], [-6, 25], [7, 24]].forEach(([dx, dy]) => { g.beginPath(); g.arc(ex + dx, hy + dy, 1.3, 0, 7); g.fill(); }); }
    if (ch.extra === 'brille') { g.strokeStyle = FIGC.brille; g.lineWidth = 2.2; [-12, 12].forEach((d) => { g.beginPath(); g.arc(ex + d, ey, 8, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(ex - 4, ey - 1); g.lineTo(ex + 4, ey - 1); g.stroke(); }
  }
  hatShadow();
  clipHair(hairCap);
  clipHair(hairOver);
  hatFront();
  // Pause: Tasse oder Bissen in der Hand
  if (sit && !back) rastHand(g, hand[0], hand[1], ex.rast, f, skin);
  // Handy vor der Brust (nach dem Kopf gezeichnet, damit das Kinn es nicht verdeckt)
  if (pose === 'phone' && !back) { const [hx, hy2] = hand; rr(hx - 8, hy2 - 22, 15, 24, 3, FIGC.handy); rr(hx - 6, hy2 - 20, 11, 18, 2, f ? FIGC.handyHell : FIGC.handyDunkel); circ(hx - 1, hy2 + 1, 7, skin); }
  // Kapuze der Regenjacke (nur ohne festen Hut)
  if (jk && (hat === 'keiner' || hat === 'kranz')) { g.strokeStyle = shade(top, 0.92); g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(cx, hy + 2, hr + 4, Math.PI * 0.82, Math.PI * 2.18); g.stroke(); g.strokeStyle = shade(top, 0.78); g.lineWidth = 2; g.beginPath(); g.arc(cx, hy + 2, hr - 1, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
  g.restore();
};
// Texturen je Pose und Bild, neu bei geändertem Aussehen
let chrTex = {}, chrKey = '';
const chrBase = () => Object.assign({}, CHR0, (typeof REG !== 'undefined' && REG && REG.chr && REG.chr.def) || {});
// Name in Sätzen: Wer noch keinen Namen gewählt hat, heißt „die Figur“ (am Satzanfang groß)
const figN = (mitten) => { const n = chrNow().name; return /^Gärtner(in)?$/.test(n) ? (mitten ? 'die' : 'Die') + ' Figur' : n; };
const chrNow = () => {
  const base = chrBase();
  if (!st.chr) return kleidZeit(base, base);
  // Regionale Standardkleidung greift automatisch, solange das Outfit nicht manuell geändert wurde
  if (typeof REG !== 'undefined' && REG && REG.chr && REG.chr.def && !st.chr.own && (st.chrAuto || (st.chr.topArt === CHR0.topArt && st.chr.pants === CHR0.pants && st.chr.bootArt === CHR0.bootArt && st.chr.extra === CHR0.extra))) {
    return kleidZeit(Object.assign({}, st.chr, REG.chr.def), base);
  }
  return kleidZeit(Object.assign({}, base, st.chr), base);
};
// ---------- Kleidung nach Wetter ----------
// Das Wetter des Tages zieht der gewählten Figur etwas über; gespeichert bleibt ihre Wahl. Abschaltbar im Charaktermenü.
// Schnee bei Höchstwerten unter 2 °C, Regen ab 1 mm, kalt unter 6 °C, heiß ab 25 °C; Gummistiefel auch auf nassem Boden.
const wearOf = (d) => { if (drinnen(FIG.x, FIG.z)) return { w: '', wet: false }; const dd = dI(d), tx = WX.tmax[dd], r = WX.rain[dd];
  const w = tx < 2 && r > 0.3 ? 'schnee' : r >= 1 ? 'regen' : tx < 6 ? 'kalt' : tx >= 25 ? 'heiss' : '';
  return { w, wet: w === 'regen' || WX.rain[dI(d - 1)] >= 3 || snowCover(dd) > 0.2 }; };
const dressFor = (ch, w, wet) => {
  if (!w && !wet) return ch;
  const o = Object.assign({}, ch, { wear: w, feet: wet ? 'gummi' : w === 'heiss' ? 'sandale' : '' });
  const R = REG.chr && REG.chr.regen; if (R && R.schnitt === 'matte' && w !== 'heiss') return o; // Umhang aus Palmblättern: der eigene Hut bleibt auf
  if (w === 'regen') o.hat = 'kapuze'; else if (w === 'kalt' || w === 'schnee') o.hat = o.hat === 'woll' ? 'woll' : 'muetze'; else if (w === 'heiss' && (o.hat === 'muetze' || o.hat === 'woll')) o.hat = 'stroh';
  return o;
};
const chrWorn = () => { const ch = festZieh(chrNow()); if (FIG.bade) return badeKleid(ch); if (ch.wetter === false) return ch; const x = wearOf(st.day); return dressFor(ch, x.w, x.wet); };
const texChr = (pose, f, back, blink, ex) => {
  const key = JSON.stringify(chrWorn()); if (key !== chrKey) { Object.values(chrTex).forEach((t) => t.dispose()); chrTex = {}; chrKey = key; }
  const k = pose + f + (back ? 'b' : 'f') + (ex && ex.angle || '') + (blink ? 'z' : '') + (ex && ex.jacket ? 'j' : '') + (ex && ex.hold || '') + (ex && ex.tool || '') + (ex && ex.rast || '') + (ex && ex.boden ? 'u' : '') + (ex && ex.leiter ? 'l' : ''); if (chrTex[k]) return chrTex[k];
  const ch = chrWorn();
  if (NATIV_PUP_AN) {
    const t = spriteTex(CW * 2, CH * 2, (g) => { g.scale(2, 2); drawChr(g, ch, pose, f, back, blink, ex); });
    t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return (chrTex[k] = t);
  }
  return (chrTex[k] = spriteTex(CW, CH, (g) => drawChr(g, ch, pose, f, back, blink, ex)));
};
// senkrechte Fläche, die sich nur um die Hochachse zur Kamera dreht: so verdecken Beete die Figur richtig
const chrGeo = new THREE.PlaneGeometry(1, 1); chrGeo.translate(0, 0.5, 0);
const chrM = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
const chr = new THREE.Mesh(chrGeo, chrM); chr.visible = false; scene.add(chr); if (PUP_AN) chrM.visible = false; else STYLE.brett(chr, { schatten: true });
// ---------- Große Werkzeuge: holt die Figur aus dem Schuppen (die Gießkanne an der Regentonne) ----------
// Reine Darstellung: die Arbeit ist über CMD schon erledigt, der Gang zum Schuppen ändert nichts an der Rechnung.
const BIGT = { schutt: 'karre', pond: 'spaten', cover: 'rechen', comp: 'spaten', turn: 'gabel', clear: 'gabel', pile: 'rechen', fleece: 'vlies', roof: 'vlies', nest: 'kasten', water: 'kanne', Tcut: 'leiter', Tpick: 'leiter', Tthin: 'leiter', Tmumien: 'leiter', Tmonilia: 'leiter', Trake: 'rechen', TfleeceT: 'vlies', TwaterT: 'kanne', Thotel: 'kasten', Tnest: 'kasten' };
const toolSpot = (k) => (GIBT.speicher && (k === 'kanne' || k === 'schlauch') ? tankVor() : shedVorn());
const drawTool = (g, k, m, farbe) => {
  g.save(); g.translate((CW - 160) / 2, 0); const cx = 80, lean = m === 'lean';
  const line = (x0, y0, x1, y1, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  const wood = TOOLC.holz, woodD = TOOLC.holzD, steel = TOOLC.stahl;
  if (k === 'leiter') {
    const [a, b] = lean ? [[cx + 50, 40], [cx + 54, 230]] : [[cx - 64, 62], [cx + 60, 150]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * 14, ny = dx / L * 14;
    for (let q = 14; q < L - 6; q += 20) { const x = a[0] + dx * q / L, y = a[1] + dy * q / L; line(x, y, x + nx, y + ny, 4, woodD); }
    line(a[0], a[1], b[0], b[1], 5, wood); line(a[0] + nx, a[1] + ny, b[0] + nx, b[1] + ny, 5, wood);
  } else if (k === 'spaten' || k === 'gabel') {
    const x = lean ? cx + 58 : cx + 36, y0 = lean ? 96 : 62;
    line(x, y0 + 8, x, y0 + 128, 5, wood); line(x - 7, y0, x + 7, y0, 4, woodD); line(x - 7, y0, x - 5, y0 + 9, 3, woodD); line(x + 7, y0, x + 5, y0 + 9, 3, woodD);
    if (k === 'spaten') rr(x - 9, y0 + 124, 18, TOOLC.blatt, 4, steel); else { rr(x - 10, y0 + 124, 20, 6, 2, steel); [-8, -3, 3, 8].forEach((o) => line(x + o, y0 + 128, x + o, y0 + 152, 2.6, steel)); }
  } else if (k === 'rechen') {
    const [a, b] = lean ? [[cx + 60, 70], [cx + 60, 216]] : [[cx + 14, 60], [cx + 48, 214]];
    const toothC = TOOLC.zinken;
    line(a[0], a[1], b[0], b[1], 4.5, wood); line(b[0] - 17, b[1], b[0] + 17, b[1], 5, toothC); for (let o = -15; o <= 15; o += 6) line(b[0] + o, b[1], b[0] + o, b[1] + TOOLC.zinke, 2.2, toothC);
  } else if (k === 'vlies') {
    const vc = TOOLC.vlies;
    if (lean) { rr(cx + 22, 212, 56, 17, 8, vc); g.fillStyle = FIGC.kissenD; g.beginPath(); g.ellipse(cx + 30, 220, 5, 8, 0, 0, 7); g.fill(); }
    else { rr(cx - 38, 126, 76, 18, 9, TOOLC.vliesOben); g.fillStyle = FIGC.kissenD; g.beginPath(); g.ellipse(cx - 30, 135, 5, 9, 0, 0, 7); g.fill(); line(cx - 20, 128, cx - 20, 142, 1.5, FIGC.kissenNaht); line(cx + 10, 128, cx + 10, 142, 1.5, FIGC.kissenNaht); }
  } else if (k === 'kasten') {
    const x = lean ? cx + 40 : cx - 16, y = lean ? 198 : 126;
    rr(x, y, 32, 32, 4, TOOLC.kasten); g.fillStyle = TOOLC.kastenDach; g.beginPath(); g.moveTo(x - 4, y + 2); g.lineTo(x + 16, y - 12); g.lineTo(x + 36, y + 2); g.closePath(); g.fill(); g.fillStyle = FIGC.kisteLoch; g.beginPath(); g.arc(x + 16, y + 14, 5, 0, 7); g.fill();
  } else if (k === 'schirm') { // offen über dem Kopf, beim Arbeiten zugeklappt angelehnt
    const red = farbe || TOOLC.schirm;
    const redL = TOOLC.schirmHell;
    const cream = FIGC.deckeCreme;
    if (lean) { line(cx + 62, 108, cx + 58, 228, 3, FIGC.stock); g.fillStyle = red; g.beginPath(); g.moveTo(cx + 61, 116); g.quadraticCurveTo(cx + 72, 160, cx + 60, 206); g.quadraticCurveTo(cx + 52, 160, cx + 61, 116); g.fill(); g.strokeStyle = FIGC.stock; g.lineWidth = 3; g.beginPath(); g.arc(cx + 66, 108, 5, Math.PI, Math.PI * 2.1); g.stroke(); }
    else {
      line(cx + 47, 86, cx + 38, 16, 3, FIGC.stock);
      const ox = cx + 36, oy = 34, rx = 64, ry = 28; g.fillStyle = red; g.beginPath(); g.moveTo(ox - rx, oy);
      g.ellipse(ox, oy, rx, ry, 0, Math.PI, Math.PI * 2); for (let q = 4; q >= 0; q--) { const x0 = ox - rx + q * rx * 2 / 5; g.quadraticCurveTo(x0 + rx / 5, oy - 9, x0, oy); } g.fill();
      g.fillStyle = redL; g.beginPath(); g.moveTo(ox, oy - ry); g.quadraticCurveTo(ox - 18, oy - 10, ox - rx * 0.4, oy - 3); g.quadraticCurveTo(ox - rx * 0.2, oy - 8, ox, oy - 5); g.quadraticCurveTo(ox + rx * 0.2, oy - 8, ox + rx * 0.4, oy - 3); g.quadraticCurveTo(ox + 18, oy - 10, ox, oy - ry); g.fill();
      g.fillStyle = cream; g.beginPath(); g.arc(ox, oy - ry - 2, 4, 0, 7); g.fill();
    }
  } else if (k === 'maeher' && kraut()) { // Sense statt Mäher: Stiel mit Griff, Blatt flach über dem Boden
    line(cx + 60, lean ? 78 : 92, cx + 40, 214, 5, STYLE.topf.holz); line(cx + 52, 146, cx + 40, 141, 4.5, STYLE.topf.holz);
    g.fillStyle = STYLE.topf.schiefer; g.beginPath(); g.moveTo(cx + 37, 209); g.quadraticCurveTo(cx + 74, 202, cx + 98, 222); g.quadraticCurveTo(cx + 70, 212, cx + 39, 219); g.closePath(); g.fill();
  } else if (k === 'maeher') { // Spindelmäher: vor der Figur geschoben oder abgestellt
    const x = lean ? cx + 70 : cx + 72, y = 214;
    line(lean ? cx + 56 : cx + 38, lean ? 128 : 136, x, y, 4.5, FIGC.brillenBein); line(lean ? cx + 50 : cx + 32, lean ? 130 : 138, lean ? cx + 62 : cx + 44, lean ? 126 : 134, 6, FIGC.brillenGriff);
    rr(x - 22, y - 6, 44, 14, 6, TOOLC.maeher); for (let o = -16; o <= 16; o += 8) line(x + o, y - 4, x + o + 4, y + 6, 1.6, FIGC.rucksackStreifen);
    g.fillStyle = FIGC.rad; g.beginPath(); g.arc(x - 18, y + 8, 10, 0, 7); g.fill(); g.fillStyle = FIGC.radNabe; g.beginPath(); g.arc(x - 18, y + 8, 3.5, 0, 7); g.fill();
  } else if (k === 'karre' || k === 'karrevoll') { // Schubkarre: Rad vorn, Wanne, Stützen, zwei Holme zu den Händen
    const x = cx + 42; line(cx + 34, lean ? 178 : 142, x + 40, 206, 4.5, wood); line(x + 6, 196, x + 2, 224, 4, woodD);
    if (k === 'karrevoll') [[5, 169, 15, 9, TOPF.terrakotta], [18, 166, 16, 11, TOPF.lehm], [12, 157, 15, 10, TOPF.terrakotta], [32, 168, 14, 10, TOPF.schiefer]].forEach(([a, y, w, h, f]) => rr(x + a, y, w, h, 2, f));
    g.fillStyle = steel; g.beginPath(); g.moveTo(x - 2, 178); g.lineTo(x + 52, 178); g.lineTo(x + 38, 204); g.lineTo(x + 8, 204); g.closePath(); g.fill(); line(x - 2, 178, x + 52, 178, 4, woodD);
    g.fillStyle = FIGC.rad; g.beginPath(); g.arc(x + 42, 217, 11, 0, 7); g.fill(); g.fillStyle = FIGC.radNabe; g.beginPath(); g.arc(x + 42, 217, 4, 0, 7); g.fill();
  } else if (k === 'schlauch') { // Schlauch aufgerollt über der Schulter oder am Boden
    const x = lean ? cx + 52 : cx + 20, y = lean ? 214 : 132; g.strokeStyle = TOOLC.schlauch; g.lineWidth = 5;
    [0, 1, 2].forEach((q) => { g.beginPath(); g.ellipse(x + q * 3, y + (lean ? 0 : q * 2), lean ? 20 : 16, lean ? 9 : 22, 0, 0, Math.PI * 2); g.stroke(); });
    line(x + 18, y + 6, x + 30, y + 16, 4, TOOLC.duese);
  } else if (k === 'kanne') {
    const x = lean ? cx + 40 : cx + 22, y = lean ? 206 : 150;
    drawKanne(g, x, y);
  }
  g.restore();
};
const toolM = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
const chrTool = new THREE.Mesh(chrGeo, toolM); chrTool.visible = false; scene.add(chrTool); STYLE.brett(chrTool);
const toolTx = {};
const texTool = (k, m) => { const tk = k + m; return toolTx[tk] || (toolTx[tk] = spriteTex(CW, CH, (g) => drawTool(g, k, m))); };
let REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CHRH = 1.95; // Bildhöhe in Metern mit Platz für den Hut; die Figur selbst misst rund 1,70 m (Etappe F2)
const FIG = { x: 0, z: 0, path: [], face: 1, back: false, pose: 'idle', t: 0, goal: '', look: null, act: null, queue: null, ripeT: 0, idle: 0, slow: false, blink: 0, carry: null, jacket: false, ia: null, mow: null, iaT: 0, walked: 0 };
// Arbeit zeigen: hinlaufen, dann die passende Haltung. Die Wirkung kam vorher schon über CMD.
// what: Art der Arbeit (für große Werkzeuge: erst zum Schuppen, beim schnellen Vorspulen nicht)
let figRec = null; // Rundgang: Arbeiten erst sammeln, dann nacheinander zeigen
const figDo = (target, pose, line, fx, what) => {
  if (!isCozy()) return; if (figRec) { figRec.push([target, pose, line, fx, what]); return; } FIG.slow = false;
  const tool = what === 'water' && pumpOn(today()) ? 'schlauch' : BIGT[what] || null;
  if (tool && FIG.carry !== tool && target && st.speed < 1) { const at = toolSpot(tool); walkTo(at.x, at.z); FIG.queue = { fetch: tool, target, pose, line, fx, what }; say(sayV('tool_' + (tool === 'karre' ? 'spaten' : tool)), 2400) /* der Spaten liegt in der Karre */; }
  else { if (tool) FIG.carry = tool; if (target) walkTo(target.x, target.z, target); FIG.queue = { pose, line, fx, what }; }
  FIG.ia = null; FIG.mow = null;
  if (target) { if (!selbst && !st.watch) folgeAn(); camFollow(); }
};
// Kamera zeigt die Arbeit: im ganzen Garten sanft zur Figur zoomen, danach wieder zurück (nicht beim Vorspulen, nicht während man selbst die Kamera bewegt)
let camBack = null, camBackT = 0;
// Folgen (R2-5.4): Schwenken oder Zoomen hält es an; ein Auftrag an die Figur, ein Tipp auf den Boden oder „Zentrieren“ nimmt es wieder auf.
// selbst: die Figur arbeitet aus eigenem Antrieb (Zuschauen, Mithilfe), das ist kein Auftrag.
let folgeP = false, selbst = false;
const folgeBild = () => { $('#zentr').hidden = !(folgeP && st.follow && isCozy()); };
const folgePause = () => { if (folgeP || !st.follow || !isCozy()) return; folgeP = true; camBack = null; folgeBild(); };
const folgeAn = () => { if (!folgeP) return; folgeP = false; folgeBild(); };
const camFollow = () => {
  if (!following() || REDUCE || st.lvl !== 'garden' || st.speed >= 1 || ptrs.size || paintS || drag) return;
  const z = fitGarden() * 2.4; if (curPPM() >= z * 0.95) return;
  if (!camBack) camBack = { ppm: curPPM(), tx: st.tx, ty: st.ty, tz: st.tz };
  animTo({ tx: FIG.x, ty: 0.15, tz: FIG.z, ppm: z }, 650); camBackT = 0;
};
// ---------- Laufraster und Wegsuche (A*) ----------
const GRID = { s: 0.1, nx: 0, nz: 0, x0: 0, z0: 0, free: null, key: '' };

const blockers = () => {
  const out = []; if (smDa()) out.push(['c', st.sm.x, st.sm.z, 0.34]);
  const TM = tankMass(), [thw, thd] = tankHalb(), tk = (B) => (TM.rund ? ['c', B.x, B.z, TM.hw + 0.16] : ['r', B.x, B.z, thw + 0.17, thd + 0.11]);
  BEDS.forEach((b) => out.push(['r', b.x, b.z, b.w / 2 + 0.18, b.d / 2 + 0.18], ...hBlock(b)));
  GARD.trees.concat(waldListe()).forEach((t) => out.push(['c', t.x, t.z, 0.32])); // Stämme
  out.push(
    ...(amHaus() ? [['r', ...shedW(-SHED.w / 2 + 0.45, -SHED.d / 2 + 0.35), 0.4, 0.45]] : [['r', SHED.x, SHED.z, shedHalb()[0] + 0.2, shedHalb()[1] + 0.2]]), // Veranda: nur der Schrank versperrt den Weg
    ...(GARD.ups && GARD.ups.bench ? [['r', ...shedW(...werkbankLok()), ...(!amHaus() && GARD.shed.rot % 180 ? [0.8, 0.45] : [0.45, 0.8])]] : []),
    ...(GIBT.speicher ? [tk(BARREL)] : []), ...(GARD.tank2 ? [tk(BARREL2)] : []),
    ...(GIBT.kompost || schlammAn() ? [['r', GARD.heap.x, GARD.heap.z, 0.58, 0.58]] : [])
  );
  if (GARD.heap2) out.push(['r', GARD.heap2.x, GARD.heap2.z, 0.58, 0.58]);
  if (GARD.pile) out.push(['c', GARD.heap.x + 0.75, GARD.heap.z + 0.05, 0.34]);
  teiche().forEach((p) => { const [w, d] = pondWD(p); out.push(['r', p.x, p.z, w / 2 + 0.08, d / 2 + 0.08]); });
  nutzStellen().forEach((o) => out.push(['r', o.x, o.z, o.b / 2 + 0.12, o.t / 2 + 0.12]));
  if (GARD.scare) out.push(['c', GARD.scare.x, GARD.scare.z, 0.2]);
  if (GARD.bath) out.push(['c', GARD.bath.x, GARD.bath.z, 0.2]);
  out.push(...gelFest());
  schuttListe().forEach((o) => out.push(['c', o.x, o.z, schuttR(o)]));
  if (GARD.robo) out.push(['c', GARD.robo.x, GARD.robo.z, 0.3]); // Ladestation
  if (REG.haltbar && REG.haltbar.ort === 'sonne') (st.darre || []).forEach((e, n) => out.push(['c', ...shedW(...rostLok(n)), 0.42])); // Trockenrost (85s-haltbar.js)
  if (Array.isArray(GARD.deko) && typeof DEKO_KAT !== 'undefined') GARD.deko.forEach((dk) => {
    const def = DEKO_KAT[dk.k]; if (!def) return;
    const [hw, hd] = dekoHalb(dk); out.push(['r', dk.x, dk.z, hw + 0.1, hd + 0.1]); // echter Grundriss: niemand läuft durch die Enden
  });
  return out;
};
const buildGrid = () => {
  const bl = blockers(), gk = gelKey(), key = JSON.stringify([LAWN.w, LAWN.d, bl]) + gk; if (key === GRID.key) return; GRID.key = key;
  const s = GRID.s, m = 0.25; GRID.x0 = LAWN.x - LAWN.w / 2 + m; GRID.z0 = LAWN.z - LAWN.d / 2 + m;
  GRID.nx = Math.max(2, Math.floor((LAWN.w - 2 * m) / s) + 1); GRID.nz = Math.max(2, Math.floor((LAWN.d - 2 * m) / s) + 1);
  GRID.free = new Uint8Array(GRID.nx * GRID.nz);
  for (let j = 0; j < GRID.nz; j++) for (let i = 0; i < GRID.nx; i++) {
    const x = GRID.x0 + i * s, z = GRID.z0 + j * s;
    GRID.free[j * GRID.nx + i] = gelSperre(x, z, gk) || bl.some(([t, bx, bz, a, b]) => (t === 'r' ? Math.abs(x - bx) < a && Math.abs(z - bz) < b : Math.hypot(x - bx, z - bz) < a)) ? 0 : 1;
  }
};
const gIdx = (x, z) => { const i = Math.round((x - GRID.x0) / GRID.s), j = Math.round((z - GRID.z0) / GRID.s); return i < 0 || j < 0 || i >= GRID.nx || j >= GRID.nz ? -1 : j * GRID.nx + i; };
const gPos = (q) => [GRID.x0 + (q % GRID.nx) * GRID.s, GRID.z0 + Math.floor(q / GRID.nx) * GRID.s];
const nearestFree = (x, z, score) => { let best = -1, bv = 1e9; for (let q = 0; q < GRID.free.length; q++) { if (!GRID.free[q]) continue; const [px, pz] = gPos(q), v = Math.hypot(px - x, pz - z) + (score ? score(px, pz) : 0); if (v < bv) { bv = v; best = q; } } return best; };
const losFree = (a, b) => { const [ax, az] = gPos(a), [bx, bz] = gPos(b), n = Math.ceil(Math.hypot(bx - ax, bz - az) / (GRID.s * 0.5)); for (let k = 1; k < n; k++) { const q = gIdx(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (q < 0 || !GRID.free[q]) return false; } return true; };
const astar = (a, b) => {
  if (a < 0 || b < 0) return null; const N = GRID.free.length, nx = GRID.nx, gs = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const [bx, bz] = gPos(b), hh = (q) => { const [x, z] = gPos(q), dx = Math.abs(x - bx), dz = Math.abs(z - bz); return (Math.max(dx, dz) + 0.414 * Math.min(dx, dz)) * (GARD.wege ? WEGLEICHT : 1); };
  const W = gridWeg(); // eigene Wege: dort geht es sich leichter
  const heap = [[hh(a), a]], push = (v) => { heap.push(v); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  gs[a] = 0;
  while (heap.length) {
    const [, q] = pop(); if (closed[q]) continue; closed[q] = 1; if (q === b) break;
    const i = q % nx, j = (q - i) / nx;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= GRID.nz) continue;
      const n = jj * nx + ii; if (!GRID.free[n] || closed[n]) continue;
      if (di && dj && (!GRID.free[j * nx + ii] || !GRID.free[jj * nx + i])) continue; // keine Ecken schneiden
      const g2 = gs[q] + (di && dj ? 1.414 : 1) * GRID.s * (W && W[n] ? WEGLEICHT : 1); if (g2 < gs[n]) { gs[n] = g2; from[n] = q; push([g2 + hh(n), n]); }
    }
  }
  if (!closed[b]) return null;
  const raw = []; for (let q = b; q >= 0; q = from[q]) raw.push(q); raw.reverse();
  // Weg glätten: nur Punkte behalten, zwischen denen keine freie Sichtlinie besteht
  const out = [raw[0]]; let k = 0; while (k < raw.length - 1) { let m = raw.length - 1; while (m > k + 1 && !(losFree(raw[k], raw[m]) && (!W || aufWeg(W, raw, k, m)))) m--; out.push(raw[m]); k = m; }
  return out.map(gPos);
};
const erreichbar = (a) => { const S = new Uint8Array(GRID.free.length), L = [a], N = GRID.nx; S[a] = 1; while (L.length) { const q = L.pop(), i = q % N; for (const n of [i ? q - 1 : -1, i < N - 1 ? q + 1 : -1, q - N, q + N]) if (n >= 0 && n < S.length && GRID.free[n] && !S[n]) { S[n] = 1; L.push(n); } } return S; };
// Ziel: der freie Platz am Beetrand, der dem Feld am nächsten liegt
const walkTo = (x, z, look) => {
  buildGrid(); FIG.slow = false; const T = torWeg(), aus = T && FIG.z > strZ() - 0.1, hin = T && z > strZ() - 0.1; // Bürgersteig: durch das Tor hinaus und wieder herein
  if (aus && hin) { FIG.path = [[x, z]]; FIG.look = look || null; return true; } const von = [FIG.x, FIG.z], ziel = [x, z]; if (aus) [FIG.x, FIG.z] = T[0]; if (hin) [x, z] = T[0];
  let a = gIdx(FIG.x, FIG.z); if (a < 0 || !GRID.free[a]) { a = nearestFree(FIG.x, FIG.z); if (a >= 0) [FIG.x, FIG.z] = gPos(a); }
  // an Beeten lieber auf der Seite zur Kamera stehen, damit die Figur nicht hinter den Pflanzen verschwindet
  const cd = camDir(st.az, st.el), front = look && !(amHaus() && terraceY(x, z) > 0) ? (st.lvl === 'garden' ? 1.6 : -2.4) : 0; // im Beetbild umgekehrt: vorn würde sie das Beet verdecken // auf der Veranda genau dorthin
  const wert = (px, pz) => (drinnen(px, pz) !== drinnen(x, z) ? 50 : 0) /* nie durch die Scheibe arbeiten */ + 0.12 * Math.hypot(px - FIG.x, pz - FIG.z) - front * Math.max(-0.9, Math.min(0.9, (px - x) * cd.x + (pz - z) * cd.z)); const b = nearestFree(x, z, wert);
  let p = astar(a, b); if (!p && a >= 0) { const R = erreichbar(a), B = look && look.b, c = nearestFree(x, z, (px, pz) => (R[gIdx(px, pz)] ? 0 : 1000) + (drinnen(px, pz) !== drinnen(x, z) ? 50 : 0) + (B ? 20 * Math.max(0, Math.hypot(Math.max(0, Math.abs(px - B.x) - B.w / 2), Math.max(0, Math.abs(pz - B.z) - B.d / 2)) - 0.6) : 0) + 0.02 * Math.hypot(px - FIG.x, pz - FIG.z)); if (c >= 0 && R[c]) p = astar(a, c); } // der nächste Platz ist abgeschnitten: der nächste, zu dem ein Weg führt
  FIG.path = p ? p.slice(aus ? 0 : 1) : []; FIG.look = look || null;
  if (aus) { [FIG.x, FIG.z] = von; FIG.path.unshift(T[1]); } if (hin && p) FIG.path.push(T[1], ziel);
  return !!p;
};
const figToCell = (c) => walkTo(c.x, c.z, c);
const figPlace = (c) => { buildGrid(); const q = nearestFree(c ? c.x : shedVorn().x, c ? c.z : shedVorn().z); if (q >= 0) [FIG.x, FIG.z] = gPos(q); FIG.path = []; FIG.look = c || null; };
// ---------- Arbeit sichtbar: Spaten, Rechen, Gießkanne, Leiter (Roadmap Phase 5.1) ----------
// Mit großem Werkzeug in der Hand wird aus der allgemeinen Haltung die passende Bewegung; die Rechnung lief vorher über CMD.
const WORKF = { dig: 260, rake: 200, water: 170, sit: 1500 }; // ms je Bild (sit: Pause, Bild 0 Schoß, 1 Trinken, 2 Schoß, 3 Bissen)
const CLIMBT = [500, 2100, 4700, 6200], SPROSSE = 0.28; // Leiter: anlehnen, hochsteigen, in der Krone arbeiten, herunter (ms)
const nearTree = (x, z) => { let b = null, bd = 3.4; GARD.trees.forEach((t) => { const d = Math.hypot(t.x - x, t.z - z); if (d < bd) { bd = d; b = t; } }); return b; };
const startWork = (q, t) => {
  const c = FIG.carry, p = c === 'spaten' || c === 'gabel' || (c === 'karre' && q.what === 'schutt') ? 'dig' : c === 'rechen' ? 'rake' : q.pose;
  if (q.line) say(q.line); sfx(q.what, q.pose);
  const tr = c === 'leiter' ? nearTree(FIG.x, FIG.z) : null;
  if (tr) { // Leiter: Füße so hoch, dass die Hände in die Krone reichen
    const g = treeGeoAt(tr, st.day), bot = 2 * g.cy - g.H;
    // Die Leiter lehnt am Stamm: die Spitze berührt ihn in Handhöhe (Abstand zur Stammachse = Stammradius dort), der Fuß steht um die
    // Anlehnung davor, auf der Seite, von der die Figur kommt. Nicht die Krone bestimmt den Abstand, sondern der Stamm.
    const h = Math.max(0.35, Math.min(1.4, bot - 0.9)), ty = h + CHRH * 0.8, rr = trunkR(tr, ty), lean = 0.35 + h * 0.35;
    let ux = FIG.x - tr.x, uz = FIG.z - tr.z; const L = Math.hypot(ux, uz) || 1; ux /= L; uz /= L;
    FIG.climb = { h, schere: q.what === 'Tcut' || q.what === 'Tthin', pick: q.what === 'Tpick' || q.pose === 'basket', fx: q.fx && fxOk(q), popped: false, sx: FIG.x, sz: FIG.z, x: tr.x + ux * (rr + lean), z: tr.z + uz * (rr + lean), top: [tr.x + ux * rr, ty, tr.z + uz * rr] };
    FIG.look = { x: tr.x, z: tr.z }; FIG.act = { pose: 'climb', until: t + CLIMBT[3], t0: t }; return;
  }
  FIG.act = { pose: p, until: t + (q.ms || (p === 'dig' ? 3200 : p === 'rake' ? 2800 : 2200)), t0: t, what: q.what }; if (q.fx) popFx(FIG.x, FIG.z, fxOk(q));
  if (q.tun) q.tun(t); // Schneemann, Duschen, Baden (91d-winter-wasser.js)
  if (q.rast) rastSat(t); // Pause: Platz erreicht (91b-rast.js)
};
// Bild auf der Leiter: [Haltung, Bild, Höhe der Füße]
const climbAt = (e, C) => {
  const [a, b, c, d] = CLIMBT, h = C.h;
  if (e < a) { FIG.x = C.sx + (C.x - C.sx) * e / a; FIG.z = C.sz + (C.z - C.sz) * e / a; return ['walk', Math.floor(e / 130) % 4, 0]; } // zum Fuß der Leiter gehen
  // Sprosse für Sprosse: erst greift die Hand und das Knie hebt sich, dann drückt sich der Körper hoch
  const n = Math.max(2, Math.round(h / SPROSSE)), tritt = (k) => { const i = Math.min(n - 1, Math.floor(k * n)), u = k * n - i, q = Math.max(0, Math.min(1, (u - 0.35) / 0.6)); return ['climb', (i % 2) * 2 + (u < 0.5 ? 0 : 1), h * (i + q * q * (3 - 2 * q)) / n]; };
  FIG.x = C.x; FIG.z = C.z;
  if (e < b) return tritt((e - a) / (b - a));
  if (e < c) { if (!C.popped) { C.popped = true; if (C.fx) popFx(FIG.x, FIG.z, C.fx, h + CHRH * 1.1); } return ['reach', Math.floor(e / 300) % 4, h]; }
  return tritt(Math.max(0, Math.min(1, 1 - (e - c) / (d - c))));
};
// die Leiter selbst: echtes 3D, vom Standplatz schräg an den Stamm gelehnt (Einheitslänge, wird gestreckt)
const ladM = (() => {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: TOOLC.holz }), m2 = new THREE.MeshLambertMaterial({ color: TOOLC.holzD });
  [-0.12, 0.12].forEach((x) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035), m); r.position.set(x, 0.5, 0); g.add(r); });
  for (let k = 1; k < 8; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.022), m2); r.position.set(0, k / 8, 0); g.add(r); }
  g.visible = false; scene.add(g); return g;
})();
const ladV = new THREE.Vector3(), ladX = new THREE.Vector3(), ladZ = new THREE.Vector3(), ladMat = new THREE.Matrix4();
// Neigung der Leiter im Bild (Bogenmaß): so weit lehnt sich auch die Figur
const ladNeig = (C) => { const cd = camDir(st.az, st.el), n = Math.hypot(cd.x, cd.z) || 1, dx = C.top[0] - C.x, dz = C.top[2] - C.z, tan = Math.tan(st.el * Math.PI / 180); return -Math.atan2((dx * cd.z - dz * cd.x) / n, C.top[1] - (dx * cd.x + dz * cd.z) / n * tan); };
// Leiter von C (Standplatz) bis C.top; die Figur steht beim Steigen auf der Leiter
const ladderAt = (C) => {
  ladM.visible = !!C; if (!C) return;
  ladV.set(C.top[0] - C.x, C.top[1], C.top[2] - C.z); const L = ladV.length();
  // Die Sprossen liegen quer zum Blick, wie die Figur immer zur Kamera steht: so fassen die Hände wirklich an die Holme
  const cd = camDir(st.az, st.el); ladV.normalize(); ladX.set(cd.z, 0, -cd.x).addScaledVector(ladV, -(cd.z * ladV.x - cd.x * ladV.z)).normalize(); ladZ.crossVectors(ladX, ladV); ladMat.makeBasis(ladX, ladV, ladZ);
  ladM.position.set(C.x, 0, C.z); ladM.quaternion.setFromRotationMatrix(ladMat); ladM.scale.set(1.75, L, 1.3);
};
const onLadder = (C, y) => { const k = Math.min(1, y / C.top[1]); return [C.x + (C.top[0] - C.x) * k, C.z + (C.top[2] - C.z) * k]; };
// Schutt aufgeladen: mit der vollen Karre durch das Tor auf den Bürgersteig und dort auskippen; das Wegbringen danach macht figTick
const karreWeg = () => { const T = torWeg(); if (!T || FIG.queue) return; FIG.voll = true; walkTo(T[1][0] + 0.8, T[1][1]); FIG.queue = { pose: 'kneel', what: 'schuttab', ms: 900, tun: () => { FIG.voll = false; sfx('clank'); } }; };
// in jedem Bild: laufen, zur Pflanze drehen, Bild wählen
const figTick = (t, dt) => {
  if (!isCozy()) { chr.visible = false; chrTool.visible = false; if (PUPPE.an) PUPPE.aus(); return; }
  chr.visible = !FIG.weg; // mit dem Boot außer Sicht oder im Dampfbad
  rastGuard(t); // Pause beenden bei Befehl, Gewitter oder dringendem Gießbedarf (91b-rast.js)
  const goal = st.lvl === 'garden' ? '' : 'c' + st.sel;
  if (goal && goal !== FIG.goal) figToCell(cells[st.sel]);
  FIG.goal = goal;
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), fwd = new THREE.Vector3(-camDir(st.az, st.el).x, 0, -camDir(st.az, st.el).z).normalize();
  let moving = false;
  if (FIG.path.length) {
    const [tx, tz] = FIG.path[0], dx = tx - FIG.x, dz = tz - FIG.z, dist = Math.hypot(dx, dz), step = (FIG.slow ? 1.1 : FIG.mow && FIG.carry === 'maeher' ? 2.6 : 2.3) * dt;
    if (dist <= step) { FIG.x = tx; FIG.z = tz; FIG.path.shift(); } else { FIG.x += dx / dist * step; FIG.z += dz / dist * step; }
    const sx = dx * right.x + dz * right.z, sz = dx * fwd.x + dz * fwd.z;
    if (Math.abs(sx) > 0.02) FIG.face = sx > 0 ? 1 : -1; FIG.back = sz > Math.abs(sx) * 0.6; moving = true; FIG.dir = Math.atan2(dz, dx);
  } else if (FIG.look) {
    const dx = FIG.look.x - FIG.x, dz = FIG.look.z - FIG.z, sx = dx * right.x + dz * right.z, sz = dx * fwd.x + dz * fwd.z;
    if (Math.abs(sx) > 0.05) FIG.face = sx > 0 ? 1 : -1; FIG.back = sz > Math.abs(sx) * (FIG.seat ? 0.3 : 1.2); // im Sitzen dreht sie sich nicht zur Kamera
  }
  if (!moving && FIG.queue) { const q = FIG.queue; FIG.queue = null;
    if (q.stow) FIG.carry = null; // Werkzeug zurück an seinen Platz
    else if (q.dress != null) { FIG.jacket = q.dress; FIG.act = { pose: 'kneel', until: t + 700 }; }
    else if (q.fetch) { FIG.carry = q.fetch; sfx('clank'); if (q.target) { walkTo(q.target.x, q.target.z, q.target); FIG.queue = { pose: q.pose, line: q.line, fx: q.fx, what: q.what }; } }
    else startWork(q, t); }
  // fertig: das große Werkzeug nach ein paar Sekunden wieder wegbringen
  if (FIG.carry && !moving && !FIG.act && !FIG.queue && !FIG.mow && FIG.idle && t - FIG.idle > 5000 && st.speed < 1 && tourI < 0 && !(FIG.carry === 'schirm' && rainWear() === 'schirm')) { const at = toolSpot(FIG.carry); if (walkTo(at.x, at.z)) FIG.queue = { stow: true }; else FIG.carry = null; }
  else if (FIG.carry && st.speed >= 1 && !FIG.queue && !FIG.act) FIG.carry = null;
  // nichts zu tun: ab und zu durch den Garten schlendern und bei einer Pflanze stehen bleiben
  if (moving || FIG.act || FIG.queue) FIG.idle = t; else if (!FIG.idle) FIG.idle = t;
  if (!moving && !FIG.act && !FIG.queue) lifeFig(t); // Regen, Mähen, kleine Gesten im Stand (91-leben.js)
  if (!moving && !FIG.act && !FIG.queue && !FIG.ia && (spassAuto(t) || rastAuto(t))) { /* Pause statt Spaziergang */ }
  else if (st.lvl === 'garden' && !moving && !FIG.act && !FIG.queue && !FIG.ia && !FIG.mow && t - FIG.idle > 9000 + (FIG.x * 997 % 1) * 6000 && tourI < 0 && !dlg.open) { FIG.idle = t; const grow = cells.filter((c) => phaseOf(c, st.day)), c = grow.length ? grow[Math.floor(Math.random() * grow.length)] : null; if (c && figToCell(c)) FIG.slow = true; }
  // reife Pflanze vor sich: ab und zu etwas in den Korb
  if (!moving && !FIG.act && FIG.look && FIG.look.plan && t > FIG.ripeT) { FIG.ripeT = t + 6500; if (moodOf(FIG.look, st.day).k === 'ripe') { FIG.act = { pose: 'basket', until: t + 1700 }; } }
  const act = FIG.act && t < FIG.act.until ? FIG.act.pose : null; if (FIG.act && !act) { if (FIG.act.what === 'schutt' && FIG.carry === 'karre') karreWeg(); FIG.act = null; FIG.climb = null; }
  const ia = !moving && !act && FIG.ia ? idleFrame(t) : null; if (moving || act) FIG.ia = null;
  // im Stand: alle paar Sekunden Zwinkern; Atmen über die Höhe weiter unten
  let pose = moving ? 'walk' : act || (ia ? ia[0] : 'idle'), f = moving ? Math.floor((t / (FIG.slow ? 127 : 87))) % 6 : ia ? ia[1] : 0, lift = 0, back = FIG.back;
  if (act && WORKF[act]) f = REDUCE ? 0 : Math.floor((t - FIG.act.t0) / WORKF[act]) % 4;
  if (act === 'climb' && FIG.climb) [pose, f, lift] = climbAt(t - FIG.act.t0, FIG.climb), back = true;
  const blink = (pose === 'idle' || pose === 'sit') && !FIG.back && !REDUCE && t % 3900 < 140;
  const hold = FIG.carry === 'schirm' ? (rainWear() === 'schirm' ? 'schirm' : '') : (FIG.carry === 'maeher' && (moving || FIG.mow) && !kraut()) || (FIG.carry === 'karre' && moving) ? 'push' : '';
  const tool = pose === 'rake' && KANU.st ? 'stake' : pose === 'dig' ? (FIG.carry === 'karre' ? 'spaten' : FIG.carry) : pose === 'water' && FIG.carry === 'schlauch' ? 'hose' : pose === 'reach' && FIG.climb ? (FIG.climb.pick ? 'pick' : FIG.climb.schere && gabEs('schere') ? 'schere' : '') : pose === 'basket' ? gefaessArt(FIG.act && FIG.act.what === 'Tpick') : pose === 'rauch' ? RAUCH[st.rauch].tool() : '';
  const puppe = PUPPE.an && !PUPPE.fehler; // Vektorpuppe statt Sprite (nur Stil mit puppeAn)
  const angLive = NATIV_PUP_AN ? (back ? (moving && Math.abs(Math.sin(FIG.dir)) < 0.85 ? 'qb' : 'b') : (moving && Math.abs(Math.sin(FIG.dir)) < 0.62 ? 's' : 'q')) : '';
  const tx = puppe ? null : texChr(pose, f, back, blink, { jacket: FIG.jacket && rainWear() !== '', hold, tool, leiter: !!FIG.climb, rast: pose === 'sit' ? RAST.kit : '', boden: pose === 'sit' && !FIG.seat, angle: angLive || undefined }); if (tx && chrM.map !== tx) { chrM.map = tx; chrM.needsUpdate = true; }
  const sc = CHRH * (st.lvl === 'garden' ? 1 : 1);
  const breathe = pose === 'idle' && !REDUCE ? 1 + 0.012 * Math.sin(t / 650) : 1;
  chr.scale.set(FIG.face * sc * CW / CH, breathe * sc / Math.max(0.5, Math.cos(st.el * Math.PI / 180)), 1);
  const cd = camDir(st.az, st.el); chr.rotation.set(0, Math.atan2(cd.x, cd.z), 0);
  const gy = terraceY(FIG.x, FIG.z);
  if (act === 'climb' && FIG.climb && pose !== 'walk') { const [lx, lz] = onLadder(FIG.climb, lift), v = 0.6; chr.rotation.z = ladNeig(FIG.climb); chr.position.set(lx + cd.x * v, terraceY(lx, lz) + 0.004 + lift + cd.y * v, lz + cd.z * v); /* auf der Sichtlinie nach vorn, sonst schneidet die Leiter durch die Figur */ } else chr.position.set(FIG.x, gy + 0.004 + (FIG.tief || 0), FIG.z);
  // Auf Bank oder Stuhl: auf Sitzhöhe; ein Stück auf der Sichtlinie zur Kamera (von vorn) oder von ihr weg (von hinten).
  // Das ändert das Bild nicht (Parallelprojektion), verhindert aber, dass Sitz und Lehne durch die Figur schneiden.
  if (FIG.seat && pose === 'sit') { const s = FIG.seat, v = s.fx * cd.x + s.fz * cd.z > 0 ? 0.9 : -0.5, h = Math.min(1, (t - (s.t0 || (s.t0 = t))) / 420), hop = REDUCE ? 0 : (1 - h) * (1 - h) * 0.16; chr.position.set(FIG.x + cd.x * v, gy + s.y + hop + cd.y * v, FIG.z + cd.z * v); }
  if (puppe) { try { puppeStep(t, dt, { pose, moving, blink }); } catch (e) { PUPPE.fehler = true; PUPPE.aus(); chrM.visible = true; console.error(e); } }
  // getragenes oder abgestelltes Werkzeug: dieselbe Fläche wie die Figur, ein Hauch näher zur Kamera
  const tk = FIG.carry && !(act === 'water' && (FIG.carry === 'kanne' || FIG.carry === 'schlauch')) && (act !== 'dig' || FIG.carry === 'karre') && act !== 'rake' && !(act === 'climb' && FIG.climb) && !(puppe && !PUPPE.fehler && PUPPE.hand[FIG.carry]) ? FIG.carry : null; chrTool.visible = !!tk;
  ladderAt(act === 'climb' && FIG.climb ? FIG.climb : null);
  if (tk) { const tt = texTool(tk === 'karre' && FIG.voll ? 'karrevoll' : tk, moving || !act && (tk !== 'maeher' || FIG.mow) ? 'carry' : 'lean'); if (toolM.map !== tt) { toolM.map = tt; toolM.needsUpdate = true; } chrTool.scale.copy(chr.scale); chrTool.position.set(FIG.x + cd.x * 0.03, gy + 0.004, FIG.z + cd.z * 0.03); chrTool.rotation.copy(chr.rotation); }
  // nach der gezeigten Arbeit zurück zur vorigen Ansicht
  if (camBack) { if (st.lvl !== 'garden') camBack = null; else if (!moving && !FIG.queue && !FIG.act && !anim) { if (!camBackT) camBackT = t + 900; else if (t > camBackT) { animTo(camBack, 700); camBack = null; camBackT = 0; } } else camBackT = 0; }
  // Kamera folgt sanft nur bei aktivem Folgen-Knopf (F1)
  if (moving && following() && st.lvl === 'garden' && !anim && curPPM() > fitGarden() * 1.8) { const k = Math.min(1, dt * 1.8); st.tx += (FIG.x - st.tx) * k; st.tz += (FIG.z - st.tz) * k; applyCam(); }
};
