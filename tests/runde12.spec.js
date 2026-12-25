// Runde 12 (Roadmap Phase 0–4): Reihe säen, Zeit läuft nach Dialogen weiter, leiseres Summen, …
const { test, expect } = require('@playwright/test');
const { open, bauen, reiter, menue, rueckgaengig, tempo } = require('./helpers');
const { rechner } = require('./rechnen');

// Cozy mit dem übernommenen Garten (Mitte Mai, Beete bepflanzt, einiges erst geplant)
const startTake = async (page) => {
  const errors = await open(page, { keepTour: true });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=take]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__st.wAsk = 1; window.__st.chrAuto = false; if (document.querySelector('#coachX')) document.querySelector('#coachX').click(); });
  return errors;
};
const play = (page) => tempo(page, '[data-s="0.05"]');
const speed = (page) => page.evaluate(() => window.__st.speed);
// im Beet: der Tempo-Knopf oben wechselt reihum (der Bereich „Zeit“ führt zurück in den Garten)
// Tüten auf und zu; ist das Blatt nach dem Säen zu, führt „Mehr“ in der Kurzleiste zum Beet
const tueten = async (page) => { const b = page.locator('[data-act=czPick]').first(); if (!(await b.isVisible())) await page.click('#kurz [aria-label="Alles zum Beet"]'); await b.click(); };
const uhr = async (page, v) => { for (let i = 0; i < 3 && (await speed(page)) !== v; i++) await page.click('#tempoBtn'); expect(await speed(page)).toBe(v); };
// ein Feld wählen, auf dem nichts wächst, aber später etwas geplant ist
const plannedFree = (page) => page.evaluate(() => window.__api.tx((o) => { const d = Math.floor(window.__st.day); const c = o.cells.find((c) => !o.phaseOf(c, d) && c.plan.some((p) => p.a > d)); return c ? { k: c.k, b: c.b.n } : null; }));

test('Ganze Reihe sät auch dort, wo nur etwas geplant war, und meldet, was passiert ist; dann alle freien Felder im Beet', async ({ page }) => {
  const errors = await startTake(page);
  const f = await plannedFree(page);
  expect(f).toBeTruthy();
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await page.waitForTimeout(500);
  await page.click('[data-act=czPick]');
  const ch = await page.locator('.pk[data-ch]').first().getAttribute('data-ch');
  const tuete = await page.locator('.pk[data-ch]').first().innerText();
  await page.locator('.pk[data-ch]').first().click();
  await expect(page.locator('#brushBar')).toBeVisible();
  const hand = (await page.locator('#brushT').innerText()).match(/^Samentüte (.+?):/);
  expect(hand).toBeTruthy(); expect(tuete).toContain(hand[1]); // die gewählte Tüte ist in der Hand
  await page.click('#brushRow');
  const row = await page.evaluate((ch) => window.__api.tx((o) => { const d = Math.floor(window.__st.day), c0 = o.cells[window.__st.sel], b = c0.b, long = b.nx >= b.nz; return b.cells.filter((c) => (long ? c.j === c0.j : c.i === c0.i)).map((c) => { const p = o.phaseOf(c, d); return p ? p.k : '-'; }); }), ch);
  expect(row.includes('-')).toBe(false);
  // alle Felder der Reihe, die frei aussahen, tragen jetzt die gewählte Kultur
  expect(row.filter((k) => k === ch).length).toBeGreaterThan(2);
  await expect(page.locator('#toast')).toContainText('in der Reihe');
  await expect(page.locator('#toast')).toContainText('Rückgängig');
  expect(await page.evaluate(() => window.__st.goals.pinsel != null)).toBe(true);
  await rueckgaengig(page);
  await page.waitForTimeout(300);
  // alle freien Felder im Beet auf einmal
  await page.click('#brushAll');
  const free = await page.evaluate((b) => window.__api.tx((o) => { const d = Math.floor(window.__st.day); return o.BEDS[b].cells.filter((c) => !o.phaseOf(c, d)).length; }), f.b);
  expect(free).toBe(0);
  await expect(page.locator('#toast')).toContainText('im Beet');
  // noch einmal: nichts mehr frei, nichts ändert sich, und das wird gesagt
  const vorher = await page.evaluate(() => window.__api.modelData());
  await page.click('#brushRow');
  expect(await page.evaluate(() => window.__api.modelData())).toBe(vorher);
  await expect(page.locator('#toast')).toContainText('kein Feld mehr frei', { timeout: 12000 }); // wartet, bis „Rückgängig“ (6 s) ausgeblendet ist
  await page.click('#brushOff');
  await expect(page.locator('#brushBar')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Nach den Samentüten läuft die Zeit weiter; eine eigene Pause bleibt', async ({ page }) => {
  const errors = await startTake(page);
  const f = await plannedFree(page);
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await page.waitForTimeout(500);
  await uhr(page, 0.05);
  expect(await speed(page)).toBe(0.05);
  // Tüten öffnen hält an, Zuklappen lässt weiterlaufen
  await tueten(page);
  expect(await speed(page)).toBe(0);
  await tueten(page);
  await page.waitForTimeout(100);
  expect(await speed(page)).toBe(0.05);
  // säen: solange die Samentüte in der Hand ist, steht die Zeit; „Fertig“ lässt sie weiterlaufen
  await tueten(page);
  await page.locator('.pk[data-ch]').first().click();
  await page.waitForTimeout(100);
  expect(await speed(page)).toBe(0);
  await page.click('#brushOff');
  await page.waitForTimeout(100);
  expect(await speed(page)).toBe(0.05);
  // selbst auf Pause gestellt: bleibt Pause, und das ist zu sehen
  await uhr(page, 0);
  await tueten(page);
  await tueten(page);
  await page.waitForTimeout(100);
  expect(await speed(page)).toBe(0);
  await expect(page.locator('#tempoBtn')).toHaveAttribute('aria-label', /Tempo: Pause/);
  await uhr(page, 0.05);
  expect(await speed(page)).toBe(0.05);
  expect(errors).toEqual([]);
});

test('Gießfrage und Vorspulen: danach geht es im Tempo von vorher weiter', async ({ page }) => {
  const errors = await startTake(page);
  await play(page);
  await page.evaluate(() => { window.__st.wAsk = 0; for (let d = 140; d < 300; d++) { window.__api.czNewDay(d); if (window.__st.wAsk) break; } });
  await page.waitForSelector('#away [data-w=self]');
  expect(await speed(page)).toBe(0);
  await page.click('#away [data-w=auto]');
  await page.waitForTimeout(100);
  expect(await speed(page)).toBe(0.05);
  // Vorspulen und selbst anhalten: zurück zu „Spielen“
  await tempo(page, '[data-skip="1"]', { modifiers: ['Shift'] });
  expect(await speed(page)).toBe(6);
  // unter Last kann das Vorspulen schon von selbst angehalten haben (etwas Wichtiges kam); dann nicht neu starten
  await page.evaluate(() => { if (window.__api.skip()) document.querySelector('.tempo [data-skip="1"]').dispatchEvent(new MouseEvent('click', { shiftKey: true })); });
  expect(await speed(page)).toBe(0.05);
  expect(errors).toEqual([]);
});

test('Samentüten unten im Garten, Pflanzarten in der Leiste, deutlicher Weg zurück', async ({ page }) => {
  const errors = await startTake(page);
  const f = await plannedFree(page);
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await page.waitForTimeout(500);
  await expect(page.locator('#backG')).toBeVisible();
  await page.click('[data-act=czPick]');
  // die Tüten liegen in der Leiste über dem Garten, nicht im Panel
  await expect(page.locator('#seedSheet')).toBeVisible();
  expect(await page.locator('#seedSheet .pk').count()).toBeGreaterThan(2);
  expect(await page.locator('#secPlant .pk').count()).toBe(0);
  const sb = await page.locator('#seedSheet').boundingBox(), vp = page.viewportSize();
  expect(sb.y + sb.height).toBeLessThanOrEqual(vp.height);
  // Esc klappt die Tüten zu
  await page.keyboard.press('Escape');
  await expect(page.locator('#seedSheet')).toBeHidden();
  await page.click('[data-act=czPick]');
  await page.locator('#seedSheet .pk').first().click();
  await expect(page.locator('#seedSheet')).toBeHidden();
  for (const s of ['#brushRow', '#brushAll', '#brushOff']) await expect(page.locator(s)).toBeVisible();
  // Esc legt die Samentüte weg, noch einmal Esc führt zurück zum Garten
  await page.keyboard.press('Escape');
  await expect(page.locator('#brushBar')).toBeHidden();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.__st.lvl)).toBe('garden');
  await expect(page.locator('#backG')).toBeHidden();
  // der Knopf im Bild führt ebenso zurück
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await page.waitForTimeout(300);
  await page.click('#backG');
  expect(await page.evaluate(() => window.__st.lvl)).toBe('garden');
  expect(errors).toEqual([]);
});

test('Baum pflanzen: Obstart wählen, freie Plätze sehen, Platz antippen, Schatten prüfen, pflanzen', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 300; });
  await page.waitForTimeout(300);
  const n0 = await page.evaluate(() => window.__api.tx((o) => o.GARD.trees.length));
  await bauen(page, 'Obstbaum pflanzen');
  await page.click('#dlg [data-art=kirsche]');
  await page.click('#treeGo');
  await expect(page.locator('#placeBar')).toBeVisible();
  // ein Platz ohne Schatten auf Beete ist schon vorgeschlagen
  await expect(page.locator('#placeGo')).toBeVisible(); await expect(page.locator('#placeT')).toContainText('Kein Schatten');
  const spots = await page.evaluate(() => window.__api.treeSpots());
  expect(spots.length).toBeGreaterThan(3);
  // die Zeit steht, solange man den Platz sucht
  expect(await page.evaluate(() => window.__st.speed)).toBe(0);
  // einen Platz ohne Schatten auf Beete wählen, wenn es einen gibt
  const s = spots.find((q) => !q.shade.length) || spots[0];
  const xy = await page.evaluate((s) => window.__api.xyOf(s.x, s.z), s);
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('#placeGo')).toBeVisible();
  await expect(page.locator('#placeT')).toContainText(s.shade.length ? 'Schatten auf Beet' : 'Kein Schatten');
  await page.click('#placeGo');
  await expect(page.locator('#placeBar')).toBeHidden();
  const t = await page.evaluate(() => window.__api.tx((o) => o.GARD.trees.slice(-1)[0]));
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.trees.length))).toBe(n0 + 1);
  expect(t.art).toBe('kirsche');
  expect(Math.hypot(t.x - s.x, t.z - s.z)).toBeLessThan(0.3);
  // neben dem neuen Baum ist kein Platz mehr frei
  await bauen(page, 'Obstbaum pflanzen');
  await page.click('#dlg [data-art=apfel]');
  await page.click('#treeGo');
  const sp2 = await page.evaluate(() => window.__api.treeSpots());
  expect(sp2.every((q) => Math.hypot(q.x - t.x, q.z - t.z) >= 1.2)).toBe(true);
  await page.click('#placeOff');
  await expect(page.locator('#placeBar')).toBeHidden();
  expect(errors).toEqual([]);
});

// Phase 2: Gartenobjekte antippen, Zustände sichtbar, Baumscheibe
// die Figur kann gerade vor dem Objekt stehen: bis zu dreimal antippen, bis das Menü den Text zeigt
// Figur, Hund und Vögel laufen herum; steht eines davor, gewinnt es zu Recht (was man sieht, gewinnt). Deshalb mehrere Versuche um die Stelle.
const TAPOFF = [[0, 0], [0.12, -0.1], [-0.12, 0.1], [0.2, 0.08], [-0.08, -0.18], [0, 0]];
const tapFor = async (page, x, z, y, txt) => { for (let i = 0; i < TAPOFF.length; i++) { await tapAt(page, x + TAPOFF[i][0], z + TAPOFF[i][1], y); await page.waitForTimeout(150); const m = page.locator('#objMenu'), t = (await m.isVisible()) ? await m.innerText().catch(() => '') : ''; if (await page.locator('#objMenu').isVisible() && t.includes(txt)) return; await page.waitForTimeout(500); } };
const tapAt = async (page, x, z, y) => { const xy = await page.evaluate(([x, z, y]) => window.__api.xyOf(x, z, y), [x, z, y]); await page.mouse.click(xy.x, xy.y); };
test('Komposthaufen, Regentonne und Schuppen öffnen ein Menü mit Handgriffen', async ({ page }) => {
  const errors = await startTake(page);
  // die Kamera bleibt stehen (sonst folgt sie der Figur zur Arbeit)
  await page.evaluate(() => { window.__st.day = 110; window.__st.follow = false; });
  await page.waitForTimeout(300);
  const g = await page.evaluate(() => window.__api.tx((o) => ({ heap: o.GARD.heap, shed: o.GARD.shed, w: o.SHED.w })));
  await tapFor(page, g.heap.x, g.heap.z, 0.5, 'Komposthaufen');
  await expect(page.locator('#objMenu')).toContainText('Komposthaufen');
  await expect(page.locator('#objMenu')).toContainText('Reifer Kompost');
  // umsetzen wirkt wie die Aufgabe: ein Handgriff „turn“ im Modell
  await page.click('#objMenu [data-o=turn]');
  expect(await page.evaluate(() => window.__api.tx((o) => o.ACTS.some((e) => e.t === 'turn' && e.y === window.__st.year)))).toBe(true);
  await expect(page.locator('#objMenu')).toBeHidden();
  // Regentonne: Füllstand und zweite Tonne. Sie steht hinter dem Schuppen, also den Garten erst drehen
  await page.click('#czR'); await page.waitForTimeout(800); await page.click('#czR'); await page.waitForTimeout(800);
  await tapFor(page, g.shed.x + g.w / 2 + 0.65, g.shed.z + 0.3, 0.6, 'Regentonne');
  await expect(page.locator('#objMenu')).toContainText(/Regentonne/);
  await expect(page.locator('#objMenu')).toContainText(/von \d+ l/);
  await page.click('#objMenu [data-o=tank2]');
  expect(await page.evaluate(() => window.__api.tx((o) => !!o.GARD.tank2))).toBe(true);
  // Schuppen: „Alle Bau-Optionen“ führt zum Bauen-Menü und von dort zur Baumwahl
  await tapFor(page, g.shed.x, g.shed.z, 1.5, 'Schuppen');
  await expect(page.locator('#objMenu')).toContainText('Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#dlg .tourPick button', { hasText: 'Obstbaum pflanzen' }).click();
  await expect(page.locator('#dlg')).toContainText('Welcher Baum');
  await page.click('#dlg [data-x=close]');
  await page.waitForTimeout(400);
  // nach dem Umsetzen steht die Figur am Haufen: am Rand antippen
  await tapFor(page, g.heap.x + 0.3, g.heap.z - 0.3, 0.6, 'Komposthaufen');
  await expect(page.locator('#objMenu')).toBeVisible();
  await page.locator('#objMenu .omX').click();
  await expect(page.locator('#objMenu')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Vlies, Baumscheibe und Gürtel sind im Bild; die Baumscheibe hilft jungen Bäumen bei Trockenheit', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => { const A = window.__api; return A.tx((o) => { const t = o.GARD.trees[0], bl = o.TSIM[t.id].bloom; window.__st.day = bl - 2; return { id: t.id, bl }; }); });
  await page.waitForTimeout(200);
  await page.evaluate((r) => { const A = window.__api; A.cmd('tact', 'fleeceT', r.id, {}); A.cmd('tact', 'mulchT', r.id, {}); A.cmd('task', 'v|I', 'Vlies', 'I', 'fleece'); }, r);
  await page.waitForTimeout(400);
  const ud = await page.evaluate(() => window.__api.states());
  expect(ud.some((u) => u.fleeceT)).toBe(true);
  expect(ud.some((u) => u.fleece === 'I')).toBe(true);
  expect(ud.some((u) => u.disc && /mulchT/.test(u.disc))).toBe(true);
  // nach fünf Tagen ist das Vlies wieder ab
  await page.evaluate(() => { window.__st.day += 6; });
  await page.waitForTimeout(400);
  const ud2 = await page.evaluate(() => window.__api.states());
  expect(ud2.some((u) => u.fleeceT || u.fleece)).toBe(false);
  // Wirkung im Modell: ein junger Baum mit Mulch hat im Sommer mehr Wasser im Wurzelraum
  const ws = await page.evaluate(() => { const A = window.__api; return A.tx((o) => {
    const id = A.cmd('plantTree', 'apfel', 'topaz', 'm9', 2.6, -2.4); const t = o.GARD.trees.find((x) => x.id === id); const yr = window.__st.year;
    const run = (ev) => { const r = o.treeYear(t, { y: yr, wx: o.WX, wxp: o.wxYear(yr - 1, o.GARD.loc), ev, donors: [] }); let s = 0; for (let d = 150; d < 240; d++) s += r.ws[d]; return s / 90; };
    return [run([]), run([{ t: 'mulchT', tr: id, d: 100, y: yr }])];
  }); });
  expect(ws[1]).toBeGreaterThan(ws[0]);
  expect(errors).toEqual([]);
});

test('Neue Kulturen: Gurke, Zucchini, Radieschen, Spinat, Petersilie und Dill wachsen, blühen und bringen Ernte', async ({ page }) => {
  const errors = await startTake(page);
  const NEW = ['U', 'Y', 'D', 'N', 'J', 'X'];
  const r = await page.evaluate((NEW) => window.__api.tx((o) => {
    const b = o.BEDS[0], out = {};
    // jede Kultur bekommt eine Spalte im Beet, gesät bzw. gepflanzt zum Beginn ihres Fensters
    b.cells.forEach((c) => { const k = NEW[c.i % NEW.length]; c.plan = [o.mkPhase(k, o.WIN[k][0])]; c.ch = k; c.mulch = false; });
    o.resim();
    const hk = o.harvestByK(b.cells, 1, 366);
    NEW.forEach((k) => { const c = b.cells.find((x) => x.plan[0].k === k); if (!c) return; const p = c.plan[0];
      // Bild über die Saison: jede Stufe hat eine Textur
      const keys = new Set(); for (let d = p.a; d < p.e; d += 7) { const lk = o.lookOf(c, d); if (lk) keys.add(lk.key); }
      out[k] = { kg: hk[k] || 0, keys: [...keys], m: p.m, e: p.e, a: p.a }; });
    return out;
  }), NEW);
  // das erste Beet hat vier Spalten: Gurke, Zucchini, Radieschen, Spinat
  for (const k of ['U', 'Y', 'D', 'N']) {
    expect(r[k], k).toBeTruthy();
    expect(r[k].kg, k + ' trägt').toBeGreaterThan(0.05);
    expect(r[k].m).toBeGreaterThan(r[k].a);
  }
  // Gurke und Zucchini blühen und setzen Früchte an (eigene Bilder)
  expect(r.U.keys.some((k) => /f/.test(k))).toBe(true); expect(r.U.keys.some((k) => /1$/.test(k))).toBe(true);
  expect(r.Y.keys.some((k) => /1$/.test(k))).toBe(true);
  // in der Saatliste und im Sammelalbum
  const c = await page.evaluate((NEW) => window.__api.tx((o) => NEW.map((k) => !!o.CROP[k] && !!o.WIN[k])), NEW);
  expect(c.every(Boolean)).toBe(true);
  // Petersilie und Dill in einem zweiten Beet
  const r2 = await page.evaluate(() => window.__api.tx((o) => { const b = o.BEDS[1]; b.cells.forEach((c) => { const k = c.i % 2 ? 'J' : 'X'; c.plan = [o.mkPhase(k, 110)]; c.ch = k; c.mulch = false; }); o.resim(); const hk = o.harvestByK(b.cells, 1, 366); const dill = b.cells.find((c) => c.plan[0].k === 'X'); return { J: hk.J || 0, X: hk.X || 0, bloom: [...new Set(Array.from({ length: 30 }, (_, i) => o.lookOf(dill, 180 + i * 2)).filter(Boolean).map((l) => l.key))] }; }));
  expect(r2.J).toBeGreaterThan(0.05); expect(r2.X).toBeGreaterThan(0.02);
  expect(r2.bloom.some((k) => /f/.test(k))).toBe(true);
  // die Samentüten im Garten zeigen die neuen Kulturen an (Frühsommer: Gurke und Zucchini passen noch)
  const f = await page.evaluate(() => window.__api.tx((o) => { const c = o.BEDS[2].cells[0]; c.plan = []; c.ch = '.'; o.resim(); return { b: 2, k: c.k }; }));
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await page.waitForTimeout(400);
  await page.click('[data-act=czPick]');
  await page.click('#seedSheet [data-act=czAll]');
  await expect(page.locator('#seedSheet .pk[data-ch=U]')).toBeVisible();
  await expect(page.locator('#seedSheet .pk[data-ch=D]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Grasschnitt nach dem Mähen: Kompost, Mulch fürs Beet, Merken', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 182; window.__st.follow = false; window.__st.chrAuto = false; });
  await page.waitForTimeout(2000);
  const raw0 = await page.evaluate(() => window.__api.tx((o) => o.SIM.heap.raw[200]));
  // schnell mähen (Tempo ≥ 1): fertig auf einmal, dann die Frage
  await page.evaluate(() => window.__api.tx((o) => { o.st.speed = 1; o.startMow(); }));
  await expect(page.locator('#dlg')).toBeVisible();
  await expect(page.locator('#dlgT')).toContainText('Grasschnitt');
  expect(await speed(page)).toBe(0); // die Zeit wartet
  await page.click('#dlg [data-gw=heap]');
  await expect(page.locator('#dlg')).toBeHidden();
  await expect(page.locator('#toast')).toContainText('Kompost');
  const raw1 = await page.evaluate(() => window.__api.tx((o) => o.SIM.heap.raw[200]));
  expect(raw1).toBeGreaterThan(raw0 + 3);
  expect(await speed(page)).toBe(1); // weiter im Tempo von vorher
  // Mulch aufs Beet: hält Feuchte im Boden (gleiche Rechnung einmal ohne)
  const wet = await page.evaluate(() => window.__api.tx((o) => {
    const b = o.BEDS[0], w = () => b.cells.reduce((s, c) => s + c.ws[200], 0);
    window.__api.cmd('autoWater', false); // sonst entscheidet am Tag 200 nur, welches Beet zuletzt automatisch gegossen wurde
    const before = w(); o.ACTS.push({ t: 'gmulch', b: b.id, d: 182, y: o.st.year, l: 20 }); o.runSim(); const after = w();
    o.ACTS.splice(o.ACTS.length - 1, 1); window.__api.cmd('autoWater', true); return { before, after };
  }));
  expect(wet.after).toBeGreaterThan(wet.before);
  // Merken: beim nächsten Mähen keine Frage, gleich auf den Kompost; im Schuppenmenü steht die Wahl
  await page.evaluate(() => { window.__st.speed = 0; window.__st.day = 196; });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__api.tx((o) => { o.MEAD.cut.fill(o.MEAD.cut[0] - 40); o.st.speed = 1; o.startMow(); }));
  await expect(page.locator('#dlg')).toBeVisible();
  await page.check('#grassMem');
  await page.click('#dlg [data-gw=lawn]');
  expect(await page.evaluate(() => window.__st.grass)).toEqual({ t: 'lawn' });
  await page.evaluate(() => { window.__st.speed = 0; window.__st.day = 210; });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__api.tx((o) => { o.MEAD.cut.fill(o.MEAD.cut[0] - 40); o.st.speed = 1; o.startMow(); }));
  await page.waitForTimeout(300);
  await expect(page.locator('#dlg')).toBeHidden();
  expect(await page.evaluate(() => window.__api.tx((o) => o.ACTS.filter((e) => e.t === 'grass' && e.b === 'lawn').length))).toBe(2);
  expect(errors).toEqual([]);
});

// ---------- Phase 4: Katzen mit Charakter, Hund, Schäden mit Gegenmaßnahme, Vogelscheuche ----------
test('Katzen haben Charakter, Verscheuchen verhindert das Scharren an diesem Tag, der Hund hält sie fern', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, who = new Set(), cats = A.tx((o) => o.CATS.map((c) => c.ch));
    const dog0 = A.tx((o) => o.GARD.dog && o.GARD.dog.n); A.cmd('dog', null); // der Hund ist von Anfang an da; zum Vergleich erst ohne
    for (let d = 100; d < 300; d++) who.add(A.tx((o) => o.catWho(d).id));
    const digs = A.fauna().digs, d0 = parseInt(digs[0], 10);
    window.__st.day = d0; A.cmd('act', 'shoo', 'cat');
    const after = A.fauna().digs;
    A.cmd('unact', 'shoo', 'cat', d0);
    A.cmd('dog', { n: 'Fiete', fur: 'braun', size: 'mittel', ears: 'schlapp' });
    const withDog = A.fauna().digs;
    return { dog0, cats, who: who.size, digs, d0, after, withDog };
  });
  expect(r.dog0).toBe('Wolle');
  expect(new Set(r.cats).size).toBe(4);
  expect(r.who).toBe(4);
  expect(r.after.some((x) => parseInt(x, 10) === r.d0)).toBeFalsy();
  expect(r.after.length).toBe(r.digs.length - 1);
  expect(r.withDog.length).toBeLessThan(r.digs.length);
});

test('Hund: gräbt im Beet, mit Buddelecke nicht mehr; nachgießen verhindert den gelben Fleck; Hund-Reiter im Charaktermenü', async ({ page }) => {
  const errors = await startTake(page);
  const r = await page.evaluate(() => {
    const A = window.__api; A.cmd('dog', { n: 'Bello', fur: 'hell', size: 'gross', ears: 'steh' });
    const holes = A.tx((o) => o.SIM.dog.length), dmg = A.tx((o) => o.SIM.dog.map((e) => e.b));
    A.cmd('dogCorner'); const holes2 = A.tx((o) => o.SIM.dog.length);
    const pee = A.tx((o) => o.dogDays().pee[3].d);
    window.__st.day = pee + 2; const spots = A.tx((o) => o.dogSpots(pee + 2).length);
    window.__st.day = pee; const fresh = A.tx((o) => o.dogFresh(pee)); A.cmd('act', 'rinse', 'lawn');
    window.__st.day = pee + 2; const spots2 = A.tx((o) => o.dogSpots(pee + 2).length), fresh2 = A.tx((o) => o.dogFresh(pee));
    return { holes, dmg, holes2, spots, spots2, fresh, fresh2 };
  });
  expect(r.holes).toBeGreaterThan(0);
  expect(r.holes2).toBe(0);
  expect(r.fresh).toBeTruthy();
  expect(r.fresh2).toBeFalsy();
  expect(r.spots2).toBe(r.spots - 1);
  // Fenster „Tiere und Roboter“: „Hund abgeben“ schaltet ihn ab
  await menue(page, 'tiere');
  await expect(page.locator('#dogName')).toHaveValue('Bello');
  await page.click('[data-dk=on][data-dv="0"]');
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.dog))).toBe(false);
  await expect(page.locator('#dogName')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Vögel an Erdbeeren: Netz und Vogelscheuche helfen, die Scheuche wirkt nach Wochen weniger, Umsetzen frischt sie auf', async ({ page }) => {
  const errors = await startTake(page);
  const r = await page.evaluate(() => {
    const A = window.__api, bed = () => A.tx((o) => { const b = o.BEDS[1], c = b.cells.find((c) => c.ys && c.ys[0] && c.ys[0].bi != null); return c ? c.ys[0].bi : null; });
    const b0 = bed(); A.cmd('net', 1); const bNet = bed(); A.cmd('net', 1);
    const B = A.tx((o) => ({ x: o.BEDS[1].x, z: o.BEDS[1].z }));
    window.__st.day = 120; A.cmd('scare', B.x, B.z); const bSc = bed();
    const e0 = A.tx((o) => o.scareEff(B.x, B.z, 121)), e6 = A.tx((o) => o.scareEff(B.x, B.z, 162)), far = A.tx((o) => o.scareEff(B.x + 6, B.z, 121));
    window.__st.day = 162; A.cmd('scare', B.x + 0.2, B.z); const eMove = A.tx((o) => o.scareEff(B.x, B.z, 163));
    return { b0, bNet, bSc, e0, e6, far, eMove };
  });
  expect(r.b0).toBeLessThan(0.95);
  expect(r.bNet).toBeGreaterThan(r.b0);
  expect(r.bSc).toBeGreaterThan(r.b0);
  expect(r.e6).toBeLessThan(r.e0 / 3);
  expect(r.far).toBe(0);
  expect(r.eMove).toBeGreaterThan(r.e6 * 3);
  expect(errors).toEqual([]);
});

test('Kirschbaum: Stare holen einen Teil, das Netz über der Krone rettet ihn', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, id = A.cmd('plantTree', 'kirsche', null, null, 3, 3);
    const g = () => A.tx((o) => o.TSIM[id].grp.map((x) => x.bird));
    const b0 = g(), bloom = A.tx((o) => o.TSIM[id].bloom);
    const why = A.tx((o) => o.treeCan('netT', id, {}, bloom - 10));
    window.__st.day = bloom + 35; A.cmd('tact', 'netT', id, {});
    return { b0, b1: g(), why, n: A.tx((o) => o.TACTS.filter((e) => e.t === 'netT').length) };
  });
  expect(r.why).toContain('Juni');
  expect(r.n).toBe(1);
  expect(Math.max(...r.b0)).toBeGreaterThan(0.1);
  expect(Math.max(...r.b1)).toBeLessThan(Math.max(...r.b0) / 3);
});
