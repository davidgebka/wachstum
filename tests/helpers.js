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
  if (opt.before) await opt.before(page);
  await page.goto(opt.path || 'index.html');
  await page.waitForFunction(() => window.__api && window.__st);
  if (!opt.keepTour) await page.waitForTimeout(1100);
  if (!opt.keepTour) await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); });
  // die Gießfrage kommt im Spiel beim ersten trockenen Tag; in den Tests nur, wo sie geprüft wird
  await page.evaluate(() => { window.__st.speed = 0; window.__st.wAsk = 1; });
  return errors;
};
// Oberfläche v2 (21.12.): Bereiche der Seitenleiste, Menüs und Ansicht. Tests gehen denselben Weg wie die Spielenden.
const reiter = (page, k) => page.click('.sideTabs [data-st=' + k + ']'); // heute, garten, buecher, zeit
const menue = async (page, k) => { await page.click('#infoBtn'); await page.click('#dlg [data-sm=' + k + ']'); }; // „⋯“: chrEdit, darst, autoW, info …
const bauen = async (page, titel) => { await reiter(page, 'garten'); await page.click('#secPlant [data-act=bauen]'); await page.locator('#dlg .tourPick button', { has: page.locator('b', { hasText: titel }) }).first().click(); };
const ansicht = async (page) => { if (!(await page.locator('#czNav2').isVisible())) await page.click('#czViewTog'); }; // Folgen, Klang, Abend
// Stufe wechseln; im Zuschauen-Modus ist die Leiste weg, dort schaltet #watchPill
const stufe = async (page, m) => { if (await page.locator('#watchPill').isVisible()) { if (m !== 'watch') await page.click('#watchPill [data-wm=' + m + ']'); } else await page.click('#modeSeg [data-m=' + m + ']'); };
// „Rückgängig“ in der Meldung: direkt auslösen, weil die Meldung auf langsamen Rechnern schon ausgeblendet ist, bis der Klick ankommt
const rueckgaengig = (page) => page.evaluate(() => document.querySelector('#toast button').click());
const panelText = (page) => page.evaluate(() => document.querySelector('#secPlant').innerText);
module.exports = { open, panelText, reiter, menue, bauen, ansicht, stufe, rueckgaengig };
