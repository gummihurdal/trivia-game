/* Every text of City, Country, River / Stadt Land Fluss, one table per language. */
Site.addWords({
  en: {
    lede: 'One letter, one word for each category, and the clock is running.',
    join: 'Join with a code', rules: 'Rules', start: 'Start the game', change: 'Change',
    way: 'How do you play?',
    phone: 'One phone, passed around', phoneHint: 'Each of you types in turn and hands the phone on; the points are counted for you.',
    own: 'Everyone on their own phone', ownHint: 'You get a short code; whoever types it in has the same letters and the same time.',
    paper: 'On paper', paperHint: 'You write by hand; the phone draws the letter, keeps the time and adds up the points.',
    players: 'Who is playing?',
    cats: 'Categories', classic: 'Classic', family: 'Family', hard: 'Hard', custom: 'Own choice', chosen: n => n === 1 ? '1 category chosen' : n + ' categories chosen', pick: 'Choose the categories', atMost: n => 'You can choose ' + n + ' categories at most.', needOne: 'Choose at least one category.',
    ownCat: 'Your own category', ownCatHolder: 'For example: something blue', add: 'Add', dropCat: c => 'Remove the category ' + c,
    rounds: 'Rounds', time: 'Time for each round', secs: n => n + ' s', noLimit: 'No limit', minutes: s => s === 60 ? '1 minute' : s % 60 ? s + ' seconds' : s / 60 + ' minutes',
    more: 'More rules', each: x => x + ' each', unlimited: 'no time limit',
    skip: 'Leave out hard letters', skipEn: 'No Q, X or Y.', skipDe: 'No C, Q, X or Y.',
    stop: 'The first to finish stops the round', stopPhone: 'On one phone: whoever fills in everything sets the time for those who follow.', stopOwn: 'Whoever has filled in everything calls “Stop!”, and everyone else taps “Finished”.', stopPaper: 'Whoever has written everything calls “Stop!” and ends the round on the phone.',
    points: 'Count 20, 10 and 5 points', pointsHint: '20 for the only answer, 10 for one nobody else has, 5 for a shared one. Off: 1 point for every valid answer.',

    joinTitle: 'Join a game', joinLede: 'The code is on the phone of the person who set up the game.', code: 'Game code', yourName: 'Your name', joinCheck: 'Check the code', joinGo: 'Join in', badCode: 'That code is not right. Check it sign by sign.',
    typeOwn: n => n === 1 ? 'This game has one category of your own making. Type it in as the host reads it out.' : 'This game has ' + n + ' categories of your own making. Type them in as the host reads them out.', ownN: n => 'Own category ' + n, fillOwn: 'Type in every own category first.',
    replace: 'Leave the game on this phone?', replaceText: 'A game is still in progress here. Joining the new one ends it.', replaceYes: 'Yes, join the new game',
    invite: 'The code for your game', inviteHow: 'Everyone else opens this page on their own phone, taps “Join with a code” and types this in.', inviteShare: 'Send an invitation', inviteText: code => 'Play City, Country, River with me. Game code: ' + code, readOwn: 'Read out these own categories; the others type them in:', everyone: 'Everyone is in', gameIs: 'This game',
    roundsN: n => n === 1 ? '1 round' : n + ' rounds',

    round: (i, n) => 'Round ' + i + ' of ' + n, handTo: n => 'Hand the phone to ' + n, handHint: 'Nobody else looks. The letter appears when you tap, then the clock runs.', handGo: n => 'I’m ' + n + ', go',
    fasterLimit: (n, time) => n + ' has filled in everything. You have ' + time + '.', yourTime: s => 'You have ' + s + '.', yourOpen: 'There is no time limit.',
    togetherTitle: 'Everyone together', togetherHint: 'When the host says “now”, everyone taps the button at the same moment.', togetherGo: 'Now', wrongRound: 'Not the same round as the others?', goRound: 'Go to round',
    paperTitle: 'Paper and pens ready?', paperHint2: 'Put the phone where everyone can see it.', paperGo: 'Draw the letter',
    getReady: 'Get ready', letterIs: l => 'The letter is ' + l,
    letter: 'Letter', timeLeft: s => s === 1 ? '1 second left' : s + ' seconds left', finished: 'Finished', finishAsk: 'Finish now?', finishEmpty: n => n === 0 ? 'Every field is filled in.' : n === 1 ? 'One field is still empty.' : n + ' fields are still empty.', finishYes: 'Yes, finished', keepOn: 'Keep writing',
    stopRound: 'Stop the round', stopAsk: 'Stop the round now?', stopText: 'Everyone puts their pens down.', stopYes: 'Yes, stop',
    timeUp: 'Time is up!',

    readTitle: l => 'Your answers with ' + l, readHint: 'Read them out one by one. The points go on the host’s phone.', none: 'no answer', nextRound: 'Next round', enter: 'Enter the points', toEnd: 'Finish the game',
    reviewTitle: 'Which answers count?', reviewHint: l => 'Letter ' + l + '. You decide together: strike out what does not count.', strike: 'Does not count', restore: 'Count it', anyway: 'Count it anyway',
    wrongLetter: l => 'does not begin with ' + l, struck: 'struck out', shared: 'shared', alone: 'only answer', plus: n => '+' + n, toBoard: 'To the scoreboard',
    enterTitle: 'Enter the points', enterHint: l => 'Letter ' + l + '. Go through the answers together, category by category.', byCat: 'By category', bySum: 'Only totals', enterHow: 'How do you enter them?', sumOf: n => 'Points of ' + n, pointsFor: (n, c) => n + ', ' + c, sumNow: 'Sum of this round',

    boardTitle: 'Scoreboard', after: (i, n) => 'After round ' + i + ' of ' + n, correct: 'Correct this round', endNow: 'End the game now', endAsk: 'End the game now?', endText: 'The rounds played so far count.', endYes: 'Yes, end it',
    wins: n => n + ' wins!', tie: n => 'A tie: ' + n, pts: n => n === 1 ? '1 point' : n + ' points', thisRound: n => 'this round +' + n, table: 'Round by round', roundCol: 'Round', total: 'Total', again: 'Play again', newSetup: 'New game', share: 'Share result', shareText: (scores, end) => 'City, Country, River: ' + scores + '. ' + end,
    allTitle: 'Well played!', allHint: 'The scoreboard is on the host’s phone. Here are all your answers.', joinNext: 'Join another game',

    paused: 'Game paused', pausedHint: 'Nothing is lost.', pausedWall: 'Nothing is lost. The clock of a running round goes on, as it does for the others.', goOn: 'Continue', newAsk: 'Start a new game?', newText: 'The game in progress ends. Names and settings stay.', newYes: 'Yes, new game', back: 'Back',

    rulesText: [
      ['The idea', ['A letter is drawn. For every category you look for a word that begins with it. With B: Berlin, Brazil, Brahmaputra.', 'When the time is up, you compare your answers and count the points. No letter comes twice in a game.']],
      ['Points', ['20 points if you are the only one with a valid answer in a category.', '10 points for an answer nobody else has.', '5 points if two or more of you have the same answer.', '0 points for an empty field, a wrong first letter or an answer the group does not accept.', 'If you prefer it simple, switch to 1 point for every valid answer.']],
      ['What counts', ['You decide together. The phone only checks the first letter, and you can overrule it.', 'Capitals, accents and spaces make no difference. Köln, Koeln and KÖLN are the same answer.', 'Ä counts as A, Ö as O and Ü as U.', 'A struck-out answer is treated as if the field were empty.']],
      ['Three ways to play', ['One phone: each of you types behind a “Hand the phone to …” screen. The phone counts the points.', 'Own phones: one of you sets up the game and reads out the code. Tap “Now” together. Then read your answers aloud; the host enters the points.', 'Paper: the phone draws the letter, keeps the time and adds up the points.']],
      ['The first to finish', ['If you switch this rule on, the round ends as soon as someone has a word for every category.', 'On one phone, that person’s time becomes the limit for those who follow, but never less than 10 seconds. A different player begins each round.']]
    ]
  },

  de: {
    lede: 'Ein Buchstabe, zu jeder Kategorie ein Wort, und die Uhr läuft.',
    join: 'Mit Code mitspielen', rules: 'Regeln', start: 'Spiel starten', change: 'Ändern',
    way: 'Wie spielt ihr?',
    phone: 'Ein Handy geht reihum', phoneHint: 'Jeder tippt, wenn er dran ist, und gibt das Handy weiter; die Punkte werden automatisch gezählt.',
    own: 'Jeder auf dem eigenen Handy', ownHint: 'Du bekommst einen kurzen Code; wer ihn eintippt, hat dieselben Buchstaben und dieselbe Zeit.',
    paper: 'Auf Papier', paperHint: 'Ihr schreibt von Hand; das Handy zieht den Buchstaben, stoppt die Zeit und zählt die Punkte zusammen.',
    players: 'Wer spielt mit?',
    cats: 'Kategorien', classic: 'Klassisch', family: 'Familie', hard: 'Schwer', custom: 'Eigene Auswahl', chosen: n => n === 1 ? '1 Kategorie gewählt' : n + ' Kategorien gewählt', pick: 'Kategorien auswählen', atMost: n => 'Du kannst höchstens ' + n + ' Kategorien wählen.', needOne: 'Wähle mindestens eine Kategorie.',
    ownCat: 'Deine eigene Kategorie', ownCatHolder: 'Zum Beispiel: etwas Blaues', add: 'Hinzufügen', dropCat: c => 'Kategorie ' + c + ' entfernen',
    rounds: 'Runden', time: 'Zeit pro Runde', secs: n => n + ' s', noLimit: 'Ohne Limit', minutes: s => s === 60 ? '1 Minute' : s % 60 ? s + ' Sekunden' : s / 60 + ' Minuten',
    more: 'Weitere Regeln', each: x => 'je ' + x, unlimited: 'ohne Zeitlimit',
    skip: 'Schwere Buchstaben weglassen', skipEn: 'Ohne Q, X und Y.', skipDe: 'Ohne C, Q, X und Y.',
    stop: 'Wer zuerst fertig ist, beendet die Runde', stopPhone: 'Auf einem Handy: Wer alles ausfüllt, gibt die Zeit für die Nächsten vor.', stopOwn: 'Wer alles ausgefüllt hat, ruft „Stopp!“, und alle anderen tippen auf „Fertig“.', stopPaper: 'Wer alles aufgeschrieben hat, ruft „Stopp!“ und beendet die Runde am Handy.',
    points: 'Mit 20, 10 und 5 Punkten zählen', pointsHint: '20 für die einzige Antwort, 10 für eine, die sonst niemand hat, 5 für eine gleiche. Aus: 1 Punkt für jede gültige Antwort.',

    joinTitle: 'Mitspielen', joinLede: 'Der Code steht auf dem Handy der Person, die das Spiel eingerichtet hat.', code: 'Spielcode', yourName: 'Dein Name', joinCheck: 'Code prüfen', joinGo: 'Mitspielen', badCode: 'Dieser Code stimmt nicht. Vergleiche ihn Zeichen für Zeichen.',
    typeOwn: n => n === 1 ? 'Dieses Spiel hat eine selbst erfundene Kategorie. Lass sie dir vorlesen und tippe sie ein.' : 'Dieses Spiel hat ' + n + ' selbst erfundene Kategorien. Lass sie dir vorlesen und tippe sie ein.', ownN: n => 'Eigene Kategorie ' + n, fillOwn: 'Tippe zuerst alle eigenen Kategorien ein.',
    replace: 'Das Spiel auf diesem Handy verlassen?', replaceText: 'Hier läuft noch ein Spiel. Wenn du beim neuen mitspielst, ist es beendet.', replaceYes: 'Ja, beim neuen mitspielen',
    invite: 'Der Code für euer Spiel', inviteHow: 'Alle anderen öffnen diese Seite auf dem eigenen Handy, tippen auf „Mit Code mitspielen“ und geben ihn ein.', inviteShare: 'Einladung senden', inviteText: code => 'Spiel mit mir Stadt Land Fluss. Spielcode: ' + code, readOwn: 'Lies diese eigenen Kategorien vor; die anderen tippen sie ein:', everyone: 'Alle sind dabei', gameIs: 'Dieses Spiel',
    roundsN: n => n === 1 ? '1 Runde' : n + ' Runden',

    round: (i, n) => 'Runde ' + i + ' von ' + n, handTo: n => 'Gib das Handy an ' + n + ' weiter', handHint: 'Niemand sonst schaut hin. Der Buchstabe erscheint, wenn du tippst, dann läuft die Uhr.', handGo: n => 'Ich bin ' + n + ', los',
    fasterLimit: (n, time) => n + ' hat alles ausgefüllt. Du hast ' + time + '.', yourTime: s => 'Du hast ' + s + '.', yourOpen: 'Es gibt kein Zeitlimit.',
    togetherTitle: 'Alle zusammen', togetherHint: 'Wer das Spiel eingerichtet hat, sagt „jetzt“, und alle tippen im selben Moment auf den Knopf.', togetherGo: 'Jetzt', wrongRound: 'Nicht in derselben Runde wie die anderen?', goRound: 'Zur Runde',
    paperTitle: 'Papier und Stifte bereit?', paperHint2: 'Leg das Handy so hin, dass alle es sehen.', paperGo: 'Buchstaben ziehen',
    getReady: 'Macht euch bereit', letterIs: l => 'Der Buchstabe ist ' + l,
    letter: 'Buchstabe', timeLeft: s => s === 1 ? 'noch 1 Sekunde' : 'noch ' + s + ' Sekunden', finished: 'Fertig', finishAsk: 'Schon fertig?', finishEmpty: n => n === 0 ? 'Alle Felder sind ausgefüllt.' : n === 1 ? 'Ein Feld ist noch leer.' : n + ' Felder sind noch leer.', finishYes: 'Ja, fertig', keepOn: 'Weiterschreiben',
    stopRound: 'Runde beenden', stopAsk: 'Die Runde jetzt beenden?', stopText: 'Alle legen die Stifte hin.', stopYes: 'Ja, beenden',
    timeUp: 'Die Zeit ist um!',

    readTitle: l => 'Deine Antworten mit ' + l, readHint: 'Lies sie der Reihe nach vor. Die Punkte kommen auf das Handy, auf dem das Spiel eingerichtet wurde.', none: 'keine Antwort', nextRound: 'Nächste Runde', enter: 'Punkte eintragen', toEnd: 'Spiel beenden',
    reviewTitle: 'Welche Antworten gelten?', reviewHint: l => 'Buchstabe ' + l + '. Ihr entscheidet gemeinsam: Streicht, was nicht gilt.', strike: 'Gilt nicht', restore: 'Gilt doch', anyway: 'Trotzdem gelten lassen',
    wrongLetter: l => 'beginnt nicht mit ' + l, struck: 'gestrichen', shared: 'doppelt', alone: 'einzige Antwort', plus: n => '+' + n, toBoard: 'Zum Punktestand',
    enterTitle: 'Punkte eintragen', enterHint: l => 'Buchstabe ' + l + '. Geht die Antworten gemeinsam durch, eine Kategorie nach der anderen.', byCat: 'Nach Kategorie', bySum: 'Nur Summen', enterHow: 'Wie tragt ihr sie ein?', sumOf: n => 'Punkte von ' + n, pointsFor: (n, c) => n + ', ' + c, sumNow: 'Summe dieser Runde',

    boardTitle: 'Punktestand', after: (i, n) => 'Nach Runde ' + i + ' von ' + n, correct: 'Diese Runde korrigieren', endNow: 'Spiel jetzt beenden', endAsk: 'Das Spiel jetzt beenden?', endText: 'Die bisher gespielten Runden zählen.', endYes: 'Ja, beenden',
    wins: n => n + ' gewinnt!', tie: n => 'Unentschieden: ' + n, pts: n => n === 1 ? '1 Punkt' : n + ' Punkte', thisRound: n => 'diese Runde +' + n, table: 'Runde für Runde', roundCol: 'Runde', total: 'Summe', again: 'Noch einmal spielen', newSetup: 'Neues Spiel', share: 'Ergebnis teilen', shareText: (scores, end) => 'Stadt Land Fluss: ' + scores + '. ' + end,
    allTitle: 'Gut gespielt!', allHint: 'Der Punktestand ist auf dem Handy, auf dem das Spiel eingerichtet wurde. Hier sind alle deine Antworten.', joinNext: 'Bei einem anderen Spiel mitspielen',

    paused: 'Spiel pausiert', pausedHint: 'Es geht nichts verloren.', pausedWall: 'Es geht nichts verloren. Die Uhr einer laufenden Runde läuft weiter, wie bei den anderen auch.', goOn: 'Weiterspielen', newAsk: 'Neues Spiel starten?', newText: 'Das laufende Spiel ist damit beendet. Namen und Einstellungen bleiben.', newYes: 'Ja, neues Spiel', back: 'Zurück',

    rulesText: [
      ['Darum geht es', ['Ein Buchstabe wird gezogen. Zu jeder Kategorie suchst du ein Wort, das damit beginnt. Mit B zum Beispiel: Berlin, Brasilien, Brahmaputra.', 'Wenn die Zeit um ist, vergleicht ihr eure Antworten und zählt die Punkte. Kein Buchstabe kommt in einem Spiel zweimal vor.']],
      ['Punkte', ['20 Punkte, wenn nur du in einer Kategorie eine gültige Antwort hast.', '10 Punkte für eine Antwort, die sonst niemand hat.', '5 Punkte, wenn mehrere von euch dieselbe Antwort haben.', '0 Punkte für ein leeres Feld, einen falschen Anfangsbuchstaben oder eine Antwort, die die Runde nicht gelten lässt.', 'Wer es einfach mag, stellt auf 1 Punkt für jede gültige Antwort um.']],
      ['Was gilt', ['Ihr entscheidet gemeinsam. Das Handy prüft nur den ersten Buchstaben, und auch da habt ihr das letzte Wort.', 'Großschreibung, Akzente und Leerzeichen spielen keine Rolle. Köln, Koeln und KÖLN sind dieselbe Antwort.', 'Ä zählt als A, Ö als O und Ü als U.', 'Eine gestrichene Antwort zählt wie ein leeres Feld.']],
      ['Drei Arten zu spielen', ['Ein Handy: Jeder tippt für sich, dazwischen steht „Gib das Handy an …“. Die Punkte zählt das Handy.', 'Eigene Handys: Eine Person richtet das Spiel ein und liest den Code vor. Tippt gemeinsam auf „Jetzt“. Danach lest ihr eure Antworten vor, und die Punkte werden auf dem ersten Handy eingetragen.', 'Papier: Das Handy zieht den Buchstaben, stoppt die Zeit und zählt die Punkte zusammen.']],
      ['Wer zuerst fertig ist', ['Mit dieser Regel endet die Runde, sobald jemand zu jeder Kategorie ein Wort hat.', 'Auf einem Handy wird die Zeit dieser Person zum Limit für die Nächsten, aber nie weniger als 10 Sekunden. Jede Runde fängt jemand anderes an.']]
    ]
  }
});
