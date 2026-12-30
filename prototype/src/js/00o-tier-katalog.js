// ---------- Native 2D-Papier-Puppen-Tiere & Katalog (Etappe 3c-2) ----------
// Gleiche Bézier-Flachfarb-Sprache wie NATIV_PUP (00n-puppe-katalog.js), dokumentiert in
// docs/stil/regelwerk.md. Kein Außenrand, genau eine dunklere (dk) und eine hellere
// (lt) Stufe je Material, abwärtskompatible Signaturen für drawDog(g, o, pose, f) & drawCat(g, pose, f).
// Neue regionale Tiere (z. B. Fuchs, Kaninchen, Dackel, Shiba) entstehen als Preset in TIER_KAT.

const NATIV_TIER_AN = true;
// Gemeinsame 5-Winkel-Richtungswahl (f, q, s, qb, b + Spiegelung = 8 Richtungen) wie bei der Figur
const tierWinkel = (dx, dz) => {
  const a = Math.atan2(dx, dz), abs = Math.abs(a), flip = dx < 0;
  if (abs < 0.39) return { angle: 'f', flip: false };
  if (abs < 1.18) return { angle: 'q', flip };
  if (abs < 1.96) return { angle: 's', flip };
  if (abs < 2.75) return { angle: 'qb', flip };
  return { angle: 'b', flip: false };
};

const TIER_KAT = (() => {
  const mk = (o) => ({ map: o, get: (k) => o[k], list: () => Object.keys(o) });
  return {
    ears: mk({
      steh: { n: 'Stehohren', shape: 'steh', inner: 'stehInner' },
      klapp: { n: 'Schlappohren', shape: 'klapp', inner: null },
      rund: { n: 'Runde Ohren', shape: 'rund', inner: 'rundInner' },
      lang: { n: 'Lange Ohren', shape: 'lang', inner: null },
      katze: { n: 'Katzenohren', shape: 'katze', inner: 'katzeInner' },
    }),
    tails: mk({
      rute: { n: 'Rute', shape: 'gerade' },
      gerade: { n: 'Gerade', shape: 'gerade' },
      ringel: { n: 'Ringelrute', ring: true },
      buschig: { n: 'Buschig', shape: 'buschel', tip: true },
      stummel: { n: 'Stummel', shape: 'stummel' },
      katze: { n: 'Katzenrute', shape: 'katze', tip: true },
    }),
    patterns: mk({
      uni: { n: 'einfarbig' },
      flecken: { n: 'gefleckt' },
      gestromt: { n: 'gestromt' },
      brust: { n: 'Brustfleck' },
      maske: { n: 'Maske' },
      locken: { n: 'gelockt' },
    }),
    // Körperplan-Presets für Hund, Katze und künftige regionale Arten
    species: mk({
      dog: { body: 'dog', sit: 'dogSit', belly: 'dog', head: 'dog', muzzle: 'dog', scaleX: 1, scaleY: 1, legH: 1 },
      cat: { body: 'cat', sit: 'catSit', belly: 'cat', head: 'cat', muzzle: 'cat', scaleX: 1, scaleY: 1, legH: 1 },
      // Hunderassen (16-haustiere.js): gr = Größe im Ganzen, legH = Beinlänge
      klein: { body: 'dog', sit: 'dogSit', belly: 'dog', head: 'dog', muzzle: 'dog', scaleX: 0.92, scaleY: 1, legH: 0.94, gr: 0.84 },
      gross: { body: 'dog', sit: 'dogSit', belly: 'dog', head: 'dog', muzzle: 'dog', scaleX: 1, scaleY: 1.06, legH: 1, gr: 1.05 },
      dackel: { body: 'dog', sit: 'dogSit', belly: 'dog', head: 'dog', muzzle: 'dog', scaleX: 1.16, scaleY: 0.86, legH: 0.72 },
      shiba: { body: 'dog', sit: 'dogSit', belly: 'dog', head: 'dog', muzzle: 'dog', scaleX: 0.96, scaleY: 0.98, legH: 1.0, defaultEars: 'steh', defaultTail: 'ringel' },
      fuchs: { body: 'cat', sit: 'catSit', belly: 'cat', head: 'dog', muzzle: 'dog', scaleX: 1.04, scaleY: 0.94, legH: 1.02, defaultEars: 'steh', defaultTail: 'buschig' },
      kaninchen: { body: 'cat', sit: 'catSit', belly: 'cat', head: 'cat', muzzle: 'cat', scaleX: 0.82, scaleY: 0.96, legH: 0.78, defaultEars: 'lang', defaultTail: 'stummel' },
    }),
  };
})();

const NATIV_TIER = (() => {
  const _P = {};
  const p2d = (d) => (_P[d] || (_P[d] = new Path2D(d)));
  const hex2rgb = (h) => {
    const s = String(h || '#888888').replace('#', '');
    const n = s.length === 3 ? s.split('').map((c) => c + c).join('') : s.slice(0, 6);
    const v = parseInt(n, 16);
    return isNaN(v) ? [136, 136, 136] : [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const mix = (a, b, t) => {
    const A = hex2rgb(a), B = hex2rgb(b);
    const r = (i) => Math.round(A[i] + (B[i] - A[i]) * t);
    return `rgb(${r(0)},${r(1)},${r(2)})`;
  };
  const dk = (c, t = 0.2) => mix(c, '#1e1914', t);
  const lt = (c, t = 0.22) => mix(c, '#fff6e4', t);
  const roleCol = (r, fb) => {
    try { const pal = STYLE.paletten && STYLE.paletten[STYLE.akt]; return (pal && pal.stufen && pal.stufen[r]) || fb; } catch (e) { return fb; }
  };
  const frameIdx = (f, n = 4) => Math.floor(Math.abs(+f || 0)) % n;

  // Pfotenbein mit sanft abgerundetem Paper-Cut-Gelenk
  const drawLeg = (g, x, y0, dx, footY, col, pawCol, w = 8.4) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(x, y0);
    g.quadraticCurveTo(x + dx * 0.5, (y0 + footY) * 0.5, x + dx, footY - 1);
    g.stroke();
    g.fillStyle = pawCol;
    g.beginPath();
    g.ellipse(x + dx + 2.2, footY + 0.2, w * 0.64, w * 0.36, 0, 0, Math.PI * 2);
    g.fill();
  };

  // Ohren aus TIER_KAT / TIER_FORMEN
  const drawEar = (g, kind, x, y, col, innerCol, rot) => {
    const E = TIER_KAT.ears.get(kind) || TIER_KAT.ears.get('klapp');
    const shape = TIER_FORMEN.ears[E.shape];
    if (!shape) return;
    g.save();
    g.translate(x, y);
    g.rotate(rot || 0);
    g.fillStyle = col;
    g.fill(p2d(shape));
    if (E.inner && TIER_FORMEN.ears[E.inner]) {
      g.fillStyle = innerCol;
      g.fill(p2d(TIER_FORMEN.ears[E.inner]));
    }
    if (kind === 'katze') {
      g.fillStyle = lt(col, 0.25);
      g.beginPath();
      g.moveTo(-2.5, -13); g.lineTo(-0.5, -19); g.lineTo(2, -13);
      g.closePath(); g.fill();
    }
    g.restore();
  };

  // Ruten aus TIER_KAT / TIER_FORMEN
  const drawTail = (g, kind, x, y, fur, tipCol, rot, wag) => {
    const T = TIER_KAT.tails.get(kind) || TIER_KAT.tails.get('rute');
    g.save();
    g.translate(x, y);
    g.rotate((rot || 0) + (wag || 0));
    if (T.ring) {
      g.strokeStyle = fur;
      g.lineWidth = 6.2;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(-4, -9, 7.2, Math.PI * 0.55, Math.PI * 2.25);
      g.stroke();
      g.fillStyle = tipCol;
      g.beginPath();
      g.arc(1, -13, 3.3, 0, Math.PI * 2);
      g.fill();
    } else if (T.shape && TIER_FORMEN.tails[T.shape]) {
      g.fillStyle = fur;
      g.fill(p2d(TIER_FORMEN.tails[T.shape]));
      if (T.tip) {
        g.fillStyle = tipCol;
        if (T.shape === 'katze') {
          g.beginPath(); g.ellipse(-14.5, -36, 4.4, 5.2, -0.35, 0, Math.PI * 2); g.fill();
        } else {
          g.beginPath(); g.ellipse(-16.5, -24, 5.2, 4.5, -0.4, 0, Math.PI * 2); g.fill();
        }
      }
    }
    g.restore();
  };

  // Fellmuster direkt auf der Körper-Silhouette
  let cfgFell = null;
  const drawPattern = (g, pat, bodyPath, dark, light, spots, isCat) => {
    g.save();
    g.clip(bodyPath);
    if (pat === 'flecken' || (spots && spots.length)) {
      const c0 = (spots && spots[0]) || dark;
      const c1 = (spots && spots[1]) || dk(dark, 0.08);
      g.fillStyle = c0;
      g.beginPath(); g.ellipse(-11, -5, 9.5, 7.5, -0.3, 0, Math.PI * 2); g.fill();
      g.fillStyle = c1;
      g.beginPath(); g.ellipse(12, -7, 7.5, 6.2, 0.25, 0, Math.PI * 2); g.fill();
    } else if (pat === 'gestromt' || isCat) {
      g.fillStyle = dark;
      [-15, -4, 7].forEach((sx, i) => {
        g.beginPath();
        g.roundRect(sx, -16, 4.2, 11 + (i === 1 ? 2 : 0), 2.2);
        g.fill();
      });
    }
    if (pat === 'locken') {
      g.strokeStyle = lt(cfgFell || dark, 0.2); g.lineWidth = 1.7;
      for (let i = 0; i < 22; i++) { const x = -28 + (i % 8) * 8 + (i >> 3) * 3, y = -9 + (i >> 3) * 8; g.beginPath(); g.arc(x, y, 3.1, Math.PI * 0.9, Math.PI * 2.2); g.stroke(); }
    }
    if (pat === 'brust') {
      g.fillStyle = light;
      g.beginPath(); g.ellipse(22, 3, 10, 11, -0.2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  };

  // Kopf nach Spezies, Stimmung & Extras (funktioniert für Hund, Katze & künftige Arten)
  let KOPF = null; // Kopffarbe, wenn sie vom Fell abweicht (schwarz-weiß: weißer Hund mit schwarzem Kopf)
  let BAND = null; // Halsband (R2-2.1): Farbe für das Tier, das gerade gezeichnet wird
  const drawHead = (g, spec, opts) => {
    const { x, y, fur, dark, light, earCol, innerCol, ink, noseCol, tongueCol, cheekCol, glanzCol, ears, mood, isCat, spots, mask, rot } = opts;
    const headP = p2d(TIER_FORMEN.head[spec.head] || TIER_FORMEN.head.dog);
    const muzP = p2d(TIER_FORMEN.muzzle[spec.muzzle] || TIER_FORMEN.muzzle.dog);
    const earUp = ears === 'steh' || ears === 'katze' || ears === 'lang';

    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    if (BAND) {
      g.save(); g.translate(-6.5, 11.5); g.rotate(0.62);
      g.fillStyle = BAND; g.beginPath(); g.roundRect(-11.5, -2.8, 23, 5.6, 2.6); g.fill();
      g.fillStyle = roleCol('C', lt(BAND, 0.55));
      g.beginPath(); g.arc(7.5, 4.6, 2.8, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    // Fernes Ohr
    drawEar(g, ears, earUp ? -6 : -7, earUp ? -9 : -5, dk(earCol, 0.18), dk(innerCol, 0.12), earUp ? -0.24 : 0.28);

    // Weiche Wangenbüschel bei Katzen für eine lebendigere Papier-Silhouette
    if (isCat) {
      g.fillStyle = KOPF || fur;
      g.beginPath();
      g.moveTo(-11, -1); g.lineTo(-17.8, 3.2); g.lineTo(-10.5, 7.2);
      g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(-10, 4.5); g.lineTo(-15.5, 9.2); g.lineTo(-6.5, 10.5);
      g.closePath(); g.fill();
    }

    // Kopf-Außenkontur (flaches Papier ohne Rand)
    g.fillStyle = KOPF || fur;
    g.fill(headP);

    // Gesichtsfleck / Maske / Tigerstreifen auf der Stirn
    if (mask || KOPF || (spots && spots[0] === light)) {
      g.save();
      g.clip(headP);
      g.fillStyle = mask ? dark : light;
      g.beginPath(); if (KOPF) g.ellipse(9, -7, 3.4, 11, 0.5, 0, Math.PI * 2); else g.ellipse(6, -5, 7, 10, 0.15, 0, Math.PI * 2); g.fill();
      g.restore();
    } else if (isCat) {
      g.save();
      g.clip(headP);
      g.fillStyle = dark;
      [-4, 1.5].forEach((sx) => { g.beginPath(); g.roundRect(sx, -15, 2.8, 7.5, 1.4); g.fill(); });
      g.restore();
    }

    // Schnauzenpolster
    g.fillStyle = light;
    g.fill(muzP);

    // Nahes Ohr (bei Stehohren leicht nach vorn)
    drawEar(g, ears, earUp ? 4 : -4, earUp ? -10 : -5, earCol, innerCol, earUp ? 0.16 : 0.32);

    // Augen nach Stimmung (gleiche Sprache wie NATIV_PUP)
    if (mood === 'closed') {
      g.strokeStyle = ink; g.lineWidth = 1.8; g.lineCap = 'round';
      g.beginPath(); g.arc(isCat ? 6 : 5, -2.5, 2.7, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    } else if (mood === 'happy') {
      g.strokeStyle = ink; g.lineWidth = 1.9; g.lineCap = 'round';
      g.beginPath(); g.arc(isCat ? 6 : 5, -1, 2.8, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      g.fillStyle = cheekCol;
      g.beginPath(); g.ellipse(-2, 4, 3.3, 2.2, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = ink;
      g.beginPath(); g.ellipse(isCat ? 7.2 : 5.6, -2.8, isCat ? 2.5 : 2.4, isCat ? 3.3 : 2.9, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = glanzCol;
      g.beginPath(); g.arc(isCat ? 8.0 : 6.4, -3.9, 0.95, 0, Math.PI * 2); g.fill();
      if (isCat) {
        g.fillStyle = cheekCol;
        g.beginPath(); g.ellipse(-1.5, 4.5, 3.2, 2.1, 0, 0, Math.PI * 2); g.fill();
      }
    }

    // Nase & Mund
    if (isCat) {
      g.fillStyle = noseCol;
      g.beginPath(); g.moveTo(12.2, 1.8); g.lineTo(17.2, 1.8); g.lineTo(14.7, 5.1); g.closePath(); g.fill();
      g.fillStyle = glanzCol;
      g.beginPath(); g.arc(15.5, 2.7, 0.7, 0, Math.PI * 2); g.fill();
      g.strokeStyle = ink; g.lineWidth = 1.3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(14.7, 5.1); g.lineTo(14.7, 6.8); g.quadraticCurveTo(12.4, 8.8, 10.6, 7.2); g.stroke();
      // Weiche Schnurrhaare
      g.strokeStyle = lt(ink, 0.55); g.lineWidth = 0.95;
      g.beginPath();
      g.moveTo(15.5, 5.8); g.lineTo(27, 3.4);
      g.moveTo(15.5, 7.4); g.lineTo(26.5, 8.8);
      g.stroke();
    } else {
      g.fillStyle = noseCol;
      g.beginPath(); g.ellipse(20.6, 2.4, 3.6, 2.8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = glanzCol;
      g.beginPath(); g.ellipse(21.7, 1.5, 1.1, 0.7, -0.3, 0, Math.PI * 2); g.fill();
      if (mood === 'bark') {
        g.fillStyle = tongueCol;
        g.beginPath(); g.moveTo(12, 7.5); g.lineTo(21, 6.8); g.quadraticCurveTo(19, 14, 14.2, 13.4); g.closePath(); g.fill();
      } else {
        g.strokeStyle = ink; g.lineWidth = 1.35; g.lineCap = 'round';
        g.beginPath(); g.moveTo(20.2, 5.2); g.quadraticCurveTo(16.8, 9.2, 11.4, 7.8); g.stroke();
        if (mood === 'happy') {
          g.fillStyle = tongueCol;
          g.beginPath(); g.moveTo(13, 8); g.lineTo(17.5, 8); g.quadraticCurveTo(16.8, 15.2, 14.8, 15.2); g.quadraticCurveTo(12.8, 15.2, 13, 8); g.fill();
        }
      }
    }
    g.restore();
  };

  // Gemeinsamer Vierbeiner-Zeichner für Hund, Katze und künftige regionale Arten
  const drawQuadruped = (g, cfg) => {
    BAND = cfg.band || null; KOPF = cfg.kopf || null; cfgFell = cfg.fur;
    const spec = TIER_KAT.species.get(cfg.species) || TIER_KAT.species.get('dog');
    const isCat = !!cfg.isCat;
    const rawPose = cfg.pose || 'walk';
    const angM = rawPose.match(/^(walk|sit|run)_(f|q|qb|b)$/);
    const poseBase = angM ? angM[1] : rawPose;
    const pose = poseBase === 'run' ? 'walk' : poseBase;
    const ang = cfg.angle || (angM ? angM[2] : 's');
    const fi = frameIdx(cfg.f, pose === 'walk' ? 4 : 2);
    const fur = cfg.fur, dark = cfg.dark, light = cfg.light, ink = cfg.ink;
    const ears = cfg.ears || spec.defaultEars || (isCat ? 'katze' : 'klapp');
    const tail = cfg.tail || spec.defaultTail || (isCat ? 'katze' : 'rute');
    const pat = cfg.pattern || (cfg.spots ? 'flecken' : isCat ? 'gestromt' : 'uni');
    const bodyP = p2d(TIER_FORMEN.body[spec.body]);
    const sitP = p2d(TIER_FORMEN.body[spec.sit]);
    const bellyP = p2d(TIER_FORMEN.belly[spec.belly]);
    const pawLight = light;
    const pawDark = dk(light, 0.14), fern = cfg.kopf ? dk(fur, 0.16) : dark; // Beine auf der abgewandten Seite
    const kurz = (1 - (spec.legH || 1)) * 24; // kurze Beine: Der Rumpf sitzt tiefer

    // 5-Winkel-Ausbau (Batch A): f, q (walk), qb, b für alle NATIV_TIER-Vierbeiner
    if (ang !== 's' && (pose === 'walk' || pose === 'sit') && rawPose !== 'sit_q') {
      const lw = isCat ? 7.6 : 8.4, isW = pose === 'walk';
      const sw = isW ? Math.sin(fi / 4 * Math.PI * 2) : 0;
      const drawFace5 = (hx, hy, offX) => {
        const earUp = ears === 'steh' || ears === 'katze' || ears === 'lang';
        drawEar(g, ears, hx - 11, hy - (earUp ? 10 : 4), dk(isCat ? fur : dark, 0.18), dk(cfg.innerCol, 0.12), earUp ? -0.32 : 0.25);
        drawEar(g, ears, hx + 11, hy - (earUp ? 9 : 4), isCat ? fur : dark, cfg.innerCol, earUp ? 0.22 : -0.25);
        if (isCat) {
          g.fillStyle = fur;
          g.beginPath(); g.moveTo(hx - 13, hy - 1); g.lineTo(hx - 19.5, hy + 3); g.lineTo(hx - 12, hy + 8); g.closePath(); g.fill();
          g.beginPath(); g.moveTo(hx + 13, hy - 1); g.lineTo(hx + 19.5, hy + 3); g.lineTo(hx + 12, hy + 8); g.closePath(); g.fill();
        }
        g.fillStyle = KOPF || fur;
        g.beginPath(); g.ellipse(hx, hy, isCat ? 16 : 15.5, isCat ? 14 : 13.5, 0, 0, Math.PI * 2); g.fill();
        if (isCat) { g.fillStyle = dark; [-4, 1, 6].forEach((sx) => { g.beginPath(); g.roundRect(hx + sx - 1.2 + offX * 0.3, hy - 13, 2.4, 6.2, 1.2); g.fill(); }); }
        g.fillStyle = light; g.beginPath(); g.ellipse(hx + offX, hy + 5.5, isCat ? 8.5 : 9.2, isCat ? 6.2 : 6.8, 0, 0, Math.PI * 2); g.fill();
        if (!isW && fi) {
          g.strokeStyle = ink; g.lineWidth = 1.8; g.lineCap = 'round';
          [hx - 5.2 + offX * 0.85, hx + 6.4 + offX * 0.85].forEach((ex) => { g.beginPath(); g.arc(ex, hy - 1.5, 2.6, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); });
        } else {
          [hx - 5.2 + offX * 0.85, hx + 6.4 + offX * 0.85].forEach((ex) => {
            g.fillStyle = ink; g.beginPath(); g.ellipse(ex, hy - 2.2, isCat ? 2.4 : 2.3, isCat ? 3.2 : 2.8, 0, 0, Math.PI * 2); g.fill();
            g.fillStyle = cfg.glanzCol; g.beginPath(); g.arc(ex + 0.8, hy - 3.3, 0.9, 0, Math.PI * 2); g.fill();
          });
        }
        if (isCat) {
          g.fillStyle = cfg.cheekCol;
          g.beginPath(); g.ellipse(hx - 8.5 + offX * 0.5, hy + 4.5, 3.0, 2.0, 0, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.ellipse(hx + 9.5 + offX * 0.5, hy + 4.5, 2.6, 1.8, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = cfg.noseCol; g.beginPath(); g.moveTo(hx - 2.4 + offX, hy + 2.2); g.lineTo(hx + 2.4 + offX, hy + 2.2); g.lineTo(hx + offX, hy + 5.2); g.closePath(); g.fill();
          g.fillStyle = cfg.glanzCol; g.beginPath(); g.arc(hx + 0.9 + offX, hy + 3.0, 0.65, 0, Math.PI * 2); g.fill();
          g.strokeStyle = ink; g.lineWidth = 1.2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(hx + offX, hy + 5.2); g.quadraticCurveTo(hx - 2.5 + offX, hy + 8.3, hx - 5 + offX, hy + 6.9);
          g.moveTo(hx + offX, hy + 5.2); g.quadraticCurveTo(hx + 2.5 + offX, hy + 8.3, hx + 4.8 + offX, hy + 6.9); g.stroke();
        } else {
          g.fillStyle = cfg.noseCol; g.beginPath(); g.ellipse(hx + offX, hy + 3.2, 3.8, 2.9, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = cfg.glanzCol; g.beginPath(); g.ellipse(hx + 1.2 + offX, hy + 2.2, 1.1, 0.7, -0.3, 0, Math.PI * 2); g.fill();
          g.strokeStyle = ink; g.lineWidth = 1.25; g.lineCap = 'round';
          g.beginPath(); g.moveTo(hx + offX, hy + 6.1); g.quadraticCurveTo(hx - 3 + offX, hy + 9.0, hx - 5.2 + offX, hy + 7.6);
          g.moveTo(hx + offX, hy + 6.1); g.quadraticCurveTo(hx + 3 + offX, hy + 9.0, hx + 5.2 + offX, hy + 7.6); g.stroke();
        }
        if (BAND) {
          g.fillStyle = BAND; g.beginPath(); g.roundRect(hx - 13, hy + 12, 26, 5.4, 2.6); g.fill();
          g.fillStyle = roleCol('C', lt(BAND, 0.55)); g.beginPath(); g.arc(hx + offX * 0.5, hy + 19.6, 2.8, 0, Math.PI * 2); g.fill();
        }
      };
      g.save();
      if (spec.gr) { g.translate(62, 90); g.scale(spec.gr, spec.gr); g.translate(-62, -90); }
      g.lineJoin = 'round'; g.lineCap = 'round';
      if (ang === 'f') {
        const cx = 64, bobY = isW ? Math.abs(sw) * -1.2 : 0;
        drawTail(g, tail, cx + 12, 78 + kurz, fur, isCat ? dark : light, 0.55, sw * 0.15);
        drawLeg(g, cx - 13, 66 + kurz, -sw * 2, 89, fern, pawDark, lw * 0.9);
        drawLeg(g, cx + 13, 66 + kurz, sw * 2, 89, fern, pawDark, lw * 0.9);
        g.fillStyle = fur; g.beginPath(); g.ellipse(cx, 66 + kurz + bobY, 19 * spec.scaleX, 22 * spec.scaleY, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = light; g.beginPath(); g.ellipse(cx, 68 + kurz + bobY, 12, 16, 0, 0, Math.PI * 2); g.fill();
        drawLeg(g, cx - 8, 69 + kurz, sw * 2.5, 90, fur, pawLight, lw);
        drawLeg(g, cx + 8, 69 + kurz, -sw * 2.5, 90, fur, pawLight, lw);
        drawFace5(cx, 36 + kurz + bobY, 0);
      } else if (ang === 'q') {
        const cx = 62;
        drawTail(g, tail, cx - 19, 75 + kurz, fur, isCat ? dark : light, -0.68, sw * 0.14);
        drawLeg(g, cx - 14, 64 + kurz, -sw * 5, 89, fern, pawDark, lw);
        drawLeg(g, cx + 10, 64 + kurz, sw * 5, 89, fern, pawDark, lw);
        g.fillStyle = fur; g.beginPath(); g.ellipse(cx - 2, 61 + kurz, 24 * spec.scaleX, 15.5 * spec.scaleY, -0.05, 0, Math.PI * 2); g.fill();
        g.fillStyle = light; g.beginPath(); g.ellipse(cx + 4, 67 + kurz, 15, 7.5, 0, 0, Math.PI * 2); g.fill();
        drawLeg(g, cx - 7, 66 + kurz, sw * 5, 89.5, fur, pawLight, lw);
        drawLeg(g, cx + 16, 66 + kurz, -sw * 5, 89.5, fur, pawLight, lw);
        drawFace5(cx + 15, 36 + kurz, 2.2);
      } else if (ang === 'qb') {
        const cx = 64, earUp = ears === 'steh' || ears === 'katze' || ears === 'lang';
        drawLeg(g, cx + 12, 62 + kurz, sw * 5, 89, fern, pawDark, lw);
        g.fillStyle = dk(KOPF || fur, 0.05); g.beginPath(); g.ellipse(cx + 16, 36 + kurz, 14.5, 12.5, 0, 0, Math.PI * 2); g.fill();
        drawEar(g, ears, cx + 23, 27 + kurz, dk(isCat ? fur : dark, 0.12), dk(cfg.innerCol, 0.12), earUp ? 0.25 : -0.2);
        if (BAND) { g.fillStyle = BAND; g.beginPath(); g.roundRect(cx + 5, 44 + kurz, 21, 5, 2.4); g.fill(); }
        g.fillStyle = fur; g.beginPath(); g.ellipse(cx - 2, 62 + kurz, 23 * spec.scaleX, 16 * spec.scaleY, 0, 0, Math.PI * 2); g.fill();
        if (isCat) { g.fillStyle = dark; [-10, -2, 6].forEach((sx) => { g.beginPath(); g.roundRect(cx + sx, 49 + kurz, 4, 11, 2); g.fill(); }); }
        g.fillStyle = dk(fur, 0.08); g.beginPath(); g.ellipse(cx - 14, 68 + kurz, 12, 9, 0, 0, Math.PI * 2); g.fill();
        drawLeg(g, cx - 14, 66 + kurz, -sw * 5, 89.5, fur, pawLight, lw);
        drawLeg(g, cx + 4, 66 + kurz, sw * 5, 89.5, fur, pawLight, lw);
        drawTail(g, tail, cx - 18, 63 + kurz, fur, isCat ? dark : light, -0.35, sw * 0.18);
      } else { // 'b'
        const cx = 64, earUp = ears === 'steh' || ears === 'katze' || ears === 'lang';
        drawLeg(g, cx - 11, 66 + kurz, -sw * 2, 89.5, fern, pawDark, lw);
        drawLeg(g, cx + 11, 66 + kurz, sw * 2, 89.5, fern, pawDark, lw);
        g.fillStyle = fur; g.beginPath(); g.ellipse(cx, 66 + kurz, 20 * spec.scaleX, 22 * spec.scaleY, 0, 0, Math.PI * 2); g.fill();
        if (isCat) { g.fillStyle = dark; [-12, -4, 4].forEach((dy) => { g.beginPath(); g.roundRect(cx - 12, 60 + kurz + dy, 24, 3.6, 1.8); g.fill(); }); }
        drawEar(g, ears, cx - 11, 27 + kurz, dk(isCat ? fur : dark, 0.14), dk(cfg.innerCol, 0.12), earUp ? -0.3 : 0.25);
        drawEar(g, ears, cx + 11, 27 + kurz, dk(isCat ? fur : dark, 0.14), dk(cfg.innerCol, 0.12), earUp ? 0.3 : -0.25);
        g.fillStyle = KOPF || fur; g.beginPath(); g.ellipse(cx, 36 + kurz, 15.5, 13.5, 0, 0, Math.PI * 2); g.fill();
        if (BAND) { g.fillStyle = BAND; g.beginPath(); g.roundRect(cx - 13, 47 + kurz, 26, 5.2, 2.4); g.fill(); }
        drawTail(g, tail, cx + 6, 80 + kurz, dk(fur, 0.05), isCat ? dark : light, 0.35, sw * 0.2);
      }
      g.restore();
      return;
    }

    g.save();
    if (spec.gr) { g.translate(62, 90); g.scale(spec.gr, spec.gr); g.translate(-62, -90); }
    g.lineJoin = 'round';
    g.lineCap = 'round';

    if (pose === 'walk' || pose === 'pee') {
      const ph = fi / 4 * Math.PI * 2;
      const s = pose === 'pee' ? 0 : Math.sin(ph);
      const by = 58 + kurz - (pose === 'pee' ? 0 : Math.abs(Math.cos(ph)) * 1.4);
      drawTail(g, tail, 33, by - 5, fur, isCat ? dark : light, 0, s * 0.14);
      drawLeg(g, 41, by + 6, -s * 7.5, 89.5, fern, pawDark, isCat ? 7.6 : 8.4);
      drawLeg(g, 77, by + 6, s * 7.5, 89.5, fern, pawDark, isCat ? 7.6 : 8.4);

      g.save();
      g.translate(58, by);
      g.scale(spec.scaleX, spec.scaleY);
      g.fillStyle = fur; g.fill(bodyP);
      drawPattern(g, pat, bodyP, dark, light, cfg.spots, isCat && !cfg.spots);
      g.fillStyle = light; g.fill(bellyP);
      g.restore();

      if (pose === 'pee') {
        g.strokeStyle = fur; g.lineWidth = 8.2;
        g.beginPath(); g.moveTo(45, by + 6); g.quadraticCurveTo(34, by, 26, by - 6); g.stroke();
        g.fillStyle = pawLight; g.beginPath(); g.ellipse(25, by - 6.5, 4.6, 2.8, -0.4, 0, Math.PI * 2); g.fill();
      } else {
        drawLeg(g, 47, by + 6, s * 7.5, 89.5, fur, pawLight, isCat ? 7.6 : 8.4);
      }
      drawLeg(g, 83, by + 6, -s * 7.5, 89.5, fur, pawLight, isCat ? 7.6 : 8.4);

      // Kurzer weicher Halsübergang
      g.fillStyle = fur;
      g.beginPath(); g.ellipse(84, by - 9, 10, 11, 0.35, 0, Math.PI * 2); g.fill();

      drawHead(g, spec, {
        x: 92, y: by - 18, fur, dark, light,
        earCol: isCat ? fur : dark, innerCol: cfg.innerCol, ink,
        noseCol: cfg.noseCol, tongueCol: cfg.tongueCol, cheekCol: cfg.cheekCol, glanzCol: cfg.glanzCol,
        ears, mood: 'open', isCat, spots: cfg.spots, mask: pat === 'maske',
      });
    } else if (pose === 'sit_q') {
      // Phase 4: Dreiviertel-Ansicht von vorn — Tier schaut den Spieler warm an
      const cx = 64, hx = 66, hy = isCat ? 35 : 36;
      drawTail(g, tail, cx - 18, 79, fur, isCat ? dark : light, -0.68, fi ? 0.14 : -0.04);
      g.fillStyle = dk(fur, 0.08);
      g.beginPath(); g.ellipse(cx - 12, 81, 14, 10, 0.15, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(cx, 66); g.scale(spec.scaleX * 0.94, spec.scaleY);
      g.fillStyle = fur; g.beginPath(); g.ellipse(0, 0, 20, 24, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = light; g.beginPath(); g.ellipse(4, 3, 11.5, 17, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      // Vorderpfoten nebeneinander
      drawLeg(g, cx - 8, 69, -1, 89.5, fur, pawLight, isCat ? 7.6 : 8.4);
      drawLeg(g, cx + 10, 69, 2, 89.5, fur, pawLight, isCat ? 7.6 : 8.4);
      // Halsband mit kleinem Anhänger (Hund)
      if (BAND) {
        g.fillStyle = BAND; g.beginPath(); g.roundRect(cx - 13, 47, 28, 5.8, 2.8); g.fill();
        g.fillStyle = roleCol('C', lt(BAND, 0.55)); g.beginPath(); g.arc(cx + 3, 55.5, 2.8, 0, Math.PI * 2); g.fill();
      }
      // Ohren (fernes Ohr leicht dunkler)
      const earUp = ears === 'steh' || ears === 'katze' || ears === 'lang';
      drawEar(g, ears, hx - 11, hy - (earUp ? 10 : 4), dk(isCat ? fur : dark, 0.18), dk(cfg.innerCol, 0.12), earUp ? -0.32 : 0.25);
      drawEar(g, ears, hx + 11, hy - (earUp ? 9 : 4), isCat ? fur : dark, cfg.innerCol, earUp ? 0.22 : -0.25);
      // Wangenbüschel (Katze)
      if (isCat) {
        g.fillStyle = fur;
        g.beginPath(); g.moveTo(hx - 13, hy - 1); g.lineTo(hx - 20, hy + 3); g.lineTo(hx - 12, hy + 8); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(hx + 13, hy - 1); g.lineTo(hx + 19, hy + 3); g.lineTo(hx + 12, hy + 8); g.closePath(); g.fill();
      }
      // Runder 3/4-Kopf
      g.fillStyle = KOPF || fur;
      g.beginPath(); g.ellipse(hx, hy, isCat ? 16 : 15.5, isCat ? 14 : 13.5, 0, 0, Math.PI * 2); g.fill();
      // Stirnstreifen (Katze)
      if (isCat) {
        g.fillStyle = dark;
        [-4, 1, 6].forEach((sx) => { g.beginPath(); g.roundRect(hx + sx - 1, hy - 13, 2.4, 6.2, 1.2); g.fill(); });
      }
      // Helle Schnauze
      g.fillStyle = light;
      g.beginPath(); g.ellipse(hx + 2, hy + 5.5, isCat ? 8.5 : 9.2, isCat ? 6.2 : 6.8, 0, 0, Math.PI * 2); g.fill();
      // Augen (beide sichtbar, mit Glanzpunkt)
      if (fi) {
        g.strokeStyle = ink; g.lineWidth = 1.8; g.lineCap = 'round';
        [[hx - 5.2, hy - 1.5], [hx + 7.2, hy - 1.5]].forEach(([ex, ey]) => { g.beginPath(); g.arc(ex, ey, 2.6, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); });
      } else {
        [[hx - 5.2, hy - 2.2], [hx + 7.2, hy - 2.2]].forEach(([ex, ey]) => {
          g.fillStyle = ink; g.beginPath(); g.ellipse(ex, ey, isCat ? 2.4 : 2.3, isCat ? 3.2 : 2.8, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = cfg.glanzCol; g.beginPath(); g.arc(ex + 0.8, ey - 1.1, 0.9, 0, Math.PI * 2); g.fill();
        });
      }
      if (isCat) {
        g.fillStyle = cfg.cheekCol;
        g.beginPath(); g.ellipse(hx - 8.5, hy + 4.5, 3.0, 2.0, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(hx + 10.5, hy + 4.5, 2.6, 1.8, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = cfg.noseCol; g.beginPath(); g.moveTo(hx - 0.5, hy + 2.2); g.lineTo(hx + 4.5, hy + 2.2); g.lineTo(hx + 2, hy + 5.2); g.closePath(); g.fill();
        g.fillStyle = cfg.glanzCol; g.beginPath(); g.arc(hx + 2.9, hy + 3.0, 0.65, 0, Math.PI * 2); g.fill();
        g.strokeStyle = ink; g.lineWidth = 1.25; g.lineCap = 'round';
        g.beginPath(); g.moveTo(hx + 2, hy + 5.2); g.quadraticCurveTo(hx - 0.5, hy + 8.5, hx - 3, hy + 7.0); g.moveTo(hx + 2, hy + 5.2); g.quadraticCurveTo(hx + 4.5, hy + 8.5, hx + 6.8, hy + 7.0); g.stroke();
        g.strokeStyle = lt(ink, 0.55); g.lineWidth = 0.9;
        g.beginPath(); g.moveTo(hx - 6, hy + 5.2); g.lineTo(hx - 18, hy + 3.6); g.moveTo(hx - 6, hy + 7.0); g.lineTo(hx - 17, hy + 8.4);
        g.moveTo(hx + 9, hy + 5.2); g.lineTo(hx + 21, hy + 3.6); g.moveTo(hx + 9, hy + 7.0); g.lineTo(hx + 20, hy + 8.4); g.stroke();
      } else {
        g.fillStyle = cfg.noseCol; g.beginPath(); g.ellipse(hx + 2, hy + 3.2, 3.8, 2.9, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = cfg.glanzCol; g.beginPath(); g.ellipse(hx + 3.2, hy + 2.2, 1.1, 0.7, -0.3, 0, Math.PI * 2); g.fill();
        g.strokeStyle = ink; g.lineWidth = 1.3; g.lineCap = 'round';
        g.beginPath(); g.moveTo(hx + 2, hy + 6.1); g.quadraticCurveTo(hx - 1, hy + 9.2, hx - 3.5, hy + 7.8); g.moveTo(hx + 2, hy + 6.1); g.quadraticCurveTo(hx + 5, hy + 9.2, hx + 7.5, hy + 7.8); g.stroke();
      }
    } else if (pose === 'sit' || pose === 'bark' || pose === 'blink') {
      drawTail(g, tail, 40, 82, fur, isCat ? dark : light, -0.75, fi ? 0.12 : 0);
      g.save();
      g.translate(59, 63);
      g.scale(spec.scaleX, spec.scaleY);
      g.fillStyle = fur; g.fill(sitP);
      drawPattern(g, pat, sitP, dark, light, cfg.spots, isCat && !cfg.spots);
      // Helle Brust
      g.fillStyle = light;
      g.beginPath(); g.ellipse(9, 2, 8.8, 16, -0.14, 0, Math.PI * 2); g.fill();
      g.restore();

      // Sitz-Schenkel + Vorderpfoten
      g.fillStyle = dk(fur, 0.06);
      g.beginPath(); g.ellipse(47, 83, 14, 7.5, 0, 0, Math.PI * 2); g.fill();
      drawLeg(g, 66, 68, 0, 89.5, fur, pawLight, isCat ? 7.4 : 8.2);
      drawLeg(g, 76, 68, 1, 89.5, fur, pawLight, isCat ? 7.4 : 8.2);

      // Halsübergang
      g.fillStyle = fur;
      g.beginPath(); g.ellipse(69, 47, 10.5, 11, -0.35, 0, Math.PI * 2); g.fill();

      drawHead(g, spec, {
        x: isCat ? 72 : 76, y: isCat ? 33 : 35, fur, dark, light,
        earCol: isCat ? fur : dark, innerCol: cfg.innerCol, ink,
        noseCol: cfg.noseCol, tongueCol: cfg.tongueCol, cheekCol: cfg.cheekCol, glanzCol: cfg.glanzCol,
        ears, mood: pose === 'bark' ? 'bark' : (pose === 'blink' || (!isCat && fi)) ? 'closed' : 'open',
        isCat, spots: cfg.spots, mask: pat === 'maske',
      });
    } else if (pose === 'sleep' || pose === 'lie') {
      drawTail(g, tail, 36, 77, fur, isCat ? dark : light, -1.05, 0);
      g.save();
      g.translate(62, 74);
      g.scale(spec.scaleX * 1.12, spec.scaleY * (1.02 + fi * 0.04));
      g.fillStyle = fur; g.fill(bodyP);
      drawPattern(g, pat, bodyP, dark, light, cfg.spots, isCat && !cfg.spots);
      g.fillStyle = light; g.fill(bellyP);
      g.restore();

      g.strokeStyle = fur; g.lineWidth = 7.4;
      g.beginPath(); g.moveTo(86, 83); g.lineTo(107, 87); g.stroke();
      g.fillStyle = pawLight; g.beginPath(); g.ellipse(109, 88, 5, 3, 0, 0, Math.PI * 2); g.fill();

      g.save();
      g.translate(95, pose === 'sleep' ? 72 : 66);
      g.scale(0.88, 0.88);
      drawHead(g, spec, {
        x: 0, y: 0, fur, dark, light,
        earCol: isCat ? fur : dark, innerCol: cfg.innerCol, ink,
        noseCol: cfg.noseCol, tongueCol: cfg.tongueCol, cheekCol: cfg.cheekCol, glanzCol: cfg.glanzCol,
        ears, mood: (pose === 'sleep' || fi) ? 'closed' : 'open', isCat, spots: cfg.spots, mask: pat === 'maske',
      });
      g.restore();

      if (pose === 'sleep' && fi) {
        g.fillStyle = cfg.sleepCol || ink;
        g.font = '800 13px sans-serif'; g.fillText('z', 105, 48);
        g.font = '800 9.5px sans-serif'; g.fillText('z', 115, 38);
      }
    } else if (pose === 'dig') {
      drawTail(g, tail, 33, 47, fur, isCat ? dark : light, 0.12, fi ? 0.2 : -0.05);
      drawLeg(g, 40, 56, -4, 89.5, fern, pawDark, isCat ? 7.4 : 8.2);
      drawLeg(g, 47, 56, 3, 89.5, fur, pawLight, isCat ? 7.4 : 8.2);
      g.save();
      g.translate(60, 58);
      g.rotate(0.32);
      g.scale(spec.scaleX * 0.96, spec.scaleY);
      g.fillStyle = fur; g.fill(bodyP);
      drawPattern(g, pat, bodyP, dark, light, cfg.spots, isCat && !cfg.spots);
      g.fillStyle = light; g.fill(bellyP);
      g.restore();

      drawLeg(g, 76, 66, fi ? -4 : 6, fi ? 81 : 88.5, fern, pawDark, isCat ? 7.4 : 8.2);
      drawLeg(g, 82, 66, fi ? 7 : -3, fi ? 88.5 : 80.5, fur, pawLight, isCat ? 7.4 : 8.2);

      drawHead(g, spec, {
        x: 92, y: isCat ? 63 : 68, fur, dark, light,
        earCol: isCat ? fur : dark, innerCol: cfg.innerCol, ink,
        noseCol: cfg.noseCol, tongueCol: cfg.tongueCol, cheekCol: cfg.cheekCol, glanzCol: cfg.glanzCol,
        ears, mood: isCat ? 'closed' : 'open', isCat, spots: cfg.spots, mask: pat === 'maske', rot: 0.22,
      });

      g.fillStyle = cfg.crumbCol || dk(roleCol('E', '#7a5a3a'), 0.1);
      [[105, 76], [112, 70], [100, 69]].forEach(([x, y], i) => {
        g.beginPath(); g.arc(x + (fi ? i * 2 : -i), y - (fi ? 3 : 0), 2.3 - i * 0.25, 0, Math.PI * 2); g.fill();
      });
    } else if (pose === 'stretch') { // Strecken: Vorderpfoten flach vorn, Rücken durchgebogen, Po hoch, Schwanz aufgestellt
      drawTail(g, tail, 30, 48, fur, isCat ? dark : light, -1.48, fi ? 0.16 : -0.14);
      drawLeg(g, 34, 52, 4, 88.5, fern, pawDark, isCat ? 7.4 : 8.2);
      drawLeg(g, 42, 52, 2, 88.5, fur, pawLight, isCat ? 7.4 : 8.2);
      drawLeg(g, 75, 76, 22 + fi * 1.5, 88.5, fern, pawDark, isCat ? 7.0 : 7.8);
      g.save();
      g.translate(58, 66);
      g.rotate(0.46);
      g.scale(spec.scaleX * 1.06, spec.scaleY * 0.92);
      g.fillStyle = fur; g.fill(bodyP);
      drawPattern(g, pat, bodyP, dark, light, cfg.spots, isCat && !cfg.spots);
      g.fillStyle = light; g.fill(bellyP);
      g.restore();
      drawLeg(g, 71, 78, 25 + fi * 1.5, 89, fur, pawLight, isCat ? 7.0 : 7.8);
      drawHead(g, spec, {
        x: 89, y: isCat ? 67 + fi * 0.8 : 71, fur, dark, light,
        earCol: isCat ? fur : dark, innerCol: cfg.innerCol, ink,
        noseCol: cfg.noseCol, tongueCol: cfg.tongueCol, cheekCol: cfg.cheekCol, glanzCol: cfg.glanzCol,
        ears, mood: 'closed', isCat, spots: cfg.spots, mask: pat === 'maske', rot: 0.18,
      });
    } else { // belly: auf dem Rücken, freut sich beim Streicheln
      if (pose !== 'belly' && typeof console !== 'undefined') console.error('drawQuadruped: unbekannte Pose', pose);
      drawTail(g, tail, 36, 80, fur, isCat ? dark : light, -0.78, fi ? 0.18 : -0.08);
      drawLeg(g, 41, 78, -11 + fi * 2, 60, fern, pawDark, 7.2);
      g.save();
      g.translate(58, 78);
      g.rotate(-0.06);
      g.scale(spec.scaleX * 1.04, spec.scaleY);
      g.fillStyle = fur; g.fill(bodyP);
      drawPattern(g, pat, bodyP, dark, light, cfg.spots, isCat && !cfg.spots);
      g.fillStyle = light;
      g.beginPath(); g.ellipse(2, -5, 22, 7.5, 0, 0, Math.PI * 2); g.fill();
      g.restore();

      drawLeg(g, 49, 75, -6, 58 - fi, fur, pawLight, 7.2);
      drawLeg(g, 74, 74, 9, 63 - fi * 1.5, fur, pawLight, 7.2);
      drawHead(g, spec, {
        x: 96, y: 76, fur, dark, light,
        earCol: isCat ? fur : dark, innerCol: cfg.innerCol, ink,
        noseCol: cfg.noseCol, tongueCol: cfg.tongueCol, cheekCol: cfg.cheekCol, glanzCol: cfg.glanzCol,
        ears, mood: 'happy', isCat, spots: cfg.spots, mask: pat === 'maske', rot: 0.28,
      });
    }
    g.restore();
  };

  // Öffentliche Drop-in-Signaturen
  const drawDog = (g, o, pose, f) => {
    const [fur, dark, light, spots, , kopf] = (typeof DOGFUR !== 'undefined' && DOGFUR[o && o.fur]) || ['#a87447', '#6c4424', '#f2dfc0', null];
    const hc = (typeof HAUSC !== 'undefined' && HAUSC) || {}, R = HUNDRASSE[o && o.rasse] || HUNDRASSE.mix;
    drawQuadruped(g, {
      kopf,
      species: R.form || 'dog',
      isCat: false,
      band: typeof halsband === 'function' ? halsband() : null,
      pose,
      f,
      fur,
      dark,
      light,
      spots,
      ears: (o && o.ears) || 'klapp',
      tail: (o && o.tail) || 'rute',
      pattern: spots ? 'flecken' : R.muster || 'uni',
      ink: hc.hundTinte || roleCol('K', '#2b241d'),
      noseCol: hc.hundTinte || roleCol('K', '#2b241d'),
      innerCol: lt(fur, 0.35),
      tongueCol: hc.hundZungeFroh || hc.hundZunge || roleCol('R', '#d45c5c'),
      cheekCol: 'rgba(218,125,120,0.45)',
      glanzCol: hc.hundGlanz || '#ffffff',
      crumbCol: hc.hundKruemel || dk(roleCol('E', '#6e5034'), 0.1),
    });
  };

  const drawCat = (g, C, G, pose, f) => {
    const c = C || {};
    const gc = G || {};
    const fur = c.fur || '#d99a52';
    const dark = c.dark || dk(fur, 0.25);
    const light = c.light || lt(fur, 0.32);
    const pat = c.patch ? 'flecken' : (c.stripe === false ? 'uni' : 'gestromt');
    drawQuadruped(g, {
      species: c.species || 'cat',
      isCat: true,
      band: c.band || null, // nur eigene Katzen (67-haustiere.js)
      pose,
      f,
      fur,
      dark,
      light,
      spots: c.patch || null,
      ears: c.ears || 'katze',
      tail: c.tail || 'katze',
      pattern: pat,
      ink: c.ink || roleCol('K', '#2b241d'),
      noseCol: c.pink || roleCol('R', '#d98a8c'),
      innerCol: c.pink || roleCol('R', '#e8b3b0'),
      tongueCol: c.pink || roleCol('R', '#d98a8c'),
      cheekCol: gc.katzeWange || 'rgba(218,125,120,0.45)',
      glanzCol: gc.katzeGlanz || '#ffffff',
      sleepCol: gc.katzeSchlaf || c.ink || roleCol('K', '#2b241d'),
      crumbCol: gc.katzeKruemel || dk(roleCol('E', '#6e5034'), 0.1),
    });
  };

  return { drawDog, drawCat, drawQuadruped };
})();
