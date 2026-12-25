// The rules of GIKO BEAT: what a press is worth, long notes, slides, combo and result.
// Times are seconds of the song as the player hears it. Everything that may be tuned is here.
export const windows = { perfect: .045, great: .085, good: .125 }
export const worth = { perfect: 1, great: .7, good: .4, miss: 0 }
export const share = { perfect: 1, great: .8, good: .5, miss: 0 }
// Letting go of a long note is forgiven for this long; near its end it does not matter.
export const slip = .17
export const steps = [10, 30, 60, 100]
export const ranks = [['S', 950000], ['A', 880000], ['B', 780000], ['C', 650000], ['D', 0]]
export const rankOf = score => ranks.find(([, n]) => score >= n)[0]
export const heatOf = combo => steps.filter(n => combo >= n).length

export class Play {
  constructor(notes, on = () => {}) {
    this.on = on
    this.notes = notes.map(([ms, lane, more], id) => {
      const t = ms / 1000, n = { id, t, lane, kind: 'tap', head: null }
      if (typeof more === 'number') Object.assign(n, { kind: 'hold', end: t + more / 1000, held: false, lifted: null, tail: null })
      else if (more) Object.assign(n, { kind: 'slide', way: more.map(([d, l]) => ({ t: t + d / 1000, lane: l, done: null })), end: t + more.at(-1)[0] / 1000 })
      return n
    })
    this.total = this.notes.reduce((n, v) => n + 1 + (v.kind === 'hold' ? 1 : v.way?.length ?? 0), 0)
    this.count = { perfect: 0, great: 0, good: 0, miss: 0 }
    this.judged = this.combo = this.best = this.sum = this.shares = 0
    this.offs = []
    this.down = [0, 0, 0, 0]
    this.seen = [-9, -9, -9, -9]
    this.first = 0
  }
  get score() { return Math.round(1e6 * (.9 * this.sum + .1 * this.best) / this.total) }
  get accuracy() { return this.judged ? 100 * this.shares / this.judged : 100 }
  get over() { return this.judged >= this.total }
  get full() { return this.over && !this.count.miss }
  // Positive: the player presses late.
  get lean() { const o = [...this.offs].sort((a, b) => a - b); return o.length ? o[o.length >> 1] : 0 }
  judge(kind, note, lane, off = 0, part = 'head') {
    this.count[kind]++
    this.judged++
    this.sum += worth[kind]
    this.shares += share[kind]
    const lost = kind === 'miss' ? this.combo : 0
    this.combo = kind === 'miss' ? 0 : this.combo + 1
    this.best = Math.max(this.best, this.combo)
    this.on({ kind, note, lane, off, part, combo: this.combo, lost })
  }
  *near(t) {
    for (let i = this.first; i < this.notes.length; i++) {
      const n = this.notes[i]
      if (n.t > t + .6) return
      yield n
    }
  }
  // slid: a finger has moved here from the lane beside it.
  press(lane, t, slid = false) {
    this.down[lane]++
    this.seen[lane] = t
    let hit = null, node = 9
    for (const n of this.near(t)) {
      if (n.kind === 'slide') for (const w of n.way) if (w.lane === lane && !w.done) node = Math.min(node, Math.abs(w.t - t))
      if (n.lane !== lane) continue
      // A long note can be taken up again, or late.
      if (n.kind === 'hold' && n.head && !n.tail && t < n.end) { n.held = true; n.lifted = null; this.on({ kind: 'hold', note: n, lane }); return null }
      if (n.head || Math.abs(n.t - t) > windows.good) continue
      // Of two notes the earlier one, unless it is all but gone and the next is right here.
      if (!hit || hit.t - t < -windows.great && Math.abs(n.t - t) < windows.perfect) hit = n
    }
    if (!hit || node < Math.abs(hit.t - t) || slid && Math.abs(hit.t - t) > windows.great) return null
    const off = t - hit.t, a = Math.abs(off), kind = a <= windows.perfect ? 'perfect' : a <= windows.great ? 'great' : 'good'
    hit.head = kind
    if (hit.kind === 'hold') hit.held = true
    this.offs.push(off)
    this.judge(kind, hit, lane, off)
    return kind
  }
  release(lane, t) {
    this.down[lane] = Math.max(0, this.down[lane] - 1)
    if (this.down[lane]) return
    this.seen[lane] = t
    for (const n of this.near(t)) if (n.kind === 'hold' && n.lane === lane && n.held && !n.tail) n.lifted = t
  }
  // Everything that happens by itself: notes that pass, long notes that end, slides.
  step(t) {
    for (const n of this.near(t)) {
      if (!n.head && t > n.t + windows.good) { n.head = 'miss'; this.judge('miss', n, n.lane) }
      if (n.kind === 'hold' && n.head && !n.tail) {
        if (n.held && n.lifted !== null && n.lifted < n.end - slip && t > n.lifted + slip) { n.held = false; n.tail = 'miss'; this.judge('miss', n, n.lane, 0, 'tail') }
        else if (t >= n.end) { n.tail = n.held ? 'perfect' : 'miss'; n.held = false; this.judge(n.tail, n, n.lane, 0, 'tail') }
      }
      if (n.kind === 'slide') for (const w of n.way) {
        if (w.done || t < w.t) continue
        // The lane has to be down around the moment the light arrives.
        if (this.down[w.lane] || this.seen[w.lane] >= w.t - windows.good) { w.done = 'perfect'; this.judge('perfect', n, w.lane, 0, 'node') }
        else if (t > w.t + windows.good) { w.done = 'miss'; this.judge('miss', n, w.lane, 0, 'node') }
      }
    }
    while (this.first < this.notes.length && this.notes[this.first].head && (this.notes[this.first].end ?? 0) + .5 < t) this.first++
  }
  get result() {
    const { score, accuracy, best, full, count, total, lean } = this
    return { score, accuracy, best, full, count: { ...count }, total, lean, rank: rankOf(score), all: full && count.perfect === total }
  }
}
// Where the light of a slide is at time t, in lanes: it swings from lane to lane.
export function along(note, t) {
  let from = { t: note.t, lane: note.lane }
  for (const w of note.way) {
    if (t <= w.t) { const k = Math.max(0, Math.min(1, (t - from.t) / (w.t - from.t))); return from.lane + (w.lane - from.lane) * k * k * (3 - 2 * k) }
    from = w
  }
  return from.lane
}
// Which of two results stays on the record.
export const better = (a, b) => !a || b.score > a.score ? b : a
