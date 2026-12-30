// ---------- Offener Charakter-Katalog & Native 2D-Vektorfigur (Etappe 3b, P1, E18) ----------
// Alle Kategorien (Frisuren, Bärte, Brillen, Hüte, Oberteile, Muster, Hosen, Schuhe, Extras) liegen als offenes,
// datengetriebenes Register (`PUP_KAT`) vor – keinerlei fest codierte Arten oder Regionen im Renderer.
// Regionen (REG.chr) oder spätere Erweiterungen hängen Stücke einfach über `PUP_KAT.<kategorie>.add(...)` an.
// Gerendert wird dieselbe scharfe Bezier-Vektorfigur im 3D-Garten, im Charakter-Editor (`#chrPrev`) und in allen Vorschauen.
const PUP_KAT = (() => {
  const mk = (seed) => ({ items: Object.assign({}, seed), add(k, label, def) { this.items[k] = Object.assign({ n: label }, def || {}); return this; }, list() { return Object.keys(this.items); }, get(k) { return this.items[k]; } });
  const labels = {
    kurz: 'kurz', zopf: 'Zopf', locken: 'Locken', glatze: 'ohne', dutt: 'Dutt', bob: 'Bob', lang: 'lang', scheitel: 'Scheitel', pony: 'Pony', pferdeschwanz: 'Zopf hoch', afro: 'Afro', locs: 'Locs', seitenzopf: 'Seitenzopf', wellenbob: 'Wellenbob', silberlocken: 'Silberlocken',
    keiner: 'keiner', stoppel: 'Stoppel', schnurrbart: 'Schnurrbart', spitzbart: 'Spitzbart', vollbart: 'Vollbart',
    keine: 'keine', rund: 'rund', eckig: 'eckig', schildpatt: 'Schildpatt', sonnenbrille: 'Sonne',
    stroh: 'Strohhut', muetze: 'Mütze', woll: 'Wollmütze', sonne: 'Sonnenhut', kranz: 'Kranz', kappe: 'Kappe', kapuze: 'Kapuze', stirnband: 'Stirnband', kopftuch: 'Kopftuch', sugegasa: 'Sugegasa', basecap: 'Basecap', basken: 'Baskenmütze', fischer: 'Fischerhut',
    tee: 'Shirt', hemd: 'Hemd', hemd_hoch: 'Hemd gekrempelt', pulli: 'Pullover', zopfstrick: 'Zopfstrick', jacke: 'Hemdjacke', regen: 'Regenjacke', winter: 'Wintermantel',
    weste: 'Weste', hosentraeger: 'Hosenträger', strick: 'Strickjacke', arbeit: 'Arbeitsjacke', mantel: 'Mantel', walk: 'Walkjacke', leinen: 'Leinenhemd', hanten: 'Hanten', schuerze: 'Gartenschürze', huipil: 'Huipil', tilma: 'Umhang (Tilma)',
    normal: 'schlicht', wach: 'wach', sanft: 'sanft', markant: 'markant', reif: 'freundlich', voll: 'voll',
    uni: 'uni', streifen: 'Streifen', karo: 'Karo', passe: 'Lopapeysa',
    hose: 'Hose', latz: 'Latzhose', shorts: 'Shorts', schlag: 'Schlaghose', rock: 'Rock',
    stiefel: 'Stiefel', sandale: 'Sandalen', gummi: 'Gummistiefel', halbschuh: 'Halbschuh', turnschuh: 'Turnschuh',
    keins: 'keins', sommersprossen: 'Sprossen', brille: 'Brille', halstuch: 'Halstuch', seidentuch: 'Seidentuch', guertel: 'Gürtel', blume: 'Blume', oberlippe: 'Oberlippe', kinn: 'Kinn', wangen: 'Wangen', ohne: 'ohne', badeanzug: 'Badeanzug', bade: 'Badehose', badehose: 'Badehose', zweiteiler: 'Zweiteiler',
  };
  return {
    labels,
    hair: mk({ glatze: { n: 'ohne' }, kurz: { n: 'kurz' }, scheitel: { n: 'Scheitel' }, pony: { n: 'Pony' }, pferdeschwanz: { n: 'Zopf hoch' }, dutt: { n: 'Dutt', bun: true }, bob: { n: 'Bob' }, lang: { n: 'lang' }, zopf: { n: 'Zopf' }, locken: { n: 'Locken' }, afro: { n: 'Afro' }, locs: { n: 'Locs' }, seitenzopf: { n: 'Seitenzopf' }, wellenbob: { n: 'Wellenbob' }, silberlocken: { n: 'Silberlocken' } }),
    beard: mk({ keiner: { n: 'keiner' }, stoppel: { n: 'Stoppel' }, schnurrbart: { n: 'Schnurrbart' }, spitzbart: { n: 'Spitzbart' }, vollbart: { n: 'Vollbart' } }),
    glasses: mk({ keine: { n: 'keine' }, rund: { n: 'rund' }, eckig: { n: 'eckig' }, schildpatt: { n: 'Schildpatt' }, sonnenbrille: { n: 'Sonne' } }),
    hat: mk({
      keiner: { n: 'keiner', full: false, origin: 'Grundausstattung' },
      stroh: { n: 'Strohhut', full: true, origin: 'Süddeutschland' },
      muetze: { n: 'Mütze', full: true, origin: 'Grundausstattung' },
      woll: { n: 'Wollmütze', full: true, origin: 'Eigene Schafwolle', unlock: 'hat:woll' },
      sonne: { n: 'Sonnenhut', full: true, origin: 'Ziel / Sommer' },
      kranz: { n: 'Kranz', full: false, origin: 'Ziel / Blüte' },
      kappe: { n: 'Kappe', full: true, origin: 'Grundausstattung' },
      basecap: { n: 'Basecap', full: true, origin: 'Grundausstattung' },
      basken: { n: 'Baskenmütze', full: true, origin: 'Grundausstattung' },
      fischer: { n: 'Fischerhut', full: true, origin: 'Grundausstattung' },
      stirnband: { n: 'Stirnband', full: false, origin: 'New York', unlock: 'hat:stirnband' },
      kopftuch: { n: 'Kopftuch', full: true, origin: 'Grundausstattung' },
      kapuze: { n: 'Kapuze', full: true, origin: 'Regenwetter' },
      sugegasa: { n: 'Sugegasa', full: true, origin: '東北 (Tōhoku)', unlock: 'hat:sugegasa' },
    }),
    top: mk({ tee: { n: 'Shirt' }, hemd: { n: 'Hemd' }, hemd_hoch: { n: 'Hemd gekrempelt' }, pulli: { n: 'Pullover', long: true }, zopfstrick: { n: 'Zopfstrick', long: true }, jacke: { n: 'Hemdjacke', long: true }, regen: { n: 'Regenjacke', long: true, coat: true }, winter: { n: 'Wintermantel', long: true, coat: true }, ohne: { n: 'ohne', haut: true }, badeanzug: { n: 'Badeanzug', haut: true }, zweiteiler: { n: 'Zweiteiler', haut: true } }), // haut: Arme ohne Ärmel
    // Zweite Schicht über dem Oberteil (Etappe F4b, R2-1.1), vorn offen gezeichnet (drawUeber). long: Ärmel, saum: Länge unter dem Hosenbund,
    // band: Kante am Verschluss, taschen: Anzahl, leicht: bleibt auch bei Hitze an. unlock: Stück einer Region (REG.frei), anderswo später frei (12c-frei.js)
    over: mk({ keins: { n: 'keins' }, weste: { n: 'Weste', saum: 3, taschen: 2, knoepfe: true, leicht: true }, hosentraeger: { n: 'Hosenträger', traeger: true, saum: 1, leicht: true }, strick: { n: 'Strickjacke', long: true, saum: 5, band: 'dunkel', knoepfe: true, bund: true },
      arbeit: { n: 'Arbeitsjacke', long: true, saum: 7, taschen: 3, kragen: true }, mantel: { n: 'Mantel', long: true, saum: 27, taschen: 2, kragen: true },
      walk: { n: 'Walkjacke', long: true, saum: 6, band: 'hell', taschen: 2, unlock: 'over:walk' }, leinen: { n: 'Leinenhemd', long: true, saum: 9, kragen: true, leicht: true, unlock: 'over:leinen' },
      hanten: { n: 'Hanten', long: true, saum: 12, band: 'breit', weit: true, unlock: 'over:hanten' },
      schuerze: { n: 'Gartenschürze', zu: 'gerade', saum: 20, taschen: 2, leicht: true },
      huipil: { n: 'Huipil', zu: 'gerade', saum: 14, weit: true, leicht: true, unlock: 'over:huipil' }, tilma: { n: 'Umhang (Tilma)', zu: 'schraeg', saum: 16, weit: true, leicht: true, unlock: 'over:tilma' } }), // zu: vorn geschlossen, mit bunter Borte
    face: mk({ normal: { n: 'schlicht' }, wach: { n: 'wach' }, sanft: { n: 'sanft' }, markant: { n: 'markant' }, reif: { n: 'freundlich' }, voll: { n: 'voll' } }),
    pattern: mk({ uni: { n: 'uni' }, streifen: { n: 'Streifen' }, karo: { n: 'Karo' }, passe: { n: 'Lopapeysa', unlock: 'pattern:passe' } }),
    bottom: mk({ hose: { n: 'Hose' }, latz: { n: 'Latzhose' }, shorts: { n: 'Shorts', bare: true }, schlag: { n: 'Schlaghose' }, rock: { n: 'Rock', bare: true }, bade: { n: 'Badehose', bare: true } }),
    boots: mk({ stiefel: { n: 'Stiefel' }, sandale: { n: 'Sandalen' }, gummi: { n: 'Gummistiefel' }, halbschuh: { n: 'Halbschuh' }, turnschuh: { n: 'Turnschuh' } }),
    extra: mk({ keins: { n: 'keins' }, sommersprossen: { n: 'Sprossen' }, halstuch: { n: 'Halstuch' }, seidentuch: { n: 'Seidentuch', unlock: 'extra:seidentuch' }, guertel: { n: 'Gürtel' }, blume: { n: 'Blume' } }),
    label: (k) => labels[k] || k,
    // Aktive Optionen einer Kategorie für eine Region (offen erweiterbar über REG.chr[k])
    forRegion(cat, reg) {
      const regCfg = reg && reg.chr;
      if (regCfg && Array.isArray(regCfg[cat])) return regCfg[cat];
      return this[cat] ? this[cat].list() : [];
    },
  };
})();
