// The old machine under the tube set: choose a cartridge, play it on the tube itself. What is found
// in the town can be played here from then on. No poi in it, only a record of one's own.
import { T, half } from './art.js'
import { carts, owns } from './den-plan.js'
import { cat, H, keyNames, put, rect, text, W } from './retro/kit.js'
import { chip } from './retro/sound.js'
import dash from './retro/dash.js'
import bricks from './retro/bricks.js'
import space from './retro/space.js'
import sushi from './retro/sushi.js'
import maze from './retro/maze.js'
import cross from './retro/cross.js'
import moon from './retro/moon.js'

export const games = [dash, bricks, space, sushi, maze, cross, moon]
const step = 1 / 60
const keys = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'a', KeyZ: 'a', KeyJ: 'a', Enter: 'a', KeyX: 'b', KeyK: 'b', ShiftLeft: 'b', ShiftRight: 'b' }

// Scan lines and the round edge of the glass, over whatever was drawn.
let glass
function shine(g) {
  if (!glass) {
    glass = Object.assign(document.createElement('canvas'), { width: W * 2, height: H * 2 })
    const c = glass.getContext('2d')
    c.fillStyle = '#00000026'
    for (let y = 1; y < H * 2; y += 2) c.fillRect(0, y, W * 2, 1)
    const r = c.createRadialGradient(W, H, H * .7, W, H, H * 1.7)
    r.addColorStop(0, '#0000'); r.addColorStop(.3, '#0000000e'); r.addColorStop(.6, '#00000040'); r.addColorStop(1, '#000a')
    c.fillStyle = r; c.fillRect(0, 0, W * 2, H * 2)
  }
  g.drawImage(glass, 0, 0)
}
function show(tube, paint) {
  const g = tube.g
  g.imageSmoothingEnabled = false
  g.setTransform(2, 0, 0, 2, 0, 0)
  g.globalAlpha = 1
  paint(g)
  g.setTransform(1, 0, 0, 1, 0, 0)
  shine(g)
  tube.map.needsUpdate = true
}
// What the set shows while nobody plays.
export function idle(tube, time) {
  show(tube, g => {
    rect(g, 0, 0, W, H, '#10123a')
    for (let i = 0; i < 9; i++) rect(g, 0, 108 + i * i * 1.3, W, 1, '#3c3f9a')
    for (let i = -8; i < 9; i++) { g.strokeStyle = '#3c3f9a'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + i * 10, 108); g.lineTo(W / 2 + i * 46, H); g.stroke() }
    text(g, 'NEKO', W / 2 - 34, 48, '#ffd24a', 28, 'center'); text(g, 'BOX', W / 2 + 40, 48, '#ff7a5a', 28, 'center')
    text(g, 'ネコボックス', W / 2, 72, '#cfd4ff', 10, 'center')
    const x = (time * 46) % (W + 60) - 30
    put(g, cat(Math.floor(time * 6) % 2, false), x, 124)
    put(g, cat(Math.floor(time * 6 + 1) % 2, false), x - 26, 124)
    if (Math.floor(time * 1.6) % 2) text(g, 'カセットを えらんでください', W / 2, 166, '#fff', 11, 'center')
  })
}

export function retroGame({ wallet, sound: audio, volume, leave }) {
  const root = document.createElement('section'), camera = new T.PerspectiveCamera(40, 1, .05, 60), sounds = chip({ audio, volume })
  root.id = 'retro'
  root.hidden = true
  root.innerHTML = `<div class="rtMenu"><b>カセットをえらぶ</b><div class="rtList"></div><button data-exit>おわる</button></div>
    <div class="rtPlay" hidden><p class="rtHelp"></p><div class="rtTop"><button data-again>はじめから</button><button data-swap>カセットを替える</button><button data-exit>おわる</button></div>
    <div class="rtPad"><div class="rtCross"><button data-k="u" aria-label="上">▲</button><button data-k="l" aria-label="左">◀</button><button data-k="r" aria-label="右">▶</button><button data-k="d" aria-label="下">▼</button></div><div class="rtAB"><button data-k="b">B</button><button data-k="a">A</button></div></div></div>`
  document.body.append(root)
  const $ = q => root.querySelector(q), down = {}, fresh = {}, held = new Map()
  let unit = null, tube = null, at = -1, play = null, rest = 0, over = 0, time = 0, drawn = -1, best = 0, record = false
  for (const b of root.querySelectorAll('[data-exit]')) b.onclick = () => leave()
  $('[data-again]').onclick = () => start(at)
  $('[data-swap]').onclick = menu

  const press = k => { if (!down[k]) fresh[k] = true; down[k] = true }, lift = k => { down[k] = false }
  // Fingers: each one holds the button it is on, and may slide from one to the next.
  const pad = $('.rtPad'), under = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#retro [data-k]')
  function hold(id, b) {
    const was = held.get(id)
    if (was === b) return
    held.set(id, b)
    if (was && ![...held.values()].includes(was)) { lift(was.dataset.k); was.classList.remove('on') }
    if (b) { press(b.dataset.k); b.classList.add('on') } else held.delete(id)
  }
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pad.setPointerCapture?.(e.pointerId); hold(e.pointerId, under(e)) })
  pad.addEventListener('pointermove', e => { if (held.has(e.pointerId)) { const b = under(e); if (b) hold(e.pointerId, b) } })
  for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, e => hold(e.pointerId, null))
  pad.addEventListener('contextmenu', e => e.preventDefault())
  const letGo = () => { for (const id of [...held.keys()]) hold(id, null); for (const k in down) down[k] = false; for (const k in fresh) fresh[k] = false }
  const up = e => { if (keys[e.code]) lift(keys[e.code]); if (e.code === 'KeyA') lift('a') }

  function menu() {
    play = null
    letGo()
    sounds.tune(null)
    $('.rtMenu').hidden = false
    $('.rtPlay').hidden = true
    const list = $('.rtList'), den = wallet().den, top = wallet().retro ?? {}
    list.innerHTML = ''
    carts.forEach((c, i) => {
      const own = owns(den, i)
      // What nobody is told about is not even missing.
      if (c.hidden && !own) return
      const b = document.createElement('button')
      b.style.setProperty('--label', own ? c.color : '#4a4a58')
      b.innerHTML = own ? `<i></i><b>${c.name}</b><small>${c.hidden ? 'ふしぎなカセット' : c.kind}${top[c.id] ? '　ベスト ' + top[c.id] : ''}</small>` : '<i></i><b>？？？</b><small>街のどこかに落ちているらしい</small>'
      b.disabled = !own
      b.onclick = () => start(i)
      list.append(b)
    })
  }
  function start(i) {
    at = i
    play = games[i].create(Math.random)
    rest = over = 0
    record = false
    best = wallet().retro?.[carts[i].id] ?? 0
    letGo()
    $('.rtMenu').hidden = true
    $('.rtPlay').hidden = false
    $('.rtHelp').textContent = keyNames(games[i].help)
    sounds.tune(carts[i].id)
    sounds.play('coin')
  }
  function ended() {
    over = time
    sounds.tune(null)
    if (play.score > best) {
      record = true
      best = play.score
      wallet().keep('retro', { ...wallet().retro, [carts[at].id]: best })
    }
  }
  function draw() {
    show(tube, g => {
      play.draw(g)
      if (!over) return
      rect(g, 34, 56, W - 68, 78, '#0b0b18e6')
      text(g, play.won ? 'クリア！' : 'ゲームオーバー', W / 2, 72, play.won ? '#ffe08a' : '#ff7a6a', 15, 'center')
      text(g, 'スコア ' + play.score, W / 2, 93, '#fff', 11, 'center')
      text(g, record ? '★ 新記録！' : 'ベスト ' + best, W / 2, 108, record ? '#ffe08a' : '#cfd4ff', 10, 'center')
      if (Math.floor(time * 2) % 2) text(g, keyNames('Aで もう一度'), W / 2, 124, '#fff', 10, 'center')
    })
  }
  return {
    camera, click() {},
    open(machine) {
      unit = machine.unit
      tube = unit.tube
      unit.playing = true
      root.hidden = false
      addEventListener('keyup', up)
      addEventListener('blur', letGo)
      menu()
    },
    close() {
      root.hidden = true
      removeEventListener('keyup', up)
      removeEventListener('blur', letGo)
      letGo()
      sounds.tune(null)
      unit.playing = false
      play = null
    },
    frame(now, dt) {
      time = now
      const tall = innerWidth / innerHeight < .9, low = innerHeight < 500
      camera.aspect = innerWidth / innerHeight
      // The picture as large as it fits beside what the hands need.
      const room = tall ? [.98, .52] : low ? [.56, .98] : [.7, .76], t = Math.tan(20 * Math.PI / 180) * 2
      const d = Math.max(.76 / (t * camera.aspect * room[0]), .57 / (t * room[1]))
      camera.position.set(3.63 - d, 1.2, -85.15)
      camera.rotation.set(0, -half, 0, 'YXZ')
      camera.setViewOffset(innerWidth, innerHeight, 0, tall ? innerHeight * .17 : low ? 0 : innerHeight * .045, innerWidth, innerHeight)
      camera.updateMatrixWorld()
      if (!play) { if (now - drawn > .1) { drawn = now; idle(tube, now) } return }
      if (over) {
        if (fresh.a && now - over > .7) return start(at)
        fresh.a = false
        if (now - drawn > .1) { drawn = now; draw() }
        return
      }
      sounds.tick()
      rest = Math.min(rest + dt, step * 6)
      let n = 0
      while (rest >= step && !play.over) {
        rest -= step
        n++
        // A key that was never pressed is false, not undefined: the games reckon with these.
        play.step({ l: !!down.l, r: !!down.r, u: !!down.u, d: !!down.d, a: down.a || fresh.a, b: down.b || fresh.b, A: fresh.a, B: fresh.b, L: fresh.l, R: fresh.r, U: fresh.u, D: fresh.d })
        for (const k in fresh) fresh[k] = false
        for (const s of new Set(play.heard)) sounds.play(s)
      }
      if (play.over) ended()
      if (n || over) draw()
    },
    key(e) {
      if (e.code === 'Escape') { e.preventDefault(); return play ? menu() : leave() }
      // Once the game is over, the key with the letter A does what the words say on a pad.
      const k = over && e.code === 'KeyA' ? 'a' : keys[e.code]
      if (!k || !play || e.target?.tagName === 'BUTTON' && e.code === 'Enter') return
      e.preventDefault()
      if (!e.repeat) press(k)
    },
    look: () => ({ at, id: carts[at]?.id, playing: !!play, over: !!over, score: play?.score, stage: play?.stage, lives: play?.lives }),
    set(v) { typeof v === 'number' ? start(v) : v?.steps ? (() => { for (let i = 0; i < v.steps && !play.over; i++) play.step({ ...v.hold, A: v.tap && i % v.tap === 0, a: v.tap && i % v.tap < 14 || v.hold?.a }) ; draw() })() : menu() },
  }
}
