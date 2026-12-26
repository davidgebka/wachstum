// ---------- Tauben: Menü, fliegen lassen ----------
Object.assign(NUTZ.taube, {
  kurz: 'Ein Schwarm, der über dem Block kreist, und kräftiger Mist', herdeN: 'Tauben ansehen', platzNein: 'Hier geht es nicht: Der Schlag braucht 1,4 × 1,3 m freien Boden.',
  regeln: [['Fliegen', 'Bei trockenem Wetter lässt du den Schwarm fliegen, einmal am Tag. Er dreht ein paar Runden über den Dächern und kommt von allein zurück.'], ['Fremde Tauben', 'Manchmal folgt eine Taube aus einem anderen Schwarm. Ist noch Platz im Schlag, bleibt sie.'], ['Mist', 'Taubenmist ist der kräftigste von allen. Bei der Stallrunde kommt er auf den Kompost.'], ['Körner', 'Sie fressen Mais und Weizen aus dem Trog. In die Beete gehen sie nicht.']]
});
CMD.taubenFlug = () => {
  const o = nutzVon('taube'), d = today(); if (!o || taubeNein(d)) return null; CMD.act('nflug', 'taube'); goal('nt_flug'); let neu = null;
  if (taubeFremd(o, d)) { neu = nutzNamen('taube', 1, o.tiere.map((a) => a.n))[0]; CMD.nutzSet('taube', { tiere: o.tiere.concat([{ n: neu, f: d % (nutzDef('taube').farben || [0]).length, y: st.year }]) }); goal('nt_fremd'); }
  return { neu };
};
const taubenFlug = () => {
  const d = today(), nein = taubeNein(d), r = CMD.taubenFlug(); if (!r) { toast(nein); return; } taubenLos(); const o = nutzVon('taube');
  toast(r.neu ? 'Der Schwarm kreist über dem Block. Eine fremde Taube ist mitgekommen und bleibt: ' + r.neu + '.' : 'Der Schwarm kreist über dem Block.', null, null, r.neu ? 8000 : 4000); if (isCozy()) figDo(nTor(o), 'reach', sayV('nt_flug'), heart, 'nflug');
};
NMENU.taube = {
  acts: ['nflug'],
  lage: (o, d) => o.tiere.length + ' Tauben. ' + (hasAct('nflug', 'taube', d) ? 'Sie sind heute geflogen.' : taubeNein(d) || 'Sie sitzen auf dem Dach und warten.') + (nutzLucke(d) > RUNDE.satt ? ' Das Futter ist knapp.' : ''),
  knoepfe: (o, d) => [['nflug', 'Fliegen lassen', !taubeNein(d), taubeNein(d)]],
  tun: (a) => { if (a === 'nflug') taubenFlug(); },
  aufgaben: (o, d) => (d % 3 === 0 && !taubeNein(d) && WX.tmax[dI(d)] > 8 ? [{ key: 'nflug|' + st.year + '|' + d, b: -1, act: 'nflug', icon: 'ok', btn: 'Los', w: 1.5, sig: 'nflug', line: 'Gutes Flugwetter: Tauben fliegen lassen' }] : [])
};
