// Etappe F3 (docs/archiv/roadmap-bis-v0.45.md): Regionspalette aus dem Farbtopf, Überdruck, abstrakter Modus, Kleidung, Halsbänder, Farben der Oberfläche
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
const { open } = require('./helpers');

const LAGE = () => window.__api.tx((o) => {
  const S = o.STYLE, t = S.paletten.region, pool = S.paletteActiveColors, haut = /^(S|Sd|Haut\d)$/;
  return { name: S.paletteName, pool, liste: o.FARBEN.liste, topf: Object.values(S.topf), rollen: Object.keys(t).filter((r) => !haut.test(r) && !pool.includes(t[r])), rasen: t.RasenSommer,
    himmel: o.horizontFarbe(), kleid: ['top', 'pantsC', 'boots'].map((k) => o.CHR[k]), haut: o.CHR.skin, fremd: Object.values(S.topf).filter((h) => !pool.includes(o.palSnap(h))) };
});

test('Jede Region zieht etwa 10 Farben aus einem Topf; alle Rollen und Kleider halten sich daran', async () => {
  const L = {};
  for (const reg of ['sued', 'lig', 'jp']) {
    const r = L[reg] = await rechner({ region: reg }).evaluate(LAGE);
    expect(r.name).toBe('region');
    expect(r.pool.length).toBeGreaterThanOrEqual(8); expect(r.pool.length).toBeLessThanOrEqual(12);
    expect(r.pool.every((h) => r.topf.includes(h))).toBe(true);
    expect(r.rollen).toEqual([]); expect(r.fremd).toEqual([]);
    expect(r.pool).toContain(r.himmel);
    r.kleid.forEach((k) => { expect(new Set(k).size).toBe(6); expect(k.every((h) => r.pool.includes(h))).toBe(true); });
    expect(new Set(r.haut).size).toBe(6);
  }
  // überlappend, aber jede Region hat eigene Farben und einen eigenen Hintergrund
  [['sued', 'lig'], ['sued', 'jp'], ['lig', 'jp']].forEach(([a, b]) => {
    const gleich = L[a].pool.filter((h) => L[b].pool.includes(h)).length;
    expect(gleich).toBeGreaterThanOrEqual(3); expect(gleich).toBeLessThan(L[a].pool.length); expect(L[a].himmel).not.toBe(L[b].himmel);
  });
});

test('Oberfläche: jede Schrift hat auf jeder Fläche mindestens 4,5 : 1, hell und dunkel, in allen Paletten', async () => {
  const faelle = [['sued'], ['lig'], ['jp'], ['sued', { 'wachstum-bild': 'abstrakt' }], ['lig', { 'wachstum-bild': 'abstrakt' }], ['jp', { 'wachstum-bild': 'abstrakt' }], ['sued', { 'wachstum-palette': 'acht' }], ['sued', { 'wachstum-palette': 'siebdruck' }]];
  for (const [region, speicher] of faelle) {
    const schwach = await rechner({ region, speicher }).evaluate(() => window.__api.tx((o) => {
      const out = [];
      for (const m of ['hell', 'dunkel']) {
        const V = o.UIVARS[m], pruef = (a, b) => { const k = o.kontrast(V[a] || a, V[b]); if (k < 4.5) out.push(m + ' ' + a + ' auf ' + b + ': ' + k.toFixed(2)); };
        for (const s of ['ink', 'mute', 'acc-ink', 'ok', 'warn', 'wa']) for (const g of ['bg', 'panel', 'soft', 'tg', 'tw', 'ta']) pruef(s, g);
        pruef('on-ok', 'ok'); pruef('on-wa', 'wa'); pruef('on-gold', 'gold'); pruef('#ffffff', 'acc');
      }
      return out;
    }));
    expect(schwach, region + JSON.stringify(speicher || {})).toEqual([]);
  }
});

test('Abstrakter Modus: höchstens sechs Farben, ein Rasen für alle Jahreszeiten, keine Zwischentöne', async () => {
  for (const region of ['sued', 'lig', 'jp']) {
    const r = await rechner({ region, speicher: { 'wachstum-bild': 'abstrakt' } }).evaluate(() => window.__api.tx((o) => {
      const S = o.STYLE, t = S.paletten.region;
      return { n: S.paletteActiveColors.length, rasen: ['RasenFruehling', 'RasenSommer', 'RasenHerbst', 'RasenDuerr', 'RasenWinter'].map((k) => t[k]), stufe: S.palette.rolle('Laub.l') === S.palette.rolle('Laub'), korn: S.g('nach').korn };
    }));
    expect(r.n).toBeLessThanOrEqual(6); expect(new Set(r.rasen).size).toBe(1); expect(r.stufe).toBe(true); expect(r.korn).toBe(0);
  }
});

test('Überdruck: jede Jahreszeit hat ihre Farbe, tiefe Sonne wärmt', async () => {
  const r = await rechner().evaluate(() => window.__api.tx((o) => {
    const U = o.STYLE.nachU, lies = (d, h) => { o.jahrTick(d, h); return U.uJahr.value.toArray().concat(U.uTag.value.toArray()); };
    return { winter: lies(15, 1), fruehling: lies(115, 1), sommer: lies(200, 1), herbst: lies(300, 1), ende: lies(365, 1), anfang: lies(1, 1), tief: lies(200, 0.1) };
  }));
  const farben = [r.winter, r.fruehling, r.sommer, r.herbst].map((v) => v.slice(0, 3).map((x) => x.toFixed(2)).join());
  expect(new Set(farben).size).toBe(4);
  Object.values(r).forEach((v) => { expect(v[3]).toBeGreaterThan(0.08); expect(v[3]).toBeLessThan(0.22); });
  expect(Math.abs(r.ende[0] - r.anfang[0])).toBeLessThan(0.02); // kein Sprung zum Jahreswechsel
  expect(r.sommer.slice(4)).toEqual([0, 0, 0]); expect(r.tief[4]).toBeGreaterThan(0.01);
});

test('Halsband trägt die Farbe des Oberteils; früher selbst geänderte Farben bleiben', async () => {
  const r = await rechner().evaluate(() => window.__api.tx((o) => { const st = window.__st, out = []; for (const top of [0, 2]) { st.chr = o.sanChr(Object.assign({}, o.CHR0, { top, own: true })); out.push([o.halsband(), o.CHR.top[top]]); } return out; }));
  r.forEach(([a, b]) => expect(a).toBe(b)); expect(r[0][0]).not.toBe(r[1][0]);
  const alt = await rechner({ speicher: { 'wachstum-palette-custom': '{"17":"#224466"}' } }).evaluate(() => window.__api.tx((o) => [o.STYLE.paletteName, o.STYLE.palette.rolle('Laub')]));
  expect(alt).toEqual(['basis20', '#224466']);
});

test('Menü „Darstellung“ schaltet den abstrakten Modus und zurück; die Seite trägt die Regionsfarben', async ({ page }) => {
  const errors = await open(page), neu = async () => { await page.waitForLoadState('load'); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(400); };
  const bild = async (v) => { await page.evaluate(() => { window.__api.uiMode('cozy'); window.__api.open('darst'); }); await Promise.all([page.waitForNavigation(), page.click('#dsBild [data-v="' + v + '"]')]); await neu(); };
  const lage = () => page.evaluate(() => window.__api.tx((o) => ({ abs: o.STYLE.abstrakt, n: o.STYLE.paletteActiveColors.length, ok: getComputedStyle(document.documentElement).getPropertyValue('--ok').includes(o.UIVARS.hell.ok) })));
  expect(await lage()).toMatchObject({ abs: false, ok: true });
  await bild('abstrakt'); expect((await lage()).abs).toBe(true); expect((await lage()).n).toBeLessThanOrEqual(6);
  await bild(''); expect((await lage()).abs).toBe(false);
  expect(errors).toEqual([]);
});

test('Farbtopf: ein gespeicherter Garten übernimmt geänderte Farbwerte, Hauttöne hängen nicht am Topf', async () => {
  const r = await rechner({}).evaluate(() => window.__api.tx((o) => {
    o.TOPF_FRUEHER['#123456'] = 'holz'; const g = o.topfHeute({ shed: { col: { wall: '#123456', roof: '#abcdef' } }, deko: [{ c: '#123456' }], n: 3 });
    return { g, holz: o.TOPF.holz, haut: o.CHR.skin, HAUT: o.HAUT };
  }));
  expect(r.g).toEqual({ shed: { col: { wall: r.holz, roof: '#abcdef' } }, deko: [{ c: r.holz }], n: 3 }); expect(r.haut).toEqual(r.HAUT);
});
