// The cameras of the town, as seen on the big screen of the hackers' den. No recording: the town
// itself is drawn from where a camera hangs, with everybody who happens to pass, a few pictures a
// second and coarser than usual. While somebody watches, the room is put aside (`prepare`).
import { T } from './art.js'

// Where a camera hangs, what it looks at, how wide it sees and how far it turns to and fro.
export const cameras = [
  { name: '噴水広場', at: [6.8, 6.6, -21], to: [-1.4, .6, -12], fov: 58, turn: .2 },
  { name: '西の商店街', at: [-32.4, 5.8, 11.5], to: [-33, .8, -5], fov: 56, turn: .16 },
  { name: '北の通り', at: [-4, 5.4, -41], to: [-9.4, .9, -54], fov: 60, turn: .18 },
  { name: '高台', at: [10.6, 9.4, -4.6], to: [18.6, 4.9, 3.6], fov: 54, turn: .16 },
  { name: 'ギコシーサイド', at: [26.4, 6.4, 19.6], to: [36.4, 1.4, 5.6], fov: 60, turn: .22 },
  { name: '海岸', at: [15.6, 4.8, -9.4], to: [22.4, -.4, -21], fov: 60, turn: .2 },
  { name: '南の通り', at: [4.4, 5.4, 38.4], to: [-13.6, .8, 45.4], fov: 60, turn: .2 },
  { name: '神社', at: [-50, 5.5, -35], to: [-55.2, 1.2, -24], fov: 60, turn: .2 },
  { name: '祭屋台', at: [-63.4, 4.8, -26.6], to: [-70.8, .9, -34.4], fov: 60, turn: .18 },
  { name: 'クラブ前', at: [-4.2, 5.6, -20.4], to: [-12.6, 1.8, -12.8], fov: 58, turn: .2 },
]
const rate = 1 / 12, two = n => String(n).padStart(2, '0')

export function cctv({ camera, renderer, player, prepare, resize, watch, people, height, zone, clear, clock, leave, sound: audio, volume }) {
  const root = document.createElement('section')
  root.id = 'cctv'
  root.hidden = true
  root.innerHTML = `<canvas></canvas><div class="ccLines"></div>
    <div class="ccTop"><b class="ccRec">● REC</b><span class="ccName"></span><time></time></div>
    <div class="ccFoot"><span class="ccMove"></span><span class="ccNet">GIKO-NET SECURITY</span></div>
    <div class="ccBar"><button data-step="-1" aria-label="前のカメラ">◀</button><div class="ccList"></div><button data-step="1" aria-label="次のカメラ">▶</button><button data-auto aria-pressed="false">自動</button><button data-exit>おわる</button></div>`
  document.body.append(root)
  const $ = q => root.querySelector(q), layer = $('canvas'), pen = layer.getContext('2d'), list = $('.ccList'), said = {}
  // Everything in the town that looks where the visitor is, looks where the camera is.
  const eyes = Object.assign(Object.create(player), { room: 'street', x: 0, z: 0, seat: null, swim: undefined, gallery: false }), look = new T.Vector3(), v = new T.Vector3()
  let unit = null, back = null, at = 0, since = 0, due = 0, clock0 = 0, auto = false, fresh = false, wasFov = 54, shown = -1, dirt
  const say = (q, text) => { if (said[q] !== text) $(q).textContent = said[q] = text }
  cameras.forEach((c, i) => {
    const b = document.createElement('button')
    b.innerHTML = `<i>${two(i + 1)}</i>${c.name}`
    b.onclick = () => turnTo(i)
    list.append(b)
  })
  for (const b of root.querySelectorAll('[data-step]')) b.onclick = () => turnTo(at + +b.dataset.step)
  $('[data-exit]').onclick = () => leave()
  $('[data-auto]').onclick = () => { auto = !auto; since = clock0; $('[data-auto]').setAttribute('aria-pressed', auto) }

  // A burst of snow, and the hiss that goes with it.
  function hiss() {
    const c = audio(), level = volume()
    if (!c || c.state !== 'running' || !level) return
    dirt ??= (() => { const b = c.createBuffer(1, c.sampleRate * .25, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b })()
    const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime
    s.buffer = dirt
    g.gain.setValueAtTime(.05 * level, t)
    g.gain.exponentialRampToValueAtTime(.0001, t + .22)
    s.connect(g).connect(c.destination)
    s.start(t)
  }
  function turnTo(i) {
    at = (i + cameras.length) % cameras.length
    since = clock0
    due = 0
    fresh = true
    say('.ccName', 'CAM ' + two(at + 1) + '　' + cameras[at].name)
    ;[...list.children].forEach((b, k) => b.setAttribute('aria-pressed', k === at))
    const b = list.children[at]
    list.scrollTo?.({ left: b.offsetLeft - list.offsetLeft - (list.clientWidth - b.offsetWidth) / 2, behavior: 'auto' })
    hiss()
  }
  function fit() {
    // Coarser than the town usually is: a camera of its kind has no better picture, and a weak
    // machine is glad of it.
    renderer.setPixelRatio(Math.min(devicePixelRatio, Math.max(.5, Math.min(1, 900 / Math.max(innerWidth, innerHeight)))))
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    layer.width = Math.round(innerWidth / 2)
    layer.height = Math.round(innerHeight / 2)
    due = 0
  }
  function place(time) {
    const c = cameras[at], a = c.turn * Math.sin((time - since) * .32), [x, y, z] = c.at, dx = c.to[0] - x, dz = c.to[2] - z, co = Math.cos(a), s = Math.sin(a)
    const tall = innerHeight > innerWidth
    camera.scope = false
    camera.fov = tall ? Math.min(78, c.fov * 1.28) : c.fov * .86
    camera.updateProjectionMatrix()
    camera.position.set(x, y, z)
    camera.lookAt(look.set(x + dx * co - dz * s, c.to[1], z + dx * s + dz * co))
    camera.updateMatrixWorld()
    eyes.x = x + dx * .35
    eyes.z = z + dz * .35
    eyes.room = zone(eyes.x, eyes.z)
  }
  // Brackets around whoever moves through the picture.
  function mark(time) {
    const w = layer.width, h = layer.height, age = time - since
    pen.clearRect(0, 0, w, h)
    let n = 0
    pen.strokeStyle = '#8dffb8'
    pen.lineWidth = 1.5
    for (const p of people()) {
      if (p.hidden || p.room === 'inside') continue
      const s = p.seat || p.life?.seat || p, y = height(s.x, s.z) + (s.y ?? 0) + (p.stand ?? 0)
      v.set(s.x, y + 1.25, s.z)
      const far = v.distanceTo(camera.position)
      if (far > 27 || far < 4.5 || !clear(camera.position, v)) continue
      v.y = y
      v.project(camera)
      if (v.z > 1 || Math.abs(v.x) > .97 || Math.abs(v.y) > .97) continue
      const x = (v.x + 1) / 2 * w, foot = (1 - v.y) / 2 * h, size = h / far / Math.tan(camera.fov * Math.PI / 360) * .98, half = size * .42, top = foot - size, c = Math.max(4, size * .18)
      n++
      if (far > 18) continue
      pen.globalAlpha = .85
      pen.beginPath()
      for (const [a, b, i, j] of [[x - half, top, 1, 1], [x + half, top, -1, 1], [x - half, foot, 1, -1], [x + half, foot, -1, -1]]) { pen.moveTo(a + i * c, b); pen.lineTo(a, b); pen.lineTo(a, b + j * c) }
      pen.stroke()
    }
    pen.globalAlpha = 1
    say('.ccMove', '動体検知　' + n)
    if (age < .34) for (let i = 0; i < 700; i++) { const k = Math.random(); pen.fillStyle = k > .5 ? '#ffffffb0' : '#000000b0'; pen.fillRect(Math.random() * w, Math.random() * h, 2 + k * 26, 1.5) }
    else if (Math.random() < .03) { pen.fillStyle = '#ffffff22'; pen.fillRect(0, Math.random() * h, w, 5) }
  }
  function frame(time) {
    clock0 = time
    if (auto && time - since > 9) turnTo(at + 1)
    place(time)
    const d = new Date(clock() + 9 * 3600000)
    say('time', `${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`)
  }
  const wide = () => fit()
  return {
    camera, eyes, frame, click() {},
    // Whether this moment gets a picture of its own.
    get due() { return clock0 >= due },
    // Right after the picture was drawn, as long as it can still be read.
    drawn() {
      due = clock0 + rate
      if (clock0 - since > .5 && (fresh || clock0 - shown > 4)) { fresh = false; shown = clock0; unit?.shoot(at, renderer.domElement) }
      mark(clock0)
    },
    open(machine) {
      unit = machine.unit
      wasFov = camera.fov
      back = prepare()
      watch(true)
      root.hidden = false
      document.body.classList.add('atCctv')
      addEventListener('resize', wide)
      fit()
      turnTo(at)
    },
    close() {
      removeEventListener('resize', wide)
      document.body.classList.remove('atCctv')
      root.hidden = true
      watch(false)
      back?.()
      back = null
      camera.fov = wasFov
      camera.updateProjectionMatrix()
      resize()
    },
    key(e) {
      if (e.code === 'Escape') return leave()
      const step = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code], n = /^Digit(\d)$/.exec(e.code)?.[1]
      if (step) { e.preventDefault(); turnTo(at + step) }
      else if (n !== undefined) turnTo(n === '0' ? 9 : +n - 1)
    },
    look: () => ({ at, name: cameras[at].name, moving: said['.ccMove'] }),
    set(i) { turnTo(i) },
  }
}

// The screen of the room itself: nine small pictures, those that have been seen as they were seen.
const seen = []
export function wallOf(screen) {
  const { g, c, map } = screen, w = c.width, h = c.height, cols = 5, rows = 2, a = w / cols, b = (h - 20) / rows
  let last = -1
  function paint(time) {
    if (time - last < .5) return
    last = time
    g.fillStyle = '#04100c'
    g.fillRect(0, 0, w, h)
    cameras.forEach((cam, i) => {
      const x = i % cols * a + 1.5, y = 20 + Math.floor(i / cols) * b + 1.5, u = a - 3, v = b - 3
      if (seen[i]) g.drawImage(seen[i], x, y, u, v)
      else {
        // Not looked at yet: a street in a few strokes, each one a little different.
        const s = g.createLinearGradient(0, y, 0, y + v)
        s.addColorStop(0, '#1d4a40'); s.addColorStop(.55, '#0f2c27'); s.addColorStop(1, '#17382f')
        g.fillStyle = s; g.fillRect(x, y, u, v)
        g.fillStyle = '#2c6b59'
        for (let k = 0; k < 5; k++) { const t = 12 + (i * 7 + k * 11) % 26; g.fillRect(x + k * u / 5 + 1, y + v * .56 - t, u / 5 - 3, t) }
        g.fillStyle = '#9fe8c0'
        for (let k = 0; k < 7; k++) if ((k * 5 + i * 3 + Math.floor(time / 3)) % 4) g.fillRect(x + (k * 23 + i * 9) % (u - 6) + 2, y + v * .3 + k * 7 % 22, 3, 2)
        const p = (time * (3 + i % 3) + i * 17) % (u + 10) - 5
        if (p > 2 && p < u - 6) g.fillRect(x + p, y + v * .72, 4, 8)
      }
      g.fillStyle = '#000a'; g.fillRect(x, y + v - 13, u, 13)
      g.fillStyle = '#c9ffe0'; g.font = 'bold 10px Meiryo,sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(two(i + 1) + ' ' + cam.name, x + 3, y + v - 6, u - 5)
      if (Math.floor(time + i * .3) % 2) { g.fillStyle = '#ff4a3c'; g.beginPath(); g.arc(x + u - 7, y + 7, 3, 0, 7); g.fill() }
    })
    g.fillStyle = '#8dffb8'; g.font = 'bold 13px Consolas,monospace'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('GIKO-NET SECURITY  10CH', 6, 10)
    const d = new Date(Date.now() + 9 * 3600000)
    g.textAlign = 'right'; g.fillText(`${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`, w - 6, 10)
    map.needsUpdate = true
  }
  return {
    paint,
    keep(i, source) {
      const p = seen[i] ??= Object.assign(document.createElement('canvas'), { width: 128, height: 160 }), q = p.getContext('2d'), k = Math.max(128 / source.width, 160 / source.height), sw = 128 / k, sh = 160 / k
      q.drawImage(source, (source.width - sw) / 2, (source.height - sh) / 2, sw, sh, 0, 0, 128, 160)
      last = -1
    },
  }
}
