// Gemeinsame Schritte: Seite öffnen, Schriften vom Netz fernhalten, Fehler sammeln, Tour überspringen
// Fester Testgarten (drei Beete, Apfel und Zwetschge, Ulm): Stand des Startgartens bis 21.12.2026. Der Vergleichsstand
// (vergleich-sued.json) und die Rechentests beruhen auf ihm; der Startgarten im Spiel darf sich davon unabhängig ändern.
// Mit { startgarten: true } öffnet ein Test den echten Startgarten.
const TESTGARTEN = require('./testgarten.json');
const ohneGrafik = require('./ohne-grafik');
const open = async (page, opt = {}) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|ERR_INTERNET_DISCONNECTED/.test(m.text())) errors.push(m.text()); });
  if (!opt.startgarten) await page.addInitScript((g) => { window.__testGarten = g; }, TESTGARTEN);
  // Ohne Grafikkarte kostet das Zeichnen rund 120 ms je Bild: nur jedes 8. Bild malen, Spiel und Oberfläche laufen trotzdem in jedem Bild
  await page.addInitScript(() => { window.__testBild = 8; });
  if (!opt.grafik && !process.env.GRAFIK) await page.addInitScript(ohneGrafik); // Attrappe statt Zeichnen; { grafik: true } für Tests, die Bilder prüfen
  if (!opt.stufen) await page.addInitScript(() => { window.__testAlles = true; }); // ohne Gärtner-Stufen: alles frei (12d-stufen.js, geprüft in stufen.spec.js)
  // { raffer: 4 }: Spieluhr und Zeitgeber laufen viermal so schnell, für Wege und Arbeiten der Figur und Meldungen, die sich anstellen. Klicks und CSS bleiben in echter Zeit
  if (opt.raffer) await page.addInitScript((n) => {
    const P = performance, jetzt = P.now.bind(P), w = window, raf = w.requestAnimationFrame.bind(w), to = w.setTimeout.bind(w), iv = w.setInterval.bind(w);
    P.now = () => jetzt() * n; w.requestAnimationFrame = (f) => raf((t) => f(t * n)); w.setTimeout = (f, ms, ...a) => to(f, (ms || 0) / n, ...a); w.setInterval = (f, ms, ...a) => iv(f, (ms || 0) / n, ...a);
  }, opt.raffer);
  if (opt.before) await opt.before(page);
  await page.goto(opt.path || 'index.html');
  await page.waitForFunction(() => window.__api && window.__st);
  // die Startfrage kommt in den Tests sofort (99-start.js): warten, bis sie da ist, statt eine feste Zeit
  if (!opt.keepTour) { await page.waitForFunction(() => window.__st.tour !== 0 || !document.querySelector('#tour').hidden, null, { timeout: 1500 }).catch(() => {}); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); }
  if (!opt.keepTour) await page.evaluate((cozy) => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) { s.click(); if (!cozy) window.__api.uiMode('plan'); } }, opt.stufe === 'cozy'); // Überspringen führt zu „Gärtnern“; die Tests beginnen in „Planen“
  // die Gießfrage kommt im Spiel beim ersten trockenen Tag; in den Tests nur, wo sie geprüft wird
  // ebenso die einmaligen Hinweise für neue Spiele (85z-einmal.js, geprüft in oberflaeche.spec.js)
  await page.evaluate((lass) => { window.__st.speed = 0; window.__st.wAsk = 1; if (!lass) delete window.__st.gloss.x_neu; }, !!opt.keepTour);
  // Das Blatt ist beim Start zu. Die meisten Tests arbeiten darin, also gleich öffnen; mit { blatt: false } bleibt es zu
  if (!opt.keepTour && opt.blatt !== false && (page.viewportSize() || {}).width > 820) await page.evaluate(() => { if (window.__st.sheetMin === 1) window.__api.tx((o) => o.setSheet(0)); });
  return errors;
};
// Oberfläche v2 (21.12.): Bereiche der Seitenleiste, Menüs und Ansicht. Tests gehen denselben Weg wie die Spielenden.
// heute, garten, buecher, zeit; ein zweiter Tipp schließt das Blatt, deshalb nur tippen, wenn der Bereich noch nicht offen ist
const reiter = async (page, k) => { if (!(await page.evaluate((q) => window.__st.sheetMin !== 1 && window.__st.lvl === 'garden' && document.querySelector('.sideTabs [data-st=' + q + ']').getAttribute('aria-selected') === 'true', k))) await page.click('.sideTabs [data-st=' + k + ']'); };
const menue = async (page, k) => { await page.click('#infoBtn'); await page.click('#dlg [data-sm=' + k + ']'); }; // „⋯“: chrEdit, darst, autoW, info …
const bauen = async (page, titel) => { await reiter(page, 'garten'); await page.click('#secPlant [data-act=bauen]'); await page.locator('#secPlant .tourPick button', { has: page.locator('b', { hasText: titel }) }).first().click(); };
const ansicht = async (page) => { if (!(await page.locator('#czNav2').isVisible())) await page.click('#czViewTog'); }; // Folgen, Klang, Abend
// Stufe wechseln: Auf dem Schirm steht der eine Modus-Knopf (Durchschalten geprüft in handy.spec.js); hier direkt zur gewünschten Stufe
const stufe = async (page, m) => { const b = page.locator('#modeSeg [data-m=' + m + ']'); if (await b.isVisible()) await b.click(); else await b.evaluate((e) => e.click()); };
// „Rückgängig“ in der Meldung: direkt auslösen, weil die Meldung auf langsamen Rechnern schon ausgeblendet ist, bis der Klick ankommt
const rueckgaengig = (page) => page.evaluate(() => document.querySelector('#toast button').click());
// Wege abkürzen: die Figur steht einen halben Meter vor dem Ziel und geht nur den Rest; bis fn etwas liefert
const naeher = (page) => page.evaluate(() => window.__api.tx((o) => { const F = o.FIG, n = F.path.length; if (!n || F.mow) return; const [x, z] = F.path[n - 1], [a, b] = n > 1 ? F.path[n - 2] : [F.x, F.z], d = Math.hypot(x - a, z - b); if (n === 1 && d < 0.6) return; const k = Math.min(1, 0.5 / (d || 1)); F.x = x + (a - x) * k; F.z = z + (b - z) * k; F.path = [[x, z]]; }));
const amZiel = async (page, fn, arg, ms = 90000) => { const t0 = Date.now(); for (;;) { if (await page.evaluate(fn, arg)) return; if (Date.now() - t0 > ms) throw new Error('Figur kommt nicht an: ' + fn); await naeher(page); await page.waitForTimeout(100); } };
// Tempo: die Knöpfe stehen im Bereich „Zeit“ des Blatts
const tempo = async (page, sel, opt) => {
  const m = { '[data-s="0"]': '#tempoBtn [data-t="0"]', '[data-s="0.05"]': '#tempoBtn [data-t="1"]', '[data-s="1"]': '#tempoBtn [data-t="2"]' }[sel];
  if (m) { await page.click(m, opt); return; }
  await reiter(page, 'zeit'); await page.click('.tempo ' + sel, opt);
};
// Statt fester Wartezeit: bis das Spiel den letzten Befehl gezeigt hat. Mindestens vier Bilder, dann stehen Kamera, Blatt und Einblendungen still
const ruhe = (page) => page.evaluate(() => new Promise((fertig) => {
  const t0 = Date.now(); let alt = '', still = 0;
  const bild = () => {
    const s = window.__st || {}, b = window.__api && window.__api.bedXY && s.lvl === 'garden' ? window.__api.bedXY(0) : {}, lage = [s.az, s.el, s.ppm, s.tx, s.ty, s.tz, b.x, b.y].join(), faehrt = document.getAnimations().some((a) => a.playState === 'running' && isFinite(a.effect.getComputedTiming().endTime));
    still = lage === alt && !faehrt ? still + 1 : 0; alt = lage; if (still >= 4 || Date.now() - t0 > 1500) fertig(); else requestAnimationFrame(bild);
  }; requestAnimationFrame(bild);
}));
// Neues Spiel wie ein Mensch: „Gärtnern“ und ein Garten ('fresh' selbst anlegen, 'take' übernehmen). Das Tutorial läuft
const startCozy = async (page, how = 'take', opt = {}) => {
  const errors = await open(page, Object.assign({ keepTour: true }, opt));
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=' + how + ']');
  await ruhe(page); return errors;
};
// dasselbe ohne Tutorial, ohne Gießfrage, die Figur arbeitet nicht von selbst
const startTake = async (page, opt) => {
  const errors = await startCozy(page, 'take', opt);
  await page.evaluate(() => { window.__st.wAsk = 1; window.__st.chrAuto = false; if (document.querySelector('#coachX')) document.querySelector('#coachX').click(); });
  return errors;
};
// Region wählen, bevor die Seite lädt
const inRegion = (page, k) => page.addInitScript((r) => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: r, st: {} })); localStorage.setItem('wachstum-intro-' + r, '1'); }, k);
// „Gärtnern“ in einem offenen Garten: cozy setzt Tag und anderes und schließt Fenster, gaertnern hält dazu die Figur an, openCozy öffnet die Seite gleich so
const cozy = async (page, pre) => {
  await page.evaluate((pre) => { if (pre) Object.assign(window.__st, pre); window.__api.uiMode('cozy'); }, pre || null);
  await ruhe(page);
  if (await page.locator('#dlg[open]').count()) await page.click('#dlg [data-x=close]');
};
const gaertnern = async (page, day) => { await page.evaluate((d) => { if (d) window.__st.day = d; window.__st.chrAuto = 0; window.__api.uiMode('cozy'); }, day); await ruhe(page); };
const openCozy = async (page, opt) => { const e = await open(page, opt); await page.evaluate(() => window.__api.uiMode('cozy')); await ruhe(page); return e; };
// das allererste Spiel: leerer Speicher, eigener Garten, das Tutorial läuft
const frisch = (page) => page.addInitScript(() => { if (sessionStorage.getItem('e2neu')) return; sessionStorage.setItem('e2neu', '1'); try { localStorage.clear(); } catch (e) { /* egal */ } });
const mitAnleitung = async (page, opt) => { const e = await startCozy(page, 'fresh', Object.assign({ before: frisch }, opt)); await page.evaluate(() => { window.__st.wAsk = 1; }); return e; };
const tapAt = async (page, x, z, y) => { const xy = await page.evaluate(([x, z, y]) => window.__api.xyOf(x, z, y), [x, z, y]); await page.mouse.click(xy.x, xy.y); };
// auf ein Ding im Garten tippen, bis sein Menü den Text zeigt; ein paar Punkte daneben, falls gerade ein Tier davorsteht
const tapFor = async (page, x, z, y, txt) => { const m = page.locator('#objMenu'); for (let i = 0; i < 6; i++) { await tapAt(page, x + (i % 3) * 0.12, z - (i % 3) * 0.1, y); await page.waitForTimeout(i < 3 ? 250 : 600); if (await m.isVisible() && (await m.innerText().catch(() => '')).includes(txt)) return; } };
const panelText = (page) => page.evaluate(() => document.querySelector('#secPlant').innerText);
// Modus über das Fenster hinter dem Modus-Knopf wählen, wie von Hand
const modus = async (page, m) => { await page.locator('#modeBtn').click(); await page.locator('.mdB[data-md=' + m + ']').click(); };
module.exports = { modus, open, panelText, reiter, menue, bauen, ansicht, stufe, tempo, rueckgaengig, amZiel, ruhe, startCozy, startTake, inRegion, tapAt, tapFor, cozy, gaertnern, openCozy, frisch, mitAnleitung };
