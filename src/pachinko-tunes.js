// The music of ネコ夏祭り, written for this machine. Plain data: every bar has eight places for
// the melody (a number starts a note, . lets it ring, - ends it) and sixteen for the drums.
// Drums: T t taiko, k its rim, C c hand gong open and damped, K kick, S snare, h H hi-hat, Y cymbal.
const bars = text => text.trim().split('|').map(b => b.trim().split(/\s+/))
const chords = { C: [36, 60, 64, 67], D: [38, 62, 66, 69], Dm: [38, 62, 65, 69], E: [40, 59, 64, 68], Em: [40, 59, 64, 67], F: [41, 60, 65, 69], G: [43, 59, 62, 67], A: [45, 61, 64, 69], Am: [45, 60, 64, 69], Bm: [47, 62, 66, 71], Bb: [46, 62, 65, 70], D5: [38, 57, 62, 69], G5: [43, 55, 62, 67], A5: [45, 57, 64, 69] }
const tune = v => ({ swing: 0, key: 0, lead: 'flute', back: 'pluck', bass: '', chop: '', drums: [''], ...v, melody: bars(v.melody), chords: v.chords.split(' ').map(n => chords[n]) })

export const tunes = {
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
}
// The same sixteen places carry the notes of a bar: what sounds at one of them, and how long.
export function noteAt(t, bar, eighth) {
  const line = t.melody[bar % t.melody.length], n = +line[eighth]
  if (!n) return null
  let long = 1
  while (eighth + long < 8 && line[eighth + long] === '.') long++
  return { n, long }
}
