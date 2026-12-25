// Gemeinsame Schritte: Seite öffnen, Schriften vom Netz fernhalten, Fehler sammeln, Tour überspringen
// Fester Testgarten (drei Beete, Apfel und Zwetschge, Ulm): Stand des Startgartens bis 21.12.2026. Der Vergleichsstand
// (vergleich-sued.json) und die Rechentests beruhen auf ihm; der Startgarten im Spiel darf sich davon unabhängig ändern.
// Mit { startgarten: true } öffnet ein Test den echten Startgarten.
const TESTGARTEN = require('./testgarten.json');
const open = async (page, opt = {}) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/ERR_FAILED|ERR_INTERNET_DISCONNECTED/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  if (!opt.startgarten) await page.addInitScript((g) => { window.__testGarten = g; }, TESTGARTEN);
  // Ohne Grafikkarte kostet das Zeichnen rund 120 ms je Bild: nur jedes 8. Bild malen, Spiel und Oberfläche laufen trotzdem in jedem Bild
  await page.addInitScript(() => { window.__testBild = 8; });
  if (!opt.stufen) await page.addInitScript(() => { window.__testAlles = true; }); // ohne Gärtner-Stufen: alles frei (12d-stufen.js, geprüft in stufen.spec.js)
  if (opt.before) await opt.before(page);
  await page.goto(opt.path || 'index.html');
  await page.waitForFunction(() => window.__api && window.__st);
  // die Startfrage kommt in den Tests sofort (99-start.js): warten, bis sie da ist, statt eine feste Zeit
  if (!opt.keepTour) { await page.waitForFunction(() => window.__st.tour !== 0 || !document.querySelector('#tour').hidden, null, { timeout: 1500 }).catch(() => {}); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); }
  if (!opt.keepTour) await page.evaluate((cozy) => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) { s.click(); if (!cozy) window.__api.uiMode('plan'); } }, opt.stufe === 'cozy'); // Überspringen führt zu „Gärtnern“; die Tests beginnen in „Planen“
  // die Gießfrage kommt im Spiel beim ersten trockenen Tag; in den Tests nur, wo sie geprüft wird
  // ebenso die einmaligen Hinweise für neue Spiele (85z-einmal.js, geprüft in etappe-x.spec.js)
  await page.evaluate((lass) => { window.__st.speed = 0; window.__st.wAsk = 1; if (!lass) delete window.__st.gloss.x_neu; }, !!opt.keepTour);
  // Das Blatt ist beim Start zu. Die meisten Tests arbeiten darin, also gleich öffnen; mit { blatt: false } bleibt es zu
  if (!opt.keepTour && opt.blatt !== false && (page.viewportSize() || {}).width > 820) await page.evaluate(() => { if (window.__st.sheetMin === 1) window.__api.tx((o) => o.setSheet(0)); });
  return errors;
};
// Oberfläche v2 (21.12.): Bereiche der Seitenleiste, Menüs und Ansicht. Tests gehen denselben Weg wie die Spielenden.
// heute, garten, buecher, zeit; ein zweiter Tipp schließt das Blatt, deshalb nur tippen, wenn der Bereich noch nicht offen ist
const reiter = async (page, k) => { if (!(await page.evaluate((q) => window.__st.sheetMin !== 1 && window.__st.lvl === 'garden' && document.querySelector('.sideTabs [data-st=' + q + ']').getAttribute('aria-selected') === 'true', k))) await page.click('.sideTabs [data-st=' + k + ']'); };
const menue = async (page, k) => { await page.click('#infoBtn'); await page.click('#dlg [data-sm=' + k + ']'); }; // „⋯“: chrEdit, darst, autoW, info …
const bauen = async (page, titel) => { await reiter(page, 'garten'); await page.click('#secPlant [data-act=bauen]'); await page.locator('#dlg .tourPick button', { has: page.locator('b', { hasText: titel }) }).first().click(); };
const ansicht = async (page) => { if (!(await page.locator('#czNav2').isVisible())) await page.click('#czViewTog'); }; // Folgen, Klang, Abend
// Stufe wechseln: Auf dem Schirm steht der eine Modus-Knopf (Durchschalten geprüft in handy.spec.js); hier direkt zur gewünschten Stufe
const stufe = async (page, m) => { const b = page.locator('#modeSeg [data-m=' + m + ']'); if (await b.isVisible()) await b.click(); else await b.evaluate((e) => e.click()); };
// „Rückgängig“ in der Meldung: direkt auslösen, weil die Meldung auf langsamen Rechnern schon ausgeblendet ist, bis der Klick ankommt
const rueckgaengig = (page) => page.evaluate(() => document.querySelector('#toast button').click());
// Wege abkürzen: die Figur steht einen halben Meter vor dem Ziel und geht nur den Rest; bis fn etwas liefert
const naeher = (page) => page.evaluate(() => window.__api.tx((o) => { const F = o.FIG, n = F.path.length; if (!n || F.mow) return; const [x, z] = F.path[n - 1], [a, b] = n > 1 ? F.path[n - 2] : [F.x, F.z], d = Math.hypot(x - a, z - b); if (n === 1 && d < 0.6) return; const k = Math.min(1, 0.5 / (d || 1)); F.x = x + (a - x) * k; F.z = z + (b - z) * k; F.path = [[x, z]]; }));
const amZiel = async (page, fn, arg, ms = 90000) => { const t0 = Date.now(); for (;;) { if (await page.evaluate(fn, arg)) return; if (Date.now() - t0 > ms) throw new Error('Figur kommt nicht an: ' + fn); await naeher(page); await page.waitForTimeout(100); } };
// Tempo: die Knöpfe stehen im Bereich „Zeit“ des Blatts
const tempo = async (page, sel, opt) => { await reiter(page, 'zeit'); await page.click('.tempo ' + sel, opt); };
const panelText = (page) => page.evaluate(() => document.querySelector('#secPlant').innerText);
module.exports = { open, panelText, reiter, menue, bauen, ansicht, stufe, tempo, rueckgaengig, amZiel };
