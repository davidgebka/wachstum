// ---------- Pflege der Haustiere (I15) ----------
// Jede Art hat höchstens einen Handgriff, und nur in ihrer Zeit: Fellwechsel bei Hund und Katze, das Bad der Schildkröte nach dem Winterschlaf,
// Futter und feuchte Erde beim Nashornkäfer. Gespeichert als Eingriff „ppflege“ mit der Kennung der Art (PETSP.id). Wer nichts tut, verliert nichts.
// Ausgekämmte Haare gehen auf den Kompost (28d-kompost.js): viel Stickstoff, aber nur eine Handvoll (HAAR in Litern, geschätzt).
const HAAR = 0.5;
const haarZeit = (d) => (d >= jt(65, 's') && d <= jt(130, 's')) || (d >= jt(260, 'a') && d <= jt(315, 'a'));
const pflegeZuletzt = (sp, d) => actsOf('ppflege', PETSP[sp].id, st.year).reduce((m, e) => (e.d <= d ? Math.max(m, e.d) : m), -99);
const TIERPFLEGE = {
  hund: { t: 'Fell bürsten', btn: 'Bürsten', alle: 9, icon: 'heal', zeit: (d, p) => p.fur !== 'nackt' && haarZeit(d), nein: 'Das Fell ist glatt. Beim Fellwechsel im Frühling und Herbst bürstest du wieder.', line: (p) => p.n + ' haart: Fell bürsten', ok: (p) => p.n + ' ist gebürstet. Die Haare kommen auf den Kompost.', zeig: () => petDog() },
  katze: { t: 'Fell bürsten', btn: 'Bürsten', alle: 9, icon: 'heal', zeit: (d) => haarZeit(d), nein: 'Das Fell ist glatt. Beim Fellwechsel im Frühling und Herbst bürstest du wieder.', line: (p) => p.n + ' haart: Fell bürsten', ok: (p) => p.n + ' ist gebürstet. Die Haare kommen auf den Kompost.', zeig: () => petOwnCat(0) },
  schildkroete: { t: 'Lauwarm baden', btn: 'Baden', alle: 60, icon: 'dry', zeit: (d) => d >= TORTWACH[0] && d <= TORTWACH[0] + 25, nein: 'Baden braucht sie gleich nach dem Winterschlaf, wenn sie Durst hat.', line: (p) => p.n + ' ist aufgewacht: lauwarm baden', ok: (p) => p.n + ' hat gebadet und viel getrunken. Jetzt hat sie Hunger.', zeig: () => petTort() },
  kaefer: { get t() { return kaefDa(today()) ? 'Füttern' : 'Erde anfeuchten'; }, get btn() { return kaefDa(today()) ? 'Füttern' : 'Anfeuchten'; }, get alle() { return kaefDa(today()) ? 3 : 21; }, icon: 'hungry', zeit: () => true, get nein() { return kaefDa(today()) ? 'Es ist noch genug da.' : 'Die Erde ist noch feucht genug.'; }, line: (p) => (kaefDa(today()) ? p.n + ' hat Hunger: Obst in den Kasten legen' : 'Käferlarven: Erde im Kasten anfeuchten'), ok: (p) => (kaefDa(today()) ? p.n + ' trinkt den süßen Saft aus dem Obst.' : 'Die Erde ist wieder feucht, die Larven fressen sich darin satt.'), zeig: () => kaefZeig() }
};
const pflegeTier = (sp) => (GARD.pets || []).find((p) => p.sp === sp) || null;
const pflegeKann = (sp, d) => { const p = pflegeTier(sp), S = TIERPFLEGE[sp]; return !!p && !!S && S.zeit(d, p) && d - pflegeZuletzt(sp, d) >= S.alle; };
const pflegeKnopf = (sp, key) => { const p = pflegeTier(sp), S = TIERPFLEGE[sp]; if (!p || !S || p.fur === 'nackt') return null; const d = today(), k = pflegeKann(sp, d); return [key, S.t, k, k ? '' : S.zeit(d, p) ? 'Erst vor Kurzem gemacht.' : S.nein]; };
const pflegeTun = (sp) => { const p = pflegeTier(sp); if (!p || !pflegeKann(sp, today())) return; const S = TIERPFLEGE[sp]; CMD.act('ppflege', PETSP[sp].id); toast(S.ok(p)); S.zeig(); renderPanel(); };
const pflegeTasks = (d) => (abStufe(1) && SIM ? Object.keys(TIERPFLEGE).filter((sp) => pflegeKann(sp, d)).map((sp) => ({ key: 'ppflege|' + sp + '|' + d, b: -1, act: 'ppflege', sp, icon: TIERPFLEGE[sp].icon, btn: TIERPFLEGE[sp].btn, w: 1, sig: 'ppflege|' + sp, line: TIERPFLEGE[sp].line(pflegeTier(sp)) })) : []);
