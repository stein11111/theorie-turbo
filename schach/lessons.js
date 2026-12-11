// Kurs: Vom Anfänger zum Vereinsspieler-Killer. Jede Lektion: kurze Theorie + Training.
window.LESSONS = [
  {
    id: 'denken', title: 'Der Denkprozess', tag: 'Grundlage', level: 1,
    summary: 'Die eine Gewohnheit, die dich sofort 200 Punkte stärker macht.',
    sections: [
      { h: 'Warum du Partien verlierst', p: 'Bis etwa 1500 Elo werden fast alle Partien durch <b>Patzer</b> entschieden: eine Figur hängt, ein Matt in 2 wird übersehen. Nicht Eröffnungswissen, nicht Strategie – sondern Übersehen. Die gute Nachricht: Das kann man trainieren.' },
      { h: 'Die Checkliste vor JEDEM Zug', p: '<ol><li><b>Was will mein Gegner?</b> Was droht sein letzter Zug? Was greift er an?</li><li><b>Schachs, Schläge, Drohungen</b> – erst für dich, dann für den Gegner. Erzwingende Züge zuerst prüfen.</li><li><b>Kandidaten</b>: 2–3 sinnvolle Züge finden, nicht den erstbesten nehmen.</li><li><b>Blunder-Check</b>: Bevor du loslässt: Hängt nach meinem Zug etwas? Kann er mir Schach geben oder etwas schlagen?</li></ol>' },
      { h: 'Figurenwerte', p: 'Bauer = 1 · Springer = 3 · Läufer = 3 · Turm = 5 · Dame = 9. Tausche nur, wenn du gleich viel oder mehr bekommst. Zähle bei jedem Schlagabtausch: Wie viele Angreifer, wie viele Verteidiger?' },
      { h: 'Profi-Tipp', p: 'Sitz auf deinen Händen. Ernsthaft: Viele Profis legen die Hand weg, bis sie die Checkliste durch haben. Lieber 10 Sekunden länger denken als eine Figur verschenken.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'hangingPiece', count: 10, label: '10× Hängende Figur schnappen' } ]
  },
  {
    id: 'eroeffnung', title: 'Eröffnungsprinzipien', tag: 'Eröffnung', level: 1,
    summary: 'Die 7 Regeln, mit denen du jede Eröffnung gut spielst – auch ohne Theorie.',
    sections: [
      { h: 'Die 7 Regeln', p: '<ol><li>Kontrolliere das <b>Zentrum</b> (e4, d4, e5, d5) mit Bauern und Figuren.</li><li><b>Entwickle</b> Springer und Läufer, bevor du andere Dinge machst. Springer vor Läufer.</li><li><b>Rochiere</b> früh – meist in den ersten 10 Zügen.</li><li>Ziehe keine Figur <b>zweimal</b>, solange andere noch zu Hause stehen.</li><li>Bring die <b>Dame nicht zu früh</b> raus – sie wird gejagt und du verlierst Zeit.</li><li><b>Verbinde die Türme</b>: Wenn zwischen ihnen keine Figur mehr steht, ist die Entwicklung fertig.</li><li>Keine unnötigen <b>Randbauernzüge</b> (a3, h3, a6, h6) ohne Grund.</li></ol>' },
      { h: 'Typische Fallen', p: 'Das <b>Schäfermatt</b> (Dame + Läufer auf f7): Verteidige f7 mit Sf6 oder De7 und jage danach die Dame mit Tempo. Gegen eine frühe Dame immer mit Entwicklungszügen angreifen – jeder Angriff = gratis Zeit für dich.' },
      { h: 'Repertoire', p: 'Unter <b>Eröffnungen</b> hast du ein komplettes Profi-Repertoire: Italienisch mit Weiß, Caro-Kann und Slawisch mit Schwarz. Gleiche Ideen, wenig auswendig lernen.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'opening', count: 10, label: '10× Eröffnungs-Taktik' }, { type: 'go', to: 'openings', label: 'Zum Eröffnungstrainer' } ]
  },
  {
    id: 'matt', title: 'Mattbilder', tag: 'Taktik', level: 1,
    summary: 'Grundreihenmatt, ersticktes Matt und das Matt-Netz um den König.',
    sections: [
      { h: 'Grundreihenmatt', p: 'Der König steht hinter seinen eigenen Bauern eingesperrt – ein Turm oder die Dame auf der Grundreihe setzt matt. <b>Schutz:</b> Ein „Luftloch“ (h3/h6) zur richtigen Zeit. <b>Angriff:</b> Prüfe immer, ob die gegnerische Grundreihe nur von einer Figur gedeckt wird.' },
      { h: 'Ersticktes Matt', p: 'Ein Springer setzt einen König matt, der von seinen eigenen Figuren umzingelt ist. Klassiker: Damenopfer auf g8, Turm schlägt zurück, Springer f7 matt.' },
      { h: 'Muster erkennen', p: 'Großmeister rechnen nicht alles aus – sie <b>erkennen Muster</b>. Je mehr Mattbilder du gesehen hast, desto schneller findest du sie in deinen Partien. Darum: viele kurze Aufgaben.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'mateIn1', count: 10, label: '10× Matt in 1' }, { type: 'puzzles', theme: 'backRankMate', count: 8, label: '8× Grundreihenmatt' }, { type: 'puzzles', theme: 'smotheredMate', count: 5, label: '5× Ersticktes Matt' }, { type: 'puzzles', theme: 'mateIn2', count: 10, label: '10× Matt in 2' } ]
  },
  {
    id: 'gabel', title: 'Die Gabel', tag: 'Taktik', level: 1,
    summary: 'Zwei Figuren gleichzeitig angreifen – das häufigste Motiv überhaupt.',
    sections: [
      { h: 'Was ist eine Gabel?', p: 'Eine Figur greift <b>zwei oder mehr</b> gegnerische Figuren gleichzeitig an. Der Gegner kann nur eine retten. Am gefährlichsten ist der <b>Springer</b>, weil er nicht zurückangegriffen werden kann von den Figuren, die er angreift.' },
      { h: 'So findest du Gabeln', p: 'Achte auf <b>ungedeckte Figuren</b> und den <b>König</b>. Stehen zwei wertvolle Figuren einen Springersprung voneinander entfernt (gleiche Farbe der Felder, „Springer-Abstand“), suche ein Feld, das beide angreift. Auch Bauerngabeln (Bauer greift zwei Figuren an) und Damengabeln mit Schach sind häufig.' },
      { h: 'Merksatz', p: '<i>„Lose Figuren fallen ab.“</i> (John Nunn) – Jede ungedeckte Figur ist ein Ziel für eine Gabel.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'fork', count: 15, label: '15× Gabel' } ]
  },
  {
    id: 'fessel', title: 'Fesselung & Spieß', tag: 'Taktik', level: 2,
    summary: 'Linienfiguren nutzen, um Figuren festzunageln.',
    sections: [
      { h: 'Fesselung', p: 'Eine Figur kann nicht ziehen, weil sonst eine wertvollere Figur dahinter geschlagen wird. <b>Absolute Fesselung</b>: dahinter steht der König – die Figur darf gar nicht ziehen. Gefesselte Figuren sind schlechte Verteidiger: <b>Greif sie nochmal an!</b> (z.B. mit einem Bauern).' },
      { h: 'Spieß', p: 'Die umgekehrte Fesselung: Die <b>wertvollere</b> Figur steht vorne, muss weg, und die Figur dahinter fällt. Typisch: Turm- oder Läuferschach, der König weicht aus, die Dame dahinter geht verloren.' },
      { h: 'Röntgenangriff', p: 'Eine Figur wirkt „durch“ eine andere hindurch – wichtig in Turmendspielen und auf offenen Linien.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'pin', count: 12, label: '12× Fesselung' }, { type: 'puzzles', theme: 'skewer', count: 8, label: '8× Spieß' } ]
  },
  {
    id: 'abzug', title: 'Abzug & Doppelschach', tag: 'Taktik', level: 2,
    summary: 'Die stärksten Angriffe im Schach.',
    sections: [
      { h: 'Abzugsangriff', p: 'Eine Figur zieht weg und <b>öffnet die Linie</b> für eine Figur dahinter. Jetzt gibt es zwei Drohungen: die der ziehenden Figur und die der freigelegten Figur. Besonders tödlich: <b>Abzugsschach</b> – die ziehende Figur darf dann sogar die Dame schlagen.' },
      { h: 'Doppelschach', p: 'Beide Figuren geben gleichzeitig Schach. Dann hilft <b>nur ein Königszug</b> – kein Dazwischenstellen, kein Schlagen. Darum führen Doppelschachs so oft zum Matt.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'discoveredAttack', count: 12, label: '12× Abzug' }, { type: 'puzzles', theme: 'doubleCheck', count: 6, label: '6× Doppelschach' } ]
  },
  {
    id: 'ablenkung', title: 'Verteidiger ausschalten', tag: 'Taktik', level: 2,
    summary: 'Ablenkung, Hinlenkung und Beseitigung des Verteidigers.',
    sections: [
      { h: 'Ablenkung', p: 'Eine gegnerische Figur hat eine wichtige Aufgabe (z.B. ein Mattfeld decken). Du <b>lockst sie weg</b> – oft durch ein Opfer – und die Aufgabe ist nicht mehr erfüllt.' },
      { h: 'Hinlenkung', p: 'Du zwingst eine Figur (meist den König) auf ein <b>schlechtes Feld</b> – dorthin, wo eine Gabel oder ein Matt wartet.' },
      { h: 'Beseitigung des Verteidigers', p: 'Frage dich: <b>Wer verteidigt?</b> Schlag diese Figur, und das Ziel fällt. Typisch: Springer f6 schlagen, der h7 deckt.' },
      { h: 'Zwischenzug', p: 'Statt „automatisch“ zurückzuschlagen: Gibt es erst einen stärkeren Zug (Schach, Drohung)? Profis prüfen das immer.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'deflection', count: 8, label: '8× Ablenkung' }, { type: 'puzzles', theme: 'attraction', count: 8, label: '8× Hinlenkung' }, { type: 'puzzles', theme: 'capturingDefender', count: 6, label: '6× Verteidiger schlagen' }, { type: 'puzzles', theme: 'intermezzo', count: 6, label: '6× Zwischenzug' } ]
  },
  {
    id: 'angriff', title: 'Opfer & Königsangriff', tag: 'Taktik', level: 3,
    summary: 'Wann sich ein Opfer lohnt – und wie man einen König knackt.',
    sections: [
      { h: 'Voraussetzungen für einen Angriff', p: '<ol><li>Mehr Figuren in der Nähe des Königs als der Gegner verteidigen kann.</li><li>Geschwächte Bauern vor dem König (z.B. g6/h6 gezogen).</li><li>Das Zentrum ist geschlossen oder unter deiner Kontrolle – sonst schlägt der Gegner dort zurück.</li></ol>' },
      { h: 'Das Opfer', p: 'Opfer sind keine Glückssache: Rechne die <b>erzwingenden Züge</b> (Schachs, Schläge) durch. Wenn der Gegner nach dem Opfer nur noch wenige Antworten hat, kannst du weit rechnen. Klassiker: Läuferopfer auf h7, Turmopfer auf h-Linie, Springeropfer auf f7.' },
      { h: 'Training', p: 'Diese Aufgaben sind länger. Nimm dir Zeit und rechne die ganze Variante, bevor du ziehst – genau das macht dich in echten Partien stärker.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'sacrifice', count: 10, label: '10× Opfer' }, { type: 'puzzles', theme: 'kingsideAttack', count: 10, label: '10× Königsangriff' }, { type: 'puzzles', theme: 'mateIn3', count: 8, label: '8× Matt in 3' } ]
  },
  {
    id: 'grundmatts', title: 'Grundmatts', tag: 'Endspiel', level: 1,
    summary: 'Matt mit Dame, Turm und zwei Türmen – musst du blind können.',
    sections: [
      { h: 'Treppenmatt (zwei Türme)', p: 'Die Türme schieben den König abwechselnd Reihe für Reihe zum Rand. Wenn der König einem Turm zu nahe kommt, ziehe den Turm auf die andere Seite des Bretts.' },
      { h: 'Dame + König', p: 'Stelle die Dame einen <b>Springersprung</b> vom König entfernt hin und folge ihm – so wird sein Bereich immer kleiner. Wenn er am Rand ist: König heranholen und mattsetzen. <b>Achtung Patt!</b> Der gegnerische König muss immer ein Feld haben, bis du Matt setzt.' },
      { h: 'Turm + König', p: 'Der Turm schneidet den König ab (eine Linie). Dein König geht in <b>Opposition</b> (gegenüber, ein Feld dazwischen), dann gibt der Turm Schach und der König muss zurück. Wiederholen, bis er am Rand ist.' }
    ],
    tasks: [
      { type: 'endgame', fen: '8/8/8/4k3/8/8/8/RR2K3 w - - 0 1', goal: 'mate', label: 'Matt mit zwei Türmen' },
      { type: 'endgame', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', goal: 'mate', label: 'Matt mit Dame' },
      { type: 'endgame', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', goal: 'mate', label: 'Matt mit Turm' }
    ]
  },
  {
    id: 'bauernend', title: 'Bauernendspiele', tag: 'Endspiel', level: 2,
    summary: 'Opposition und Quadratregel – das Fundament aller Endspiele.',
    sections: [
      { h: 'Opposition', p: 'Zwei Könige stehen sich mit <b>einem Feld Abstand</b> gegenüber. Wer <b>nicht</b> ziehen muss, „hat die Opposition“ – der andere muss ausweichen. Im Endspiel König + Bauer gegen König entscheidet die Opposition, ob gewonnen wird oder Remis ist.' },
      { h: 'Die Schlüsselregel', p: 'Bring den König <b>vor</b> deinen Bauern, nicht dahinter. Erreicht dein König die 6. Reihe vor einem Bauern (außer Randbauer), ist es immer gewonnen.' },
      { h: 'Quadratregel', p: 'Zeichne vom Freibauern aus ein Quadrat bis zur Umwandlungsreihe. Kann der gegnerische König in dieses Quadrat ziehen, holt er den Bauern ein. Sonst nicht.' },
      { h: 'Verteidigen', p: 'Als Verteidiger: Stelle deinen König direkt <b>vor</b> den Bauern und halte die Opposition. Dann ist es Remis.' }
    ],
    tasks: [
      { type: 'endgame', fen: '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1', goal: 'promote', label: 'Gewinne mit König + Bauer' },
      { type: 'endgame', fen: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1', goal: 'hold', side: 'b', label: 'Halte Remis als Schwarz' },
      { type: 'puzzles', theme: 'pawnEndgame', count: 10, label: '10× Bauernendspiel' }
    ]
  },
  {
    id: 'turmend', title: 'Turmendspiele', tag: 'Endspiel', level: 3,
    summary: 'Die häufigsten Endspiele überhaupt: Lucena und Philidor.',
    sections: [
      { h: 'Turm hinter den Freibauern', p: '<i>„Türme gehören hinter Freibauern“</i> – egal ob deine oder die des Gegners. Von dort wird der Turm mit jedem Bauernzug aktiver.' },
      { h: 'Lucena-Stellung (Gewinn)', p: 'Dein Bauer steht auf der 7. Reihe, dein König davor. Der Trick heißt <b>„Brückenbau“</b>: Turm auf die 4. Reihe stellen, König rauslaufen – wenn die Schachs kommen, blockt dein Turm auf der 4. Reihe.' },
      { h: 'Philidor-Stellung (Remis)', p: 'Als Verteidiger: Turm auf der <b>3. Reihe</b> (vom Gegner aus 6. Reihe) halten, bis der Bauer vorrückt. Dann sofort hinter den Bauern gehen und von hinten Schach geben.' },
      { h: 'Aktivität', p: 'Ein aktiver Turm ist im Endspiel oft einen Bauern wert. Lieber den Turm aktiv und einen Bauern weniger als passiv verteidigen.' }
    ],
    tasks: [
      { type: 'endgame', fen: '3K4/3P2k1/8/8/8/8/2r5/4R3 w - - 0 1', goal: 'promote', label: 'Lucena: Brückenbau' },
      { type: 'puzzles', theme: 'rookEndgame', count: 10, label: '10× Turmendspiel' }
    ]
  },
  {
    id: 'strategie', title: 'Strategie & Pläne', tag: 'Strategie', level: 3,
    summary: 'Was tun, wenn es keine Taktik gibt?',
    sections: [
      { h: 'Die schlechteste Figur', p: 'Wenn du nicht weißt, was du tun sollst: Finde deine <b>schlechteste Figur</b> und verbessere sie. Das ist der einfachste und stärkste Plan überhaupt.' },
      { h: 'Gute und schlechte Läufer', p: 'Ein Läufer ist „schlecht“, wenn deine eigenen Bauern auf seiner Feldfarbe stehen und ihn blockieren. Stelle deine Bauern auf die <b>andere</b> Farbe als dein Läufer.' },
      { h: 'Vorposten', p: 'Ein Feld, das kein gegnerischer Bauer mehr angreifen kann – perfekt für einen Springer, besonders auf der 5. oder 6. Reihe.' },
      { h: 'Offene Linien & Schwächen', p: 'Türme gehören auf <b>offene Linien</b> (keine Bauern). Isolierte, doppelte oder rückständige Bauern sind Ziele: Blockiere sie, greife sie an.' },
      { h: 'Ruhige Züge', p: 'Manche Aufgaben werden nicht mit Schach gelöst, sondern mit einem leisen Zug, der eine Drohung aufbaut. Diese Aufgaben trainieren genau das.' }
    ],
    tasks: [ { type: 'puzzles', theme: 'quietMove', count: 10, label: '10× Ruhiger Zug' }, { type: 'puzzles', theme: 'defensiveMove', count: 10, label: '10× Verteidigung' } ]
  },
  {
    id: 'profi', title: 'Wie Profis trainieren', tag: 'Mindset', level: 1,
    summary: 'Der Plan, mit dem du wirklich jeden in deinem Umfeld schlägst.',
    sections: [
      { h: 'Der Trainingsplan', p: '<ul><li><b>Jeden Tag 15–30 Taktikaufgaben</b> – das bringt am meisten.</li><li><b>Spiele längere Partien</b> (mind. 10 Minuten) statt Bullet. Nur dort lernst du denken.</li><li><b>Analysiere jede verlorene Partie</b> – im Analyse-Modus hier in der App. Deine Fehler landen automatisch im Fehler-Training.</li><li><b>Eröffnung</b>: 1× pro Woche dein Repertoire wiederholen.</li><li><b>Endspiele</b>: Grundmatts und Opposition müssen sitzen.</li></ul>' },
      { h: 'Realistische Ziele', p: 'Mit diesem Plan sind <b>+300 bis +500 Elo</b> im ersten Jahr normal. Gegen Freunde, Familie und Mitschüler wirst du nach wenigen Wochen klar überlegen sein. „Jeden besiegen“ inklusive Großmeister schafft niemand – aber du kannst sehr, sehr gut werden.' },
      { h: 'Zeitmanagement', p: 'Viel Zeit in kritischen Momenten (Schlagabtausch, Opfer, Endspiel-Übergang), wenig Zeit bei einfachen Zügen und bekannter Eröffnung.' },
      { h: 'Mentales', p: 'Nach einem Fehler: durchatmen, Stellung neu bewerten, weiterkämpfen. Viele Partien werden zurückgedreht, weil der Gegner nach seinem Vorteil nachlässig wird.' }
    ],
    tasks: [ { type: 'go', to: 'play', label: 'Partie mit Coach spielen' }, { type: 'go', to: 'analysis', label: 'Eigene Partie analysieren' } ]
  }
];

window.THEMES = {
  mateIn1: 'Matt in 1', mateIn2: 'Matt in 2', mateIn3: 'Matt in 3', fork: 'Gabel', pin: 'Fesselung', skewer: 'Spieß',
  discoveredAttack: 'Abzug', doubleCheck: 'Doppelschach', hangingPiece: 'Hängende Figur', sacrifice: 'Opfer',
  deflection: 'Ablenkung', attraction: 'Hinlenkung', capturingDefender: 'Verteidiger schlagen', intermezzo: 'Zwischenzug',
  backRankMate: 'Grundreihenmatt', smotheredMate: 'Ersticktes Matt', kingsideAttack: 'Königsangriff', exposedKing: 'Offener König',
  trappedPiece: 'Gefangene Figur', promotion: 'Umwandlung', advancedPawn: 'Freibauer', quietMove: 'Ruhiger Zug',
  defensiveMove: 'Verteidigung', zugzwang: 'Zugzwang', xRayAttack: 'Röntgen', interference: 'Verstellung', clearance: 'Räumung',
  endgame: 'Endspiel', pawnEndgame: 'Bauernendspiel', rookEndgame: 'Turmendspiel', queenEndgame: 'Damenendspiel',
  opening: 'Eröffnung', middlegame: 'Mittelspiel'
};
