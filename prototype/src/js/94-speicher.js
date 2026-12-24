// ---------- Bleibt der Garten hier gespeichert? ----------
// Manche Browser verbieten das Speichern (store ist dann null), und Browser innerhalb anderer Apps werfen es oft weg, sobald man sie schließt.
// Der Start sagt das ehrlich und gibt den Link zum Öffnen im richtigen Browser mit. Ein privater Tab lässt sich nicht sicher erkennen.
const INAPP = /Instagram|FBA[NV]|FB_IAB|WhatsApp|Snapchat|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(navigator.userAgent);
const fluechtig = () => !store || INAPP;
const spielLink = () => { let innen = true; try { innen = window.self !== window.top; } catch (e) { /* fremder Rahmen */ } return innen || !/^https?:$/.test(location.protocol) ? 'https://davidgebka.github.io/wachstum/prototype/index.html' : location.origin + location.pathname; };
const fluechtigTxt = () => '<b class="tourFrage">' + (store ? 'Hier geht dein Garten leicht verloren' : 'Hier kann nichts gespeichert werden') + '</b><span class="tourPick"><button data-kopie="1"><b>Link kopieren</b><span>Öffne ihn in Safari oder Chrome, nicht in einem privaten Tab. Dort bleibt der Garten</span></button></span>';
const linkKopie = (b) => { const l = spielLink(), ok = () => { b.querySelector('b').textContent = 'Link kopiert'; }, sonst = () => { b.querySelector('b').textContent = l; }; try { navigator.clipboard.writeText(l).then(ok, sonst); } catch (e) { sonst(); } };
// Den Browser einmal bitten, den Garten nicht von allein wegzuräumen. Firefox würde dafür ein eigenes Fenster zeigen, deshalb dort nicht
if (store && !/Firefox/i.test(navigator.userAgent) && navigator.storage && navigator.storage.persist) addEventListener('pointerup', () => { try { navigator.storage.persist().catch(() => {}); } catch (e) { /* ohne */ } }, { once: true });
