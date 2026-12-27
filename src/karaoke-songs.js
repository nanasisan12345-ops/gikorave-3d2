// Three short songs written for this town: words, tune and chords. Every line has
// seven and five syllables over two bars, so a tune fits both of its verses. After them two old
// ones that belong to everybody: Amazing Grace (words John Newton, 1779) and Arirang (traditional,
// after the abc collection of John Chambers). Only here can the key be changed: the sound is made here.
const chord = { C: [36, 0, 4, 7], Am: [33, 0, 3, 7], F: [41, 0, 4, 7], G: [43, 0, 4, 7], Em: [40, 0, 3, 7], D: [38, 0, 4, 7], Dm: [38, 0, 3, 7], Bb: [34, 0, 4, 7], A: [33, 0, 4, 7], Gm: [43, 0, 3, 7], Bm: [35, 0, 3, 7] }
// A line of an old song: syllable:note:beats; an empty syllable goes on with the one before.
const line = s => s.split(' ').map(n => { const [syllable, midi, length] = n.split(':'); return [syllable.replace(/_/g, ' '), +midi, +length] })

export const songs = [
  { title: '海辺の灯り', reading: 'うみべのあかり', note: 'ゆっくり', bpm: 88, scene: 'sea',
    rhythm: [.5, .5, 1, .5, .5, .5, .5, .5, .5, .5, .5, 2],
    chords: ['C', 'Am', 'F', 'G', 'Em', 'Am', 'F', 'C'],
    tune: [[67, 67, 69, 67, 64, 62, 64, 60, 62, 64, 67, 64], [65, 65, 67, 69, 67, 65, 64, 62, 64, 65, 67, 62], [67, 67, 71, 72, 71, 69, 67, 69, 67, 64, 62, 64], [65, 64, 65, 69, 67, 65, 64, 62, 64, 62, 59, 60]],
    words: ['海辺の町に　灯がともる', '船の汽笛が　遠くなる', '坂をのぼれば　星の数', '君の名前を　呼んでみる', '波の音だけ　聞こえてる', 'ベンチの端に　猫ひとり', '花火がひとつ　夜を照らす', 'また明日ねと　手をふった'] },
  { title: 'ギコの散歩道', reading: 'ぎこのさんぽみち', note: 'はずんで', bpm: 120, scene: 'hill',
    rhythm: [.5, .5, .5, .5, .5, .5, 1, .5, .5, .5, .5, 2],
    chords: ['G', 'C', 'D', 'G', 'Em', 'C', 'D', 'G'],
    tune: [[67, 71, 74, 74, 71, 69, 67, 72, 72, 76, 74, 72], [69, 69, 74, 72, 71, 69, 66, 67, 69, 71, 74, 71], [71, 71, 76, 76, 74, 71, 67, 72, 74, 76, 74, 72], [69, 71, 72, 74, 72, 71, 69, 74, 72, 71, 69, 67]],
    words: ['下駄を鳴らして　北通り', '角を曲がれば　湯気の店', '猫が一匹　ついてくる', '今日も一日　いい天気', '井戸の水くみ　ひと休み', '風車くるくる　風の丘', '寄り道ばかり　しているが', 'みんなそろえば　さあ歌え'] },
  { title: '夜店ばやし', reading: 'よみせばやし', note: 'にぎやかに', bpm: 132, scene: 'fair',
    rhythm: [.5, .5, .5, .5, .5, .5, 1, 1, .5, .5, 1, 1],
    chords: ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'A', 'Dm'],
    tune: [[74, 74, 76, 77, 76, 74, 69, 69, 70, 69, 65, 62], [65, 65, 69, 70, 69, 65, 64, 64, 65, 69, 70, 69], [74, 77, 76, 74, 70, 69, 70, 70, 69, 70, 74, 70], [69, 70, 69, 65, 64, 65, 64, 62, 64, 65, 64, 62]],
    words: ['ちょうちん揺れて　笛が鳴る', 'りんごあめより　君の顔', '金魚が跳ねて　水が飛ぶ', '太鼓がどんと　夜がふける', 'わたあめひとつ　半分こ', '射的の的に　逃げられて', '鳥居をくぐる　帰り道', '来年もまた　会いましょう'] },
  { title: 'Amazing Grace', reading: 'あめいじんぐぐれいす あめーじんぐぐれいす', note: 'English', bpm: 88, scene: 'dawn', lang: 'en', meter: 3, intro: 5, lead: 1,
    chords: ['G', 'G', 'C', 'G', 'G', 'G', 'D', 'D', 'G', 'G', 'C', 'G', 'G', 'D', 'G', 'G'],
    lines: [
      'A:62:1 mazing_:67:2 :71:.5 :67:.5 grace,_:71:2 how_:69:1 sweet_:67:2 the_:64:1 sound:62:2', 'that_:62:1 saved_:67:2 a_:71:.5 :67:.5 wretch_:71:2 like_:69:1 me!:74:5',
      'I_:71:1 once_:74:2 was_:71:.5 :67:.5 lost,_:71:2 but_:69:1 now_:67:2 am_:64:1 found,:62:2', 'was_:62:1 blind,_:67:2 but_:71:.5 :67:.5 now_:71:2 I_:69:1 see.:67:5',
      "'Twas_:62:1 grace_:67:2 that_:71:.5 :67:.5 taught_:71:2 my_:69:1 heart_:67:2 to_:64:1 fear,:62:2", 'and_:62:1 grace_:67:2 my_:71:.5 :67:.5 fears_:71:2 re:69:1 lieved;:74:5',
      'how_:71:1 precious_:74:2 :71:.5 :67:.5 did_:71:2 that_:69:1 grace_:67:2 ap:64:1 pear:62:2', 'the_:62:1 hour_:67:2 I_:71:.5 :67:.5 first_:71:2 be:69:1 lieved!:67:5',
    ].map(line) },
  { title: '아리랑', reading: 'ありらん', note: '한국어（アリラン）', bpm: 92, scene: 'pines', lang: 'ko', meter: 3, intro: 6,
    chords: ['G', 'G', 'G', 'D', 'G', 'Em', 'C', 'G', 'Bm', 'D', 'G', 'D', 'G', 'Em', 'C', 'G'],
    lines: ((refrain, ...verses) => verses.flatMap(v => [...refrain, ...v]))(
      ['아:62:1.5 리:64:.5 랑_:62:.5 :64:.5 아:67:1.5 리:69:.5 랑_:67:.5 :69:.5 아:71:1 라:69:.3333 :71:.3333 :69:.3334 리:67:.5 :64:.5 요:62:1.5 :64:.5 :62:.5 :64:.5', '아:67:1.5 리:69:.5 랑_:67:.5 :69:.5 고:71:.5 :69:.5 개:67:.5 :64:.5 로_:62:.5 :64:.5 넘:67:1.5 어:69:.5 간:67:1 다:67:3'],
      ['나:74:2 를_:74:1 버:74:1 리:71:1 고_:69:1 가:71:1 시:69:.3333 :71:.3333 :69:.3334 는_:67:.5 :64:.5 님:62:1.5 :64:.5 은:62:.5 :64:.5', '십:67:1.5 리:69:.5 도_:67:.5 :69:.5 못:71:.5 :69:.5 가:67:.5 :64:.5 서_:62:.5 :64:.5 발:67:1.5 병:69:.5 난:67:1 다:67:3'],
      ['청:74:2 천_:74:1 하:74:1 늘:71:1 엔_:69:1 잔:71:1 별:69:.3333 :71:.3333 :69:.3334 도_:67:.5 :64:.5 많:62:1.5 :64:.5 고:62:.5 :64:.5', '우:67:1.5 리:69:.5 네_:67:.5 :69:.5 가:71:.5 :69:.5 슴:67:.5 :64:.5 엔_:62:.5 :64:.5 희:67:1 망:67:.5 도_:69:.5 많:67:1 다:67:3'],
    ).map(line) },
]

export const intro = 4, bars = 8
// The whole song on one ruler, counted in beats.
export function score(song) {
  const beat = 60 / song.bpm
  if (song.lines) return old(song, beat)
  const notes = [], harmony = []
  song.words.forEach((words, line) => {
    let at = intro + line * bars
    song.tune[line % 4].forEach((midi, i) => {
      notes.push({ at, length: song.rhythm[i], midi, line, i })
      at += song.rhythm[i]
    })
    for (let j = 0; j < 2; j++) harmony.push({ at: intro + line * bars + j * 4, chord: chord[song.chords[(line * 2 + j) % 8]] })
  })
  const end = intro + song.words.length * bars
  harmony.unshift({ at: 0, chord: chord[song.chords[0]] })
  harmony.push({ at: end, chord: chord[song.chords[7]] })
  return { notes, harmony, end, total: end + 6, beat, intro, every: 2, meter: 4, lines: song.words.map((text, i) => ({ text, from: intro + i * bars, to: intro + (i + 1) * bars })) }
}
function old(song, beat) {
  const notes = [], lines = [], { meter } = song
  let at = song.intro
  for (const [n, parts] of song.lines.entries()) {
    const from = at
    let text = ''
    for (const [i, [syllable, midi, length]] of parts.entries()) {
      // How many letters are sung when the note begins and when it ends.
      const until = text.length + syllable.length
      notes.push({ at, length, midi, line: n, i, letters: [syllable ? text.length : -1, until] })
      text += syllable
      at += length
    }
    // A syllable over several notes fills through all of them.
    const mine = notes.filter(m => m.line === n)
    for (const [i, m] of mine.entries()) if (m.letters[0] >= 0) {
      let j = i + 1
      while (mine[j]?.letters[0] === -1) j++
      const tied = mine.slice(i, j), whole = tied.reduce((a, b) => a + b.length, 0), [a, b] = m.letters
      let sung = 0
      for (const t of tied) { t.letters = [a + (b - a) * sung / whole, a + (b - a) * (sung + t.length) / whole]; sung += t.length }
    }
    lines.push({ text, from, to: at })
  }
  const end = Math.round(at), first = song.intro + (song.lead ?? 0), harmony = []
  for (let b = first % meter, i = -Math.floor(first / meter); b < end - .01; b += meter, i++) harmony.push({ at: b, chord: chord[song.chords[Math.max(0, i) % song.chords.length]] })
  return { notes, harmony, end, total: end + 5, beat, intro: first, every: meter, meter, lines }
}

const pitch = n => 440 * 2 ** ((n - 69) / 12)
// The backing is played as it goes along, a moment ahead of the picture.
export class Backing {
  // The melody can be sung higher or lower (shift, in semitones) and quicker or slower (rate).
  constructor(ctx, volume, song, { shift = 0, rate = 1 } = {}) {
    this.shift = shift
    this.rate = rate
    this.c = ctx
    this.volume = volume
    this.score = score(song)
    this.song = song
    this.out = ctx.createGain()
    this.out.gain.value = 0
    const press = ctx.createDynamicsCompressor()
    this.out.connect(press).connect(ctx.destination)
    this.press = press
    this.noise = ctx.createBuffer(1, ctx.sampleRate * .2, ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 6
    this.next = 0
    const events = this.events = []
    for (const { at, length, midi } of this.score.notes) events.push([at, 'lead', midi, length])
    for (const { at, chord: [root, ...steps] } of this.score.harmony) for (let j = 0; j < this.score.meter; j++) {
      if (this.score.meter === 3) {
        if (!j) events.push([at, 'bass', root, 1.6])
        else for (const s of steps) events.push([at + j, 'pad', root + 24 + s, .7])
        continue
      }
      events.push([at + j, 'bass', root + (j === 2 ? 7 : 0), .8])
      for (const s of steps) events.push([at + j + .5, 'pad', root + 24 + s, .42])
    }
    if (this.score.meter === 4) for (let j = 0; j < this.score.end * 2; j++) events.push([j / 2, 'tick', j % 4 === 2 ? 1 : 0, .1])
    else for (let j = this.score.intro % 3; j < this.score.end; j++) events.push([j, 'tick', 0, .1])
    events.sort((a, b) => a[0] - b[0])
  }
  tone(type, midi, at, length, level) {
    const o = this.c.createOscillator(), g = this.c.createGain()
    o.type = type
    o.frequency.value = pitch(midi + this.shift)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(level, at + .015)
    g.gain.setValueAtTime(level * .8, at + Math.max(.02, length * .7))
    g.gain.linearRampToValueAtTime(0, at + length)
    o.connect(g).connect(this.out)
    o.start(at)
    o.stop(at + length + .02)
  }
  // Returns the position in the song, so that the words follow what is heard. A clock that is
  // far from what is heard (somebody came late) starts it afresh from there.
  tick(clock) {
    const { c, rate } = this
    if (c.state !== 'running') return clock
    if (this.base != null && Math.abs((c.currentTime - this.base) * rate - clock) > .25) { this.base = null; this.next = 0 }
    this.base ??= c.currentTime - clock / rate + .08
    this.out.gain.setTargetAtTime(this.volume() * .8, c.currentTime, .05)
    const now = (c.currentTime - this.base) * rate, { beat } = this.score, pace = beat / rate
    for (; this.next < this.events.length && this.events[this.next][0] * beat < now + .5; this.next++) {
      const [when, voice, midi, length] = this.events[this.next], at = this.base + when * pace
      if (at < c.currentTime) continue
      if (voice === 'lead') {
        this.tone('triangle', midi, at, length * pace * .95, .2)
        this.tone('sine', midi + 12, at, length * pace * .6, .05)
      } else if (voice === 'bass') this.tone('triangle', midi, at, length * pace, .26)
      else if (voice === 'pad') this.tone('triangle', midi, at, length * pace, .05)
      else {
        const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter()
        s.buffer = this.noise
        f.type = 'highpass'
        f.frequency.value = midi ? 1400 : 6000
        g.gain.value = midi ? .16 : .07
        s.connect(f).connect(g).connect(this.out)
        s.start(at)
      }
    }
    return Math.max(0, now)
  }
  stop() {
    this.out.gain.cancelScheduledValues(0)
    this.out.gain.setTargetAtTime(0, this.c.currentTime, .05)
    setTimeout(() => this.press.disconnect(), 400)
  }
}
