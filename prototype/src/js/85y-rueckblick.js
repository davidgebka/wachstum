// ---------- Jahresrückblick (Spieletest 13, Punkt 183): lokales 9:16-Bild & freundlicher Garten-Vergleich ----------
// Alles entsteht lokal auf dem eigenen Gerät (Canvas 2D → PNG). Kein Konto, kein Upload, keine Rangliste.
const rbDaten = () => {
  const picks = typeof ownPicks === 'function' ? ownPicks() : [];
  const totalKg = picks.reduce((s, p) => s + (p.kg || 0), 0);
  const byCrop = {};
  picks.forEach((p) => { byCrop[p.k] = (byCrop[p.k] || 0) + (p.kg || 0); });
  const topK = Object.keys(byCrop).sort((a, b) => byCrop[b] - byCrop[a])[0] || '';
  const birds = Object.keys((st && st.birds) || {}).length;
  const goals = Object.keys((st && st.goals) || {}).length;
  const recipes = Object.keys((st && st.rcp) || {}).length;
  return {
    name: (typeof GARD !== 'undefined' && GARD && GARD.name) || 'Unser Garten',
    region: (typeof REG !== 'undefined' && REG && REG.n) || '',
    jahr: typeof jahrZ === 'function' && st ? jahrZ(st.year) : '',
    totalKg,
    topName: topK && typeof nmK === 'function' ? nmK(topK) : '—',
    topKg: topK ? byCrop[topK] : 0,
    birds,
    goals,
    recipes,
    arten: Object.keys(byCrop).length
  };
};
const rbGartenListe = () => {
  if (typeof store === 'undefined' || !store || typeof REGIONS === 'undefined') return [];
  return Object.keys(REGIONS).filter((k) => !REGIONS[k].wip).map((k) => {
    try {
      const g = JSON.parse(store.getItem(gardKey(k)) || 'null');
      if (!g || !g.st) return null;
      const gs = g.st, picks = Array.isArray(gs.picks) ? gs.picks : [];
      const sum = picks.reduce((s, p) => s + (p.kg || 0), 0);
      return { k, n: REGIONS[k].n, jahr: gs.year || 1, kg: sum, goals: Object.keys(gs.goals || {}).length, rcp: Object.keys(gs.rcp || {}).length, birds: Object.keys(gs.birds || {}).length };
    } catch (e) { return null; }
  }).filter(Boolean);
};
const rbZeichneCanvas = (cv, d) => {
  const W = cv.width, H = cv.height, g = cv.getContext('2d');
  const pal = (STYLE && STYLE.topf) || TOPF;
  const bg = pal.papier || TOPF.papier, ink = pal.tinte || TOPF.tinte, acc = pal.waldgruen || TOPF.waldgruen, hi = pal.ocker || TOPF.ocker, card = pal.schnee || TOPF.schnee;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // Dezenter farbiger Kopfbereich & Fußstreifen (Story-Rand oben/unten frei lassen)
  g.fillStyle = acc; g.fillRect(0, 0, W, 24); g.fillRect(0, H - 24, W, 24);
  g.fillStyle = hi; g.beginPath(); g.arc(W * 0.85, 290, 96, 0, Math.PI * 2); g.fill();
  g.fillStyle = acc; g.beginPath(); g.ellipse(W * 0.5, H - 150, W * 0.62, 160, 0, Math.PI, Math.PI * 2); g.fill();
  g.fillStyle = ink; g.textAlign = 'center';
  g.font = '700 40px sans-serif'; g.fillText('JAHRESRÜCKBLICK', W / 2, 210);
  g.font = '800 84px sans-serif'; g.fillText(d.name, W / 2, 315);
  g.font = '600 42px sans-serif'; g.fillStyle = acc; g.fillText(d.region + (d.jahr ? ' · ' + d.jahr : ''), W / 2, 385);
  const karten = [
    ['Geerntet', (typeof kg === 'function' ? kg(d.totalKg) : d.totalKg.toFixed(1)) + ' kg'],
    ['Lieblingspflanze', d.topName],
    ['Sorten geerntet', String(d.arten)],
    ['Ziele erreicht', String(d.goals)],
    ['Rezepte gesammelt', String(d.recipes)],
    ['Vögel beobachtet', String(d.birds)]
  ];
  karten.forEach(([lbl, val], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cw = 420, ch = 220, gx = 60, gy = 48;
    const x = W / 2 - cw - gx / 2 + col * (cw + gx);
    const y = 520 + row * (ch + gy);
    g.fillStyle = card; g.beginPath(); g.roundRect ? g.roundRect(x, y, cw, ch, 28) : g.rect(x, y, cw, ch); g.fill();
    g.strokeStyle = ink; g.lineWidth = 4; g.stroke();
    g.fillStyle = acc; g.font = '700 32px sans-serif'; g.fillText(lbl, x + cw / 2, y + 76);
    g.fillStyle = ink; g.font = '800 58px sans-serif'; g.fillText(val.slice(0, 14), x + cw / 2, y + 158);
  });
  g.fillStyle = card; g.font = '700 34px sans-serif'; g.fillText('Wachstum · Lokal erstellt', W / 2, H - 72);
};
const rueckblickDialog = () => {
  const d = rbDaten(), liste = rbGartenListe();
  const vergleich = liste.length > 1
    ? '<h3>Deine Gärten im Vergleich</h3><div class="dekoGrid">' + liste.map((x) => '<div class="dekoCard artCard"><div><b>' + esc(x.n) + '</b><small>' + (typeof kg === 'function' ? kg(x.kg) : x.kg.toFixed(1)) + ' kg · ' + x.goals + ' Ziele · ' + x.rcp + ' Rezepte · ' + x.birds + ' Vögel</small></div></div>').join('') + '</div>'
    : '';
  modal('<div class="kicker">' + esc(d.region) + '</div><h2 id="dlgT">Jahresrückblick</h2>'
    + '<p class="note">Dein Rückblick als Hochformat-Karte (9:16) für Storys oder zum Speichern. Entsteht komplett auf deinem Gerät — nichts wird hochgeladen.</p>'
    + '<div style="display:flex;justify-content:center;margin:10px 0"><canvas id="rbCv" width="1080" height="1920" style="width:216px;height:384px;border-radius:12px;border:1.5px solid var(--rand)"></canvas></div>'
    + '<div class="btnrow"><button class="btn" id="rbSave">Als Bild speichern</button><button class="btn ghost" id="rbShare">Teilen</button></div>'
    + vergleich,
  (el) => {
    const cv = el.querySelector('#rbCv');
    rbZeichneCanvas(cv, d);
    el.querySelector('#rbSave').onclick = () => {
      const a = document.createElement('a');
      a.download = 'wachstum-rueckblick.png';
      a.href = cv.toDataURL('image/png');
      a.click();
      toast('Jahresrückblick gespeichert.');
    };
    el.querySelector('#rbShare').onclick = () => {
      if (!navigator.share || !cv.toBlob) { el.querySelector('#rbSave').click(); return; }
      cv.toBlob((blob) => {
        if (!blob) return;
        const file = new File([blob], 'wachstum-rueckblick.png', { type: 'image/png' });
        navigator.share({ title: 'Mein Garten-Rückblick', files: [file] }).catch(() => {});
      }, 'image/png');
    };
  });
};
if (typeof ACT !== 'undefined') ACT.rueckblick = () => rueckblickDialog();
