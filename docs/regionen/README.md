# Regionen

**Neue Region bauen:** [ABLAUF.md](ABLAUF.md) (Ablauf, Fragerunde, Selbstabnahme). **Was gilt:** [REGELWERK.md](REGELWERK.md).

## Recherche

**⏸ Neue Regionen ruhen seit dem 27.12.2026** (Roadmap, E44). Widou ist gebaut, aber ausgeblendet (`wip: true`); die übrigen Dossiers bleiben als Vorarbeit.

Rohdossiers für die Regionspakete ([Roadmap](../11-roadmap.md), „Neue Regionen“). Erstellt am 17. Dezember 2026 von einem Recherche-Agenten mit Websuche, nach den Aufträgen mit fester Gliederung. Exportiert als Text aus Google Docs: Tabellen stehen als eine Zelle je Zeile, eine neue Zeile der Tabelle beginnt ohne Tabulator.

| Datei | Region | Abschnitte | Stand |
|---|---|---|---|
| `ligurien.txt` | Ligurien (Orto auf Fasce) | 0–13 vollständig, Quellen am Ende | Rohfassung, ungeprüft |
| `tohoku.txt` | Japan, Tōhoku (Katei saien, *Little Forest*) | 0–14 vollständig, Quellen am Ende | Rohfassung, ungeprüft |
| `island.txt` | Island (Gewächshaus, Erdwärme, Innenraum) | Steckbrief und Nachforschung vorn, 0–15 vollständig | ✅ spielbar seit `v0.59`; Recherche mit Lücken bei Kulturen und Schädlingen, Ersatzwerte sind gekennzeichnet |
| `newyork.txt` | New York, Baulücke in der Lower East Side (1970) | Steckbrief, Entscheidungen und Nachforschung vom 24.12.2026 | ✅ spielbar seit `v0.65` |
| `levante.txt` | Levante, syrisch-orthodoxer Klostergarten (Startjahr 1010, Dossier 1000–1250, an-Nabk / Homs / Damaskus-Klima) | 0–14 vollständig, Quellen am Ende | Rohfassung, Belegspalte und Quellen offen; Klima an-Nabk und Entscheidungen 14.1–14.4 am 26.12.2026 nachgetragen |
| `aotearoa.txt` | Aotearoa / Neuseeland, Māori *māra kai* (Startjahr 1660, Dossier 1650–1750, Waikato-Becken / Hamilton) | 0–15 vollständig, NIWA 1991–2020 + Quellen | Rohfassung aus Google Docs (21.12.2026); Entscheidungen 1–3 geklärt (Waikato, streng vorkolonial, respektvoll), te-reo-Māori-Lektorat offen |
| `xochimilco.txt` | Mexiko, Xochimilco *chinampa*-Garteninsel (Startjahr 1490, Dossier 1460–1515, Tal von Mexiko) | Steckbrief vorn, 0–15 vollständig, Quellen am Ende | ✅ spielbar seit `v0.88`; Rohfassung aus Google Docs (21.12.2026); Entscheidungen geklärt (streng vorkolonial, Nahuatl-Lektorat beim Einbau, Schlamm-Aushub/*zoquitl* als Funktion); Klima 1991–2020 seit 25.12.2026 nachgetragen; Steckbrief als Entwurf oben im Dossier, Fragerunde offen |
| `havanna.txt` | Kuba, Dachgarten in Havanna (Startjahr 2000) | Steckbrief-Entwurf, Fragen, Klima, ausführliches Dossier | Vorarbeit 26.12.2026; Saatzeiten belegt, volle Rezepte und Alltag im Jahr 2000 offen |
| `widou.txt` | Senegal, Widou Thiengoly im Ferlo (Startjahr 2010) | wie Havanna | Vorarbeit 26.12.2026; zweite Runde: Saatkalender, Schädlinge und 18 Pulaar-Sätze belegt; Alltag nach Durand 2019; Bauplan fertig, Fragerunde beantwortet; Mengen für zwei Rezepte und Prüfung des Pulaar offen |
| `kerala.txt` | Indien, Hausgarten in Kerala, Raum Thrissur (Startjahr 1960) | Steckbrief-Entwurf, 1–11, Quellen | Vorarbeit 26.12.2026; heutiger Anbau belegt, Zustand um 1960 und Knollen offen |
| `kenia.txt` | Kenia, Garten unter Solardächern, Raum Machakos (Startjahr 2070) | Steckbrief-Entwurf, 1–10, Quellen | Vorarbeit 26.12.2026; Schattenregeln mit Messwerten, Stationsklima, Rezepte und Zukunftsbild offen |
| `anden.txt` | Hochbeete am Titicacasee (Startjahr 800) | Steckbrief-Entwurf, 1–12, Quellen | Vorarbeit 26.12.2026; Kartoffeljahr und Wetterzeichen belegt, Haus und Rezepte offen |
| `amazonas.txt` | Brasilien, Flussinsel bei Manaus (Startjahr 1952) | Steckbrief-Entwurf, 1–12, Quellen | eingeplant als letzte Region; Vorarbeit 26.12.2026, die 1950er sind gut belegt, Erntezeiten und Rezepte offen |
| `stilblatt.txt` | Grafik-Stilblatt (nicht Region) | vollständig | entschieden (E14 bis E19), gültig ist `docs/stil/regelwerk.md`; hier stehen die Vorbilder ausführlich |

## Beim Einbau prüfen
- **Klima**: Die Dossiers nutzen teils ältere Normalperioden (Ligurien 1961–1990 und 1971–2000). Für das Spiel gelten Normalwerte 1991–2020 der Wetterdienste, wo verfügbar; die Werte im Spiel (`39-klima.js`) haben Vorrang, Abweichungen begründen.
- **Werte eines einzelnen Jahres** (z. B. „Sommer 2026“) sind Stimmung, keine Grundlage für Wahrscheinlichkeiten.
- **Kulturen**: Abstände, Hitze- und Frostgrenzen sind oft „(geschätzt)“. Mit den Kulturen abgleichen, die im Spiel schon mit Quellen stehen.
- **Sprechblasen**: Claude prüft Italienisch, Ligurisch und Japanisch vor der Veröffentlichung (Entscheidung E9). Erster Fund: Tōhoku Nr. 2 „梅雨まだかな。“ heißt „Kommt die Regenzeit noch nicht?“, nicht „Dauert die Regenzeit noch?“; für das Warten aufs Ende passt „梅雨明けまだかな。“.
- **Tiere und Namen** gehen ins Regionspaket (Entscheidung E5).

## Island: was fehlt und was zu prüfen ist
- Fast alle Anbau- und Schädlingsdaten sind „fehlt“. Für das Spiel brauchen wir Ersatzwerte aus Süddeutschland oder anderen Regionen, als solche gekennzeichnet.
- Klimawerte für Hveragerði gibt es nicht; der Bericht nimmt Reykjavík und Eyrarbakki als Ersatz. Für das Spiel ist Reykjavík die sauberste Grundlage.
- Hveragerði ist eine eigene Gemeinde, Stadtrecht seit 1987 (geprüft 23.12.).
- Mehrere Quellen sind Reddit, Namensportale und Ratgeber. Namen und Stil sind dadurch nur Vorschlag.
- Die 10–15 isländischen Sprichwörter fehlen; die Werke von Jón G. Friðjónsson und Nanna Rögnvaldardóttir müssen direkt nachgetragen werden.
- Die Sprechblasen (Abschnitt 14) prüfe ich vor dem Einbau selbst (Entscheidung E9). Ein Punkt: Satz 14 „Halló litla vinkona, komst þú inn?“ ist grammatisch möglich, klingt aber schriftsprachlich; „Komstu inn?“ wäre natürlicher.
