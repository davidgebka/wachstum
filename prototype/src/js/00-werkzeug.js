// ---------- Werkzeug: kleine Helfer, die überall gebraucht werden. Hier nachsehen, bevor man einen neuen schreibt ----------
// Zufall mit Startwert: gleiche Zahl, gleiche Folge. Die Folge bestimmt, wie ein Garten aussieht und was im Jahr geschieht, also nie an m drehen (48271: Wetter und Ereignisse)
const zufall = (z, m = 16807) => () => { z = (z * m) % 2147483647; return z / 2147483647; };
// Zeichnen auf einer Leinwand g: Ellipse, Vieleck, Linie, Rechteck mit runden Ecken (rundWeg: nur der Umriss)
const fE = (g, x, y, a, b, col, r) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, Math.PI * 2); g.fill(); };
const fP = (g, col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const fL = (g, col, w, pts) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const rundWeg = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fR = (g, x, y, w, h, r, col) => { g.fillStyle = col; rundWeg(g, x, y, w, h, r); g.fill(); };
// Pfeiltasten, Pos1 und Ende in einer Reihe von Reitern: geh(Reiter) öffnet ihn
const reiterTasten = (reihe, geh) => reihe.addEventListener('keydown', (e) => {
  const B = [...reihe.querySelectorAll('[role="tab"]')], i = B.indexOf(document.activeElement), j = { ArrowRight: (i + 1) % B.length, ArrowLeft: (i - 1 + B.length) % B.length, Home: 0, End: B.length - 1 }[e.key];
  if (i < 0 || j === undefined) return; e.preventDefault(); geh(B[j]);
});
