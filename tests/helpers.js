// Gemeinsame Schritte: Seite öffnen, Schriften vom Netz fernhalten, Fehler sammeln, Tour überspringen
const open = async (page, opt = {}) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/ERR_FAILED|ERR_INTERNET_DISCONNECTED/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  if (opt.before) await opt.before(page);
  await page.goto(opt.path || 'index.html');
  await page.waitForFunction(() => window.__api && window.__st);
  if (!opt.keepTour) await page.waitForTimeout(1100);
  if (!opt.keepTour) await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); });
  // die Gießfrage kommt im Spiel beim ersten trockenen Tag; in den Tests nur, wo sie geprüft wird
  await page.evaluate(() => { window.__st.speed = 0; window.__st.wAsk = 1; });
  return errors;
};
const panelText = (page) => page.evaluate(() => document.querySelector('#secPlant').innerText);
module.exports = { open, panelText };
