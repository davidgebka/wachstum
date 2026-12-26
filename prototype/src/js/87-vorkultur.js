// ---------- Fensterbank und Einkaufsliste ----------
// Jedes bepflanzte Feld ist eine Pflanze (bzw. ein Reihenstück); große Pflanzen brauchen dafür freie Nachbarfelder
const perCell = () => 1;
// Vorkulturen des Jahres, nach Kultur und Saattag gruppiert
const preGroups = () => {
  const g = {};
  cells.forEach((c) => c.plan.forEach((p) => {
    if (!preOf(p)) return; const s = p.a - PRE[p.k]; if (s < 1) return;
    const id = p.k + '|' + s + '|' + (p.v || ''); (g[id] = g[id] || { k: p.k, s, a: p.a, n: 0, nm: p.n }).n += perCell(p.k);
  }));
  return Object.values(g).map((o) => Object.assign(o, { n: Math.max(1, Math.ceil(o.n - 0.01)) })).sort((x, y) => x.s - y.s);
};
const sillNow = (d) => preGroups().filter((o) => o.s <= d && d < o.a);
// Fensterbank als Bild: ein Topf je Pflanze (höchstens 6 je Gruppe), Sämlinge wachsen bis zum Auspflanzen
const sillSVG = (d) => {
  const gs = sillNow(d), pots = []; gs.forEach((o) => { for (let i = 0; i < Math.min(6, o.n); i++) pots.push(o); });
  const W = 340, H = 150, n = Math.max(1, pots.length), w = Math.min(44, (W - 30) / n);
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + ANZ.n + ': ' + (gs.length ? gs.map((o) => o.n + ' × ' + nmK(o.k)).join(', ') : 'leer') + '">';
  if (ANZ.wuerfel) s += '<rect x="2" y="104" width="' + (W - 4) + '" height="24" rx="5" fill="' + TOPF.tinte + '"/>'; else s += '<rect x="10" y="4" width="' + (W - 20) + '" height="112" rx="6" fill="' + UIC.kastenGlas + '" stroke="' + UIC.kastenRahmen + '" stroke-width="5"/><line x1="' + W / 2 + '" y1="4" x2="' + W / 2 + '" y2="116" stroke="' + UIC.kastenRahmen + '" stroke-width="4"/><rect x="2" y="116" width="' + (W - 4) + '" height="12" rx="3" fill="' + UIC.kastenBoden + '"/>';
  pots.forEach((o, i) => {
    const cx = 15 + w * (i + 0.5) + (W - 30 - w * n) / 2, f = Math.max(0.08, Math.min(1, (d - o.s) / (o.a - o.s))), h = 10 + 48 * f, col = COL[o.k] === COL.T || COL[o.k] === COL.R ? UIC.keimGruen : COL[o.k] || UIC.keimGruen, pw = Math.min(30, w * 0.8);
    if (o.k === 'P') { s += '<ellipse cx="' + r1(cx) + '" cy="110" rx="' + r1(pw * 0.4) + '" ry="7" fill="' + UIC.keimBoden + '"/><path d="M' + r1(cx) + ' 104v-' + r1(4 + 8 * f) + '" stroke="' + UIC.keimStiel + '" stroke-width="2.5" stroke-linecap="round"/>'; return; }
    s += '<path d="M' + r1(cx) + ' 100v-' + r1(h - 12) + '" stroke="' + UIC.keimStiel2 + '" stroke-width="2"/>';
    for (let q = 0; q < 1 + Math.floor(f * 4); q++) { const y = 100 - (h - 12) * (q + 1) / (1 + Math.floor(f * 4) + 0.3), sz = 4 + 5 * f; s += '<ellipse cx="' + r1(cx - sz * 0.8) + '" cy="' + r1(y) + '" rx="' + r1(sz) + '" ry="' + r1(sz * 0.45) + '" fill="' + col + '" transform="rotate(-25 ' + r1(cx - sz * 0.8) + ' ' + r1(y) + ')"/><ellipse cx="' + r1(cx + sz * 0.8) + '" cy="' + r1(y + 2) + '" rx="' + r1(sz) + '" ry="' + r1(sz * 0.45) + '" fill="' + col + '" transform="rotate(25 ' + r1(cx + sz * 0.8) + ' ' + r1(y + 2) + ')"/>'; }
    if (ANZ.wuerfel) { s += '<rect x="' + r1(cx - pw / 2) + '" y="103" width="' + r1(pw) + '" height="16" rx="2" fill="' + TOPF.dunkelholz + '"/><rect x="' + r1(cx - pw / 2) + '" y="103" width="' + r1(pw) + '" height="4" rx="2" fill="' + TOPF.bronze + '"/>'; return; }
    s += '<path d="M' + r1(cx - pw / 2) + ' 98h' + r1(pw) + 'l-3 18h-' + r1(pw - 6) + 'z" fill="' + UIC.keimTopf + '"/><rect x="' + r1(cx - pw / 2 - 1) + '" y="96" width="' + r1(pw + 2) + '" height="5" rx="1.5" fill="' + UIC.keimTopfRand + '"/>';
  });
  if (!pots.length) s += '<text x="' + W / 2 + '" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="' + UIC.hinweis + '">Gerade steht nichts ' + ANZ.auf + '</text>';
  let lx = 14; gs.forEach((o) => { s += '<text x="' + lx + '" y="143" font-size="11" font-weight="700" fill="currentColor">' + o.n + ' × ' + esc(nmK(o.k)) + '</text>'; lx += 12 + 7 * (String(o.n).length + nmK(o.k).length + 3); });
  return s + '</svg>';
};
ACT.sill = () => {
  const d = Math.floor(st.day), gs = preGroups();
  let h = '<div class="kicker">Vorkultur ' + jahrT(st.year) + '</div><h2 id="dlgT">' + ANZ.n + '</h2><div class="sill">' + sillSVG(d) + '</div>';
  h += '<div class="note">' + (ANZ.t ? ANZ.t + '</div>' : 'Hell und nicht zu warm (16–20 °C), sonst vergeilen die Sämlinge. ' + (GEL.innen ? '' : 'Zum Auspflanzen eine Woche abhärten.') + ok('plausibel') + '</div>');
  h += gs.length ? '<table class="shop"><thead><tr><th>Kultur</th><th>' + ANZ.stueck[1] + '</th><th>säen</th>' + (ANZ.wuerfel ? '' : '<th>pikieren</th>') + '<th>raus</th></tr></thead><tbody>' + gs.map((o) => '<tr' + (o.s <= d && d < o.a ? ' class="on"' : '') + '><td>' + esc(o.nm) + '</td><td>' + o.n + '</td><td>' + fmt(o.s) + '</td>' + (ANZ.wuerfel ? '' : '<td>' + (PIK[o.k] ? fmt(o.s + 14) : o.k === 'P' ? 'vorkeimen' : '–') + '</td>') + '<td>' + fmt(o.a) + '</td></tr>').join('') + '</tbody></table>' : '<div class="note">Im Plan steht keine Kultur mit Vorkultur.</div>';
  modal(h);
};
// Einkaufsliste: Samen, Jungpflanzen und Pflanzgut für den Plan des Jahres
const LISTEN = REG.jahr && REG.jahr < 1800 ? 'Saatgutliste' : 'Einkaufsliste'; // ohne Laden
const shopList = () => {
  const g = {};
  cells.forEach((c) => c.plan.forEach((p) => {
    if (isPerennial(p.k) && !/nächstes/.test(p.n) && p.a <= 1) return; // Erdbeeren stehen schon
    const id = p.k + (p.v || '') + (p.hk || ''); (g[id] = g[id] || { k: p.k, hk: p.hk, nm: p.n.split(',')[0], f: 0, n: 0, a: p.a }).f++; g[id].n += perCell(p.k); g[id].a = Math.min(g[id].a, p.a);
  }));
  return Object.values(g).map((o) => {
    const n = Math.max(1, Math.ceil(o.n - 0.01)), m = (o.f * CELL).toFixed(1).replace('.', ',');
    let what, qty;
    if (o.k === 'P') { what = 'Pflanzkartoffeln'; qty = n + ' Knollen, etwa ' + kg(n * 0.07) + ' kg'; }
    else if (o.k === 'Z') { what = 'Steckzwiebeln'; qty = o.f + ' Stück'; }
    else if (o.k === 'R') { what = 'Erdbeerpflanzen'; qty = n + ' Pflanzen'; }
    else if (isPerennial(o.k)) { what = 'Kräuter im Topf'; qty = n + (n === 1 ? ' Topf' : ' Töpfe'); }
    else if (SOWN[o.k] && o.k !== 'G') { what = 'Saatgut, Direktsaat'; qty = m + ' m Reihe'; }
    else if (o.k === 'G') { what = 'Saatgut, breitwürfig'; qty = (o.f * CELL * CELL).toFixed(1).replace('.', ',') + ' m²'; }
    else if (o.hk === 'j' || o.hk === 'v') { what = o.hk === 'v' ? 'Veredelte Pflanzen' : 'Jungpflanzen'; qty = n + (n === 1 ? ' Pflanze' : ' Pflanzen'); }
    else if (o.hk === 's') { what = 'Samen ' + ANZ.fuer; qty = Math.ceil(n * 1.3) + ' Korn'; }
    else if (PRE[o.k]) { what = 'Samen ' + ANZ.fuer + ' oder Jungpflanzen'; qty = Math.ceil(n * 1.3) + ' Korn oder ' + n + (n === 1 ? ' Pflanze' : ' Pflanzen'); }
    else { what = 'Jungpflanzen'; qty = n + (n === 1 ? ' Pflanze' : ' Pflanzen'); }
    return { k: o.k, nm: o.nm, what, qty, by: preOf(o) && o.k !== 'P' && o.a - PRE[o.k] >= 1 ? o.a - PRE[o.k] : o.a };
  }).sort((x, y) => x.by - y.by);
};
const shopCSV = () => '﻿' + [['Kultur', 'Was', 'Menge', 'Gebraucht ab']].concat(shopList().map((r) => [r.nm, r.what, r.qty, fmt(r.by)])).map((r) => r.map(csvQ).join(';')).join('\r\n');
ACT.shop = () => {
  const L = shopList();
  let h = '<div class="kicker">' + esc(GARD.name || 'Unser Garten') + ' · ' + jahrT(st.year) + '</div><h2 id="dlgT">' + LISTEN + '</h2>';
  h += L.length ? '<table class="shop"><thead><tr><th>Kultur</th><th>Was</th><th>Menge</th><th>ab</th></tr></thead><tbody>' + L.map((r) => '<tr><td><i style="background:' + (COL[r.k] || UIC.kulturStandard) + '"></i>' + esc(r.nm) + '</td><td>' + r.what + '</td><td>' + r.qty + '</td><td>' + fmt(r.by) + '</td></tr>').join('') + '</tbody></table>' : '<div class="note">Noch nichts geplant.</div>';
  h += '<div class="note">Eine Pflanze bzw. 30 cm Reihe je Feld. Bei Samen ' + ANZ.fuer + ' etwa ein Drittel Reserve, Saatgut reicht meist für mehrere Jahre.</div><div class="btnrow"><button class="btn ghost" data-x="shopcsv">Als Tabelle speichern</button></div><div class="note" data-x="shopmsg"></div>';
  modal(h, (el) => { el.querySelector('[data-x=shopcsv]').onclick = async () => { const f = (GARD.name || 'garten').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-') + '-einkauf-' + st.year + '.csv'; el.querySelector('[data-x=shopmsg]').textContent = (await download(f, shopCSV(), 'text/csv')) ? 'Gespeichert: ' + f : 'Nicht gespeichert.'; }; });
};
