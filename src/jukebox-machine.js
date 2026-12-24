// The jukebox as it stands in the bar. The cabinet, the disc and the arm are models
// (tools/blender/jukebox.py); the light in the tubes, the bubbles, the title cards and the
// sleeve of the chosen record are made here.
import { T, Kit, flat, canvas } from './art.js'
import { place } from './origin-parts.js'
import { songs, cards, cardPages } from './jukebox.js'

const { PI, sin, cos, min, max } = Math, spring = 1.16
const ease = t => (t = min(1, max(0, t))) * t * (3 - 2 * t)

class Arch extends T.Curve {
  constructor(r, foot) {
    super()
    Object.assign(this, { r, side: spring - foot, all: 2 * (spring - foot) + PI * r, foot })
  }
  getPoint(t, out = new T.Vector3()) {
    const { r, side, all, foot } = this, d = t * all, turn = (d - side) / r
    if (d < side) return out.set(-r, foot + d, 0)
    if (turn < PI) return out.set(-r * cos(turn), spring + r * sin(turn), 0)
    return out.set(r, foot + all - d, 0)
  }
  getPointAt(t, out) { return this.getPoint(t, out) }
}
// Colours that travel through the plastic. The ends meet, so the strip can go round.
const glowing = () => {
  const map = canvas(512, 8, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0)
    for (const [t, color] of [[0, '#ff8a2a'], [.18, '#ffc64a'], [.36, '#7fe08a'], [.52, '#4fc6e8'], [.7, '#b583ff'], [.86, '#ff4f78'], [1, '#ff8a2a']]) g.addColorStop(t, color)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  map.wrapS = T.RepeatWrapping
  map.repeat.set(.8, 1)
  return map
}
const titles = page => canvas(1024, 330, (c, w, h) => {
  c.fillStyle = '#efe2c0'
  c.fillRect(0, 0, w, h)
  c.textBaseline = 'middle'
  songs.slice(page * cards, page * cards + cards).forEach((song, i) => {
    const x = i % 2 * w / 2, y = Math.floor(i / 2) * h / 3
    c.fillStyle = '#fffaf0'
    c.fillRect(x + 9, y + 9, w / 2 - 18, h / 3 - 18)
    c.fillStyle = '#b3201f'
    c.fillRect(x + 9, y + 9, 62, h / 3 - 18)
    c.fillStyle = '#fff6e0'
    c.textAlign = 'center'
    c.font = 'bold 52px sans-serif'
    c.fillText(page * cards + i + 1, x + 40, y + h / 6 + 3, 56)
    c.fillStyle = '#2a1712'
    c.textAlign = 'left'
    c.font = 'bold 40px sans-serif'
    c.fillText(song.label, x + 86, y + h / 6 + 3, w / 2 - 108)
  })
})

// A few seconds in front of the window, to watch the record being fetched.
export function closeUp() {
  const camera = new T.PerspectiveCamera(34, 1, .1, 60), look = new T.Object3D(), far = 2.35
  let from = -9, until = -9
  return {
    camera,
    start(time) { from = time; until = time + 4.6 },
    stop() { until = -9 },
    active: time => time < until,
    frame(time, base, machine) {
      const yaw = machine.group.rotation.y, { x, z } = machine.group.position, aspect = base.aspect, k = ease((time - from) / .6) * ease((until - time) / .5)
      look.position.set(x + (.6 + far) * sin(yaw), 1.34, z + (.6 + far) * cos(yaw))
      look.up.set(0, 1, 0)
      // An object looks along +Z, a camera along -Z.
      look.lookAt(2 * look.position.x - x, 2 * look.position.y - 1.1, 2 * look.position.z - z)
      camera.aspect = aspect
      const fov = 2 * Math.atan(max(.74, .68 / aspect) / far) * 180 / PI
      camera.fov = base.fov + (fov - base.fov) * k
      camera.position.lerpVectors(base.position, look.position, k)
      camera.quaternion.slerpQuaternions(base.quaternion, look.quaternion, k)
      camera.updateProjectionMatrix()
    },
  }
}

export function jukeboxMachine(parent, x, z, yaw) {
  const root = new T.Group(), k = new Kit(root), calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  root.position.set(x, 0, z)
  root.rotation.y = yaw
  parent.add(root)
  place(k, 'taproom-jukebox', 0, 0, 0)
  const pages = Array.from({ length: cardPages(songs.length) }, (_, i) => titles(i)), front = flat(0xffffff, { map: pages[0] })
  k.plane(0, .866, .642, .72, .232, front, 0, -.259)

  const strip = glowing(), light = new T.MeshBasicMaterial({ map: strip, fog: false })
  const tube = new T.Mesh(new T.TubeGeometry(new Arch(.512, .22), 72, .046, 9), light)
  tube.position.z = .605
  const inner = new Arch(.418, .22), amber = new T.MeshBasicMaterial({ color: '#d8571e', fog: false })
  const pipe = new T.Mesh(new T.TubeGeometry(inner, 64, .0225, 7), amber)
  pipe.position.z = .612
  const n = 44, bubbles = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: '#fff3c4', fog: false }), n)
  bubbles.position.z = .634
  bubbles.frustumCulled = false
  root.add(tube, pipe, bubbles)

  const turning = name => {
    const g = new T.Group(), own = new Kit(g)
    place(own, name, 0, 0, 0)
    own.finish()
    return g
  }
  // The disc lies on the leaning platter; `tilt` carries the lean, `disc` the turning.
  const tilt = new T.Group(), disc = turning('taproom-jukedisc'), arm = turning('taproom-jukearm')
  tilt.add(disc)
  arm.position.set(.255, 1.14, .49)
  root.add(tilt, arm)
  const sleeve = new T.Mesh(new T.PlaneGeometry(.235, .235), new T.MeshBasicMaterial({ color: '#d9a24a' }))
  sleeve.position.set(0, 1.372, .305)
  sleeve.rotation.x = -.06
  sleeve.visible = false
  root.add(sleeve)
  k.finish()

  const loader = new T.TextureLoader(), m = new T.Matrix4(), spot = new T.Vector3()
  let deck = null, shown = -1, chosen, began = -9, last, spin = 0, warm = 0, needle = 0, drift = 0
  function show(i) {
    shown = i
    loader.load(songs[i].cover, map => {
      if (shown !== i || !deck) return map.dispose()
      map.colorSpace = T.SRGBColorSpace
      sleeve.material.map?.dispose()
      Object.assign(sleeve.material, { map, needsUpdate: true })
      sleeve.visible = true
      sleeve.material.color.set('#fff')
    }, undefined, () => {})
  }
  return {
    group: root,
    connect(source) { deck = source },
    tick(time) {
      const dt = min(.1, max(0, time - (last ?? time))), on = !!deck?.wanted
      last = time
      if (deck && deck.chosen !== chosen) {
        // Coming back to a song that is already playing, the record lies there at once.
        began = chosen === undefined && deck.playing ? time - 9 : time
        chosen = deck.chosen
        show(deck.at)
      }
      // The cards change by themselves, but stay with the song that is on.
      const page = on ? Math.floor(deck.at / cards) : Math.floor(time / 6) % pages.length
      if (front.map !== pages[page]) front.map = pages[page]
      const t = time - began, out = on ? ease(t / 1.25) : 0
      warm += ((on ? out : 0) - warm) * min(1, dt * 6)
      // Out of the rack on the left, up, over and down on the platter.
      tilt.visible = warm > .02
      tilt.position.set(-.24 * (1 - warm), 1.06 + .16 * sin(PI * warm) + .07 * (1 - warm), .43)
      tilt.rotation.set(.62 * warm, 0, PI / 2 * (1 - warm))
      needle += ((on && t > 1.35 ? 1 : 0) - needle) * min(1, dt * 5)
      arm.rotation.set(.3 * needle, -1.05 + .8 * needle, .1 * (1 - needle))
      const beat = deck?.playing ? deck.beat() : null, low = beat?.low ?? 0
      if (deck?.playing) spin -= dt * 4.7
      disc.rotation.y = spin
      drift += dt * (calm ? .01 : on ? .07 + .1 * low : .025)
      strip.offset.x = -drift % 1
      light.color.setScalar(on ? .82 + .35 * low : .62)
      amber.color.setRGB(.55 + .3 * low, .16 + .12 * low, .05)
      for (let i = 0; i < n; i++) {
        // Up both sides to the crown, swelling a little on the way.
        const p = (i * .618 + drift * (on ? 1.9 : 1.2) * (1 + i % 3 * .2)) % 1, s = (.0065 + .005 * p) * (1 + .5 * low)
        inner.getPoint(i % 2 ? p / 2 : 1 - p / 2, spot)
        m.makeScale(s, s, s).setPosition(spot.x + .007 * sin(i * 3 + time * 2), spot.y, 0)
        bubbles.setMatrixAt(i, m)
      }
      bubbles.instanceMatrix.needsUpdate = true
    },
    dispose() {
      deck = null
      strip.dispose()
      for (const map of pages) map.dispose()
      sleeve.material.map?.dispose()
    },
  }
}
