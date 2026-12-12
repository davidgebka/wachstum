// ---------- Formen der Pflanzen (Pfade) ----------
    const r1 = (n) => Math.round(n * 10) / 10;
    const P = (x, y) => r1(x) + ' ' + r1(y);
    const pol = (a, l) => [Math.cos(a * Math.PI / 180) * l, Math.sin(a * Math.PI / 180) * l];
    const geo = (x, y, a, l, w) => {
      const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      const mx = x + c * l * 0.45, my = y + s * l * 0.45;
      return { b: P(x, y), tip: P(x + c * l, y + s * l), c1: P(mx - s * w * 1.25, my + c * w * 1.25), c2: P(mx + s * w * 1.25, my - c * w * 1.25) };
    };
    const leafD = (x, y, a, l, w) => { const g = geo(x, y, a, l, w); return 'M' + g.b + 'Q' + g.c1 + ' ' + g.tip + 'Q' + g.c2 + ' ' + g.b + 'Z'; };
    const halfD = (x, y, a, l, w) => { const g = geo(x, y, a, l, w); return 'M' + g.b + 'Q' + g.c1 + ' ' + g.tip + 'Z'; };
    const ell = (x, y, rx, ry) => 'M' + P(x - rx, y) + 'a' + r1(rx) + ' ' + r1(ry) + ' 0 1 0 ' + r1(2 * rx) + ' 0a' + r1(rx) + ' ' + r1(ry) + ' 0 1 0 ' + r1(-2 * rx) + ' 0Z';
    const circ = (x, y, r) => ell(x, y, r, r);
    const petals = (x, y, r, n) => { let d = ''; for (let i = 0; i < n; i++) d += leafD(x, y, i * 360 / n, r, r * 0.45); return d; };
    const pts = (arr) => arr.map((p) => P(p[0], p[1])).join(' ');
    const mkIso = (W, ox, oy) => (gx, gy) => [ox + (gx - gy) * W / 2, oy + (gx + gy) * W / 4];
    const mk = () => {
      const s = [];
      return { s, L: (r, x, y, a, l, w) => s.push({ r, d: leafD(x, y, a, l, w), h: halfD(x, y, a, l, w) }), F: (r, d) => s.push({ r, d }), S: (r, d, w) => s.push({ r, d, sw: w }) };
    };
    const B = {
      T: (o) => {
        o = o || {}; const m = mk(), fr = o.fruit || 'none', sh0 = o.shoots || 'small';
        m.F('stake', 'M-4.6 2V-68h2.6V2Z');
        m.S('stem', 'M0 0C1.5 -18 -1.5 -40 0.5 -62', 2.2);
        [[-9, 1], [-18, -1], [-27, 1], [-36, -1], [-45, 1], [-53, -1]].forEach(([y, sd], i) => {
          const a = sd > 0 ? -18 : -162, l = 17 - i * 1.3, e = pol(a, l), h = pol(a, l * 0.5);
          m.S('stem', 'M0 ' + y + 'l' + P(e[0], e[1]), 1);
          m.L(i % 2 ? 'leaf2' : 'leaf', h[0], y + h[1], a, l * 0.55, 5);
          m.L('leaf', h[0], y + h[1], a - 55 * sd, l * 0.5, 3.8);
          m.L('leaf2', h[0] * 0.5, y + h[1] * 0.5, a + 40 * sd, l * 0.45, 3.4);
          if (i >= 1 && i <= 3) {
            const sh = o.mask ? ['none', 'small', 'grown'][o.mask[i - 1]] : sh0;
            const sa = sd > 0 ? -62 : -118;
            if (sh === 'small') { const q = pol(sa, 5); m.L('shoot', 0, y - 1, sa, 9, 3.6); m.L('shoot', q[0], y - 1 + q[1], sd > 0 ? -20 : -160, 5, 2.6); }
            if (sh === 'grown') {
              const q = pol(sa, 22); m.S('stem', 'M0 ' + (y - 1) + 'l' + P(q[0], q[1]), 1.5);
              [0.35, 0.65, 0.95].forEach((f, j) => { const p = pol(sa, 22 * f); m.L(j % 2 ? 'leaf' : 'leaf2', p[0], y - 1 + p[1], sa + (j % 2 ? 55 : -55), 10, 4.5); });
              if (fr !== 'none') { const p = pol(sa, 13); [[0, 3], [2.6, 5], [-2.2, 6]].forEach(([dx, dy]) => m.F(fr === 'red' ? 'fruit' : 'fruitG', circ(p[0] + dx, y + p[1] + dy, 2))); }
            }
          }
        });
        const truss = (y, sd, kind) => {
          m.S('stem', 'M0 ' + y + 'q' + P(6 * sd, -2) + ' ' + P(10 * sd, 1), 0.9);
          if (kind === 'flower') { m.F('flower', petals(9.5 * sd, y + 1.5, 2.6, 5)); m.F('flower', petals(12.5 * sd, y - 1, 2.4, 5)); m.F('flower', petals(9.8 * sd, y - 3.5, 2.3, 5)); return; }
          const r = o.big ? 3.9 : 2.7;
          [[9 * sd, y + 3], [13.5 * sd, y + 2], [11 * sd, y + 7]].forEach(([fx, fy]) => m.F(kind, circ(fx, fy, r)));
        };
        if (fr === 'none') truss(-41, 1, 'flower');
        else { truss(-22, -1, fr === 'red' ? 'fruit' : 'fruitG'); truss(-41, 1, 'fruitG'); truss(-56, -1, 'flower'); }
        m.L('leaf3', 0.5, -61, -58, 8, 4); m.L('leaf3', 0.5, -61, -122, 8, 4); m.L('leaf3', 0.5, -62, -90, 6, 3);
        return m.s;
      },
      b: () => {
        const m = mk(); m.S('stem', 'M0 0V-15', 1.8);
        m.L('leaf2', 0, -2, -165, 11, 6); m.L('leaf2', 0, -2, -15, 11, 6); m.L('leaf', 0, -7, -140, 10, 6); m.L('leaf', 0, -7, -40, 10, 6);
        m.L('leaf2', 0, -12, -115, 9, 5); m.L('leaf2', 0, -12, -65, 9, 5); m.L('leaf3', 0, -15, -90, 7, 4.5);
        return m.s;
      },
      M: () => {
        const m = mk();
        m.S('stem', 'M0 0C-1 -9 -4 -17 -7 -24', 1.2); m.S('stem', 'M0 0C1 -10 3 -19 6 -27', 1.2); m.S('stem', 'M0 0V-20', 1.2);
        m.L('leaf', 0, -2, -155, 12, 3.5); m.L('leaf', 0, -2, -25, 12, 3.5); m.L('leaf2', 0, -9, -130, 10, 3); m.L('leaf2', 0, -9, -50, 10, 3);
        [[-7, -25], [6, -28], [0, -21]].forEach(([x, y]) => { m.F('flower2', petals(x, y, 5.5, 10)); m.F('flowerC', circ(x, y, 2)); });
        return m.s;
      },
      B: () => {
        const m = mk(); m.S('stem', 'M0 0C0.5 -4 -0.5 -8 0 -11', 1.5);
        m.L('leaf2', 0, -11, -155, 9, 6.5); m.L('leaf', 0, -11, -25, 9, 6.5); m.L('leaf3', 0, -11, -90, 5, 3.5);
        return m.s;
      },
      B2: (o) => {
        const m = mk();
        m.S('stem', 'M0 0C0 -6 -1 -12 0 -18', 1.6); m.S('stem', 'M0 -6C-4 -9 -7 -12 -9 -16', 1.2); m.S('stem', 'M0 -8C4 -11 7 -13 9 -18', 1.2);
        [[-9, -16, -150], [-9, -16, -100], [9, -18, -30], [9, -18, -80], [0, -18, -120], [0, -18, -60], [-4, -9, -170], [4, -11, -10]].forEach(([x, y, a], i) => m.L(i % 2 ? 'leaf' : 'leaf2', x, y, a, 9, 7));
        if (o && o.pods) ['M-3 -6c-2 4 -2 8 -1 11', 'M2 -8c2 4 3 8 2 12', 'M-6 -10c-3 3 -4 7 -4 10'].forEach((d) => m.S('pod', d, 1.8));
        return m.s;
      },
      K: () => {
        const m = mk();
        m.S('bulbStem', 'M-3 -9L-11 -24', 1.6); m.S('bulbStem', 'M0 -11L0 -29', 1.6); m.S('bulbStem', 'M3 -9L12 -23', 1.6);
        m.L('leaf4', -11, -24, -125, 11, 7); m.L('leaf4', 0, -29, -90, 10, 6.5); m.L('leaf4', 12, -23, -55, 11, 7);
        m.F('bulb', circ(0, -6.5, 7.5)); m.S('bulbStem', 'M-4 -9q-6 -2 -9 1', 1.3); m.L('leaf4', -13, -8, -170, 7, 4);
        return m.s;
      },
      C: () => {
        const m = mk();
        [[-150, 13], [-120, 16], [-90, 18], [-60, 16], [-30, 13]].forEach(([a, l]) => {
          const e = pol(a, l); m.S('leaf', 'M0 -1L' + P(e[0], e[1] - 1), 1.1);
          [0.45, 0.72, 1].forEach((f) => { const q = pol(a, l * f); m.L('leaf2', q[0], q[1] - 1, a - 35, 4, 2.6); m.L('leaf2', q[0], q[1] - 1, a + 35, 4, 2.6); });
        });
        m.F('root', ell(0, 0.5, 3.6, 2.2));
        return m.s;
      },
      Z: () => {
        const m = mk();
        m.S('leaf', 'M-1 -6C-3 -14 -6 -20 -9 -28', 2.2); m.S('leaf2', 'M0 -7C0 -17 1 -24 0 -32', 2.2); m.S('leaf', 'M1 -6C3 -13 6 -19 9 -25', 2.2); m.S('leaf2', 'M0 -6C-1 -12 -3 -16 -4 -21', 2);
        m.F('bulb2', 'M0 -9C-2 -6 -7 -5 -7 -1.5C-7 1.5 -3.5 2.5 0 2.5C3.5 2.5 7 1.5 7 -1.5C7 -5 2 -6 0 -9Z');
        return m.s;
      },
      S: () => {
        const m = mk();
        m.F('leaf2', ell(-8, -4, 7.5, 5)); m.F('leaf2', ell(8, -4, 7.5, 5)); m.F('leaf', ell(0, -2.5, 10, 5.5));
        m.F('leaf', ell(-4, -9, 6.5, 6)); m.F('leaf', ell(4, -9, 6.5, 6)); m.F('leaf3', ell(0, -12, 5.5, 4.5)); m.F('leaf3', ell(-1, -8, 4, 3));
        return m.s;
      },
      P: () => {
        const m = mk(); m.S('stem', 'M0 0C-2 -8 -6 -14 -9 -20', 1.4); m.S('stem', 'M0 0C2 -8 6 -14 9 -21', 1.4); m.S('stem', 'M0 0V-24', 1.4);
        [[-9, -20], [9, -21], [0, -24], [-5, -12], [5, -13]].forEach(([x, y], i) => { m.L(i % 2 ? 'leaf2' : 'leaf', x, y, -150, 8, 5); m.L('leaf', x, y, -30, 8, 5); m.L('leaf2', x, y, -90, 7, 4.5); });
        [[-2, -27], [2, -26.5], [0, -29]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.4, 5)));
        return m.s;
      },
      G: () => {
        const m = mk(); [[-6, -20], [0, -25], [6, -21], [-3, -16], [3, -17]].forEach(([x, y]) => m.S('stem', 'M0 0Q' + P(x * 0.3, y * 0.6) + ' ' + P(x, y), 1));
        [[-6, -20], [0, -25], [6, -21]].forEach(([x, y]) => { m.F('flowerL', ell(x, y - 2, 3, 4)); });
        m.L('leaf2', 0, -4, -150, 9, 4); m.L('leaf2', 0, -4, -30, 9, 4); m.L('leaf', 0, -10, -125, 8, 3.6); m.L('leaf', 0, -10, -55, 8, 3.6);
        return m.s;
      }
    };
    const paint = (list, st) => {
      const res = [], tr = st.offset ? 'translate(' + st.offset + ')' : '', pal = st.pal, ol = st.outline, over = st.over || {};
      list.forEach((sh) => {
        const col = over[sh.r] || pal[sh.r] || pal.leaf;
        if (st.line) {
          const ln = st.line, keep = (ln.keep || {})[sh.r];
          res.push({ d: sh.d, f: sh.sw ? 'none' : ((ln.fk || {})[sh.r] || ln.fill || 'none'), st: keep || ln.c, sw: sh.sw ? sh.sw * (ln.sk || 0.6) : ln.w, tr: '' });
          return;
        }
        if (sh.sw) { res.push({ d: sh.d, f: 'none', st: (ol && st.stemInk) ? ol.c : col, sw: sh.sw * (st.swk || 1), tr: '' }); return; }
        res.push({ d: sh.d, f: col, st: 'none', sw: 0, tr });
        if (st.shade && sh.h) res.push({ d: sh.h, f: st.shade, st: 'none', sw: 0, tr });
        if (ol) res.push({ d: sh.d, f: 'none', st: ol.c, sw: ol.w, tr: '' });
      });
      return res;
    };
    const bedGeom = (iso, cols, rows, D, rim) => {
      const A = iso(-rim, -rim), Bc = iso(cols + rim, -rim), C = iso(cols + rim, rows + rim), Dd = iso(-rim, rows + rim);
      const dn = (p, d) => [p[0], p[1] + d];
      return { top: pts([A, Bc, C, Dd]), left: pts([Dd, C, dn(C, D), dn(Dd, D)]), right: pts([C, Bc, dn(Bc, D), dn(C, D)]), A, B: Bc, C, D: Dd, dn };
    };
    const tilesOf = (rows, iso, ins, colorFn) => {
      const out = [];
      rows.forEach((r, y) => r.split('').forEach((ch, x) => {
        const q = [iso(x + ins, y + ins), iso(x + 1 - ins, y + ins), iso(x + 1 - ins, y + 1 - ins), iso(x + ins, y + 1 - ins)];
        const c = iso(x + 0.5, y + 0.5);
        out.push({ p: pts(q), f: colorFn(ch, x, y), x, y, ch, cx: r1(c[0]), cy: r1(c[1]) });
      }));
      return out;
    };
    const SZ = { T: 1, b: 1.4, M: 1.2, B: 1.35, B2: 1.2, K: 1.2, C: 1.35, Z: 1.25, S: 1.4, P: 1.25, G: 1.2 };
    const plantsOf = (rows, iso, k, shapeFn, shadow) => {
      const out = [], cache = {};
      rows.forEach((r, y) => r.split('').forEach((ch, x) => {
        if (ch === '.') return;
        const res = shapeFn(ch, x, y); if (!res) return;
        let s = cache[res.key];
        if (!s) { s = res.s; if (shadow) s = [{ d: ell(shadow.dx, shadow.dy || 0, shadow.rx, shadow.ry), f: shadow.c, st: 'none', sw: 0, tr: '' }].concat(s); cache[res.key] = s; }
        const c = iso(x + 0.5, y + 0.5), sc = (res.scale || 1) * k * (SZ[res.sz || ch] || 1);
        out.push({ o: x + y + x * 0.001, t: 'translate(' + r1(c[0]) + ' ' + r1(c[1]) + ') scale(' + r1(sc * 100) / 100 + ')', s });
      }));
      out.sort((a, b) => a.o - b.o);
      return out;
    };
    const lerpC = (a, b, t) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.substr(i, 2), 16)); const A = h(a), Bq = h(b); return '#' + A.map((v, i) => Math.round(v + (Bq[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
    const ROWS = ['TbTbTbTM', 'BBBBKKKK', 'CZCZCZCZ', 'SSMSSMSS'];
    const PAL = { stake: '#c9a27a', stem: '#4f7f4a', leaf: '#5f9e6e', leaf2: '#3f7d57', leaf3: '#9fcd84', leaf4: '#6f9f8f', shoot: '#8cc47a', flower: '#f2c84b', flower2: '#f29a3a', flowerC: '#b8612a', flowerW: '#f4f1e6', flowerL: '#a08ad8', bulb: '#8f7cc4', bulbStem: '#8f7cc4', bulb2: '#e3b25a', root: '#ee8a3c', fruit: '#e0432f', fruitG: '#8fbf4a', pod: '#5f9e3e' };
    const sunShade = (x, y) => { if (y < 1) return 0; let s = 0; [0, 2, 4, 6].forEach((tx) => { s += Math.max(0, 1 - Math.abs(x - tx) / 2.2) * Math.max(0, 1 - (y - 1) / 2.2) * 1.4; }); return s; };
    const NM = { T: 'Tomate', b: 'Basilikum', M: 'Ringelblume', B: 'Buschbohne', K: 'Kohlrabi', C: 'Möhre', Z: 'Zwiebel', S: 'Salat' };

let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const arcP = (cx, cy, r0, rr, a0, a1) => { const p = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]; const lg = (a1 - a0) > 180 ? 1 : 0; const q = (v) => P(v[0], v[1]); return 'M' + q(p(rr, a0)) + 'A' + rr + ' ' + rr + ' 0 ' + lg + ' 1 ' + q(p(rr, a1)) + 'L' + q(p(r0, a1)) + 'A' + r0 + ' ' + r0 + ' 0 ' + lg + ' 0 ' + q(p(r0, a0)) + 'Z'; };
