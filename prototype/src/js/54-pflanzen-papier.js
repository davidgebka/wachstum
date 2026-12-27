// ---------- Pflanzen in Papierschnitt (C3-5, nur Stil papier) ----------
// Die Formen der Pflanzen (SHAPES, TOPV in 55-pflanzenbild.js) bleiben die Vorlage; hier werden sie anders gemalt und anders gezeichnet:
//  1. Maler „Papierschnitt“: flache Flächen ohne Tinte, Blatt mit Falte (Halbschatten der Form), heller Schnittrand, Papierschatten (die ganze
//     Pflanze als versetzte Silhouette darunter). Farben nur über Rollen (PFLC = Gruppe pflanzen, PFLC.papier = Stilwerte).
//  2. Detailstufen nach Gerätepixeln (Regelwerk, Abschnitt 4): Eine Einheit der Pflanzenvorlage in Pixeln (f); Blüten und Früchte sind etwa
//     `merkmal` Einheiten groß. Stufe punkt (unter 5 px): alles zu farbigen Klecksen verdickt; einfach (5 bis 16 px): Blüten und Früchte verdickt,
//     Linien nicht dünner als 1,5 Einheiten; voll: das ganze Bild, in zwei Auflösungen. Wechsel mit Hysterese (Faktor `hyst`).
//  3. Gemeinsame Bildtafeln (Atlas): alle Pflanzenbilder liegen auf wenigen 2048er-Seiten; alle Pflanzen (Seitenansicht und Draufsicht) und alle
//     Fußschatten sind je Seite ein einziges Netz. Licht, Abendton und Schatten am Fußpunkt wie bei den Einzeltafeln (00g-stil-licht.js).
//  4. Rückfall: bei jedem Fehler `pbAus()` – die alte Zeichnung (Einzeltafeln je Zelle) übernimmt, ohne Neustart.
// In „klassisch“ ist PFLC.papier leer: nichts davon läuft, die Bilder bleiben pixelgleich.
const PFLC0 = STYLE.g('pflanzen'), PPAP = PFLC0.papier || null;
const PB = { an: false, fall: false, seiten: [], netze: [], blob: null, S: 2048, G: 2, MAXS: 3, bilder: 0, neu: 0, stat: { quads: 0, stufen: [0, 0, 0, 0], seiten: 0, tauschen: 0 }, fehler: 0 };
// Rollen der Blüten und Früchte (werden in den Stufen „einfach“ und „punkt“ verdickt)
const PFL_AKZENT = /^(flower|fruit|berry|pepper|pod$|peaPod|bite|rib|bulb|root|radish|beet$|cuke|melone|zucc|dillF|chiveF|thymeF|sageF|mintF|leekW)/;
const MOELLARD_AN = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].moellardStil);
// Liste der Formen für eine Stufe (art: 'voll' | 'einfach' | 'punkt'): Farben aus den Rollen (PAL2, Überzüge `ov` des Zustands)
const pflListe = (raw, ov, art) => {
  const over = Object.assign({ stake: 'none' }, ov || {}), out = [], voll = art === 'voll', pk = art === 'punkt';
  const folCol = MOELLARD_AN ? 'rgba(28,23,22,0.22)' : PFLC0.formSchatten;
  raw.forEach((sh) => {
    const col = over[sh.r] || PAL2[sh.r] || PAL2.leaf, acc = PFL_AKZENT.test(sh.r);
    if (col === 'none') return;
    if (sh.sw) { out.push({ d: sh.d, f: 'none', st: col, sw: voll ? sh.sw : Math.max(sh.sw, pk ? (MOELLARD_AN ? 3.2 : 2.4) : (MOELLARD_AN ? 2.1 : 1.5)), acc }); return; }
    const accSw = MOELLARD_AN ? (pk ? 4.4 : voll ? 1.15 : 2.2) : (pk ? 3.2 : 1.5);
    out.push({ d: sh.d, f: col, st: (voll && !(MOELLARD_AN && acc)) ? 'none' : col, sw: (voll && !(MOELLARD_AN && acc)) ? 0 : acc ? accSw : (pk ? 2.2 : 0), acc, kante: voll });
    if (!pk && sh.h) out.push({ d: sh.h, f: folCol, st: 'none', sw: 0, falte: true });
  });
  return pk ? out.filter((e) => !e.acc).concat(out.filter((e) => e.acc)) : out;
};
// Malen: Papierschatten (Silhouette, versetzt, in einem Zug mit einer Deckkraft), dann die Formen, auf voll mit hellem Schnittrand
const pflMalen = (liste, vb, px, art, ohneSchatten) => {
  const W = Math.max(2, Math.round(vb[2] * px)), H = Math.max(2, Math.round(vb[3] * px)), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.setTransform(px, 0, 0, px, -vb[0] * px, -vb[1] * px); g.lineCap = 'round'; g.lineJoin = 'round';
  const P2 = liste.map((e) => new Path2D(e.d));
  if (!ohneSchatten && art !== 'punkt' && PSC.f() > 0) {
    const t = document.createElement('canvas'); t.width = W; t.height = H; const h = t.getContext('2d'); h.setTransform(px, 0, 0, px, -vb[0] * px, -vb[1] * px); h.lineCap = 'round'; h.lineJoin = 'round';
    h.fillStyle = h.strokeStyle = PPAP.schatten;
    liste.forEach((e, i) => { if (e.falte) return; if (e.f !== 'none') h.fill(P2[i]); if (e.st !== 'none' && e.sw) { h.lineWidth = e.sw; h.stroke(P2[i]); } });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = PSC.sA(PPAP.schattenA); g.drawImage(t, PPAP.versatz[0] * px, PPAP.versatz[1] * px); g.restore();
  }
  liste.forEach((e, i) => {
    if (e.f !== 'none') { g.fillStyle = e.f; g.fill(P2[i]); }
    if (e.st !== 'none' && e.sw) { g.lineWidth = e.sw; g.strokeStyle = e.st; g.stroke(P2[i]); }
    if (e.kante && px >= 2 && PSC.f() > 0) { g.lineWidth = PSC.kw(PPAP.kanteBreit); g.strokeStyle = PPAP.kante; g.stroke(P2[i]); }
  });
  return c;
};
const PFL_VB = (look, top) => { const k = look.k; return top ? (k === 'Q' || k === 'h' || k === 'j' || k === 'W' ? VBTOPQ : VBTOPX[k] || VBTOP) : (VBDAUER[k] || (k === 'T' ? VBT : k === 'U' || istKletter(k) ? VBU : k === 'Q' || k === 'W' ? VBQ : k === 'Y' ? VBY : k === 'X' ? VBX : k === 'H' ? VBH : VBO)); };
// Eintrag je Bild (Look, Seite oder Draufsicht): Vorlage, Größe, kleines Bild für Treffer und Schattenwerfer (ohne Papierschatten); die Stufen kommen später in die Tafel
const pflTex = (look, top) => {
  const key = (top ? 'top:' : '') + look.key; if (texCache[key]) return texCache[key];
  const k = look.k, raw = top ? TOPV[k](look.o || {}) : SHAPES[k](look.o || {}), vb = PFL_VB(look, top);
  const cv = pflMalen(pflListe(raw, look.ov || OVER[k], 'voll'), vb, top ? 2 : 2.5, 'voll', true);
  const t = new THREE.CanvasTexture(cv), alpha = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  return (texCache[key] = { t, vb, cv, alpha, raw, ov: look.ov || OVER[k], top, r: [null, null, null, null] });
};
// Bild in höherer Auflösung (Bildtafeln der Dokumentation): art und px frei wählbar
const pflBild = (look, top, px, art) => { const e = pflTex(look, top); return pflMalen(pflListe(e.raw, e.ov, art || 'voll'), e.vb, px || 6, art || 'voll'); };

// ---------- Tafel (Atlas) ----------
// Jede Seite hat eine Nummer `id`; wird sie geleert und neu belegt, bekommt sie eine neue. Ein Rechteck gilt nur, solange seine Seite noch dieselbe Nummer trägt.
let pflId = 0;
const pflSeite = () => {
  const c = document.createElement('canvas'); c.width = c.height = PB.S; const t = new THREE.CanvasTexture(c);
  t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
  const s = { c, g: c.getContext('2d'), t, x: 0, y: 0, h: 0, id: ++pflId, dirty: false }; PB.seiten.push(s); return s;
};
const pflLegen = (cv) => {
  const G = PB.G, w = cv.width + 2 * G, h = cv.height + 2 * G; let s = PB.seiten[PB.seiten.length - 1] || pflSeite();
  if (s.x + w > PB.S) { s.x = 0; s.y += s.h; s.h = 0; }
  if (s.y + h > PB.S) { // Seite voll: neue Seite; sind schon MAXS da, die älteste leeren und neu belegen
    if (PB.seiten.length >= PB.MAXS) { s = PB.seiten.shift(); s.g.clearRect(0, 0, PB.S, PB.S); s.x = s.y = s.h = 0; s.id = ++pflId; PB.seiten.push(s); PB.stat.tauschen++; PB.tauschen = true; }
    else s = pflSeite();
  }
  s.g.drawImage(cv, s.x + G, s.y + G);
  const r = { s, sid: s.id, u0: (s.x + G) / PB.S, u1: (s.x + G + cv.width) / PB.S, v1: 1 - (s.y + G) / PB.S, v0: 1 - (s.y + G + cv.height) / PB.S };
  s.x += w; s.h = Math.max(s.h, h); s.dirty = true; PB.neu++; return r;
};
// Rechteck der Stufe i eines Eintrags (bei Bedarf malen und in die Tafel legen)
const pflRect = (e, i) => {
  const r = e.r[i]; if (r && r.s.id === r.sid) return r;
  const T = PPAP.stufen[i], px = MOELLARD_AN && T.art !== 'punkt' ? Math.min(6, T.px * 1.25) : T.px;
  const cv = pflMalen(pflListe(e.raw, e.ov, T.art), e.vb, px, T.art);
  PB.bilder++; return (e.r[i] = pflLegen(cv));
};
// Stufe nach Pixelgröße f (Gerätepixel je Einheit) mit Hysterese; cur = bisherige Stufe oder -1
const pflStufe = (cur, f) => {
  const T = PPAP.stufen, H = PPAP.hyst; let i = cur < 0 ? 0 : cur;
  while (i < T.length - 1 && f > T[i].bis * (cur < 0 ? 1 : H)) i++;
  while (i > 0 && f < T[i - 1].bis / (cur < 0 ? 1 : H)) i--;
  return i;
};

// ---------- Netze: je Tafelseite ein Netz mit allen Pflanzen, ein Netz mit allen Fußschatten ----------
// aTop: 0 Tafel zur Kamera, 1 Draufsicht (liegt am Boden), 2 Band (C3-5b: Äste und Stämme; aB = anderes Ende, aOff.x = halbe Breite, zur Kamera gedreht).
// aTint färbt das Bild (Karten der Bäume, Hecke und Wiese sind neutrale Masken, die Farbe kommt aus der Rolle); aLit 0 = kein Schattenempfang am Fußpunkt.
const PB_VS = `attribute vec2 aOff; attribute float aOp; attribute float aTop; attribute vec3 aTint; attribute vec3 aB; attribute float aLit;
uniform vec3 uRight, uUp; uniform mat4 uShMat; uniform vec3 uBrettOff;
varying vec2 vUv; varying float vOp; varying vec4 vSh; varying vec3 vTint; varying float vLit;
void main() {
  vec3 p;
  if (aTop > 1.5) { vec3 dd = aB - position; vec2 d = vec2(dot(dd, uRight), dot(dd, uUp)); float l = length(d); vec2 n = l > 1e-5 ? vec2(-d.y, d.x) / l : vec2(1., 0.); p = position + uRight * n.x * aOff.x + uUp * n.y * aOff.x; }
  else p = position + (aTop > .5 ? vec3(aOff.x, 0., -aOff.y) : uRight * aOff.x + uUp * aOff.y);
  vUv = uv; vOp = aOp; vTint = aTint; vLit = aLit; vSh = uShMat * vec4(position + uBrettOff, 1.);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
const PB_FS = `#include <packing>
uniform sampler2D uMap, uShMap, uKornTex; uniform float uGOp; uniform float uKorn, uKornPx, uKornArt, uStufen, uStufenTief, uSonneAn, uShAn, uShPx, uShBias, uUeber, uUeberS, uWetterSh; uniform vec3 uSchattenTon, uLichtTon, uUeberF, uLit, uSonne, uBrettP, uTag; uniform vec4 uJahr;
varying vec2 vUv; varying float vOp; varying vec4 vSh; varying vec3 vTint; varying float vLit;
float h12(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float kornW(vec2 q) { return uKornArt > .5 ? (texture2D(uKornTex, q / 192.).r - .5) * 2. : (h12(floor(q / uKornPx)) - .5); }
float brettSm() {
  if (vLit < .5) return 1.;
  vec3 sc = vSh.xyz / vSh.w;
  if (uShAn < .5 || sc.x < 0. || sc.x > 1. || sc.y < 0. || sc.y > 1. || sc.z > 1.) return 1.;
  float z = sc.z + uShBias, s = step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy)));
  s += step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy + vec2(uShPx, uShPx))));
  s += step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy + vec2(-uShPx, uShPx))));
  s += step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy + vec2(uShPx, -uShPx))));
  s += step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy + vec2(-uShPx, -uShPx))));
  return s / 5.;
}
void main() {
  vec4 t = texture2D(uMap, vUv); float a = t.a * vOp * uGOp; if (a < .22) discard;
  vec3 c = t.rgb * vTint, dc = c; vec2 q = gl_FragCoord.xy;
  if (uSonneAn > .5) {
    vec3 lit = mix(uLit, vec3(1.), uBrettP.z);
    if (uUeber > .5) {
      float sm = mix(1., brettSm(), uWetterSh);
      c = mix(dc, dc * uUeberF, (1. - sm) * uUeberS * uBrettP.y) * lit;
    } else {
      float face = clamp(uSonne.y, 0., 1.), fq = uStufen > .5 ? floor(face * uStufen + .5) / uStufen : face;
      c = mix(dc * uSchattenTon * lit, dc * uLichtTon * lit, mix(1. - uBrettP.y * uWetterSh, 1., brettSm())) * mix(1., mix(uStufenTief, 1., fq), uBrettP.x);
    }
  }
  if (uSonneAn > .5) c = mix(c, uJahr.rgb * uLit, uJahr.a) + uTag;
  float kl = 0.35 + 0.65 * clamp(dot(c, vec3(0.299, 0.587, 0.114)), 0., 1.);
  c += kornW(q) * uKorn * kl;
  gl_FragColor = vec4(c, 1.);
}`;
const PB_BFS = `uniform sampler2D uMap; uniform float uGOp; varying vec2 vUv; varying float vOp; varying vec4 vSh;
void main() { vec4 t = texture2D(uMap, vUv); gl_FragColor = vec4(t.rgb, t.a * vOp * uGOp); }`;
const pbNetz = (s, blob, capQ) => {
  const cap = (capQ || PB.cap || 64) * 4, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cap * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(cap * 2), 2));
  g.setAttribute('aOff', new THREE.BufferAttribute(new Float32Array(cap * 2), 2)); g.setAttribute('aOp', new THREE.BufferAttribute(new Float32Array(cap), 1)); g.setAttribute('aTop', new THREE.BufferAttribute(new Float32Array(cap), 1));
  g.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(cap * 3).fill(1), 3)); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(cap * 3), 3)); g.setAttribute('aLit', new THREE.BufferAttribute(new Float32Array(cap).fill(1), 1));
  const ix = new Uint16Array(cap / 4 * 6); for (let q = 0; q < cap / 4; q++) ix.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
  g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, 0);
  const U = Object.assign({ uMap: { value: blob ? blobT : s.t }, uRight: PB.uR, uUp: PB.uU, uGOp: { value: 1 } }, STYLE.nachU);
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: PB_VS, fragmentShader: blob ? PB_BFS : PB_FS, side: THREE.DoubleSide, transparent: !!blob, depthWrite: !blob });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.userData.stilSchatten = 1; if (blob) mesh.renderOrder = -1; PB.gruppe.add(mesh); return { mesh, g, n: 0, U };
};
// Alpha-to-Coverage ist seit Etappe 3b generell aus (behebt auch das PowerVR-Problem auf Davids Handy: unsichtbare Bäume durch Treiberfehler).
const pbInit = () => {
  PB.an = false; if (!PPAP || PB.fall || !STYLE.nachU || !R || !STYLE.brettAn) return false;
  PB.a2c = false; PB.cap = Math.max(64, cells.length * 8); PB.uR = { value: new THREE.Vector3(1, 0, 0) }; PB.uU = { value: new THREE.Vector3(0, 1, 0) };
  if (PB.gruppe) { scene.remove(PB.gruppe); PB.gruppe.children.forEach((m) => m.geometry.dispose()); }
  kReset(); PB.gruppe = new THREE.Group(); scene.add(PB.gruppe); PB.netze = []; PB.blob = pbNetz(null, true); PB.an = true; return true;
};
const pbAus = (e) => { // Rückfall auf die Einzeltafeln je Zelle (alte Zeichnung); die Bilder werden neu gemalt
  if (e && !PB.fehler++) { console.error('Pflanzen-Papierschnitt aus:', e); PB.msg = String((e && e.message) || e).slice(0, 400); }
  PB.an = false; PB.fall = true; if (PB.gruppe) PB.gruppe.visible = false;
  try { kartenAus(); } catch (x) { console.error(x); }
  Object.keys(texCache).forEach((k) => delete texCache[k]);
  cells.forEach((c) => { [c.spr, c.topm, c.blob].forEach((o) => { o.material.visible = true; }); });
  try { refresh(true); } catch (x) { console.error(x); }
};
// Regler geändert (__api.papierschnitt): alle Seiten der Tafel gelten als geleert; Bilder, Karten und Gruppen werden beim nächsten Bild neu gemalt
PSC.hooks.push(() => { PB.seiten.forEach((s) => { s.g.clearRect(0, 0, PB.S, PB.S); s.x = s.y = s.h = 0; s.id = ++pflId; s.dirty = true; }); });
const pbSchreiben = (nm, i, fx, fy, fz, x0, y0, x1, y1, r, op, top) => { // ein Viereck in Netz nm an Platz i
  const g = nm.g, P = g.attributes.position.array, UV = g.attributes.uv.array, O = g.attributes.aOff.array, A = g.attributes.aOp.array, T = g.attributes.aTop.array, o = i * 4;
  const ox = [x0, x1, x1, x0], oy = [y0, y0, y1, y1], ux = [r.u0, r.u1, r.u1, r.u0], uy = [r.v0, r.v0, r.v1, r.v1];
  for (let k = 0; k < 4; k++) { const j = o + k; P[j * 3] = fx; P[j * 3 + 1] = fy; P[j * 3 + 2] = fz; UV[j * 2] = ux[k]; UV[j * 2 + 1] = uy[k]; O[j * 2] = ox[k]; O[j * 2 + 1] = oy[k]; A[j] = op; T[j] = top; }
};
const pbFertig = (nm, n) => { const g = nm.g; ['position', 'uv', 'aOff', 'aOp', 'aTop', 'aTint', 'aB', 'aLit'].forEach((a) => { g.attributes[a].needsUpdate = true; }); g.setDrawRange(0, n * 6); nm.n = n; };
// Shader prüfen (20.12.): Übersetzt eine Handy-GPU den Shader der Tafel nicht, wirft three.js keinen Fehler; die Netze bleiben dann unsichtbar
// (Bäume, Hecke, Wiese und Pflanzen fehlen, ihre Schatten bleiben). Jedes Netz wird nach seinem ersten Zeichnen einmal geprüft; läuft sein
// Programm nicht, gilt das als Fehler: Rückfall auf die alte Zeichnung (pbAus), die Meldung steht in PB.msg (Menü „Darstellung“, Zeile Technik).
const pbShaderOk = () => {
  const alle = PB.netze.concat(PB.blob ? [PB.blob] : []); Object.keys(K.G).forEach((k) => K.G[k].nets.forEach((nm) => alle.push(nm)));
  alle.forEach((nm) => {
    if (!nm || nm.ok || !nm.mesh) return; const pr = R.properties.get(nm.mesh.material).currentProgram; if (!pr) return; nm.ok = true;
    const d = pr.diagnostics; if (d && d.runnable === false) throw new Error('Shader der Bildtafel läuft auf diesem Gerät nicht: ' + [d.programLog, d.vertexShader && d.vertexShader.log, d.fragmentShader && d.fragmentShader.log].filter(Boolean).join(' | '));
  });
};
// Je Bild vor dem Zeichnen: Kameravektoren, Stufen nach Gerätepixeln, Vierecke in die Netze schreiben, Tafelseiten bei Änderung hochladen
const pbTick = () => {
  if (!PB.an) return;
  try {
    pbShaderOk();
    cam.updateMatrixWorld(); const E = cam.matrixWorld.elements; PB.uR.value.set(E[0], E[1], E[2]); PB.uU.value.set(E[4], E[5], E[6]);
    kartenVor(); // Bäume, Hecke, Wiese und Reste (54c-karten-papier.js, C3-5b): Karten in die gemeinsame Tafel schreiben
    const pr = R.getPixelRatio(), pp = curPPM() * pr;
    let sig = pflId + '|' + Math.round(pp) + '|' + cells.length;
    for (let ci = 0; ci < cells.length; ci++) {
      const c = cells[ci], lk = c.look;
      if (!lk || !c.show) { sig += '|0'; continue; }
      const so = c.spr.visible ? Math.round(c.spr.material.opacity * 100) : 0;
      const to = c.topm.visible ? Math.round(c.topm.material.opacity * 100) : 0;
      const bo = c.blob.visible ? Math.round(c.blob.material.opacity * 100) : 0;
      sig += '|' + lk.key + ':' + so + ',' + to + ',' + bo + ',' + (lk.p && lk.p.ab || '') + ',' + Math.round(c.spr.scale.x * 100) + ',' + Math.round(c.spr.scale.y * 100);
    }
    if (sig === PB._sig && !PB.tauschen && PB.netze.length) {
      PB.seiten.forEach((s) => { if (s.dirty) { s.t.needsUpdate = true; s.dirty = false; } });
      return;
    }
    PB._sig = sig;
    let stufen = [0, 0, 0, 0];
    const lisAusSeiten = new Map(); // Seite -> { nm, n }
    const slot = (s) => { let q = lisAusSeiten.get(s); if (!q) { let nm = PB.netze.find((x) => !x.used && x.s === s); if (!nm) { nm = pbNetz(s, false); nm.s = s; PB.netze.push(nm); } nm.used = true; q = { nm, n: 0 }; lisAusSeiten.set(s, q); } return q; };
    PB.netze.forEach((x) => { x.used = false; }); PB.neu = 0; PB.tauschen = false;
    cells.forEach((c) => {
      const lk = c.look; if (!lk || !c.show) return;
      [[c.spr, false], [c.topm, true]].forEach(([o, top]) => {
        const op = o.visible ? o.material.opacity : 0; if (op < 0.01) return;
        const e = texFor(lk, top), f = pp * o.scale.x / e.vb[2];
        const key = top ? 'pq' : 'pt', i = pflStufe(c[key] == null ? -1 : c[key], f); c[key] = i; stufen[i]++;
        const r = pflRect(e, i), q = slot(r.s);
        if (q.n * 4 + 16 > PB.cap * 4) return;
        // Pflanzabstand (Etappe F2): eng = vier schmale Büschel im Feld, weit = eines mit Luft darum
        const ab = lk.p && lk.p.ab, bs = ab === 'eng' ? 0.62 : ab === 'weit' ? 0.76 : 1;
        if (ab) {
          (ab === 'eng' ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[0, 0]]).forEach(([ax, az]) => {
            const X = o.position.x + ax * CELL * 0.23, Z = o.position.z + az * CELL * 0.23, sx = o.scale.x * bs, sy = o.scale.y * (top ? bs : ab === 'eng' ? 0.9 : 1), cy = top ? 0.5 : o.center.y;
            pbSchreiben(q.nm, q.n, X, o.position.y, Z, -sx / 2, -cy * sy, sx / 2, (1 - cy) * sy, r, op, top ? 1 : 0); q.n++;
          }); return;
        }
        if (top) { const hw = o.scale.x / 2, hh = o.scale.y / 2; pbSchreiben(q.nm, q.n, o.position.x, o.position.y, o.position.z, -hw, -hh, hw, hh, r, op, 1); }
        else { const sy = o.scale.y, cy = o.center.y; pbSchreiben(q.nm, q.n, o.position.x, o.position.y, o.position.z, -o.scale.x / 2, -cy * sy, o.scale.x / 2, (1 - cy) * sy, r, op, 0); }
        q.n++;
      });
    });
    let tot = 0; lisAusSeiten.forEach((q) => { pbFertig(q.nm, q.n); tot += q.n; });
    PB.netze.forEach((x) => { if (!x.used) { x.g.setDrawRange(0, 0); x.n = 0; } });
    // Fußschatten
    const b = PB.blob; let nb = 0;
    cells.forEach((c) => {
      const o = c.blob; if (!o.visible || !c.show || !c.look || nb >= PB.cap) return; const op = o.material.opacity; if (op < 0.01) return;
      const hw = o.scale.x / 2; pbSchreiben(b, nb, o.position.x, o.position.y, o.position.z, -hw, -hw, hw, hw, { u0: 0, u1: 1, v0: 0, v1: 1 }, op, 1); nb++;
    });
    pbFertig(b, nb);
    PB.seiten.forEach((s) => { if (s.dirty) { s.t.needsUpdate = true; s.dirty = false; } });
    PB.stat.quads = tot; PB.stat.stufen = stufen; PB.stat.seiten = PB.seiten.length;
    if (PB.tauschen && !PB.nochmal) { PB._sig = ''; PB.nochmal = true; try { pbTick(); } finally { PB.nochmal = false; } } // eine Seite wurde geleert: Bilder neu legen
  } catch (e) { pbAus(e); }
};
