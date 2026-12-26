// ---------- Zettel und Briefkasten (Spieletest 7, Punkte 115 und 107): was wichtig ist, bleibt stehen ----------
// Ein Zettel steht fest am Rand des Gartens, bis man ihn schließt, zur Seite wischt oder das Gemeinte getan hat. Immer nur einer; der Garten bleibt bedienbar.
// Alles, was je ein Zettel war, liegt danach im Briefkasten (Kopf von „Aufgaben“) und lässt sich dort wieder öffnen.
// Was benutzt wurde, steht nur auf diesem Gerät (PROFILE.nutzt)
const benutzt = (id) => { PROFILE.nutzt[id] = Math.min(9999, (PROFILE.nutzt[id] || 0) + 1); }, kennt = (id) => !!PROFILE.nutzt[id];
const zetEl = $('#zettel'), BRIEFMAX = 14; let zetAn = null; // der Eintrag, der gerade steht
const briefe = () => PROFILE.brief.filter((e) => e.r === REGK);
// Wohin der Knopf führt: gespeichert wird nur die Kennung, das Ziel kommt immer aus den Tabellen
const zetF = (id) => { const e = EINMAL.concat(HINWEIS).find((q) => q.id === id); return e ? e.f : { stufe: () => stufenDialog(), dank: () => zweckAuf(), fest: () => festDialog(), runde: () => (st.gesch.k > 3 && festHeute() === geschFest() ? festDialog() : rundeStart()), kapitel: () => geschDialog() }[id] || null; };
const zetZeig = (e) => {
  zetAn = e; e.o = 1; const f = zetF(e.i), hin = HINWEIS.some((q) => q.id === e.i);
  zetEl.innerHTML = '<button class="ztX" aria-label="Schließen">×</button><span>' + esc(e.k) + '</span><b>' + esc(e.t) + '</b><p>' + esc(e.x) + '</p>' + (f ? '<div class="coachB"><button data-einmal="' + e.i + '">' + esc(e.b) + '</button>' + (hin ? '<button class="ztK">Kenne ich schon</button>' : '') + '</div>' : '');
  zetEl.hidden = false; document.body.classList.add('zettelAn'); toastLage();
  zetEl.querySelector('.ztX').onclick = () => zetZu(); const b = zetEl.querySelector('[data-einmal]'), k = zetEl.querySelector('.ztK');
  if (b) b.onclick = () => { zetZu(true); f(); }; if (k) k.onclick = () => { hinwKennt(e.i); zetZu(true); };
};
const zetZu = (gelesen) => { if (!zetAn) return; zetAn.o = 0; if (gelesen) zetAn.n = 0; zetAn = null; zetEl.hidden = true; zetEl.style.transform = ''; document.body.classList.remove('zettelAn'); toastLage(); if (isCozy()) renderPanel(); save(); };
// o: { i Kennung, k Überzeile, t Überschrift, x Satz, b Knopf }
const zettel = (o) => { if (zetAn) zetZu(); const e = Object.assign({ r: REGK, y: st.year, d: Math.floor(st.day), n: 1 }, o); PROFILE.brief = [e].concat(PROFILE.brief.filter((q) => q.r !== e.r || q.t !== e.t)).slice(0, BRIEFMAX * 4); zetZeig(e); save(); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && zetAn && !dlg.open && !karteEl.open) zetZu(); });
{ let x0 = null; // zur Seite wischen
  zetEl.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); zetEl.addEventListener('pointermove', (e) => { if (x0 != null && e.buttons) zetEl.style.transform = Math.abs(e.clientX - x0) > 8 ? 'translateX(' + (e.clientX - x0) + 'px)' : ''; });
  const los = (e) => { if (x0 == null) return; const w = Math.abs(e.clientX - x0); x0 = null; if (w > 80 && e.type === 'pointerup') zetZu(); else zetEl.style.transform = ''; }; ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => zetEl.addEventListener(t, los)); }
// ---- Briefkasten ----
const briefNeu = () => briefe().filter((e) => e.n && !e.o).length;
const briefKnopf = () => { const n = briefNeu(); return briefe().length || toastLog.length ? '<button class="czLupe czPost' + (n ? ' neu' : '') + '" data-act="post" aria-label="Briefkasten' + (n ? ', ' + n + ' ungelesen' : '') + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 6h17v12.500h-17zM4 6.500l8 6.500 8-6.500"/></svg>' + (n ? '<i>' + n + '</i>' : '') + '</button>' : ''; };
ACT.post = () => {
  const L = briefe();
  modal('<h2 id="dlgT">Briefkasten</h2>' + (L.length ? '<div class="tourPick">' + L.slice(0, BRIEFMAX).map((e, i) => '<button data-brief="' + i + '"' + (zetF(e.i) ? '' : ' disabled') + '><b>' + esc(e.t) + (e.n ? ' <em class="neu">neu</em>' : '') + '</b><span>' + esc(e.x) + '</span><small>' + fmt(e.d) + '</small></button>').join('') + '</div>' : '')
    + (toastLog.length ? '<h3>Zuletzt gemeldet</h3><div class="gem">' + toastLog.map((t) => '<p>' + esc(t) + '</p>').join('') + '</div>' : ''), (el) => {
    el.querySelectorAll('[data-brief]').forEach((b) => { b.onclick = () => { zuDlg(); zetF(L[+b.dataset.brief].i)(); }; });
  }, () => { L.forEach((e) => { e.n = 0; }); if (zetAn) zetZu(true); if (isCozy()) renderPanel(); save(); });
};
// ---- Das Ziel des Gartens kommt voran: ein Dank, der stehen bleibt. Beim Zuschauen genügt eine Meldung ----
const zweckAuf = () => { const b = document.createElement('div'); b.innerHTML = zweckZeile(); const a = b.querySelector('[data-act]'); if (a && ACT[a.dataset.act]) ACT[a.dataset.act](a); };
const zweckDank = (t, x, f) => { if (st.watch || !isCozy() || st.tut != null) toast(t + '. ' + x, f, 'Ansehen', 9000); else zettel({ i: 'dank', k: 'Dein Ziel', t: t, x: x, b: 'Ansehen' }); };
