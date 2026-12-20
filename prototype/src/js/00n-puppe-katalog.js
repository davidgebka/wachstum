// ---------- Offener Charakter-Katalog & Native 2D-Vektorfigur (Etappe 3b, P1, E18) ----------
// Alle Kategorien (Frisuren, Bärte, Brillen, Hüte, Oberteile, Muster, Hosen, Schuhe, Extras) liegen als offenes,
// datengetriebenes Register (`PUP_KAT`) vor – keinerlei fest codierte Arten oder Regionen im Renderer.
// Regionen (REG.chr) oder spätere Erweiterungen hängen Stücke einfach über `PUP_KAT.<kategorie>.add(...)` an.
// Gerendert wird dieselbe scharfe Bezier-Vektorfigur im 3D-Garten, im Charakter-Editor (`#chrPrev`) und in allen Vorschauen.
const PUP_KAT = (() => {
  const mk = (seed) => ({ items: Object.assign({}, seed), add(k, label, def) { this.items[k] = Object.assign({ n: label }, def || {}); return this; }, list() { return Object.keys(this.items); }, get(k) { return this.items[k]; } });
  const labels = {
    kurz: 'kurz', zopf: 'Zopf', locken: 'Locken', glatze: 'ohne', dutt: 'Dutt', bob: 'Bob', lang: 'lang',
    keiner: 'keiner', stoppel: 'Stoppel', schnurrbart: 'Schnurrbart', spitzbart: 'Spitzbart', vollbart: 'Vollbart',
    keine: 'keine', rund: 'rund', eckig: 'eckig',
    stroh: 'Strohhut', muetze: 'Mütze', sonne: 'Sonnenhut', kranz: 'Kranz', kappe: 'Kappe', kapuze: 'Kapuze', sugegasa: 'Sugegasa',
    tee: 'Shirt', hemd: 'Hemd', pulli: 'Pullover', regen: 'Regenjacke', winter: 'Wintermantel',
    uni: 'uni', streifen: 'Streifen', karo: 'Karo',
    hose: 'Hose', latz: 'Latzhose', shorts: 'Shorts', rock: 'Rock',
    stiefel: 'Stiefel', sandale: 'Sandalen', gummi: 'Gummistiefel',
    keins: 'keins', sommersprossen: 'Sprossen', brille: 'Brille', halstuch: 'Halstuch', guertel: 'Werkzeuggürtel',
  };
  return {
    labels,
    hair: mk({ dutt: { n: 'Dutt', bun: true }, kurz: { n: 'kurz' }, bob: { n: 'Bob' }, lang: { n: 'lang' }, zopf: { n: 'Zopf' }, locken: { n: 'Locken' }, glatze: { n: 'ohne' } }),
    beard: mk({ keiner: { n: 'keiner' }, stoppel: { n: 'Stoppel' }, schnurrbart: { n: 'Schnurrbart' }, spitzbart: { n: 'Spitzbart' }, vollbart: { n: 'Vollbart' } }),
    glasses: mk({ keine: { n: 'keine' }, rund: { n: 'rund' }, eckig: { n: 'eckig' } }),
    hat: mk({
      keiner: { n: 'keiner', full: false },
      stroh: { n: 'Strohhut', full: true },
      muetze: { n: 'Mütze', full: true },
      sonne: { n: 'Sonnenhut', full: true },
      kranz: { n: 'Kranz', full: false },
      kappe: { n: 'Kappe', full: true },
      kapuze: { n: 'Kapuze', full: true },
      sugegasa: { n: 'Sugegasa', full: true, region: 'jp' },
    }),
    top: mk({ tee: { n: 'Shirt' }, hemd: { n: 'Hemd' }, pulli: { n: 'Pullover', long: true }, regen: { n: 'Regenjacke', long: true, coat: true }, winter: { n: 'Wintermantel', long: true, coat: true } }),
    pattern: mk({ uni: { n: 'uni' }, streifen: { n: 'Streifen' }, karo: { n: 'Karo' } }),
    bottom: mk({ hose: { n: 'Hose' }, latz: { n: 'Latzhose' }, shorts: { n: 'Shorts', bare: true }, rock: { n: 'Rock', bare: true } }),
    boots: mk({ stiefel: { n: 'Stiefel' }, sandale: { n: 'Sandalen' }, gummi: { n: 'Gummistiefel' } }),
    extra: mk({ keins: { n: 'keins' }, sommersprossen: { n: 'Sprossen' }, brille: { n: 'Brille' }, halstuch: { n: 'Halstuch' }, guertel: { n: 'Werkzeuggürtel' } }),
    label: (k) => labels[k] || k,
    // Aktive Optionen einer Kategorie für eine Region (offen erweiterbar über REG.chr[k])
    forRegion(cat, reg) {
      const regCfg = reg && reg.chr;
      if (regCfg && Array.isArray(regCfg[cat])) return regCfg[cat];
      return this[cat] ? this[cat].list() : [];
    },
  };
})();

const NATIV_PUP = (() => {
  const toRgb = (hex) => {
    if (!hex || typeof hex !== 'string') return [120, 90, 70];
    if (hex.startsWith('rgb')) { const m = hex.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [120, 90, 70]; }
    const h = hex.replace('#', ''), n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const dk = (hex, a = 0.2) => { const [r, g, b] = toRgb(hex); const f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 - a)))); return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const lt = (hex, a = 0.2) => { const [r, g, b] = toRgb(hex); const f = (v) => Math.max(0, Math.min(255, Math.round(v + (255 - v) * a))); return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const rrect = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  const roleCol = (r, fb) => {
    try { const v = STYLE && STYLE.palette && STYLE.palette.rolle(r); return v && v !== '#ff00ff' ? v : fb; } catch (e) { return fb; }
  };
  const inkPal = () => ({
    ink: roleCol('K', '#1c1716'),
    cream: roleCol('C', '#f6eedb'),
    white: '#fffaf0',
    cheek: roleCol('P', '#d98d96'),
    red: roleCol('R', '#d93829'),
    yellow: roleCol('Y', '#e8ad2e'),
    straw: '#ecd49a',
    green: roleCol('G', '#2e6b22'),
    greenL: roleCol('LaubL', '#4c8c32'),
    blue: roleCol('Bu', '#3d6597'),
    terracotta: roleCol('Or', '#c9562a'),
    leather: roleCol('B', '#8c5530'),
    leatherD: '#5b351d',
    metal: roleCol('Metall', '#a9b4b4'),
  });

  // Löst Spiel-CHR-Objekt (Indizes oder Schlüssel) in saubere Darstellungswerte auf
  const resolveCfg = (ch, pose, f, back, blink, ex) => {
    const P = inkPal();
    const pickIdx = (arr, v, fb) => (typeof v === 'number' && arr[v] != null ? arr[v] : typeof v === 'string' && v.startsWith('#') ? v : fb);
    const skin = pickIdx(CHR.skin, ch.skin, '#f3c594');
    const hair = typeof ch.hair === 'number' ? (CHR.hair[ch.hair] || 'dutt') : (ch.hair || 'dutt');
    const hairCol = pickIdx(CHR.hairC, ch.hairC, '#7d4c2c');
    const beard = ch.beard || 'keiner';
    const glasses = ch.glasses && ch.glasses !== 'keine' ? ch.glasses : (ch.extra === 'brille' ? 'rund' : 'keine');
    const freckles = ch.extra === 'sommersprossen' || !!ch.freckles;
    const belt = ch.extra === 'guertel' || !!ch.belt;
    const neckScarf = ch.extra === 'halstuch';
    const pattern = ch.pattern || 'uni';
    const bottom = ch.pants || 'latz';
    const bottomCol = pickIdx(CHR.pantsC, ch.pantsC, P.green);
    let top = ch.topArt || 'tee';
    let topCol = pickIdx(CHR.top, ch.top, P.red);
    let hat = ch.hat || 'stroh';
    let boots = ch.bootArt || (ch.feet || 'stiefel');
    let bootCol = pickIdx(CHR.boots, ch.boots, '#6b4226');

    // Wetter-Überzüge (dressFor / ex.jacket)
    const w = ch.wear || '';
    if (w === 'regen' || (ex && ex.jacket)) { top = 'regen'; topCol = P.yellow; }
    else if (w === 'kalt' || w === 'schnee') { top = 'winter'; topCol = P.green; }
    if (ch.feet === 'gummi') { boots = 'gummi'; bootCol = P.yellow; }
    else if (ch.feet === 'sandale') { boots = 'sandale'; }
    if (w === 'regen' && !ex?.side) hat = 'kapuze';

    // Blickwinkel bestimmen: ex.angle ('f'|'q'|'s'|'qb'|'b') > back/side
    let angle = (ex && ex.angle) || (back ? 'b' : (ex && ex.side ? 's' : 'f'));
    const expr = (ex && ex.expr) || (blink ? 'blink' : pose === 'basket' || pose === 'reach' ? 'happy' : pose === 'dig' || pose === 'rake' || pose === 'water' ? 'focused' : 'neutral');

    // Lauf-/Arbeits-Phasen
    const wk = pose === 'walk' ? [0.75, 0, -0.75, 0][f % 4] : 0;
    const bob = pose === 'walk' ? (f % 2 ? -3 : 1) : (pose === 'idle' && f % 2 ? -1.5 : 0);
    const kneel = pose === 'kneel' ? 28 : (pose === 'sit' ? 22 : 0);
    return { P, angle, expr, skin, hair, hairCol, beard, glasses, freckles, belt, neckScarf, hat, top, topCol, pattern, bottom, bottomCol, boots, bootCol, stride: wk, armSwing: wk * 0.42, bob, kneel, pose, f, hold: (ex && ex.hold) || '', tool: (ex && ex.tool) || '' };
  };

  // ---------- Gemeinsame Teilzeichner (Vorn / 3/4 / Hinten) ----------
  const drawBraid = (g, x, y, col, colD, segs, sc, bowCol) => {
    g.save(); g.translate(x, y); g.scale(sc, sc);
    for (let i = 0; i < segs; i++) {
      g.fillStyle = i % 2 ? col : colD; g.beginPath(); g.ellipse(-4, i * 11 + 4, 12 - i * 1.1, 8, 0.35, 0, Math.PI * 2); g.fill();
      g.fillStyle = i % 2 ? colD : col; g.beginPath(); g.ellipse(4, i * 11 + 8, 12 - i * 1.1, 8, -0.35, 0, Math.PI * 2); g.fill();
    }
    const by = segs * 11 + 2;
    g.fillStyle = bowCol;
    g.beginPath(); g.ellipse(-8, by, 7, 4, -0.35, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(8, by, 7, 4, 0.35, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-2, by + 2); g.lineTo(-7, by + 12); g.lineTo(-2, by + 10); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(2, by + 2); g.lineTo(7, by + 12); g.lineTo(2, by + 10); g.closePath(); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(-5, by + 3); g.quadraticCurveTo(0, by + 16, 5, by + 3); g.closePath(); g.fill();
    g.restore();
  };

  const drawHatFront = (g, cx, hy, c, turn, back) => {
    const P = c.P, hat = c.hat; if (!hat || hat === 'keiner') return;
    const s = turn * 6;
    if (hat === 'stroh') {
      const col = P.straw;
      g.fillStyle = dk(col, 0.14); g.beginPath(); g.ellipse(cx + s * 0.4, hy - 23, 56, 13, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = col; g.beginPath(); g.ellipse(cx + s * 0.4, hy - 25, 55, 11, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(cx - 34 + s * 0.4, hy - 25); g.lineTo(cx - 31 + s * 0.4, hy - 54); g.quadraticCurveTo(cx + s * 0.4, hy - 60, cx + 31 + s * 0.4, hy - 54); g.lineTo(cx + 34 + s * 0.4, hy - 25); g.closePath(); g.fill();
      g.fillStyle = P.leather; rrect(g, cx - 33 + s * 0.4, hy - 35, 66, 9, 2); g.fill();
    } else if (hat === 'sonne') {
      const col = P.yellow;
      g.fillStyle = dk(col, 0.15); g.beginPath(); g.ellipse(cx + s * 0.5, hy - 21, 68, 17, -0.06, 0, Math.PI * 2); g.fill();
      g.fillStyle = col; g.beginPath(); g.ellipse(cx + s * 0.5, hy - 24, 67, 15, -0.06, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(cx - 34 + s * 0.4, hy - 25); g.bezierCurveTo(cx - 32 + s * 0.4, hy - 64, cx + 32 + s * 0.4, hy - 64, cx + 34 + s * 0.4, hy - 25); g.closePath(); g.fill();
      g.fillStyle = P.leather; g.beginPath(); g.ellipse(cx + s * 0.4, hy - 29, 34, 6, 0, 0, Math.PI * 2); g.fill();
      const rx = cx + (back ? 12 : 30);
      g.beginPath(); g.moveTo(rx, hy - 28); g.quadraticCurveTo(rx + 22, hy - 26, rx + 26, hy - 12); g.lineTo(rx + 18, hy - 13); g.quadraticCurveTo(rx + 14, hy - 22, rx, hy - 24); g.closePath(); g.fill();
    } else if (hat === 'kappe') {
      const col = P.green;
      g.fillStyle = col; g.beginPath(); g.arc(cx, hy - 20, 41, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = dk(col, 0.22); g.beginPath(); g.arc(cx, hy - 62, 4, 0, Math.PI * 2); g.fill();
      if (!back) { g.fillStyle = P.ink; g.beginPath(); g.ellipse(cx + turn * 26, hy - 20, turn > 0.6 ? 34 : 38, 9, turn * 0.08, 0, Math.PI * 2); g.fill(); }
    } else if (hat === 'muetze') {
      const col = P.terracotta;
      g.fillStyle = col; g.beginPath(); g.arc(cx, hy - 22, 42, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = lt(col, 0.2); g.beginPath(); g.arc(cx, hy - 65, 11, 0, Math.PI * 2); g.fill();
      g.fillStyle = dk(col, 0.14); rrect(g, cx - 44, hy - 30, 88, 17, 7); g.fill();
      g.strokeStyle = dk(col, 0.28); g.lineWidth = 1.8;
      for (let x = -34; x <= 34; x += 10) { g.beginPath(); g.moveTo(cx + x, hy - 29); g.lineTo(cx + x, hy - 14); g.stroke(); }
    } else if (hat === 'kapuze') {
      const col = c.top === 'regen' ? c.topCol : P.yellow;
      g.fillStyle = dk(col, 0.12);
      g.beginPath(); g.arc(cx, hy - 4, 48, Math.PI * 0.96, Math.PI * 2.04); g.quadraticCurveTo(cx + 48, hy + 26, cx + 38, hy + 36); g.lineTo(cx + 34, hy + 18); g.arc(cx, hy - 2, 40, 0, Math.PI, true); g.lineTo(cx - 38, hy + 36); g.quadraticCurveTo(cx - 48, hy + 26, cx - 48, hy - 4); g.closePath(); g.fill();
    } else if (hat === 'kranz') {
      for (let i = -3; i <= 3; i++) {
        g.fillStyle = i % 2 ? P.green : P.greenL;
        g.beginPath(); g.ellipse(cx + i * 12, hy - 24 + Math.abs(i) * 1.6, 9, 4.5, i * 0.16, 0, Math.PI * 2); g.fill();
      }
      const cols = [P.white, P.yellow, P.cheek, P.white, P.yellow];
      [-26, -13, 0, 13, 26].forEach((ox, i) => {
        const fx = cx + ox, fy = hy - 25 + Math.abs(ox) * 0.08; g.fillStyle = cols[i];
        for (let a = 0; a < 5; a++) { const ang = a * Math.PI * 2 / 5; g.beginPath(); g.arc(fx + Math.cos(ang) * 4.2, fy + Math.sin(ang) * 4.2, 3.2, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = P.yellow; g.beginPath(); g.arc(fx, fy, 2.4, 0, Math.PI * 2); g.fill();
      });
    } else if (hat === 'sugegasa') {
      const col = '#dfc487';
      g.fillStyle = dk(col, 0.16); g.beginPath(); g.moveTo(cx - 64, hy - 18); g.quadraticCurveTo(cx, hy - 48, cx + 64, hy - 18); g.quadraticCurveTo(cx, hy - 10, cx - 64, hy - 18); g.closePath(); g.fill();
      g.fillStyle = col; g.beginPath(); g.moveTo(cx - 62, hy - 20); g.lineTo(cx, hy - 62); g.lineTo(cx + 62, hy - 20); g.quadraticCurveTo(cx, hy - 12, cx - 62, hy - 20); g.closePath(); g.fill();
      g.strokeStyle = dk(col, 0.25); g.lineWidth = 1.6;
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx, hy - 60); g.lineTo(cx + i * 16, hy - 19); g.stroke(); }
      g.fillStyle = '#243554'; g.beginPath(); g.arc(cx, hy - 61, 4, 0, Math.PI * 2); g.fill();
    }
  };

  const drawBeltFront = (g, cx, by, P) => {
    g.fillStyle = P.leather; rrect(g, cx - 35, by - 4, 70, 9, 3); g.fill();
    g.fillStyle = P.metal; rrect(g, cx - 7, by - 6, 14, 13, 3); g.fill();
    g.fillStyle = P.leather; rrect(g, cx - 3, by - 3, 6, 7, 1); g.fill();
    g.fillStyle = P.leatherD; rrect(g, cx - 36, by + 2, 18, 22, 5); g.fill();
    g.fillStyle = P.metal; g.beginPath(); g.moveTo(cx - 31, by + 4); g.lineTo(cx - 27, by - 12); g.lineTo(cx - 23, by + 4); g.closePath(); g.fill();
    g.fillStyle = P.leatherD; rrect(g, cx + 18, by + 2, 18, 22, 5); g.fill();
    g.strokeStyle = P.metal; g.lineWidth = 2.6;
    g.beginPath(); g.arc(cx + 24, by - 7, 4, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx + 31, by - 7, 4, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = P.straw; g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(cx + 38, by + 12, 5, 8, 0.2, 0, Math.PI * 2); g.stroke();
  };

  // ---------- Dedizierte Seitenansicht (s) ----------
  const drawSide = (g, c) => {
    const P = c.P, cx = 120, hy = 92 + c.bob + c.kneel, ty = 148 + c.bob + c.kneel, by = 212 + c.bob + c.kneel;
    const colD = dk(c.hairCol, 0.22), colL = lt(c.hairCol, 0.22), topD = dk(c.topCol, 0.18), topL = lt(c.topCol, 0.18), botD = dk(c.bottomCol, 0.2), skinD = dk(c.skin, 0.16);
    const fullHat = !!(PUP_KAT.hat.get(c.hat) && PUP_KAT.hat.get(c.hat).full);
    const isLong = !!(PUP_KAT.top.get(c.top) && PUP_KAT.top.get(c.top).long);
    const fy = 286;

    const sideShoe = (fx, far) => {
      const bc = far ? dk(c.bootCol, 0.18) : c.bootCol, sc = dk(c.bootCol, 0.3);
      if (c.boots === 'gummi') {
        g.fillStyle = bc; rrect(g, fx - 11, fy - 24, 21, 26, 6); g.fill();
        g.beginPath(); g.moveTo(fx - 10, fy - 2); g.lineTo(fx + 16, fy - 2); g.quadraticCurveTo(fx + 24, fy - 1, fx + 23, fy + 5); g.lineTo(fx - 11, fy + 5); g.closePath(); g.fill();
        g.fillStyle = sc; rrect(g, fx - 11, fy + 3, 34, 5, 2.5); g.fill();
        if (!far) { g.fillStyle = 'rgba(255,255,255,0.42)'; rrect(g, fx - 6, fy - 20, 3.5, 16, 2); g.fill(); }
      } else if (c.boots === 'stiefel') {
        g.fillStyle = bc; rrect(g, fx - 10, fy - 14, 19, 17, 5); g.fill();
        g.beginPath(); g.moveTo(fx - 9, fy - 3); g.lineTo(fx + 15, fy - 3); g.quadraticCurveTo(fx + 23, fy - 2, fx + 22, fy + 5); g.lineTo(fx - 10, fy + 5); g.closePath(); g.fill();
        g.fillStyle = sc; rrect(g, fx - 10, fy + 3, 32, 4.5, 2); g.fill();
      } else {
        g.fillStyle = far ? skinD : c.skin; g.beginPath(); g.moveTo(fx - 9, fy - 3); g.lineTo(fx + 14, fy - 2); g.quadraticCurveTo(fx + 21, fy - 1, fx + 20, fy + 4.5); g.lineTo(fx - 9, fy + 4.5); g.closePath(); g.fill();
        g.fillStyle = P.leatherD; rrect(g, fx - 10, fy + 3.5, 31, 4, 2); g.fill();
        g.strokeStyle = P.leather; g.lineWidth = 4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(fx + 1, fy - 3); g.lineTo(fx + 12, fy + 2.5); g.stroke();
        g.beginPath(); g.moveTo(fx - 5, fy - 5); g.lineTo(fx - 1, fy + 3); g.stroke();
      }
    };

    // Haar hinten
    if (c.hair === 'dutt' && !fullHat) {
      g.fillStyle = colD; g.beginPath(); g.ellipse(cx - 37, hy - 28, 19, 17, -0.25, 0, Math.PI * 2); g.fill();
      g.fillStyle = c.hairCol; g.beginPath(); g.ellipse(cx - 39, hy - 30, 14, 12, -0.25, 0, Math.PI * 2); g.fill();
    } else if (c.hair === 'lang') {
      g.fillStyle = colD; g.beginPath(); g.moveTo(cx - 12, hy - 24); g.bezierCurveTo(cx - 44, hy - 10, cx - 48, hy + 48, cx - 34, hy + 86); g.quadraticCurveTo(cx - 14, hy + 78, cx - 10, hy + 54); g.closePath(); g.fill();
    } else if (c.hair === 'zopf') {
      g.save(); g.translate(cx - 24, hy + 24); g.rotate(0.18); drawBraid(g, 0, 0, c.hairCol, colD, 5, 0.78, P.red); g.restore();
    }

    // Hinterer Arm beim Gehen
    if (Math.abs(c.armSwing) > 0.1) {
      g.save(); g.translate(cx + 2, ty + 14); g.rotate(-c.armSwing * 0.75);
      g.fillStyle = isLong ? topD : skinD; rrect(g, -7, 0, 14, 42, 7); g.fill();
      g.fillStyle = c.top === 'winter' ? dk(P.leather, 0.2) : skinD; g.beginPath(); g.ellipse(0, 44, 6.5, 7.5, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    // Beine & Schuhe nach vorn
    const fx0 = cx - c.stride * 16, fx1 = cx + c.stride * 16;
    const drawLeg = (lx, far) => {
      if (c.bottom === 'shorts' || c.bottom === 'rock') { g.fillStyle = far ? skinD : c.skin; rrect(g, lx - 8, by + 24, 16, fy - by - 24, 6); g.fill(); }
      else { g.fillStyle = far ? botD : c.bottomCol; rrect(g, lx - 11, by + 12, 22, Math.max(12, fy - by - 14), 6); g.fill(); g.fillStyle = dk(c.bottomCol, 0.28); rrect(g, lx - 12, fy - 12, 24, 8, 3); g.fill(); }
      sideShoe(lx, far);
    };
    drawLeg(fx0, true); drawLeg(fx1, false);

    // Hose/Rock Seitenblock
    if (c.bottom === 'shorts') {
      g.fillStyle = c.bottomCol; g.beginPath(); g.moveTo(cx - 21, by); g.lineTo(cx + 22, by); g.quadraticCurveTo(cx + 26, by + 22, cx + 22, by + 40); g.lineTo(cx - 22, by + 40); g.quadraticCurveTo(cx - 26, by + 22, cx - 21, by); g.closePath(); g.fill();
      g.fillStyle = botD; rrect(g, cx - 23, by + 32, 46, 9, 3); g.fill();
      g.fillStyle = c.bottomCol; rrect(g, cx - 21, by, 43, 8, 3); g.fill();
    } else if (c.bottom === 'rock') {
      g.fillStyle = c.bottomCol; g.beginPath(); g.moveTo(cx - 19, by); g.lineTo(cx + 19, by); g.quadraticCurveTo(cx + 36, by + 28, cx + 38, by + 50); g.quadraticCurveTo(cx, by + 57, cx - 36, by + 50); g.quadraticCurveTo(cx - 34, by + 28, cx - 19, by); g.closePath(); g.fill();
      g.fillStyle = botD; rrect(g, cx - 19, by, 38, 7, 3); g.fill();
    } else {
      g.fillStyle = c.bottomCol; rrect(g, cx - 21, by - 4, 43, 30, 8); g.fill();
    }

    // Oberkörper Profil
    g.save(); g.beginPath();
    if (c.top === 'regen' || c.top === 'winter') {
      const h = c.top === 'winter' ? 92 : 88;
      g.moveTo(cx - 16, ty); g.lineTo(cx + 17, ty); g.bezierCurveTo(cx + 29, ty + 24, cx + 36, ty + 56, cx + 38, ty + h);
      g.quadraticCurveTo(cx + 2, ty + h + 7, cx - 32, ty + h); g.bezierCurveTo(cx - 32, ty + 54, cx - 26, ty + 20, cx - 16, ty);
    } else {
      g.moveTo(cx - 17, ty); g.lineTo(cx + 17, ty); g.bezierCurveTo(cx + 28, ty + 20, cx + 27, ty + 46, cx + 23, ty + 68);
      g.quadraticCurveTo(cx + 1, ty + 73, cx - 22, ty + 68); g.bezierCurveTo(cx - 26, ty + 46, cx - 27, ty + 20, cx - 17, ty);
    }
    g.closePath(); g.fillStyle = c.topCol; g.fill();
    g.save(); g.clip();
    if (c.top === 'tee' && c.pattern === 'streifen') { g.fillStyle = P.yellow; for (let y = ty + 8; y < ty + 68; y += 14) g.fillRect(cx - 40, y, 80, 6); }
    else if (c.top === 'tee' && c.pattern === 'karo') { g.fillStyle = 'rgba(255,250,240,0.32)'; for (let x = cx - 35; x < cx + 35; x += 14) g.fillRect(x, ty, 5, 76); for (let y = ty + 4; y < ty + 74; y += 14) g.fillRect(cx - 40, y, 80, 5); }
    g.restore();
    if (c.top === 'tee') { g.strokeStyle = P.cream; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 2, ty + 1); g.quadraticCurveTo(cx + 10, ty + 8, cx + 18, ty + 2); g.stroke(); }
    else if (c.top === 'pulli') { g.fillStyle = topD; rrect(g, cx - 23, ty + 58, 46, 11, 3); g.fill(); g.beginPath(); g.ellipse(cx + 1, ty + 2, 16, 6, 0, 0, Math.PI * 2); g.fill(); }
    else if (c.top === 'regen') {
      g.fillStyle = topD; g.beginPath(); g.moveTo(cx - 12, ty + 2); g.quadraticCurveTo(cx - 36, ty - 4, cx - 30, ty + 24); g.quadraticCurveTo(cx - 14, ty + 22, cx - 4, ty + 6); g.closePath(); g.fill();
      g.fillStyle = topL; g.strokeStyle = topD; g.lineWidth = 1.6; rrect(g, cx + 4, ty + 58, 18, 16, 3); g.fill(); g.stroke();
      g.strokeStyle = P.leatherD; g.lineWidth = 2; for (const yy of [ty + 30, ty + 48]) { g.beginPath(); g.moveTo(cx + 20, yy); g.lineTo(cx + 28, yy); g.stroke(); g.fillStyle = P.leather; rrect(g, cx + 24, yy - 3, 5, 6, 2); g.fill(); }
    } else if (c.top === 'winter') {
      g.fillStyle = P.cheek; rrect(g, cx - 23, ty - 6, 48, 19, 9); g.fill();
      g.fillStyle = dk(P.cheek, 0.14); rrect(g, cx + 8, ty + 10, 13, 38, 4); g.fill();
      g.strokeStyle = P.cheek; g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const fx = cx + 10 + i * 4.2; g.beginPath(); g.moveTo(fx, ty + 48); g.lineTo(fx, ty + 55); g.stroke(); }
    }
    if (c.neckScarf && c.top !== 'winter') { g.fillStyle = P.terracotta; rrect(g, cx - 21, ty - 4, 42, 13, 6); g.fill(); }
    g.restore();

    if (c.bottom === 'latz' && c.top !== 'regen' && c.top !== 'winter') {
      g.fillStyle = c.bottomCol; rrect(g, cx - 10, by - 38, 34, 40, 6); g.fill();
      g.save(); g.strokeStyle = c.bottomCol; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 12, ty + 3); g.lineTo(cx + 14, by - 34); g.stroke(); g.restore();
      g.fillStyle = P.yellow; g.beginPath(); g.arc(cx + 15, by - 33, 4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = botD; g.lineWidth = 1.6; rrect(g, cx + 4, by - 24, 14, 15, 3); g.stroke();
    }
    if (c.belt && c.top !== 'regen' && c.top !== 'winter') {
      g.fillStyle = P.leather; rrect(g, cx - 25, by - 4, 50, 9, 3); g.fill();
      g.fillStyle = P.metal; rrect(g, cx + 19, by - 6, 8, 13, 2); g.fill();
      g.fillStyle = P.leatherD; rrect(g, cx - 9, by + 1, 20, 23, 5); g.fill();
      g.strokeStyle = P.metal; g.lineWidth = 2.4; g.beginPath(); g.arc(cx - 2, by - 8, 3.6, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(cx + 4, by - 8, 3.6, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = P.straw; g.lineWidth = 2.2; g.beginPath(); g.ellipse(cx - 13, by + 12, 4, 7, 0.2, 0, Math.PI * 2); g.stroke();
    }

    // Hals
    g.fillStyle = c.skin; rrect(g, cx - 11, hy + 34, 22, 26, 7); g.fill();
    g.fillStyle = skinD; g.beginPath(); g.ellipse(cx + 1, hy + 39, 12, 5, 0, 0, Math.PI * 2); g.fill();

    // Kopf Seiten-Silhouette nach rechts (+x)
    g.fillStyle = c.skin; g.beginPath();
    g.moveTo(cx - 6, hy - 40);
    g.bezierCurveTo(cx + 22, hy - 40, cx + 35, hy - 22, cx + 35, hy - 4);
    g.quadraticCurveTo(cx + 43, hy + 4, cx + 37, hy + 10);
    g.lineTo(cx + 34, hy + 14);
    g.quadraticCurveTo(cx + 36, hy + 24, cx + 28, hy + 33);
    g.bezierCurveTo(cx + 16, hy + 43, cx - 16, hy + 42, cx - 28, hy + 26);
    g.bezierCurveTo(cx - 40, hy + 10, cx - 40, hy - 40, cx - 6, hy - 40);
    g.closePath(); g.fill();

    // Wange + Auge + Braue
    g.fillStyle = P.cheek; g.globalAlpha = 0.42; g.beginPath(); g.ellipse(cx + 16, hy + 14, 8.5, 5.5, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    const ex = cx + 21, ey = hy + 1;
    g.strokeStyle = dk(c.hairCol, 0.12); g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ex - 7, ey - 12); g.quadraticCurveTo(ex, ey - 16, ex + 7, ey - 12); g.stroke();
    if (c.expr === 'blink') { g.strokeStyle = P.ink; g.lineWidth = 2.8; g.beginPath(); g.moveTo(ex - 6, ey + 1); g.quadraticCurveTo(ex, ey + 6, ex + 6, ey + 1); g.stroke(); }
    else if (c.expr === 'happy') { g.strokeStyle = P.ink; g.lineWidth = 2.8; g.beginPath(); g.moveTo(ex - 6, ey + 3); g.quadraticCurveTo(ex, ey - 6, ex + 6, ey + 3); g.stroke(); }
    else { g.fillStyle = P.ink; g.beginPath(); g.ellipse(ex, ey + 1, 4.2, 5.3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = P.white; g.beginPath(); g.arc(ex + 1.2, ey - 1.2, 1.6, 0, Math.PI * 2); g.fill(); }

    // Bart Profil
    if (c.beard === 'vollbart') {
      g.fillStyle = colD; g.beginPath(); g.moveTo(cx + 2, hy + 14); g.quadraticCurveTo(cx + 26, hy + 14, cx + 35, hy + 15);
      g.bezierCurveTo(cx + 39, hy + 36, cx + 26, hy + 54, cx + 6, hy + 54); g.bezierCurveTo(cx - 10, hy + 54, cx - 14, hy + 36, cx - 6, hy + 20); g.closePath(); g.fill();
      g.fillStyle = c.hairCol; g.beginPath(); g.ellipse(cx + 28, hy + 15, 10, 5, 0.2, 0, Math.PI * 2); g.fill();
    } else if (c.beard === 'schnurrbart' || c.beard === 'spitzbart') {
      if (c.beard === 'spitzbart') { g.fillStyle = colD; g.beginPath(); g.ellipse(cx + 26, hy + 36, 8, 9, 0.2, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = c.hairCol; g.beginPath(); g.ellipse(cx + 28, hy + 15, 10, 5, 0.22, 0, Math.PI * 2); g.fill();
    }
    if (c.beard !== 'vollbart') { g.strokeStyle = P.ink; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 24, hy + 22); g.quadraticCurveTo(cx + 29, hy + 26, cx + 33, hy + 20); g.stroke(); }

    // Haar Profil
    if (c.hair !== 'glatze') {
      g.fillStyle = c.hairCol;
      if (!fullHat) {
        g.beginPath(); g.moveTo(cx - 8, hy + 26); g.bezierCurveTo(cx - 44, hy + 30, cx - 48, hy - 16, cx - 32, hy - 34);
        g.bezierCurveTo(cx - 12, hy - 52, cx + 26, hy - 48, cx + 36, hy - 20); g.quadraticCurveTo(cx + 32, hy - 10, cx + 20, hy - 16);
        g.quadraticCurveTo(cx + 8, hy - 20, cx - 2, hy - 4); g.quadraticCurveTo(cx - 12, hy + 10, cx - 8, hy + 26); g.closePath(); g.fill();
        if (c.hair === 'bob') { g.beginPath(); g.moveTo(cx - 40, hy - 2); g.bezierCurveTo(cx - 48, hy + 22, cx - 42, hy + 44, cx - 18, hy + 46); g.quadraticCurveTo(cx + 4, hy + 44, cx - 2, hy + 12); g.closePath(); g.fill(); }
        if (c.hair === 'locken') [[-28, -22, 15], [-12, -34, 16], [8, -34, 15], [24, -22, 13], [-36, 0, 15], [-32, 20, 14]].forEach(([ox, oy, rr]) => { g.beginPath(); g.arc(cx + ox, hy + oy, rr, 0, Math.PI * 2); g.fill(); });
        g.fillStyle = colL; g.beginPath(); g.ellipse(cx - 10, hy - 28, 15, 5, -0.25, 0, Math.PI * 2); g.fill();
      } else {
        g.beginPath(); g.moveTo(cx - 36, hy - 18); g.quadraticCurveTo(cx - 44, hy + 10, cx - 26, hy + 28); g.lineTo(cx - 10, hy + 20); g.lineTo(cx - 10, hy - 18); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx + 18, hy - 20); g.quadraticCurveTo(cx + 32, hy - 14, cx + 32, hy - 6); g.lineTo(cx + 14, hy - 12); g.closePath(); g.fill();
      }
    }

    // Ohr + Brille Profil
    g.fillStyle = c.skin; g.beginPath(); g.ellipse(cx - 4, hy + 5, 8.5, 11, -0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = skinD; g.beginPath(); g.ellipse(cx - 3, hy + 5, 3.8, 5.2, -0.1, 0, Math.PI * 2); g.fill();
    if (c.glasses === 'rund' || c.glasses === 'eckig') {
      g.strokeStyle = P.ink; g.lineWidth = 2.6;
      if (c.glasses === 'rund') { g.beginPath(); g.ellipse(ex + 1, ey + 1, 9.5, 11.5, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(ex - 8.5, ey); g.lineTo(cx - 4, ey + 1); g.stroke(); }
      else { rrect(g, ex - 8, ey - 8, 18, 18, 4); g.stroke(); g.beginPath(); g.moveTo(ex - 8, ey); g.lineTo(cx - 4, ey + 1); g.stroke(); }
    }

    // Hut Profil
    if (c.hat === 'stroh') {
      g.fillStyle = dk(P.straw, 0.14); g.beginPath(); g.ellipse(cx + 2, hy - 22, 56, 11, -0.06, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.straw; g.beginPath(); g.ellipse(cx + 2, hy - 25, 55, 9.5, -0.06, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(cx - 31, hy - 25); g.lineTo(cx - 28, hy - 52); g.quadraticCurveTo(cx, hy - 58, cx + 28, hy - 52); g.lineTo(cx + 32, hy - 25); g.closePath(); g.fill();
      g.fillStyle = P.leather; rrect(g, cx - 30, hy - 35, 61, 9, 2); g.fill();
    } else if (c.hat === 'sonne') {
      g.fillStyle = dk(P.yellow, 0.15); g.beginPath(); g.ellipse(cx + 4, hy - 21, 64, 14, -0.08, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.yellow; g.beginPath(); g.ellipse(cx + 4, hy - 24, 63, 12, -0.08, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(cx - 32, hy - 25); g.bezierCurveTo(cx - 30, hy - 60, cx + 30, hy - 60, cx + 32, hy - 25); g.closePath(); g.fill();
      g.fillStyle = P.leather; rrect(g, cx - 32, hy - 32, 64, 8, 3); g.fill();
      g.beginPath(); g.moveTo(cx - 30, hy - 28); g.quadraticCurveTo(cx - 46, hy - 18, cx - 50, hy - 6); g.lineTo(cx - 42, hy - 6); g.quadraticCurveTo(cx - 38, hy - 16, cx - 28, hy - 24); g.closePath(); g.fill();
    } else if (c.hat === 'kappe') {
      g.fillStyle = P.green; g.beginPath(); g.arc(cx - 2, hy - 20, 39, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = P.ink; g.beginPath(); g.ellipse(cx + 34, hy - 20, 24, 7, 0.08, 0, Math.PI * 2); g.fill();
      g.fillStyle = dk(P.green, 0.22); g.beginPath(); g.arc(cx - 2, hy - 60, 4, 0, Math.PI * 2); g.fill();
    } else if (c.hat === 'muetze') {
      g.fillStyle = P.terracotta; g.beginPath(); g.arc(cx - 2, hy - 22, 40, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = lt(P.terracotta, 0.2); g.beginPath(); g.arc(cx - 6, hy - 63, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = dk(P.terracotta, 0.14); rrect(g, cx - 42, hy - 30, 82, 16, 7); g.fill();
    } else if (c.hat === 'kapuze') {
      const col = c.top === 'regen' ? c.topCol : P.yellow;
      g.fillStyle = dk(col, 0.12); g.beginPath(); g.arc(cx - 4, hy - 4, 46, Math.PI * 0.45, Math.PI * 1.9, false); g.quadraticCurveTo(cx + 34, hy - 36, cx + 10, hy - 22); g.closePath(); g.fill();
    } else if (c.hat === 'sugegasa') {
      const col = '#dfc487';
      g.fillStyle = dk(col, 0.16); g.beginPath(); g.moveTo(cx - 62, hy - 18); g.quadraticCurveTo(cx, hy - 46, cx + 62, hy - 18); g.quadraticCurveTo(cx, hy - 10, cx - 62, hy - 18); g.closePath(); g.fill();
      g.fillStyle = col; g.beginPath(); g.moveTo(cx - 60, hy - 20); g.lineTo(cx, hy - 60); g.lineTo(cx + 60, hy - 20); g.quadraticCurveTo(cx, hy - 12, cx - 60, hy - 20); g.closePath(); g.fill();
      g.fillStyle = '#243554'; g.beginPath(); g.arc(cx, hy - 59, 4, 0, Math.PI * 2); g.fill();
    } else if (c.hat === 'kranz') {
      drawHatFront(g, cx, hy, c, 0.5, false);
    }

    // Vorderer Arm mit sanftem Randkontrast + Pose
    const armRot = c.pose === 'water' ? -0.95 : c.pose === 'basket' ? -0.65 : c.pose === 'dig' || c.pose === 'rake' ? -0.5 : c.armSwing + 0.08;
    g.save(); g.translate(cx - 2, ty + 14); g.rotate(armRot);
    if (isLong) {
      g.fillStyle = c.topCol; rrect(g, -9, -4, 18, 46, 9); g.fill();
      g.strokeStyle = topD; g.lineWidth = 1.4; g.stroke();
      if (c.top === 'winter') { g.fillStyle = P.leather; rrect(g, -10, 34, 20, 8, 4); g.fill(); }
      g.fillStyle = c.top === 'winter' ? P.leather : c.skin; g.beginPath(); g.ellipse(2, 47, 7.5, 8.5, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = c.skin; rrect(g, -6.5, 14, 13, 32, 6.5); g.fill();
      g.strokeStyle = skinD; g.lineWidth = 1.3; g.stroke();
      g.beginPath(); g.ellipse(2, 47, 6.8, 7.8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = c.topCol; rrect(g, -10, -5, 20, 24, 9); g.fill();
      g.fillStyle = topD; rrect(g, -10, 15, 20, 5, 2); g.fill();
    }
    if (c.pose === 'water') {
      // kleine Gießkanne in der Hand
      g.save(); g.translate(8, 48); g.rotate(0.75);
      g.fillStyle = P.green; rrect(g, -18, -8, 34, 28, 5); g.fill();
      g.beginPath(); g.moveTo(14, 2); g.lineTo(40, -14); g.lineTo(44, -8); g.lineTo(16, 12); g.closePath(); g.fill();
      g.strokeStyle = P.green; g.lineWidth = 5; g.beginPath(); g.arc(-2, -12, 16, Math.PI, 0); g.stroke();
      g.restore();
    }
    g.restore();
  };

  // ---------- Vorn / 3/4 / Hinten ----------
  const drawFrontBack = (g, c) => {
    const P = c.P, cx = 120, back = c.angle === 'b' || c.angle === 'qb', turn = c.angle === 'q' ? 0.34 : c.angle === 'qb' ? 0.5 : 0;
    const hy = 92 + c.bob + c.kneel, ty = 148 + c.bob + c.kneel, by = 212 + c.bob + c.kneel, fy = 286;
    const colD = dk(c.hairCol, 0.22), colL = lt(c.hairCol, 0.22), topD = dk(c.topCol, 0.18), topL = lt(c.topCol, 0.18), botD = dk(c.bottomCol, 0.2), skinD = dk(c.skin, 0.16);
    const fullHat = !!(PUP_KAT.hat.get(c.hat) && PUP_KAT.hat.get(c.hat).full);
    const isLong = !!(PUP_KAT.top.get(c.top) && PUP_KAT.top.get(c.top).long);

    // Haar hinten
    if (c.hair === 'dutt' && !fullHat) { const bx = cx - turn * 26, by2 = hy - 45 + (back ? 4 : 0); g.fillStyle = colD; g.beginPath(); g.ellipse(bx, by2, 21, 18, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = c.hairCol; g.beginPath(); g.ellipse(bx - 2, by2 - 2, 16, 13, -0.2, 0, Math.PI * 2); g.fill(); }
    if (c.hair === 'bob') { g.fillStyle = colD; g.beginPath(); g.moveTo(cx - 42, hy - 10); g.bezierCurveTo(cx - 50, hy + 16, cx - 50, hy + 40, cx - 34, hy + 46); g.quadraticCurveTo(cx, hy + 52, cx + 34, hy + 46); g.bezierCurveTo(cx + 50, hy + 40, cx + 50, hy + 16, cx + 42, hy - 10); g.closePath(); g.fill(); }
    if (c.hair === 'lang') { g.fillStyle = colD; g.beginPath(); g.moveTo(cx - 41, hy - 14); g.bezierCurveTo(cx - 54, hy + 18, cx - 54, hy + 58, cx - 44, hy + 84); g.quadraticCurveTo(cx - 28, hy + 72, cx - 18, hy + 88); g.quadraticCurveTo(cx, hy + 76, cx + 18, hy + 88); g.quadraticCurveTo(cx + 30, hy + 72, cx + 44, hy + 84); g.bezierCurveTo(cx + 54, hy + 58, cx + 54, hy + 18, cx + 41, hy - 14); g.closePath(); g.fill(); }
    if (c.hair === 'locken') { g.fillStyle = colD; [[-40, 2, 19], [-44, 22, 18], [-34, 38, 17], [-14, 44, 16], [14, 44, 16], [34, 38, 17], [44, 22, 18], [40, 2, 19]].forEach(([ox, oy, rr]) => { g.beginPath(); g.arc(cx + ox, hy + oy, rr, 0, Math.PI * 2); g.fill(); }); }
    if (c.hair === 'zopf') { if (back) drawBraid(g, cx, hy + 28, c.hairCol, colD, 5, 0.9, P.red); else drawBraid(g, cx - 28 + turn * 4, hy + 22, c.hairCol, colD, 4, 0.86, P.red); }

    // Arme
    [-1, 1].forEach((sd) => {
      const liftR = (c.pose === 'reach' || c.pose === 'climb') ? -2.25 * sd : (c.pose === 'water' && sd > 0 ? -0.95 : (c.pose === 'basket' ? -0.45 * sd : 0));
      const swing = (c.pose === 'walk' ? sd * c.stride * 0.35 : 0);
      g.save(); g.translate(cx + sd * 35, ty + 12); g.rotate(-sd * 0.24 + liftR + swing);
      if (isLong) {
        g.fillStyle = sd < 0 ? c.topCol : topD; rrect(g, -10, -4, 20, 46, 9); g.fill();
        if (c.top === 'winter') { g.fillStyle = P.leather; rrect(g, -11, 34, 22, 9, 4); g.fill(); }
        else if (c.top === 'pulli') { g.fillStyle = topD; rrect(g, -10, 35, 20, 8, 3); g.fill(); }
        g.fillStyle = c.top === 'winter' ? P.leather : c.skin; g.beginPath(); g.ellipse(0, 47, 8, 9, 0, 0, Math.PI * 2); g.fill();
      } else {
        g.fillStyle = c.skin; rrect(g, -7, 16, 14, 30, 7); g.fill();
        g.beginPath(); g.ellipse(0, 47, 7, 8, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = c.topCol; rrect(g, -11, -5, 22, 26, 9); g.fill();
        g.fillStyle = topD; rrect(g, -11, 17, 22, 5, 2); g.fill();
      }
      g.restore();
    });

    // Beine & Schuhe
    [-15, 15].forEach((ox, i) => {
      const lx = cx + ox, dy = c.pose === 'walk' ? (i ? -c.stride * 6 : c.stride * 6) : 0;
      if (c.bottom === 'shorts' || c.bottom === 'rock') { g.fillStyle = c.skin; rrect(g, lx - 8, by + 26, 16, Math.max(12, fy - by - 26 + dy), 6); g.fill(); }
      const fyy = fy + dy;
      if (c.boots === 'gummi') {
        g.fillStyle = c.bootCol; rrect(g, lx - 10, fyy - 24, 20, 26, 6); g.fill();
        g.beginPath(); g.ellipse(lx + 2, fyy + 2, 13, 8, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = dk(c.bootCol, 0.25); g.beginPath(); g.ellipse(lx + 2, fyy + 6, 13, 3.5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.45)'; rrect(g, lx - 6, fyy - 20, 3.5, 16, 2); g.fill();
      } else if (c.boots === 'stiefel') {
        g.fillStyle = c.bootCol; rrect(g, lx - 9, fyy - 14, 18, 17, 5); g.fill();
        g.beginPath(); g.ellipse(lx + 2, fyy + 2, 13, 7.5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = dk(c.bootCol, 0.3); g.beginPath(); g.ellipse(lx + 2, fyy + 6, 13, 3.2, 0, 0, Math.PI * 2); g.fill();
      } else {
        g.fillStyle = c.skin; g.beginPath(); g.ellipse(lx + 1, fyy + 1, 11, 6.5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = P.leatherD; g.beginPath(); g.ellipse(lx + 1, fyy + 5.5, 12, 3.2, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = P.leather; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx - 9, fyy - 1); g.quadraticCurveTo(lx, fyy - 6, lx + 9, fyy - 1); g.stroke();
      }
    });

    // Hose/Rock
    if (c.bottom === 'shorts') {
      g.fillStyle = c.bottomCol; rrect(g, cx - 32, by, 64, 34, 8); g.fill();
      g.fillStyle = botD; g.fillRect(cx - 2, by + 22, 4, 24);
      rrect(g, cx - 32, by + 30, 29, 13, 4); g.fill(); rrect(g, cx + 3, by + 30, 29, 13, 4); g.fill();
      g.fillStyle = c.bottomCol; rrect(g, cx - 32, by, 64, 9, 3); g.fill();
    } else if (c.bottom === 'rock') {
      g.fillStyle = c.bottomCol; g.beginPath(); g.moveTo(cx - 30, by); g.lineTo(cx + 30, by); g.quadraticCurveTo(cx + 42, by + 28, cx + 44, by + 50); g.quadraticCurveTo(cx, by + 58, cx - 44, by + 50); g.quadraticCurveTo(cx - 42, by + 28, cx - 30, by); g.closePath(); g.fill();
      g.fillStyle = botD; rrect(g, cx - 30, by, 60, 7, 3); g.fill();
      g.strokeStyle = botD; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 12, by + 12); g.lineTo(cx - 18, by + 49); g.stroke(); g.beginPath(); g.moveTo(cx + 12, by + 12); g.lineTo(cx + 18, by + 49); g.stroke();
    } else {
      g.fillStyle = c.bottomCol; rrect(g, cx - 31, by - 2, 62, 30, 7); g.fill();
      [-15, 15].forEach((ox) => { g.fillStyle = c.bottomCol; rrect(g, cx + ox - 13, by + 14, 26, Math.max(12, fy - by - 16), 6); g.fill(); g.fillStyle = botD; rrect(g, cx + ox - 14, fy - 12, 28, 9, 3); g.fill(); });
    }

    // Oberteil
    const w = 36; g.save(); g.beginPath();
    if (c.top === 'regen') { g.moveTo(cx - w + 4, ty); g.lineTo(cx + w - 4, ty); g.quadraticCurveTo(cx + w + 14, ty + 48, cx + w + 16, ty + 88); g.quadraticCurveTo(cx, ty + 96, cx - w - 16, ty + 88); g.quadraticCurveTo(cx - w - 14, ty + 48, cx - w + 4, ty); }
    else if (c.top === 'winter') { g.moveTo(cx - w + 2, ty); g.lineTo(cx + w - 2, ty); g.quadraticCurveTo(cx + w + 14, ty + 48, cx + w + 14, ty + 92); g.quadraticCurveTo(cx, ty + 100, cx - w - 14, ty + 92); g.quadraticCurveTo(cx - w - 14, ty + 48, cx - w + 2, ty); }
    else { g.moveTo(cx - w + 4, ty); g.lineTo(cx + w - 4, ty); g.quadraticCurveTo(cx + w + 6, ty + 32, cx + w, ty + 68); g.quadraticCurveTo(cx, ty + 73, cx - w, ty + 68); g.quadraticCurveTo(cx - w - 6, ty + 32, cx - w + 4, ty); }
    g.closePath(); g.fillStyle = c.topCol; g.fill();
    g.save(); g.clip();
    if (c.top === 'tee' && c.pattern === 'streifen') { g.fillStyle = P.yellow; for (let y = ty + 8; y < ty + 68; y += 14) g.fillRect(cx - 50, y, 100, 6); }
    else if (c.top === 'tee' && c.pattern === 'karo') { g.fillStyle = 'rgba(255,250,240,0.32)'; for (let x = cx - 45; x < cx + 45; x += 14) g.fillRect(x, ty, 5, 76); for (let y = ty + 4; y < ty + 74; y += 14) g.fillRect(cx - 50, y, 100, 5); }
    g.restore();
    if (c.top === 'tee' && !back) { g.strokeStyle = P.cream; g.lineWidth = 4; g.beginPath(); g.arc(cx, ty, 13, 0, Math.PI); g.stroke(); }
    else if (c.top === 'hemd' && !back) {
      g.fillStyle = topD; g.fillRect(cx - 2, ty + 12, 4, 58);
      for (let y = ty + 22; y < ty + 60; y += 14) { g.fillStyle = P.leather; g.beginPath(); g.arc(cx, y, 2.3, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = topL; g.beginPath(); g.moveTo(cx, ty + 10); g.lineTo(cx - 18, ty + 4); g.lineTo(cx - 12, ty + 18); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(cx, ty + 10); g.lineTo(cx + 18, ty + 4); g.lineTo(cx + 12, ty + 18); g.closePath(); g.fill();
      g.strokeStyle = topD; g.lineWidth = 1.6; rrect(g, cx + 10, ty + 26, 13, 12, 2); g.stroke();
    } else if (c.top === 'pulli') { g.fillStyle = topD; rrect(g, cx - w, ty + 58, w * 2, 11, 3); g.fill(); if (!back) { g.beginPath(); g.ellipse(cx, ty + 2, 16, 7, 0, 0, Math.PI * 2); g.fill(); } }
    else if (c.top === 'regen' && !back) {
      g.strokeStyle = topD; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, ty + 10); g.lineTo(cx, ty + 90); g.stroke();
      for (const yy of [ty + 28, ty + 46, ty + 64]) { g.strokeStyle = P.leatherD; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 9, yy); g.lineTo(cx + 9, yy); g.stroke(); g.fillStyle = P.leather; rrect(g, cx - 3, yy - 3, 6, 6, 2); g.fill(); }
      g.fillStyle = topD; g.beginPath(); g.ellipse(cx, ty + 4, 22, 10, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = topL; g.strokeStyle = topD; g.lineWidth = 1.6; rrect(g, cx - 31, ty + 58, 17, 16, 3); g.fill(); g.stroke(); rrect(g, cx + 14, ty + 58, 17, 16, 3); g.fill(); g.stroke();
    } else if (c.top === 'winter') {
      if (!back) { g.strokeStyle = topD; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, ty + 12); g.lineTo(cx, ty + 94); g.stroke(); }
      g.fillStyle = P.cheek; rrect(g, cx - 29, ty - 6, 58, 20, 9); g.fill();
      g.fillStyle = dk(P.cheek, 0.14); rrect(g, cx + (back ? -14 : 6), ty + 10, 15, 40, 4); g.fill();
      g.strokeStyle = P.cheek; g.lineWidth = 1.8; for (let i = 0; i < 4; i++) { const fx = cx + (back ? -12 : 8) + i * 3.8; g.beginPath(); g.moveTo(fx, ty + 50); g.lineTo(fx, ty + 57); g.stroke(); }
    }
    if (c.neckScarf && c.top !== 'winter') { g.fillStyle = P.terracotta; rrect(g, cx - 25, ty - 4, 50, 13, 6); g.fill(); if (!back) { g.beginPath(); g.moveTo(cx - 4, ty + 7); g.lineTo(cx + 8, ty + 24); g.lineTo(cx - 10, ty + 20); g.closePath(); g.fill(); } }
    g.restore();

    // Latzhosen-Latz + Gürtel
    if (c.bottom === 'latz' && c.top !== 'regen' && c.top !== 'winter') {
      g.fillStyle = c.bottomCol; rrect(g, cx - 22, by - 42, 44, 44, 6); g.fill();
      if (back) { g.strokeStyle = c.bottomCol; g.lineWidth = 10; g.beginPath(); g.moveTo(cx - 20, by - 64); g.lineTo(cx + 18, by - 14); g.stroke(); g.beginPath(); g.moveTo(cx + 20, by - 64); g.lineTo(cx - 18, by - 14); g.stroke(); }
      else { g.fillRect(cx - 22, by - 64, 10, 28); g.fillRect(cx + 12, by - 64, 10, 28); g.fillStyle = P.yellow; g.beginPath(); g.arc(cx - 17, by - 36, 4.2, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(cx + 17, by - 36, 4.2, 0, Math.PI * 2); g.fill(); g.strokeStyle = botD; g.lineWidth = 1.8; rrect(g, cx - 12, by - 28, 24, 18, 3); g.stroke(); }
    }
    if (c.belt && c.top !== 'regen' && c.top !== 'winter') drawBeltFront(g, cx, by, P);

    // Korb/Gießkanne im Vordergrund bei Pose
    if (c.pose === 'basket' && !back) {
      g.fillStyle = '#e6cf9f'; g.beginPath(); g.moveTo(cx - 28, ty + 48); g.lineTo(cx + 28, ty + 48); g.lineTo(cx + 22, ty + 78); g.lineTo(cx - 22, ty + 78); g.closePath(); g.fill();
      g.strokeStyle = '#c9a66b'; g.lineWidth = 5; g.beginPath(); g.arc(cx, ty + 46, 22, Math.PI, 0); g.stroke();
    } else if (c.pose === 'water' && !back) {
      g.save(); g.translate(cx + 50, ty + 44); g.rotate(0.42);
      g.fillStyle = P.green; rrect(g, -18, -8, 34, 28, 5); g.fill();
      g.beginPath(); g.moveTo(14, 2); g.lineTo(40, -14); g.lineTo(44, -8); g.lineTo(16, 12); g.closePath(); g.fill();
      g.strokeStyle = P.green; g.lineWidth = 5; g.beginPath(); g.arc(-2, -12, 16, Math.PI, 0); g.stroke(); g.restore();
    }

    // Hals + Ohren + Kopf
    g.fillStyle = c.skin; rrect(g, cx - 11, hy + 36, 22, 24, 7); g.fill();
    g.fillStyle = skinD; g.beginPath(); g.ellipse(cx, hy + 42, 13, 5, 0, 0, Math.PI * 2); g.fill();
    [-40, 40].forEach((ox) => { g.fillStyle = c.skin; g.beginPath(); g.ellipse(cx + ox, hy + 4, 8.5, 11, ox < 0 ? -0.1 : 0.1, 0, Math.PI * 2); g.fill(); g.fillStyle = skinD; g.beginPath(); g.ellipse(cx + ox, hy + 4, 4, 5.5, 0, 0, Math.PI * 2); g.fill(); });
    g.fillStyle = c.skin; g.beginPath(); g.moveTo(cx, hy - 40); g.bezierCurveTo(cx + 34, hy - 40, cx + 43, hy - 12, cx + 41, hy + 8); g.bezierCurveTo(cx + 39, hy + 34, cx + 22, hy + 42, cx, hy + 42); g.bezierCurveTo(cx - 22, hy + 42, cx - 39, hy + 34, cx - 41, hy + 8); g.bezierCurveTo(cx - 43, hy - 12, cx - 34, hy - 40, cx, hy - 40); g.closePath(); g.fill();

    // Gesicht (nur vorn/3/4)
    if (!back) {
      const s = turn * 18, ex1 = cx - 16 + s * 0.65, ex2 = cx + 16 + s * 0.65, ey = hy + 1;
      g.fillStyle = P.cheek; g.globalAlpha = 0.42; g.beginPath(); g.ellipse(ex1 - 7, ey + 13, 8, 5.5, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(Math.min(cx + 30, ex2 + 7), ey + 13, 8, 5.5, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      if (c.freckles) { g.fillStyle = dk(c.skin, 0.34); [[ex1 - 9, ey + 11], [ex1 - 5, ey + 14], [ex2 + 9, ey + 11], [ex2 + 5, ey + 14]].forEach(([fx, fy2]) => { g.beginPath(); g.arc(fx, fy2, 1.3, 0, Math.PI * 2); g.fill(); }); }
      g.strokeStyle = dk(c.hairCol, 0.12); g.lineWidth = 2.6; g.lineCap = 'round';
      [ex1, ex2].forEach((x, i) => { const d = i === 0 ? 1 : -1; g.beginPath(); if (c.expr === 'focused') { g.moveTo(x - 8, ey - 12 + d * 3); g.quadraticCurveTo(x, ey - 12, x + 8, ey - 12 - d * 3); } else { g.moveTo(x - 7, ey - 12); g.quadraticCurveTo(x, ey - 16, x + 7, ey - 12); } g.stroke(); });
      [ex1, ex2].forEach((x) => {
        if (c.expr === 'blink') { g.strokeStyle = P.ink; g.lineWidth = 2.8; g.beginPath(); g.moveTo(x - 7, ey + 1); g.quadraticCurveTo(x, ey + 6, x + 7, ey + 1); g.stroke(); }
        else if (c.expr === 'happy') { g.strokeStyle = P.ink; g.lineWidth = 2.8; g.beginPath(); g.moveTo(x - 7, ey + 3); g.quadraticCurveTo(x, ey - 7, x + 7, ey + 3); g.stroke(); }
        else { g.fillStyle = P.ink; g.beginPath(); g.ellipse(x, ey + 1, 4.6, 5.4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = P.white; g.beginPath(); g.arc(x - 1.5, ey - 1.2, 1.8, 0, Math.PI * 2); g.fill(); }
      });
      const nx = cx + s * 0.92; g.strokeStyle = skinD; g.lineWidth = 2.2; g.beginPath(); g.moveTo(nx - 1, ey + 1); g.quadraticCurveTo(nx - 3.5, ey + 9, nx + 1.5, ey + 10); g.stroke();
      // Bart vorn
      if (c.beard === 'stoppel') { g.fillStyle = c.hairCol; g.globalAlpha = 0.28; for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) { const px = cx + s * 0.65 + i * 7 + (j ? 3 : 0), py = hy + 24 + j * 6 - Math.abs(i) * 1.4; if (Math.abs(px - cx) < 31) { g.beginPath(); g.arc(px, py, 1.4, 0, Math.PI * 2); g.fill(); } } g.globalAlpha = 1; }
      else if (c.beard === 'vollbart' || c.beard === 'spitzbart' || c.beard === 'schnurrbart') {
        if (c.beard === 'vollbart') { g.fillStyle = colD; g.beginPath(); g.moveTo(cx - 35 + s * 0.3, hy + 6); g.bezierCurveTo(cx - 42 + s * 0.4, hy + 36, cx - 22 + s * 0.6, hy + 56, cx + s * 0.6, hy + 58); g.bezierCurveTo(cx + 22 + s * 0.6, hy + 56, cx + 42 + s * 0.4, hy + 36, cx + 35 + s * 0.3, hy + 6); g.quadraticCurveTo(cx + 26 + s * 0.4, hy + 22, cx + s * 0.6, hy + 20); g.quadraticCurveTo(cx - 26 + s * 0.4, hy + 22, cx - 35 + s * 0.3, hy + 6); g.closePath(); g.fill(); g.fillStyle = c.hairCol; g.beginPath(); g.ellipse(cx + s * 0.6, hy + 36, 20, 14, 0, 0, Math.PI * 2); g.fill(); }
        if (c.beard === 'spitzbart') { g.fillStyle = colD; g.beginPath(); g.moveTo(cx - 12 + s * 0.72, hy + 28); g.quadraticCurveTo(cx + s * 0.72, hy + 49, cx + 12 + s * 0.72, hy + 28); g.closePath(); g.fill(); }
        const mx = cx + s * 0.74, my = hy + 16; g.fillStyle = c.hairCol; g.beginPath(); g.moveTo(mx, my - 2); g.bezierCurveTo(mx - 8, my - 6, mx - 20, my - 2, mx - 21, my + 7); g.quadraticCurveTo(mx - 12, my + 6, mx, my + 3); g.quadraticCurveTo(mx + 12, my + 6, mx + 21, my + 7); g.bezierCurveTo(mx + 20, my - 2, mx + 8, my - 6, mx, my - 2); g.closePath(); g.fill();
      }
      const mx = cx + s * 0.78, my = hy + (c.beard !== 'keiner' && c.beard !== 'stoppel' ? 23 : 20);
      if (!(c.beard === 'vollbart' && c.expr === 'neutral')) {
        g.strokeStyle = P.ink; g.lineWidth = 2.3; g.lineCap = 'round';
        if (c.expr === 'happy') { g.fillStyle = '#a83c3c'; g.beginPath(); g.moveTo(mx - 11, my - 2); g.quadraticCurveTo(mx, my + 14, mx + 11, my - 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = P.white; g.fillRect(mx - 8, my - 1.5, 16, 3.5); }
        else if (c.expr === 'focused') { g.beginPath(); g.moveTo(mx - 7, my + 2); g.lineTo(mx + 6, my + 1); g.stroke(); }
        else { g.beginPath(); g.moveTo(mx - 7.5, my - 1); g.quadraticCurveTo(mx, my + 6.5, mx + 7.5, my - 1); g.stroke(); }
      }
      if (c.glasses === 'rund' || c.glasses === 'eckig') {
        g.strokeStyle = P.ink; g.lineWidth = 2.8; const gap = c.glasses === 'rund' ? 11.5 : 12;
        [ex1, ex2].forEach((lx) => { if (c.glasses === 'rund') { g.beginPath(); g.arc(lx, ey + 1, 11.5, 0, Math.PI * 2); g.stroke(); } else { rrect(g, lx - 12, ey - 8.5, 24, 18.5, 5); g.stroke(); } });
        g.beginPath(); g.moveTo(ex1 + gap, ey); g.quadraticCurveTo((ex1 + ex2) / 2, ey - 2, ex2 - gap, ey); g.stroke();
        g.beginPath(); g.moveTo(ex1 - gap, ey); g.lineTo(cx - 38, ey - 2); g.stroke(); g.beginPath(); g.moveTo(ex2 + gap, ey); g.lineTo(cx + 38, ey - 2); g.stroke();
      }
    }

    // Haar vorn / Hinten
    if (c.hair !== 'glatze') {
      g.fillStyle = c.hairCol;
      if (back) { g.beginPath(); g.arc(cx, hy - 2, 42, Math.PI * 0.92, Math.PI * 2.08); g.bezierCurveTo(cx + 42, hy + 28, cx + 24, hy + 36, cx, hy + 34); g.bezierCurveTo(cx - 24, hy + 36, cx - 42, hy + 28, cx - 42, hy - 2); g.closePath(); g.fill(); g.fillStyle = colL; g.beginPath(); g.ellipse(cx - 8, hy - 20, 18, 7, -0.35, 0, Math.PI * 2); g.fill(); }
      else if (fullHat) {
        g.beginPath(); g.moveTo(cx - 40, hy - 14); g.quadraticCurveTo(cx - 44, hy + 12, cx - 35, hy + 28); g.quadraticCurveTo(cx - 36, hy + 10, cx - 32, hy - 6); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx + 40, hy - 14); g.quadraticCurveTo(cx + 44, hy + 12, cx + 35, hy + 28); g.quadraticCurveTo(cx + 36, hy + 10, cx + 32, hy - 6); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx - 36, hy - 16); g.quadraticCurveTo(cx - 10, hy - 6, cx + 34, hy - 16); g.lineTo(cx + 34, hy - 24); g.lineTo(cx - 36, hy - 24); g.closePath(); g.fill();
      } else if (c.hair === 'locken') {
        [[-30, -24, 15], [-16, -34, 17], [2, -37, 18], [20, -33, 16], [33, -22, 15], [-38, -8, 13], [38, -8, 13]].forEach(([ox, oy, rr]) => { g.beginPath(); g.arc(cx + ox, hy + oy, rr, 0, Math.PI * 2); g.fill(); });
        g.fillStyle = colL; g.beginPath(); g.ellipse(cx - 10, hy - 30, 11, 5, -0.25, 0, Math.PI * 2); g.fill();
      } else if (c.hair === 'kurz') {
        g.beginPath(); g.moveTo(cx - 41, hy + 2); g.bezierCurveTo(cx - 46, hy - 32, cx - 22, hy - 46, cx + 2, hy - 45); g.bezierCurveTo(cx + 28, hy - 45, cx + 46, hy - 28, cx + 41, hy + 2); g.lineTo(cx + 37, hy - 6); g.quadraticCurveTo(cx + 22, hy - 24, cx + 10, hy - 16); g.quadraticCurveTo(cx - 4, hy - 26, cx - 20, hy - 14); g.quadraticCurveTo(cx - 32, hy - 20, cx - 37, hy - 5); g.closePath(); g.fill();
        g.fillStyle = colL; g.beginPath(); g.ellipse(cx - 10, hy - 31, 16, 5, -0.25, 0, Math.PI * 2); g.fill();
      } else if (c.hair === 'bob') {
        g.beginPath(); g.moveTo(cx - 42, hy + 32); g.bezierCurveTo(cx - 50, hy - 16, cx - 36, hy - 46, cx, hy - 46); g.bezierCurveTo(cx + 36, hy - 46, cx + 50, hy - 16, cx + 42, hy + 32); g.lineTo(cx + 33, hy + 38); g.bezierCurveTo(cx + 38, hy + 12, cx + 38, hy - 10, cx + 30, hy - 14); g.lineTo(cx - 30, hy - 14); g.bezierCurveTo(cx - 38, hy - 10, cx - 38, hy + 12, cx - 33, hy + 38); g.closePath(); g.fill();
        g.fillStyle = colL; g.beginPath(); g.ellipse(cx - 10, hy - 30, 16, 5, -0.2, 0, Math.PI * 2); g.fill();
      } else {
        g.beginPath(); g.moveTo(cx - 42, hy + 10); g.bezierCurveTo(cx - 48, hy - 28, cx - 28, hy - 46, cx, hy - 46); g.bezierCurveTo(cx + 28, hy - 46, cx + 48, hy - 28, cx + 42, hy + 10); g.lineTo(cx + 35, hy - 4); g.quadraticCurveTo(cx + 20, hy - 24, cx + 2, hy - 12); g.quadraticCurveTo(cx - 14, hy - 26, cx - 35, hy - 4); g.closePath(); g.fill();
        g.fillStyle = colL; g.beginPath(); g.ellipse(cx - 11, hy - 30, 15, 5, -0.3, 0, Math.PI * 2); g.fill();
      }
    }
    drawHatFront(g, cx, hy, c, turn, back);
  };

  return {
    draw(g, ch, pose, f, back, blink, ex) {
      const c = resolveCfg(ch || {}, pose || 'idle', f || 0, !!back, !!blink, ex || {});
      g.save();
      // Passgenau auf CW=200 x CH=240 (Figur-Mitte 100, Boden ~230)
      g.translate(100 - 120 * 0.78, 232 - 292 * 0.78);
      g.scale(0.78, 0.78);
      if (c.angle === 's') drawSide(g, c); else drawFrontBack(g, c);
      g.restore();
    },
  };
})();
