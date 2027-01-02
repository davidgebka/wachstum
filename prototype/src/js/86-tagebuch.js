// ---------- Gartentagebuch und Export ----------
// Hat die Figur etwas gebaut, steht es im Tagebuch, mit einem kleinen Bild der Stelle. Nur die letzten acht Bilder bleiben, damit der Spielstand klein ist.
const JBILDER = 8;
const gartenBild = (x, z, weite) => {
  const k = document.createElement('canvas'); k.width = TW; k.height = TH; const g = k.getContext('2d'), img = g.createImageData(TW, TH), bg = new THREE.Color(eveOn ? TOPF.indigo : getComputedStyle(stageEl).backgroundColor);
  setOrtho(tcam, TW, TH, TW / weite, new THREE.Vector3(x, terraceY(x, z) + 0.5, z), st.az, Math.min(st.el, 60)); // dieselbe Richtung wie im Bild, sonst stehen Pflanzen schräg
  R.setRenderTarget(rt); R.setClearColor(bg, 1); R.clear(); R.render(scene, tcam); R.readRenderTargetPixels(rt, 0, 0, TW, TH, tbuf); R.setRenderTarget(null);
  for (let y = 0; y < TH; y++) img.data.set(tbuf.subarray((TH - 1 - y) * TW * 4, (TH - y) * TW * 4), y * TW * 4);
  g.putImageData(img, 0, 0); return k.toDataURL('image/jpeg', 0.8);
};
const jourBau = (txt, ort) => {
  const e = { t: 'work', y: st.year, d: Math.floor(st.day), b: null, txt: txt.trim().slice(0, 140) }; JOUR.push(e);
  if (ort && ort.x != null) setTimeout(() => { try { const s = gartenBild(ort.x, ort.z, ort.w || 6); if (!JPIC.test(s) || !JOUR.includes(e)) return; e.pic = s; JOUR.filter((j) => j.pic).slice(0, -JBILDER).forEach((j) => { delete j.pic; }); save(); } catch (q) { /* ohne Bild geht es auch */ } }, 700);
};
const JT = { harvest: 'Ernte', work: 'Arbeit', note: 'Notiz' };
const jCrops = (bid) => [...new Set(cells.filter((c) => !bid || c.b.id === bid).flatMap((c) => c.plan.filter((p) => YLD[p.k]).map((p) => p.k)))];
const jForm = (type, bid, k) => {
  const d = Math.floor(st.day), crops = jCrops(bid);
  let h = '<div class="jform" data-type="' + type + '"><div class="seg" role="group" aria-label="Art des Eintrags">' + Object.entries(JT).map(([t, n]) => '<button data-jt="' + t + '" aria-pressed="' + (t === type) + '">' + n + '</button>').join('') + '</div>';
  h += '<div class="stp"><span>Tag</span><button class="mini" data-jd="-1"' + (d <= 1 ? ' disabled' : '') + ' aria-label="Einen Tag früher">' + zeichen('minus', { g: 18 }) + '</button><b id="jDay" data-d="' + d + '">' + fmt(d) + ' ' + jahrZ(jahrVon(st.year, dm(d)[1])) + '</b><button class="mini" data-jd="1"' + (d >= 365 ? ' disabled' : '') + ' aria-label="Einen Tag später">' + zeichen('plus', { g: 18 }) + '</button></div>';
  h += '<label class="fld"><span>Beet</span><select id="jBed"><option value="">ganzer Garten</option>' + BEDS.map((b) => '<option value="' + b.id + '"' + (b.id === bid ? ' selected' : '') + '>' + beetN(b) + '</option>').join('') + '</select></label>';
  h += '<div class="jh"' + (type === 'harvest' ? '' : ' hidden') + '><label class="fld"><span>Kultur</span><select id="jK">' + crops.map((x) => '<option value="' + x + '"' + (x === k ? ' selected' : '') + '>' + nmK(x) + '</option>').join('') + '</select></label><label class="fld"><span>Menge in kg</span><input id="jKg" type="number" inputmode="decimal" min="0" max="500" step="0.05" value="0.5"></label></div>';
  h += '<label class="fld"><span>Notiz (freiwillig)</span><input id="jTxt" maxlength="140" placeholder="z. B. erste reife Tomate, Hagel, gemulcht"></label>';
  return h + '<div class="note" data-x="jmsg" role="status"></div><button class="btn" data-x="jsave">Eintragen</button></div>';
};
const bindJForm = (el, after) => {
  const f = el.querySelector('.jform'); if (!f) return;
  f.querySelectorAll('[data-jt]').forEach((b) => { b.onclick = () => { f.dataset.type = b.dataset.jt; f.querySelectorAll('[data-jt]').forEach((x) => x.setAttribute('aria-pressed', x === b)); f.querySelector('.jh').hidden = b.dataset.jt !== 'harvest'; }; });
  const jb = f.querySelector('#jBed'), jk = f.querySelector('#jK'); if (jb && jk) jb.onchange = () => { const v = jk.value; jk.innerHTML = jCrops(jb.value).map((x) => '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + nmK(x) + '</option>').join(''); };
  f.querySelectorAll('[data-jd]').forEach((b) => { b.onclick = () => { const e = $('#jDay'), d = Math.max(1, Math.min(365, +e.dataset.d + +b.dataset.jd)); e.dataset.d = d; e.textContent = fmt(d) + ' ' + jahrZ(jahrVon(st.year, dm(d)[1])); f.querySelectorAll('[data-jd]').forEach((q) => { q.disabled = d <= 1 ? q.dataset.jd < 0 : d >= 365 && q.dataset.jd > 0; }); }; });
  f.querySelector('[data-x="jsave"]').onclick = () => {
    const t = f.dataset.type, e = { t, y: st.year, d: +$('#jDay').dataset.d, b: $('#jBed').value || null, txt: $('#jTxt').value.trim().slice(0, 140) };
    const say = (m) => { f.querySelector('[data-x="jmsg"]').textContent = m; };
    if (t === 'harvest') { e.k = $('#jK') ? $('#jK').value : null; e.kg = Math.max(0, Math.min(500, parseFloat(String($('#jKg').value).replace(',', '.')) || 0)); if (!e.k) return say('In diesem Beet steht keine Kultur mit Ernte. Wähle ein anderes Beet oder „ganzer Garten“.'); if (!e.kg) return say('Bitte eine Menge über 0 kg eintragen.'); }
    else if (!e.txt) return say('Bitte kurz beschreiben, was du gemacht oder beobachtet hast.');
    JOUR.push(e); save(); refresh(true); if (t === 'harvest') goal('tagebuch'); toast(JT[t] + ' eingetragen'); after();
  };
};
ACT.jadd = () => { const c = cells[st.sel], p = phaseOf(c, st.day); modal('<h2 id="dlgT">Ernte eintragen</h2><div class="note">Was du wirklich geerntet hast. Die Erntekurve zeigt es neben der erwarteten Ernte.</div>' + jForm('harvest', c.b.id, p && YLD[p.k] ? p.k : null), (el) => bindJForm(el, () => dlg.close())); };
const jourHTML = () => {
  const y = st.year, ents = JOUR.map((j, i) => [j, i]).filter(([j]) => j.y === y).sort((a, b) => b[0].d - a[0].d);
  const acts = ACTS.filter((e) => (e.y || Y0) === y).map((e) => ({ d: e.d, txt: { schoepf: 'Schlamm aus dem Kanal geholt', schlammweg: 'Schlamm für neues Land', comp: DW.gab, water: 'Gegossen 10 l/m²', leaf: 'Kranke Blätter entfernt', slug: 'Schnecken abgesammelt', fleece: VLIES + ' aufgelegt', tie: 'Angebunden wegen Sturm', spray: 'Blattläuse abgespritzt', turn: 'Komposthaufen umgesetzt', poop: 'Katzenhaufen weggeräumt', weed: 'Unkraut gejätet', braun: 'Braunes unter den Kompost gemischt', kwasser: 'Komposthaufen gegossen', cover: 'Mit Laub abgedeckt', gmulch: 'Mit Schnittgut gemulcht' }[e.t], b: HEAPACT.includes(e.t) ? '' : ' · ' + beetQ(e.b) })).filter((e) => e.txt);
  const d = Math.floor(st.day), hk = harvestByK(cells, NSTART, d), jk = {}; JOUR.filter((j) => j.y === y && j.t === 'harvest').forEach((j) => { jk[j.k] = (jk[j.k] || 0) + (+j.kg || 0); });
  const ks = [...new Set(Object.keys(hk).concat(Object.keys(jk)))];
  let h = '<div class="kicker">Gartenjahr ' + jahrT(y) + '</div><h2 id="dlgT">Tagebuch</h2>';
  if (ks.length) h += '<table class="cmp"><caption>Ernte bis ' + fmt(d) + ': Modell und eingetragen</caption><thead><tr><th>Kultur</th><th>Modell</th><th>Tagebuch</th></tr></thead><tbody>' + ks.map((k) => '<tr><td>' + nmK(k) + '</td><td>' + kg(hk[k] || 0) + ' kg</td><td>' + (jk[k] ? kg(jk[k]) + ' kg' : '–') + '</td></tr>').join('') + '</tbody></table>';
  h += jForm('harvest', null, null);
  const all = ents.map(([j, i]) => ({ d: j.d, html: '<b>' + JT[j.t] + (j.t === 'harvest' ? ': ' + nmK(j.k) + ' ' + kg(+j.kg) + ' kg' : '') + '</b>' + (j.b ? ' · ' + beetQ(j.b) : '') + (j.txt ? '<span>' + esc(j.txt) + '</span>' : '') + (j.pic ? '<img src="' + j.pic + '" width="248" height="150" alt="Bild vom fertigen Bau">' : ''), i })).concat(acts.map((a) => ({ d: a.d, html: '<b>' + a.txt + '</b>' + a.b + '<span>aus dem Spiel</span>' })));
  all.sort((a, b) => b.d - a.d);
  h += '<div class="btnrow"><button class="btn ghost" data-postkarte="1">Postkarte speichern (PNG)</button></div>';
  const VORS = [['', 'Kein Vorsatz'], ['wasser', 'Wasserspar-Sommer'], ['voegel', '10+ Vögel entdecken'], ['sorten', 'Sortenretter']];
  h += '<h3>Jahresvorsatz (freiwillig)</h3><div class="seg" role="group" aria-label="Jahresvorsatz">' + VORS.map(([k, n]) => '<button data-vors="' + k + '" aria-pressed="' + ((st.vorsatz || '') === k) + '">' + n + '</button>').join('') + '</div>';
  h += '<h3>Einträge</h3>' + (all.length ? '<ul class="jlist">' + all.map((e) => '<li><em>' + fmt(e.d) + '</em><div>' + e.html + '</div>' + (e.i != null ? '<button class="omX" data-jdel="' + e.i + '" aria-label="Eintrag löschen">' + zeichen('tonne', { g: 20 }) + '</button>' : '') + '</li>').join('') + '</ul>' : '<div class="note">Noch keine Einträge.</div>');
  return h;
};
const postkarteExport = (kn) => {
  const wort = kn && kn.textContent, fertig = () => { if (kn) { kn.disabled = false; kn.textContent = wort; } };
  if (kn) { kn.disabled = true; kn.textContent = 'Wird gezeichnet …'; } // am Handy dauert das Bild einen Moment
  try {
    const src = gartenBild(0, 0, Math.max(GARD.lawn.w, GARD.lawn.d) * 1.25), im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = 640; c.height = 440; const g = c.getContext('2d');
      g.fillStyle = TOPF.papier; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(im, 24, 24, 592, 358);
      g.fillStyle = TOPF.tinte; g.font = 'bold 20px Manrope, sans-serif'; g.fillText((GARD.name || REG.n) + ' · ' + jahrT(st.year), 24, 414);
      g.font = '14px Manrope, sans-serif'; g.fillStyle = TOPF.schiefer; g.fillText(fmt(Math.floor(st.day)) + ' · ' + REG.n, 440, 413);
      c.toBlob((b) => { fertig(); if (b) download('wachstum-postkarte.png', b, 'image/png'); toast('Postkarte gespeichert.', null, null, undefined, true); });
    };
    im.src = src;
  } catch (e) { fertig(); toast('Postkarte konnte gerade nicht erstellt werden.', null, null, undefined, true); }
};
const openJour = () => modal(jourHTML(), (el) => {
  bindJForm(el, openJour);
  el.querySelectorAll('[data-jdel]').forEach((b) => { b.onclick = () => { const i = +b.dataset.jdel, [e] = JOUR.splice(i, 1), neu = () => { save(); refresh(true); if (dlg.open) openJour(); }; neu(); toast('Eintrag gelöscht', () => { JOUR.splice(i, 0, e); neu(); }); }; });
  el.querySelectorAll('[data-vors]').forEach((b) => { b.onclick = () => { st.vorsatz = b.dataset.vors || null; save(); openJour(); }; });
  const pk = el.querySelector('[data-postkarte]'); if (pk) pk.onclick = () => postkarteExport(pk);
});
ACT.jour = openJour;
// ---------- Export ----------
let dlNS = null; (async () => { try { dlNS = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dlNS = null; } })();
const download = async (filename, data, type) => {
  if (dlNS) { try { await dlNS.save({ filename, data }); return true; } catch (e) { return false; } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 60000); return true; } catch (e) { return false; }
};
const isoDay = (y, d) => { const [dd, m] = dm(Math.min(365, d)), t = new Date(Date.UTC(jahrVon(y, m), m, dd + Math.max(0, Math.floor(d) - 365))); return t.toISOString().slice(0, 10).replace(/-/g, ''); };
const csvQ = (v) => '"' + String(v).replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""') + '"';
const planCSV = () => { const rows = [['Beet', 'Reihe', 'Platz', 'Kultur', 'Sorte', 'Gesät/gepflanzt', 'Ernte ab', 'Ende', 'Ertrag erwartet (kg)']]; cells.forEach((c) => c.plan.forEach((p, pi) => { const [h0] = p.hw || [p.m]; rows.push([beetN(c.b), c.j + 1, c.i + 1, nmK(p.k), p.n, fmt(p.a), YLD[p.k] ? fmt(h0) : '', fmt(endOf(p)), YLD[p.k] ? (YLD[p.k] * c.yf[pi]).toFixed(2).replace('.', ',') : '']); })); return '﻿' + rows.map((r) => r.map(csvQ).join(';')).join('\r\n'); };
const jourCSV = () => '﻿' + [['Jahr', 'Tag', 'Art', 'Beet', 'Kultur', 'kg', 'Notiz']].concat(JOUR.map((j) => [j.y, fmt(j.d), JT[j.t], j.b || '', j.k ? nmK(j.k) : '', j.kg != null ? String(j.kg).replace('.', ',') : '', j.txt || ''])).map((r) => r.map(csvQ).join(';')).join('\r\n');
const tasksICS = () => {
  const y = st.year, L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wachstum//Gartenplan//DE', 'CALSCALE:GREGORIAN'];
  genTasks().forEach((t, i) => { const a = Math.max(1, Math.round(t.a)), e = Math.max(a + 1, Math.min(366, Math.round(t.e) + 1)); L.push('BEGIN:VEVENT', 'UID:wachstum-' + y + '-' + i + '@garten', 'DTSTAMP:' + isoDay(y, 1) + 'T000000Z', 'DTSTART;VALUE=DATE:' + isoDay(y, a), 'DTEND;VALUE=DATE:' + isoDay(y, e), 'SUMMARY:' + t.t.replace(/[,;]/g, ' ') + (t.b >= 0 && BEDS[t.b] ? ' (' + beetN(BEDS[t.b]) + ')' : ''), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Garten: ' + t.t.replace(/[,;]/g, ' '), 'TRIGGER:PT8H', 'END:VALARM', 'END:VEVENT'); });
  return L.concat(['END:VCALENDAR']).join('\r\n');
};
const printPlan = () => {
  const y = st.year; let h = '<h1>' + esc(GARD.name || 'Unser Garten') + ' · Pflanzplan ' + jahrT(y) + '</h1><p>' + locNow().n + ' · ' + BEDS.length + ' Beete · ' + AREA.toFixed(1).replace('.', ',') + ' m² · Raster 30 cm</p>';
  BEDS.forEach((b) => {
    h += '<h2>' + beetN(b) + ' <small>' + m1(b.w) + ' × ' + m1(b.d) + ' m, ' + bedArt(b) + '</small></h2><table class="pg">';
    for (let j = 0; j < b.nz; j++) { h += '<tr>'; for (let i = 0; i < b.nx; i++) { const c = b.cells[j * b.nx + i]; h += '<td style="background:' + (c.plan.length ? COL[mainK(c)] || UIC.tagebuchGrau : UIC.tagebuchLeer) + '">' + c.plan.map((p) => nmK(p.k).slice(0, 4)).join(' › ') + '</td>'; } h += '</tr>'; }
    h += '</table>'; if (!b.cells.some((c) => c.plan.length)) { h += '<p>Noch nichts geplant.</p>'; return; }
    h += '<table class="pl"><tr><th>Kultur</th><th>Felder</th><th>Säen/Pflanzen</th><th>Ernte</th><th>Erwartet</th></tr>';
    const g = {}; b.cells.forEach((c) => c.plan.forEach((p, pi) => { const id = p.k + p.a; (g[id] = g[id] || { p, n: 0, kg: 0 }).n++; g[id].kg += (YLD[p.k] || 0) * c.yf[pi]; }));
    Object.values(g).sort((a, b2) => a.p.a - b2.p.a).forEach(({ p, n, kg: k2 }) => { const [h0, h1] = p.hw || [p.m, p.e]; h += '<tr><td>' + p.n + '</td><td>' + n + '</td><td>' + (isPerennial(p.k) ? 'mehrjährig' : fmt(p.a)) + '</td><td>' + (YLD[p.k] ? (h1 <= h0 ? (endOf(p) >= h1 ? 'vor Frost ' + fmt(h1) : 'keine') : Math.min(h1, endOf(p)) > h0 ? fmt(h0) + '–' + fmt(Math.min(h1, endOf(p))) : 'keine') : '–') + '</td><td>' + (k2 ? kg(k2) + ' kg' : '') + '</td></tr>'; });
    h += '</table>';
  });
  { const L = shopList(); if (L.length) h += '<h2>' + LISTEN + '</h2><table class="pl"><tr><th>Kultur</th><th>Was</th><th>Menge</th><th>ab</th></tr>' + L.map((r) => '<tr><td>' + esc(r.nm) + '</td><td>' + r.what + '</td><td>' + r.qty + '</td><td>' + fmt(r.by) + '</td></tr>').join('') + '</table>'; }
  h += '<h2>Aufgaben nach Monat</h2>'; MONL.map((_, i) => monG(MONL, i)).forEach((mn, m) => { const a = fromM(m), e = m === 11 ? 365 : fromM(m + 1) - 1, ts = genTasks().filter((t) => t.a <= e && t.e >= a).sort((x, y) => Math.max(x.a, a) - Math.max(y.a, a)); if (ts.length) h += '<h3>' + mn + '</h3><ul>' + ts.map((t) => '<li>' + (t.a < a ? 'laufend' : fmt(Math.max(t.a, 1))) + ': ' + t.t + (t.b >= 0 && BEDS[t.b] ? ' (' + beetN(BEDS[t.b]) + ')' : '') + '</li>').join('') + '</ul>'; });
  $('#print').innerHTML = h; document.body.classList.add('printing'); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('printing'), 400); }, 60);
};
// Spielstand aus Datei (oder Zustand vor dem Import) vollständig übernehmen
const STKEYS = ['year', 'seenY', 'hedgehog', 'tour', 'yrs', 'goals', 'seeds', 'hour', 'realCal', 'done', 'vpick', 'hpick', 'rotNext', 'heap0', 'mode', 'chr', 'reiser', 'pick', 'wAsk', 'chrAuto', 'gloss', 'rcp', 'rec', 't0'];
const loadState = (o) => {
  const mode0 = st.mode, s = o.st || {};
  GARD = o.gard; ACTS = o.acts || []; TACTS = o.tacts || []; CARRY = o.carry || {}; HIST = o.hist || {}; JOUR = o.jour || []; autoWater = o.autoWater !== false;
  Object.keys(REALWX).forEach((k) => delete REALWX[k]); Object.assign(REALWX, o.realwx || {});
  STKEYS.forEach((q) => { const v = s[q] != null ? s[q] : S0[q]; st[q] = v && typeof v === 'object' ? structuredClone(v) : v != null ? v : null; });
  st.tsel = null; st.pl = null; st.gedit = false;
  setCalendar(!!st.realCal); st.day = fin(o.day, 1, 365, st.day); sanData();
  undoStack.length = 0; applyGarden(true);
  if (st.mode !== mode0) { const m = st.mode; st.mode = mode0; setUiMode(m); }
};
ACT.export = () => {
  const items = [['shop', LISTEN, 'Samen, Jungpflanzen und Pflanzgut nach Plan und Pflanzabstand'], ['print', 'Pflanzplan drucken', 'Beetplan mit Kulturen, Terminen und Aufgaben nach Monat, auch als PDF speicherbar'], ['csv', 'Pflanzplan als Tabelle', 'CSV für Excel, LibreOffice oder Numbers'], ['ics', 'Aufgaben als Kalender', 'ICS-Datei mit allen Gartenaufgaben ' + st.year], ['jcsv', 'Tagebuch als Tabelle', JOUR.length + ' Einträge'], ['json', 'Spielstand sichern', 'Alles als Datei, zum Umziehen auf ein anderes Gerät']];
  let h = '<h2 id="dlgT">Exportieren</h2><div class="exp">' + items.map(([k, t, ds]) => '<button class="act" data-exp="' + k + '"><p><strong>' + t + '</strong><br>' + ds + '</p></button>').join('') + '</div>';
  h += '<div class="btnrow"><button class="btn ghost" data-lade>Spielstand laden …</button><input id="loadF" type="file" accept=".json,application/json" hidden></div><div class="note" id="expMsg"></div>';
  modal(h, (el) => {
    const msg = (t) => { const m = el.querySelector('#expMsg'); if (m) m.textContent = t; };
    el.querySelector('[data-lade]').onclick = () => el.querySelector('#loadF').click();
    el.querySelectorAll('[data-exp]').forEach((b) => { b.onclick = async () => {
      const k = b.dataset.exp, nm = (GARD.name || 'garten').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-');
      if (k === 'print') { dlg.close(); printPlan(); return; }
      if (k === 'shop') { ACT.shop(); return; }
      const f = { csv: [nm + '-pflanzplan-' + st.year + '.csv', planCSV, 'text/csv'], ics: [nm + '-aufgaben-' + st.year + '.ics', tasksICS, 'text/calendar'], jcsv: [nm + '-tagebuch.csv', jourCSV, 'text/csv'], json: [nm + '-spielstand.json', () => JSON.stringify(Object.assign({ v: 2, app: 'wachstum', day: st.day }, snapState())), 'application/json'] }[k];
      msg((await download(f[0], f[1](), f[2])) ? 'Gespeichert: ' + f[0] : 'Nicht gespeichert.');
    }; });
    const inp = el.querySelector('#loadF'); inp.onchange = () => { const file = inp.files[0]; if (!file) return; file.text().then((t) => { let o; try { o = JSON.parse(t); } catch (e) { o = null; } if (!o || o.app !== 'wachstum' || !o.gard || typeof o.gard !== 'object') { msg('Diese Datei ist kein Spielstand von Wachstum.'); return; } const before = JSON.parse(JSON.stringify(Object.assign({ day: st.day }, snapState()))); dlg.close(); loadState(o); toast('Spielstand geladen', () => loadState(before)); }); };
  });
};
