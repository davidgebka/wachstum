// ---------- Katzen und Hund antippen: kleines Menü am Tier (wie Kompost und Tonne, 85b-objekte.js) ----------
// Die Katzen reagieren nach ihrem Charakter (41-schaeden.js). Verscheuchen ist ein Eingriff im Modell: an diesem Tag
// scharrt sie nicht mehr in der Saat (wenn sie es nicht schon getan hat). Auf Dauer helfen Zweige oder der Hund.
const catNow = () => catWho(Math.floor(st.day));
OBJX.push({
  k: 'cat', mesh: () => CAT.m,
  def: () => {
    const c = catNow(), d = today(), dug = SIM && SIM.cat ? SIM.cat.find((e) => e.d === d) : null;
    return { t: c.n + ' · ' + c.fell + ', ' + c.ch, i: c.t + (dug && CAT.dug === d ? ' Heute hat sie in ' + beetQ(dug.b) + ' gescharrt.' : dug ? ' Sie hat ein Auge auf die frische Saat in ' + beetQ(dug.b) + ' geworfen.' : ''),
      a: [['cpet', 'Streicheln', true], ['ccall', 'Rufen', true], ['cshoo', 'Verscheuchen', true]] };
  },
  run: (a) => {
    const c = catNow(), d = today(); objClose();
    if (a === 'cpet') {
      if (c.ch === 'scheu') { catAway(true); toast(c.n + ' ist scheu und huscht unter die Hecke.'); return; }
      const m = petCat(); if (c.ch === 'Jägerin') toast(c.n + ' lässt sich kurz kraulen, dann lauert sie wieder den Amseln auf.'); else if (m) toast(m);
      return;
    }
    if (a === 'ccall') {
      if (c.ch === 'scheu') { toast(c.n + ' bleibt lieber auf Abstand.'); return; }
      if (c.ch === 'Jägerin') { toast(c.n + ' tut, als hätte sie nichts gehört. Sie beobachtet gerade einen Vogel.'); return; }
      catCome(); toast(c.n + ' kommt angelaufen.'); return;
    }
    if (a === 'cshoo') {
      if (CAT.dug !== d) CMD.act('shoo', 'cat');
      catAway(true); toast('Weg ist ' + (c.ch === 'scheu' || c.id === 'bo' ? 'er' : 'sie') + '. Heute scharrt hier keine Katze mehr; auf Dauer helfen Zweige zwischen den Reihen' + (dogOn() ? '.' : ' oder ein Hund.'));
    }
  }
});
OBJX.push({
  k: 'dog', mesh: () => DOG.m,
  def: () => {
    const o = GARD.dog, d = today(), hole = SIM && SIM.dog ? SIM.dog.find((e) => e.d <= d && d - e.d < 10) : null, fresh = dogFresh(d), mk = SIM && SIM.mark ? SIM.mark.find((e) => d - e.d <= 1 && d >= e.d && !actsOf('water', e.b, st.year).some((w) => w.d >= e.d)) : null;
    return { t: o.n, i: (hole ? 'Hat in ' + beetQ(hole.b) + ' ein Loch gebuddelt. ' : '') + (fresh ? 'Im Rasen ist ein frischer Fleck: gleich nachgießen, dann wird er nicht gelb. ' : '') + (mk ? 'Hat in ' + beetQ(mk.b) + ' eine Pflanze markiert: abspülen, sonst werden die Spitzen braun. ' : '') + (GARD.dogCorner ? 'Gräbt in seiner Buddelecke.' : 'Ohne Buddelecke gräbt er ab und zu im Beet.'),
      a: [['dpet', 'Streicheln', true], ['dcall', 'Rufen', true], pflegeKnopf('hund', 'dpfl'), ['dset', 'Name und Aussehen', true], fresh ? ['drinse', 'Fleck nachgießen', true] : null, mk ? ['dwash', 'Pflanze abspülen', true] : null, !GARD.dogCorner ? ['dcorner', 'Buddelecke anlegen', true] : null].filter(Boolean) };
  },
  run: (a) => {
    objClose();
    if (a === 'dset') tierDialog('hund');
    if (a === 'dpet') petDog();
    if (a === 'dcall') callDog();
    if (a === 'dpfl') pflegeTun('hund');
    if (a === 'drinse') { CMD.act('rinse', 'lawn'); MEAD.ovDirty = true; toast('Nachgegossen: Verdünnt verbrennt der Urin das Gras nicht.'); if (isCozy()) figDo(null, 'water', sayV('rinse'), drop, 'water'); }
    if (a === 'dwash') { const d = today(), mk = SIM.mark.find((e) => d - e.d <= 1 && d >= e.d && !actsOf('water', e.b, st.year).some((w) => w.d >= e.d)); if (mk) { CMD.act('water', mk.b); toast('Abgespült: verdünnt verbrennt der Urin die Blätter nicht.'); if (isCozy()) { const c = cells[mk.k]; figDo({ x: c.x, z: c.z + c.b.d / 2 + 0.15 }, 'water', sayV('rinse'), drop, 'water'); } } }
    if (a === 'dcorner') { CMD.dogCorner(); toast('Die Buddelecke ist angelegt: Sand in der Rasenecke. Dort darf ' + GARD.dog.n + ' graben, die Beete bleiben heil.'); if (isCozy()) figDo({ x: GARD.dogCorner.x, z: GARD.dogCorner.z + 0.3 }, 'kneel', sayV('dig_corner'), heart, 'clear'); }
  }
});
// Zuschauen: Der Hund meldet sich, wenn man ihn antippt
const schauTier = (m) => { if (m === DOG.m) popAt(DOG.x, 0.4, DOG.z, '<b class="wuff">Wuff!</b>'); const i = PCAT.findIndex((P) => P.m === m); if (i >= 0) popAt(m.position.x, 0.35, m.position.z, heart); };
// Landschildkröte (67-schildkroete.js)
OBJX.push({
  k: 'tort', mesh: () => TORT.m,
  def: () => { const o = ownTort(); return o && { t: o.n + ' · Landschildkröte', i: o.n + ' lässt sich Zeit. Sie mag Sonne, Löwenzahn und Salatblätter; im Winter schläft sie eingegraben.', a: [['tsalat', 'Salatblatt geben', true], ['tpet', 'Panzer kraulen', true], pflegeKnopf('schildkroete', 'tpfl'), ['tset', 'Name ändern', true]].filter(Boolean) }; },
  run: (a) => { objClose(); if (a === 'tset') tierDialog(ownTort().sp); else if (a === 'tpfl') pflegeTun('schildkroete'); else petTort(a === 'tsalat'); }
});
// Nashornkäfer im Glaskasten (67f-kaefer.js)
OBJX.push({
  k: 'kaefer', mesh: () => KAEF.G,
  def: () => { const p = ownKaef(), da = kaefDa(today()); return p && { t: p.n + ' · Nashornkäfer', i: da ? p.n + ' ist ein Sommertier: Er bleibt bis Anfang September. Abends wird er munter.' : 'In der Erde wachsen die Larven. Ende Juni kommt der nächste Käfer heraus.', a: [pflegeKnopf('kaefer', 'kpfl'), ['kset', 'Einstellen', true]].filter(Boolean) }; },
  run: (a) => { objClose(); if (a === 'kset') tierDialog('kaefer'); else pflegeTun('kaefer'); }
});
// eigene Katzen (67-haustiere.js): je Katze ein Eintrag pcat0, pcat1
[0, 1].forEach((i) => OBJX.push({
  k: 'pcat' + i, mesh: () => (PCAT[i] ? PCAT[i].m : null),
  def: () => {
    const p = ownCats()[i], d = today(), dug = SIM && SIM.cat ? SIM.cat.find((e) => e.own === i + 1 && e.d === d) : null; if (!p) return null;
    return { t: p.n + ' · eigene Katze', i: p.n + ' wohnt hier, streift herum und sonnt sich. Nachbarskatzen kommen dadurch etwas seltener.' + (dug ? ' Heute hat sie in ' + beetQ(dug.b) + ' gescharrt.' : ''), a: [['ppet', 'Streicheln', true], ['pcall', 'Rufen', true], i ? null : pflegeKnopf('katze', 'ppfl'), ['pset', 'Name und Aussehen', true]].filter(Boolean) };
  },
  run: (a) => { objClose(); if (a === 'pset') tierDialog('katze', i); if (a === 'ppfl') pflegeTun('katze'); if (a === 'ppet') { petOwnCat(i); toast('Prrr.'); } if (a === 'pcall') { callOwnCat(i); toast(ownCats()[i].n + ' kommt angelaufen.'); } }
}));
