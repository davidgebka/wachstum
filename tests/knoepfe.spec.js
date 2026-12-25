// Jeder Knopf in jedem Fenster tut etwas (Spieletest 5, Punkt 86). Der Lauf öffnet alles, was die Suche kennt, und jedes antippbare Ding,
// drückt darin jeden Knopf einmal und folgt neuen Fenstern. Ein Knopf, nach dem sich nichts geändert hat oder der einen Fehler wirft, fällt durch.
// Neue Fenster und Regionen sind von selbst dabei. Ob ein Fenster gut aussieht und ein Bau zu Ende geht, prüft das nicht.
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { open } = require('./helpers');
const { REGIONEN } = require('./pruefregionen');

const lauf = async () => {
  const E = window.__E, st = window.__st, stumm = [], fehler = [], gesehen = new Set(), titel = new Set(), warte = () => new Promise((r) => setTimeout(r, 120)); stufe = E('stufeOf()'); let klicks = 0;
  window.print = () => { window.__tat = (window.__tat || 0) + 1; }; navigator.clipboard.writeText = async () => { window.__tat = (window.__tat || 0) + 1; }; window.open = () => { window.__tat = (window.__tat || 0) + 1; return null; }; HTMLInputElement.prototype.click = HTMLAnchorElement.prototype.click = function () { window.__tat = (window.__tat || 0) + 1; };
  new MutationObserver(() => { window.__tat = (window.__tat || 0) + 1; }).observe(document.querySelector('#toast'), { childList: true, subtree: true, characterData: true }); // eine Meldung zählt als Antwort, auch dieselbe noch einmal
  const wo = () => { const d = document.querySelector('#dlg'); if (d.open) return d; return ['#away', '#objMenu', '#seedSheet'].map((s) => document.querySelector(s)).find((e) => e && !e.hidden && (e.tagName !== 'DIALOG' || e.open)) || null; };
  const glatt = (s) => (s || '').replace(/[\d.,]+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 60);
  const name = (w) => { const h = w.querySelector('h2,b'); return w.id + ' ' + glatt(h ? h.textContent : ''); };
  const art = (b) => b.dataset.act || (b.dataset.o && b.dataset.o !== 'x' ? 'o:' + b.dataset.o : 0) || b.id || b.dataset.x || Object.keys(b.dataset).filter((k) => k !== 'k').join() + ' ' + (b.className || '') + ' ' + (b.closest('[id]') || {}).id;
  const knoepfe = (w) => { const M = new Map(); w.querySelectorAll('button,[role=button],select,input[type=checkbox]').forEach((b) => { if (b.disabled || !b.offsetWidth || b.closest('#toast')) return; const k = art(b); if (!M.has(k)) M.set(k, []); M.get(k).push(b); }); return M; };
  const bild = () => { const s = { ...st }; ['day', 'hour', 'figs'].forEach((k) => delete s[k]); return [document.querySelector('#dlg').open, document.querySelector('#dlgIn').innerHTML, ['#away', '#objMenu', '#seedSheet', '#placeBar', '#brushBar', '#secPlant', '#secTime', '#tour', '#coach', '#czNav2'].map((q) => { const e = document.querySelector(q); return e ? e.hidden + e.className + e.innerHTML : ''; }).join('|'), document.body.className, E('JSON.stringify(GARD)'), JSON.stringify(s), window.__tat || 0, E('[ACTS.length, FIG.queue && FIG.queue.what, FIG.goal, !!FIG.mow, FIG.act && FIG.act.pose].join()')].join('\u0001'); };
  const zu = () => { E('objClose()'); document.querySelectorAll('dialog').forEach((d) => { if (d.open) d.close(); }); E("typeof treePlace !== 'undefined' && treePlace && treePlaceEnd()"); st.brush = null; if (st.gedit) E('ACT.geditEnde()'); if (E('stufeOf()') !== stufe) E('setStufe(' + JSON.stringify(stufe) + ')'); };
  const ruhig = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); // was ein Fenster nach dem Öffnen noch selbst ändert, zählt nicht
  const druecke = async (k, i) => { await ruhig(); const w = wo(), L = w && knoepfe(w).get(k), b = L && L[Math.min(i, L.length - 1)]; if (!b) return true; const v = bild(); klicks++; try { if (b.tagName === 'SELECT') { if (b.options.length < 2) return true; b.selectedIndex = (b.selectedIndex + 1) % b.options.length; b.dispatchEvent(new Event('change', { bubbles: true })); return true; } else b.click(); } catch (e) { fehler.push(art(b) + ': ' + e.message); } if (bild() !== v) return true; await warte(); return bild() !== v; };
  const geh = async (auf, weg) => {
    zu(); if (!await auf()) return; let w = wo(); if (!w) return; const n = name(w); titel.add(n);
    for (const k of knoepfe(w).keys()) {
      const id = n + ' > ' + k; if (gesehen.has(id)) continue; gesehen.add(id);
      zu(); if (!await auf() || !(w = wo())) return; const L = knoepfe(w).get(k); if (!L) continue;
      // ein schon gewählter Knopf darf nichts tun: den ersten nehmen, der nicht gewählt ist
      const b = L.find((x) => !/true|page/.test((x.getAttribute('aria-pressed') || '') + (x.getAttribute('aria-selected') || '') + (x.getAttribute('aria-current') || '') + (x.getAttribute('aria-checked') || ''))) || (L[0].getAttribute('aria-selected') || L[0].getAttribute('aria-current') || L[0].getAttribute('aria-checked') ? null : L[0]); if (!b) continue;
      if (!await druecke(k, L.indexOf(b))) stumm.push(id + ' „' + glatt(b.textContent || b.getAttribute('aria-label')) + '“');
      const nw = wo(); if (nw && name(nw) !== n && weg < 4 && !titel.has(name(nw))) await geh(async () => { if (!await auf()) return false; return druecke(k, L.indexOf(b)); }, weg + 1);
    }
  };
  // „Pause“ ändert nichts, weil die Zeit im Test schon steht
  const eintraege = JSON.parse(E("JSON.stringify(sucheListe().map((e) => [e.g, e.t, !!e.zu]))")), jeArt = {};
  for (const [g, t, gesperrt] of eintraege) {
    if (gesperrt || t === 'Pause' || ((jeArt[g] = (jeArt[g] || 0) + 1) > 3 && ['Pflanze', 'Rezept', 'Säen & Pflanzen', 'Beet', 'Baum', 'Garten', 'Handgriff'].includes(g))) continue;
    let erst = true;
    await geh(async () => { const v = bild(); let da = false; try { da = E('(() => { const e = sucheListe().find((q) => q.t === ' + JSON.stringify(t) + '); if (e && e.f) { e.f(); return true; } return false; })()'); } catch (e) { fehler.push('Suche ' + t + ': ' + e.message); } if (erst && da && bild() === v) { await warte(); if (bild() === v) stumm.push('Suche > ' + t); } erst = false; return da; }, 0);
  }
  for (const k of JSON.parse(E('JSON.stringify([...new Set(objCands().map((x) => x[1]))])'))) await geh(async () => { try { E('(() => { const x = objCands().find((q) => q[1] === ' + JSON.stringify(k) + '); if (x) objShow({ k: x[1], o: x[0] }); })()'); } catch (e) { fehler.push('Ding ' + k + ': ' + e.message); } return true; }, 0);
  zu(); return { stumm: [...new Set(stumm)], fehler: [...new Set(fehler)], klicks, fenster: titel.size };
};

for (const region of REGIONEN) test('Knöpfe in ' + region + ': jeder tut etwas, in jedem Fenster', async ({ page }) => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'prototype', 'index.html'), 'utf8').replace('window.__api = {', () => 'window.__E = (s) => eval(s);\nwindow.__api = {').replace(/location\.(reload|replace)\(/g, 'window.__neu(');
  await page.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  await page.route(/index\.html/, (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await page.addInitScript((k) => { window.__neu = () => { window.__tat = (window.__tat || 0) + 1; }; localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: k, st: {} })); }, region);
  const err = await open(page, { startgarten: true, stufe: 'cozy' });
  await page.evaluate(() => { const s = window.__st; s.speed = 0; window.__E("RCP.forEach((r) => { st.rcp[r[0]] = st.year; })"); });
  const r = await page.evaluate(lauf); if (process.env.ZEIG) console.log(region, JSON.stringify(r, null, 1));
  expect(r.fehler).toEqual([]); expect(err).toEqual([]); expect(r.stumm).toEqual([]); expect(r.klicks).toBeGreaterThan(100);
});
