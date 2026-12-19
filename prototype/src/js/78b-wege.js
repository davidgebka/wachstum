// ---------- Wege je Handgriff (Interface-Review B6) ----------
// Je Handgriff und Stufe höchstens drei Wege: „ort“ (am Beet, Baum oder Objekt, auch das Schuppenmenü),
// „liste“ (Aufgabenliste und Karten im Panel) und „werkzeug“ (Gießkanne, Kompost, Pinsel). Der Knopf in der Sprechblase der Figur
// ist gestrichen, ebenso der Panelknopf „Fensterbank“ in Planen (die Karte bleibt). Alle Wege eines Handgriffs rufen denselben Befehl (CMD) mit demselben Verb.
// g = Gärtnern (und Zuschauen), p = Planen. Die Liste dient der Prüfung (tests/etappe2b.spec.js) und als Übersicht.
const WEGE = {
  saeen: { g: [['ort', 'Beetkarte „Säen und pflanzen“'], ['liste', 'Aufgabenkarte oder Wunschkarte „Säen“'], ['werkzeug', 'Samentüte als Pinsel']], p: [['ort', 'Pflanzplan im Feld'], ['liste', 'Aufgabe in der Liste'], ['werkzeug', 'Pinsel']] },
  giessen: { g: [['ort', 'Beetkarte „Gießen“'], ['liste', 'Aufgabenkarte „Gießen“'], ['werkzeug', 'Gießkanne']], p: [['ort', 'Eingreifen im Beet'], ['liste', 'Aufgabe in der Liste']] },
  ernten: { g: [['ort', 'reife Pflanze oder Beetkarte'], ['liste', 'Aufgabenkarte „Ernten“']], p: [['ort', 'Eingreifen im Beet'], ['liste', 'Aufgabe in der Liste']] },
  jaeten: { g: [['ort', 'Beetkarte „Blätter abzupfen“'], ['liste', 'Aufgabenkarte „Abzupfen“']], p: [['ort', 'Eingreifen im Beet'], ['liste', 'Aufgabe in der Liste']] },
  kompost: { g: [['ort', 'Beetkarte „Düngen“'], ['liste', 'Aufgabenkarte „Düngen“'], ['werkzeug', 'Kompost-Werkzeug']], p: [['ort', 'Eingreifen im Beet'], ['liste', 'Aufgabe in der Liste']] },
  umsetzen: { g: [['ort', 'Haufenmenü'], ['liste', 'Aufgabenkarte „Umsetzen“']], p: [['ort', 'Haufenmenü'], ['liste', 'Aufgabe in der Liste'], ['liste', 'Karte „Komposthaufen“']] },
  vlies: { g: [['ort', 'Beetkarte „Vlies“'], ['liste', 'Aufgabenkarte „Auflegen“']], p: [['ort', 'Eingreifen im Beet'], ['liste', 'Aufgabe in der Liste']] },
  schnecken: { g: [['ort', 'Beetkarte „Schnecken sammeln“'], ['ort', 'Schnecke antippen'], ['liste', 'Aufgabenkarte „Sammeln“']], p: [['ort', 'Eingreifen im Beet'], ['ort', 'Schnecke antippen'], ['liste', 'Aufgabe in der Liste']] },
  baumPflanzen: { g: [['ort', 'Schuppenmenü'], ['liste', 'Gartenkarte „Baum pflanzen“'], ['liste', 'Mehr: Garten bearbeiten']], p: [['ort', 'Schuppenmenü'], ['liste', 'Panelknopf „Obstbaum pflanzen“'], ['liste', 'Garten bearbeiten']] },
  maehen: { g: [['ort', 'Schuppenmenü „Rasen mähen“'], ['liste', 'Gartenkarte „Mähen“']], p: [['liste', 'Panelknopf „Rasen mähen“']] },
  wuensche: { g: [['liste', 'Gartenkarte „Wünschen“']], p: [['liste', 'Panelknopf „Wünsche“']] },
  rundgang: { g: [['liste', 'Gartenkarte „Rundgang“']], p: [['liste', 'Panelknopf „Rundgang“']] },
  tagebuch: { g: [['liste', 'Mehr: Tagebuch']], p: [['liste', 'Panelknopf „Tagebuch“']] },
  fruchtfolge: { g: [['liste', 'Mehr: Fruchtfolge']], p: [['liste', 'Panelknopf „Fruchtfolge“']] },
  gartenbau: { g: [['liste', 'Mehr: Garten bearbeiten']], p: [['liste', 'Panelknopf „Garten bearbeiten“']] },
  vogelbuch: { g: [['ort', 'Vogelzähler in der Szene'], ['liste', 'Mehr: Vogelbuch']], p: [['liste', 'Karte „Tiere im Garten“']] },
  ausbauen: { g: [['ort', 'Schuppenmenü „Ausbauen“']], p: [['ort', 'Schuppenmenü „Ausbauen“']] },
  abend: { g: [['ort', 'Schuppenmenü „Abend ansehen“'], ['liste', 'Stromkarte']], p: [['ort', 'Schuppenmenü „Abend ansehen“'], ['liste', 'Stromkarte']] },
  fensterbank: { g: [['liste', 'Aufgabenkarte']], p: [['liste', 'Karte „Fensterbank“'], ['liste', 'Aufgabe in der Liste']] },
  futterhaus: { g: [['liste', 'Aufgabenkarte'], ['ort', 'Vogelbuch']], p: [['liste', 'Karte „Tiere im Garten“'], ['liste', 'Aufgabe in der Liste'], ['ort', 'Vogelbuch']] }
};
