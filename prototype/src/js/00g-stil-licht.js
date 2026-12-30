// ---------- Stil „klassisch“: Licht und Nachbearbeitung (C2c) ----------
// Zwei Gruppen im Stil-Paket (STYLE.g): `licht` (Renderer, Lichtaufbau, Schattenart) und `nach` (Nachbearbeitung im Material:
// Papierkorn, Flächenstufen nach Sonnenrichtung). Die Stärken und Farben von Himmels- und Sonnenlicht stehen weiter als Rollen
// in 00-stil.js (hemiStaerke, sonneStaerke, hemiAbend, …). In „klassisch“ ist alles Neue AUS: Der Look bleibt pixelgleich.
Object.assign(STYLE.stile.klassisch, {
  licht: {
    // Renderer: Tonwert (0 = keiner), Ausgabekodierung (3000 = linear), größte Pixeldichte, Kantenglättung (nur beim Anlegen wirksam)
    toneMapping: 0, ausgabe: 3000, pixelMax: 2, antialias: true,
    // Handy (Zeigegerät „grob“, C3-6): eigene Grenzen für Pixeldichte und Schattenkarte; 0 = keine eigene Grenze (klassisch bleibt unverändert)
    pixelMaxHandy: 0, karteGroesseHandy: 0, karteRadiusHandy: 0,
    // Sonnenlicht sitzt so weit vom Mittelpunkt weg; Vorschaulicht des Baukastens (Stärken und Lage)
    sonneAbstand: 8, vorschauHemi: 0.62, vorschauSonne: 0.5, vorschauSonnePos: [2, 4, 3],
    // Schatten: 'blob' = gemalte Flecken (heutiger Look), 'karte' = echte, weiche Schattenkarte der Sonne (mit r128-Korrektur).
    // Karte: Größe in Pixeln, Weichheit (PCF-Radius), Bias, Normalbias, halbe Kantenlänge des Bereichs in m, nah/fern, Neuzeichnen jedes n-te Bild
    schattenArt: 'blob', karteGroesse: 2048, karteRadius: 1.25, karteBias: -0.00025, karteNormalBias: 0.04, karteFeld: 11, karteNah: 1, karteFern: 40, karteAlle: 1,
    // Karte nur bei Änderung neu zeichnen (C3-2): Sonne um mehr als karteSonne (Bogenmaß) bewegt, Körper bewegt, Bildtafeln geändert; sonst höchstens alle karteAlle Bilder.
    // Bewegte Tafeln (Figur, Tiere) lösen höchstens alle karteWeich Bilder aus. karteAlle = 1 zeichnet jedes Bild (heutiges Verhalten).
    karteSonne: 0.003, karteWeich: 4,
  },
  nach: {
    // an: Material-Nachbearbeitung (onBeforeCompile) an. korn: Stärke des Papierkorns im Bildschirmraum (0 = keins), kornPx: Körnung in Pixeln.
    // kornArt: 'rauschen' (digitales h12) oder 'papier' (organische Baumwollpapier-Textur, kachelbar).
    // stufen: Flächenton nach Sonnenrichtung in n Stufen (0 = stufenlos), stufenTief: Faktor der dunkelsten Stufe (1 = keine Abdunklung),
    // schattenTon: Faktor der Farbe im Schatten, lichtTon: Faktor im Licht. sonnenFlaeche: Fläche nach Sonnenrichtung tönen (statt Lambert).
    // ueberdruck: Variante 13 – eine einzige kühle Überdruck-Schattenfarbe (z. B. #4a2f52) multipliziert alle Schatten- und abgewandten Flächen.
    an: false, korn: 0.035, kornPx: 1.5, kornArt: 'rauschen', stufen: 3, stufenTief: 0.82, schattenTon: [0.64, 0.56, 0.7], lichtTon: [1, 1, 1], sonnenFlaeche: true,
    ueberdruck: false, ueberdruckFarbe: [0.29, 0.184, 0.322], ueberdruckStaerke: 0.55, ueberdruckSchwelle: 0.24,
    // Bildtafeln (Pflanzen, Tiere, Figur) im Licht (C3-2, nur mit an): brett = Tafeln bekommen Licht, Flächenstufen und Schatten; brettStufen und brettSchatten = Anteil
    // der Stufen und des Schattentons (1 = wie Flächen), brettBoden = Mindesthelle bei Nacht und Abend (Anteil Weiß).
    brett: false, brettStufen: 0.7, brettSchatten: 0.6, brettBoden: 0.2,
  },
});

// ---------- Nachbearbeitung im Material (nur aktiv, wenn der Stil `nach.an` setzt) ----------
// Gemeinsame Uniforms; sie werden je Bild von STYLE.nachTick gesetzt.
STYLE.nachU = null;
STYLE.handy = (() => { try { return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) { return false; } })(); // Handy und Tablet: Zeigegerät „grob“
// Kleine, kachelbare organische Baumwollpapier-Textur (0,1 s einmalig beim Start, praktisch 0 GPU-Last)
STYLE.papierTex = () => {
  const S = 192, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S);
  let seed = 31; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < img.data.length; i += 4) { const n = 128 + (rnd() - 0.5) * 62; img.data[i] = img.data[i + 1] = img.data[i + 2] = n; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  // sehr zarte Papierfasern (gekrümmt, kaum sichtbar auf dunklen Flächen)
  for (let i = 0; i < 64; i++) {
    const x = rnd() * S, y = rnd() * S, l = 4 + rnd() * 10, a = rnd() * Math.PI * 2;
    g.strokeStyle = rnd() > 0.5 ? 'rgba(210,205,195,0.28)' : 'rgba(90,82,76,0.22)';
    g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.4) * l * 0.5, y + Math.sin(a + 0.4) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
};
const NACH_KOPF = 'uniform float uKorn,uKornPx,uKornArt,uStufen,uStufenTief,uSonneAn,uBasic,uUeber,uUeberS,uUeberSch,uWetterSh;\nuniform sampler2D uKornTex;\nuniform vec3 uSchattenTon,uLichtTon,uUeberF,uLit,uSonne,uTag;\nuniform vec4 uJahr;\nvarying vec3 vNW;\nfloat h12(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nfloat kornW(vec2 q){return uKornArt>.5?(texture2D(uKornTex,q/192.).r-.5)*2.:(h12(floor(q/uKornPx))-.5);}\n';
// Tafeln: Licht ohne Normale. Die Tafel hat eine feste Normale nach oben: Helligkeit und Farbton folgen Tag, Abend und Nacht,
// damit 2D-Figuren/Pflanzen/Tiere im Mondlicht eingebettet sind statt unnatürlich zu leuchten.
const BRETT_VKOPF = 'varying vec4 vBrettSh;\nuniform mat4 uShMat;\nuniform vec3 uBrettOff;\n';
const BRETT_VENDE = '#include <fog_vertex>\nvBrettSh = uShMat * vec4(modelMatrix[3].xyz + uBrettOff, 1.);';
const BRETT_FKOPF = `#include <packing>
varying vec4 vBrettSh; uniform sampler2D uShMap; uniform float uShAn, uShPx, uShBias; uniform vec3 uBrettP;
float brettSm() {
  vec3 sc = vBrettSh.xyz / vBrettSh.w;
  if (uShAn < .5 || sc.x < 0. || sc.x > 1. || sc.y < 0. || sc.y > 1. || sc.z > 1.) return 1.;
  float z = sc.z + uShBias, s = step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy)));
  s += step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy + vec2(uShPx, uShPx))));
  s += step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy + vec2(-uShPx, uShPx))));
  s += step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy + vec2(uShPx, -uShPx))));
  s += step(z, unpackRGBAToDepth(texture2D(uShMap, sc.xy + vec2(-uShPx, -uShPx))));
  return s / 5.;
}
`;
const BRETT_ENDE = `vec3 c = gl_FragColor.rgb, dc = diffuseColor.rgb; vec2 q = gl_FragCoord.xy;
if (uSonneAn > .5) {
  vec3 lit = mix(uLit, vec3(1.), uBrettP.z);
  if (uUeber > .5) {
    float sm = mix(1., brettSm(), uWetterSh);
    vec3 sh = mix(dc, dc * uUeberF, (1. - sm) * uUeberS * uBrettP.y);
    c = sh * lit;
  } else {
    float face = clamp(uSonne.y, 0., 1.), fq = uStufen > .5 ? floor(face * uStufen + .5) / uStufen : face;
    c = mix(dc * uSchattenTon * lit, dc * uLichtTon * lit, mix(1. - uBrettP.y * uWetterSh, 1., brettSm())) * mix(1., mix(uStufenTief, 1., fq), uBrettP.x);
  }
}
if (uSonneAn > .5) c = mix(c, uJahr.rgb * uLit, uJahr.a) + uTag;
float kl = 0.35 + 0.65 * clamp(dot(c, vec3(0.299, 0.587, 0.114)), 0., 1.);
c += kornW(q) * uKorn * kl;
gl_FragColor.rgb = c;
#include <fog_fragment>`;
const NACH_ENDE = `vec3 c = gl_FragColor.rgb, dc = diffuseColor.rgb; vec2 q = gl_FragCoord.xy;
if (uBasic < .5 && uSonneAn > .5) {
  float ndl = clamp(dot(normalize(vNW), uSonne), 0., 1.);
  float sm = 1.;
  #if defined(NACH_LIT) && defined(USE_SHADOWMAP)
  sm = getShadowMask();
  #endif
  if (uUeber > .5) {
    float sMask = smoothstep(0.65, 0.35, sm);
    float nMask = smoothstep(uUeberSch + 0.04, uUeberSch - 0.04, ndl);
    float dark = max(sMask, nMask) * uWetterSh;
    c = mix(dc, dc * uUeberF, dark * uUeberS) * uLit;
  } else {
    float fq = uStufen > .5 ? floor(ndl * uStufen + .5) / uStufen : ndl;
    c = mix(dc * uSchattenTon * uLit, dc * uLichtTon * uLit, mix(1., sm, uWetterSh)) * mix(uStufenTief, 1., fq);
  }
}
if (uBasic < .5 && uSonneAn > .5) c = mix(c, uJahr.rgb * uLit, uJahr.a) + uTag;
float kl = 0.35 + 0.65 * clamp(dot(c, vec3(0.299, 0.587, 0.114)), 0., 1.);
c += kornW(q) * uKorn * kl;
gl_FragColor.rgb = c;
#include <fog_fragment>`;

// Haken für alle Materialien (Lambert, Phong, Basic, Sprite); Programme unterscheiden sich über den Shadernamen
STYLE.nachAn = function (R, nc) {
  const stHex = this.palette && this.palette.rolle ? this.palette.rolle('SchattenTinte') : '#ff00ff';
  const sc = stHex && stHex !== '#ff00ff' ? new THREE.Color(stHex) : null;
  const uf = sc ? [sc.r, sc.g, sc.b] : nc.ueberdruckFarbe;
  const U = this.nachU = {
    uKorn: { value: nc.korn }, uKornPx: { value: nc.kornPx * R.getPixelRatio() }, uKornArt: { value: nc.kornArt === 'papier' ? 1 : 0 }, uKornTex: { value: this.papierTex() },
    uStufen: { value: nc.stufen }, uStufenTief: { value: nc.stufenTief }, uSonneAn: { value: nc.sonnenFlaeche ? 1 : 0 },
    uUeber: { value: nc.ueberdruck ? 1 : 0 }, uUeberF: { value: new THREE.Vector3(...uf) }, uUeberS: { value: nc.ueberdruckStaerke }, uUeberSch: { value: nc.ueberdruckSchwelle }, uWetterSh: { value: 1 }, uJahr: { value: new THREE.Vector4(1, 1, 1, 0) }, uTag: { value: new THREE.Vector3() }, // Überdruck Jahreszeit und Tageszeit (jahrTick in 60-szene.js)
    uSchattenTon: { value: new THREE.Vector3(...nc.schattenTon) }, uLichtTon: { value: new THREE.Vector3(...nc.lichtTon) }, uLit: { value: new THREE.Vector3(1, 1, 1) }, uSonne: { value: new THREE.Vector3(0, 1, 0) },
    // Tafeln: Schattenkarte lesen (Matrix und Karte setzt karteAn / karteTick), Versatz zur Sonne, Anteile von Stufen, Schatten, Mindesthelle
    uShMat: { value: new THREE.Matrix4() }, uShMap: { value: null }, uShAn: { value: 0 }, uShPx: { value: 1.5 / 2048 }, uShBias: { value: -0.002 }, uBrettOff: { value: new THREE.Vector3() },
    uBrettP: { value: new THREE.Vector3(nc.brettStufen, nc.brettSchatten, nc.brettBoden) },
  };
  this.brettAn = !!nc.brett;
  THREE.Material.prototype.onBeforeCompile = function (s) {
    const typ = this.isMeshLambertMaterial || this.isMeshPhongMaterial ? 'lit' : this.isMeshBasicMaterial || this.isSpriteMaterial ? 'basic' : null;
    if (!typ) return;
    Object.assign(s.uniforms, U, { uBasic: { value: typ === 'basic' ? 1 : 0 } });
    if (this.userData.brett) { // Bildtafel (Sprite oder Fläche mit Bild): eigener Lichtweg
      // mit userData.fuss (Puppe, C3-3) liest jedes Teil den Schatten am gemeinsamen Fußpunkt statt am eigenen Ursprung (Teile hängen an Gelenken in anderer Höhe)
      if (this.userData.fuss) { s.uniforms.uFuss = this.userData.fuss; s.vertexShader = 'uniform vec3 uFuss;\n' + BRETT_VKOPF + s.vertexShader.replace('#include <fog_vertex>', BRETT_VENDE.replace('modelMatrix[3].xyz', 'uFuss')); }
      else s.vertexShader = BRETT_VKOPF + s.vertexShader.replace('#include <fog_vertex>', BRETT_VENDE);
      const kopf = NACH_KOPF.replace('varying vec3 vNW;\n', 'const vec3 vNW = vec3(0.,1.,0.);\n');
      // Lambert bringt <packing> selbst mit (ohne Schutz gegen doppeltes Einbinden): dann hinter dessen Einbindung einsetzen
      if (typ === 'lit') s.fragmentShader = kopf + s.fragmentShader.replace('#include <packing>', '#include <packing>\n' + BRETT_FKOPF.replace('#include <packing>\n', '')).replace('#include <fog_fragment>', BRETT_ENDE);
      else s.fragmentShader = kopf + BRETT_FKOPF + s.fragmentShader.replace('#include <fog_fragment>', BRETT_ENDE);
      return;
    }
    if (typ === 'lit') s.vertexShader = 'varying vec3 vNW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvNW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);\n#else\nvNW = normalize(mat3(modelMatrix) * normal);\n#endif');
    if (this.isMeshPhongMaterial) s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>'); // Phong hat getShadowMask() nicht von sich aus
    s.fragmentShader = (typ === 'lit' ? '#define NACH_LIT\n' : '') + NACH_KOPF.replace('varying vec3 vNW;\n', typ === 'lit' ? 'varying vec3 vNW;\n' : 'const vec3 vNW = vec3(0.,1.,0.);\n') + s.fragmentShader.replace('#include <fog_fragment>', NACH_ENDE);
  };
};
// Je Bild: Sonnenrichtung, Lichtfarbe (Tag 1, Abend und Nacht dunkler und getönt) und wetterabhängige Schattenstärke
STYLE.nachTick = function (hemi, sunL, ref) {
  const U = this.nachU; if (!U) return;
  U.uSonne.value.copy(sunL.position).normalize(); U.uBrettOff.value.copy(U.uSonne.value).multiplyScalar(0.12).y += 0.05;
  // Steht die Sonne auch mittags tief (Winter im hohen Norden), gilt der flache Boden trotzdem als beleuchtet, sonst läge der ganze Garten im Schatten
  if (typeof st !== 'undefined' && st.day) { const h = Math.sin(sunAt(st.day, mittag()).el); U.uUeberSch.value = Math.min(this.nachSch0 == null ? (this.nachSch0 = U.uUeberSch.value) : this.nachSch0, Math.max(0.01, 0.6 * h)); }
  const rain = typeof wxNow !== 'undefined' ? (wxNow.aus.rain || 0) : 0;
  const snow = typeof wxNow !== 'undefined' ? (wxNow.aus.snow || 0) : 0;
  U.uWetterSh.value = Math.max(0.15, 1 - rain * 0.78 - snow * 0.35);
  const hc = hemi.color, sc = sunL.color, h = hemi.intensity, s = sunL.intensity;
  const r = Math.min(1.2, (hc.r * h + sc.r * s) / ref), g = Math.min(1.2, (hc.g * h + sc.g * s) / ref), b = Math.min(1.2, (hc.b * h + sc.b * s) / ref);
  U.uLit.value.set(r, g, b);
};

// ---------- Weiche Schattenkarte (nur bei licht.schattenArt = 'karte') ----------
// r128-Korrektur aus den Mockups (docs/stil/c1-varianten/varianten.html): Manche Handy-Treiber werten bvec/all() im Bereichstest
// des Schattens falsch aus (dann fehlen alle Schatten). Ersatz durch einfache Vergleiche. Nur mit Schattenkarte angewendet.
STYLE.schattenFix = function () {
  const ch = THREE.ShaderChunk, k = 'shadowmap_pars_fragment';
  ch[k] = ch[k].replace(/bvec4 inFrustumVec[^;]*;\s*bool inFrustum = all\( inFrustumVec \);\s*bvec2 frustumTestVec[^;]*;\s*bool frustumTest = all\( frustumTestVec \);/g,
    'bool frustumTest = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0 && shadowCoord.z <= 1.0;');
};
STYLE.karteAn = function (R, sunL, lc, scene) {
  this.schattenFix();
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const f = BREIT ? 13.3 : lc.karteFeld; /* breiteres Grundstück */ Object.assign(sunL.shadow.camera, { left: -f, right: f, top: f, bottom: -f, near: lc.karteNah, far: lc.karteFern });
  sunL.shadow.normalBias = lc.karteNormalBias; sunL.shadow.bias = lc.karteBias; sunL.shadow.radius = STYLE.handy && lc.karteRadiusHandy ? lc.karteRadiusHandy : lc.karteRadius; const kg = STYLE.handy && lc.karteGroesseHandy ? lc.karteGroesseHandy : lc.karteGroesse; this.karteG = kg; sunL.shadow.mapSize.set(kg, kg);
  sunL.castShadow = true;
  this.karte = { n: 0, alle: lc.karteAlle, sonne: lc.karteSonne, weich: lc.karteWeich, letzte: -1e9, h: 0, sun: new THREE.Vector3(), hoch: null, offen: false, scene, bretter: [] }; this.zahl = 0;
  // Schattenwerfer der Bildtafeln liegen auf Ebene 1: die Kamera zeichnet sie nie, nur die Schattenkarte (three.js prüft dort die Ebenen der Hauptkamera)
  const sm = R.shadowMap, rend = sm.render.bind(sm);
  sm.render = (l, sc, cam) => { cam.layers.enable(1); try { rend(l, sc, cam); } finally { cam.layers.disable(1); } };
  if (this.nachU) { this.nachU.uShMat.value = sunL.shadow.matrix; this.nachU.uShPx.value = 1.5 / (this.karteG || lc.karteGroesse); }
};
// Bildtafel (Sprite oder senkrechte Fläche mit gemaltem Bild) ins Licht stellen (nur mit nach.brett): Licht und Schattenempfang im Material,
// optional ein Schattenwerfer. o.schatten: wirft Schatten; o.art: 'sprite' (Mittelpunkt nach center) oder 'flach' (Fuß unten, Bild senkrecht);
// o.alt: zweites Objekt derselben Tafel (Draufsicht), o.fest: bewegt sich nicht (sonst „weich“, Karte höchstens alle karteWeich Bilder neu).
// In „klassisch“ tut die Funktion nichts.
STYLE.brett = function (obj, o) {
  if (!this.brettAn || !this.karte) return obj;
  o = o || {}; obj.material.userData.brett = true; obj.material.customProgramCacheKey = () => 'brett'; obj.material.needsUpdate = true;
  if (!o.schatten) return obj;
  const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.35 });
  if (!this._bg) { this._bg = new THREE.PlaneGeometry(1, 1); this._bm = new THREE.MeshBasicMaterial(); }
  const p = new THREE.Mesh(this._bg, this._bm);
  p.layers.set(1); p.castShadow = true; p.customDepthMaterial = dm; p.visible = false; p.userData.stilSchatten = 1; p.userData.brettP = 1;
  this.karte.scene.add(p);
  this.karte.bretter.push({ q: obj, alt: o.alt || null, art: o.art || 'flach', fest: !!o.fest, p, dm, k: [0, 0, 0, 0, 0, 0, 0] });
  return obj;
};
// Material einer Gelenkfigur (Puppe) als Tafel ins Licht stellen: wie brett, nur mit gemeinsamem Fußpunkt `fuss` ({ value: Vector3 }). Ohne Tafel-Licht (klassisch) tut es nichts.
STYLE.brettMat = function (m, fuss) {
  if (!this.brettAn || !this.karte) return m;
  m.userData.brett = true; m.userData.fuss = fuss; m.customProgramCacheKey = () => 'brettF'; m.needsUpdate = true; return m;
};
STYLE.brettWeg = function (obj) {
  const K = this.karte; if (!K) return;
  K.bretter = K.bretter.filter((e) => { if (e.q !== obj) return true; K.scene.remove(e.p); e.dm.dispose(); return false; });
};
// Schattenwerfer einer Tafel dem Bild angleichen; liefert 0 (unverändert), 1 (leicht geändert, bewegt) oder 2 (Bild, Größe oder Sichtbarkeit anders)
STYLE._brettAbgleich = function (e) {
  const q = e.q, a = e.alt, p = e.p, k = e.k;
  let par = q.parent; while (par && par.visible) par = par.parent; // alle Vorfahren sichtbar?
  const vis = !par && (q.visible || (a && a.visible)) && q.material.opacity + (a ? a.material.opacity : 0) > 0.4 && (e.art === 'sprite' || q.position.y < 0.6); // Flieger werfen keinen Schatten (die Karte müsste dauernd neu)
  const map = q.material.map || (a && a.material.map) || null;
  if (!vis || !map) { if (!p.visible) return 0; p.visible = false; return e.fest ? 2 : 1; }
  const sx = q.scale.x, sy = q.scale.y, x = q.position.x, z = q.position.z;
  const y = q.position.y + (e.art === 'sprite' ? (0.5 - q.center.y) * sy : sy / 2);
  let r = 0;
  if (!p.visible || e.dm.map !== map || Math.abs(sx - k[3]) > 0.01 || Math.abs(sy - k[4]) > 0.01 || Math.abs(x - k[0]) > 0.02 || Math.abs(y - k[1]) > 0.02 || Math.abs(z - k[2]) > 0.02) r = e.fest ? 2 : 1;
  if (!r) return 0;
  if (e.dm.map !== map) { const neu = !e.dm.map; e.dm.map = map; if (neu) e.dm.needsUpdate = true; }
  p.visible = true; p.position.set(x, y, z); p.scale.set(sx, sy, 1); k[0] = x; k[1] = y; k[2] = z; k[3] = sx; k[4] = sy;
  return r;
};
// Je Bild vor dem Rendern: Körper werfen und empfangen Schatten (Flächen mit Blendung und Sprites nicht). Die Karte wird nur neu gezeichnet, wenn sich etwas
// ändert: Sonne (karteSonne), Körper der Szene (Zahl, Lage, Größe), Bildtafeln (Bild, Größe, Lage; Bewegtes höchstens alle karteWeich Bilder), oder als
// Rückfall alle karteAlle Bilder. Die Tafeln stellen ihren Schattenwerfer zur Sonne hin (nicht zur Kamera), damit der Schatten beim Drehen der Ansicht bleibt.
STYLE.karteTick = function (R, scene, sunL, hoch) {
  const K = this.karte; if (!K) return;
  sunL.castShadow = hoch;
  let hart = false, weich = false;
  K.n++;
  const sv = sunL.position, d = sv.angleTo(K.sun), sunNeu = d > K.sonne || K.hoch !== hoch;
  if (sunNeu) hart = true;
  K.bretter.forEach((e) => { const r = this._brettAbgleich(e); if (r === 2) hart = true; else if (r === 1) weich = true; });
  if (sunNeu || K.n - K.letzte <= 1 || K.n % 12 === 0) {
    let h = 0, hs = 0, n = 0;
    scene.traverseVisible((o) => {
      if (!o.isMesh || o.userData.brettP) return;
      if (!o.userData.stilSchatten) {
        const ms = [].concat(o.material), lit = ms.some((m) => m && (m.isMeshLambertMaterial || m.isMeshPhongMaterial)), tr = ms.some((m) => m && m.transparent);
        o.receiveShadow = lit; o.castShadow = lit && !tr; o.userData.stilSchatten = 1;
      }
      if (!o.castShadow) return;
      const e = o.matrixWorld.elements; n++;
      let q = Math.imul(Math.round(e[12] * 300), 16777619); q = Math.imul(q ^ Math.round(e[13] * 300), 16777619); q = Math.imul(q ^ Math.round(e[14] * 300), 16777619);
      q = Math.imul(q ^ Math.round((e[0] + e[5] + e[10]) * 300), 16777619); q = Math.imul(q ^ Math.round((e[1] + e[2] + e[4] + e[6] + e[8] + e[9]) * 300), 16777619);
      let soft = false; for (let p = o.parent; p; p = p.parent) if (p.userData && p.userData.tuer) { soft = true; break; }
      if (soft) hs = Math.imul(hs ^ q, 16777619); else h = Math.imul(h ^ q, 16777619);
    });
    h = Math.imul(h ^ n, 16777619);
    if (h !== K.h) { K.h = h; hart = true; }
    if (hs !== K.hs) { K.hs = hs; weich = true; }
  }
  const seit = K.n - K.letzte;
  if (hart || seit >= K.alle || ((weich || K.offen) && seit >= K.weich)) {
    const az = Math.atan2(sv.x, sv.z);
    K.bretter.forEach((e) => { e.p.rotation.set(0, az, 0); });
    K.sun.copy(sv); K.hoch = hoch; K.letzte = K.n; K.offen = false; this.zahl++;
    R.shadowMap.needsUpdate = true;
  } else if (weich) K.offen = true;
  if (this.nachU && sunL.shadow.map) { this.nachU.uShMap.value = sunL.shadow.map.texture; this.nachU.uShAn.value = hoch ? 1 : 0; }
};
