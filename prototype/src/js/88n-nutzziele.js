// ---------- Ziele rund um die Nutztiere: für alle Regionen, passend zu den Arten, die es dort gibt ----------
NZIEL.forEach(([id, n, t, k]) => { if (nutzDef(k)) GOALS.push([id, n, t, 'garten']); });
const NZIELE = NZIEL.map((g) => g[0]).filter((id) => GOALS.some((g) => g[0] === id));
const nutzQuests = () => (nutzAlle().length || nutzBau() ? '<h3>Stall und Weide · ' + NZIELE.filter((id) => st.goals[id]).length + ' von ' + NZIELE.length + '</h3><ul class="czQ ch">' + NZIELE.filter((id) => !st.goals[id]).slice(0, 3).map(czGoalLi).join('') + '</ul>' : '');
