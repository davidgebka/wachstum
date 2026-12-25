// ---------- Schlamm schöpfen, Kanal und Boot antippen, Dampfbad (Regeln: 28zb-schlamm.js, Bild: 67zb-boot.js) ----------
SAYS.schoepf = ['Der gute schwarze Schlamm!', 'Tief unten liegt das Beste.', 'Einen Beutel nach dem anderen.'];
SAYS.schoepf_da = ['Das reicht wieder eine Weile.', 'Schwer, aber es lohnt sich.', 'Und das Wasser wird klarer.'];
SAYS.axolotl = ['Psst, da ist er!', 'Er sieht immer aus, als ob er lächelt.', 'Ich schaue nur.'];
SAYS.dampf = ['Aaah, die Wärme!', 'Draußen kalt, drinnen Dampf.', 'Danach fühlt man sich wie neu.'];
const schoepfHeute = (d = today()) => ACTS.some((e) => e.t === 'schoepf' && e.b === 'kanal' && e.d === d && (e.y || Y0) === st.year);
const schoepfZuletzt = (d) => ACTS.reduce((m, e) => (e.t === 'schoepf' && e.b === 'kanal' && (e.y || Y0) === st.year && e.d <= d ? Math.max(m, e.d) : m), -99);
const schoepfNein = (d = today()) => (!schlammAn() ? 'Hier gibt es keinen Kanal.' : schoepfHeute(d) ? 'Für heute reicht es. Morgen geht es weiter.' : WX.rain[dI(d)] > 15 ? 'Bei dem Regen bleibt das Boot am Ufer.' : '');
CMD.schoepfen = () => { if (schoepfNein()) return false; ACTS.push({ t: 'schoepf', b: 'kanal', d: today(), y: st.year }); resim(); workGoal(); goal('schlamm1'); if (kanalZu(today()) < 0.25) goal('klar'); save(); return true; };
const schoepfTun = () => {
  const v = kanalWort(today()); if (!CMD.schoepfen()) { toast(schoepfNein()); return; } const n = kanalWort(today()), w = !selbst;
  kanuFahrt('schoepf', sayV('schoepf'), () => { if (isCozy() && st.speed < 1) say(sayV('schoepf_da'), 2800); });
  if (w) toast(REG.schlamm.fahrt + ' l Schlamm liegen am Ufer.' + (n !== v ? ' Der Kanal ist jetzt ' + n + '.' : '')); renderPanel();
};
const schlammTasks = (d) => {
  if (schoepfNein(d) || WX.rain[dI(d)] > 8 || d - schoepfZuletzt(d) < 3) return []; const m = heapLeft(d), v = kanalZu(d), kn = m < Math.min(...BEDS.map(compNeed), 99), hungrig = kn && openTasks(d).some((t) => t.act === 'comp'); if (!kn && v < KANALTRUEB && m >= landWill()) return [];
  return [{ key: 'schoepf|' + st.year + '|' + d, b: -1, act: 'schoepf', icon: 'hungry', btn: 'Schöpfen', w: hungrig ? 5 : v >= KANALTRUEB ? 3.2 : 2, sig: 'schoepf', line: v >= KANALTRUEB ? 'Der Kanal ist ' + kanalWort(d) + ': Schlamm schöpfen' : 'Kaum noch Schlamm am Ufer: neuen schöpfen' }];
};
const landWill = () => (landDef() && !landFertig() && !(GARD.build && GARD.build.k === 'land') && landStand() > 0 && landDef().schritte[landStand()][3]) || 0; // so viel Schlamm wartet auf den nächsten Bauabschnitt
Object.assign(ZWECK.schlamm, { tasks: schlammTasks, tun: schoepfTun, karte: (run) => ['Kanal', 'Der Kanal ist ' + kanalWort(today()) + '. Am Ufer liegen ' + Math.round(heapLeft(today())) + ' l Schlamm', run(() => kanalDialog())] });
const kanalDialog = () => {
  const d = today(), nein = schoepfNein(d), v = kanalZu(d);
  modal('<div class="kicker">Wasser und Boden</div><h2 id="dlgT">Der Kanal</h2>' + zweckMass({ kopf: 'Der Kanal ist ' + kanalWort(d), rest: 'Am Ufer liegen ' + Math.round(heapLeft(d)) + ' von ' + REG.schlamm.max + ' l Schlamm', p: 1 - v })
    + '<div class="note">' + esc(REG.schlamm.t) + '</div><div class="note">Die Beete ziehen ihr Wasser von unten aus dem Kanal. Langsam füllt er sich mit Schlamm und Pflanzen. Dann kommt weniger Wasser an, und das Boot trägt weniger.</div><div class="btnrow"><button class="btn" data-ks="1"' + (nein ? ' disabled' : '') + '>Schlamm schöpfen</button></div>' + (nein ? '<div class="note">' + nein + '</div>' : ''),
  (el) => { el.querySelector('[data-ks]').onclick = () => { zuDlg(); schoepfTun(); }; });
};
ACT.kanal = () => kanalDialog();
const kanalInfo = () => 'Der Kanal ist ' + kanalWort(today()) + '. Am Ufer liegen ' + Math.round(heapLeft(today())) + ' l Schlamm.';
OBJX.push({ k: 'boot', mesh: () => (KAN && !KANU.st ? kanuG : null),
  def: () => ({ t: 'Boot', i: (schlammAn() ? kanalInfo() : '') + (marktAn() ? ' ' + marktKurz() : ''), a: [schlammAn() ? ['schoepf', schoepfNein() && schoepfHeute() ? 'Heute schon geschöpft' : 'Schlamm schöpfen', !schoepfNein()] : null, marktAn() ? ['markt', 'Für den Markt beladen', true] : null, heissJetzt(20) && WASSER.kanal() ? ['kbad', 'Im Kanal baden', true] : null].filter(Boolean) }),
  run: (a) => { objClose(); if (a === 'schoepf') schoepfTun(); if (a === 'markt') marktDialog(); if (a === 'kbad') CMD.spass('kanal'); } });
OBJX.push({ k: 'schlamm', mesh: () => (schlammAn() && schlammG.children.length ? schlammG : null),
  def: () => ({ t: 'Schlammplatz', i: Math.round(heapLeft(today())) + ' von ' + REG.schlamm.max + ' l. ' + REG.schlamm.t, a: [isCozy() ? ['comp', 'Schlamm auf ein Beet', heapLeft(today()) > 0] : null, ['schoepf', 'Schlamm schöpfen', !schoepfNein()]].filter(Boolean) }),
  run: (a) => { objClose(); if (a === 'schoepf') schoepfTun(); } });
// ---- Baden im Kanal, wenn es heiß ist; ins Dampfbad, wenn es kalt ist (Ablauf: 91d-winter-wasser.js) ----
const kaltJetzt = () => { const q = dI(st.day); return WX.tmin[q] < 8 || WX.tmax[q] < 17; };
const dampfOrt = () => { const o = (GARD.deko || []).find((q) => q.k === 'temazcal'); if (!o) return null; const a = (o.r || 0) * Math.PI / 2, p = [Math.sin(a), Math.cos(a)]; return { x: o.x, z: o.z, ax: o.x + p[0] * 1.15, az: o.z + p[1] * 1.15 }; };
const dampfAn = () => SPASS.k === 'dampf' && !!SPASS.act;
// ---- Gast im klaren Kanal antippen (Bild: 67zc-axolotl.js) ----
CMD.axolotl = () => { if (!axoTag(today())) return false; if (!st.goals.axolotl) JOUR.push({ t: 'note', y: st.year, d: today(), txt: axoGast().n + ' im Kanal gesehen.' }); goal('axolotl'); save(); return true; };
OBJX.push({ k: 'axolotl', mesh: () => (AXO.g && AXO.g.visible ? AXO.g : null), def: () => ({ t: axoGast().n, i: axoGast().t, a: [] }), run: () => objClose(), tipp: () => { CMD.axolotl(); FIG.look = { x: AXO.g.position.x, z: AXO.g.position.z }; if (isCozy()) say(sayV('axolotl'), 3000); toast(axoGast().t, null, null, 7000); } });
