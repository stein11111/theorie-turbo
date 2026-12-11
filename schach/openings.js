// Repertoire: Weiß 1.e4 (Italienisch + Anti-Systeme), Schwarz: Caro-Kann gegen 1.e4, Slawisch gegen 1.d4
window.OPENINGS = [
  {
    id: 'ital', name: 'Italienisch', side: 'w', group: 'Weiß mit 1.e4',
    intro: 'Deine Hauptwaffe gegen 1...e5. Schnelle Entwicklung, Läufer auf c4 zielt auf f7, langsamer Aufbau mit c3 + d3 und später d4. So spielen Magnus Carlsen und die Top-10 heute.',
    lines: [
      { name: 'Giuoco Pianissimo', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 Nbd2',
        idea: 'c3 bereitet d4 vor, d3 schützt e4. Nach Re1 und Nbd2-f1-g3 greifst du am Königsflügel an.' },
      { name: 'Zweispringer mit d3', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3 Na5 Bb5 a6 Ba4 b5 Bc2',
        idea: 'Gegen 3...Nf6 einfach e4 mit d3 decken. Will Schwarz deinen Läufer mit Na5 jagen, rettest du ihn nach c2 – dort zielt er auf den König.' },
      { name: 'Ungarisch / passiv', moves: 'e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 d5 Nb8 Bd3 Nf6 c4 O-O Nc3',
        idea: 'Spielt Schwarz passiv, besetzt du sofort mit d4-d5 das Zentrum. Läufer nach d3, dann c4 – du hast viel mehr Raum.' },
      { name: 'Philidor-Verteidigung', moves: 'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bf4 O-O Qd2',
        idea: 'Gegen 2...d6 sofort d4. Nach dem Abtausch hast du freies Spiel, Dame + Läufer auf der Diagonale und lange Rochade ist möglich.' },
      { name: 'Petrow', moves: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4',
        idea: 'Erst Bauer nehmen, Springer zurück, dann holt Schwarz e4. Mit d4, Bd3 und c4 greifst du den Springer und das Zentrum an. Achtung: Nach 3...Nxe4?? kommt 4.Qe2!' }
    ]
  },
  {
    id: 'alapin', name: 'Gegen Sizilianisch: Alapin', side: 'w', group: 'Weiß mit 1.e4',
    intro: 'Statt dich durch tausende Zeilen Sizilianisch zu kämpfen, spielst du 2.c3 und baust ein großes Bauernzentrum mit d4.',
    lines: [
      { name: '2...d5', moves: 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O cxd4 cxd4 Be7 Nc3 Qd6',
        idea: 'Nach dem Damentausch-Versuch bleibt dir ein Isolani auf d4 – aber aktive Figuren und Angriff. Nc3 mit Tempo auf die Dame.' },
      { name: '2...Nf6', moves: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7',
        idea: 'Bauer nach e5 vertreibt den Springer. Mit Bc4 und Bb5 drückst du auf die Fesselung, dein Zentrum ist stark.' },
      { name: '2...e6', moves: 'e4 c5 c3 e6 d4 d5 exd5 exd5 Nf3 Nc6 Be2 Nf6 O-O Be7',
        idea: 'Ruhige Struktur. Merke: Entwicklung zuerst, dann Te1 und Läufer auf e3 oder g5.' }
    ]
  },
  {
    id: 'french', name: 'Gegen Französisch: Vorstoß', side: 'w', group: 'Weiß mit 1.e4',
    intro: 'Mit 3.e5 nimmst du Schwarz Raum weg. Schwarz greift die Bauernkette mit c5 und Qb6 an, du hältst d4.',
    lines: [
      { name: 'Hauptvariante', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Rb1 Bd7 g3',
        idea: 'a3 droht b4. Nach ...c4 ist der Damenflügel zu – du spielst am Königsflügel mit h4/Bh3.' },
      { name: '5...Bd7', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7 Be2 Nge7 O-O Ng6 g3',
        idea: 'Einfache Entwicklung. g3 nimmt dem Springer g6 das Feld f4.' }
    ]
  },
  {
    id: 'ckw', name: 'Gegen Caro-Kann: Vorstoß', side: 'w', group: 'Weiß mit 1.e4',
    intro: 'Short-System: e5, Nf3, Be2 – solide und gefährlich. Schwarz bekommt keinen leichten Ausgleich.',
    lines: [
      { name: 'Short-System', moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c4',
        idea: 'Be3 deckt d4 gegen ...c5. Mit c4 öffnest du das Spiel, wenn Schwarz noch nicht rochiert hat.' }
    ]
  },
  {
    id: 'scandi', name: 'Gegen Skandinavisch', side: 'w', group: 'Weiß mit 1.e4',
    intro: 'Schwarz bringt die Dame früh raus – du entwickelst mit Tempo.',
    lines: [
      { name: '3...Qa5', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6',
        idea: 'Jeder Zug entwickelt eine Figur. Bd2 droht später Nd5 mit Abzug auf die Dame.' },
      { name: '3...Qd6', moves: 'e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6 Be2 Nc6 O-O Bf5 Be3',
        idea: 'Ruhig entwickeln, Rochade, dann Ne5 oder d5 im richtigen Moment.' }
    ]
  },
  {
    id: 'ck', name: 'Caro-Kann (Schwarz)', side: 'b', group: 'Schwarz gegen 1.e4',
    intro: '1...c6 und 2...d5: Die Profi-Waffe für Schwarz. Super solide, wenig Fallen, gute Endspiele.',
    lines: [
      { name: 'Klassisch', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bd2 Ngf6 O-O-O Be7',
        idea: 'Dein Läufer kommt vor e6 raus. Auf h4 antwortest du h6, damit der Läufer nicht gefangen wird.' },
      { name: 'Vorstoß', moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7',
        idea: 'Läufer raus, dann e6 und c5 – du greifst die weiße Kette an der Basis d4 an.' },
      { name: 'Abtausch', moves: 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Nf3 e6 Nbd2 Bd6 Bxd6 Qxd6 O-O O-O',
        idea: 'Bg4 bevor e6 – so bleibt dein guter Läufer aktiv. Später Minoritätsangriff mit b5-b4.' },
      { name: 'Panow-Angriff', moves: 'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O Re1 Bf6',
        idea: 'Weiß bekommt einen Isolani. Blockiere ihn mit Figuren auf d5 und tausche ab – Endspiele sind gut für dich.' },
      { name: '2.Nc3 / Zwei Springer', moves: 'e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 e6 d4 Nf6 Bd3 dxe4 Nxe4 Qxd4',
        idea: 'Weiß opfert den d-Bauern als Gambit. Du nimmst ihn mit der Dame – laut Engine ausgeglichen, aber du hast einen Bauern mehr und musst nur sauber entwickeln.' }
    ]
  },
  {
    id: 'slav', name: 'Slawisch (Schwarz)', side: 'b', group: 'Schwarz gegen 1.d4',
    intro: 'Gegen 1.d4 und 2.c4 spielst du ...c6 – gleiche Struktur wie Caro-Kann, du lernst nur ein System!',
    lines: [
      { name: 'Hauptvariante', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7 Qe2 O-O',
        idea: 'Du nimmst c4, Weiß holt ihn zurück. Dein Läufer f5 ist schon draußen – keine Probleme mit der Entwicklung.' },
      { name: 'Abtauschvariante', moves: 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Nf3 e6 Bb5 Nd7 Qa4 Rc8',
        idea: 'Symmetrisch, aber du spielst aktiv: Tc8 gegen die Fesselung, später Bd6.' },
      { name: 'Mit 4.e3', moves: 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Nh4 Bg6 Nxg6 hxg6',
        idea: 'Weiß holt sich das Läuferpaar, dafür bekommst du eine offene h-Linie für deinen Turm.' },
      { name: 'Gegen das London-System', moves: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 b6',
        idea: 'Gegen London sofort c5 und Bd6 – der Läufer tauscht den gefährlichen weißen f4-Läufer ab.' }
    ]
  }
];
