// Watching a film at 星空シネマ. The camera stops straight before the screen of the hall and
// YouTube's own player lies exactly on it. Nothing of the town is ever drawn over the player:
// its controls, its name and its advertisements stay as they are.
import * as T from 'three'
import { youtube } from './station.js'
import { programme, clock, clockText, spell, lengthText } from './cinema-films.js'

const smallest = 200
// What YouTube says of a film that was taken away, or that may not be shown on other pages.
const gone = new Set([100, 101, 150])
// Where the picture goes: beside the chat (which ends at `left`) on a wide window, above it on a tall one.
export function frameIn(w, h, left = 292) {
  const wide = w > h, x0 = wide ? Math.min(left, w * .46) : 6, x1 = w - (wide ? 18 : 6), y0 = wide ? 78 : 108
  const room = h - y0 - (wide ? 70 : 330), width = Math.max(smallest, Math.min(x1 - x0, room * 16 / 9)), height = Math.max(smallest, width * 9 / 16)
  return { x: x0 + (x1 - x0 - width) / 2, y: y0, w: width, h: height }
}
// The camera that sees a screen of the hall (its middle and size) exactly in that place. It looks
// straight at the wall from the height of a visitor; the picture is moved on the film (ox, oy),
// as with the lens of a camera for buildings. `screen.eye`: how high it stands in that room.
export function lensFor(rect, screen, h, w, fov) {
  const per = screen.w / rect.w, eye = screen.eye
  return {
    x: screen.x, y: eye, z: screen.z + h * per / (2 * Math.tan(fov * Math.PI / 360)),
    ox: w / 2 - (rect.x + rect.w / 2), oy: h / 2 - (screen.y - eye) / per - (rect.y + rect.h / 2),
  }
}

export function cinema({ player, hall, volume, toast, modal, game, sit }) {
  const root = document.createElement('div'), box = document.createElement('div'), bar = document.createElement('div')
  const title = document.createElement('b'), note = document.createElement('small'), sync = document.createElement('button'), out = document.createElement('button')
  root.id = 'cinema'
  root.hidden = true
  box.id = 'cinemaPlayer'
  bar.id = 'cinemaBar'
  sync.textContent = '時刻に合わせる'
  out.textContent = '見るのをやめる'
  sync.className = out.className = 'glass'
  const text = document.createElement('span')
  text.append(title, note)
  bar.append(text, sync, out)
  root.append(box, bar)
  game.append(root)
  const button = document.createElement('button')
  button.id = 'filmHere'
  button.className = 'glass'
  button.hidden = true
  document.getElementById('nearActions').prepend(button)

  const broken = new Set()
  const goal = new T.Vector3(), ahead = new T.Quaternion()
  let tried = { from: 0, times: 0 }, measured = 0, lens = null, watching = false, run = null, rect, eased = 0, from = null, checked = 0, said = ''
  const say = t => { if (said !== t) note.textContent = said = t }
  function place() {
    const chat = document.getElementById('chat')?.getBoundingClientRect()
    const next = frameIn(innerWidth, innerHeight, Math.max(180, Math.ceil(chat?.right ?? 278) + 14))
    if (rect && ['x', 'y', 'w', 'h'].every(k => rect[k] === next[k])) return
    rect = next
    Object.assign(box.style, { left: rect.x + 'px', top: rect.y + 'px', width: rect.w + 'px', height: rect.h + 'px' })
    Object.assign(bar.style, { left: rect.x + 'px', top: rect.y + rect.h + 6 + 'px', width: rect.w + 'px' })
  }
  function drop() {
    const last = run
    run = null
    clearTimeout(last?.guard)
    last?.player?.destroy?.()
    box.replaceChildren()
    box.classList.remove('on')
  }
  const where = () => run ? (clock.now() - run.from) / 1000 : 0
  // After an advertisement, a pause or a slow start: back to the scene the others are watching.
  function align(force) {
    const p = run?.player
    if (!run?.ready || !p.getCurrentTime) return
    const target = where(), drift = Math.abs(p.getCurrentTime() - target)
    if (target >= run.film.long - .5) return
    if (force || drift > 2.5 && performance.now() - run.moved > 9000) {
      run.moved = performance.now()
      p.seekTo(target, true)
    }
  }
  // Only a film that is really gone (or may not be shown here any more) gives way to another one,
  // so that a bad connection never puts somebody before a different film than the others.
  function fail(gone) {
    const { from } = run
    if (gone) broken.add(run.film.id)
    drop()
    if (gone) return
    if (tried.from !== from) tried = { from, times: 0 }
    // A few times by itself, less and less often; then only when somebody asks for it.
    const wait = [4, 12, 30][tried.times++]
    say(wait ? 'つながりが切れました。もうすぐ、つなぎ直します…' : 'うまく再生できません。「時刻に合わせる」で、もう一度つなぎます')
    checked = wait ? performance.now() + wait * 1000 : Infinity
  }
  async function start(show) {
    const mine = run = { film: show.film, from: show.from, moved: -Infinity }
    say('YouTubeを読み込んでいます…')
    try {
      const api = await youtube()
      if (run !== mine) return
      const frame = document.createElement('div')
      box.replaceChildren(frame)
      box.classList.add('on')
      mine.guard = setTimeout(() => run === mine && !mine.ready && fail(false), 20000)
      mine.player = new api.Player(frame, {
        host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: mine.film.id,
        playerVars: { playsinline: 1, controls: 1, rel: 0, hl: 'ja', cc_lang_pref: 'ja', ...(mine.film.note === '日本語字幕' ? { cc_load_policy: 1 } : {}), origin: location.origin, start: Math.max(0, Math.floor(where())) },
        events: {
          onReady: ({ target }) => {
            if (run !== mine) return
            clearTimeout(mine.guard)
            mine.ready = true
            target.setVolume(Math.round(volume() * 100))
            if (!document.hidden && !modal.open) target.playVideo()
            say('画面の中の▶を押すと始まります')
          },
          onAutoplayBlocked: () => run === mine && say('画面の中の▶を押してください'),
          onError: ({ data }) => run === mine && fail(!mine.seen && gone.has(data)),
          onStateChange: ({ data }) => {
            if (run !== mine) return
            if (data === 1) {
              if (document.hidden || modal.open) return mine.player.pauseVideo()
              align(Math.abs(mine.player.getCurrentTime() - where()) > 1.2)
              mine.seen = true
              say('')
            } else if (data === 2) say('止めているあいだも、映画は進みます')
          },
        },
      })
    } catch { if (run === mine) fail(false) }
  }
  function open() {
    if (watching || !hall()) return
    if (innerWidth < smallest + 12) return toast('画面を広げてからどうぞ')
    if (!player.seat) sit()
    watching = true
    eased = 0
    from = null
    checked = 0
    root.hidden = false
    game.classList.add('cinema')
    place()
    tick()
  }
  function close() {
    if (!watching) return
    watching = false
    drop()
    root.hidden = true
    lens?.clearViewOffset()
    lens = null
    game.classList.remove('cinema')
  }
  button.onclick = open
  out.onclick = close
  sync.onclick = () => {
    if (run?.ready) { align(true); run.player.playVideo() }
    else if (!run) { tried.times = 0; checked = 0 }
  }
  addEventListener('resize', () => watching && place())
  addEventListener('keydown', e => { if (watching && e.key === 'Escape') close() })
  document.addEventListener('visibilitychange', () => {
    if (!run?.ready) return
    if (document.hidden) run.player.pauseVideo()
    else if (run.seen && !modal.open) { align(true); run.player.playVideo() }
  })
  function tick() {
    const show = hall() && programme(clock.now(), broken, hall().house)
    if (button.hidden === !!(show && !watching)) button.hidden = !(show && !watching)
    if (!show) return close()
    if (!watching) {
      const label = show.playing ? '映画を見る　上映中' : '映画を見る　' + clockText(show.next.from) + 'から'
      if (button.textContent !== label) button.textContent = label
      return
    }
    if (player.action === 'walk') return close()
    // A window of the town may lie over the picture: it waits behind it, without a sound.
    if (performance.now() - measured > 700) { measured = performance.now(); place() }
    if (box.hidden !== modal.open) {
      box.hidden = modal.open
      if (run?.ready) { if (modal.open) run.player.pauseVideo(); else { align(true); run.player.playVideo() } }
    }
    if (checked === Infinity && show.from !== tried.from) checked = 0
    if (run && (!show.playing || show.film.id !== run.film.id || show.from !== run.from)) drop()
    if (!run && show.playing && eased >= 1 && performance.now() > checked) start(show)
    const p = show.playing ? show.film : show.next.film
    const head = p ? (show.playing ? '' : 'つぎは ' + clockText(show.next.from) + '　') + p.title + (p.original === p.title ? '' : '　' + p.original) : '本日はお休みです'
    if (title.textContent !== head) title.textContent = head
    if (sync.hidden === show.playing) sync.hidden = !show.playing
    if (!show.playing) say(p ? 'あと ' + spell(show.next.wait) + '　' + lengthText(p) + '・' + p.note + '・' + p.by : '')
    else if (run?.seen && said !== '止めているあいだも、映画は進みます') say('のこり ' + spell(show.film.long - show.at) + '　' + p.note + '・' + p.by)
    if (run?.ready && !run.seen) {
      // An advertisement runs while the film itself has not started yet.
      const t = run.player.getCurrentTime?.() ?? 0, state = run.player.getPlayerState?.()
      if (state === -1 && run.last != null && t > run.last) say('広告のあと、いまの場面から始まります')
      run.last = t
    }
    if (run?.seen && run.player.getPlayerState?.() === 1) align(false)
  }
  return {
    tick, close,
    get active() { return watching },
    get showing() { return !!run?.player },
    get broken() { return broken },
    state: () => run?.ready ? { id: run.film.id, at: run.player.getCurrentTime(), want: where(), state: run.player.getPlayerState() } : null,
    rect: () => rect,
    // Takes the camera while somebody watches.
    frame(camera, dt) {
      const screen = hall()?.screen
      if (!watching || !screen) return false
      from ??= { p: camera.position.clone(), q: camera.quaternion.clone() }
      eased = Math.min(1, eased + dt / .7)
      const to = lensFor(rect, screen, innerHeight, innerWidth, camera.fov), t = eased * eased * (3 - 2 * eased)
      camera.position.lerpVectors(from.p, goal.set(to.x, to.y, to.z), t)
      camera.quaternion.slerpQuaternions(from.q, ahead, t)
      camera.setViewOffset(innerWidth, innerHeight, to.ox * t, to.oy * t, innerWidth, innerHeight)
      camera.updateMatrixWorld()
      lens = camera
      return true
    },
  }
}
