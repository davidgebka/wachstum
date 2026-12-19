// ---------- Stil „klassisch“: Licht und Nachbearbeitung (C2c) ----------
// Zwei Gruppen im Stil-Paket (STYLE.g): `licht` (Renderer, Lichtaufbau, Schattenart) und `nach` (Nachbearbeitung im Material:
// Papierkorn, Flächenstufen nach Sonnenrichtung). Die Stärken und Farben von Himmels- und Sonnenlicht stehen weiter als Rollen
// in 00-stil.js (hemiStaerke, sonneStaerke, hemiAbend, …). In „klassisch“ ist alles Neue AUS: Der Look bleibt pixelgleich.
Object.assign(STYLE.stile.klassisch, {
  licht: {
    // Renderer: Tonwert (0 = keiner), Ausgabekodierung (3000 = linear), größte Pixeldichte, Kantenglättung (nur beim Anlegen wirksam)
    toneMapping: 0, ausgabe: 3000, pixelMax: 2, antialias: true,
    // Sonnenlicht sitzt so weit vom Mittelpunkt weg; Vorschaulicht des Baukastens (Stärken und Lage)
    sonneAbstand: 8, vorschauHemi: 0.62, vorschauSonne: 0.5, vorschauSonnePos: [2, 4, 3],
    // Schatten: 'blob' = gemalte Flecken (heutiger Look), 'karte' = echte, weiche Schattenkarte der Sonne (mit r128-Korrektur).
    // Karte: Größe in Pixeln, Weichheit (PCF-Radius), Bias, Normalbias, halbe Kantenlänge des Bereichs in m, nah/fern, Neuzeichnen jedes n-te Bild
    schattenArt: 'blob', karteGroesse: 2048, karteRadius: 3, karteBias: -0.0006, karteNormalBias: 0.02, karteFeld: 8, karteNah: 1, karteFern: 40, karteAlle: 1,
  },
  nach: {
    // an: Material-Nachbearbeitung (onBeforeCompile) an. korn: Stärke des Papierkorns im Bildschirmraum (0 = keins), kornPx: Körnung in Pixeln.
    // stufen: Flächenton nach Sonnenrichtung in n Stufen (0 = stufenlos), stufenTief: Faktor der dunkelsten Stufe (1 = keine Abdunklung),
    // schattenTon: Faktor der Farbe im Schatten, lichtTon: Faktor im Licht. sonnenFlaeche: Fläche nach Sonnenrichtung tönen (statt Lambert).
    an: false, korn: 0.035, kornPx: 1.5, stufen: 3, stufenTief: 0.82, schattenTon: [0.64, 0.56, 0.7], lichtTon: [1, 1, 1], sonnenFlaeche: true,
  },
});

// ---------- Nachbearbeitung im Material (nur aktiv, wenn der Stil `nach.an` setzt) ----------
// Gemeinsame Uniforms; sie werden je Bild von STYLE.nachTick gesetzt.
STYLE.nachU = null;
const NACH_KOPF = 'uniform float uKorn,uKornPx,uStufen,uStufenTief,uSonneAn,uBasic;\nuniform vec3 uSchattenTon,uLichtTon,uLit,uSonne;\nvarying vec3 vNW;\nfloat h12(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n';
const NACH_ENDE = `vec3 c = gl_FragColor.rgb, dc = diffuseColor.rgb; vec2 q = gl_FragCoord.xy;
if (uBasic < .5 && uSonneAn > .5) {
  float face = clamp(dot(normalize(vNW), uSonne), 0., 1.), fq = uStufen > .5 ? floor(face * uStufen + .5) / uStufen : face;
  float sm = 1.;
  #if defined(NACH_LIT) && defined(USE_SHADOWMAP)
  sm = getShadowMask();
  #endif
  c = mix(dc * uSchattenTon * uLit, dc * uLichtTon * uLit, sm) * mix(uStufenTief, 1., fq);
}
c += (h12(floor(q / uKornPx)) - .5) * uKorn;
gl_FragColor.rgb = c;
#include <fog_fragment>`;

// Haken für alle Materialien (Lambert, Phong, Basic, Sprite); Programme unterscheiden sich über den Shadernamen
STYLE.nachAn = function (R, nc) {
  const U = this.nachU = {
    uKorn: { value: nc.korn }, uKornPx: { value: nc.kornPx * R.getPixelRatio() }, uStufen: { value: nc.stufen }, uStufenTief: { value: nc.stufenTief }, uSonneAn: { value: nc.sonnenFlaeche ? 1 : 0 },
    uSchattenTon: { value: new THREE.Vector3(...nc.schattenTon) }, uLichtTon: { value: new THREE.Vector3(...nc.lichtTon) }, uLit: { value: new THREE.Vector3(1, 1, 1) }, uSonne: { value: new THREE.Vector3(0, 1, 0) },
  };
  THREE.Material.prototype.onBeforeCompile = function (s) {
    const typ = this.isMeshLambertMaterial || this.isMeshPhongMaterial ? 'lit' : this.isMeshBasicMaterial || this.isSpriteMaterial ? 'basic' : null;
    if (!typ) return;
    Object.assign(s.uniforms, U, { uBasic: { value: typ === 'basic' ? 1 : 0 } });
    if (typ === 'lit') s.vertexShader = 'varying vec3 vNW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvNW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);\n#else\nvNW = normalize(mat3(modelMatrix) * normal);\n#endif');
    if (this.isMeshPhongMaterial) s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>'); // Phong hat getShadowMask() nicht von sich aus
    s.fragmentShader = (typ === 'lit' ? '#define NACH_LIT\n' : '') + NACH_KOPF.replace('varying vec3 vNW;\n', typ === 'lit' ? 'varying vec3 vNW;\n' : 'const vec3 vNW = vec3(0.,1.,0.);\n') + s.fragmentShader.replace('#include <fog_fragment>', NACH_ENDE);
  };
};
// Je Bild: Sonnenrichtung und Lichtfarbe (Tag 1, Abend und Nacht dunkler und getönt) aus den Lichtern der Szene
STYLE.nachTick = function (hemi, sunL, ref) {
  const U = this.nachU; if (!U) return;
  U.uSonne.value.copy(sunL.position).normalize();
  const hc = hemi.color, sc = sunL.color, h = hemi.intensity, s = sunL.intensity;
  U.uLit.value.set(Math.min(1.2, (hc.r * h + sc.r * s) / ref), Math.min(1.2, (hc.g * h + sc.g * s) / ref), Math.min(1.2, (hc.b * h + sc.b * s) / ref));
};

// ---------- Weiche Schattenkarte (nur bei licht.schattenArt = 'karte') ----------
// r128-Korrektur aus den Mockups (docs/stil/c1-varianten/varianten.html): Manche Handy-Treiber werten bvec/all() im Bereichstest
// des Schattens falsch aus (dann fehlen alle Schatten). Ersatz durch einfache Vergleiche. Nur mit Schattenkarte angewendet.
STYLE.schattenFix = function () {
  const ch = THREE.ShaderChunk, k = 'shadowmap_pars_fragment';
  ch[k] = ch[k].replace(/bvec4 inFrustumVec[^;]*;\s*bool inFrustum = all\( inFrustumVec \);\s*bvec2 frustumTestVec[^;]*;\s*bool frustumTest = all\( frustumTestVec \);/g,
    'bool frustumTest = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0 && shadowCoord.z <= 1.0;');
};
STYLE.karteAn = function (R, sunL, lc) {
  this.schattenFix();
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const f = lc.karteFeld; Object.assign(sunL.shadow.camera, { left: -f, right: f, top: f, bottom: -f, near: lc.karteNah, far: lc.karteFern });
  sunL.shadow.normalBias = lc.karteNormalBias; sunL.shadow.bias = lc.karteBias; sunL.shadow.radius = lc.karteRadius; sunL.shadow.mapSize.set(lc.karteGroesse, lc.karteGroesse);
  sunL.castShadow = true; this.karte = { n: 0, alle: lc.karteAlle };
};
// Je Bild vor dem Rendern: Körper werfen und empfangen Schatten (Flächen mit Blendung und Sprites nicht), Karte alle n Bilder neu
STYLE.karteTick = function (R, scene, sunL, hoch) {
  const K = this.karte; if (!K) return;
  sunL.castShadow = hoch;
  if (K.n++ % K.alle) return;
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.stilSchatten) return;
    const ms = [].concat(o.material), lit = ms.some((m) => m && (m.isMeshLambertMaterial || m.isMeshPhongMaterial)), tr = ms.some((m) => m && m.transparent);
    o.receiveShadow = lit; o.castShadow = lit && !tr; o.userData.stilSchatten = 1;
  });
  R.shadowMap.needsUpdate = true;
};
