// Spielbarkeit am Handy und im Tutorial (v0.43): Fehler, die beim großen Durchspielen aufgefallen sind.
const { test, expect } = require('@playwright/test');
const { open, stufe, modus, ruhe } = require('./helpers');
test.use({ viewport: { width: 393, height: 727 }, hasTouch: true, isMobile: true });

test('Handy: der Modus-Knopf öffnet die Auswahl der vier Modi und bleibt überall an derselben Stelle; quer bleibt Platz für den Inhalt', async ({ page }) => {
  const errors = await open(page, { raffer: 4 }), ort = async () => { const b = await page.locator('#modeBtn').boundingBox(); return [Math.round(b.x), Math.round(b.y)]; };
  await expect(page.locator('#modeSeg')).toBeHidden(); const jetzt = () => page.evaluate(() => window.__api.stufe());
  const start = await ort();
  for (const zu of [0, 1]) for (const m of ['watch', 'hilf', 'cozy', 'plan']) {
    await modus(page, m); await expect.poll(jetzt).toBe(m);
    if (zu && m === 'cozy') await page.tap('#tHeute'); // auch mit offenem Blatt
    expect(await ort(), m + zu).toEqual(start);
  }
  // jeder Modus sagt in einem Satz, wer was macht; der jetzige ist markiert, Schließen ändert nichts
  await page.tap('#modeBtn'); await expect(page.locator('.mdB small')).toHaveCount(4); await expect(page.locator('.mdB[aria-current]')).toHaveAttribute('data-md', 'plan'); await page.keyboard.press('Escape'); expect(await jetzt()).toBe('plan');
  // Wetter und Datum oben dürfen den Garten nicht verschieben
  const mitte = (d) => page.evaluate((t) => { window.__st.day = t; window.__api.tx((o) => o.refresh(true)); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { const p = window.__api.xyOf(0, 0); r([Math.round(p.x), Math.round(p.y)]); }))); }, d);
  let m0; await expect.poll(async () => { const m = await mitte(20), g = String(m) === String(m0); m0 = m; return g; }, { intervals: [500] }).toBe(true); // die Kamera ist angekommen
  for (const d of [100, 171, 262, 340]) expect(await mitte(d), 'Tag ' + d).toEqual(m0);
  await page.setViewportSize({ width: 800, height: 360 }); await expect(page.locator('#secPlant')).toBeHidden(); await page.tap('#tGarten');
  await expect.poll(() => page.evaluate(() => document.querySelector('#secPlant').clientHeight)).toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test('Karte: ein Tipp daneben schließt eine Information, eine Frage bleibt stehen', async ({ page }) => {
  const errors = await open(page), karte = (h) => page.evaluate((x) => window.__api.tx((o) => o.karte(x)), h);
  await karte('<h2 id="awayT">Info</h2>'); await expect(page.locator('#away')).toBeVisible();
  await page.touchscreen.tap(200, 700); await expect(page.locator('#away')).toBeHidden();
  await karte('<h2 id="awayT">Frage</h2><button data-w="self">Ja</button>');
  await page.touchscreen.tap(200, 700); await page.waitForTimeout(200); await expect(page.locator('#away')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Tutorial: auch eine mehrjährige Pflanze zählt als gesät, danach zeigt es auf „Gießen“', async ({ page }) => {
  const errors = await open(page, { raffer: 4, keepTour: true });
  await page.locator('#tour [data-m=cozy]').tap(); await page.locator('#tour [data-g]').first().tap();
  await page.locator('.bedLbl.kennZeig').tap(); await page.locator('[data-act=czPick].kennZeig').tap();
  if (!(await page.locator('.pk[data-ch=t]').count())) await page.locator('#seedSheet button', { hasText: 'Alle' }).tap();
  await page.locator('.pk[data-ch=t]').first().tap(); // Thymian
  // Etappe X (X2): erst darf man der Figur zusehen, dann kommt das Wetter und danach das Gießen an einem trockenen Tag
  await expect(page.locator('#coach')).toContainText('Gut so!'); await page.locator('#coachOk').tap();
  await expect(page.locator('#coach')).toContainText('2 von 5', { timeout: 20000 }); await page.locator('#coachOk').tap();
  await expect(page.locator('#coach')).toContainText('3 von 5', { timeout: 60000 });
  await page.locator('.bedLbl.kennZeig').tap(); await expect(page.locator('#secPlant .czAct[data-t=water]')).toHaveClass(/kennZeig/);
  expect(errors).toEqual([]);
});

test('Platzwahl: Vorschlag liegt da, Griff ändert die Größe, Ziehen verschiebt, ein Tipp in die grüne Fläche findet immer Platz', async ({ page }) => {
  const errors = await open(page), pick = () => page.evaluate(() => window.__api.tx((o) => o.treePlace() && o.treePlace().pick)), zug = async (x, y, dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up(); };
  const ruhig = async () => { let a; await expect.poll(async () => { const b = JSON.stringify(await page.locator('.griff').first().boundingBox()), g = a === b; a = b; return g; }, { intervals: [400] }).toBe(true); };
  await page.evaluate(() => window.__api.tx((o) => o.nutzPlaceStart('huhn'))); await expect(page.locator('#placeGo')).toBeVisible(); await ruhig();
  const p0 = await pick(); let fl = p0.b * p0.t;
  for (const i of [0, 1, 2, 3]) { // mindestens eine Ecke hat Luft nach außen
    const q = await page.locator('.griff').nth(i).boundingBox(), m = await page.evaluate((p) => window.__api.xyOf(p.x, p.z), await pick()), x = q.x + 22, y = q.y + 22; await zug(x, y, (x - m.x) * 0.8, (y - m.y) * 0.8);
  }
  const p1 = await pick(); expect(p1.b * p1.t).toBeGreaterThan(fl + 0.5);
  // die Ecken nach innen ziehen: nie kleiner als erlaubt
  await ruhig(); const g = await page.locator('.griff').nth(2).boundingBox(), m = await page.evaluate((p) => window.__api.xyOf(p.x, p.z), p1); await zug(g.x + 22, g.y + 22, m.x - g.x - 22, m.y - g.y - 22);
  const p2 = await pick(); expect(p2.b * p2.t).toBeLessThan(p1.b * p1.t); expect(p2.b).toBeGreaterThanOrEqual(await page.evaluate(() => window.__api.tx((o) => o.NUTZ.huhn.mass[0])));
  // verschieben: jeder grüne Platz ist mit einem Tipp erreichbar, die Größe bleibt
  const fehl = await page.evaluate(() => window.__api.tx((o) => { const L = o.treePlace().liste; return L.filter((q, i) => i % 7 === 0 && !o.pzNahe(q.x, q.z)).length + (L.length ? 0 : 999); })); expect(fehl).toBe(0);
  await ruhig(); const m2 = await page.evaluate((p) => window.__api.xyOf(p.x, p.z), p2); await zug(m2.x, m2.y, 25, 12); const p3 = await pick(); expect([p3.b, p3.t]).toEqual([p2.b, p2.t]);
  await page.tap('#placeOff'); await expect(page.locator('#griffe')).toBeHidden(); expect(errors).toEqual([]);
});

test('Rangfolge: Menü deckt die Schublade ab, Meldung steht oben, feste Knöpfe und Sprechblase sind so lange weg', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }), r = (s) => page.locator(s).boundingBox();
  // eine Karte, die gerade offen ist, wartet hinter dem Menü und kommt danach wieder
  await page.evaluate(() => { document.querySelector('#awayIn').innerHTML = '<h2>Ein Vogel ist da</h2>'; const k = document.querySelector('#away'); if (!k.open) k.show(); window.__api.objOpen('shed'); window.__api.tx((o) => o.toast('Ziel erreicht: Test', null, null, 60000, true)); });
  await expect(page.locator('#objMenu')).toBeVisible(); await expect(page.locator('#toast')).toHaveClass(/on/);
  const m = await r('#objMenu'), a = await r('aside'), n = await r('#weltBtn');
  expect(m.y).toBeLessThanOrEqual(a.y + 2); expect(Math.abs(m.y + m.height - page.viewportSize().height)).toBeLessThan(3); expect([m.x, m.width]).toEqual([0, 393]);
  for (const s of ['#kurz', '#bubble', '#zentr', '#away']) await expect(page.locator(s)).toBeHidden();
  await expect.poll(async () => { const t = await r('#toast'); return t.y > n.y + n.height && t.y + t.height < m.y; }).toBe(true);
  await page.tap('#objMenu .omX[data-o=x]'); await expect(page.locator('.sideTabs')).toBeVisible(); await expect(page.locator('#away')).toBeVisible(); expect(errors).toEqual([]);
});
test('Oben am Handy: zwei Zeilen, Name mit Suche und Menü, darunter Tempo am Datum, Modus, Drehen und Ansicht; Tempo und Modus klappen nach unten auf', async ({ page }) => {
  const errors = await open(page, { raffer: 4, stufe: 'cozy' }), r = (s) => page.locator(s).boundingBox(), tempo = () => page.evaluate(() => window.__st.speed), ein = page.locator('#tempoEin'), feld = page.locator('#klapp'), wahl = async (i) => { await ein.tap(); await page.locator('#klapp [data-t="' + i + '"]').tap(); };
  const Z = [['#weltBtn', '#suchBtn', '#infoBtn'], ['#tempoEin', '#dateLine', '#modeBtn', '#czR', '#czViewTog']];
  const reihen = async (w, h) => { await page.setViewportSize({ width: w, height: h }); const B = []; for (const q of Z) B.push(await Promise.all(q.map(r)));
    for (const q of B) q.forEach((b, i) => { expect(Math.abs(b.y + b.height / 2 - q[0].y - q[0].height / 2), w + ' ' + i).toBeLessThan(3); expect(b.x + b.width).toBeLessThanOrEqual(w); if (i) expect(b.x, w + ' ' + i).toBeGreaterThanOrEqual(q[i - 1].x + q[i - 1].width); });
    expect(B[1][0].y).toBeGreaterThanOrEqual(B[0][0].y + B[0][0].height); expect(Math.abs(B[0][2].x - B[1][4].x)).toBeLessThan(2); expect(B[1][1].width).toBeLessThan(190); // das Datumsfeld ist so breit wie sein Text
    expect(await page.evaluate(() => [...document.querySelectorAll('#dateLine .dZ')].filter((e) => e.scrollWidth > e.clientWidth).length), w + ': Datum passt ganz hinein').toBe(0); };
  await reihen(360, 640); await reihen(393, 727); const t = await r('#tempoEin'); await expect(page.locator('#czHome')).toBeHidden();
  await expect(page.locator('#tempoBtn')).toBeHidden(); await expect(ein).toHaveClass(/steht/); const war = [];
  for (const q of [1, 2, 0]) { await wahl(q); war.push(await tempo()); await expect(ein).toHaveAttribute('data-n', String(q)); await expect(feld).toContainText(['Zeit angehalten', 'Zeit läuft', 'Zeit läuft schnell'][q]); } expect(war).toEqual([0.05, 1, 0]);
  // aufgeklappt: was gilt, ist markiert; ein Tipp daneben, noch einer auf den Knopf oder Esc schließt und ändert nichts
  await ein.tap(); await expect(feld.locator('[aria-current]')).toHaveText('Pause'); const f = await r('#klapp > div'); expect(f.y).toBeGreaterThanOrEqual(t.y + t.height); await page.touchscreen.tap(200, 600); await expect(feld).toBeHidden();
  await page.tap('#modeBtn'); await expect(feld.locator('.mdB')).toHaveCount(4); await expect(page.locator('#dlg')).toBeHidden(); await page.keyboard.press('Escape'); await expect(feld).toBeHidden(); expect(await page.evaluate(() => [window.__api.stufe(), window.__st.lvl, window.__st.speed])).toEqual(['cozy', 'garden', 0]);
  // auch beim Zuschauen bleibt die Zeit stehen, wenn man sie anhält
  await stufe(page, 'watch'); await expect.poll(tempo).toBe(0.05); await wahl(0); await page.waitForTimeout(4000); expect(await tempo()).toBe(0);
  await page.click('#czViewTog'); const az = () => page.evaluate(() => window.__st.az), a = await az(); await page.tap('#vLinks'); await expect.poll(az).not.toBe(a); await expect(page.locator('#vHaus')).toBeVisible(); expect(errors).toEqual([]);
});

// Spieletest 2 (v0.68)
test('Beet wählen, Zoomen, Pfeil zur Figur, Bank am Beet, Name aus der Bepflanzung', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  const st = () => page.evaluate(() => [window.__st.lvl, document.body.classList.contains('beetwahl')]);
  // Werkzeug: Tipp daneben ändert nichts, „Abbrechen“ beendet
  await page.evaluate(() => window.__api.objOpen('tonne')); await page.tap('#objMenu [data-o=water]'); await expect(page.locator('#placeBar')).toBeVisible(); await ruhe(page);
  await page.touchscreen.tap(12, 330); expect(await st()).toEqual(['garden', true]); await page.tap('#placeOff'); await expect(page.locator('#placeBar')).toBeHidden(); expect(await st()).toEqual(['garden', false]);
  // ganz nah heranzoomen bleibt im Garten; dabei verschwindet die Figur, der Pfeil holt sie ohne Folgen zurück
  await page.evaluate(() => { const c = document.querySelector('canvas'); for (let i = 0; i < 12; i++) c.dispatchEvent(new WheelEvent('wheel', { deltaY: -300, bubbles: true, cancelable: true })); }); await ruhe(page); expect((await st())[0]).toBe('garden');
  await page.evaluate(() => { const s = window.__st, f = window.__api.life().fig; s.follow = false; s.tx = f[0] + (f[0] > 0 ? -4 : 4); window.__api.render(); });
  await expect(page.locator('#figPfeil')).toBeVisible(); await page.tap('#figPfeil'); await expect(page.locator('#figPfeil')).toBeHidden(); expect(await page.evaluate(() => window.__st.follow)).toBe(false);
  // eine Bank dicht vor dem Beet gewinnt den Tipp, wo sie davor steht
  const bank = await page.evaluate(() => window.__api.tx((o) => { const G = o.GARD, b = G.beds[0]; for (let r = 0; r < 4; r++) for (let x = b.x + 1.5; x >= b.x - 1.5; x -= 0.25) /* von rechts: links steht manchmal der Nachbar am Zaun davor */ for (let z = b.z + 0.6; z <= b.z + 2; z += 0.1) if (window.__api.cmd('dekoAdd', 'holzbank', x, z, r)) return G.deko[G.deko.length - 1]; return null; }));
  const treffer = () => page.evaluate((d) => window.__api.tx((o) => { const [px, py] = o.proj(d.x, 0.42, d.z), h = o.hitAt(px, py); return h && [h.k, h.ref === d.id]; }), bank);
  await expect.poll(treffer).toEqual(['deko', true]);
  expect(errors).toEqual([]);
});

// Neue Aufteilung (v0.69)
test('Unten fünf Zeichen: ein Tipp öffnet das Blatt, derselbe oder ein Tipp in den Garten schließt es; Karte mit der nächsten Aufgabe, am Beet mit den Handgriffen', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }), blatt = page.locator('#secPlant'), karte = page.locator('#kurz');
  await page.evaluate(() => { window.__st.day = 180; window.__st.chrAuto = 0; window.__api.render(); });
  // Zeichen ohne Text, aber mit Namen für Vorleseprogramme
  const nav = await page.evaluate(() => [...document.querySelectorAll('.sideTabs button')].map((b) => { const r = b.getBoundingClientRect(), t = [...b.querySelectorAll('span')]; return [b.getAttribute('aria-label'), r.width >= 44 && r.height >= 44, t.every((q) => !q.offsetWidth)]; }));
  expect(nav).toEqual(['Aufgaben', 'Garten', 'Bauen und gestalten', 'Bücher', 'Zeit'].map((n) => [n, true, true]));
  await expect(blatt).toBeHidden(); await expect(karte.locator('.czGo')).toBeVisible(); await expect(karte.locator('.czGo svg')).toBeVisible(); await expect(karte.locator('.czGo')).toHaveAttribute('aria-label', /^[A-ZÄÖÜ]/);
  await page.tap('#tHeute'); await expect(blatt).toBeVisible(); await expect(karte).toBeHidden(); await page.tap('#tHeute'); await expect(blatt).toBeHidden();
  await page.tap('#tGarten'); await expect(page.locator('#secPlant .czBed').first()).toBeVisible(); await page.touchscreen.tap(12, 330); await expect(blatt).toBeHidden();
  await page.tap('#tBauen'); await expect(page.locator('#secPlant .bauDrawer h3')).toHaveText('Bauen & Gestalten'); await page.tap('#tBauen');
  // am Beet: Name, Handgriffe, „Mehr“ öffnet alles; „Aufgaben“ führt zurück in den Garten
  await page.evaluate(() => window.__api.focus(0)); await expect(karte.locator('.kzH b')).toBeVisible(); await expect(blatt).toBeHidden();
  const da = await karte.locator('.czAct').count(); expect(da).toBeGreaterThan(0); expect(da).toBeLessThanOrEqual(3);
  await karte.locator('.kzM').tap(); await expect(blatt).toBeVisible(); await page.tap('#tHeute'); expect(await page.evaluate(() => window.__st.lvl)).toBe('garden'); await expect(page.locator('#secPlant .czCard').first()).toBeVisible();
  expect(errors).toEqual([]);
});

// Rest der Oberfläche (v0.70)
test('Zuschauen erklärt nur, das Haus führt zum Anfang, Bestand hinter dem Namen, Haken im Figureneditor, Verpasstes unter „Aufgaben“', async ({ page }) => {
  const errors = await open(page, { raffer: 4 }), menue = page.locator('#objMenu'); await stufe(page, 'watch');
  const pick = () => page.evaluate(() => window.__st.pick.length), n0 = await pick();
  for (const h of ['beet', 'baum', 'obj']) {
    await page.evaluate((k) => window.__api.tx((o) => o.schauTipp(k === 'beet' ? { k: 'pflanze', ref: o.BEDS[0].cells[0] } : k === 'baum' ? { k, ref: o.GARD.trees[0].id } : { k, ref: { k: 'tonne' } })), h);
    await expect(menue.locator('.omHead b'), h).not.toBeEmpty(); await expect(menue.locator('p'), h).not.toBeEmpty(); await expect(menue.locator('.omB'), h).toHaveCount(0); // keine Handgriffe
    expect((await menue.boundingBox()).height, h).toBeLessThan(260);
  }
  expect(await pick()).toBe(n0); await page.tap('#objMenu .omX'); await stufe(page, 'cozy');
  // Haus: Werkzeug, Beet und Blatt sind danach weg
  await page.evaluate(() => window.__api.objOpen('tonne')); await page.tap('#objMenu [data-o=water]'); await expect(page.locator('#placeBar')).toBeVisible(); await page.evaluate(() => window.__api.focus(0)); await page.tap('#czViewTog'); await page.tap('#vHaus');
  await expect(page.locator('#placeBar')).toBeHidden(); await expect(page.locator('#secPlant')).toBeHidden(); expect(await page.evaluate(() => [window.__st.lvl, window.__st.sideTab])).toEqual(['garden', 'heute']);
  // Bestand
  await page.evaluate(() => { window.__st.pick.push({ y: window.__st.year, d: 1, b: 'I', k: 'T', kg: 1.2 }); }); await page.tap('#weltBtn'); await page.tap('#dlg [data-gt="garten"]'); await expect(page.locator('#dlg .best').first()).toContainText('1,2 kg'); await page.keyboard.press('Escape');
  // Figur: Titel, der Haken ist auch weiter unten zu sehen
  await page.evaluate(() => window.__api.tx((o) => o.ACT.chrEdit())); await page.evaluate(() => { document.querySelector('#dlgIn').scrollTop = 500; });
  await expect(page.locator('#dlg .dlgX')).toBeInViewport({ ratio: 0.9 }); await page.tap('#dlg .dlgX.ok'); await expect(page.locator('#dlg')).toBeHidden();
  await page.evaluate(() => window.__api.tx((o) => o.toast('Testmeldung'))); await page.tap('#tHeute'); await page.evaluate(() => window.__api.tx((o) => o.zettel({ i: 'dank', k: 'Dein Ziel', t: 'Danke', x: 'Ein Zettel', b: 'Ansehen' }))); await expect(page.locator('#zettel')).toBeVisible(); await page.tap('#zettel .ztX');
  await page.locator('[data-act=post].neu').tap(); await expect(page.locator('#dlg [data-brief]')).toContainText('Ein Zettel'); await expect(page.locator('.gem')).toContainText('Testmeldung');
  expect(errors).toEqual([]);
});
test('Planen: die Ansichten sagen den Zustand in Worten und zeigen ihn auf der Leiste', async ({ page }) => {
  const errors = await open(page); await stufe(page, 'plan');
  for (const [b, w] of [['#mHealth', /gesund|befallen/], ['#mWater', /Wasser|durstig/], ['#mSoil', /Stickstoff/]]) { await page.locator(b).tap(); await expect(page.locator('#legT b')).toHaveText(w); await expect(page.locator('#legR i')).toHaveCount(1); }
  expect(errors).toEqual([]);
});
