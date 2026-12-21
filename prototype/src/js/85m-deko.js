// ---------- A3 Gartenklischee-Deko & regionaler Deko-Katalog (docs/11-roadmap.md, A3/R8) ----------
// Datengetriebener Katalog wie der Schuppen-Baukasten: jede Region kann Namen/Farben/Varianten überschreiben (REG.deko).
// Freigeschaltet über das gemeinsame Profil-System (12c-frei.js, isFrei('deko:<k>')).
// Alle Objekte sind mattes Low-Poly-3D im Siebdruck-Stil und liegen in GARD.deko = [{ id, k, x, z, r }].
const DEKO_MAX = 12;
const DEKO_KAT = {
  plastikstuhl: {
    n: 'Plastikstuhl', desc: 'Der treue Gartenklassiker für die kurze Pause in der Sonne.',
    unlock: 'deko:plastikstuhl', r: 0.32,
    var: {
      sued: { n: 'Weißer Plastikstuhl', c: '#f2f0e8', c2: '#dcd7c9' },
      lig: { n: 'Eisenstuhl', c: '#4b6658', c2: '#364a40' },
      jp: { n: 'Holzhocker', c: '#b89463', c2: '#8a6b42' }
    }
  },
  holzbank: {
    n: 'Holzbank', desc: 'Zum Sitzen, Vespern und Schauen unter den Obstbäumen.',
    unlock: 'deko:holzbank', r: 0.58,
    var: {
      sued: { n: 'Holzbank', c: '#9e7446', c2: '#6b4c2d' },
      lig: { n: 'Steinbank', c: '#cfc7b4', c2: '#a89f8b' },
      jp: { n: 'Engawa-Bank', c: '#a67d4f', c2: '#6e4f30' }
    }
  },
  metalltisch: {
    n: 'Metalltisch', desc: 'Runder Beistelltisch für Kanne, Tasse und Samentüten.',
    unlock: 'deko:metalltisch', r: 0.45,
    var: {
      sued: { n: 'Metalltisch', c: '#6e7e78', c2: '#485450' },
      lig: { n: 'Mosaiktisch', c: '#d8b58a', c2: '#4f736d' },
      jp: { n: 'Gartentisch', c: '#8f6b44', c2: '#5c4228' }
    }
  },
  dusche: {
    n: 'Außendusche', desc: 'Erfrischung nach heißer Gartenarbeit.',
    unlock: 'deko:dusche', r: 0.38,
    var: {
      sued: { n: 'Außendusche', c: '#7a8a8e', c2: '#a67c52' },
      lig: { n: 'Mauerdusche', c: '#d4a36e', c2: '#6d827a' },
      jp: { n: 'Bambusdusche', c: '#8ea35a', c2: '#6b7d42' }
    }
  },
  monobloc: {
    n: 'Monobloc-Stuhl', desc: 'Der weltweite Gartenklassiker aus weißem Kunststoff — ab den 1970ern überall zu Hause.',
    unlock: 'deko:plastikstuhl', r: 0.32,
    var: {
      sued: { n: 'Weißer Monobloc', c: '#f4f2ec', c2: '#dbd6c8' },
      lig: { n: 'Sedia Monobloc', c: '#f4f2ec', c2: '#d8d2c4' },
      jp: { n: 'Monobloc-Stuhl', c: '#f2f0ea', c2: '#d4d0c5' }
    }
  },
  regal: {
    n: 'Gartenregal', desc: 'Für Töpfe, Saatgut, Kellen und kleine Schätze.',
    unlock: 'deko:holzbank', r: 0.42,
    var: {
      sued: { n: 'Stahl-Holz-Regal', c: '#7a8084', c2: '#a67c52' },
      lig: { n: 'Terrakotta-Regal', c: '#4b6658', c2: '#c4744c' },
      jp: { n: 'Zedern-Bambus-Regal', c: '#6e523a', c2: '#94a268' }
    }
  },
  brunnen: {
    n: 'Gartenbrunnen', desc: 'Traditionelle Wasserstelle für kühles Gießwasser.',
    unlock: 'deko:dusche', r: 0.48,
    var: {
      sued: { n: 'Schwengelpumpe', c: '#3f5246', c2: '#8a857b' },
      lig: { n: 'Steinbrunnen (Pozzo)', c: '#cfc3a8', c2: '#4b5652' },
      jp: { n: 'Holzbrunnen (Ido)', c: '#5a4636', c2: '#3d3f42' }
    }
  }
};
const dekoVar = (k) => {
  const def = DEKO_KAT[k]; if (!def) return null;
  const regOverride = typeof REG !== 'undefined' && REG && REG.deko && REG.deko[k];
  const v = regOverride || def.var[typeof REGK !== 'undefined' ? REGK : 'sued'] || def.var.sued;
  return Object.assign({ k, desc: def.desc, unlock: def.unlock, r: def.r }, v);
};
const dekoList = () => (Array.isArray(GARD.deko) ? GARD.deko : []);
const dekoById = (id) => dekoList().find((o) => o.id === id) || null;
const sanDeko = (arr) => {
  if (!Array.isArray(arr)) return [];
  return arr.filter((o) => o && typeof o === 'object' && DEKO_KAT[o.k] && Number.isFinite(o.x) && Number.isFinite(o.z))
    .slice(0, DEKO_MAX)
    .map((o, i) => {
      const r = { id: typeof o.id === 'string' && o.id ? o.id : 'dk' + (i + 1), k: o.k, x: Math.round(o.x * 20) / 20, z: Math.round(o.z * 20) / 20, r: Number.isFinite(o.r) ? ((Math.round(o.r) % 4) + 4) % 4 : 0 };
      if (Number.isFinite(o.y) && o.y > 0) r.y = Math.round(o.y * 100) / 100;
      return r;
    });
};
if (typeof GARD !== 'undefined' && GARD.deko != null) { const dk = sanDeko(GARD.deko); if (dk.length) GARD.deko = dk; else delete GARD.deko; }

// Low-Poly Siebdruck 3D-Bauformen (Figurmaßstab ~0,7 m Gärtnerin)
const dekoG = new THREE.Group(); scene.add(dekoG);
const dekoMeshes = new Map();
let dekoKey = '';
const dkMat = (col) => new THREE.MeshLambertMaterial({ color: col });
const dkBox = (g, w, h, d, m, x, y, z, rz) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); if (rz) o.rotation.z = rz;
  o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
};
const dkCyl = (g, rt, rb, h, seg, m, x, y, z) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
};
const buildDekoMesh = (o) => {
  const v = dekoVar(o.k); if (!v) return null;
  const rk = typeof REGK !== 'undefined' ? REGK : 'sued';
  const g = new THREE.Group(), m1 = dkMat(v.c), m2 = dkMat(v.c2 || v.c);
  if (o.k === 'plastikstuhl' || o.k === 'monobloc') {
    dkBox(g, 0.36, 0.04, 0.34, m1, 0, 0.32, 0);
    dkBox(g, 0.36, 0.34, 0.04, m1, 0, 0.49, -0.15);
    dkBox(g, 0.04, 0.03, 0.32, m2, -0.16, 0.45, 0);
    dkBox(g, 0.04, 0.03, 0.32, m2, 0.16, 0.45, 0);
    [[-0.14, -0.13], [0.14, -0.13], [-0.14, 0.13], [0.14, 0.13]].forEach(([x, z]) => dkBox(g, 0.035, 0.32, 0.035, m2, x, 0.16, z));
  } else if (o.k === 'holzbank') {
    if (rk === 'jp') {
      // Niedrige Engawa-Bank ohne Lehne
      dkBox(g, 1.12, 0.055, 0.38, m1, 0, 0.28, 0);
      [-0.44, 0.44].forEach((x) => { dkBox(g, 0.07, 0.28, 0.3, m2, x, 0.14, 0); });
      dkBox(g, 0.86, 0.04, 0.06, m2, 0, 0.12, 0);
    } else if (rk === 'lig') {
      // Ligurische Steinbank mit massiven Sockeln
      dkBox(g, 1.12, 0.09, 0.38, m1, 0, 0.34, 0);
      dkBox(g, 0.16, 0.30, 0.30, m2, -0.38, 0.15, 0);
      dkBox(g, 0.16, 0.30, 0.30, m2, 0.38, 0.15, 0);
    } else {
      // Moderne Lärchenholz-Stahl-Bank
      dkBox(g, 1.06, 0.06, 0.34, m1, 0, 0.34, 0);
      dkBox(g, 1.04, 0.18, 0.04, m1, 0, 0.56, -0.15);
      dkBox(g, 0.06, 0.34, 0.28, m2, -0.44, 0.17, 0);
      dkBox(g, 0.06, 0.34, 0.28, m2, 0.44, 0.17, 0);
      dkBox(g, 0.05, 0.26, 0.04, m2, -0.44, 0.46, -0.15);
      dkBox(g, 0.05, 0.26, 0.04, m2, 0.44, 0.46, -0.15);
    }
  } else if (o.k === 'metalltisch') {
    dkCyl(g, 0.38, 0.38, 0.045, 10, m1, 0, 0.52, 0);
    dkCyl(g, 0.045, 0.055, 0.5, 8, m2, 0, 0.26, 0);
    dkCyl(g, 0.24, 0.26, 0.035, 8, m2, 0, 0.02, 0);
    // kleine Tasse als Detail
    dkCyl(g, 0.04, 0.035, 0.07, 8, dkMat('#f6f1e6'), 0.1, 0.58, 0.08);
  } else if (o.k === 'dusche') {
    dkBox(g, 0.54, 0.05, 0.54, m2, 0, 0.025, 0);
    dkCyl(g, 0.035, 0.04, 1.38, 8, m1, 0, 0.71, -0.18);
    dkBox(g, 0.04, 0.04, 0.28, m1, 0, 1.38, -0.05);
    dkCyl(g, 0.09, 0.04, 0.06, 8, m2, 0, 1.33, 0.08);
  } else if (o.k === 'regal') {
    [[-0.36, -0.14], [0.36, -0.14], [-0.36, 0.14], [0.36, 0.14]].forEach(([x, z]) => dkBox(g, 0.035, 0.92, 0.035, m1, x, 0.46, z));
    [0.14, 0.46, 0.78].forEach((y) => dkBox(g, 0.76, 0.035, 0.3, m2, 0, y, 0));
    dkCyl(g, 0.055, 0.04, 0.1, 8, dkMat('#b86c43'), -0.18, 0.85, 0);
    dkCyl(g, 0.045, 0.035, 0.08, 8, dkMat('#b86c43'), 0.05, 0.52, 0.02);
  } else if (o.k === 'brunnen') {
    if (rk === 'lig') {
      // Runder Trockensteinbrunnen (Pozzo) mit Eisenbogen
      dkCyl(g, 0.44, 0.46, 0.56, 12, m1, 0, 0.28, 0);
      dkCyl(g, 0.33, 0.33, 0.04, 10, dkMat('#385763'), 0, 0.55, 0);
      dkBox(g, 0.04, 0.62, 0.04, m2, -0.36, 0.86, 0);
      dkBox(g, 0.04, 0.62, 0.04, m2, 0.36, 0.86, 0);
      dkBox(g, 0.78, 0.04, 0.04, m2, 0, 1.16, 0);
    } else if (rk === 'jp') {
      // Überdachter Zedern-Brunnen (Ido)
      dkBox(g, 0.72, 0.52, 0.72, m1, 0, 0.26, 0);
      dkBox(g, 0.54, 0.04, 0.54, dkMat('#385763'), 0, 0.51, 0);
      dkBox(g, 0.05, 0.68, 0.05, m1, -0.31, 0.85, 0);
      dkBox(g, 0.05, 0.68, 0.05, m1, 0.31, 0.85, 0);
      dkBox(g, 0.96, 0.06, 0.84, m2, 0, 1.22, 0);
    } else {
      // Gusseiserne Schwengelpumpe auf Steinplatte
      dkBox(g, 0.56, 0.08, 0.56, m2, 0, 0.04, 0);
      dkCyl(g, 0.065, 0.085, 0.92, 8, m1, 0, 0.52, 0);
      dkBox(g, 0.045, 0.045, 0.26, m1, 0, 0.74, 0.14);
      dkBox(g, 0.035, 0.34, 0.035, m1, 0, 0.82, -0.14, 0.35);
    }
  }
  g.position.set(o.x, o.y || 0, o.z);
  g.rotation.y = (o.r || 0) * Math.PI / 2;
  g.userData.dekoId = o.id;
  return g;
};
const updDeko = () => {
  const list = dekoList();
  const key = JSON.stringify(list) + '|' + (typeof REGK !== 'undefined' ? REGK : 'sued') + '|' + (typeof st !== 'undefined' ? st.roots : 0);
  if (key === dekoKey) return;
  dekoKey = key;
  dekoG.children.slice().forEach((c) => dekoG.remove(c));
  dekoMeshes.clear();
  if (typeof st !== 'undefined' && st.roots) return;
  list.forEach((o) => {
    const m = buildDekoMesh(o);
    if (m) { dekoG.add(m); dekoMeshes.set(o.id, m); }
  });
};

// Platzwahl über treePlace.gen (84b-baumplatz.js)
const dekoSpotAt = (x, z, k) => {
  const def = DEKO_KAT[k]; if (!def) return null;
  buildGrid();
  const q = gIdx(x, z);
  if (q < 0 || !GRID.free[q] || !inLawn(x, z, 0.35)) return null;
  if (Math.hypot(x - GARD.shed.x, z - GARD.shed.z) < 0.95) return null;
  if (GARD.trees.some((t) => Math.hypot(x - t.x, z - t.z) < 0.55)) return null;
  if (dekoList().some((o) => Math.hypot(x - o.x, z - o.z) < Math.max(0.55, def.r + (DEKO_KAT[o.k] ? DEKO_KAT[o.k].r : 0.3) - 0.1))) return null;
  return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20 };
};
const dekoPlaceStart = (k, moveId) => {
  const v = dekoVar(k); if (!v) return;
  if (!moveId && !isFrei(v.unlock)) { toast(v.n + ' ist noch gesperrt: ' + unlockHint(v.unlock)); return; }
  if (!moveId && dekoList().length >= DEKO_MAX) { toast('Es stehen schon ' + DEKO_MAX + ' Deko-Teile im Garten.'); return; }
  if (st.lvl !== 'garden') goGarden();
  treePlace = {
    gen: {
      go: moveId ? 'Hierher setzen' : 'Hier aufstellen',
      no: 'Dort geht es nicht: stell es auf den freien Rasen.',
      text: (p) => (p ? v.n + ' hier aufstellen?' : v.n + ': Platz im Rasen antippen'),
      spotAt: (x, z) => {
        if (moveId) {
          const keep = GARD.deko;
          GARD.deko = dekoList().filter((o) => o.id !== moveId);
          const s = dekoSpotAt(x, z, k);
          GARD.deko = keep;
          return s;
        }
        return dekoSpotAt(x, z, k);
      },
      draw: (g, p) => {
        if (!p) return;
        const f = new THREE.Mesh(TPG.circ, tpCrownM), r = new THREE.Mesh(TPG.ring, tpRingM);
        [f, r].forEach((m, i) => { m.scale.set(v.r, v.r, 1); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.026 + i * 0.002, p.z); g.add(m); });
        const dt = new THREE.Mesh(TPG.dot, tpOkM); dt.rotation.x = -Math.PI / 2; dt.position.set(p.x, 0.03, p.z); dt.renderOrder = 4; g.add(dt);
      },
      done: (p) => {
        if (moveId) { CMD.dekoMove(moveId, p.x, p.z); toast(v.n + ' umgesetzt.'); }
        else { CMD.dekoAdd(k, p.x, p.z); toast(v.n + ' steht im Garten.'); }
        if (isCozy()) figDo({ x: p.x, z: p.z + 0.45 }, 'kneel', sayV('deko'), heart);
      }
    },
    pick: null
  };
  holdTime(); tpBuild(); tpBar();
};

// Antippen eines Deko-Teils im Garten (OBJX)
const dekoPickAt = (sx, sy) => {
  if (!dekoG.children.length) return null;
  const ndc = new THREE.Vector2(sx / vp.w * 2 - 1, -(sy / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam);
  let best = null;
  dekoMeshes.forEach((m, id) => {
    const h = rayHit(rc, m);
    if (h && (!best || h.distance < best.d)) best = { d: h.distance, k: 'deko:' + id, o: m };
  });
  return best;
};
const openDekoObj = (id) => {
  const o = dekoById(id), v = o && dekoVar(o.k), m = dekoMeshes.get(id);
  if (!o || !v || !m) return false;
  const key = 'deko:' + id;
  if (!OBJX.some((x) => x.k === key)) {
    OBJX.push({
      k: key, mesh: () => dekoMeshes.get(id) || null,
      def: () => {
        const cur = dekoById(id), cv = cur && dekoVar(cur.k);
        return cur && cv ? { t: cv.n, i: cv.desc, a: [['drot', 'Drehen (90°)', true], ['dmove', 'Umsetzen', true], ['ddel', 'Abbauen', true]] } : null;
      },
      run: (a) => {
        if (a === 'drot') { CMD.dekoRot(id); return; }
        if (a === 'dmove') { objClose(); const cur = dekoById(id); if (cur) dekoPlaceStart(cur.k, id); return; }
        if (a === 'ddel') { objClose(); pushUndo(); CMD.dekoDel(id); undoToast(v.n + ' abgebaut.'); }
      }
    });
  }
  objOpen(key, m);
  return true;
};

// Katalog-Dialog (R8 / A3)
const dekoDialog = () => {
  const list = dekoList();
  let h = '<div class="kicker">' + (typeof REG !== 'undefined' ? REG.n : 'Garten') + ' · ' + list.length + ' von ' + DEKO_MAX + ' aufgestellt</div><h2 id="dlgT">Deko-Katalog</h2>';
  h += '<div class="note">Stelle Stuhl, Bank, Tisch oder Außendusche frei im Rasen auf. Jede Region bringt eigene Varianten mit.</div>';
  h += '<div class="dekoGrid">';
  Object.keys(DEKO_KAT).forEach((k) => {
    const v = dekoVar(k), ok = isFrei(v.unlock), count = list.filter((o) => o.k === k).length;
    h += '<div class="dekoCard' + (ok ? '' : ' lock') + '"><span class="dekoSw" style="background:' + esc(v.c) + ';border-color:' + esc(v.c2 || v.c) + '"></span><div><b>' + esc(v.n) + '</b><small>' + esc(v.desc) + (ok ? (count ? ' · ' + count + ' im Garten' : '') : ' · Gesperrt: ' + esc(unlockHint(v.unlock))) + '</small></div>'
      + '<button class="btn' + (ok ? '' : ' ghost') + '" data-dk="' + k + '"' + (ok ? '' : ' disabled') + '>' + (ok ? 'Aufstellen' : 'Gesperrt') + '</button></div>';
  });
  h += '</div>';
  if (list.length) {
    h += '<h3>Im Garten</h3><div class="dekoPlaced">' + list.map((o) => {
      const v = dekoVar(o.k);
      return '<button class="chip" data-dkdel="' + esc(o.id) + '" title="Abbauen">' + esc(v ? v.n : o.k) + ' ×</button>';
    }).join('') + '</div>';
  }
  modal(h, (el) => {
    el.querySelectorAll('[data-dk]').forEach((b) => { b.onclick = () => { dlgClose = null; dlg.close(); dekoPlaceStart(b.dataset.dk); }; });
    el.querySelectorAll('[data-dkdel]').forEach((b) => { b.onclick = () => { CMD.dekoDel(b.dataset.dkdel); dekoDialog(); }; });
  });
};
ACT.deko = () => dekoDialog();
OBJRUN.deko = () => dekoDialog();
