const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

// Die Liste „Bauen“ (85k-mehr.js, 85j2-baubild.js): in jeder Region und auf jeder Stufe hat jeder Eintrag ein eigenes Bild, jede Gruppe ein Zeichen
test('Bauen: jeder Eintrag hat in jeder Region ein Bild, kein Dekoteil nur den allgemeinen Topf', () => {
  for (const region of REGIONEN) for (const stufen of [false, true]) {
    const r = rechner({ region, stufen }).jetzt((s) => window.__E(s), `(() => { const topf = dekoIcon('?', '#111111', '#222222');
      return { ohne: bauenItems().flatMap(([g, L]) => L.filter((q) => !/<svg|<canvas/.test(q[4] || '')).map((q) => g + ': ' + q[0])), leer: Object.keys(BAUBILD).filter((k) => bauBild(k).length < 90 || /undefined|NaN/.test(bauBild(k))),
        topf: Object.keys(DEKO_KAT).filter((k) => k !== 'kuebel' && dekoIcon(k, '#111111', '#222222') === topf) }; })()`);
    expect(r, region).toEqual({ ohne: [], leer: [], topf: [] });
  }
});

// Spieletest 4, Punkt 81: Schnellsuche für alles
test('Suche: jeder Eintrag aus Bauen und Menü ist in jeder Region zu finden', () => {
  for (const region of REGIONEN) {
    const r = rechner({ region }), fehlt = r.jetzt((s) => window.__E(s), `(() => { const L = sucheListe(), T = L.map((e) => e.t), such = (t) => suTreffer(L, t).flatMap((g) => g[0] ? [] : g[1]).map((e) => e.t);
      const soll = bauenItems().filter(([g]) => g !== 'Gibt es hier nicht').concat(smItems().map(([g, x]) => [g, x.map((y) => [y[1]])])).flatMap(([, x]) => x.map((y) => y[0].replace(' · Neu!', '')));
      return soll.filter((t) => !T.includes(t) || !such(t).slice(0, 5).includes(t)); })()`);
    expect(fehlt, region).toEqual([]);
  }
});

test('Suche: Tippfehler, Wortteile, Umlaute und verwandte Wörter', () => {
  const r = rechner({ region: 'sued' }), T = (q) => JSON.parse(r.jetzt((s) => window.__E(s), `JSON.stringify(suTreffer(sucheListe(), ${JSON.stringify(q)}))`));
  const erste = (q, n = 3) => T(q).flatMap((g) => g[1]).slice(0, n).map((e) => e.t).join(' | ');
  for (const w of ['scheune', 'Gartenhaus', 'laube', 'schupen']) expect(erste(w)).toContain('Schuppen');
  for (const w of ['fruehbeet', 'frühbeet', 'fruhbeet', 'gewächshaus', 'gewaechshuas']) expect(erste(w)).toContain('Frühbeet');
  expect(erste('datnschutz', 1)).toBe('Datenschutz & Quellen'); expect(erste('frisur', 1)).toBe('Figur anpassen'); expect(erste('ligurien', 1)).toBe('Ligurien');
  expect(erste('gemüsebeet', 6)).toContain('Gemüsebeet');
  const nichts = T('qwxzv'); expect(nichts[0][0]).toContain('Nichts'); expect(nichts[0][1]).toHaveLength(3);
});

// Spieletest 7, Punkt 98: so, wie man es sagt. Links die Eingabe, rechts einer der ersten drei Treffer
test('Suche: Tätigkeiten gelten als gleich, das Hauptwort zählt', () => {
  const r = rechner({ region: 'sued' }), falsch = JSON.parse(r.jetzt((s) => window.__E(s), `JSON.stringify(${JSON.stringify([['Beet bauen', 'Neues Beet anlegen'], ['neues Beet bauen', 'Neues Beet anlegen'], ['Pfad', 'Weg anlegen'], ['Weg', 'Weg anlegen'], ['Beet hinzufügen', 'Neues Beet anlegen'], ['Beet erstellen', 'Neues Beet anlegen'], ['mehr Beete', 'Neues Beet anlegen'], ['Baum setzen', 'Obstbaum pflanzen'], ['Bäume fällen', 'fällen'], ['Haus umbauen', 'Schuppen gestalten'], ['Schuppen ändern', 'Schuppen gestalten'], ['Hund kaufen', 'Tiere'], ['Zaun bauen', 'Hecke'], ['Bank aufstellen', 'Holzbank'], ['Blumen pflanzen', 'Ringelblume'], ['Beet versetzen', 'verschieben'], ['Baum umsetzen', 'verschieben']])}.map(([q, z]) => { const G = suTreffer(sucheListe(), q); return [q, z, G[0][0], G.flatMap((g) => g[1]).slice(0, 3).map((e) => e.t).join(' | ')]; }).filter(([q, z, k, t]) => k || !t.includes(z)))`));
  expect(falsch).toEqual([]);
});

test('Suche: Gesperrtes nennt die Stufe, die es freischaltet', () => {
  const r = rechner({ speicher: { 'wachstum-profil': JSON.stringify({ v: 1, reg: 'sued', st: {}, stufen: true, unlocks: { allFree: false, items: {} } }) } });
  const zu = r.jetzt(() => window.__E("sucheListe().filter((e) => e.zu).map((e) => e.zu)"));
  expect(zu.length).toBeGreaterThan(5); expect(zu.some((t) => /^Ab Stufe \S/.test(t))).toBe(true);
});

test('Strg+Z nimmt den letzten Schritt zurück, in einem offenen Fenster nicht', async ({ page }) => {
  await open(page); const beete = () => page.evaluate(() => window.__api.tx((o) => o.BEDS.length)), vor = await beete();
  await page.evaluate(() => window.__api.tx((o) => o.ACT.delBed({ dataset: { id: o.BEDS[0].id, sure: '1' } }))); expect(await beete()).toBe(vor - 1);
  await page.keyboard.press('Control+k'); await page.evaluate(() => document.activeElement.blur()); await page.keyboard.press('Control+z'); expect(await beete()).toBe(vor - 1);
  await page.keyboard.press('Escape'); await page.keyboard.press('Control+z'); await expect.poll(beete).toBe(vor);
});

test('Suche: Strg+K, Pfeile, Enter, Esc und Zuletzt benutzt', async ({ page }) => {
  await open(page); const ein = page.locator('#suIn');
  await page.keyboard.press('Control+k'); await expect(ein).toBeFocused();
  await page.keyboard.press('Escape'); await expect(ein).toBeHidden();
  await page.click('#suchBtn'); await ein.fill('schuppen'); await expect(page.locator('.suR').first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown'); await expect(page.locator('.suR').nth(1)).toHaveAttribute('aria-selected', 'true');
  await ein.fill('datenschutz'); await page.keyboard.press('Enter'); await expect(page.locator('#dlgT')).toContainText('Datenschutz'); await expect(page.locator('#dlg')).not.toHaveClass(/suche/);
  await page.keyboard.press('Escape'); await page.keyboard.press('Control+k'); await expect(page.locator('.suR').first()).toContainText('Datenschutz');
  // weitreichende Handlungen fragen weiter nach
  await ein.fill('neuen garten anfangen'); await page.keyboard.press('Enter'); await expect(page.locator('#dlg')).toBeVisible(); await expect(page.locator('#dlg .btnrow button').first()).toBeVisible();
});
test('Suche: geschlossen eine kleine Lupe mit Tastenhinweis, offen ein Feld an derselben Stelle', async ({ page }) => {
  // Feld und X stehen in einer Reihe: gleiche Höhe, gleiche Oberkante, nicht übereinander, mit Luft zum Fensterrand
  const reihe = async () => { const D = await page.locator('#dlg').boundingBox(), I = await page.locator('#suIn').boundingBox(), X = await page.locator('#dlg .dlgX').boundingBox();
    expect(Math.round(I.y), 'Feld und X oben bündig').toBe(Math.round(X.y)); expect(Math.round(I.height)).toBe(Math.round(X.height));
    expect(X.x - (I.x + I.width), 'Abstand Feld–X').toBeGreaterThanOrEqual(6); expect(I.y - D.y, 'Luft über dem Feld').toBeGreaterThanOrEqual(4); return I; };
  await page.setViewportSize({ width: 1440, height: 900 }); await open(page, { blatt: false, stufe: 'cozy' }); const feld = page.locator('#suchBtn'), A = await feld.boundingBox();
  expect(A.width).toBe(44); await feld.hover(); await expect(page.locator('#tipp')).toContainText(/Strg\+K|⌘K/);
  // kein Zwischenbild oben links: beim showModal stehen Form und Lage schon fest
  await page.evaluate(() => { const o = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = function () { window.__beiOeffnen = [this.className, this.style.getPropertyValue('--sx')]; return o.call(this); }; });
  await feld.click(); expect(await page.evaluate(() => window.__beiOeffnen)).toEqual(['suche', Math.round(A.x) + 'px']);
  const B = await reihe(); expect([B.x - 8, B.y].map(Math.round)).toEqual([A.x, A.y].map(Math.round));
  await page.keyboard.type('pause'); await expect(page.locator('.suR').first()).toContainText('Pause'); await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 }); expect((await feld.boundingBox()).width).toBe(44);
  await page.evaluate(() => document.querySelector('#dlg').close()); await page.locator('#suchBtn').click(); await reihe(); await page.evaluate(() => document.querySelector('#dlg').close());
});
