// ---------- Regionen ----------
// Alles, was an einer Gegend hängt, steht in einem Datenpaket je Region: Saatfenster und Vögel mit ihrer Häufigkeit
// je Monat. Kulturen und Tiere lesen nur von hier. Heute gibt es ein Paket (Süddeutschland); alle Standorte nutzen es,
// bis es eigene Pakete gibt (Norddeutschland, Alpenraum, Mittelmeer …). Das Klima kommt weiter aus dem Standort (LOCS).
//
// Vögel: p = Anteil der Gärten, in denen die Art in diesem Monat zu sehen ist (Jan … Dez), grob nach den NABU-Zählungen
// „Stunde der Gartenvögel“ (Mai) und „Stunde der Wintervögel“ (Januar), dazwischen nach Zugzeiten. Die Sommerwerte sind
// gegen die bundesweite Tabelle der Stunde der Gartenvögel 2016 geprüft (Anteil der Gärten mit der Art in einer Stunde,
// NABU, zitiert in der deutschen Wikipedia). Ein Monat im Garten sieht mehr als eine Stunde: Der Monatswert liegt
// deshalb nicht unter dem Zählwert und bei Arten, die nur überfliegen, etwas darüber. Werte je Bundesland bietet der
// neue Auftritt von nabu.de nicht mehr.
// wo: boden (hüpft und pickt im Rasen), sitz (Zweige, Zaun, Futterhaus), stamm (klettert am Baum), luft (jagt im Flug)
// fh: kommt ans Futterhaus; pt: Punkte im Vogelbuch (1 häufig, 2 mittel, 3 selten); wg: Wintergast
const regMon = (on, v, off) => Array.from({ length: 12 }, (_, m) => (on.includes(m + 1) ? v : off || 0));
const regYr = (s, w) => regMon([1, 2, 3, 11, 12], w, s); // Sommerwert s, Winterwert w (November bis März)
const REGIONS = {
  sued: {
    n: 'Süddeutschland',
    // Pflanz- bzw. Saatfenster (Tag im Jahr), Mittelwerte aus Aussaatkalendern
    win: { T: [130, 165], b: [135, 175], M: [90, 165], B: [125, 190], G: [90, 250], K: [85, 210], E: [160, 205], C: [80, 165], Z: [70, 110], S: [75, 235], F: [215, 270], P: [95, 135], Q: [130, 160], R: [1, 1], L: [110, 170], U: [135, 165], Y: [130, 165], D: [70, 245], N: [70, 110], J: [80, 190], X: [95, 200] , A: [100, 175], H: [75, 130], V: [110, 170], I: [140, 165], c: [90, 260], t: [100, 250], s: [100, 250], m: [90, 260] },
    birds: [
      { k: 'spatz', n: 'Haussperling', p: regYr(0.7, 0.8), wo: 'boden', fh: 1, pt: 1, t: 'Der Haussperling lebt gesellig in Gruppen und nistet unter Dachziegeln. Er badet gern im Staub.' },
      { k: 'amsel', n: 'Amsel', p: regYr(0.95, 0.9), wo: 'boden', pt: 1, t: 'Die Amsel sucht im Rasen nach Würmern und Larven. Nach Regen kommen die Regenwürmer hoch, da lohnt sich das Suchen.' },
      { k: 'meise', n: 'Kohlmeise', p: regYr(0.85, 0.95), wo: 'sitz', fh: 1, pt: 1, t: 'Die Kohlmeise frisst Raupen und Blattläuse. Mit einem Nistkasten bleibt sie zum Brüten und füttert ihre Jungen viele hundert Mal am Tag.' },
      { k: 'star', n: 'Star', p: regMon([3, 4, 5, 6, 7, 8, 9, 10], 0.6, 0.12), wo: 'boden', pt: 1, t: 'Der Star glänzt grün und violett und ahmt andere Vögel nach, sogar Handyklingeln. Im Spätsommer mag er Kirschen und Trauben.' },
      { k: 'blaumeise', n: 'Blaumeise', p: regYr(0.8, 0.85), wo: 'sitz', fh: 1, pt: 1, t: 'Die Blaumeise ist kleiner als die Kohlmeise und turnt kopfüber an dünnen Zweigen nach Läusen.' },
      { k: 'feldsp', n: 'Feldsperling', p: regYr(0.45, 0.45), wo: 'boden', fh: 1, pt: 1, t: 'Der Feldsperling hat eine braune Kappe und einen schwarzen Fleck auf der Wange. Er brütet gern in Nistkästen.' },
      { k: 'elster', n: 'Elster', p: regYr(0.72, 0.72), wo: 'boden', pt: 1, t: 'Die Elster baut hoch im Baum ein überdachtes Nest aus Zweigen. Sie ist schlau und neugierig.' },
      { k: 'segler', n: 'Mauersegler', p: regMon([5, 6, 7], 0.35, 0).map((v, m) => (m === 7 ? 0.15 : v)), wo: 'luft', pt: 1, t: 'Der Mauersegler verbringt fast sein ganzes Leben in der Luft, er frisst und schläft sogar im Flug. Er ist nur von Mai bis Anfang August hier.' },
      { k: 'taube', n: 'Ringeltaube', p: regYr(0.55, 0.35), wo: 'boden', pt: 1, t: 'Die Ringeltaube ist die größte Taube bei uns, mit weißem Fleck am Hals. Junge Kohlblätter frisst sie besonders gern.' },
      { k: 'kraehe', n: 'Rabenkrähe', p: regYr(0.4, 0.4), wo: 'boden', pt: 2, t: 'Die Rabenkrähe ist ganz schwarz und sehr klug. Sie sucht im Rasen nach Larven und Würmern.' },
      { k: 'buchfink', n: 'Buchfink', p: regYr(0.5, 0.35), wo: 'boden', fh: 1, pt: 1, t: 'Der Buchfink hat zwei weiße Flügelbinden, das Männchen eine rötliche Brust. Sein Lied endet mit einem Schnörkel.' },
      { k: 'gruenfink', n: 'Grünfink', p: regYr(0.45, 0.45), wo: 'sitz', fh: 1, pt: 2, t: 'Der Grünfink knackt mit seinem kräftigen Schnabel gern Sonnenblumenkerne am Futterhaus.' },
      { k: 'rotschw', n: 'Hausrotschwanz', p: regMon([4, 5, 6, 7, 8, 9], 0.3, 0).map((v, m) => (m === 2 || m === 9 ? 0.12 : v)), wo: 'sitz', pt: 2, t: 'Der Hausrotschwanz zittert mit dem roten Schwanz und singt schon in der Morgendämmerung. Im Winter zieht er in den Süden.' },
      { k: 'mehlschw', n: 'Mehlschwalbe', p: regMon([5, 6, 7, 8], 0.25, 0).map((v, m) => (m === 8 ? 0.15 : v)), wo: 'luft', pt: 2, t: 'Die Mehlschwalbe hat einen weißen Bürzel und klebt ihr Nest aus Lehm außen unter den Dachvorsprung.' },
      { k: 'rotk', n: 'Rotkehlchen', p: regYr(0.56, 0.6), wo: 'boden', fh: 1, pt: 1, t: 'Das Rotkehlchen kommt gern, wenn jemand gräbt: Dann springen Würmer und Käfer heraus.' },
      { k: 'rauchschw', n: 'Rauchschwalbe', p: regMon([5, 6, 7, 8], 0.15, 0).map((v, m) => (m === 3 || m === 8 ? 0.12 : v)), wo: 'luft', pt: 2, t: 'Die Rauchschwalbe hat eine rote Kehle und lange Schwanzspieße. Vor Regen jagt sie tief, weil die Insekten dann niedrig fliegen.' },
      { k: 'stieglitz', n: 'Stieglitz', p: regYr(0.3, 0.25), wo: 'sitz', fh: 1, pt: 2, t: 'Der Stieglitz oder Distelfink hat ein rotes Gesicht und gelbe Flügelbinden. Er pickt Samen aus Disteln und verblühten Sonnenblumen.' },
      { k: 'moench', n: 'Mönchsgrasmücke', p: regMon([4, 5, 6, 7, 8, 9], 0.3, 0).map((v, m) => (m === 9 ? 0.1 : v)), wo: 'sitz', pt: 2, t: 'Die Mönchsgrasmücke trägt eine Kappe, schwarz beim Männchen, braun beim Weibchen. Im Spätsommer frisst sie Holunder und andere Beeren.' },
      { k: 'kleiber', n: 'Kleiber', p: regYr(0.25, 0.4), wo: 'stamm', fh: 1, pt: 2, t: 'Der Kleiber klettert als einziger Vogel bei uns auch kopfüber den Stamm hinunter.' },
      { k: 'specht', n: 'Buntspecht', p: regYr(0.3, 0.35), wo: 'stamm', fh: 1, pt: 2, t: 'Der Buntspecht trommelt im Frühjahr auf Äste, um sein Revier zu zeigen. Am Futterhaus mag er Meisenknödel und Nüsse.' },
      { k: 'gimpel', n: 'Gimpel', p: regYr(0.05, 0.2), wo: 'sitz', fh: 1, pt: 3, wg: 1, t: 'Der Gimpel oder Dompfaff ist rund, mit schwarzer Kappe und rosaroter Brust. Im Winter kommt er öfter in die Gärten.' },
      { k: 'bergfink', n: 'Bergfink', p: regMon([1, 2, 3, 11, 12], 0.12, 0), wo: 'boden', fh: 1, pt: 3, wg: 1, t: 'Der Bergfink brütet in Skandinavien und kommt nur im Winter zu uns, manchmal in großen Schwärmen.' },
      { k: 'zeisig', n: 'Erlenzeisig', p: regMon([1, 2, 3, 10, 11, 12], 0.12, 0.02), wo: 'sitz', fh: 1, pt: 3, wg: 1, t: 'Der Erlenzeisig ist ein kleiner gelbgrüner Fink. Im Winter turnt er an Erlen und Birken nach Samen.' }
    ]
  }
};
// Alle Standorte nutzen vorerst Süddeutschland; ein Standort kann später mit reg: '…' ein eigenes Paket bekommen.
const REG = REGIONS.sued;
const birdOf = (k) => REG.birds.find((b) => b.k === k);
// Monat (0–11) zu einem Tag im Jahr
const monthOf = (d) => Math.min(11, Math.floor((Math.max(1, d) - 1) / 30.5));
