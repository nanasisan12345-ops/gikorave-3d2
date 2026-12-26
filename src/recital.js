// Playing the piano on the pier for tips. Eight times in a piece a ring closes on the button; a chord
// struck at that moment rings out, the listeners cheer, and there is more in the hat at the end.
import { T } from './art.js'
import { active, piano } from './attractions.js'
import { duration, pieceAt, pieces } from './piano-pieces.js'
import { arrange } from './piano-score.js'
import { rich, richMaterial } from './rich.js'
import { loadKeys, strike } from './street-piano.js'
import { footHeight } from './town.js'

export const phrases = 8
const good = 270, near = 520, lead = 2600, close = 400
// Where people stop to listen: a half circle that leaves both ways along the pier free.
export const seatsOfPier = [[36.4, -12.15], [36.6, -6.75], [38.1, -12.25], [35.2, -11.75], [35.25, -6.7], [39.5, -11.9]].map(([x, z]) => ({ x, z }))
export const hatAt = { x: 34.98, z: -10.25 }
// The first beat of the last bar of every phrase.
export function moment(a, k) {
  const p = pieces[pieceAt(a.start, a.track)]
  return a.start + (p.bars / phrases * (k + 1) - 1) * p.beats * 60000 / p.bpm
}
export class Recital {
  constructor(a) {
    this.a = a
    this.long = duration(a)
    this.nice = new Set()
    this.tried = new Set()
  }
  // The moment that is nearest, and how far away it still is.
  next(now) {
    for (let k = 0; k < phrases; k++) if (moment(this.a, k) + near > now) return { k, wait: moment(this.a, k) - now }
    return null
  }
  tap(now) {
    const n = this.next(now)
    if (!n || n.wait > lead || this.tried.has(n.k)) return null
    // Much too early costs nothing: the ring has only just appeared.
    if (Math.abs(n.wait) > near) return 'early'
    this.tried.add(n.k)
    if (Math.abs(n.wait) > good) return 'miss'
    this.nice.add(n.k)
    return 'nice'
  }
  heard(now) { return Math.max(0, Math.min(phrases, Math.floor((now - this.a.start + 1000) / (this.long / phrases)))) }
  over(now) { return now >= this.a.start + this.long - close }
  result(now) {
    const heard = this.heard(now)
    return { heard, nice: Math.min(heard, this.nice.size) }
  }
}

const words = { wait: 'つぎの見せ場まで', ready: '決めの和音', nice: 'すてき！', miss: 'おしい！', early: 'まだまだ…' }
export function pierRecital({ root, player, music, busy, listeners, positions, fly, cheer, pay, toast, walletReady }) {
  const button = document.createElement('button'), hat = rich('piano-hat', richMaterial({ fog: true, envMapIntensity: .55 }))
  button.id = 'chord'
  button.hidden = true
  button.innerHTML = '<i></i><b></b><small></small><span></span>'
  document.body.append(button)
  const [ring, word, note, dots] = button.children, dock = document.getElementById('dock')
  hat.position.set(hatAt.x, footHeight(hatAt.x, hatAt.z), hatAt.z)
  hat.rotation.y = .7
  hat.castShadow = true
  hat.visible = false
  root.add(hat)
  let show = null, shown = '', mark = 'ready', since = -9, foot = 0, played = 0, now = 0, clock = 0, keys, bus
  const inHat = { x: hatAt.x, y: hat.position.y + .15, z: hatAt.z }
  // The chord is made of the notes of that very bar, higher and one after the other.
  async function ringOut(k) {
    const c = music.ctx
    if (!music.ambientVolume || c?.state !== 'running') return
    const bank = keys ?? await loadKeys(c).then(b => keys = b).catch(() => null)
    if (!bank) return
    if (!bus) { bus = c.createGain(); bus.connect(music.ambience.out) }
    bus.gain.value = .8
    const at = (moment(show.a, k) - show.a.start) / 1000, bar = arrange(pieceAt(show.a.start, show.a.track)).filter(n => n.time > at - .1 && n.time < at + 1.2)
    const tones = [...new Set(bar.map(n => 72 + n.key % 12))].sort((a, b) => a - b).slice(0, 4)
    ;[...tones, tones[0] + 12].filter(Number.isFinite).forEach((key, i) => strike(c, bus, bank, { key: Math.min(93, key), hold: 1.7, gain: .34 - i * .03 }, i * .055))
  }
  function tap() {
    if (!show || busy()) return
    const n = show.next(now), m = show.tap(now)
    if (!m) return
    mark = m
    since = clock
    if (m !== 'nice') return
    ringOut(n.k)
    cheer(clock)
    const crowd = listeners(), p = crowd[n.k % Math.max(1, crowd.length)]
    if (p && positions(p)) fly(positions(p), inHat, 1, clock)
  }
  button.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); tap() }
  button.onclick = e => { if (!e.detail) tap() }
  function finish() {
    if (!show) return
    const { heard, nice } = show.result(now), all = show.nice.size === phrases
    // Leaving takes a moment; the same piece is not begun anew.
    played = show.a.start
    show = null
    button.hidden = true
    document.body.classList.remove('atRecital')
    if (heard < 3 || !walletReady()) return
    const got = pay({ heard, nice })
    if (!got?.poi) return got?.full && toast('ありがとう！　きょうのチップは、もう3回もらいました')
    const crowd = listeners().filter(positions)
    fly(inHat, positions(player), got.poi, clock)
    crowd.slice(0, 3).forEach(p => fly(positions(p), positions(player), 1, clock + .3))
    toast((all ? 'ブラボー！ 完璧な演奏！' : nice > 4 ? 'すてきな演奏でした！' : '聴いてくれて、ありがとう！') + '　帽子に ' + got.poi + 'ポイのチップ', true)
  }
  return {
    tap, finish,
    ready: () => !!show && !busy(),
    // `playing`: somebody sits at this piano, whoever it is.
    tick(time, shared, playing) {
      now = shared
      clock = time
      hat.visible = playing
      const a = player.activity?.kind === 'piano' && active(player.activity, now) ? player.activity : null
      if (show && (!a || show.a.start !== a.start)) finish()
      if (a && !show && a.start !== played && !(now > a.start + duration(a) - close)) show = new Recital(a)
      if (!show) return
      if (show.over(now)) return finish()
      button.hidden = busy()
      document.body.classList.toggle('atRecital', !button.hidden)
      const n = show.next(now), soon = n && n.wait < lead && !show.tried.has(n.k), kind = time - since < .8 ? mark : soon ? 'ready' : 'wait'
      const p = soon ? Math.max(0, n.wait / lead) : 0
      ring.style.opacity = soon ? 1 - p * .6 : 0
      ring.style.transform = `scale(${1 + p * .62},${1 + p * 1.5})`
      const left = n ? Math.max(0, Math.ceil(n.wait / 1000)) : 0, text = kind + show.nice.size + show.tried.size + (kind === 'wait' ? left : '')
      if (text !== shown) {
        shown = text
        button.className = kind === 'early' ? 'ready' : kind
        word.textContent = words[kind]
        note.textContent = kind === 'wait' ? n && !show.tried.has(n.k) ? 'あと' + left + '秒' : '♪' : matchMedia('(hover:none)').matches ? '輪が重なったら押す' : '輪が重なったら押す（Space）'
        dots.innerHTML = Array.from({ length: phrases }, (_, k) => `<i class="${show.nice.has(k) ? 'on' : k < (n?.k ?? phrases) || show.tried.has(k) ? 'gone' : ''}"></i>`).join('')
      }
      const low = innerHeight - dock.getBoundingClientRect().top + 18
      if (Math.abs(low - foot) > 1) button.style.bottom = (foot = low) + 'px'
    },
  }
}
export const atPier = p => p.activity?.kind === 'piano' && !p.hidden && Math.hypot(p.x - piano.x, p.z - piano.z) < 3
