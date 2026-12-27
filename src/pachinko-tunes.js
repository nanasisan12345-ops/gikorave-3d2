// The music of the three pachinko machines, written for them. Plain data: every bar has eight places for
// the melody (a number starts a note, . lets it ring, - ends it) and sixteen for the drums.
// Drums: T t taiko, k its rim, C c hand gong open and damped, K kick, S snare, h H hi-hat, Y cymbal.
const bars = text => text.trim().split('|').map(b => b.trim().split(/\s+/))
const chords = { Eb: [39, 58, 63, 67], Ab: [44, 60, 63, 68], Cm: [36, 60, 63, 67], Gm: [43, 58, 62, 67], Dsus: [38, 57, 62, 67], Bb7: [46, 62, 65, 68], F7: [41, 57, 63, 69], A7: [45, 61, 64, 67], D7: [38, 60, 66, 69], G7: [43, 59, 65, 67], Cmaj: [36, 59, 64, 67], Fmaj: [41, 60, 64, 69], C: [36, 60, 64, 67], D: [38, 62, 66, 69], Dm: [38, 62, 65, 69], E: [40, 59, 64, 68], Em: [40, 59, 64, 67], F: [41, 60, 65, 69], G: [43, 59, 62, 67], A: [45, 61, 64, 69], Am: [45, 60, 64, 69], Bm: [47, 62, 66, 71], Bb: [46, 62, 65, 70], D5: [38, 57, 62, 69], G5: [43, 55, 62, 67], A5: [45, 57, 64, 69] }
const tune = v => ({ swing: 0, key: 0, lead: 'flute', back: 'pluck', bass: '', chop: '', drums: [''], ...v, melody: bars(v.melody), chords: v.chords.split(' ').map(n => chords[n]) })

const festival = {
  // While balls fly: a festival far off. The flute rests every third line.
  calm: tune({
    bpm: 106, swing: .15, level: .40, bass: '1.....5.', chop: 'x.....x...x.....',
    drums: ['T.....t.T..t....', 'T.....t.k.k.t...', 'T.c.c.tcT.cc.c..', 'T.cct.c.k.kkt.t.'],
    chords: 'D5 D5 G5 D5 D5 G5 A5 D5 D5 D5 G5 A5 G5 G5 D5 A5 G5 A5 D5 D5 D5 G5 A5 A5',
    melody: `81 . 83 81 79 . 76 . | 74 . 76 79 76 . . - | 79 . 81 83 86 . 83 81 | 79 . 81 . . . - .
      | 81 . 83 81 79 . 76 . | 74 . 71 74 76 . . - | 74 76 79 81 79 . 76 74 | 74 . . . . - . .
      | - . . . . . . . | - . . . . . . . | - . . . . . . . | - . . . . . 79 81
      | 86 . . 83 81 . 83 . | 86 . 88 86 83 . . - | 81 . 83 81 79 76 79 . | 81 . . . . . - .
      | 83 . 86 83 81 . 79 . | 76 . 79 81 79 . . - | 74 76 79 76 74 . 71 . | 74 . . . . - . .
      | - . . . . . . . | - . . . . . . . | - . . . . . . . | - . . . . . . .`,
  }),
  // The short time of help: light and quick on its feet.
  help: tune({
    bpm: 132, swing: .12, level: .66, lead: 'mallet', bass: '1..1.5..', chop: '..x...x...x...x.',
    drums: ['K...h.h.S...h.h.', 'K...h.hkS...h.hh', 'K..kh.h.S...h.h.', 'K...h.h.S.k.S.kk'],
    chords: 'G Em C D G Em C G C D Bm Em C D G D',
    melody: `79 . 83 86 . 83 79 . | 76 . 79 83 . 79 76 . | 76 . 79 84 . 83 81 . | 81 . . . 78 . 81 .
      | 83 . 86 . 88 86 83 . | 88 . 86 . 83 . 79 . | 81 . 83 81 79 . 76 . | 79 . . . . - . .
      | 84 . 83 . 81 . 79 . | 81 . 83 . 86 . . . | 86 . 85 . 83 . 78 . | 79 . 83 . 88 . . -
      | 84 . 88 . 86 . 84 . | 83 . 81 . 78 . 81 . | 79 . 83 . 86 . 91 . | 90 . . . 86 . . -`,
  }),
  // Between two wins: the fastest tune, a tone higher with every win of the chain.
  rush: tune({
    bpm: 168, level: .56, lead: 'synth', back: 'stab', bass: '11811181', chop: 'x..x..x...x.x...',
    drums: ['K.h.S.h.K.hKS.h.', 'K.h.S.hKK.h.S.hh', 'K.h.S.h.K.hKS.hc', 'K.hKS.h.KKS.SkSS'],
    chords: 'F G Em Am F G Am Am Dm G C E F G Am Am',
    melody: `81 . 81 84 . 84 83 81 | 79 . 79 83 . 83 81 79 | 76 . 79 . 83 . 81 79 | 81 . . . 76 79 81 .
      | 84 . 84 86 . 84 83 81 | 83 . 83 86 . 83 81 79 | 81 . 84 . 88 . 86 84 | 86 . . 84 81 . . -
      | 86 . . 84 86 . 88 . | 86 . 83 . 79 . 83 . | 84 . . 83 84 . 86 . | 83 . 80 . 76 . 80 83
      | 84 . 84 86 . 88 . 86 | 86 . 86 88 . 91 . 88 | 88 . . 86 84 . 81 . | 81 . . . - 76 79 80`,
  }),
  // The great pocket is open.
  win: tune({
    bpm: 150, level: .56, lead: 'horn', bass: '1.5.1.5.', chop: '..x...x...x...x.',
    drums: ['K...S..kK.K.S...', 'K..cS.c.K.KcS.c.', 'K...S..kK.K.S.k.', 'K.K.S.S.K.KkSSSS'],
    chords: 'C F G C Am Em F G C F G C F G C G',
    melody: `79 . 84 . 88 . 84 . | 86 84 81 . 84 . . - | 83 . 86 . 91 . 88 . | 88 86 84 . 79 . . -
      | 81 . 84 . 88 . 86 84 | 83 . 79 . 83 . . - | 81 . 84 86 84 . 81 . | 86 . . . 83 . 86 .
      | 88 . 88 86 84 . 79 . | 81 . 84 . 89 . . - | 91 . 89 . 86 . 83 . | 84 . . 86 88 . . -
      | 89 . 88 . 86 . 84 . | 86 . 83 . 79 . 83 . | 84 . . . 88 . 91 . | 91 . . . . - . .`,
  }),
  // Three sevens have a tune of their own.
  seven: tune({
    bpm: 160, level: .60, lead: 'horn', back: 'stab', bass: '11511151', chop: 'x..x..x.x..x..x.',
    drums: ['K.h.S.h.K.hKS.h.', 'K.hcS.hcK.hKS.hc', 'K.h.S.h.K.hKS.h.', 'K.K.SkS.K.KkSSSS'],
    chords: 'D A Bm G G D Em A D A G A G A D D',
    melody: `86 . . 86 88 . 90 . | 88 . . 85 81 . 85 . | 86 . 85 . 83 . 86 . | 83 . . . 79 81 83 .
      | 83 . . 83 86 . 88 . | 90 . . 88 86 . 90 . | 91 . 90 . 88 . 86 . | 88 . . . 85 . 88 .
      | 93 . . 90 . . 86 . | 88 . . 85 . . 81 . | 83 86 91 . 90 . 88 . | 88 . 90 . 88 . 85 .
      | 86 . 91 . . 90 88 . | 90 . 88 . . 85 88 . | 86 . . . 90 . 93 . | 86 . . . . - 81 85`,
  }),
  // Two alike. The key climbs with every bar.
  reach: tune({
    bpm: 138, level: .52, climb: 1, lead: 'none', back: 'tremble', bass: '11.11.11', chop: 'x.x.x.x.x.x.x.x.',
    drums: ['T...t.t.T...t.t.', 'T..tt.t.T..tt.tt', 'TtttTtttTtttTttt'], chords: 'D5 D5 Bb D5', melody: '- . . . . . . .',
  }),
  // After the goldfish on tiptoe.
  fish: tune({
    bpm: 138, level: .62, climb: 1, lead: 'mallet', back: 'pluck', bass: '1...1.5.', chop: '....x.......x...',
    drums: ['t...k...t...k...', 't..kk...t..kk.k.', 'T.kkt.kkT.kkt.kk', 'TtkkTtkkTtkkTtkk'], chords: 'Dm Dm Bb A Dm',
    melody: '74 - 77 - 81 80 81 - | 74 - 77 - 82 81 82 - | 77 - 82 - 86 85 86 - | 85 - 81 - 79 - 76 - | 86 85 86 85 86 85 86 85',
  }),
  // The rocket climbs.
  fire: tune({
    bpm: 156, level: .56, climb: 1, lead: 'horn', back: 'stab', bass: '11111111', chop: 'x.....x.....x...',
    drums: ['T..tT..tT.T.TtTt', 'T..tT..tT.T.TtTt', 'TkktTkktTkktTktt', 'TtttTtttTtttTttt'], chords: 'Dm Bb C Dm Bb',
    melody: '74 . . 77 . . 81 . | 82 . . 81 . . 77 . | 79 . . 76 . . 84 . | 86 . . 81 . . 86 . | 89 . . 86 . . 89 .',
  }),
  // The shrine goes up the hill: drums and shouts, no hurry at first.
  parade: tune({
    bpm: 126, level: .60, lead: 'flute', back: 'stab', bass: '1.1.1.11', chop: 'x...x...x...x.x.', climb: .5,
    drums: ['T..tT.t.T..tT.tt', 'T.ctT.c.T.ctT.cc', 'T.t.T.t.T.ttTttt', 'T.ctTktkT.ctTttt', 'TtTtTtTtTtTtTttt'],
    chords: 'D5 D5 G5 A5 D5 G5 A5 D5 Dm Bb',
    melody: `74 . 74 76 79 . 76 . | 74 . 71 . 74 . . - | 79 . 79 81 83 . 81 . | 81 . 79 . 76 . . -
      | 81 . 81 83 86 . 83 . | 83 . 81 . 79 . 81 83 | 81 . . 83 85 . 88 . | 86 . . . 81 . 86 .
      | 86 . 89 . 86 . 81 . | 86 . 89 . 91 . 93 .`,
  }),
}

// ネコの洋菓子店: a tea room with a music box, then a toy orchestra in a hurry.
const sweets = {
  calm: tune({
    bpm: 112, swing: .16, level: .42, lead: 'mallet', back: 'pluck', bass: '1...5...', chop: '....x.x.....x.x.',
    drums: ['K...h...k...h.h.', 'K...h...k...h.kh', 'K...h.h.k...h...', 'K...h...k.k.h.hh'],
    chords: 'Cmaj Am Dm G7 Cmaj Em Fmaj G7 Am Em Fmaj C Dm G7 Cmaj Cmaj Fmaj Em Dm G7 Fmaj G7 Cmaj Cmaj',
    melody: `79 . 76 . 84 . 83 . | 81 . 79 . 76 . . - | 77 . 81 . 86 . 84 . | 83 . . 81 79 . . -
      | 79 . 84 . 88 . 86 . | 83 . 79 . 83 . . - | 81 . 84 . 88 . 84 . | 86 . . . 83 . 79 .
      | 84 83 84 . 81 . 76 . | 79 78 79 . 76 . 71 . | 77 . 81 . 84 83 81 . | 79 . . . 76 . . -
      | 77 79 81 . 86 . 84 . | 83 . 86 . 91 . 89 . | 88 . . . 84 . . . | - . . . . . . .
      | - . . . . . . . | - . . . . . . . | - . . . . . . . | - . . . 79 81 83 .
      | 84 . 81 . 77 . 81 . | 83 . 79 . 86 . 83 . | 84 . . . . . . . | - . . . . . . .`,
  }),
  // The second helping: eight turns, and every one could be it.
  rush: tune({
    bpm: 158, level: .58, lead: 'synth', back: 'stab', bass: '1.5.1.55', chop: '..x...x...x...x.',
    drums: ['K.h.S.h.K.h.S.hh', 'K.h.S.hKK.h.S.h.', 'K.h.S.h.K.hkS.hk', 'K.hKS.h.KkS.SSSS'],
    chords: 'C G Am Em F C Dm G7 C G Am Em F G7 C C',
    melody: `84 . 84 86 88 . 84 . | 83 . 83 84 86 . 83 . | 81 . 84 . 88 . 86 84 | 83 . 79 . 76 . 79 .
      | 81 . 81 83 84 . 81 . | 79 . 84 . 88 . . - | 86 . 84 . 81 . 86 . | 83 . . 86 91 . . -
      | 91 . 88 . 84 . 88 . | 91 . 86 . 83 . 86 . | 88 . 84 . 81 84 88 . | 86 . 83 . 79 83 86 .
      | 84 81 84 . 89 . 88 86 | 86 83 86 . 91 . 89 86 | 88 . 91 . 96 . 91 . | 96 . . . - . 79 83`,
  }),
  win: tune({
    bpm: 144, swing: .10, level: .58, lead: 'horn', back: 'pluck', bass: '1...5...', chop: '..x...x...x...x.',
    drums: ['K...S...K.K.S...', 'K..cS..cK.KcS..c', 'K...S...K.K.S.k.', 'K.K.S.S.KkKkSSSS'],
    chords: 'F C G7 C F C D7 G7 F G7 Em Am Dm G7 C C',
    melody: `81 . 84 . 89 . 88 86 | 84 . 88 . 91 . . - | 89 . 86 . 83 . 86 . | 88 . . 86 84 . . -
      | 81 . 84 . 89 . 91 89 | 88 . 84 . 79 . . - | 90 . 86 . 81 . 86 . | 91 . . . 86 . 83 .
      | 89 . 89 88 86 . 84 . | 86 . 86 84 83 . 79 . | 83 . 88 . 91 . 88 . | 84 . 88 . 81 . . -
      | 86 84 81 . 86 . 89 . | 88 86 83 . 86 . 91 . | 96 . 91 . 88 . 91 . | 96 . . . . - . .`,
  }),
  seven: tune({
    bpm: 164, level: .60, lead: 'horn', back: 'stab', bass: '15151515', chop: 'x..x..x.x..x..x.',
    drums: ['K.h.S.h.K.hKS.h.', 'K.hcS.hcK.hKS.hc', 'K.h.S.hKK.h.S.h.', 'K.K.SkS.KkKkSSSS'],
    chords: 'C Am F G7 C E Am D7 F G7 Em Am Dm G7 C C',
    melody: `84 . 88 . 91 . 96 . | 93 . 91 . 88 . 84 . | 89 . 88 86 84 . 81 . | 83 . 86 . 91 . . -
      | 84 . 88 . 91 . 96 . | 92 . 88 . 83 . 88 . | 93 . . 91 88 . 84 . | 90 . 93 . 86 . . -
      | 93 . 93 91 89 . 84 . | 91 . 91 89 86 . 83 . | 88 . 91 . 95 . 91 . | 93 . . 88 84 . . -
      | 86 . 89 . 93 . 89 . | 95 . 91 . 89 . 86 . | 96 . . 91 . . 88 . | 96 . . . . - 79 83`,
  }),
  reach: tune({
    bpm: 144, level: .50, climb: 1, lead: 'none', back: 'tremble', bass: '1.1.1.1.', chop: 'x.x.x.x.x.x.x.x.',
    drums: ['h.h.k.h.h.h.k.h.', 'hhh.k.hhhhh.k.hh', 'hhhhkhhhhhhhkkkk'], chords: 'C C Am G7', melody: '- . . . . . . .',
  }),
  // One puff on the other: light steps upward.
  puff: tune({
    bpm: 140, level: .62, climb: 1, lead: 'mallet', back: 'pluck', bass: '1...5...', chop: '..x...x...x...x.',
    drums: ['k...h...k...h...', 'k..kh...k..kh.k.', 'k.kkh.k.k.kkh.kk', 'kkkkhkkkkkkkhkkk'], chords: 'C C Fmaj G7 C',
    melody: '72 - 76 - 79 - 84 - | 76 - 79 - 84 - 88 - | 77 - 81 - 84 - 89 - | 79 - 83 - 86 - 91 - | 91 88 91 88 91 88 91 88',
  }),
  // Something swells.
  oven: tune({
    bpm: 120, level: .60, climb: 1, lead: 'horn', back: 'tremble', bass: '1.1.1.1.', chop: 'x..x..x.x..x..x.',
    drums: ['K.......K.......', 'K...K...K...K...', 'K.K.K.K.K.K.K.K.', 'KkKkKkKkKkKkKkKk'], chords: 'Am Am Fmaj E Am',
    melody: '69 . . . 72 . 76 . | 76 . . . 72 . 76 . | 77 . . . 81 . 84 . | 80 . . . 83 . 88 . | 84 . 88 . 84 . 88 .',
  }),
  cake: tune({
    bpm: 132, swing: .08, level: .62, climb: .5, lead: 'mallet', back: 'stab', bass: '1.5.1.5.', chop: '..x...x...x...x.',
    drums: ['K...h.h.S...h.h.', 'K...h.h.S...h.hh', 'K..kh.h.S..kh.h.', 'K..kh.hkS..kh.hk', 'KkKkSkSkKkKkSSSS'],
    chords: 'C Am Fmaj G7 C E Am D7 Fmaj G7 C',
    melody: `76 . 79 . 84 . 79 . | 81 79 76 . 72 . 76 . | 77 . 81 . 84 . 81 . | 79 . 83 . 86 . . -
      | 84 . 88 . 91 . 88 . | 88 . 83 . 80 . 83 . | 84 . 88 . 93 . 88 . | 90 . 86 . 81 . 86 .
      | 89 . 88 . 86 . 84 . | 86 . 89 . 91 . 95 . | 96 . 91 . 96 . 91 .`,
  }),
}
sweets.help = sweets.rush

// 忍びの黒猫: a low string in the dark, then steel and drums. D, E flat, G, A, B flat.
const ninja = {
  calm: tune({
    bpm: 98, level: .44, lead: 'string', back: 'pluck', bass: '1.......', chop: 'x.......x.....x.',
    drums: ['T.......k.......', 'T.......k...t...', 'T.....t.k.......', 'T..t....k.k.t.t.'],
    chords: 'Dm Dm Gm Dm Bb Gm A Dm Gm Dm Eb A Bb Gm Dm Dm Dm Gm Eb A',
    melody: `74 . . 75 74 . 70 . | 69 . . . . . - . | 67 . 70 . 74 . 75 . | 74 . . . . . - .
      | 77 . . 74 77 . 79 . | 79 . 77 . 74 . 70 . | 69 . 70 69 67 . 64 . | 62 . . . . . - .
      | - . . . . . . . | - . . . . . . . | - . . . . . . . | - . . . 69 . 70 .
      | 74 . 77 . 82 . 81 . | 79 . 77 79 74 . . - | 74 75 74 70 69 . 67 . | 69 . . . . . - .
      | - . . . . . . . | - . . . . . . . | - . . . . . . . | - . . . . . . .`,
  }),
  // The hour of the ninja: on light feet.
  help: tune({
    bpm: 138, level: .62, lead: 'string', back: 'pluck', bass: '1..1..1.', chop: 'x..x..x...x...x.',
    drums: ['K..h..h.S..h..h.', 'K..h..hkS..h.kh.', 'T..h..h.S..h..h.', 'T.tth.h.S.k.Skkk'],
    chords: 'Dm Bb Gm A Dm Bb Eb A Gm Dm Bb A Dm Dm',
    melody: `74 . 74 77 . 74 70 . | 74 . 77 82 . 81 77 . | 79 . 79 82 . 79 74 . | 76 . 73 . 69 . . -
      | 74 . 74 77 . 81 82 . | 86 . 82 . 77 . 82 . | 87 . 86 . 82 . 79 . | 81 . . . 85 . . -
      | 82 . 81 79 . 77 79 . | 77 . 74 70 . 69 70 . | 74 . 77 . 82 . 86 . | 85 . 81 . 76 . 81 .
      | 86 . . 82 . . 81 . | 74 . . . - . . .`,
  }),
  rush: tune({
    bpm: 176, level: .56, lead: 'synth', back: 'stab', bass: '11111111', chop: 'x..x..x.x..x.x..',
    drums: ['K.h.S.h.K.hKS.hT', 'K.hTS.hKK.h.S.hT', 'K.h.S.h.K.hKS.tt', 'KkhKSkh.KKS.SSSS'],
    chords: 'Dm Bb C Dm Gm Bb A A Dm Bb C Am Gm A Dm Dm',
    melody: `86 . 86 84 86 . 89 . | 86 . 84 82 81 . 77 . | 79 . 79 81 84 . 82 81 | 81 . . . 74 77 81 .
      | 82 . 82 81 82 . 86 . | 89 . 86 . 82 . 81 82 | 81 . 85 . 88 . 85 . | 88 . . 91 88 . 85 .
      | 93 . . 91 89 . 86 . | 89 . . 86 82 . 86 . | 88 . 86 84 79 . 84 . | 84 . 81 . 76 . 81 .
      | 82 81 79 . 82 . 86 . | 85 . 88 . 91 . 88 85 | 86 . 86 . . 84 86 . | 86 . . . - 81 84 85`,
  }),
  win: tune({
    bpm: 154, level: .56, lead: 'horn', back: 'stab', bass: '1.111.11', chop: '..x...x...x...x.',
    drums: ['T...S..tT.T.S...', 'T..tS..tT.T.S.tt', 'K...S..KT.K.S...', 'T.T.S.S.TtTtSSSS'],
    chords: 'Bb C Dm Dm Bb C A Dm Gm C F Bb Gm A Dm Dm',
    melody: `86 . 84 82 81 . 82 . | 84 . 82 81 79 . 76 . | 81 . . 77 74 . 77 . | 81 . . . - . 81 84
      | 86 . 89 . 86 . 82 . | 88 . 84 . 79 . 84 . | 85 . 88 . 91 . 88 . | 89 . . . 86 . . -
      | 91 . 89 . 86 . 82 . | 88 . 86 . 84 . 79 . | 84 . 89 . 93 . 89 . | 91 . 89 . 86 . . -
      | 82 . 86 . 91 . 89 . | 88 . 85 . 81 . 85 . | 86 . . 89 . . 93 . | 86 . . . . - . .`,
  }),
  seven: tune({
    bpm: 168, level: .60, lead: 'horn', back: 'stab', bass: '11511151', chop: 'x..x..x.x..x..x.',
    drums: ['T.h.S.h.K.hKS.ht', 'T.hcS.hcK.hKS.tc', 'T.h.S.h.K.hKS.ht', 'T.T.StS.TtTtSSSS'],
    chords: 'Dm C Bb A Dm C Bb F Gm Dm Bb C Gm A D D',
    melody: `86 . . 89 93 . 89 . | 91 . . 88 84 . 88 . | 89 . 86 . 82 . 86 . | 88 . . . 85 . 81 .
      | 86 . . 89 93 . 98 . | 96 . . 91 88 . 91 . | 94 . 93 . 89 . 86 . | 93 . . . 89 . . -
      | 94 . 94 93 91 . 86 . | 93 . 93 91 89 . 86 . | 89 . 91 . 94 . 91 . | 91 . 88 . 84 . 88 .
      | 86 . 91 . 94 . 91 . | 93 . 97 . 100 . 97 . | 98 . . 93 . . 90 . | 98 . . . . - 81 85`.replace('100', '99'),
  }),
  reach: tune({
    bpm: 132, level: .54, climb: 1, lead: 'none', back: 'tremble', bass: '1..1..1.', chop: 'x.x.x.x.x.x.x.x.',
    drums: ['T.......T.......', 'T..T....T..T..t.', 'T.TtT.TtT.TtTttt'], chords: 'Dm Dm Eb Dm', melody: '- . . . . . . .',
  }),
  // Steel in the air.
  star: tune({
    bpm: 150, level: .58, climb: 1, lead: 'string', back: 'stab', bass: '1.1.1.1.', chop: 'x.......x.......',
    drums: ['K..h..h.K..h..h.', 'K..h..hkK..h..kk', 'K.hhK.hhK.hhK.hh', 'KkhkKkhkKkhkKkhk'], chords: 'Dm Eb Dm A Dm',
    melody: '74 75 74 - 81 - 74 - | 75 77 75 - 82 - 75 - | 74 77 81 - 86 - 81 - | 85 - 81 - 76 - 73 - | 86 81 86 81 86 81 86 81',
  }),
  // Two stand and wait. Hardly anything sounds.
  duel: tune({
    bpm: 92, level: .66, climb: 1, lead: 'flute', back: 'pluck', bass: '1.......', chop: 'x...........x...',
    drums: ['T...............', 'T.......T.......', 'T...T...T...T...', 'T.T.T.T.TtTtTtTt'], chords: 'Dm Gm Dm Eb',
    melody: '81 . . . . 82 81 . | 79 . . . 74 . . - | 81 . . 82 86 . . . | 87 . . . 86 . 82 .',
  }),
  storm: tune({
    bpm: 160, level: .58, climb: .5, lead: 'synth', back: 'stab', bass: '11111111', chop: 'x..x..x.x..x..x.',
    drums: ['T.t.T.t.T.ttT.t.', 'T.ttT.t.T.ttTttt', 'K.hTS.hTK.hTS.tt', 'KThTSThTKThTSttt', 'KTKTSTSTKTKTSSSS'],
    chords: 'Dm Dm Bb C Dm Gm Bb A Dm Bb C Dm Gm A',
    melody: `74 . 74 77 . 74 81 . | 81 . 79 . 77 . 74 . | 77 . 77 82 . 81 77 . | 79 . 84 . 82 . 79 .
      | 81 . 81 86 . 84 81 . | 82 . 86 . 91 . 89 . | 89 . 86 . 82 . 86 . | 85 . . 81 . . 85 .
      | 86 . 86 89 . 86 93 . | 89 . 86 . 82 . 86 . | 88 . 91 . 88 . 84 . | 89 . 86 . 81 . 86 .
      | 82 . 86 . 91 . 94 . | 93 . 91 . 88 . 85 .`,
  }),
}
export const books = [festival, sweets, ninja]
export const tunes = festival
// The same sixteen places carry the notes of a bar: what sounds at one of them, and how long.
export function noteAt(t, bar, eighth) {
  const line = t.melody[bar % t.melody.length], n = +line[eighth]
  if (!n) return null
  let long = 1
  while (eighth + long < 8 && line[eighth + long] === '.') long++
  return { n, long }
}
