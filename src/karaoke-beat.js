// Clapping along in the karaoke box: a ring closes in on the button on every second beat
// (on the first of three in a waltz).
// The points say how many claps fell on the beat.
const good = .13, near = .25
export class Claps {
  constructor(score) {
    this.score = score
    this.total = Math.floor((score.end - score.intro) / score.every)
    this.hits = new Map()
    this.stray = 0
  }
  // clock: seconds into the song.
  tap(clock) {
    const { beat, intro, every } = this.score, k = Math.round((clock / beat - intro) / every), off = Math.abs(clock - (intro + k * every) * beat)
    if (k < 0 || k >= this.total) return null
    if (off > near || this.hits.has(k)) { this.stray++; return 'miss' }
    this.hits.set(k, off <= good ? 1 : .6)
    return off <= good ? 'nice' : 'clear'
  }
  get used() { return this.hits.size + this.stray > 0 }
  get points() {
    let sum = 0
    for (const v of this.hits.values()) sum += v
    return Math.max(0, Math.min(100, Math.round((sum - this.stray * .25) / this.total * 100)))
  }
  // 1 just after a beat, 0 on the next one; null outside the song.
  ring(clock) {
    const { intro, every } = this.score, b = clock / this.score.beat - intro
    return b < -every || b > (this.total - 1) * every + .2 ? null : 1 - ((b % every + every) % every) / every
  }
}
const words = { ready: '手拍子', nice: 'ぴったり！', clear: 'いいね', miss: 'おっと！' }
export function clapButton({ unit, busy, clock }) {
  const button = document.createElement('button')
  button.id = 'clap'
  button.hidden = true
  button.innerHTML = '<i></i><b></b><small></small>'
  document.body.append(button)
  const [ring, word, note] = button.children, dock = document.getElementById('dock')
  let shown = '', foot = 0, mark = 'ready', since = -9
  const song = () => { const u = unit(); return u?.playing && !busy() ? u : null }
  const tap = () => {
    const u = song(), m = u?.claps.tap(u.clock)
    if (m) { mark = m; since = clock() }
  }
  button.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); tap() }
  button.onclick = e => { if (!e.detail) tap() }
  return {
    tap, ready: () => !!song(),
    tick(time) {
      const u = song()
      if (button.hidden === !!u) button.hidden = !u
      if (!u) return
      const kind = time - since < .4 ? mark : 'ready', p = u.claps.ring(u.clock), text = kind + u.claps.hits.size
      ring.style.opacity = p == null ? 0 : 1 - p * .75
      ring.style.transform = 'scale(' + (1 + (p ?? 0) * .5) + ',' + (1 + (p ?? 0) * 1.1) + ')'
      if (text !== shown) {
        shown = text
        button.className = kind
        word.textContent = words[kind]
        note.textContent = u.claps.used ? u.claps.points + '点' : matchMedia('(hover:none)').matches ? '輪が重なったら押す' : '輪が重なったら押す（Space）'
      }
      const low = innerHeight - dock.getBoundingClientRect().top + 18
      if (Math.abs(low - foot) > 1) button.style.bottom = (foot = low) + 'px'
    },
  }
}
