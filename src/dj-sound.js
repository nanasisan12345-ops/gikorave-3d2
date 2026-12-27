// Brings the records to the sound thread and keeps its clock on the time of the town.
import { SongClock, lagOf } from './beat-sync.js'
import { gridOf, songs } from './dj-mix.js'

const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0))
/* what the page has to know of a song: its beats and its wave */
const charts = new Map()
export function chartOf(i, get = src => fetch(src).then(r => { if (!r.ok) throw Error(r.status); return r.json() })) {
  if (!charts.has(i)) {
    const c = { ready: false }
    c.wait = get('dj/' + songs[i].id + '.json').then(j => Object.assign(c, { ready: true, grid: gridOf(j.b), gain: j.gain, marks: bytes(j.marks), wave: bytes(j.w) })).catch(e => { charts.delete(i); throw e })
    c.wait.catch(() => {})
    charts.set(i, c)
  }
  return charts.get(i)
}
const small = () => (navigator.deviceMemory ?? 8) <= 4 || matchMedia('(pointer:coarse)').matches

let module
const url = () => module ??= URL.createObjectURL(new Blob([typeof embeddedDecks === 'undefined' ? '' : embeddedDecks], { type: 'text/javascript' }))
const added = new WeakMap()

export class DjSound {
  // now: time of the town in ms.
  constructor(ctx, now) {
    Object.assign(this, { ctx, now, levels: [0, 0, 0, 0, 0, 0], have: new Map(), late: 0, wait: Promise.resolve(), closed: false })
    this.clock = new SongClock(ctx)
    this.out = ctx.createGain()
    this.out.gain.value = 0
    this.master = ctx.createDynamicsCompressor()
    for (const [k, v] of [['threshold', -7], ['knee', 6], ['ratio', 6], ['attack', .004], ['release', .16]]) this.master[k].value = v
    // While one ear listens ahead, the other hears the room: headphones as a DJ wears them.
    const split = this.split = ctx.createChannelMerger(2), roomL = this.roomL = ctx.createGain(), roomR = this.roomR = ctx.createGain(), ear = this.ear = ctx.createGain(), cut = this.cut = ctx.createChannelSplitter(2)
    this.master.connect(cut)
    // What stands at the feet of the DJ: BOOTH LEVEL and its EQ. The hall is heard there as well, only softer.
    const hall = this.hall = ctx.createGain(), low = this.low = ctx.createBiquadFilter(), high = this.high = ctx.createBiquadFilter(), feet = this.feet = ctx.createGain()
    low.type = 'lowshelf'; low.frequency.value = 100; high.type = 'highshelf'; high.frequency.value = 10000
    feet.gain.value = 0
    hall.connect(this.master)
    low.connect(high).connect(feet).connect(this.master)
    cut.connect(roomL, 0); cut.connect(roomR, 1)
    roomL.connect(split, 0, 0); roomR.connect(split, 0, 1)
    ear.channelCount = 1; ear.channelCountMode = 'explicit'
    ear.gain.value = 0
    ear.connect(split, 0, 0)
    // Without MONO SPLIT both ears hear the same.
    const earR = this.earR = ctx.createGain()
    earR.channelCount = 1; earR.channelCountMode = 'explicit'
    earR.gain.value = 0
    earR.connect(split, 0, 1)
    split.connect(this.out).connect(ctx.destination)
    this.start = this.open()
    this.start.catch(() => {})
  }
  async open() {
    const { ctx } = this
    if (!ctx.audioWorklet) throw Error('no sound thread')
    if (!added.has(ctx)) added.set(ctx, ctx.audioWorklet.addModule(url()))
    await added.get(ctx)
    if (this.closed) return
    // (The booth and its speakers: see monitor.)
    const node = this.node = new AudioWorkletNode(ctx, 'giko-decks', { numberOfInputs: 0, numberOfOutputs: 2, outputChannelCount: [2, 2] })
    node.port.onmessage = e => { this.levels = e.data }
    node.onprocessorerror = () => this.failed?.(-1)
    node.connect(this.hall, 0)
    node.connect(this.low, 0)
    node.connect(this.ear, 1)
    node.connect(this.earR, 1)
    this.tick(true)
    for (const m of this.first ?? []) node.port.postMessage(...m)
    this.first = null
  }
  tell(m, give) { this.node ? this.node.port.postMessage(m, give ?? []) : (this.first ??= []).push([m, give ?? []]) }
  // late: how far behind the booth this page plays, in ms.
  tick(force) {
    const t = performance.now()
    this.clock.tick()
    if (!force && t < (this.next ?? 0)) return
    this.next = t + 400
    // A sample reaches the ear a moment after it is made: it has to be the one for then.
    this.tell({ gap: this.now() - this.late + (this.clock.delay - this.clock.at(t)) * 1000 })
  }
  reset(state) { this.tell({ state }) }
  events(events) { this.tell({ events }) }
  // The headphones as the mixer has them: MIX between cue and hall, LEVEL, MONO SPLIT.
  phones({ mix, level, split }) { this.phone = { mix, level, split }; this.listen(this.cue ?? []) }
  // What a finger on a wave lets one hear ahead: {song, ms, rate}, or null.
  touch(v) { this.touching = !!v; this.tell({ touch: v }); this.listen(this.cue ?? []) }
  // v: {level (1: as it usually is), low and high in dB, mono}; null: this page does not stand at the booth.
  monitor(v) {
    const t = this.ctx.currentTime, set = (p, x) => p.setTargetAtTime(x, t, .03)
    set(this.hall.gain, v ? .35 : 1); set(this.feet.gain, v ? .65 * v.level : 0)
    if (!v) return
    set(this.low.gain, v.low); set(this.high.gain, v.high)
    this.feet.channelCountMode = v.mono ? 'explicit' : 'max'; this.feet.channelCount = v.mono ? 1 : 2
  }
  listen(cue) {
    this.cue = cue
    const on = this.touching || cue.some(Boolean), t = this.ctx.currentTime, { mix, level, split } = this.phone ?? { mix: 0, level: .6, split: true }, loud = level / .6, own = Math.cos(mix * Math.PI / 2), hall = Math.sin(mix * Math.PI / 2)
    this.tell({ cue })
    const [l, r, el, er] = !on ? [1, 1, 0, 0] : split ? [0, loud, .85 * loud, 0] : [hall * loud, hall * loud, .85 * own * loud, .85 * own * loud]
    for (const [g, v] of [[this.roomL, l], [this.roomR, r], [this.ear, el], [this.earR, er]]) g.gain.setTargetAtTime(v, t, .02)
  }
  volume(v) { if (this.level === v) return; this.level = v; this.out.gain.setTargetAtTime(v, this.ctx.currentTime, .06) }
  // wanted: the songs that lie on the decks or soon will. One after the other is unpacked.
  want(wanted) {
    for (const i of this.have.keys()) if (!wanted.includes(i)) { this.have.delete(i); this.tell({ drop: i }) }
    for (const i of wanted) if (i >= 0 && !this.have.has(i)) {
      this.have.set(i, 'wait')
      this.wait = this.wait.then(() => this.have.has(i) && !this.closed ? this.load(i) : 0).catch(() => { this.have.delete(i); this.failed?.(i) })
    }
  }
  ready(i) { return this.have.get(i) === 'here' }
  async load(i) {
    const c = chartOf(i), [data] = await Promise.all([fetch(songs[i].src).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer() }), c.wait])
    if (!this.have.has(i) || this.closed) return
    // A phone keeps the songs a little coarser, to save its memory.
    const rate = small() ? 32000 : 44100, got = await new OfflineAudioContext(2, 1, rate).decodeAudioData(data), long = got.length
    const a = got.getChannelData(0), b = got.numberOfChannels > 1 ? got.getChannelData(1) : a, l = new Int16Array(long), r = new Int16Array(long), rest = () => new Promise(f => setTimeout(f))
    for (let k = 0; k < long;) { const e = Math.min(long, k + 600000); for (; k < e; k++) { l[k] = Math.max(-1, Math.min(1, a[k])) * 32767; r[k] = Math.max(-1, Math.min(1, b[k])) * 32767 } await rest() }
    const n = Math.min(long, rate * 6), mono = new Float32Array(n)
    for (let k = 0; k < n; k++) mono[k] = (a[k] + b[k]) / 2
    if (!this.have.has(i) || this.closed) return
    this.have.set(i, 'here')
    this.tell({ song: { i, rate, l, r, gain: c.gain, grid: c.grid, lag: lagOf(c.marks, mono, rate) * 1000 } }, [l.buffer, r.buffer])
  }
  close() {
    this.closed = true
    this.tell({ end: true })
    this.out.gain.setTargetAtTime(0, this.ctx.currentTime, .05)
    setTimeout(() => { this.node?.disconnect(); this.out.disconnect() }, 400)
  }
}
