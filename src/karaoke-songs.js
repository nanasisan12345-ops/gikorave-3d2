// Three short songs written for this town: words, tune and chords. Every line has
// seven and five syllables over two bars, so a tune fits both of its verses.
const chord = { C: [36, 0, 4, 7], Am: [33, 0, 3, 7], F: [41, 0, 4, 7], G: [43, 0, 4, 7], Em: [40, 0, 3, 7], D: [38, 0, 4, 7], Dm: [38, 0, 3, 7], Bb: [34, 0, 4, 7], A: [33, 0, 4, 7], Gm: [43, 0, 3, 7] }

export const songs = [
  { title: '海辺の灯り', note: 'ゆっくり', bpm: 88, scene: 'sea',
    rhythm: [.5, .5, 1, .5, .5, .5, .5, .5, .5, .5, .5, 2],
    chords: ['C', 'Am', 'F', 'G', 'Em', 'Am', 'F', 'C'],
    tune: [[67, 67, 69, 67, 64, 62, 64, 60, 62, 64, 67, 64], [65, 65, 67, 69, 67, 65, 64, 62, 64, 65, 67, 62], [67, 67, 71, 72, 71, 69, 67, 69, 67, 64, 62, 64], [65, 64, 65, 69, 67, 65, 64, 62, 64, 62, 59, 60]],
    words: ['海辺の町に　灯がともる', '船の汽笛が　遠くなる', '坂をのぼれば　星の数', '君の名前を　呼んでみる', '波の音だけ　聞こえてる', 'ベンチの端に　猫ひとり', '花火がひとつ　夜を照らす', 'また明日ねと　手をふった'] },
  { title: 'ギコの散歩道', note: 'はずんで', bpm: 120, scene: 'hill',
    rhythm: [.5, .5, .5, .5, .5, .5, 1, .5, .5, .5, .5, 2],
    chords: ['G', 'C', 'D', 'G', 'Em', 'C', 'D', 'G'],
    tune: [[67, 71, 74, 74, 71, 69, 67, 72, 72, 76, 74, 72], [69, 69, 74, 72, 71, 69, 66, 67, 69, 71, 74, 71], [71, 71, 76, 76, 74, 71, 67, 72, 74, 76, 74, 72], [69, 71, 72, 74, 72, 71, 69, 74, 72, 71, 69, 67]],
    words: ['下駄を鳴らして　北通り', '角を曲がれば　湯気の店', '猫が一匹　ついてくる', '今日も一日　いい天気', '井戸の水くみ　ひと休み', '風車くるくる　風の丘', '寄り道ばかり　しているが', 'みんなそろえば　さあ歌え'] },
  { title: '夜店ばやし', note: 'にぎやかに', bpm: 132, scene: 'fair',
    rhythm: [.5, .5, .5, .5, .5, .5, 1, 1, .5, .5, 1, 1],
    chords: ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'A', 'Dm'],
    tune: [[74, 74, 76, 77, 76, 74, 69, 69, 70, 69, 65, 62], [65, 65, 69, 70, 69, 65, 64, 64, 65, 69, 70, 69], [74, 77, 76, 74, 70, 69, 70, 70, 69, 70, 74, 70], [69, 70, 69, 65, 64, 65, 64, 62, 64, 65, 64, 62]],
    words: ['ちょうちん揺れて　笛が鳴る', 'りんごあめより　君の顔', '金魚が跳ねて　水が飛ぶ', '太鼓がどんと　夜がふける', 'わたあめひとつ　半分こ', '射的の的に　逃げられて', '鳥居をくぐる　帰り道', '来年もまた　会いましょう'] },
]

export const intro = 4, bars = 8
// The whole song on one ruler, counted in beats.
export function score(song) {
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
  return { notes, harmony, end, total: end + 6, beat: 60 / song.bpm }
}

const pitch = n => 440 * 2 ** ((n - 69) / 12)
// The backing is played as it goes along, a moment ahead of the picture.
export class Backing {
  constructor(ctx, volume, song) {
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
    for (const { at, chord: [root, ...steps] } of this.score.harmony) for (let j = 0; j < 4; j++) {
      events.push([at + j, 'bass', root + (j === 2 ? 7 : 0), .8])
      for (const s of steps) events.push([at + j + .5, 'pad', root + 24 + s, .42])
    }
    for (let j = 0; j < this.score.end * 2; j++) events.push([j / 2, 'tick', j % 4 === 2 ? 1 : 0, .1])
    events.sort((a, b) => a[0] - b[0])
  }
  tone(type, midi, at, length, level) {
    const o = this.c.createOscillator(), g = this.c.createGain()
    o.type = type
    o.frequency.value = pitch(midi)
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(level, at + .015)
    g.gain.setValueAtTime(level * .8, at + Math.max(.02, length * .7))
    g.gain.linearRampToValueAtTime(0, at + length)
    o.connect(g).connect(this.out)
    o.start(at)
    o.stop(at + length + .02)
  }
  // Returns the position in the song, so that the words follow what is heard.
  tick(clock) {
    const { c } = this
    if (c.state !== 'running') return clock
    this.base ??= c.currentTime - clock + .08
    this.out.gain.setTargetAtTime(this.volume() * .8, c.currentTime, .05)
    const now = c.currentTime - this.base, { beat } = this.score
    for (; this.next < this.events.length && this.events[this.next][0] * beat < now + .5; this.next++) {
      const [when, voice, midi, length] = this.events[this.next], at = this.base + when * beat
      if (at < c.currentTime) continue
      if (voice === 'lead') {
        this.tone('triangle', midi, at, length * beat * .95, .2)
        this.tone('sine', midi + 12, at, length * beat * .6, .05)
      } else if (voice === 'bass') this.tone('triangle', midi, at, length * beat, .26)
      else if (voice === 'pad') this.tone('triangle', midi, at, length * beat, .05)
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
