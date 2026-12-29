/* Every text of Trivia Duel, one table per language. */
Site.addWords({
  en: {
    lede: 'Everyone gets their own questions. Whoever has the most right answers wins.',
    players: 'Who is playing?', count: 'Questions for each player', all: n => 'All (' + n + ')', limit: 'Time for each question', noLimit: 'No limit', secs: n => n + ' s',
    whoStarts: 'Who starts?', whoNext: 'Whose turn is it?', perPlayer: n => n + ' questions each',
    start: 'Start', goOnAt: n => 'Continue at question ' + n, seeResult: 'See result',
    scores: 'Scores so far', notYet: 'not played yet', soFar: (s, n) => s + ' right out of ' + n + ' so far',
    names: 'Change names', saveNames: 'Save names', newGame: 'New game', newGameAsk: 'Start a new game?', newGameText: 'Scores go back to zero and the questions are mixed again. The names stay.', newGameYes: 'Yes, new game',
    questionOf: (i, n) => 'Question ' + i + ' of ' + n, points: n => n + ' right', secondsLeft: n => n === 1 ? '1 second left' : n + ' seconds left',
    right: 'Right!', wrong: a => 'Not quite. The right answer is ' + a + '.', late: a => 'Time is up. The right answer is ' + a + '.', next: 'Next question', rightMark: 'right answer', wrongMark: 'your answer',
    yourScore: n => n + ', your score', handTo: n => 'Now give the phone to ' + n + '.', nextPlayer: n => 'I’m ' + n + ', start', back: 'To the overview',
    wins: n => n + ' wins!', tie: names => 'A tie: ' + names, percent: n => n + '% right', result: 'Result', rematch: 'Rematch', share: 'Share result',
    missed: (who, n) => who + ': ' + (n === 1 ? '1 question missed' : n + ' questions missed'), answerIs: a => 'Right answer: ' + a,
    shareText: (scores, end) => 'Trivia Duel: ' + scores + '. ' + end,
    geo: 'Geography', space: 'Space', art: 'Art, music and books', science: 'Science', history: 'History', nature: 'Animals and nature', body: 'The human body', world: 'Countries and people', sport: 'Sport and games', numbers: 'Numbers'
  },
  de: {
    lede: 'Jeder bekommt eigene Fragen. Wer am meisten richtig beantwortet, gewinnt.',
    players: 'Wer spielt mit?', count: 'Fragen pro Spieler', all: n => 'Alle (' + n + ')', limit: 'Zeit pro Frage', noLimit: 'Ohne Limit', secs: n => n + ' s',
    whoStarts: 'Wer fängt an?', whoNext: 'Wer ist dran?', perPlayer: n => 'je ' + n + ' Fragen',
    start: 'Start', goOnAt: n => 'Weiter bei Frage ' + n, seeResult: 'Ergebnis ansehen',
    scores: 'Zwischenstand', notYet: 'noch nicht gespielt', soFar: (s, n) => 'bisher ' + s + ' von ' + n + ' richtig',
    names: 'Namen ändern', saveNames: 'Namen speichern', newGame: 'Neues Spiel', newGameAsk: 'Neues Spiel starten?', newGameText: 'Die Punkte gehen auf null und die Fragen werden neu gemischt. Die Namen bleiben.', newGameYes: 'Ja, neues Spiel',
    questionOf: (i, n) => 'Frage ' + i + ' von ' + n, points: n => n + ' richtig', secondsLeft: n => n === 1 ? 'noch 1 Sekunde' : 'noch ' + n + ' Sekunden',
    right: 'Richtig!', wrong: a => 'Leider nicht. Richtig ist: ' + a + '.', late: a => 'Die Zeit ist um. Richtig ist: ' + a + '.', next: 'Nächste Frage', rightMark: 'richtige Antwort', wrongMark: 'deine Antwort',
    yourScore: n => n + ', dein Ergebnis', handTo: n => 'Gib das Handy jetzt an ' + n + ' weiter.', nextPlayer: n => 'Ich bin ' + n + ', los', back: 'Zur Übersicht',
    wins: n => n + ' gewinnt!', tie: names => 'Unentschieden: ' + names, percent: n => n + ' % richtig', result: 'Ergebnis', rematch: 'Revanche', share: 'Ergebnis teilen',
    missed: (who, n) => who + ': ' + (n === 1 ? '1 Frage verpasst' : n + ' Fragen verpasst'), answerIs: a => 'Richtig ist: ' + a,
    shareText: (scores, end) => 'Trivia-Duell: ' + scores + '. ' + end,
    geo: 'Geografie', space: 'Weltraum', art: 'Kunst, Musik und Bücher', science: 'Wissenschaft', history: 'Geschichte', nature: 'Tiere und Natur', body: 'Der menschliche Körper', world: 'Länder und Leute', sport: 'Sport und Spiel', numbers: 'Zahlen'
  }
});
