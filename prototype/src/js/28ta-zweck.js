// ---------- Zweck der Ernte (Roadmap S4, E35): der gemeinsame Rahmen ----------
// Jeder Garten hat ein Ziel, ein Maß dafür und eine Grenze, die man überwinden kann. Kein Geld, und nie ein Verlust: Fehlt etwas, geht es nur langsamer.
// Ein Zweck trägt sich in ZWECK ein, der Code sonst fragt nur hier:
//   an() gibt es ihn in dieser Region · san(g) Spielstand prüfen · akt: Kennungen seiner Aufgaben · zeile() Maß unter „Aufgaben“ · tasks(d) Aufgaben
//   tun(t) Aufgabe ausführen (selbst = beim Zuschauen) · tag(d) jeder gelebte Tag · jahr(y) vor dem Jahreswechsel · karte(run) Eintrag unter „Bauen“
const ZWECK = {};
const zwecke = () => Object.values(ZWECK).filter((z) => z.an()), zweckAkt = (act) => Object.values(ZWECK).some((z) => z.akt.includes(act));
const sanZweck = (g) => Object.values(ZWECK).forEach((z) => z.san(g)), zweckZeile = () => zwecke().map((z) => z.zeile()).join(''), zweckTasks = (d) => zwecke().flatMap((z) => z.tasks(d));
const zweckTun = (t) => { const z = zwecke().find((q) => q.akt.includes(t.act)); if (z) z.tun(t); return !!z; };
const zweckTag = (d) => zwecke().forEach((z) => z.tag(d)), zweckJahr = (y) => zwecke().forEach((z) => z.jahr && z.jahr(y));
// Die Karte mit dem Maß: T = { kopf, rest, p: Balken 0–1 }; ohne act steht sie nur im Fenster
// Das Zeichen des Ziels: am Maß und an jeder Aufgabe, die ihm dient
const ZIELIC = '<svg class="zielIc" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21.500V3M6 4h11.500l-2.500 4 2.500 4H6"/></svg>';
const zweckMass = (T, act) => '<' + (act ? 'button' : 'div') + ' class="stufZ' + (act ? ' ziel" data-act="' + act + '"' : ' steht"') + '><span>' + (act ? '<em>' + ZIELIC + 'Dein Ziel hier</em>' : '') + '<b>' + esc(T.kopf) + '</b><small>' + esc(T.rest) + '</small></span><i class="stufB"><i style="width:' + Math.round(T.p * 100) + '%"></i></i></' + (act ? 'button' : 'div') + '>';
// Stufen [[Zahl, Wort, Satz], …]: wo man steht und was bis zur nächsten fehlt
const zweckStufe = (S, n) => { const i = S.filter((e) => n >= e[0]).length, E = S[i], von = i ? S[i - 1][0] : 0; return { i, da: S[i - 1], E, p: E ? Math.max(0.03, (n - von) / (E[0] - von)) : 1 }; };
const zweckKurz = () => { const z = zwecke()[0]; return (z && typeof z.karte === 'function' && z.karte(() => {})[1]) || (typeof GESCH !== 'undefined' && GESCH && GESCH.warte) || ''; };
