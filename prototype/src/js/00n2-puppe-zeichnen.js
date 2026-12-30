const NATIV_PUP = (() => {
  const _P2D = {};
  const p2d = (d) => _P2D[d] || (_P2D[d] = new Path2D(d));

  const toRgb = (hex) => {
    if (!hex || typeof hex !== 'string') return [120, 90, 70];
    if (hex.startsWith('rgb')) { const m = hex.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [120, 90, 70]; }
    const h = hex.replace('#', ''), n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const dk = (hex, a = 0.2) => { const [r, g, b] = toRgb(hex); const f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 - a)))); return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const lt = (hex, a = 0.2) => { const [r, g, b] = toRgb(hex); const f = (v) => Math.max(0, Math.min(255, Math.round(v + (255 - v) * a))); return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const luma = (hex) => { const [r, g, b] = toRgb(hex); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const rrect = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  const roleCol = (r, fb) => {
    try { const v = STYLE && STYLE.palette && STYLE.palette.rolle(r); return v && v !== '#ff00ff' ? v : fb; } catch (e) { return fb; }
  };
  const inkPal = () => ({
    ink: roleCol('K', TOPF.tinte),
    cream: roleCol('C', TOPF.creme),
    white: TOPF.papier,
    cheek: roleCol('P', TOPF.altrosa),
    red: roleCol('R', TOPF.zinnober),
    yellow: roleCol('Y', TOPF.ocker),
    straw: roleCol('Y', TOPF.ocker),
    green: roleCol('G', TOPF.waldgruen),
    greenL: roleCol('LaubL', TOPF.blattgruen),
    blue: roleCol('Bu', TOPF.schieferblau),
    terracotta: roleCol('Or', TOPF.terrakotta),
    leather: roleCol('B', TOPF.holz),
    leatherD: TOPF.dunkelholz,
    metal: TOPF.schiefer,
    brass: TOPF.ocker,
    water: 'rgba(110,180,225,0.82)',
  });

  // Lopapeysa: gestrickte Bänder rund um die Schultern, auf jedem Oberteil außer Regenzeug und Badesachen
  const PASSETOP = { tee: 1, hemd: 1, pulli: 1, jacke: 1 };
  const rundpasse = (g, P, cx, ty, w) => {
    const bogen = (y, dick, farbe) => { g.strokeStyle = farbe; g.lineWidth = dick; g.beginPath(); g.moveTo(cx - w, ty + y - 5); g.quadraticCurveTo(cx, ty + y + 5, cx + w, ty + y - 5); g.stroke(); }, auf = (x, y) => ty + y + 0 - 5 * (x / w) * (x / w);
    bogen(13, 13, P.cream); bogen(6.2, 1.6, P.ink); bogen(20, 1.6, P.ink);
    for (let i = -4; i <= 4; i++) { const x = i * w / 4.2; g.fillStyle = P.ink; g.beginPath(); g.moveTo(cx + x - 2.4, auf(x, 9)); g.lineTo(cx + x + 2.4, auf(x, 9)); g.lineTo(cx + x, auf(x, 13)); g.closePath(); g.fill(); g.fillStyle = P.red; g.beginPath(); g.moveTo(cx + x - 2.4, auf(x, 18)); g.lineTo(cx + x + 2.4, auf(x, 18)); g.lineTo(cx + x, auf(x, 14)); g.closePath(); g.fill(); }
  };

  // Löst Spiel-CHR-Objekt (Indizes oder Schlüssel) in saubere Darstellungswerte auf
  const resolveCfg = (ch, pose, f, back, blink, ex) => {
    const P = inkPal();
    const pickIdx = (arr, v, fb) => (typeof v === 'number' && arr[v] != null ? arr[v] : typeof v === 'string' && v.startsWith('#') ? v : fb);
    const skin = pickIdx(CHR.skin, ch.skin, TOPF.stroh);
    const hair = typeof ch.hair === 'number' ? (CHR.hair[ch.hair] || 'glatze') : (ch.hair || 'glatze');
    const hairCol = pickIdx(CHR.hairC, ch.hairC, TOPF.holz);
    const beard = bartTeile(ch.beard);
    const glasses = ch.glasses && ch.glasses !== 'keine' ? ch.glasses : (ch.extra === 'brille' ? 'rund' : 'keine');
    const xs = extraListe(ch.extra), freckles = ch.extra === 'sommersprossen' || !!ch.freckles, falten = ch.falten === undefined ? ch.face === 'reif' : !!ch.falten, wangen = ch.wangen !== false; // ältere Figuren: „Lachfalten“ steckte im Gesicht, rote Wangen hatte jede
    const belt = xs.includes('guertel') || !!ch.belt;
    const neckScarf = xs.includes('halstuch') ? P.terracotta : xs.includes('seidentuch') ? FT.kirschbluete : '';
    const pattern = ch.pattern || 'uni';
    let bottom = ch.pants || 'latz';
    let bottomCol = pickIdx(CHR.pantsC, ch.pantsC, P.green);
    let top = ch.topArt || 'tee';
    let topCol = pickIdx(CHR.top, ch.top, P.red);
    let hat = ch.hat || 'keiner';
    let boots = ch.bootArt || (ch.feet || 'sandale');
    let bootCol = pickIdx(CHR.boots, ch.boots, TOPF.waldgruen);

    // Wetter-Überzüge (dressFor / ex.jacket)
    const w = ch.wear || '';
    // Regenkleidung der Region (REG.chr.regen): Farbe aus dem Farbtopf und Schnitt
    const rg = (typeof REG !== 'undefined' && REG && REG.chr && REG.chr.regen) || {}, rgCol = (n, fb) => (n && STYLE.topf && STYLE.topf[n] ? palSnap(STYLE.topf[n]) : fb);
    if (w === 'regen' || (ex && ex.jacket && !w)) /* die geholte Jacke nur, wenn das Wetter nicht schon etwas vorgibt */ { top = 'regen'; topCol = rgCol(ch.mantel || rg.farbe, P.yellow); }
    else if ((w === 'kalt' || w === 'schnee') && rg.schnitt !== 'matte') { top = 'winter'; topCol = rgCol(ch.mantel, P.green); }
    if (ch.feet === 'gummi' && rg.schnitt === 'matte') boots = 'sandale'; else if (ch.feet === 'gummi') { boots = 'gummi'; bootCol = rgCol(ch.stiefel || rg.stiefel, P.yellow); }
    else if (ch.feet === 'sandale') { boots = 'sandale'; }
    if (w === 'regen' && rg.schnitt !== 'matte') hat = 'kapuze'; // matte: Umhang aus Palmblättern, ohne Kapuze

    // zweite Schicht: nicht unter Regenjacke und Wintermantel; bei Hitze bleiben nur leichte Stücke an
    if (rg.schnitt === 'matte' && (w === 'kalt' || w === 'schnee')) ch = Object.assign({}, ch, { over: 'tilma' }); // statt Wintermantel der warme Umhang
    const ueb = PUP_KAT.over.get(ch.over), mitUeb = ueb && ch.over !== 'keins' && top !== 'regen' && top !== 'winter' && !(w === 'heiss' && !ueb.leicht);
    const over = mitUeb ? ch.over : 'keins', overCol = pickIdx(CHR.overC, ch.overC, topCol), aLong = !!((PUP_KAT.top.get(top) || {}).long || (mitUeb && ueb.long)), aCol = mitUeb && ueb.long ? overCol : (PUP_KAT.top.get(top) || {}).haut ? skin : topCol;
    // Badesachen (badeKleid in 50-zustand.js): bade 'hose' = Badeshorts mit Bund, Kordel und Punkten, 'slip' = Unterteil von Badeanzug und Zweiteiler, in einer Farbe mit dem Oberteil
    const badeCol = topCol, bade = bottom === 'bade' ? (top === 'badeanzug' || top === 'zweiteiler' ? 'slip' : 'hose') : ''; if (bade) { bottom = 'shorts'; if (bade === 'slip') bottomCol = badeCol; else if (ch.badet) bottomCol = badeCol; }
    if (top === 'ohne' || top === 'zweiteiler') topCol = skin;
    if (top === 'regen' && rg.schnitt === 'anzug') { bottom = 'hose'; bottomCol = dk(topCol, 0.08); }

    let angle = (ex && ex.angle) || (back ? 'b' : (ex && ex.side ? 's' : 'f'));
    if (!PUP_FORMEN || !PUP_FORMEN.V[angle]) angle = back ? 'b' : 'f';
    // Umschauen: der ganze Kopf samt Körper dreht sich über die vorhandenen Ansichten
    if (pose === 'look' && (angle === 'q' || angle === 'f')) angle = ['q', 's', 'f', 'q'][f % 4]; else if (pose === 'look' && angle === 'b') angle = f % 2 ? 'qb' : 'b';
    const expr = (ex && ex.expr) || (blink ? 'blink' : pose === 'stretch' || (pose === 'sit' && ex && ex.rast) ? 'sleepy' : pose === 'basket' && (f % 2) ? 'laugh' : pose === 'basket' || pose === 'reach' ? 'happy' : pose === 'look' && typeof wxNow !== 'undefined' && wxNow.rain > 0.7 ? 'surprised' : pose === 'dig' || pose === 'rake' || pose === 'water' ? 'focused' : 'neutral');

    const wPh = (f % 6) / 6 * Math.PI * 2;
    const wk = pose === 'walk' ? Math.sin(wPh) * 0.78 : 0;
    const armSw = pose === 'walk' ? Math.sin(wPh - 0.38) * 0.36 : 0;
    const bob = pose === 'walk' ? 0.9 - Math.abs(Math.cos(wPh)) * 3.0 : (pose === 'idle' && f % 2 ? -1.0 : 0);
    const kneel = pose === 'kneel' ? 24 : (pose === 'sit' ? (ex && ex.boden ? 58 : 22) : 0);
    const scrape = pose === 'scrape' ? [0, 1, 0.3, -0.8][f % 4] : 0; // ein Fuß scharrt vor und zurück
    return { muetzC: rgCol(ch.muetze, ''), P, angle, scrape, expr, skin, hair, hairCol, beard, glasses, freckles, falten, wangen, belt, neckScarf, blume: xs.includes('blume'), hat, top, topCol, over, overCol, aLong, aCol, face: ch.face || 'normal', schnitt: rg.schnitt || 'knebel', pattern, bottom, bade, badeCol, bottomCol, boots, bootCol, stride: wk, armSwing: armSw, bob, kneel, pose, f, hold: (ex && ex.hold) || '', tool: (ex && ex.tool) || '', leiter: !!(ex && ex.leiter), rast: (ex && ex.rast) || '' };
  };

  const drawBezList = (g, list, roleMap, opts) => {
    if (!list) return;
    opts = opts || {};
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (opts.skipTags && opts.skipTags.has(it.t)) continue;
      if (opts.onlyRoles && !opts.onlyRoles.has(it.r)) continue;
      const col = roleMap[it.r] || roleMap[it.t];
      if (!col) continue;
      g.fillStyle = col;
      g.fill(p2d(it.d), opts.evenOdd ? 'evenodd' : 'nonzero');
    }
  };

  // Geflochtener Zopf mit Schleife (im 200×240-Raum)
  const drawBraid = (g, x, y, col, colD, segs, sc, bowCol) => {
    g.save(); g.translate(x, y); g.scale(sc, sc);
    for (let i = 0; i < segs; i++) {
      g.fillStyle = i % 2 ? col : colD; g.beginPath(); g.ellipse(-2.8, i * 8 + 3, 7.2 - i * 0.6, 5.0, 0.35, 0, Math.PI * 2); g.fill();
      g.fillStyle = i % 2 ? colD : col; g.beginPath(); g.ellipse(2.8, i * 8 + 6, 7.2 - i * 0.6, 5.0, -0.35, 0, Math.PI * 2); g.fill();
    }
    const yEnd = segs * 8 + 2;
    g.fillStyle = bowCol;
    g.beginPath(); g.ellipse(-5, yEnd, 4.5, 2.5, -0.35, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(5, yEnd, 4.5, 2.5, 0.35, 0, Math.PI * 2); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(-3.4, yEnd + 2); g.quadraticCurveTo(0, yEnd + 10, 3.4, yEnd + 2); g.closePath(); g.fill();
    g.restore();
  };

  // Hüte im Papierpuppen-Stil (sitzen satt auf hy - 14.2 über den fransigen Pony-Strähnen)
  // Kapuze der Regenjacke: umschließt den ganzen Kopf und läuft am Kragen in die Jacke; offen ist nur das Gesicht.
  // Haare stecken darunter (hoodFace begrenzt sie auf die Öffnung).
  const hoodFace = (g, cx, hy, angle) => {
    if (angle === 's') { g.moveTo(cx + 40, hy - 17); g.lineTo(cx + 9, hy - 17); g.bezierCurveTo(cx + 1, hy - 6, cx + 1, hy + 12, cx + 8, hy + 24); g.lineTo(cx + 40, hy + 24); g.closePath(); }
    else { const ox = angle === 'q' ? 3 : 0; g.ellipse(cx + ox, hy + 3, 20.5, 21.5, 0, 0, Math.PI * 2); }
  };
  const drawHood = (g, cx, hy, c, isSide, isBack) => {
    const col = c.top === 'regen' ? c.topCol : c.P.yellow, D = dk(col, 0.12), rim = dk(col, 0.24), q = c.angle === 'q';
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath();
    if (isSide) {
      g.moveTo(cx + 11, hy + 29); g.bezierCurveTo(cx - 2, hy + 33, cx - 14, hy + 31, cx - 19, hy + 26);
      g.bezierCurveTo(cx - 31, hy + 12, cx - 33, hy - 16, cx - 21, hy - 27); g.bezierCurveTo(cx - 10, hy - 35, cx + 9, hy - 32, cx + 15, hy - 20);
      g.bezierCurveTo(cx + 4, hy - 8, cx + 4, hy + 13, cx + 11, hy + 29);
    } else {
      g.moveTo(cx - 19, hy + 28); g.bezierCurveTo(cx - 33, hy + 14, cx - 33, hy - 18, cx - 15, hy - 28); g.bezierCurveTo(cx - 5, hy - 34, cx + 5, hy - 34, cx + 15, hy - 28);
      g.bezierCurveTo(cx + 33, hy - 18, cx + 33, hy + 14, cx + 19, hy + 28); g.quadraticCurveTo(cx, hy + 35, cx - 19, hy + 28);
    }
    g.closePath();
    if (!isSide && !isBack) { g.moveTo(cx + (q ? 3 : 0) + 20.5, hy + 3); hoodFace(g, cx, hy, c.angle); }
    g.fillStyle = D; g.fill('evenodd');
    g.strokeStyle = rim; g.lineWidth = 2.2; g.beginPath();
    if (isBack) { const o = c.angle === 'qb' ? -6 : 0; g.moveTo(cx + o, hy - 31); g.quadraticCurveTo(cx + o * 1.8, hy, cx + o, hy + 30); }
    else if (isSide) { g.moveTo(cx + 15, hy - 20); g.bezierCurveTo(cx + 4, hy - 8, cx + 4, hy + 13, cx + 11, hy + 29); }
    else hoodFace(g, cx, hy, c.angle);
    g.stroke();
    if (!isBack && !isSide) { g.strokeStyle = c.P.cream; g.lineWidth = 1.7; [-5, 5].forEach((o) => { g.beginPath(); g.moveTo(cx + o + (q ? 2 : 0), hy + 28); g.lineTo(cx + o * 1.3 + (q ? 2 : 0), hy + 39); g.stroke(); }); }
    g.restore();
  };
  // Kappe: Kuppel mit Rand, der hinten tief in den Nacken reicht (tl, tr: wie weit links und rechts unter die Stirnlinie y0)
  const kuppel = (g, x, y0, r, tl, tr) => { g.beginPath(); g.moveTo(x - r + tl * 0.12, y0 + tl); g.lineTo(x - r, y0); g.arc(x, y0, r, Math.PI, 0); g.lineTo(x + r - tr * 0.12, y0 + tr); g.quadraticCurveTo(x, y0 + (tl + tr) / 2 + (tl && tr ? 4 : 0), x - r + tl * 0.12, y0 + tl); g.closePath(); g.fill(); };
  // Um wie viel ein Hut tiefer sitzt als seine Zeichnung; das Haar wird auf derselben Höhe abgeschnitten
  // Regenumhang aus Palmblättern: drei Lagen Halme übereinander, die gezackten Säume dunkel abgesetzt
  const halme = (g, cx, ty, c, w) => { const D = dk(c.topCol, 0.2), L = lt(c.topCol, 0.18); g.lineCap = 'round'; [[0, 26, D], [22, 49, D], [45, 70, D]].forEach(([a, b, f], q) => { for (let i = -7; i <= 7; i++) { const x = cx + i * w / 7 * (0.55 + 0.15 * q), x0 = cx + i * w / 7 * (0.42 + 0.14 * q); g.strokeStyle = i % 2 ? f : L; g.lineWidth = i % 2 ? 1.5 : 2.4; g.beginPath(); g.moveTo(x0, ty + a + 2); g.lineTo(x, ty + b + (i % 2 ? 0 : 3) - 5); g.stroke(); } }); };
  const hutTief = (c) => { const h = c.hat, a = c.angle, hinten = a === 'b' || a === 'qb'; return h === 'kapuze' || h === 'kranz' || h === 'stirnband' ? 0 : h === 'kappe' || h === 'basecap' ? 1.5 : h === 'muetze' || h === 'woll' || h === 'basken' || h === 'kopftuch' ? (hinten ? 7 : a === 's' ? 3 : 1) : hinten ? 4 : 0; };
  // Haar unter dem Hut: neben ihm fällt volles Haar rund ab, nicht wie mit dem Lineal geschnitten
  const hutClip = (g, cx, c) => { const y0 = 83 - 14.5 + hutTief(c), u = y0 + 120; g.beginPath(); g.moveTo(cx - 52, u); g.lineTo(cx - 52, y0 + 26); g.quadraticCurveTo(cx - 42, y0 + 2, cx - 24, y0); g.lineTo(cx + 24, y0); g.quadraticCurveTo(cx + 42, y0 + 2, cx + 52, y0 + 26); g.lineTo(cx + 52, u); g.closePath(); g.clip(); };
  const drawHat = (g, cx, hy, c) => {
    const hat = c.hat; if (!hat || hat === 'keiner') return;
    const kahl = c.hair === 'glatze', eng = hat === 'kappe' || hat === 'basecap' || hat === 'muetze' || hat === 'woll' || hat === 'basken' || hat === 'kopftuch', a = c.angle;
    // Sitz: von hinten verdeckt ein Hut mehr vom Kopf als von vorn; ohne Haare darunter sitzt er enger. Kapuze und Kranz haben ihre eigene Lage.
    if (hat === 'kapuze' || hat === 'kranz' || hat === 'stirnband') { hatForm(g, cx, hy, c); return; }
    const tief = hutTief(c);
    g.save(); g.translate(cx, hy + tief); if (kahl && eng) g.scale(0.93, 0.96); hatForm(g, 0, 0, c); g.restore();
  };
  const hatForm = (g, cx, hy, c) => {
    const P = c.P, hat = c.hat;
    const isSide = c.angle === 's', isQ = c.angle === 'q', isQb = c.angle === 'qb', isBack = c.angle === 'b' || isQb, tl = isBack ? 9 : isSide ? 9 : isQ ? 4 : 1.5, tr = isBack ? 9 : isSide || isQ ? 0 : 1.5;
    const sx = isSide ? -1 : (isQ ? 0.5 : isQb ? -0.5 : 0);
    if (hat === 'stroh') {
      const col = P.straw, colTop = lt(col, 0.14), yb = hy - 14.2;
      const bw = isSide ? 36 : 40, cTop = isSide ? 16.5 : 18, cBot = isSide ? 22 : 24;
      g.fillStyle = dk(col, 0.08); g.beginPath(); g.ellipse(cx + sx, yb + 1.2, bw, isSide ? 3.5 : 4.2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = col; g.beginPath(); g.ellipse(cx + sx, yb, bw, isSide ? 2.9 : 3.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = col;
      g.beginPath(); g.moveTo(cx - cBot + sx, yb + 0.4); g.lineTo(cx - cTop + sx, yb - 22.5);
      g.quadraticCurveTo(cx + sx, yb - 24.5, cx + cTop + sx, yb - 22.5); g.lineTo(cx + cBot + sx, yb + 0.4); g.closePath(); g.fill();
      g.fillStyle = colTop; g.beginPath(); g.ellipse(cx + sx, yb - 22, cTop - 1.5, 2.0, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.red;
      g.beginPath(); g.moveTo(cx - cBot + 0.8 + sx, yb - 0.3); g.lineTo(cx - cBot + 2.4 + sx, yb - 7.4);
      g.lineTo(cx + cBot - 2.4 + sx, yb - 7.4); g.lineTo(cx + cBot - 0.8 + sx, yb - 0.3); g.closePath(); g.fill();
    } else if (hat === 'sonne') {
      const col = lt(P.cream, 0.18), yb = hy - 10.5;
      const bw = isSide ? 41 : 46, cBot = isSide ? 21 : 23;
      g.fillStyle = dk(col, 0.14); g.beginPath(); g.ellipse(cx + sx, yb + 1.8, bw, isSide ? 5.5 : 6.8, isSide ? -0.06 : -0.03, 0, Math.PI * 2); g.fill();
      g.fillStyle = col; g.beginPath(); g.ellipse(cx + sx, yb, bw - 1, isSide ? 4.8 : 5.8, isSide ? -0.06 : -0.03, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(cx - cBot + sx, yb); g.bezierCurveTo(cx - cBot + 1 + sx, yb - 25, cx + cBot - 1 + sx, yb - 25, cx + cBot + sx, yb); g.closePath(); g.fill();
      g.fillStyle = P.blue; g.beginPath(); g.ellipse(cx + sx, yb - 3.5, cBot, 4.0, 0, 0, Math.PI * 2); g.fill();
      if (!isBack) {
        const fx = cx + (isSide ? 14 : 18) + sx;
        g.fillStyle = P.red; g.beginPath(); g.arc(fx, yb - 5.5, 4.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = P.yellow; g.beginPath(); g.arc(fx, yb - 5.5, 1.8, 0, Math.PI * 2); g.fill();
        g.fillStyle = P.white; g.beginPath(); g.arc(fx - 5.5, yb - 3.2, 3.2, 0, Math.PI * 2); g.fill();
      }
    } else if (hat === 'kappe') {
      const col = P.green, y0 = hy - 11.5;
      g.fillStyle = col; kuppel(g, cx + sx, y0, isSide ? 23 : 24.5, tl, tr);
      g.fillStyle = dk(col, 0.22); g.beginPath(); g.arc(cx + sx, y0 - 24.5, 2.8, 0, Math.PI * 2); g.fill();
      if (!isBack) {
        const vx = isSide ? cx + 19 : isQ ? cx + 12 : cx + 3;
        g.fillStyle = dk(col, 0.28); g.beginPath(); g.ellipse(vx, y0, isSide ? 15 : 22, 4.5, isSide ? 0.08 : 0.04, 0, Math.PI * 2); g.fill();
      }
    } else if (hat === 'muetze' || hat === 'woll') {
      const col = c.muetzC || (hat === 'woll' ? FT.schieferblau : P.terracotta), y0 = hy - 12.5, r = isSide ? 23.5 : 25;
      g.fillStyle = col; g.beginPath(); g.arc(cx + sx, y0, r, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = P.cream; g.beginPath(); g.arc(cx + sx + (isSide ? -3 : isQ ? -1.5 : isQb ? 1.5 : 0), y0 - r - 2.5, 6.8, 0, Math.PI * 2); g.fill();
      g.fillStyle = dk(col, 0.14); rrect(g, cx - r - 1.5 + sx, y0 - 5, (r + 1.5) * 2, 10.5, 4.5); g.fill();
      g.strokeStyle = dk(col, 0.28); g.lineWidth = 1.2;
      for (let x = -r + 4; x <= r - 4; x += 6) { g.beginPath(); g.moveTo(cx + x + sx, y0 - 4.2); g.lineTo(cx + x + sx, y0 + 4.8); g.stroke(); }
    } else if (hat === 'kapuze') {
      drawHood(g, cx, hy, c, isSide, isBack);
    } else if (hat === 'stirnband') {
      const y = hy - 15.5, r = isSide ? 23 : 25; g.lineCap = 'round'; g.lineWidth = 6; g.strokeStyle = P.red; g.beginPath(); g.moveTo(cx - r + sx, y); g.quadraticCurveTo(cx + sx, y + (isBack ? -3 : 4.5), cx + r + sx, y); g.stroke();
      g.lineWidth = 1.6; g.strokeStyle = P.yellow; g.beginPath(); g.moveTo(cx - r + sx, y); g.quadraticCurveTo(cx + sx, y + (isBack ? -3 : 4.5), cx + r + sx, y); g.stroke();
      if (isBack || isSide) { const kx = isSide ? cx - 23 : cx; g.fillStyle = P.red; [[-5, 15], [4, 17]].forEach(([dx, l]) => { g.beginPath(); g.moveTo(kx, y - 1); g.lineTo(kx + dx - 3, y + l); g.lineTo(kx + dx + 3, y + l - 1); g.closePath(); g.fill(); }); }
    } else if (hat === 'kopftuch') {
      const col = P.red, y0 = hy - 12; g.fillStyle = col; kuppel(g, cx + sx, y0, isSide ? 24 : 25.5, tl + (isBack ? 3 : 0), tr + (isBack ? 3 : 0));
      g.fillStyle = P.cream; [[-15, -8], [-5, -16], [7, -10], [15, -4], [-8, -3], [3, -21]].forEach(([dx, dy]) => { g.beginPath(); g.arc(cx + sx + dx, y0 + dy, 1.7, 0, Math.PI * 2); g.fill(); });
      if (isBack || isSide) { const kx = isSide ? cx - 22 : cx, ky = y0 + 9; g.fillStyle = dk(col, 0.18); [[-7, 14], [6, 15]].forEach(([dx, l]) => { g.beginPath(); g.moveTo(kx, ky); g.lineTo(kx + dx - 4, ky + l); g.lineTo(kx + dx + 4, ky + l - 2); g.closePath(); g.fill(); }); g.beginPath(); g.arc(kx, ky, 3.6, 0, Math.PI * 2); g.fill(); }
    } else if (hat === 'kranz') {
      const yk = hy - 13.5;
      for (let i = -3; i <= 3; i++) {
        g.fillStyle = i % 2 ? P.green : P.greenL;
        g.beginPath(); g.ellipse(cx + i * 7.2 + sx, yk + Math.abs(i) * 1.0, 5.8, 2.8, i * 0.16, 0, Math.PI * 2); g.fill();
      }
      const cols = [P.white, P.yellow, P.cheek, P.white, P.yellow];
      [-16, -8, 0, 8, 16].forEach((ox, i) => {
        const fx = cx + ox + sx, fy2 = yk - 0.5 + Math.abs(ox) * 0.06;
        g.fillStyle = cols[i];
        for (let a = 0; a < 5; a++) { const ang = a * Math.PI * 2 / 5; g.beginPath(); g.arc(fx + Math.cos(ang) * 2.6, fy2 + Math.sin(ang) * 2.6, 2.1, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = P.yellow; g.beginPath(); g.arc(fx, fy2, 1.6, 0, Math.PI * 2); g.fill();
      });
    } else if (hat === 'sugegasa') {
      // Authentischer japanischer Sugegasa (菅笠): flach gewölbte, sanft geschwungene Binsen-Glocke statt spitzem Kegel,
      // mit feiner Ring- & Radialflechtung, Gotoku-Innenring und dezentem Indigo-Kinnband (himo).
      const col = TOPF.stroh, colD = dk(col, 0.18), colL = lt(col, 0.16), yb = hy - 12.5;
      const bw = isSide ? 39 : 43, domeH = isSide ? 18.5 : 19.5;
      if (!isBack) {
        // Kinnband (himo): läuft vor den Ohren am Kiefer entlang, das Gesicht bleibt frei; unter dem Kinn eine kleine Schleife
        g.strokeStyle = TOPF.kohle; g.lineWidth = 1.3; g.lineCap = 'round'; g.lineJoin = 'round';
        const kx = cx + (isSide ? 8 : isQ ? 3 : 0), ky = hy + (isSide ? 22 : 23.5);
        g.beginPath();
        if (isSide) { g.moveTo(cx - 3, yb + 3); g.bezierCurveTo(cx - 3.5, hy + 4, cx - 1, hy + 15, kx, ky); }
        else {
          const l = isQ ? -17.5 : -20.8, r = isQ ? 19.5 : 20.8;
          g.moveTo(cx + l, yb + 3); g.bezierCurveTo(cx + l - 0.4, hy + 9, cx + l + 5, hy + 20, kx, ky);
          g.bezierCurveTo(cx + r - 5, hy + 20, cx + r + 0.4, hy + 9, cx + r, yb + 3);
        }
        g.stroke();
        g.beginPath(); g.moveTo(kx, ky); g.lineTo(kx - 3, ky + 5); g.moveTo(kx, ky); g.lineTo(kx + 2.6, ky + 5.6); g.stroke();
        g.fillStyle = TOPF.kohle; g.beginPath(); g.ellipse(kx - 2.3, ky + 0.4, 2.3, 1.4, 0.3, 0, Math.PI * 2); g.ellipse(kx + 2.3, ky + 0.4, 2.3, 1.4, -0.3, 0, Math.PI * 2); g.fill();
      }
      // Unterseite / Schatten
      g.fillStyle = dk(col, 0.28); g.beginPath(); g.ellipse(cx + sx, yb + 1.8, bw - 1, isSide ? 5.2 : 6.2, 0, 0, Math.PI * 2); g.fill();
      // Sanft gewölbte Glocke (bezier curve, keine spitze Dreieckskante)
      g.fillStyle = col; g.beginPath();
      g.moveTo(cx - bw + sx, yb + 1.2);
      g.bezierCurveTo(cx - bw * 0.62 + sx, yb - domeH * 0.65, cx - 14 + sx, yb - domeH, cx + sx, yb - domeH);
      g.bezierCurveTo(cx + 14 + sx, yb - domeH, cx + bw * 0.62 + sx, yb - domeH * 0.65, cx + bw + sx, yb + 1.2);
      g.quadraticCurveTo(cx + sx, yb + 5.6, cx - bw + sx, yb + 1.2); g.closePath(); g.fill();
      // Weiches Licht oben + konzentrische Flechtringe
      g.fillStyle = colL; g.beginPath(); g.ellipse(cx + sx, yb - domeH + 4.5, 13, 4.2, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = colD; g.lineWidth = 0.9;
      for (let i = -3; i <= 3; i++) {
        g.beginPath(); g.moveTo(cx + i * 3 + sx, yb - domeH + 2.5); g.quadraticCurveTo(cx + i * 7 + sx, yb - domeH * 0.35, cx + i * 11.2 + sx, yb + 1.4); g.stroke();
      }
      g.strokeStyle = dk(col, 0.14); g.lineWidth = 0.85;
      [0.32, 0.62, 0.86].forEach((t) => {
        const ry = yb - domeH * (1 - t) + 1.8, rx = bw * (0.28 + t * 0.7);
        g.beginPath(); g.moveTo(cx - rx + sx, ry); g.quadraticCurveTo(cx + sx, ry + 3.2 * t, cx + rx + sx, ry); g.stroke();
      });
      // Geflochtener Außenrand + kleiner dunkler Abschlussring oben
      g.strokeStyle = colD; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(cx - bw + sx, yb + 1.2); g.quadraticCurveTo(cx + sx, yb + 5.8, cx + bw + sx, yb + 1.2); g.stroke();
      g.fillStyle = colD; g.beginPath(); g.ellipse(cx + sx, yb - domeH + 0.8, 5.2, 1.8, 0, 0, Math.PI * 2); g.fill();
    } else if (hat === 'basecap') {
      // Easter Egg: cremefarbene Baseballkappe mit rotem „M“ vorn
      const col = TOPF.papier, colD = dk(col, 0.14), y0 = hy - 11.5;
      g.fillStyle = col; kuppel(g, cx + sx, y0, isSide ? 23.5 : 25, tl, tr);
      g.strokeStyle = colD; g.lineWidth = 1.0;
      g.beginPath(); g.moveTo(cx + sx, y0 - 24.5); g.quadraticCurveTo(cx - 10 + sx, y0 - 12, cx - 12 + sx, y0 + (isBack ? 9 : 0)); g.stroke();
      if (!isSide) { g.beginPath(); g.moveTo(cx + sx, y0 - 24.5); g.quadraticCurveTo(cx + 10 + sx, y0 - 12, cx + 12 + sx, y0 + (isBack ? 9 : 0)); g.stroke(); }
      g.fillStyle = P.red; g.beginPath(); g.arc(cx + sx, y0 - 24.8, 2.7, 0, Math.PI * 2); g.fill();
      // Rotes „M“ vorn auf der Kappe
      if (!isBack) {
        const mx = isSide ? cx + 14.5 : isQ ? cx + 9 : cx, my = y0 - 11;
        g.save(); g.translate(mx, my); if (isSide) g.scale(0.55, 0.92);
        g.strokeStyle = P.red; g.lineWidth = 2.5; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(-5.2, 4.5); g.lineTo(-5.2, -4.5); g.lineTo(0, 1.2); g.lineTo(5.2, -4.5); g.lineTo(5.2, 4.5); g.stroke();
        g.restore();
        const vx = isSide ? cx + 19.5 : isQ ? cx + 12 : cx + 2.5;
        g.fillStyle = colD; g.beginPath(); g.ellipse(vx, y0 + 0.5, isSide ? 15.5 : 22.5, 4.4, isSide ? 0.08 : 0.03, 0, Math.PI * 2); g.fill();
      } else {
        // Kleiner Verstellriemen hinten
        const yr = y0 + 11; // Öffnung über dem Riemen: darin sieht man Haar oder Kopf
        g.fillStyle = c.hair === 'glatze' ? dk(c.skin, 0.1) : dk(c.hairCol, 0.12); g.beginPath(); g.arc(cx + sx, yr - 2, 6, Math.PI, 0); g.closePath(); g.fill();
        g.fillStyle = P.red; rrect(g, cx - 8 + sx, yr - 3, 16, 3.6, 1.6); g.fill();
      }
    } else if (hat === 'basken') {
      // Gemütliche Baskenmütze (weiches Barett, leicht schräg)
      const col = TOPF.dunkelholz, colD = dk(col, 0.22), colL = lt(col, 0.14), y0 = hy - 14.5;
      g.fillStyle = colD; rrect(g, cx - 22.5 + sx, y0 - 2, 45, 7, 3.2); g.fill();
      g.save(); g.translate(cx + sx + (isSide ? -2 : -3), y0 - 8); g.rotate(isSide ? -0.14 : -0.18);
      g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, isSide ? 28 : 30.5, 12.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = colL; g.beginPath(); g.ellipse(-4, -3.5, 16, 4.8, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = colD; g.lineWidth = 2.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, -11.5); g.quadraticCurveTo(1.5, -17, 4, -17.5); g.stroke();
      g.restore();
    } else if (hat === 'fischer') {
      // Lockerer Fischerhut (Bucket Hat) mit sanft abfallender Krempe
      const col = TOPF.schieferblau, colD = dk(col, 0.2), colL = lt(col, 0.14), yb = hy - 12.5;
      const bw = isSide ? 31 : 34, cBot = isSide ? 21.5 : 23, cTop = isSide ? 16.5 : 18.5;
      g.fillStyle = colD; g.beginPath(); g.ellipse(cx + sx, yb + 2.2, bw, isSide ? 6.5 : 7.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = col;
      g.beginPath(); g.moveTo(cx - cBot + sx, yb + 0.5); g.lineTo(cx - cTop + sx, yb - 17.5);
      g.quadraticCurveTo(cx + sx, yb - 21.5, cx + cTop + sx, yb - 17.5); g.lineTo(cx + cBot + sx, yb + 0.5); g.closePath(); g.fill();
      g.fillStyle = colL; g.beginPath(); g.ellipse(cx + sx, yb - 17.5, cTop - 2, 2.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = colD; rrect(g, cx - cBot + sx, yb - 3.5, cBot * 2, 5.2, 2); g.fill();
      // Abgesteppte Krempe vorn
      g.strokeStyle = dk(col, 0.3); g.lineWidth = 1.0;
      g.beginPath(); g.moveTo(cx - bw + 3 + sx, yb + 3.2); g.quadraticCurveTo(cx + sx, yb + 7.2, cx + bw - 3 + sx, yb + 3.2); g.stroke();
    }
  };

  // Schuhe / Sandalen / Stiefel im Papierpuppen-Stil
  const drawFoot = (g, x, y, dir, isFar, c) => {
    const P = c.P, skinD = dk(c.skin, 0.15);
    g.save(); g.translate(x, y); if (dir < 0) g.scale(-1, 1);
    if (c.boots === 'gummi') {
      const bc = isFar ? dk(c.bootCol, 0.16) : c.bootCol;
      g.fillStyle = bc; rrect(g, -8, -22, 16, 24, 4.5); g.fill();
      g.beginPath(); g.ellipse(4, 1, 11.5, 5.5, 0.05, 0, Math.PI * 2); g.fill();
      g.fillStyle = dk(bc, 0.25); g.beginPath(); g.ellipse(4, 4.5, 12, 2.6, 0.05, 0, Math.PI * 2); g.fill();
      if (!isFar) { g.fillStyle = 'rgba(255,255,255,0.38)'; rrect(g, -5, -18, 2.6, 13, 1.3); g.fill(); }
    } else if (c.boots === 'stiefel') {
      const bc = isFar ? dk(c.bootCol, 0.16) : c.bootCol;
      g.fillStyle = bc; rrect(g, -7.5, -12, 15, 14, 4); g.fill();
      g.beginPath(); g.ellipse(4, 1, 11.5, 5.2, 0.06, 0, Math.PI * 2); g.fill();
      g.fillStyle = dk(bc, 0.28); g.beginPath(); g.ellipse(4, 4.2, 12, 2.5, 0.06, 0, Math.PI * 2); g.fill();
    } else if (c.boots === 'turnschuh') {
      const bc = isFar ? dk(c.bootCol, 0.16) : c.bootCol;
      const sole = isFar ? dk(P.cream, 0.12) : P.cream;
      // Flache Canvas-Schuhe mit weißer Gummisohle, Zehenkappe und Schnürsenkeln
      g.fillStyle = bc;
      rrect(g, -7.5, -6.5, 14.5, 8.5, 3.2); g.fill();
      g.beginPath(); g.ellipse(4.5, 0.2, 11.2, 4.6, 0.04, 0, Math.PI * 2); g.fill();
      g.fillStyle = sole;
      g.beginPath(); g.ellipse(11.6, 0.6, 4.0, 3.4, 0.12, 0, Math.PI * 2); g.fill();
      rrect(g, -8.5, 2.0, 24.2, 3.2, 1.5); g.fill();
      g.fillStyle = dk(bc, 0.24); rrect(g, -8.2, 3.2, 23.6, 1.0, 0.5); g.fill();
      if (!isFar) {
        g.strokeStyle = sole; g.lineWidth = 1.3; g.lineCap = 'round';
        for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(2 + i * 2.4, -3.5 + i * 0.6); g.lineTo(4.2 + i * 2.4, -1.6 + i * 0.6); g.stroke(); }
      }
    } else if (c.boots === 'halbschuh') {
      const bc = isFar ? dk(c.bootCol, 0.16) : c.bootCol;
      const sc = isFar ? skinD : c.skin;
      // Schlichter niedriger Arbeitsschuh / Lederschuh mit Knöchelausschnitt und kleinem Absatz
      g.fillStyle = sc; rrect(g, -6.2, -9.5, 10.5, 6.5, 2); g.fill();
      g.fillStyle = bc;
      g.beginPath(); g.moveTo(-7.8, -5.2); g.lineTo(3.5, -5.8); g.quadraticCurveTo(9.5, -3.2, 14.2, -0.5);
      g.quadraticCurveTo(15.6, 1.0, 14.4, 3.0); g.lineTo(-8.2, 3.0); g.closePath(); g.fill();
      g.fillStyle = dk(bc, 0.28);
      rrect(g, -8.5, 2.4, 23.8, 2.6, 1.1); g.fill();
      rrect(g, -8.5, 3.6, 7.2, 2.2, 0.8); g.fill();
      if (!isFar) { g.fillStyle = lt(bc, 0.18); rrect(g, -2.5, -4.4, 6.0, 1.6, 0.8); g.fill(); }
    } else {
      // Sauber gezeichnete Riemensandalen mit Kork-Fußbett, Gummisohle & Messingschnalle
      const sc = isFar ? skinD : c.skin, strap = isFar ? dk(P.leather, 0.18) : P.leather;
      // Fußform (Knöchel bis Zehen)
      g.fillStyle = sc;
      g.beginPath(); g.moveTo(-6.5, -8.5); g.lineTo(3.5, -8.5); g.quadraticCurveTo(6.5, -3.5, 12.5, -1.8);
      g.quadraticCurveTo(15.2, -0.5, 14.5, 2.2); g.lineTo(-6.5, 2.2); g.quadraticCurveTo(-8.2, 0, -6.5, -8.5); g.closePath(); g.fill();
      // Zweilagige Sohle (Kork-Rand + dunkle Laufsohle)
      g.fillStyle = isFar ? TOPF.bronze : TOPF.lehm; rrect(g, -8.5, 1.5, 24.5, 3.0, 1.4); g.fill();
      g.fillStyle = TOPF.kohle; rrect(g, -8.8, 3.9, 25.0, 2.2, 1.0); g.fill();
      // Fersenriemen + vorderer Querriemen + Spannriemen
      g.fillStyle = strap;
      rrect(g, -6.8, -6.2, 3.2, 8.2, 1.2); g.fill();
      g.beginPath(); g.moveTo(-6.2, -5.8); g.lineTo(5.6, -4.6); g.lineTo(5.2, -1.8); g.lineTo(-6.4, -3.2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(5.8, -4.2); g.lineTo(10.8, -1.5); g.lineTo(9.8, 1.8); g.lineTo(4.2, 1.8); g.closePath(); g.fill();
      if (!isFar) { g.fillStyle = P.brass; rrect(g, -0.8, -5.6, 2.8, 2.8, 0.8); g.fill(); }
    }
    g.restore();
  };

  // Charakteristischer Papierpuppen-Werkzeuggürtel (Schnalle, schräge Tasche, Kelle, Garnrolle, Schere)
  const drawToolBelt = (g, cx, by, c) => {
    const P = c.P, isSide = c.angle === 's', isQ = c.angle === 'q', isBack = c.angle === 'b' || c.angle === 'qb';
    const shift = isQ ? 2 : 0, bw = isSide ? 17 : 25;
    g.fillStyle = P.leather; rrect(g, cx - bw + shift, by - 3, bw * 2, 8.5, 2.5); g.fill();
    if (isBack) return;
    if (isSide) {
      g.fillStyle = P.brass; rrect(g, cx + bw - 4.5, by - 3.5, 5.5, 9.5, 1.5); g.fill();
      g.fillStyle = P.leatherD; rrect(g, cx - 14, by - 1, 15, 18, 4); g.fill();
      g.fillStyle = P.metal; g.beginPath(); g.ellipse(cx - 6, by - 5.5, 3.8, 7.5, -0.1, 0, Math.PI * 2); g.fill();
      return;
    }
    const bx = cx + shift * 1.6;
    g.strokeStyle = P.brass; g.lineWidth = 2.4; rrect(g, bx - 4.5, by - 3, 9, 8.2, 1.5); g.stroke();
    g.save(); g.translate(cx - 16 + shift, by + 9.5); g.rotate(0.15);
    g.fillStyle = P.leatherD; rrect(g, -10.5, -9, 19.5, 19, 4.5); g.fill();
    g.fillStyle = P.brass; g.beginPath(); g.arc(1.5, -5.2, 2.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = P.metal; g.beginPath(); g.moveTo(-3, -7.5); g.quadraticCurveTo(-5, -18, 2.5, -22); g.quadraticCurveTo(9, -17, 6, -7.5); g.closePath(); g.fill();
    g.restore();
    g.fillStyle = TOPF.lehm; rrect(g, cx + 8.5 + shift, by - 3, 9, 12.5, 2.5); g.fill();
    g.strokeStyle = P.leather; g.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + 8.5 + shift, by + k * 3); g.lineTo(cx + 17.5 + shift, by + 1.5 + k * 3); g.stroke(); }
    g.beginPath(); g.moveTo(cx + 14 + shift, by + 9.5); g.quadraticCurveTo(cx + 16.5 + shift, by + 15.5, cx + 12.5 + shift, by + 19.5); g.stroke();
    g.strokeStyle = P.metal; g.lineWidth = 2;
    g.beginPath(); g.ellipse(cx + 20.5 + shift, by - 7, 3, 4.2, -0.2, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(cx + 25 + shift, by - 5.5, 3, 4.2, 0.25, 0, Math.PI * 2); g.stroke();
    g.fillStyle = P.metal; rrect(g, cx + 19.5 + shift, by + 1.5, 5.2, 13, 1.5); g.fill();
  };

  // Augen für dunkle Hauttöne: Augenweiß und Linien sind aufgehellte Hautfarbe statt Cremeweiß, sonst stechen sie heraus
  const drawDarkSkinEyes = (g, c, F) => {
    if (!F || luma(c.skin) >= 0.25 || c.expr === 'blink' || c.expr === 'happy' || c.expr === 'sleepy' || c.expr === 'laugh') return;
    F.eyes.forEach(([ex, ey]) => {
      g.fillStyle = lt(c.skin, 0.5); g.beginPath(); g.ellipse(ex, ey, c.angle === 's' ? 2.1 : 3.1, 3.2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = TOPF.tinte; g.beginPath(); g.arc(ex + (c.angle === 's' ? 0.8 : c.angle === 'q' ? 0.5 : 0), ey + 0.1, c.angle === 's' ? 1.5 : 2.1, 0, Math.PI * 2); g.fill();
      g.fillStyle = lt(c.skin, 0.8); g.beginPath(); g.arc(ex + (c.angle === 's' ? 1.1 : 0.7), ey - 1.0, 0.65, 0, Math.PI * 2); g.fill();
    });
  };

  // Gesichtsausdrücke über den glatten Papierpuppen-Kopf (ersetzen bei Bedarf nur Auge/Mund/Braue)
  const drawExprOverlay = (g, c, F) => {
    if (!F || c.expr === 'neutral') return;
    const P = c.P, [mx, my] = F.mouth, mw = F.mw, darkSkin = luma(c.skin) < 0.25;
    const eyeLine = darkSkin ? lt(c.skin, 0.5) : P.ink;
    g.lineCap = 'round';
    if (c.expr === 'blink') {
      g.strokeStyle = eyeLine; g.lineWidth = darkSkin ? 2.0 : 1.7;
      F.eyes.forEach(([ex, ey]) => { g.beginPath(); g.moveTo(ex - 3.6, ey); g.quadraticCurveTo(ex, ey + 3.0, ex + 3.6, ey); g.stroke(); });
    } else if (c.expr === 'happy') {
      g.strokeStyle = eyeLine; g.lineWidth = darkSkin ? 2.1 : 1.8;
      F.eyes.forEach(([ex, ey]) => { g.beginPath(); g.moveTo(ex - 3.6, ey + 1.2); g.quadraticCurveTo(ex, ey - 3.6, ex + 3.6, ey + 1.2); g.stroke(); });
      g.fillStyle = TOPF.holz; g.strokeStyle = darkSkin ? lt(c.skin, 0.4) : P.ink; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(mx - 5.2 * mw, my - 1.2); g.quadraticCurveTo(mx, my + 6.4, mx + 5.2 * mw, my - 1.2); g.closePath(); g.fill(); g.stroke();
    } else if (c.expr === 'focused') {
      g.strokeStyle = darkSkin ? lt(c.hairCol, 0.28) : c.hairCol; g.lineWidth = 1.7;
      F.eyes.forEach(([ex, ey], i) => {
        const s = F.eyes.length > 1 ? (i === 0 ? 1 : -1) : -1;
        g.beginPath(); g.moveTo(ex - 3.8, ey - 5.6 + s * 1.1); g.lineTo(ex + 3.8, ey - 5.6 - s * 1.1); g.stroke();
      });
      g.strokeStyle = darkSkin ? lt(c.skin, 0.45) : P.ink; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(mx - 3.6 * mw, my + 0.6); g.lineTo(mx + 3.6 * mw, my + 0.2); g.stroke();
    } else if (c.expr === 'sleepy') {
      g.strokeStyle = eyeLine; g.lineWidth = darkSkin ? 2.0 : 1.7;
      F.eyes.forEach(([ex, ey]) => { g.beginPath(); g.moveTo(ex - 3.4, ey + 0.4); g.quadraticCurveTo(ex, ey + 2.6, ex + 3.4, ey + 0.4); g.stroke(); });
      g.strokeStyle = darkSkin ? lt(c.skin, 0.45) : P.ink; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(mx - 2.6 * mw, my + 0.6); g.quadraticCurveTo(mx, my + 1.8, mx + 2.6 * mw, my + 0.6); g.stroke();
    } else if (c.expr === 'surprised') {
      g.strokeStyle = darkSkin ? lt(c.hairCol, 0.28) : c.hairCol; g.lineWidth = 1.6;
      F.eyes.forEach(([ex, ey]) => { g.beginPath(); g.arc(ex, ey - 5.2, 3.6, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
      g.fillStyle = TOPF.holz; g.strokeStyle = darkSkin ? lt(c.skin, 0.4) : P.ink; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(mx, my + 1.2, 2.7 * mw, 3.3, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (c.expr === 'laugh') {
      g.strokeStyle = eyeLine; g.lineWidth = darkSkin ? 2.2 : 1.9;
      F.eyes.forEach(([ex, ey]) => { g.beginPath(); g.moveTo(ex - 3.8, ey + 1.6); g.quadraticCurveTo(ex, ey - 4.0, ex + 3.8, ey + 1.6); g.stroke(); });
      g.fillStyle = TOPF.holz; g.strokeStyle = darkSkin ? lt(c.skin, 0.4) : P.ink; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(mx - 6.0 * mw, my - 1.6); g.quadraticCurveTo(mx, my + 8.0, mx + 6.0 * mw, my - 1.6); g.closePath(); g.fill(); g.stroke();
    }
  };

  // Sauber rotierte Locken-Positionen je Ansicht (f, q, s, qb, b)
  // Afro: eine große runde Wolke um den Kopf; vorn liegt nur der Haaransatz über der Stirn
  const afroWolke = (g, c, cx, col) => { const a = c.angle, x = cx + (a === 's' ? -7 : a === 'q' ? -3 : a === 'qb' ? 3 : 0), y = 75; g.fillStyle = col; g.beginPath(); g.arc(x, y, 33, 0, Math.PI * 2); g.fill(); for (let q = 0; q < 16; q++) { const w = q * Math.PI / 8; g.beginPath(); g.arc(x + Math.cos(w) * 30, y + Math.sin(w) * 29, 7.5, 0, Math.PI * 2); g.fill(); } };
  const LOCKEN_BACK = {
    f: [[-24, 1, 10.5], [-26, 13, 10], [-18, 22, 9.5], [-6, 25, 9], [6, 25, 9], [18, 22, 9.5], [26, 13, 10], [24, 1, 10.5]],
    q: [[-25, 0, 10.5], [-28, 12, 10], [-21, 22, 9.5], [-9, 25, 9.2], [4, 24, 8.8], [16, 20, 8.5], [22, 10, 8.5]],
    s: [[-10, -14, 10], [-20, -6, 11], [-26, 5, 11], [-27, 16, 10.5], [-20, 24, 10], [-8, 25, 9.5], [1, 18, 8.5]],
    qb: [[-24, -1, 10.5], [-26, 11, 10.5], [-20, 21, 10], [-8, 25, 9.8], [5, 25, 9.8], [18, 21, 10], [25, 11, 10.2], [23, -1, 10]],
    b: [[-24, -1, 10.5], [-26, 11, 10.5], [-20, 22, 10], [-8, 25, 10], [8, 25, 10], [20, 22, 10], [26, 11, 10.5], [24, -1, 10.5]],
  };
  const LOCKEN_FRONT = {
    f: [[-19, -14, 9.5], [-10, -20, 10.5], [1, -22, 11], [12, -19, 10], [20, -13, 9.5], [-23, -4, 8.5], [23, -4, 8.5]],
    q: [[-20, -12, 9.5], [-12, -20, 10.5], [-1, -22, 11], [10, -19, 9.8], [19, -13, 8.5], [-24, -2, 8.8]],
    s: [[-19, -11, 10], [-11, -19, 10.5], [-1, -22, 10.8], [9, -19, 9.2], [-22, 0, 9.5], [-14, 6, 8.5]],
    qb: [[-20, -14, 10.5], [-10, -21, 11], [2, -22, 11], [13, -19, 10.5], [21, -12, 10], [-14, -3, 10.5], [0, -5, 11.5], [14, -2, 10.5], [-10, 10, 10.5], [3, 11, 11], [15, 10, 10]],
    b: [[-20, -13, 10.5], [-10, -21, 11.2], [0, -22, 11.5], [10, -21, 11.2], [20, -13, 10.5], [-15, -3, 11], [0, -5, 12], [15, -3, 11], [-12, 9, 10.8], [0, 11, 11.5], [12, 9, 10.8]],
  };

  // Hoher Pferdeschwanz (hinten/seitlich sichtbar mit Haargummi)
  const drawHighPonytail = (g, cx, hy, c, hairD, isBack, isSide, isQ, isQb, fullHat) => {
    const P = c.P;
    if (isSide) {
      g.fillStyle = P.red; g.beginPath(); g.ellipse(cx - 22, hy - 14, 3.8, 5.2, -0.35, 0, Math.PI * 2); g.fill();
      g.fillStyle = c.hairCol;
      g.beginPath(); g.moveTo(cx - 24, hy - 16); g.bezierCurveTo(cx - 42, hy - 15, cx - 44, hy + 14, cx - 32, hy + 30);
      g.quadraticCurveTo(cx - 25, hy + 20, cx - 28, hy + 6); g.quadraticCurveTo(cx - 25, hy - 6, cx - 22, hy - 12); g.closePath(); g.fill();
      g.fillStyle = hairD; g.beginPath(); g.moveTo(cx - 32, hy + 30); g.quadraticCurveTo(cx - 24, hy + 19, cx - 28, hy + 4); g.quadraticCurveTo(cx - 35, hy + 14, cx - 32, hy + 30); g.closePath(); g.fill();
    } else if (isBack) {
      const tx = cx + (isQb ? -5 : 0);
      g.fillStyle = c.hairCol;
      g.beginPath(); g.moveTo(tx - 6, hy - 13); g.bezierCurveTo(tx - 16, hy - 4, tx - 16, hy + 22, tx - 6, hy + 34);
      g.quadraticCurveTo(tx, hy + 29, tx + 6, hy + 34); g.bezierCurveTo(tx + 16, hy + 22, tx + 16, hy - 4, tx + 6, hy - 13); g.closePath(); g.fill();
      g.fillStyle = P.red; rrect(g, tx - 7, hy - 17, 14, 5.2, 2.5); g.fill();
    } else if (!fullHat) {
      // Von vorn/3/4: Zopfbogen lugt seitlich oben hervor
      const ox = isQ ? -19 : 17;
      g.fillStyle = hairD;
      g.beginPath(); g.moveTo(cx + ox, hy - 22); g.bezierCurveTo(cx + ox + (isQ ? -18 : 18), hy - 18, cx + ox + (isQ ? -20 : 20), hy + 8, cx + ox + (isQ ? -10 : 12), hy + 22);
      g.quadraticCurveTo(cx + ox + (isQ ? -6 : 6), hy + 10, cx + ox + (isQ ? -4 : 4), hy - 8); g.closePath(); g.fill();
      g.fillStyle = P.red; g.beginPath(); g.ellipse(cx + ox, hy - 20, 4.2, 3.2, isQ ? -0.35 : 0.35, 0, Math.PI * 2); g.fill();
    }
  };

  // Bärte passgenau auf den Papierpuppen-Kopf (f, q, s)
  const drawBeard = (g, c, F) => {
    if (!F || !c.beard.length) return;
    const [mx, my] = F.mouth, mw = F.mw, col = c.hairCol, colD = dk(col, 0.22), hat = (t) => c.beard.includes(t), voll = hat('kinn') && hat('wangen');
    if (c.angle === 's') {
      if (hat('stoppel')) {
        g.fillStyle = col; g.globalAlpha = 0.26;
        for (let x = 109; x <= 118; x += 3.5) for (let y = my - 2; y <= my + 4; y += 3.2) { g.beginPath(); g.arc(x, y, 0.9, 0, Math.PI * 2); g.fill(); }
        g.globalAlpha = 1;
      }
      if (voll) {
        g.fillStyle = colD; g.beginPath(); g.moveTo(104, my - 4); g.quadraticCurveTo(116, my - 4, 120, my - 2);
        g.bezierCurveTo(122, my + 10, 114, my + 18, 104, my + 18); g.bezierCurveTo(96, my + 18, 95, my + 8, 100, my - 1); g.closePath(); g.fill();
        if (hat('oberlippe')) { g.fillStyle = col; g.beginPath(); g.ellipse(116, my - 2, 5.5, 2.8, 0.2, 0, Math.PI * 2); g.fill(); }
      } else {
        if (hat('wangen')) { g.fillStyle = colD; g.beginPath(); g.moveTo(104, my - 5); g.bezierCurveTo(109, my + 2, 109, my + 11, 105, my + 16); g.bezierCurveTo(96, my + 17, 95, my + 8, 99, my - 2); g.closePath(); g.fill(); }
        if (hat('kinn')) { g.fillStyle = colD; g.beginPath(); g.ellipse(115, my + 7, 4.5, 5.2, 0.2, 0, Math.PI * 2); g.fill(); }
        if (hat('oberlippe')) { g.fillStyle = col; g.beginPath(); g.ellipse(116, my - 2.5, 5.5, 2.6, 0.2, 0, Math.PI * 2); g.fill(); }
      }
      return;
    }
    if (hat('stoppel')) {
      g.fillStyle = col; g.globalAlpha = 0.26;
      for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) {
        g.beginPath(); g.arc(mx + i * 4.2 * mw + (j ? 1.5 : 0), my + 2.5 + j * 3.5 - Math.abs(i) * 0.7, 0.95, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
    }
    if (voll || hat('kinn') || hat('oberlippe') || hat('wangen')) {
      const q = c.angle === 'q', lS = q ? 1.04 : 1, rS = q ? 0.58 : 1;
      if (voll) {
        g.fillStyle = colD; g.beginPath(); g.moveTo(mx - 19 * mw * lS, my - 7);
        g.bezierCurveTo(mx - 22 * mw * lS, my + 10, mx - 12 * mw * lS, my + 19, mx, my + 20);
        g.bezierCurveTo(mx + 12 * mw * rS, my + 19, mx + 22 * mw * rS, my + 10, mx + 19 * mw * rS, my - 7);
        g.quadraticCurveTo(mx + 12 * mw * rS, my + 1, mx, my); g.quadraticCurveTo(mx - 12 * mw * lS, my + 1, mx - 19 * mw * lS, my - 7); g.closePath(); g.fill();
        g.fillStyle = col; g.beginPath(); g.ellipse(mx - (q ? 2 : 0), my + 8, 10 * mw * (q ? 0.85 : 1), 7, 0, 0, Math.PI * 2); g.fill();
      }
      else if (hat('wangen')) [-1, 1].forEach((s) => {
        const sc = s < 0 ? lS : rS;
        g.fillStyle = colD; g.beginPath(); g.moveTo(mx + s * 19 * mw * sc, my - 7); g.bezierCurveTo(mx + s * 22 * mw * sc, my + 4, mx + s * 18 * mw * sc, my + 13, mx + s * 10 * mw * sc, my + 16.5);
        g.quadraticCurveTo(mx + s * 9 * mw * sc, my + 8, mx + s * 13 * mw * sc, my + 1); g.quadraticCurveTo(mx + s * 16 * mw * sc, my - 1, mx + s * 19 * mw * sc, my - 7); g.closePath(); g.fill();
      });
      if (hat('kinn') && !voll) {
        g.fillStyle = colD; g.beginPath(); g.moveTo(mx - 6.5 * mw * lS, my + 3); g.quadraticCurveTo(mx, my + 14, mx + 6.5 * mw * rS, my + 3); g.closePath(); g.fill();
      }
      if (!hat('oberlippe')) return;
      g.fillStyle = col; g.beginPath();
      g.moveTo(mx, my - 3.6); g.bezierCurveTo(mx - 4 * mw * lS, my - 5.5, mx - 11 * mw * lS, my - 3.5, mx - 11.5 * mw * lS, my + 1.2);
      g.quadraticCurveTo(mx - 6 * mw * lS, my + 0.6, mx, my - 1.2);
      g.quadraticCurveTo(mx + 6 * mw * rS, my + 0.6, mx + 11.5 * mw * rS, my + 1.2);
      g.bezierCurveTo(mx + 11 * mw * rS, my - 3.5, mx + 4 * mw * rS, my - 5.5, mx, my - 3.6); g.closePath(); g.fill();
    }
  };

  // Werkzeuge & Requisiten bei Arbeitsposen (Farben aus TOOLC, Gießkanne aus drawKanne: 64-figur.js)
  const drawPoseProp = (g, cx, ty, by, c) => {
    const P = c.P, isSide = c.angle === 's', isBack = c.angle === 'b' || c.angle === 'qb';
    if (c.pose === 'water') {
      const px = isSide ? cx + 18 : cx + 26, py = ty + 32;
      if (c.tool === 'hose') {
        g.strokeStyle = TOOLC.schlauch; g.lineWidth = 4.2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(px - 2, py + 4); g.quadraticCurveTo(px - 24, py + 34, px - 52, 224); g.stroke();
        g.fillStyle = TOOLC.duese; rrect(g, px - 4, py - 2, 16, 7.5, 2.5); g.fill();
        g.fillStyle = P.water;
        for (let q = 0; q < 8; q++) { const k = (q * 6 + c.f * 5) % 48; g.beginPath(); g.arc(px + 14 + k * 0.55, py + 1 + k * 0.03 * k, 2.0 - k * 0.015, 0, Math.PI * 2); g.fill(); }
      } else {
        g.save(); g.translate(px, py); g.rotate(isSide ? 0.55 : 0.4);
        drawKanne(g, -14, -9);
        g.restore();
        g.fillStyle = P.water;
        for (let q = 0; q < 6; q++) { const k = (q * 7 + c.f * 4) % 40; g.beginPath(); g.arc(px + 28 + k * 0.25 + (q % 2) * 2, py + 2 + k * 1.15, 2.0 - k * 0.018, 0, Math.PI * 2); g.fill(); }
      }
    } else if (c.pose === 'basket' && !isBack) {
      gefaessMalen(g, c.tool || gefaessArt(), cx + (isSide ? 12 : 0), ty + 38, 1.5, [P.red, P.greenL]); // je Region ein anderes Gefäß (82g-gefaess.js)
    } else if (c.pose === 'dig') {
      const sx = cx + 27, dy = [0, 8, 4, -12][Math.floor(Math.abs(c.f)) % 4];
      g.strokeStyle = TOOLC.holz; g.lineWidth = 4.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(sx - 2, ty + 34 + dy * 0.4); g.lineTo(sx + 6, 202 + dy); g.stroke();
      g.strokeStyle = TOOLC.holzD; g.lineWidth = 4; g.beginPath(); g.moveTo(sx - 9, ty + 34 + dy * 0.4); g.lineTo(sx + 5, ty + 34 + dy * 0.4); g.stroke();
      if (c.tool === 'gabel') {
        g.strokeStyle = TOOLC.stahl; g.lineWidth = 3.5; g.beginPath(); g.moveTo(sx - 4, 202 + dy); g.lineTo(sx + 16, 202 + dy); g.stroke();
        g.lineWidth = 2.4; [-3, 2, 7, 13].forEach((ox) => { g.beginPath(); g.moveTo(sx + ox, 202 + dy); g.lineTo(sx + ox + 2, 224 + dy); g.stroke(); });
      } else {
        g.fillStyle = TOOLC.stahl; g.beginPath(); g.moveTo(sx - 4, 200 + dy); g.lineTo(sx + 16, 200 + dy); g.lineTo(sx + 15, 222 + dy); g.quadraticCurveTo(sx + 6, 228 + dy, sx - 3, 222 + dy); g.closePath(); g.fill();
      }
      g.fillStyle = P.leatherD; g.beginPath(); g.ellipse(sx + 6, 229, 18, 4.5, 0, 0, Math.PI * 2); g.fill();
    } else if (c.pose === 'rake' && c.tool === 'stake') { // Schöpfstange im Boot: langer Stab mit Beutel, zugleich zum Staken
      const o = [0, 0.5, 1, 0.5][Math.floor(Math.abs(c.f)) % 4], rx = cx + 34 + o * 10;
      g.strokeStyle = TOOLC.holz; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 4, ty - 46 + o * 14); g.lineTo(rx, 232); g.stroke();
    } else if (c.pose === 'rake') {
      const o = [0, 0.5, 1, 0.5][Math.floor(Math.abs(c.f)) % 4], rx = cx + 26 + o * 18;
      g.strokeStyle = TOOLC.holz; g.lineWidth = 3.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx + 8, ty + 32); g.lineTo(rx, 224); g.stroke();
      g.strokeStyle = TOOLC.zinken; g.lineWidth = 4; g.beginPath(); g.moveTo(rx - 13, 224); g.lineTo(rx + 13, 224); g.stroke();
      g.lineWidth = 2; for (let q = -11; q <= 11; q += 5.5) { g.beginPath(); g.moveTo(rx + q, 224); g.lineTo(rx + q - 1.5, 230); g.stroke(); }
    } else if (c.pose === 'reach' && c.tool === 'schere') {
      const [ax, ay] = steigArm(c, 1), x = cx + ax + 1, y = ty + ay - 5, o = c.f % 2 ? 2 : 6;
      g.lineCap = 'round'; g.strokeStyle = TOOLC.zinken; g.lineWidth = 3.4; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + s * o, y - 19); g.stroke(); });
      g.strokeStyle = P.red; g.lineWidth = 3.6; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x - s * o * 0.7, y + 7); g.stroke(); });
    } else if (c.pose === 'reach' && c.tool === 'pick') {
      const [ax, ay] = steigArm(c, 1), x = cx + ax + 1, y = ty + ay - 9; g.fillStyle = P.red; g.beginPath(); g.arc(x, y, 6.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = P.green; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 3, y - 10); g.stroke();
    }
  };

  // Arm von der Schulter über den Ellbogen zu einem festen Punkt (Schirmgriff, Mähergriff, Handy)
  const armTo = (g, c, sx, sy, hx, hy2, bend, far) => {
    const long = c.aLong, dx = hx - sx, dy = hy2 - sy, L = Math.hypot(dx, dy) || 1;
    const ex = sx + dx / 2 - dy / L * bend, ey = sy + dy / 2 + dx / L * bend, sl = far ? dk(c.aCol, 0.18) : c.aCol, sk = far ? dk(c.skin, 0.15) : c.skin;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const zug = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((q) => g.lineTo(...q)); g.stroke(); };
    zug([[sx, sy], [ex, ey], [hx, hy2]], long ? 12 : 9.5, long ? sl : sk);
    if (!long) zug([[sx, sy], [sx + (ex - sx) * 0.6, sy + (ey - sy) * 0.6]], 13.5, sl);
    g.fillStyle = c.top === 'winter' ? c.P.leather : sk; g.beginPath(); g.arc(hx, hy2, 5.6, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  // Auf der Leiter (Spieletest 6, 90): Hände an den Holmen vor dem Körper, Ellbogen hängen nach außen unten. Bild 0 und 2: eine Hand greift höher und das
  // andere Knie hebt sich, 1 und 3: Körper hochgedrückt. Oben (reach) hält links fest, rechts arbeitet; ohne Leiter hängt der linke Arm herunter
  const HOLM = 27, KNIE = 26;
  const steigArm = (c, sd) => { const f = Math.floor(Math.abs(c.f)) % 4;
    if (c.pose === 'basket') return ['b', 'qb', 's'].includes(c.angle) ? null : [25, 48]; // beide Hände am Gefäß
    if (c.pose === 'climb') return [HOLM, f % 2 ? (sd > 0) === (f === 1) ? -14 : 2 : (sd > 0) === (f === 0) ? -30 : 6];
    if (c.pose === 'reach') return sd > 0 ? [HOLM + 3 + (f % 2) * 3, -46 + (f % 2) * 6] : c.leiter ? [HOLM, -4] : null; return null; };
  const steigBein = (c, i) => (c.pose === 'climb' ? (Math.floor(Math.abs(c.f)) % 4 === (i ? 2 : 0) ? KNIE : 0) : 0);
  const drawSteigArm = (g, c, cx, ty, ax, sd, q) => { const hx = cx + sd * q[0], hy = ty + q[1], d = Math.hypot(hx - ax, hy - ty - 14); armTo(g, c, ax, ty + 14, hx, hy, sd * Math.sqrt(Math.max(16, 20 * 20 - d * d / 4)), false); };
  // Welche Haltung nimmt den rechten Arm für einen Griff? Punkte passen zu drawTool (64-figur.js): Schirmstock und Mähergriff
  const GRIFF = { schirm: [46.5, 90], push: [38, 136] };
  const griffArt = (c) => (['walk', 'idle', 'look', 'scrape'].includes(c.pose) ? (c.hold === 'schirm' || c.hold === 'push' ? c.hold : '') : ['phone', 'buch', 'notiz', 'werkzeug', 'ferne', 'rauch'].includes(c.pose) && c.angle !== 'b' && c.angle !== 'qb' ? c.pose : '');
  const drawGriff = (g, c, cx, ty) => {
    const k = griffArt(c); if (!k) return;
    const side = c.angle === 's', sx = side ? cx - 1 : cx + 21, sy = ty + 13;
    if (k === 'phone') {
      const hx = cx + (side ? 23 : 13), hy2 = ty + 29 + (c.f % 2);
      g.fillStyle = c.P.ink; rrect(g, hx - 4, hy2 - 16, 9.5, 17, 2); g.fill(); g.fillStyle = TOPF.meer; g.fillRect(hx - 2.6, hy2 - 14, 6.7, 12);
      armTo(g, c, sx, sy, hx, hy2, side ? 9 : -13); return;
    }
    // Gesten aus REG.gesten (Etappe F4): Buch, Notizblock, Handschere prüfen, Hand über den Augen
    if (k === 'buch' || k === 'notiz') {
      const mx = cx + (side ? 20 : 3), my = ty + 27, w = k === 'buch' ? 15 : 9, h = 15;
      g.save(); g.translate(mx, my); g.lineJoin = 'round';
      if (k === 'buch') { // aufgeschlagen, der Einband zu uns; Bild 1 blättert um
        g.fillStyle = TOPF.terrakotta; g.beginPath(); g.moveTo(-w, -h + 2); g.lineTo(0, -h + 5); g.lineTo(w, -h + 2); g.lineTo(w, 1); g.lineTo(0, 4); g.lineTo(-w, 1); g.closePath(); g.fill();
        g.fillStyle = TOPF.papier; g.beginPath(); g.moveTo(-w + 1.5, -h); g.lineTo(0, -h + 3); g.lineTo(w - 1.5, -h); g.lineTo(w - 1.5, -h + 2.2); g.lineTo(0, -h + 5.2); g.lineTo(-w + 1.5, -h + 2.2); g.closePath(); g.fill();
        if (c.f % 2) { g.beginPath(); g.moveTo(0, -h + 4); g.lineTo(6, -h - 5); g.lineTo(9, -h - 2); g.lineTo(3, -h + 4); g.closePath(); g.fill(); }
        g.strokeStyle = c.P.ink; g.lineWidth = 1; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(0, -h + 5); g.lineTo(0, 4); g.stroke();
      } else {
        g.rotate(-0.12); g.fillStyle = TOPF.bronze; rrect(g, -w, -h + 2, w * 2, h + 2, 2); g.fill(); g.fillStyle = TOPF.papier; rrect(g, -w + 1.5, -h + 4, w * 2 - 3, h - 2, 1); g.fill();
        g.strokeStyle = c.P.ink; g.globalAlpha = 0.45; g.lineWidth = 1; [0, 1, 2].forEach((i) => { g.beginPath(); g.moveTo(-w + 4, -h + 7 + i * 3.4); g.lineTo(w - 5 - i * 2, -h + 7 + i * 3.4); g.stroke(); });
      }
      g.restore();
      if (k === 'buch') { armTo(g, c, sx, sy, mx + w - 1, my - 2, side ? 8 : -9); return; }
      const px = mx + 5 + (c.f % 2) * 3, py = my - 5; g.strokeStyle = TOPF.ocker; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 3, py - 2); g.lineTo(px + 5, py - 10); g.stroke();
      armTo(g, c, sx, sy, px + 3, py - 1, side ? 8 : -10); return;
    }
    if (k === 'werkzeug') { // Handschere vor den Augen drehen
      const hx = cx + (side ? 25 : 17), hy2 = ty + 17, a = c.f % 2 ? 0.5 : -0.1;
      g.save(); g.translate(hx, hy2); g.rotate(a); g.lineCap = 'round'; g.strokeStyle = TOPF.terrakotta; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-3, 7); g.lineTo(0, -3); g.moveTo(4, 7); g.lineTo(0, -3); g.stroke();
      g.strokeStyle = TOPF.schiefer; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -4); g.lineTo(-3, -15); g.moveTo(0, -4); g.lineTo(4, -14); g.stroke(); g.restore();
      armTo(g, c, sx, sy, hx, hy2 + 3, side ? 9 : -12); return;
    }
    if (k === 'rauch') { // Bild 0 Hand unten, 1 am Mund mit heller Glut, 2 und 3 Hand unten, Rauch steigt auf
      const oben = c.f === 1, mx = cx + (side ? 27 : 10), my = ty - 9, hx = oben ? mx + 9 : cx + (side ? 20 : 31), hy2 = oben ? my + 5 : ty + 38, rohr = c.tool === 'rohr', joint = c.tool === 'joint';
      const [x0, y0, x1, y1] = oben ? [mx, my, mx + (rohr ? 22 : 14), my - 2] : [hx + 1, hy2 + 2, hx + (rohr ? 20 : 13), hy2 - 3];
      armTo(g, c, sx, sy, hx, hy2, oben ? (side ? 13 : 14) : 7);
      g.save(); g.lineCap = 'round'; g.strokeStyle = rohr ? TOPF.bronze : TOPF.schnee; g.lineWidth = rohr ? 4 : joint ? 3.8 : 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      if (!rohr && !joint) { g.strokeStyle = TOPF.lehm; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * 0.3, y0 + (y1 - y0) * 0.3); g.stroke(); }
      g.fillStyle = oben ? TOPF.zinnober : TOPF.terrakotta; g.beginPath(); g.arc(x1 + 1, y1, oben ? 2.6 : 2, 0, 7); g.fill();
      g.fillStyle = TOPF.schnee; const wolke = (x, y, r, a) => { g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      wolke(x1 + 3, y1 - 9, 2.4, 0.6); wolke(x1 + 1, y1 - 16, 3, 0.4); if (c.f > 1) { const w = c.f - 2; wolke(mx + 11 + w * 7, my - 3 - w * 6, 5 + w * 2, 0.7 - w * 0.2); wolke(mx + 20 + w * 8, my - 8 - w * 7, 6.5 + w * 2, 0.5 - w * 0.2); }
      g.restore(); return;
    }
    if (k === 'ferne') { // flache Hand als Schirm an der Stirn, Ellbogen außen
      const hx = cx + (side ? 21 : 25), hy2 = ty - 27 + (c.f % 2) * 0.6;
      armTo(g, c, sx, sy, hx, hy2 + 2, side ? 12 : 13);
      g.save(); g.translate(hx - (side ? -4 : 5), hy2 - 2); g.rotate(side ? 0.08 : -0.12); g.fillStyle = dk(c.skin, 0.13); g.beginPath(); g.ellipse(0, 0, 11, 3.6, 0, 0, Math.PI * 2); g.fill(); g.restore(); return;
    }
    const [hx, hy2] = GRIFF[k];
    armTo(g, c, sx, sy, cx + hx, hy2 + (k === 'push' ? 0 : 0), k === 'push' ? 4 : 7);
  };
  // Pause: der rechte Arm führt Tasse oder Bissen vom Schoß zum Mund und zurück (Bild 0 Schoß, 1 Trinken, 2 Schoß, 3 Bissen)
  const rastArm = (c) => c.pose === 'sit' && c.angle !== 's' && c.angle !== 'b' && c.angle !== 'qb';
  const drawRast = (g, c, cx, hy, ty, by) => {
    const f = Math.floor(Math.abs(c.f)) % 4, sx = cx + 20, sy = ty + 14, ex = cx + 31, ey = ty + 33;
    const [hx, hy2] = [[cx + 12, by - 6], [cx + 10, hy + 21], [cx + 14, by - 9], [cx + 11, hy + 20]][f];
    const long = c.aLong;
    const seg = (x0, y0, x1, y1, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    seg(sx, sy, ex, ey, 12, long ? dk(c.aCol, 0.18) : c.skin); seg(ex, ey, hx + 4, hy2 + 1, 10, long ? dk(c.aCol, 0.18) : c.skin);
    if (!long) seg(sx, sy, sx + (ex - sx) * 0.4, sy + (ey - sy) * 0.4, 14.5, c.aCol); // kurzer Ärmel
    rastHand(g, hx, hy2, c.rast, f, c.skin); // Tasse und Essen: dieselbe Zeichnung wie bei der Pixel-Figur (64-figur.js)
  };

  // Badeanzug: Schultern frei, zwei Träger (von der Seite einer) und ein runder Ausschnitt; gezeichnet auf den Oberkörper
  const traeger = (g, c, cx, ty, dx) => {
    const w = dx ? 23 : 13; g.fillStyle = c.skin; g.beginPath(); g.moveTo(cx - w + (dx ? 6 : 2), ty - 0.5); g.lineTo(cx + w - (dx ? 6 : 2), ty - 0.5); g.quadraticCurveTo(cx + w + 1, ty + 3, cx + w + 1, ty + 15); g.quadraticCurveTo(cx, ty + 19, cx - w - 1, ty + 15); g.quadraticCurveTo(cx - w - 1, ty + 3, cx - w + (dx ? 6 : 2), ty - 0.5); g.closePath(); g.fill();
    g.fillStyle = c.topCol; (dx ? [-dx, dx] : [0]).forEach((x) => g.fillRect(cx + x - 2.6, ty - 0.5, 5.2, 19));
  };
  // Zweiteiler: sportliches Oberteil mit Trägern; Slip: Unterteil von Badeanzug und Zweiteiler; Punkte auf der Badehose
  const badeTop = (g, c, cx, ty, dx) => {
    const w = dx ? 24 : 18, D = dk(c.badeCol, 0.2); g.fillStyle = c.badeCol; (dx ? [-dx, dx] : [0]).forEach((x) => g.fillRect(cx + x - 2.6, ty - 0.5, 5.2, 14));
    g.beginPath(); g.moveTo(cx - w, ty + 12); g.quadraticCurveTo(cx, ty + 16, cx + w, ty + 12); g.lineTo(cx + w, ty + 26); g.quadraticCurveTo(cx, ty + 29, cx - w, ty + 26); g.closePath(); g.fill();
    g.strokeStyle = D; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - w, ty + 24); g.quadraticCurveTo(cx, ty + 27, cx + w, ty + 24); g.stroke();
  };
  const badeSlip = (g, c, cx, by) => {
    g.fillStyle = c.bottomCol; g.beginPath(); g.moveTo(cx - 23, by - 2); g.lineTo(cx + 23, by - 2); g.lineTo(cx + 23.5, by + 7); g.quadraticCurveTo(cx + 9, by + 11, cx + 5, by + 19); g.quadraticCurveTo(cx, by + 21, cx - 5, by + 19); g.quadraticCurveTo(cx - 9, by + 11, cx - 23.5, by + 7); g.closePath(); g.fill();
    if (c.top === 'zweiteiler') { g.fillStyle = dk(c.bottomCol, 0.2); rrect(g, cx - 23, by - 2, 46, 3, 1.4); g.fill(); }
  };
  const badePunkte = (g, c, L, x, y) => { g.fillStyle = c.P.cream; L.forEach(([a, b]) => { g.beginPath(); g.arc(x + a, y + b, 1.9, 0, 7); g.fill(); }); };
  const schlagBein = (g, x, y0, fy, w) => { const k = y0 + (fy - y0) * 0.5; g.beginPath(); g.moveTo(x - w, y0); g.lineTo(x + w, y0); g.quadraticCurveTo(x + w * 0.7, k, x + w + 5, fy - 5); g.quadraticCurveTo(x, fy - 1.5, x - w - 5, fy - 5); g.quadraticCurveTo(x - w * 0.7, k, x - w, y0); g.closePath(); g.fill(); };
  // Bein im Sitzen: Hüfte -> Knie -> Knöchel. Hosenbein, Shorts (bis kurz vors Knie) und Rock (deckt nur den Schenkel) unterscheiden sich im Stoff.
  const sitzBein = (g, c, hx, hy, kx, ky, ax, fy, far, dir) => {
    const kurz = c.bottom === 'shorts' || c.bottom === 'rock', stoff = far ? dk(c.bottomCol, 0.25) : c.bottomCol, haut = far ? dk(c.skin, 0.15) : c.skin;
    const zug = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((q) => g.lineTo(...q)); g.stroke(); };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    zug([[hx, hy], [kx, ky], [ax, fy - 10]], 13, kurz ? haut : stoff);
    if (c.bade === 'slip') zug([[hx, hy], [kx, ky]], 16, haut); else if (kurz) zug([[hx, hy], [hx + (kx - hx) * 0.8, hy + (ky - hy) * 0.8]], 18, stoff); else zug([[hx, hy], [kx, ky + 1]], 17.5, stoff);
    if (!kurz && c.boots !== 'gummi') { g.fillStyle = far ? dk(c.bottomCol, 0.14) : lt(c.bottomCol, 0.26); rrect(g, ax - 8, fy - 15, 16, 5.2, 2); g.fill(); }
    g.restore(); drawFoot(g, ax, fy, dir || 1, far, c);
  };

  // ---------- Zweite Schicht: Weste, Jacke, Mantel offen über dem Oberteil (Katalog PUP_KAT.over) ----------
  const drawUeber = (g, c, cx, ty, by, isSide, isBack) => {
    const U = PUP_KAT.over.get(c.over); if (!U || c.over === 'keins') return;
    const col = c.overCol, D = dk(col, 0.2), L = lt(col, 0.2), tief = c.pose === 'sit' ? 9 : c.pose === 'kneel' ? 16 : 40, hem = by + Math.min(U.saum, tief), lang = hem > by + 18;
    const band = U.band === 'hell' ? lt(col, 0.6) : D, bw = U.band === 'breit' ? 5.5 : U.band ? 3 : 1.5, tw = 22.5, sch = U.long ? 1.4 : -2.2, unten = tw + (lang ? 7 : U.weit ? 4 : 1.5);
    const zug = (w, st, pts) => { g.strokeStyle = st; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.quadraticCurveTo(...p)); g.stroke(); };
    const tasche = (x, y, w, h) => { g.fillStyle = L; g.strokeStyle = D; g.lineWidth = 1; rrect(g, x, y, w, h, 1.8); g.fill(); g.stroke(); };
    g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
    if (U.traeger) { // Hosenträger: zwei Bänder mit Messingklemmen, hinten gekreuzt
      const clip = (x, y) => { g.fillStyle = P.brass; rrect(g, x - 3.2, y - 2.6, 6.4, 5.2, 1.2); g.fill(); };
      if (isSide) {
        g.strokeStyle = col; g.lineWidth = 4.6;
        g.beginPath(); g.moveTo(cx + 1, ty + 1); g.lineTo(cx + 3, by + 1); g.stroke();
        clip(cx + 3, by + 1);
      } else {
        g.strokeStyle = col; g.lineWidth = 4.8;
        if (isBack) {
          g.beginPath(); g.moveTo(cx - 11, ty + 1); g.lineTo(cx + 10, by + 1); g.moveTo(cx + 11, ty + 1); g.lineTo(cx - 10, by + 1); g.stroke();
          clip(cx - 10, by + 1); clip(cx + 10, by + 1);
        } else {
          const sx = c.angle === 'q' ? [-10, 9] : [-12, 12];
          sx.forEach((ox) => { g.beginPath(); g.moveTo(cx + ox * 0.9, ty + 1); g.lineTo(cx + ox, by + 1); g.stroke(); clip(cx + ox, by + 1); });
        }
      }
      g.restore(); return;
    }
    if (U.zu) { // geschlossenes Hemd oder über der Schulter geknoteter Umhang, unten zwei bunte Borten
      const schr = U.zu === 'schraeg', T = STYLE.topf, wL = isSide ? 17 : tw + sch, wu = isSide ? 19 : unten + 2, tief2 = schr && !isBack ? 12 : 0;
      const kante = (q) => [[cx - wu, hem - q], [cx, hem + 4 - q, cx + wu, hem - q - tief2]]; const pfad = () => { g.beginPath(); g.moveTo(cx - (isSide ? 9 : 13), ty); if (schr && !isBack) g.quadraticCurveTo(cx, ty + 9, cx + (isSide ? 7 : 13), ty); else g.quadraticCurveTo(cx, ty + 5, cx + (isSide ? 7 : 13), ty); g.quadraticCurveTo(cx + wL, ty + 1, cx + wL, ty + 18); g.lineTo(cx + wu, hem - tief2); g.quadraticCurveTo(cx, hem + 4, cx - wu, hem); g.lineTo(cx - wL, ty + 18); g.quadraticCurveTo(cx - wL, ty + 1, cx - (isSide ? 9 : 13), ty); g.closePath(); };
      g.fillStyle = col; pfad(); g.fill(); pfad(); g.clip(); const b1 = palSnap(col === palSnap(T.zinnober) ? T.ocker : T.zinnober), b2 = palSnap(col === palSnap(T.meer) ? T.papier : T.meer); zug(5, b1, kante(3)); zug(2.4, b2, kante(8.5));
      if (schr) { zug(1.2, D, [[cx + 9, ty + 4], [cx - 2, ty + 20, cx - 12, hem - 9]]); g.fillStyle = b1; g.beginPath(); g.ellipse(cx + (isSide ? 4 : 11), ty + 4, 5, 3.6, -0.4, 0, Math.PI * 2); g.fill(); }
      else if (c.over === 'schuerze' && !isBack) {
        g.fillStyle = D; rrect(g, cx - wu + 1, by - 2, wu * 2 - 2, 4.2, 2); g.fill();
        if (!isSide) {
          const ox = c.angle === 'q' ? 2.2 : 0;
          tasche(cx - 14.5 + ox, by + 5, 10.5, 10);
          tasche(cx + 4 + ox * 0.7, by + 5, 10.5, 10);
          g.save(); g.translate(cx + 10.5 + ox * 0.7, by + 4.5); g.rotate(0.22);
          g.fillStyle = T.holz; rrect(g, -2.1, -6.5, 4.2, 8.5, 1.5); g.fill();
          g.restore();
        }
      }
      else if (!isBack) { zug(3, b1, [[cx - 13, ty + 0.5], [cx, ty + 7, cx + 13, ty + 0.5]]); g.fillStyle = b2; rrect(g, cx - 4, ty + 8, 8, 9, 1); g.fill(); }
      g.restore(); return;
    }
    if (isSide) {
      const vorn = [[cx + 7, ty + 1], [cx + 13, ty + 20, cx + 10 + (lang ? 3 : 0), hem]];
      g.fillStyle = col; g.beginPath(); g.moveTo(cx - 10, ty); g.lineTo(cx + 7, ty + 1); g.quadraticCurveTo(...vorn[1]); g.quadraticCurveTo(cx, hem + 3, cx - 16 - (lang ? 4 : U.weit ? 2 : 0), hem);
      g.quadraticCurveTo(cx - 20, ty + 22, cx - 10, ty); g.closePath(); g.fill();
      zug(bw, band, vorn); if (U.bund || U.weit) zug(2.6, D, [[cx - 16, hem - 1.5], [cx, hem + 1.5, cx + 10, hem - 1.5]]);
      if (U.kragen) { g.fillStyle = L; g.beginPath(); g.moveTo(cx - 8, ty - 1); g.lineTo(cx + 9, ty + 1); g.lineTo(cx + 10, ty + 10); g.lineTo(cx + 2, ty + 5); g.closePath(); g.fill(); }
      if (U.taschen) tasche(cx - 3, by - 12, 10, 10);
    } else if (isBack) {
      g.fillStyle = col; g.beginPath(); g.moveTo(cx - 13, ty - 0.5); g.lineTo(cx + 13, ty - 0.5); g.quadraticCurveTo(cx + tw + sch, ty + 1, cx + tw + sch, ty + 18); g.lineTo(cx + unten, hem);
      g.quadraticCurveTo(cx, hem + 4, cx - unten, hem); g.lineTo(cx - tw - sch, ty + 18); g.quadraticCurveTo(cx - tw - sch, ty + 1, cx - 13, ty - 0.5); g.closePath(); g.fill();
      if (U.kragen) { g.fillStyle = L; rrect(g, cx - 13, ty - 1, 26, 6, 2.5); g.fill(); } else if (U.band) zug(bw, band, [[cx - 12, ty + 1], [cx, ty + 5, cx + 12, ty + 1]]);
      if (U.bund) zug(3, D, [[cx - unten + 1, hem - 1.5], [cx, hem + 2.5, cx + unten - 1, hem - 1.5]]);
      if (lang) zug(1.3, D, [[cx, by + 2], [cx, by + 8, cx, hem + 1]]);
    } else {
      const ox = c.angle === 'q' ? 2.5 : 0;
      [-1, 1].forEach((s) => {
        const auf = [[cx + s * 8.5, ty], [cx + ox + s * 7, ty + 18, cx + ox + s * (lang ? 10 : 8.5), hem + 1.5]];
        g.fillStyle = col; g.beginPath(); g.moveTo(cx + s * 8.5, ty - 0.5); g.quadraticCurveTo(cx + s * (tw + sch), ty + 0.5, cx + s * (tw + sch), ty + 18); g.lineTo(cx + s * unten, hem);
        g.quadraticCurveTo(cx + s * 16, hem + 2.5, ...auf[1].slice(2)); g.quadraticCurveTo(auf[1][0], auf[1][1], ...auf[0]); g.closePath(); g.fill();
        if (U.bund) zug(3, D, [[cx + s * (unten - 1), hem - 1], [cx + s * 16, hem + 1.2, auf[1][2], hem]]);
        zug(bw, band, auf);
        if (U.kragen) { g.fillStyle = L; g.strokeStyle = D; g.lineWidth = 0.8; g.beginPath(); g.moveTo(cx + s * 7, ty - 1); g.lineTo(cx + s * 15, ty + 1.5); g.lineTo(cx + s * 13.5, ty + 14); g.lineTo(cx + ox * 0.5 + s * 7.6, ty + 9); g.closePath(); g.fill(); g.stroke(); }
        if (U.knoepfe && s > 0) [14, 24, 34].forEach((y) => { g.fillStyle = c.P.leather; g.beginPath(); g.arc(cx + ox + 10.6, ty + y, 1.5, 0, Math.PI * 2); g.fill(); });
        if (U.taschen) tasche(s < 0 ? cx - 20.5 + ox * 0.7 : cx + 11.5 + ox * 0.5, lang ? by + 1 : by - 13, 9, lang ? 10 : 9);
      });
      if (U.taschen > 2) tasche(cx - 19.5 + ox * 0.7, ty + 17, 8.5, 7.5);
    }
    g.restore();
  };

  // Sommersprossen vom Mund aus: [rechts, unten, Größe]; v von vorn, s im Profil
  const SPR = { v: [[-15, -9], [-12, -6, 1], [-9, -8], [-12, -11, 0.7], [-7, -5, 0.7], [-16, -4, 0.7], [-3.6, -8.6, 0.8], [0.4, -11, 0.8], [3.4, -9, 0.7], [7, -5, 0.7], [9, -8], [12, -6, 1], [15, -9], [12, -11, 0.7], [16, -4, 0.7], [-11, 0, 0.7], [11, 0.4, 0.7], [-5, 6, 0.7], [4, 7, 0.7], [-11, -26, 0.8], [-5, -28, 0.7], [1, -25.5, 0.8], [7, -27.5, 0.7], [12, -25, 0.8]],
    s: [[-3, -8], [-6, -6, 1], [-9, -8], [-12, -6, 0.7], [-7, -10, 0.7], [-4, -4, 0.7], [-10, -3, 0.7], [-14, -9, 0.7], [-6, 5, 0.7], [-3, -25, 0.8], [-8, -27, 0.7], [-12, -24, 0.8]] };
  // ---------- Gesichter (Katalog PUP_KAT.face, R2-1.2): ersetzen Auge, Braue, Nase und Mund des Grundgesichts ----------
  // Falten an Augen und Mund: ein eigener Schalter, passt zu jedem Gesicht
  const drawFalten = (g, c, F) => {
    const side = c.angle === 's', q = c.angle === 'q', falte = luma(c.skin) < 0.25 ? lt(c.skin, 0.16) : dk(c.skin, 0.3), [mx, my] = F.mouth, mw = F.mw;
    const zug = (a, b, e) => { g.strokeStyle = falte; g.lineWidth = 0.9; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...e); g.stroke(); };
    g.save(); g.lineCap = 'round';
    F.eyes.forEach(([ex, ey], i) => { const s = side ? -1 : F.eyes.length > 1 ? (i ? 1 : -1) : 1, e = side ? 0.7 : q && i ? 0.88 : 1; [[-1.2, -1.6], [0.8, 1.9]].forEach(([y0, y1]) => zug([ex + s * 5.1 * e, ey + y0], [ex + s * 6.3 * e, ey + (y0 + y1) / 2], [ex + s * 7.3 * e, ey + y1])); });
    if (!side) [-1, 1].forEach((s) => { if (!(q && s > 0)) zug([mx + s * 6.2 * mw, my - 4.6], [mx + s * 8.6 * mw, my - 2], [mx + s * 7.6 * mw, my + 1.2]); });
    g.restore();
  };
  const drawGesicht = (g, c, F) => {
    const k = c.face, side = c.angle === 's', q = c.angle === 'q', dunkel = luma(c.skin) < 0.25, ink = dunkel ? TOPF.tinte : c.P.ink, lin = ink, haar = c.hairCol, tief = side ? 0.45 : 1;
    const [mx, my] = F.mouth, mw = F.mw, nx = side ? 0 : q ? 109.8 : 99.6;
    const zug = (w, st, a, b, e) => { g.strokeStyle = st; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...e); g.stroke(); };
    const wo = (i) => (F.eyes.length > 1 ? (i ? 1 : -1) : 1); // außen links, außen rechts
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    F.eyes.forEach(([ex, ey], i) => {
      const s = wo(i), e = side ? 0.7 : q && i ? 0.88 : 1;
      if (c.expr === 'neutral' || c.expr === 'focused') {
        const oval = (rx, ry, y0 = 0) => { if (dunkel || k === 'wach') { g.fillStyle = dunkel ? lt(c.skin, 0.55) : TOPF.papier; g.beginPath(); g.ellipse(ex, ey + y0, (rx + 1.3) * e, ry + 0.7, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = ink; g.beginPath(); g.ellipse(ex + (side ? 0.6 : 0), ey + y0, rx * e, ry, 0, 0, Math.PI * 2); g.fill(); };
        if (k === 'wach') { oval(2.3, 3.0); g.fillStyle = TOPF.papier; g.beginPath(); g.arc(ex + 0.9 * e, ey - 1.1, 0.8, 0, Math.PI * 2); g.fill(); zug(1.1, lin, [ex - 3.7 * e, ey - 2], [ex, ey - 5.4], [ex + 3.7 * e, ey - 2]); }
        else if (k === 'sanft') { oval(2.0, 1.8, 0.5); zug(1.5, lin, [ex - 3.7 * e, ey + (s < 0 ? -0.6 : 0.6)], [ex, ey - 2.9], [ex + 3.7 * e, ey + (s < 0 ? 0.6 : -0.6)]); }
        else if (k === 'markant') { oval(1.7, 2.0, 0.3); zug(1.2, lin, [ex - 3.2 * e, ey - 1.9], [ex, ey - 2.7], [ex + 3.2 * e, ey - 1.9]); }
        else if (k === 'reif') { oval(1.7, 2.0, 0.2); }
        else { oval(2.1, 2.5); zug(1.5, lin, [ex - 3.5 * e, ey - 1.1], [ex, ey - 4.2], [ex + 3.5 * e, ey - 1.1]); if (!side) zug(1.1, lin, [ex + s * 3.2 * e, ey - 1.4], [ex + s * 4.2 * e, ey - 1.8], [ex + s * 4.9 * e, ey - 2.9]); }
      }
      if (c.expr !== 'focused') {
        const w = k === 'markant' ? 3 : k === 'wach' ? 1.2 : k === 'reif' ? 2 : 1.6, h = k === 'wach' ? 8.4 : k === 'markant' ? 5.4 : 6.8, bogen = k === 'markant' ? 0.6 : k === 'wach' ? 2.6 : k === 'reif' ? 2.4 : 1.5, ab = k === 'reif' ? 1.1 : k === 'markant' ? -0.4 : 0.2;
        zug(w, haar, [ex - 4.3 * e, ey - h + (s < 0 ? ab : 0)], [ex, ey - h - bogen], [ex + 4.3 * e, ey - h + (s > 0 ? ab : 0)]);
      }
    });
    if (!side) { // Nase; im Profil steckt sie im Umriss
      if (k === 'markant') zug(1.6, lin, [nx + 0.4, 85.4], [nx + (q ? 4.4 : -3.8), 92.2], [nx + (q ? -0.6 : 1.8), 92.6]);
      else if (k === 'voll') { zug(1.4, lin, [nx - 3.4, 91.2], [nx, 94.4], [nx + 3.4, 91.2]); }
      else if (k === 'wach') zug(1.3, lin, [nx - 1.3, 90.6], [nx, 92.2], [nx + 1.3, 90.6]);
      else zug(1.3, lin, [nx + 0.3, k === 'reif' ? 86.6 : 88.4], [nx + (q ? 3 : -2.6), 91.8], [nx + (q ? -0.4 : 1.4), 92.2]);
    }
    if ((c.expr === 'neutral' || c.expr === 'blink') && c.beard !== 'vollbart') {
      if (k === 'voll') { const r = dk(c.P.cheek, dunkel ? 0.32 : 0.22); g.fillStyle = r; g.beginPath(); g.moveTo(mx - 5 * mw, my); g.quadraticCurveTo(mx - 2 * mw, my - 3.2, mx, my - 1.6); g.quadraticCurveTo(mx + 2 * mw, my - 3.2, mx + 5 * mw, my); g.quadraticCurveTo(mx, my + 5.2, mx - 5 * mw, my); g.closePath(); g.fill(); zug(0.9, lin, [mx - 4.4 * mw, my], [mx, my + 1], [mx + 4.4 * mw, my]); }
      else if (k === 'markant') zug(1.6, lin, [mx - 5.4 * mw, my + 0.2], [mx, my + 1.2], [mx + 5.4 * mw, my - 0.6]);
      else if (k === 'reif') zug(1.5, lin, [mx - 5.4 * mw, my - 1.2], [mx, my - 1.2 + 4.8 * tief], [mx + 5.4 * mw, my - 1.2]);
      else if (k === 'wach') zug(1.4, lin, [mx - 3.4 * mw, my - 0.4], [mx, my - 0.4 + 3 * tief], [mx + 3.4 * mw, my - 0.4]);
      else zug(1.4, lin, [mx - 4.6 * mw, my - 0.4], [mx, my - 0.4 + 2.4 * tief], [mx + 4.6 * mw, my - 0.4]);
    }
    g.restore();
  };

  // ---------- Hauptzeichner im 200×240-Raum (alle 5 Ansichten f, q, s, qb, b) ----------
  const drawFigure = (g, c) => {
    const P = c.P, ang = c.angle, isSide = ang === 's', isQ = ang === 'q', isQb = ang === 'qb', isBack = ang === 'b' || isQb;
    const B = PUP_FORMEN.V[ang] || PUP_FORMEN.V.f;
    const F = PUP_FORMEN.F[ang] || null;
    const dy = c.bob + c.kneel;
    const cx = 100, hy = 83 + dy, ty = 106 + dy, by = 151 + dy, syBot = 187 + dy, fy = 226;
    const hairD = dk(c.hairCol, 0.34), hairL = lt(c.hairCol, 0.18), topD = dk(c.topCol, 0.18), topL = lt(c.topCol, 0.18);
    const botD = dk(c.bottomCol, 0.25), botL = lt(c.bottomCol, 0.26), skinD = dk(c.skin, 0.15);
    const fullHat = !!(PUP_KAT.hat.get(c.hat) && PUP_KAT.hat.get(c.hat).full);
    const isLong = c.aLong, aD = dk(c.aCol, 0.18);
    const hairMap = { B: c.hairCol, Bd: hairD, Bl: hairL, S: c.skin, Sd: skinD };
    const headMap = { S: c.skin, Sd: skinD, Bl: skinD, B: c.hairCol, P: P.cheek, K: P.ink };

    // 1. Haar hinten (inkl. Dutt, glatte Bézier-Formen mit sauberem Hut-Clip)
    g.save(); g.translate(0, dy);
    const hood = c.hat === 'kapuze';
    if (c.hair === 'dutt' && !fullHat) drawBezList(g, B.bun, hairMap);
    if (c.hair !== 'glatze' && !hood) { // unter der Kapuze steckt das hintere Haar in der Jacke
      g.save();
      if (fullHat) hutClip(g, cx, c);
      if (c.hair === 'afro') afroWolke(g, c, cx, hairD);
      else if (c.hair === 'locken' || c.hair === 'silberlocken') {
        g.fillStyle = hairD;
        (LOCKEN_BACK[ang] || LOCKEN_BACK.f).forEach(([ox, oy, rr]) => { g.beginPath(); g.arc(cx + ox, 83 + oy, rr, 0, Math.PI * 2); g.fill(); });
      } else if (c.hair === 'locs') {
        g.fillStyle = hairD;
        const xs = isSide ? [-24, -18, -12, -6] : [-23, -15, -7, 1, 9, 17, 23];
        xs.forEach((ox, i) => {
          const sw = c.stride * 1.4, len = 34 + (i % 3) * 7;
          rrect(g, cx + ox - 3.2 + sw * 0.4, 78, 6.4, len, 3.2); g.fill();
        });
      } else if (c.hair === 'wellenbob') {
        g.fillStyle = isBack ? c.hairCol : hairD;
        if (isSide) {
          g.beginPath(); g.moveTo(cx - 6, 66); g.bezierCurveTo(cx - 30, 74, cx - 31, 106, cx - 20, 118);
          g.quadraticCurveTo(cx - 8, 113, cx + 2, 112); g.closePath(); g.fill();
        } else {
          const ox = isQ ? -2 : isQb ? 2 : 0;
          g.beginPath(); g.moveTo(cx - 26 + ox, 75); g.bezierCurveTo(cx - 32 + ox, 95, cx - 29 + ox, 113, cx - 20 + ox, 117);
          g.quadraticCurveTo(cx - 10 + ox, 112, cx + ox, 118); g.quadraticCurveTo(cx + 10 + ox, 112, cx + 20 + ox, 117);
          g.bezierCurveTo(cx + 29 + ox, 113, cx + 32 + ox, 95, cx + 26 + ox, 75); g.closePath(); g.fill();
        }
      } else if (c.hair === 'lang') {
        g.fillStyle = isBack ? c.hairCol : hairD;
        if (isSide) {
          g.beginPath(); g.moveTo(cx - 10, 68); g.bezierCurveTo(cx - 28, 72, cx - 32, 104, cx - 26, 140);
          g.quadraticCurveTo(cx - 15, 134, cx - 5, 141); g.bezierCurveTo(cx + 1, 122, cx + 2, 96, cx - 6, 74); g.closePath(); g.fill();
        } else {
          const ox = isQ ? -2.5 : isQb ? 2.5 : 0;
          g.beginPath(); if (isBack) g.arc(cx + ox, 78, 24.5, 0, Math.PI, true); g.moveTo(cx - 24 + ox, 75); g.bezierCurveTo(cx - 31 + ox, 99, cx - 30 + ox, 127, cx - 24 + ox, 141);
          g.quadraticCurveTo(cx - 14 + ox, 134, cx - 9 + ox, 143); g.quadraticCurveTo(cx + ox, 135, cx + 9 + ox, 143);
          g.quadraticCurveTo(cx + 14 + ox, 134, cx + 24 + ox, 141); g.bezierCurveTo(cx + 30 + ox, 127, cx + 31 + ox, 99, cx + 24 + ox, 75); g.closePath(); g.fill();
        }
      } else if (c.hair === 'pony') {
        // Pagenkopf / Bob-Hinterteil
        g.fillStyle = isBack ? c.hairCol : hairD;
        if (isSide) {
          g.beginPath(); g.moveTo(cx - 6, 66); g.bezierCurveTo(cx - 28, 72, cx - 29, 102, cx - 22, 114);
          g.quadraticCurveTo(cx - 10, 116, cx + 2, 108); g.closePath(); g.fill();
        } else {
          const ox = isQ ? -2 : isQb ? 2 : 0;
          g.beginPath(); g.moveTo(cx - 26 + ox, 74); g.bezierCurveTo(cx - 30 + ox, 96, cx - 28 + ox, 110, cx - 21 + ox, 113);
          g.quadraticCurveTo(cx + ox, 117, cx + 21 + ox, 113); g.bezierCurveTo(cx + 28 + ox, 110, cx + 30 + ox, 96, cx + 26 + ox, 74); g.closePath(); g.fill();
        }
      } else if (c.hair === 'pferdeschwanz') {
        if (!isBack) drawHighPonytail(g, cx, 83, c, hairD, false, isSide, isQ, isQb, fullHat);
      } else if (c.hair !== 'kurz' && c.hair !== 'scheitel' && !isBack) {
        drawBezList(g, B.hairB, hairMap);
      }
      if (c.hair === 'zopf' && !isBack) drawBraid(g, (isSide ? cx - 18 : isQ ? cx - 23 : cx - 21) + c.stride * 1.8, 98, c.hairCol, hairD, 4, 0.92, P.red);
      if (c.hair === 'seitenzopf' && !isBack) drawBraid(g, (isSide ? cx + 4 : isQ ? cx + 17 : cx + 18) + c.stride * 1.9, 98, c.hairCol, hairD, 4, 0.9, P.yellow);
      g.restore();
    }
    g.restore();

    // 2. Körper (Seitenprofil vs. Vorn/3/4/Hinten)
    if (isSide) {
      // Hinterer Arm beim Gehen
      if (Math.abs(c.armSwing) > 0.08) {
        g.save(); g.translate(cx + 1, ty + 11); g.rotate(-c.armSwing * 0.7);
        g.fillStyle = isLong ? aD : skinD; rrect(g, -4.5, 0, 9, 36, 4.5); g.fill();
        g.fillStyle = c.top === 'winter' ? dk(P.leather, 0.2) : skinD; g.beginPath(); g.ellipse(0, 38, 4.8, 5.6, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      // Beine & Sandalen/Stiefel im Seitenprofil
      const fx0 = cx - 3 - c.stride * 11, fx1 = cx + 3 + c.stride * 11;
      const drawSideLeg = (lx, far) => {
        if (c.pose === 'kneel' || c.pose === 'sit') {
          g.fillStyle = c.bottom === 'shorts' || c.bottom === 'rock' ? (far ? skinD : c.skin) : (far ? botD : c.bottomCol);
          rrect(g, lx - 6, by + 20, 22, 14, 6); g.fill();
          drawFoot(g, lx + 12, fy, 1, far, c);
        } else {
          if (c.bottom === 'shorts' || c.bottom === 'rock') {
            const bo = c.bade === 'slip' ? by + 8 : syBot - 5; g.fillStyle = far ? skinD : c.skin; rrect(g, lx - 6.5 - (c.bade === 'slip' ? 1.5 : 0), bo, c.bade === 'slip' ? 16 : 13, Math.max(10, fy - bo), 5.5); g.fill();
          } else {
            g.fillStyle = far ? botD : c.bottomCol; if (c.bottom === 'schlag') schlagBein(g, lx, by + 8, fy, 8); else { rrect(g, lx - 8.5, by + 8, 17, Math.max(12, fy - by - 12), 5.5); g.fill(); }
            if (c.bottom !== 'schlag' && c.boots !== 'gummi') { g.fillStyle = far ? dk(c.bottomCol, 0.14) : botL; rrect(g, lx - 9, fy - 14, 18, 5.5, 2); g.fill(); }
          }
          drawFoot(g, lx, fy + (far ? -1 : 1), 1, far, c);
        }
      };
      if (c.pose === 'sit') { const kn = c.kneel > 40 ? -24 : 0; sitzBein(g, c, cx - 6, by + 8, cx + 25, by + 11 + kn, cx + (kn ? 38 : 25), fy - 1, true); sitzBein(g, c, cx - 4, by + 9, cx + 31, by + 13 + kn, cx + (kn ? 45 : 31), fy + 1, false); }
      else { drawSideLeg(fx0, true); drawSideLeg(fx1, false); }
      // Hose/Rock Seitenblock
      if (c.pose === 'sit') { g.fillStyle = c.bottomCol; rrect(g, cx - 16, by - 2, 30, 20, 8); g.fill(); }
      else if (c.bade === 'slip') { g.fillStyle = c.bottomCol; g.beginPath(); g.moveTo(cx - 15, by - 2); g.lineTo(cx + 15, by - 2); g.lineTo(cx + 14, by + 9); g.quadraticCurveTo(cx + 4, by + 13, cx - 3, by + 19); g.quadraticCurveTo(cx - 15, by + 19, cx - 16, by + 8); g.closePath(); g.fill(); }
      else if (c.bottom === 'shorts') {
        g.fillStyle = c.bottomCol; rrect(g, cx - 14.5, by, 29, 36, 5); g.fill();
        if (c.bade) { badePunkte(g, c, [[-9, 12], [0, 17], [9, 12], [-6, 23], [6, 23]], cx, by); rrect(g, cx - 14.5, by, 29, 5, 2); g.fill(); rrect(g, cx - 15, syBot - 4, 30, 3.4, 1.6); g.fill(); }
        else { g.fillStyle = botL; rrect(g, cx - 15, syBot - 7, 30, 7, 2.5); g.fill(); }
      } else if (c.bottom === 'rock') {
        g.fillStyle = c.bottomCol; g.beginPath(); g.moveTo(cx - 14, by); g.lineTo(cx + 14, by);
        g.quadraticCurveTo(cx + 26, by + 22, cx + 27, by + 39); g.quadraticCurveTo(cx, by + 44, cx - 25, by + 39);
        g.quadraticCurveTo(cx - 24, by + 22, cx - 14, by); g.closePath(); g.fill();
        g.fillStyle = botD; rrect(g, cx - 14, by, 28, 5, 2); g.fill();
      } else {
        g.fillStyle = c.bottomCol; rrect(g, cx - 14.5, by - 2, 29, 24, 6); g.fill();
      }
      // Oberkörper Profil
      g.save(); g.beginPath();
      if (c.top === 'regen' || c.top === 'winter') {
        const h = c.pose === 'sit' ? 57 : c.top === 'winter' ? 72 : 68; // im Sitzen liegt der Saum auf den Schenkeln
        g.moveTo(cx - 11, ty); g.lineTo(cx + 12, ty); g.bezierCurveTo(cx + 21, ty + 18, cx + 26, ty + 44, cx + 27, ty + h);
        g.quadraticCurveTo(cx + 1, ty + h + 5, cx - 23, ty + h); g.bezierCurveTo(cx - 23, ty + 42, cx - 19, ty + 16, cx - 11, ty);
      } else {
        g.moveTo(cx - 10, ty); g.quadraticCurveTo(cx + 2, ty - 2, cx + 11, ty + 2);
        g.bezierCurveTo(cx + 19, ty + 14, cx + 18, ty + 34, cx + 15, by + 2);
        g.quadraticCurveTo(cx, by + 5, cx - 15, by + 2);
        g.bezierCurveTo(cx - 18, ty + 34, cx - 17, ty + 14, cx - 10, ty);
      }
      g.closePath(); g.fillStyle = c.topCol; g.fill();
      g.save(); g.clip();
      if (c.top === 'regen' && c.schnitt === 'matte') halme(g, cx + 2, ty, c, 32);
      if (c.pattern === 'passe' && PASSETOP[c.top]) rundpasse(g, P, cx + 1, ty, 18);
      if ((c.top === 'tee' || c.top === 'hemd' || c.top === 'jacke') && c.pattern === 'streifen') { g.fillStyle = P.yellow; for (let y = ty + 4; y < by + 3; y += 8.2) g.fillRect(cx - 26, y, 52, 3.5); }
      else if ((c.top === 'tee' || c.top === 'hemd' || c.top === 'jacke') && c.pattern === 'karo') { g.fillStyle = 'rgba(255,250,240,0.3)'; for (let x = cx - 22; x < cx + 22; x += 10) g.fillRect(x, ty, 3.5, 52); for (let y = ty + 4; y < by + 3; y += 10) g.fillRect(cx - 26, y, 52, 3.5); }
      g.restore();
      if (c.top === 'badeanzug') traeger(g, c, cx + 1, ty, 0); else if (c.top === 'zweiteiler') badeTop(g, c, cx + 1, ty, 0);
      if (c.top === 'pulli' || c.top === 'zopfstrick') {
        g.fillStyle = topD; rrect(g, cx - 16, by - 5, 32, 8, 2.5); g.fill();
        if (c.top === 'zopfstrick') { g.strokeStyle = topL; g.lineWidth = 2.1; g.beginPath(); for (let y = ty + 6; y < by - 7; y += 8) { g.moveTo(cx + 1, y); g.quadraticCurveTo(cx + 5, y + 4, cx + 1, y + 8); } g.stroke(); }
      }
      else if (c.top === 'hemd_hoch') { g.fillStyle = topL; g.beginPath(); g.moveTo(cx + 1, ty + 1); g.lineTo(cx + 11, ty + 4); g.lineTo(cx + 8, ty + 11); g.lineTo(cx - 2, ty + 8); g.closePath(); g.fill(); }
      else if (c.top === 'jacke') {
        // Hemdjacke: Kragen & kleine Hüfttasche im Seitenprofil
        g.fillStyle = topL; g.beginPath(); g.moveTo(cx + 2, ty + 1); g.lineTo(cx + 12, ty + 4); g.lineTo(cx + 9, ty + 12); g.lineTo(cx - 1, ty + 8); g.closePath(); g.fill();
        g.fillStyle = topD; rrect(g, cx - 15, by - 3, 30, 5.5, 2); g.fill();
        g.fillStyle = topL; g.strokeStyle = topD; g.lineWidth = 1.0; rrect(g, cx + 1, by - 18, 11, 10, 2); g.fill(); g.stroke();
      }
      else if (c.top === 'winter') { g.fillStyle = P.cheek; rrect(g, cx - 16, ty - 3, 34, 13, 6); g.fill(); g.fillStyle = dk(P.cheek, 0.14); rrect(g, cx + 5, ty + 7, 9, 26, 3); g.fill(); }
      g.restore();
      if (c.bottom === 'latz' && c.top !== 'regen' && c.top !== 'winter') {
        g.fillStyle = c.bottomCol; rrect(g, cx - 7, by - 28, 23, 30, 4.5); g.fill();
        g.strokeStyle = c.bottomCol; g.lineWidth = 6.5; g.beginPath(); g.moveTo(cx - 8, ty + 2); g.lineTo(cx + 9, by - 24); g.stroke();
        g.fillStyle = P.brass; g.beginPath(); g.arc(cx + 10, by - 24, 2.6, 0, Math.PI * 2); g.fill();
      }
      if (c.belt && c.top !== 'regen' && c.top !== 'winter') drawToolBelt(g, cx, by, c);
      drawUeber(g, c, cx, ty, by, true, false);
      // Sanfter kurzer Hals
      g.fillStyle = c.skin;
      g.beginPath(); g.moveTo(cx - 6, hy + 16); g.lineTo(cx + 6, hy + 16); g.quadraticCurveTo(cx + 7, ty + 2, cx + 9, ty + 3); g.quadraticCurveTo(cx, ty + 8, cx - 8, ty + 3); g.quadraticCurveTo(cx - 7, ty + 2, cx - 6, hy + 16); g.closePath(); g.fill();
      if (c.neckScarf && c.top !== 'winter') { g.fillStyle = c.neckScarf; rrect(g, cx - 15, ty - 2, 30, 9.5, 4.5); g.fill(); }
    } else {
      // Vorn / 3/4 / Hinten: Arme
      const coatPad = (c.top === 'regen' || c.top === 'winter') ? 3.5 : 0;
      const armX = isQ ? [cx - 21 - coatPad, cx + 20 + coatPad] : isQb ? [cx - 20 - coatPad, cx + 21 + coatPad] : [cx - 22 - coatPad, cx + 22 + coatPad];
      [-1, 1].forEach((sd, idx) => {
        if (sd > 0 && (rastArm(c) || griffArt(c))) return; // Pause: dieser Arm kommt nach dem Kopf (drawRast)
        const ax = armX[idx];
        if (sd < 0 && griffArt(c) === 'push') { armTo(g, c, ax, ty + 14, cx + 33, 138, 6, true); return; }
        if (sd < 0 && ['buch', 'notiz'].includes(griffArt(c))) { armTo(g, c, ax, ty + 14, cx + (c.pose === 'buch' ? -11 : -6), ty + 26, 8, true); return; }
        const sa = steigArm(c, sd); if (sa) { drawSteigArm(g, c, cx, ty, ax, sd, sa); return; }
        const liftR = c.pose === 'stretch' ? (c.f % 2 ? -2.45 : -2.75) * sd : (c.pose === 'water' && sd > 0 ? -0.9 : (c.pose === 'basket' ? -0.45 * sd : (c.pose === 'dig' && sd > 0 ? -0.18 : c.pose === 'rake' ? -0.42 * sd : 0)));
        const swing = c.pose === 'walk' ? sd * c.stride * 0.35 : 0;
        const rot = (sd < 0 ? 0.14 : -0.14) + liftR + swing;
        g.save(); g.translate(ax, ty + 14); g.rotate(rot);
        if (isLong) {
          g.fillStyle = sd < 0 ? c.aCol : aD; if (c.over === 'hanten') rrect(g, -8.5, -2, 17, 34, 5); else rrect(g, -6.5, -2, 13, 38, 6); g.fill();
          if (c.top === 'winter') { g.fillStyle = P.leather; rrect(g, -7.2, 29, 14.4, 7, 3); g.fill(); }
          else if (c.over === 'strick' || ((c.top === 'pulli' || c.top === 'zopfstrick') && c.aCol === c.topCol)) {
            g.fillStyle = aD; rrect(g, -6.5, 30, 13, 6, 2.5); g.fill();
            if (c.top === 'zopfstrick') { g.fillStyle = P.leather; g.beginPath(); g.ellipse(0, 17, 4.4, 5.2, 0, 0, Math.PI * 2); g.fill(); }
          }
          g.fillStyle = c.top === 'winter' ? P.leather : c.skin; g.beginPath(); g.ellipse(0, 40.5, 5.2, 6, 0, 0, Math.PI * 2); g.fill();
        } else {
          const bareTop = !!(PUP_KAT.top.get(c.top) || {}).haut;
          g.fillStyle = c.skin;
          g.beginPath();
          if (bareTop) { g.arc(0, -1, 5.8, Math.PI, 0, false); g.lineTo(5.2, 11); }
          else { g.moveTo(-5.2, 11); g.lineTo(5.2, 11); }
          g.lineTo(4.8, 40);
          if (sd < 0) { g.quadraticCurveTo(7.8, 43, 6.2, 47); g.quadraticCurveTo(3.2, 47.5, 2.2, 44.5); g.quadraticCurveTo(0, 51, -4.5, 48.5); g.quadraticCurveTo(-7.5, 45, -5.2, 38); }
          else { g.quadraticCurveTo(7.5, 45, 4.5, 48.5); g.quadraticCurveTo(0, 51, -2.2, 44.5); g.quadraticCurveTo(-3.2, 47.5, -6.2, 47); g.quadraticCurveTo(-7.8, 43, -4.8, 40); }
          g.closePath(); g.fill();
        }
        g.restore();
      });

      // Beine & Füße (natürliche 3/4-Stellung in q/qb, angewinkelte Hocke/Sitz bei kneel/sit)
      const legPos = isQ ? [[-11, 2, 1], [12, -2.5, 1]] : isQb ? [[-12, -2.5, -1], [11, 2, -1]] : [[-12, 0, -1], [12, 0, 1]];
      if (c.pose === 'sit') {
        // Oberschenkel nach vorn (perspektivisch verkürzt), Knie, senkrechte Unterschenkel, Füße auf dem Boden
        // auf dem Boden: Gesäß unten, Knie angezogen
        const vx = isQ ? 11 : isQb ? 9 : 0, kn = c.kneel > 40 ? (isBack ? 4 : -15) : isBack ? 9 : 15;
        [[1, true], [-1, false]].forEach(([sd, fern]) => sitzBein(g, c, cx + sd * 10, by + 6, cx + sd * 13 + vx, by + kn - (fern && !isBack ? 2 : 0), cx + sd * 13 + vx, fy + (fern ? -2 : 1), fern && (isQ || isQb), isBack ? -1 : isQ ? 1 : sd));
        g.fillStyle = c.bottomCol; rrect(g, cx - 22, by - 3, 44, 18, 8); g.fill();
        if (c.bottom === 'rock') { g.beginPath(); g.moveTo(cx - 21, by); g.lineTo(cx + 21, by); g.lineTo(cx + 25 + vx, by + 21); g.quadraticCurveTo(cx + vx, by + 27, cx - 25 + vx, by + 21); g.closePath(); g.fill(); }
      } else if (c.pose === 'kneel') {
        g.fillStyle = c.bade === 'slip' ? c.skin : c.bottomCol;
        rrect(g, cx - 22, by - 2, 44, 34, 7); g.fill(); if (c.bade === 'slip') badeSlip(g, c, cx, by);
        g.fillStyle = c.bottom === 'shorts' || c.bottom === 'rock' ? c.skin : botD;
        rrect(g, cx - 23, by + 26, 46, 18, 8); g.fill();
        drawFoot(g, cx - 18, fy, -1, false, c);
        drawFoot(g, cx + 18, fy, 1, true, c);
      } else {
        legPos.forEach(([ox, dyFoot, fdir], i) => {
          const lx = cx + ox + (i ? c.scrape * 5 : 0), wLift = steigBein(c, i) ? -KNIE : c.pose === 'walk' ? (i ? -c.stride * 4.5 : c.stride * 4.5) : i && c.scrape ? -2 : 0;
          const far = (isQ && i === 1) || (isQb && i === 0);
          if (c.bottom === 'shorts' || c.bottom === 'rock') {
            const slip = c.bade === 'slip', bo = slip ? by + 6 : syBot - 5, bw = slip ? 11 : 7.5;
            g.fillStyle = far ? skinD : c.skin;
            g.beginPath(); g.moveTo(lx - bw, bo); g.lineTo(lx + bw, bo); g.lineTo(lx + 6, fy + dyFoot + wLift - 2); g.lineTo(lx - 6, fy + dyFoot + wLift - 2); g.closePath(); g.fill();
          }
          drawFoot(g, lx + (isQ ? 2 : isQb ? -2 : 0), fy + dyFoot + wLift, fdir, far, c);
        });
      }

      // Hose / Shorts / Rock / Latzhose
      if (c.pose === 'sit') { /* Beine sind schon gezeichnet */ } else if (c.bade === 'slip') { if (c.pose !== 'kneel') badeSlip(g, c, cx, by); } else if (c.bottom === 'shorts') {
        g.fillStyle = c.bottomCol; rrect(g, cx - 24, by, 48, 19, 5); g.fill();
        [-12.5, 12.5].forEach((ox, i) => {
          const lx = cx + ox, far = (isQ && i === 1) || (isQb && i === 0);
          g.fillStyle = far ? botD : c.bottomCol; rrect(g, lx - 12, by + 5, 24, 31, 4); g.fill();
          if (c.bade) badePunkte(g, c, [[-6, 13], [4, 18], [-5, 24], [6, 27]], lx, by);
          g.fillStyle = c.bade ? P.cream : far ? c.bottomCol : botL; rrect(g, lx - 12.5, syBot - (c.bade ? 4 : 6.5), 25, c.bade ? 3.4 : 6.5, c.bade ? 1.4 : 2.2); g.fill();
        });
        if (c.bade) { g.fillStyle = P.cream; rrect(g, cx - 23, by, 46, 5.5, 2.5); g.fill(); if (!isBack) { g.strokeStyle = P.cream; g.lineWidth = 1.8; g.beginPath(); g.moveTo(cx - 1, by + 5); g.lineTo(cx - 4, by + 14); g.moveTo(cx + 1, by + 5); g.lineTo(cx + 4, by + 13); g.stroke(); } }
      } else if (c.bottom === 'rock') {
        g.fillStyle = c.bottomCol; g.beginPath(); g.moveTo(cx - 22, by); g.lineTo(cx + 22, by);
        g.quadraticCurveTo(cx + 31, by + 20, cx + 33, by + 38); g.quadraticCurveTo(cx, by + 44, cx - 33, by + 38);
        g.quadraticCurveTo(cx - 31, by + 20, cx - 22, by); g.closePath(); g.fill();
        g.fillStyle = botD; rrect(g, cx - 22, by, 44, 5.5, 2.5); g.fill();
        g.strokeStyle = botD; g.lineWidth = 1.3; g.beginPath(); g.moveTo(cx - 9, by + 9); g.lineTo(cx - 13, by + 37); g.moveTo(cx + 9, by + 9); g.lineTo(cx + 13, by + 37); g.stroke();
      } else if (c.pose !== 'kneel' && c.pose !== 'sit') {
        [-11.5, 11.5].forEach((ox, i) => {
          const lx = cx + ox + (i ? c.scrape * 2.5 : 0), far = (isQ && i === 1) || (isQb && i === 0);
          const wLift = steigBein(c, i) ? -KNIE : c.pose === 'walk' ? (i ? -c.stride * 4.5 : c.stride * 4.5) : i && c.scrape ? -2 : 0;
          g.fillStyle = far ? botD : c.bottomCol;
          if (c.bottom === 'latz') {
            g.beginPath(); g.moveTo(lx - 11, by + 2); g.lineTo(lx + 11, by + 2); g.lineTo(lx + 11.5, by + 42);
            g.lineTo(lx + 8.5, fy - 14 + wLift + (far ? -3 : 0)); g.lineTo(lx - 8.5, fy - 14 + wLift + (far ? -3 : 0)); g.lineTo(lx - 11.5, by + 42); g.closePath(); g.fill();
            if (c.boots !== 'gummi') { g.fillStyle = far ? dk(c.bottomCol, 0.12) : botL; rrect(g, lx - 9, fy - 16 + wLift + (far ? -3 : 0), 18, 5.2, 2); g.fill(); }
          } else if (c.bottom === 'schlag') schlagBein(g, lx, by + 6, fy + wLift, 9.5);
          else {
            rrect(g, lx - 10, by + 6, 20, Math.max(12, fy - by - 16 + wLift), 5); g.fill();
            if (c.boots !== 'gummi') { g.fillStyle = far ? dk(c.bottomCol, 0.14) : botL; rrect(g, lx - 10.5, fy - 15 + wLift, 21, 5.5, 2); g.fill(); }
          }
          if (c.boots === 'gummi') { const [lox, dyFoot, fdir] = legPos[i]; drawFoot(g, cx + lox + (i ? c.scrape * 5 : 0) + (isQ ? 2 : isQb ? -2 : 0), fy + dyFoot + wLift, fdir, far, c); }
        });
        g.fillStyle = c.bottomCol; rrect(g, cx - 22, by - 2, 44, 22, 6); g.fill();
      }

      // Oberteil (weich gerundete Raglan-Schultern wie Papierpuppe)
      const tw = isQ || isQb ? 21.5 : 22.5, saum = c.pose === 'sit' ? 13 : 0; // im Sitzen liegt der Mantel auf den Schenkeln
      g.save(); g.beginPath();
      if (c.top === 'regen') {
        g.moveTo(cx - tw + 4, ty); g.lineTo(cx + tw - 4, ty);
        g.quadraticCurveTo(cx + tw + 11, ty + 38, cx + tw + 13, ty + 68 - saum);
        g.quadraticCurveTo(cx, ty + 74 - saum, cx - tw - 13, ty + 68 - saum);
        g.quadraticCurveTo(cx - tw - 11, ty + 38, cx - tw + 4, ty);
      } else if (c.top === 'winter') {
        g.moveTo(cx - tw + 3, ty); g.lineTo(cx + tw - 3, ty);
        g.quadraticCurveTo(cx + tw + 11, ty + 40, cx + tw + 11, ty + 72 - saum);
        g.quadraticCurveTo(cx, ty + 78 - saum, cx - tw - 11, ty + 72 - saum);
        g.quadraticCurveTo(cx - tw - 11, ty + 40, cx - tw + 3, ty);
      } else {
        g.moveTo(cx - tw + 9, ty); g.lineTo(cx + tw - 9, ty);
        g.bezierCurveTo(cx + tw + 1, ty + 1, cx + tw + 3, ty + 11, cx + tw + 1, ty + 20);
        g.quadraticCurveTo(cx + tw + 1, ty + 34, cx + tw - 1, by + 1);
        g.quadraticCurveTo(cx, by + 5, cx - tw + 1, by + 1);
        g.quadraticCurveTo(cx - tw - 1, ty + 34, cx - tw - 1, ty + 20);
        g.bezierCurveTo(cx - tw - 3, ty + 11, cx - tw - 1, ty + 1, cx - tw + 9, ty);
      }
      g.closePath(); g.fillStyle = c.topCol; g.fill();
      g.save(); g.clip();
      if (c.pattern === 'passe' && PASSETOP[c.top]) rundpasse(g, P, cx, ty, 24);
      if ((c.top === 'tee' || c.top === 'hemd' || c.top === 'jacke') && c.pattern === 'streifen') { g.fillStyle = P.yellow; for (let y = ty + 4.5; y < by + 3; y += 8.0) g.fillRect(cx - 35, y, 70, 3.5); }
      else if ((c.top === 'tee' || c.top === 'hemd' || c.top === 'jacke') && c.pattern === 'karo') { g.fillStyle = 'rgba(255,250,240,0.32)'; for (let x = cx - 28; x < cx + 28; x += 10) g.fillRect(x, ty, 3.6, 52); for (let y = ty + 4; y < by + 3; y += 10) g.fillRect(cx - 35, y, 70, 3.6); }
      g.restore();
      if (c.top === 'badeanzug') traeger(g, c, cx, ty, 11); else if (c.top === 'zweiteiler') badeTop(g, c, cx, ty, 11);
      else if (c.top === 'ohne') { g.strokeStyle = dk(c.skin, 0.16); g.lineWidth = 1.4; g.lineCap = 'round'; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(cx + s * tw, ty + 18); g.quadraticCurveTo(cx + s * (tw + 0.5), ty + 34, cx + s * (tw - 1.5), by - 1); g.stroke(); if (!isBack) { g.beginPath(); g.moveTo(cx + s * 4, ty + 11); g.quadraticCurveTo(cx + s * 9, ty + 9, cx + s * 14, ty + 10); g.stroke(); } }); }
      if ((c.top === 'hemd' || c.top === 'hemd_hoch') && !isBack) {
        const px = c.angle === 'q' ? 2 : 0;
        g.fillStyle = topD; g.fillRect(cx - 1.5 + px, ty + 8, 3, by - ty - 6);
        for (let y = ty + 16; y < by - 4; y += 10) { g.fillStyle = P.leather; g.beginPath(); g.arc(cx + px, y, 1.7, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = topL; g.beginPath(); g.moveTo(cx + px, ty + 8); g.lineTo(cx - 12 + px * 0.5, ty + 2); g.lineTo(cx - 8 + px * 0.5, ty + 13); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx + px, ty + 8); g.lineTo(cx + 12 + px * 0.3, ty + 2); g.lineTo(cx + 8 + px * 0.3, ty + 13); g.closePath(); g.fill();
        if (c.top === 'hemd_hoch') { g.fillStyle = topL; g.strokeStyle = topD; g.lineWidth = 1.0; rrect(g, cx + 6 + px * 0.5, ty + 19, 9.5, 8, 1.8); g.fill(); g.stroke(); }
      } else if (c.top === 'jacke') {
        // Hemdjacke: leichter Saum, offener Reverskragen, Knopfleiste & Taschen
        g.fillStyle = topD; rrect(g, cx - tw, by - 4, tw * 2, 6, 2); g.fill();
        if (!isBack) {
          const px = c.angle === 'q' ? 2 : 0;
          g.fillStyle = P.cream; g.beginPath(); g.moveTo(cx - 4 + px * 0.6, ty); g.lineTo(cx + 4 + px * 0.6, ty); g.lineTo(cx + 2 + px, ty + 16); g.lineTo(cx - 2 + px, ty + 16); g.closePath(); g.fill();
          g.fillStyle = topD; g.fillRect(cx - 2 + px, ty + 10, 4, by - ty - 9);
          for (let y = ty + 17; y < by - 4; y += 10) { g.fillStyle = P.leather; g.beginPath(); g.arc(cx + px, y, 1.85, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = topL; g.beginPath(); g.moveTo(cx - 2 + px, ty + 10); g.lineTo(cx - 13 + px * 0.4, ty + 2); g.lineTo(cx - 10 + px * 0.4, ty + 15); g.closePath(); g.fill();
          g.beginPath(); g.moveTo(cx + 2 + px, ty + 10); g.lineTo(cx + 13 + px * 0.2, ty + 2); g.lineTo(cx + 10 + px * 0.2, ty + 15); g.closePath(); g.fill();
          g.fillStyle = topL; g.strokeStyle = topD; g.lineWidth = 1.0;
          rrect(g, cx - 17 + px * 0.8, ty + 18, 9, 8.5, 1.8); g.fill(); g.stroke();
          rrect(g, cx - 17.5 + px * 0.8, by - 17, 11, 10, 2); g.fill(); g.stroke();
          rrect(g, cx + 6.5 + px * 0.4, by - 17, 11, 10, 2); g.fill(); g.stroke();
        }
      } else if (c.top === 'pulli' || c.top === 'zopfstrick') {
        g.fillStyle = topD; rrect(g, cx - tw, by - 6, tw * 2, 8.5, 2.5); g.fill();
        if (c.top === 'zopfstrick') {
          g.strokeStyle = topL; g.lineWidth = 2.2; g.lineCap = 'round';
          [-12, 0, 12].forEach((ox) => {
            g.beginPath();
            for (let y = ty + 6; y < by - 7; y += 8) {
              g.moveTo(cx + ox - 2.2, y); g.quadraticCurveTo(cx + ox + 2.4, y + 4, cx + ox - 2.2, y + 8);
            }
            g.stroke();
          });
          g.fillStyle = topD; rrect(g, cx - 13, ty - 2, 26, 7.5, 3.5); g.fill();
        }
      } else if (c.top === 'regen' && c.schnitt === 'matte') { halme(g, cx, ty, c, 40);
      } else if (c.top === 'regen' && !isBack) {
        g.strokeStyle = topD; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, ty + 8); g.lineTo(cx, ty + 70); g.stroke();
        if (c.schnitt === 'wachs') { g.fillStyle = P.leather; g.beginPath(); g.moveTo(cx - 14, ty - 1); g.lineTo(cx + 14, ty - 1); g.lineTo(cx + 9, ty + 12); g.lineTo(cx, ty + 7); g.lineTo(cx - 9, ty + 12); g.closePath(); g.fill(); [22, 34, 46, 58].forEach((y) => { g.fillStyle = P.brass; g.beginPath(); g.arc(cx + 3, ty + y, 1.6, 0, Math.PI * 2); g.fill(); }); }
        if (c.schnitt === 'anzug') { g.fillStyle = topL; g.fillRect(cx - 1.6, ty + 8, 3.2, 60); g.fillStyle = lt(c.topCol, 0.55); g.fillRect(cx - 28, ty + 32, 24, 3); g.fillRect(cx + 4, ty + 32, 24, 3); }
        if (c.schnitt === 'knebel') [ty + 22, ty + 36, ty + 50].forEach((yy) => { g.strokeStyle = P.leatherD; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 7, yy); g.lineTo(cx + 7, yy); g.stroke(); g.fillStyle = P.leather; rrect(g, cx - 2.5, yy - 2.5, 5, 5, 1.5); g.fill(); });
        g.fillStyle = topL; g.strokeStyle = topD; g.lineWidth = 1.3; rrect(g, cx - 23, ty + 44, 13, 12, 2.5); g.fill(); g.stroke(); rrect(g, cx + 10, ty + 44, 13, 12, 2.5); g.fill(); g.stroke();
      } else if (c.top === 'winter') {
        if (!isBack) { g.strokeStyle = topD; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, ty + 10); g.lineTo(cx, ty + 74); g.stroke(); }
        g.fillStyle = P.cheek; rrect(g, cx - 21, ty - 3, 42, 14, 6.5); g.fill();
        g.fillStyle = dk(P.cheek, 0.14); rrect(g, cx + (isBack ? -10 : 5), ty + 8, 11, 28, 3); g.fill();
      }
      g.restore();

      // Sauber sitzende Kurzärmel (schneiden nicht über den Körper; Muster folgt dem Armwinkel)
      const bareTopSlv = !!(PUP_KAT.top.get(c.top) || {}).haut;
      if (!isLong && !bareTopSlv) {
        [-1, 1].forEach((sd, idx) => {
          const sx = armX[idx] + (sd < 0 ? -0.4 : 0.4), tilt = sd < 0 ? 0.2 : -0.2;
          g.save(); g.translate(sx, ty + 13.5); g.rotate(tilt);
          g.beginPath(); g.moveTo(-6.2, -9.2); g.quadraticCurveTo(0, -11.4, 6.4, -8.8);
          g.quadraticCurveTo(8.4, 0.5, 7.6, 8.8); g.quadraticCurveTo(0, 10.6, -7.6, 8.8);
          g.quadraticCurveTo(-8.4, 0.5, -6.2, -9.2); g.closePath();
          g.fillStyle = c.topCol; g.fill();
          g.save(); g.clip();
          if (c.pattern === 'streifen') { g.fillStyle = P.yellow; for (let y = -6.5; y < 10; y += 7.2) g.fillRect(-12, y, 24, 3.0); }
          else if (c.pattern === 'karo') { g.fillStyle = 'rgba(255,250,240,0.3)'; for (let y = -6.5; y < 10; y += 7.5) g.fillRect(-12, y, 24, 2.8); }
          g.restore();
          g.restore();
        });
      }

      // Latzhosen-Latz (vorn) bzw. gekreuzte Träger (hinten) & Werkzeuggürtel
      if (c.bottom === 'latz' && c.top !== 'regen' && c.top !== 'winter') {
        const sx = isQ ? 3.5 : isQb ? -3.5 : 0;
        if (isBack) {
          g.strokeStyle = c.bottomCol; g.lineWidth = 6.5; g.lineCap = 'round';
          g.beginPath(); g.moveTo(cx - 12 + sx, ty + 4); g.lineTo(cx + 12 + sx, by - 1); g.moveTo(cx + 12 + sx, ty + 4); g.lineTo(cx - 12 + sx, by - 1); g.stroke();
        } else {
          g.fillStyle = c.bottomCol; rrect(g, cx - 14 + sx, by - 31, 28, 33, 4.5); g.fill();
          g.fillRect(cx - 13.5 + sx, ty + 1, 6, by - ty - 30); g.fillRect(cx + 7.5 + sx, ty + 1, 6, by - ty - 30);
          g.fillStyle = P.brass; g.beginPath(); g.arc(cx - 10.5 + sx, by - 26.5, 2.3, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.arc(cx + 10.5 + sx, by - 26.5, 2.3, 0, Math.PI * 2); g.fill();
          g.fillStyle = botD; g.fillRect(cx - 14 + sx, by - 8.5, 28, 3.2);
        }
      }
      if (c.belt && c.top !== 'regen' && c.top !== 'winter' && c.pose !== 'basket') drawToolBelt(g, cx, by, c);

      drawUeber(g, c, cx, ty, by, false, isBack);
      // Sanft geschwungener Hals in runden Kragenausschnitt
      const nxNeck = cx + (isQ ? 0.5 : isQb ? -0.5 : 0);
      g.fillStyle = c.skin;
      g.beginPath(); g.moveTo(nxNeck - 6.5, hy + 16); g.lineTo(nxNeck + 6.5, hy + 16);
      g.quadraticCurveTo(nxNeck + 7, ty + 1, nxNeck + 11.5, ty + 1.5);
      g.quadraticCurveTo(nxNeck, ty + 9.2, nxNeck - 11.5, ty + 1.5);
      g.quadraticCurveTo(nxNeck - 7, ty + 1, nxNeck - 6.5, hy + 16); g.closePath(); g.fill();
      if (c.neckScarf && c.top !== 'winter') {
        const sw = c.stride * 2.2;
        g.fillStyle = c.neckScarf; rrect(g, cx - 18, ty - 2, 36, 9.5, 4.5); g.fill();
        if (!isBack) { g.beginPath(); g.moveTo(cx - 3, ty + 6); g.lineTo(cx + 6 + sw, ty + 18); g.lineTo(cx - 7 + sw, ty + 15); g.closePath(); g.fill(); }
      }
    }

    if (isBack) drawGriff(g, c, cx, ty);
    // 3. Requisiten (Korb, Gießkanne/Schlauch, Spaten/Gabel, Rechen)
    drawPoseProp(g, cx, ty, by, c);

    // 4. Glatter Papierpuppen-Kopf, Gesichtslinien, Sommersprossen, Bart, Haar vorn, Brille & Hut
    g.save(); g.translate(0, dy);
    if (!isBack && (c.pose === 'kneel' || c.pose === 'reach')) { g.translate(cx, 88); g.rotate(c.pose === 'kneel' ? 0.055 : -0.045); g.translate(-cx, -88); }
    const skipFace = new Set();
    if (c.expr === 'blink') skipFace.add('eye');
    else if (c.expr === 'happy' || c.expr === 'sleepy' || c.expr === 'laugh') { skipFace.add('eye'); skipFace.add('mouth'); }
    else if (c.expr === 'focused' || c.expr === 'surprised') { skipFace.add('brow'); skipFace.add('mouth'); }
    if (c.beard.includes('kinn') && c.beard.includes('wangen') && c.expr === 'neutral') skipFace.add('mouth');
    if (!c.wangen) skipFace.add('cheek');
    const eigen = c.face !== 'normal' && !isBack && F;
    if (eigen) ['eye', 'brow', 'nose', 'mouth'].forEach((t) => skipFace.add(t));
    // Schräg von hinten ist die Kopfvorlage hinten offen (sie rechnet mit vollem Haar): ganzen Schädel darunterlegen, sonst scheint der Boden durch
    if (isQb && c.hair !== 'glatze') { g.fillStyle = c.skin; g.beginPath(); g.ellipse(cx + (c.hair === 'kurz' ? 0 : 5), 84, c.hair === 'kurz' ? 21 : 17, c.hair === 'kurz' ? 23 : 20, 0, 0, Math.PI * 2); g.fill(); }
    if (isQb && c.hair === 'glatze') { // ohne Haare: derselbe runde Hinterkopf wie gerade von hinten, nur das nahe Ohr
      g.fillStyle = dk(c.skin, 0.08); g.beginPath(); g.ellipse(cx + 19, 88, 3.4, 5.4, 0.1, 0, Math.PI * 2); g.fill();
      g.fillStyle = c.skin; g.beginPath(); g.ellipse(cx, 83, 20, 22, 0, 0, Math.PI * 2); g.fill();
    } else drawBezList(g, B.head, headMap, { skipTags: skipFace });

    if (!isBack && F) {
      if (eigen) drawGesicht(g, c, F); else drawDarkSkinEyes(g, c, F);
      if (c.falten) drawFalten(g, c, F);
      if (c.freckles) {
        g.fillStyle = '#' + new THREE.Color(dk(c.skin, luma(c.skin) < 0.25 ? 0.6 : 0.2)).lerp(new THREE.Color(TOPF.holz), luma(c.skin) < 0.25 ? 0 : 0.6).getHexString();
        const [mx, my] = F.mouth;
        // über das ganze Gesicht: dicht auf Nase und Wangen, einzelne auf Stirn und Kinn
        (isSide ? SPR.s : isQ ? SPR.v.filter(([a, b]) => !(a > 5 && b < -7 && b > -20)) : SPR.v).forEach(([a, b, r]) => { g.beginPath(); g.arc(mx + a * (isQ && a > 5 ? 0.72 : 1), my + b, r || 0.85, 0, Math.PI * 2); g.fill(); });
      }
      drawBeard(g, c, F);
      drawExprOverlay(g, c, F);
    }

    // Haar vorn (oder Hinten-Kappe bei b/qb)
    if (c.hair !== 'glatze' && !(hood && isBack)) {
      g.save();
      if (hood) { g.beginPath(); hoodFace(g, cx, 83, ang); g.clip(); }
      else if (fullHat) hutClip(g, cx, c);
      if (c.hair === 'afro' && isBack) afroWolke(g, c, cx, c.hairCol);
      else if (c.hair === 'locken' || c.hair === 'afro' || c.hair === 'silberlocken') {
        drawBezList(g, B.hairF, hairMap, { onlyRoles: new Set(['S']) });
        g.fillStyle = c.hairCol;
        (LOCKEN_FRONT[ang] || LOCKEN_FRONT.f).forEach(([ox, oy, rr]) => { g.beginPath(); g.arc(cx + ox, 83 + oy, rr, 0, Math.PI * 2); g.fill(); });
        if (c.hair === 'silberlocken') {
          g.fillStyle = P.cream;
          (LOCKEN_FRONT[ang] || LOCKEN_FRONT.f).forEach(([ox, oy, rr], i) => { if (i % 3 === 0) { g.beginPath(); g.arc(cx + ox - 1.2, 83 + oy - 1.2, rr * 0.48, 0, Math.PI * 2); g.fill(); } });
        }
      } else if (c.hair === 'locs') {
        drawBezList(g, B.hairF, hairMap, { onlyRoles: new Set(['S']) });
        g.fillStyle = c.hairCol;
        if (isBack) {
          g.beginPath(); g.arc(cx, 78, 22, Math.PI, 0); g.closePath(); g.fill();
          [-20, -12, -4, 4, 12, 20].forEach((ox, i) => { rrect(g, cx + ox - 3.3, 74, 6.6, 36 + (i % 2) * 6, 3.3); g.fill(); });
        } else {
          const ox = isQ ? 1.5 : 0;
          g.beginPath(); g.arc(cx + ox, 76, 21.5, Math.PI * 0.92, Math.PI * 2.08); g.closePath(); g.fill();
          // hochgebundenes Knotenband
          g.fillStyle = P.red; rrect(g, cx - 10 + ox, 52, 20, 4.8, 2.2); g.fill();
          g.fillStyle = c.hairCol;
          [-10, -4, 2, 8].forEach((dx, i) => { g.beginPath(); g.arc(cx + dx + ox, 49 - (i % 2) * 2, 5.2, 0, Math.PI * 2); g.fill(); });
        }
      } else if (c.hair === 'wellenbob') {
        drawBezList(g, B.hairF, hairMap, { onlyRoles: new Set(['S']) });
        g.fillStyle = c.hairCol;
        if (isBack) {
          g.beginPath(); g.arc(cx, 83, 26, Math.PI * 0.9, Math.PI * 2.1); g.quadraticCurveTo(cx + 28, 112, cx + 18, 116); g.quadraticCurveTo(cx, 120, cx - 18, 116); g.quadraticCurveTo(cx - 28, 112, cx - 26, 86); g.closePath(); g.fill();
        } else if (isSide) {
          g.beginPath(); g.moveTo(cx + 15, 76); g.quadraticCurveTo(cx + 10, 56, cx - 10, 56); g.bezierCurveTo(cx - 29, 59, cx - 29, 98, cx - 19, 114); g.quadraticCurveTo(cx - 9, 108, cx - 4, 86); g.quadraticCurveTo(cx + 6, 78, cx + 15, 76); g.closePath(); g.fill();
        } else {
          const ox = isQ ? 2 : 0;
          g.beginPath(); g.moveTo(cx - 26 + ox, 86); g.bezierCurveTo(cx - 28 + ox, 55, cx + ox, 53, cx + ox, 53); g.bezierCurveTo(cx + ox, 53, cx + 28 + ox, 55, cx + 26 + ox, 86);
          g.quadraticCurveTo(cx + 18 + ox, 70, cx + 4 + ox, 66); g.quadraticCurveTo(cx - 10 + ox, 68, cx - 26 + ox, 86); g.closePath(); g.fill();
        }
        // Kleine Terrakotta-Haarspange
        if (!isBack) { g.fillStyle = TOPF.terrakotta; rrect(g, cx + (isSide ? -4 : isQ ? 12 : 13), 68, 8, 3.2, 1.5); g.fill(); }
      } else if (c.hair === 'kurz' && isBack) { // Hinterkopf mit rundem Nackenansatz
        g.fillStyle = c.hairCol; g.beginPath(); g.arc(cx, 80, 22.5, Math.PI, 0); g.quadraticCurveTo(cx + 22, 92, cx + 16, 97); g.quadraticCurveTo(cx, 103, cx - 16, 97); g.quadraticCurveTo(cx - 22, 92, cx - 22.5, 80); g.closePath(); g.fill();
        if (isQb) { g.fillStyle = c.skin; g.beginPath(); g.ellipse(cx + 18, 89, 3.4, 5.2, 0.1, 0, Math.PI * 2); g.fill(); }
      } else if (c.hair === 'kurz') {
        g.save(); g.beginPath(); g.rect(cx - 50, 43, 100, 44); g.clip();
        drawBezList(g, B.hairF, hairMap);
        g.restore();
        drawBezList(g, B.hairF, hairMap, { onlyRoles: new Set(['S']) });
      } else if (c.hair === 'scheitel') {
        // Seitenscheitel mit weicher Welle (f, q, s, qb, b)
        drawBezList(g, B.hairF, hairMap, { onlyRoles: new Set(['S']) });
        g.fillStyle = c.hairCol;
        if (isBack) {
          g.beginPath(); g.arc(cx, 83, 25.5, Math.PI * 0.9, Math.PI * 2.1); g.quadraticCurveTo(cx + 22, 102, cx, 104); g.quadraticCurveTo(cx - 22, 102, cx - 25, 86); g.closePath(); g.fill();
        } else if (isSide) {
          g.beginPath(); g.moveTo(cx + 12, 65); g.bezierCurveTo(cx + 8, 54, cx - 18, 54, cx - 25, 76);
          g.quadraticCurveTo(cx - 26, 94, cx - 18, 98); g.quadraticCurveTo(cx - 10, 92, cx - 6, 80); g.quadraticCurveTo(cx + 4, 72, cx + 12, 65); g.closePath(); g.fill();
        } else {
          const ox = isQ ? 1.5 : 0;
          g.beginPath(); g.moveTo(cx - 25 + ox, 82); g.bezierCurveTo(cx - 28 + ox, 57, cx - 10 + ox, 53, cx + ox, 55);
          g.bezierCurveTo(cx + 18 + ox, 53, cx + 29 + ox, 62, cx + 25 + ox, 83);
          g.quadraticCurveTo(cx + 19 + ox, 69, cx + 6 + ox, 66); g.quadraticCurveTo(cx - 6 + ox, 67, cx - 10 + ox, 74);
          g.quadraticCurveTo(cx - 18 + ox, 69, cx - 25 + ox, 82); g.closePath(); g.fill();
          // Dezenter Scheitelstrich
          g.strokeStyle = hairD; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 9 + ox, 57); g.quadraticCurveTo(cx - 10 + ox, 64, cx - 10 + ox, 70); g.stroke();
        }
      } else if (c.hair === 'pony') {
        // Gerader Pony + glatte Kappe
        drawBezList(g, B.hairF, hairMap, { onlyRoles: new Set(['S']) });
        g.fillStyle = c.hairCol;
        if (isBack) {
          g.beginPath(); g.arc(cx, 83, 26, Math.PI * 0.9, Math.PI * 2.1); g.quadraticCurveTo(cx + 26, 108, cx + 19, 112); g.quadraticCurveTo(cx, 116, cx - 19, 112); g.quadraticCurveTo(cx - 26, 108, cx - 26, 86); g.closePath(); g.fill();
        } else if (isSide) {
          g.beginPath(); g.moveTo(cx + 16, 75); g.quadraticCurveTo(cx + 12, 57, cx - 8, 56);
          g.bezierCurveTo(cx - 27, 58, cx - 28, 92, cx - 20, 108); g.quadraticCurveTo(cx - 11, 104, cx - 6, 86);
          g.quadraticCurveTo(cx + 5, 79, cx + 16, 75); g.closePath(); g.fill();
        } else {
          const ox = isQ ? 2 : 0;
          g.beginPath(); g.moveTo(cx - 26 + ox, 86); g.bezierCurveTo(cx - 27 + ox, 55, cx + ox, 53, cx + ox, 53);
          g.bezierCurveTo(cx + ox, 53, cx + 27 + ox, 55, cx + 26 + ox, 86);
          g.lineTo(cx + 21 + ox, 74); g.lineTo(cx - 21 + ox, 74); g.closePath(); g.fill();
        }
      } else if (c.hair === 'pferdeschwanz') {
        drawBezList(g, B.hairF, hairMap);
        if (isBack) drawHighPonytail(g, cx, 83, c, hairD, true, false, false, isQb, fullHat);
      } else {
        drawBezList(g, B.hairF, hairMap);
      }
      if (c.hair === 'zopf' && isBack) drawBraid(g, cx + (isQb ? -5 : 0) + c.stride * 1.8, 99, c.hairCol, hairD, 5, 0.96, P.red);
      if (c.hair === 'seitenzopf' && isBack) drawBraid(g, cx + (isQb ? 12 : 16) + c.stride * 1.9, 98, c.hairCol, hairD, 5, 0.92, P.yellow);
      g.restore();
    }

    // Kleine Blume hinter dem Ohr (Extra: blume)
    if (!isBack && c.blume) {
      const bx = isSide ? cx - 6 : isQ ? cx - 22 : cx - 23, byB = 82;
      g.fillStyle = TOPF.blattgruen; g.beginPath(); g.ellipse(bx - 4, byB + 3, 5, 2.6, -0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = TOPF.kirschbluete || TOPF.papier;
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.beginPath(); g.arc(bx + Math.cos(a) * 3.4, byB + Math.sin(a) * 3.4, 2.3, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = P.yellow; g.beginPath(); g.arc(bx, byB, 1.9, 0, Math.PI * 2); g.fill();
    }

    // Brille (rund = glatte Bézier; eckig = gerundete Rechtecke; schildpatt = warmes Braun mit Glanz; sonnenbrille = dunkle Gläser mit Glanz)
    if (!isBack && c.glasses !== 'keine') {
      if (c.glasses === 'rund' || c.glasses === 'schildpatt') {
        const sp = c.glasses === 'schildpatt', fc = sp ? P.leatherD : P.ink;
        if (isSide) {
          g.fillStyle = fc; g.fillRect(100.6, 83.2, 13.0, 1.15);
          g.beginPath(); g.ellipse(115.2, 84.5, 1.55, 3.75, 0, 0, Math.PI * 2); g.ellipse(115.2, 84.5, 0.75, 2.85, 0, 0, Math.PI * 2, true); g.fill('evenodd');
        } else {
          drawBezList(g, B.glasses, { K: fc }, { evenOdd: true });
          if (sp && F) {
            g.fillStyle = P.leather;
            F.eyes.forEach(([ex, ey]) => { g.beginPath(); g.arc(ex - 4.2, ey - 3.6, 1.0, 0, Math.PI * 2); g.arc(ex + 4.0, ey + 3.2, 0.9, 0, Math.PI * 2); g.fill(); });
          }
          if (F) {
            g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1.1; g.lineCap = 'round';
            F.eyes.forEach(([ex, ey]) => { g.beginPath(); g.moveTo(ex - 3.6, ey - 2.6); g.lineTo(ex - 2.0, ey - 1.0); g.stroke(); });
          }
        }
      } else if (c.glasses === 'eckig' && F) {
        g.strokeStyle = P.ink; g.lineWidth = 1.65;
        if (isSide) {
          const [ex, ey] = F.eyes[0];
          rrect(g, ex - 1.5, ey - 4.2, 4.2, 8.4, 1.5); g.stroke();
          g.beginPath(); g.moveTo(ex - 1.5, ey - 1.0); g.lineTo(100.6, ey - 0.8); g.stroke();
        } else {
          const [[x1, y1], [x2, y2]] = F.eyes, w1 = 12.6, w2 = isQ ? 10.8 : 12.6;
          rrect(g, x1 - w1 / 2 - (isQ ? 1 : 0), y1 - 5.4, w1, 10.6, 3); g.stroke();
          rrect(g, x2 - w2 / 2 - (isQ ? 0.5 : 0), y2 - 5.4, w2, 10.6, 3); g.stroke();
          g.beginPath(); g.moveTo(x1 + w1 / 2 - (isQ ? 1 : 0), y1 - 0.6); g.lineTo(x2 - w2 / 2 - (isQ ? 0.5 : 0), y2 - 0.6); g.stroke();
          g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1.1; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x1 - 3.4 - (isQ ? 1 : 0), y1 - 3.2); g.lineTo(x1 - 1.8 - (isQ ? 1 : 0), y1 - 1.6);
          g.moveTo(x2 - 2.8 - (isQ ? 0.5 : 0), y2 - 3.2); g.lineTo(x2 - 1.2 - (isQ ? 0.5 : 0), y2 - 1.6); g.stroke();
        }
      } else if (c.glasses === 'sonnenbrille' && F) {
        const lens = 'rgba(26,23,28,0.92)';
        g.strokeStyle = P.ink; g.lineWidth = 1.8;
        if (isSide) {
          const [ex, ey] = F.eyes[0];
          g.fillStyle = lens; rrect(g, ex - 1.5, ey - 4.5, 5.2, 8.8, 2.0); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(ex - 1.5, ey - 1.2); g.lineTo(100.4, ey - 1.0); g.stroke();
          g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ex + 0.5, ey - 2.8); g.lineTo(ex + 2.2, ey + 0.6); g.stroke();
        } else {
          const [[x1, y1], [x2, y2]] = F.eyes, w1 = 13.6, w2 = isQ ? 11.4 : 13.6;
          const lx1 = x1 - w1 / 2 - (isQ ? 1 : 0), lx2 = x2 - w2 / 2 - (isQ ? 0.5 : 0);
          g.fillStyle = lens;
          rrect(g, lx1, y1 - 5.4, w1, 10.4, 3.8); g.fill(); g.stroke();
          rrect(g, lx2, y2 - 5.4, w2, 10.4, 3.8); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(lx1 + w1, y1 - 1.2); g.lineTo(lx2, y2 - 1.2); g.stroke();
          // Feiner Lichtreflex auf den Gläsern
          g.strokeStyle = 'rgba(255,255,255,0.48)'; g.lineWidth = 1.4; g.lineCap = 'round';
          g.beginPath(); g.moveTo(lx1 + 2.8, y1 - 2.5); g.lineTo(lx1 + 5.8, y1 + 1.5); g.moveTo(lx2 + 2.6, y2 - 2.5); g.lineTo(lx2 + 5.2, y2 + 1.5); g.stroke();
        }
      }
    }

    drawHat(g, cx, 83, c);
    g.restore();

    if (rastArm(c)) drawRast(g, c, cx, hy, ty, by);
    if (!isBack) drawGriff(g, c, cx, ty); // hinten verdeckt der Rücken den Ansatz: dann schon vor dem Kopf gezeichnet

    // 5. Vorderer Arm im Seitenprofil (über Körper und Haar-Spitzen)
    if (isSide && !griffArt(c)) {
      const armRot = c.pose === 'stretch' ? -2.8 : c.pose === 'water' ? -0.92 : c.pose === 'basket' ? -0.6 : c.pose === 'dig' || c.pose === 'rake' ? -0.48 : c.armSwing + 0.06;
      g.save(); g.translate(cx - 1, ty + 9); g.rotate(armRot);
      if (isLong) {
        g.fillStyle = c.aCol; if (c.over === 'hanten') rrect(g, -8, -2, 16, 34, 5); else rrect(g, -6.5, -2, 13, 38, 6); g.fill();
        g.strokeStyle = aD; g.lineWidth = 1.0; g.stroke();
        if (c.top === 'winter') { g.fillStyle = P.leather; rrect(g, -7.2, 29, 14.4, 7, 3); g.fill(); }
        g.fillStyle = c.top === 'winter' ? P.leather : c.skin; g.beginPath(); g.ellipse(1, 40.5, 5.2, 6, 0, 0, Math.PI * 2); g.fill();
      } else {
        const bareTop = !!(PUP_KAT.top.get(c.top) || {}).haut;
        g.fillStyle = c.skin;
        g.beginPath();
        if (bareTop) { g.arc(0.2, 3, 5.4, Math.PI, 0, false); g.lineTo(4.5, 13); }
        else { g.moveTo(-4.5, 13); g.lineTo(4.5, 13); }
        g.lineTo(5.5, 45); g.quadraticCurveTo(5.5, 53, 1, 54); g.quadraticCurveTo(-4, 53, -5.5, 46); g.quadraticCurveTo(-8.5, 43, -6, 40);
        if (bareTop) g.lineTo(-5.2, 3);
        else g.lineTo(-4.5, 13);
        g.closePath(); g.fill();
        if (!bareTop) {
          g.save();
          g.beginPath(); g.moveTo(-6.2, -2); g.quadraticCurveTo(0.5, -4.5, 7.2, -0.5); g.quadraticCurveTo(9.0, 7.5, 7.6, 15.5); g.quadraticCurveTo(0.5, 17.5, -6.6, 15.0); g.quadraticCurveTo(-8.2, 7.5, -6.2, -2); g.closePath();
          g.fillStyle = c.topCol; g.fill();
          g.clip();
          if (c.pattern === 'streifen') { g.fillStyle = P.yellow; for (let y = 1; y < 16; y += 7.2) g.fillRect(-10, y, 20, 3.0); }
          else if (c.pattern === 'karo') { g.fillStyle = 'rgba(255,250,240,0.3)'; for (let y = 1; y < 16; y += 7.5) g.fillRect(-10, y, 20, 2.8); }
          g.restore();
        }
      }
      g.restore();
    }
  };

  return {
    kleid: resolveCfg,
    draw(g, ch, pose, f, back, blink, ex) {
      const c = resolveCfg(ch || {}, pose || 'idle', f || 0, !!back, !!blink, ex || {});
      g.save();
      drawFigure(g, c);
      g.restore();
    },
  };
})();
