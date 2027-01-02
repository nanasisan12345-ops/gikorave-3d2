// The room of the keeper of the town: a cabin of a spaceship high above it. It is no place of the town: it has no door
// and stands in no list but that of whoever may come in (worker/keep.js). Its model is large, so it travels by itself and only for whoever comes in.
import { T } from './art.js'
import { furnish } from './furnish.js'
import { material as beyond } from './hotel-window.js'
import { cameras } from './cctv.js'
import { skins } from './keeper-skin.js'
import { deskScreens, stickers } from './keeper-pictures.js'
import { keepRoom } from './keep.js'
import { bed, boxes, desk, loft, porthole, rack, seats, size, stairs, start, upBoxes, window_ } from './keeper-room-plan.js'

const { PI, cos, sin, atan2, min, max, abs } = Math, mid = -90
export const spot = (x, y) => ({ x, z: mid - y })
export const dirOf = a => atan2(cos(a), -sin(a))

// ---- The model: a list of what is where, then the lists themselves (tools/blender/keeper_light.py).
let model
export const fetchRoom = () => model ??= (async () => {
  const answer = await fetch('./keeper/room.bin')
  if (!answer.ok) throw Error('room ' + answer.status)
  const data = await new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), long = new DataView(data).getUint32(0, true)
  const about = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, long))), cut = (Kind, [at, n]) => new Kind(data, 4 + long + at, n / Kind.BYTES_PER_ELEMENT)
  const shape = part => {
    const g = new T.BufferGeometry(), n = part.corners, place = cut(Int16Array, part.place), at = new Float32Array(n * 3)
    for (let i = 0; i < at.length; i++) at[i] = place[i] * about.step
    g.setAttribute('position', new T.BufferAttribute(at, 3))
    g.setAttribute('normal', new T.BufferAttribute(cut(Int8Array, part.normal), 3, true))
    g.setAttribute('kind', new T.BufferAttribute(cut(Uint8Array, part.kind), 1))
    const light = new T.InterleavedBuffer(cut(Uint8Array, part.light), 8)
    g.setAttribute('lightA', new T.InterleavedBufferAttribute(light, 4, 0, true))
    g.setAttribute('lightB', new T.InterleavedBufferAttribute(light, 4, 4, true))
    g.setAttribute('cell', part.uv ? new T.BufferAttribute(cut(Float32Array, part.uv), 2) : new T.BufferAttribute(new Uint8Array(n * 2), 2))
    g.setIndex(new T.BufferAttribute(cut(Uint32Array, part.index), 1))
    return g
  }
  const room = shape(about.room), fur = new T.InstancedBufferGeometry()
  for (const n in room.attributes) fur.setAttribute(n, room.attributes[n])
  fur.setIndex(new T.BufferAttribute(cut(Uint32Array, about.fur.index), 1))
  return { about, room, fur, pics: shape(about.pics) }
})().catch(e => { model = null; throw e })

// A round pane as a fan of quads (the picture of the town looks through it piece by piece).
function panes(list) {
  const at = [], index = []
  for (const [x, y, z, r] of list) {
    const o = at.length / 3, n = 24
    for (let i = 0; i <= n; i++) { const a = PI * i / n, c = r * cos(a), s = r * sin(a); at.push(x + c, y - s, -z, x + c, y + s, -z); if (i) { const k = o + i * 2; index.push(k, k + 1, k - 1, k, k - 1, k - 2) } }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setIndex(index)
  return g
}
function tubes(list) {
  const g = new T.InstancedBufferGeometry(), from = [], to = [], which = []
  g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3))
  g.setIndex([0, 1, 2, 1, 3, 2])
  for (const [k, p] of list) for (let i = 1; i < p.length; i++) { from.push(...p[i - 1]); to.push(...p[i]); which.push(k, p.length > 2 ? .6 : 1) }
  for (const [n, a, c] of [['from', from, 3], ['to', to, 3], ['which', which, 2]]) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(a), c))
  g.instanceCount = from.length / 3
  return g
}

// From the eye in the room to an eye far out over the sea, which looks down on the whole town.
const view = { at: [124, 44, 52], to: [14, 1, 1], from: [0, 2.2, .6] }
function high() {
  const [x, y, z] = view.at, d = new T.Vector3(view.to[0] - x, view.to[1] - y, view.to[2] - z), turn = new T.Matrix4().lookAt(new T.Vector3(), d, new T.Vector3(0, 1, 0))
  return new T.Matrix4().makeTranslation(x, y, z).multiply(turn).multiply(new T.Matrix4().makeTranslation(-view.from[0], -view.from[1], -mid - view.from[2]))
}
// How high the ceiling is over a place, a hand below the steel.
const dome = x => { const t = min(1, abs(x) / 5); return 2.35 + (size.h - 2.35) * (1 - t ** 2.7) ** (1 / 2.7) }

export function keeperRoom(scene, renderer, { about, room: shape, fur, pics }) {
  const skin = skins(about), { own } = skin, state = { up: false }, updates = []
  let unit, g
  const room = furnish(scene, { w: size.w, d: size.d, open: true, surface: new T.MeshBasicMaterial({ visible: false }), shell: p => { g = p.g; unit = build(p) } }, () => {})
  const lamp = room.group.children.find(o => o.isPointLight)
  lamp.color.set('#cfe2ff'); lamp.intensity = 9; lamp.position.set(-.4, 3.6, mid - .6)

  function build({ k }) {
    const root = new T.Group()
    root.position.set(0, 0, mid)
    k.root.add(root)
    own.desk.value = deskScreens()
    own.stickers.value = stickers()
    const feeds = new T.WebGLRenderTarget(3 * 448, 2 * 280, { samples: 2 })
    feeds.isXRRenderTarget = true // the same bytes as on the screen (hotel-window.js)
    Object.assign(feeds.texture, { internalFormat: 'RGBA8', colorSpace: T.SRGBColorSpace, generateMipmaps: false })
    own.feeds.value = feeds.texture
    const put = (shape, material, order) => { const m = new T.Mesh(shape, material); m.frustumCulled = false; if (order) m.renderOrder = order; root.add(m); return m }
    const body = put(shape, skin.room), prints = put(pics, skin.room)
    // The room as it is seen from its middle, once, for everything that shines.
    const around = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), eye = new T.CubeCamera(.05, 30, around)
    const shine = () => {
      const was = renderer.getClearColor(new T.Color()), a = renderer.getClearAlpha()
      renderer.setClearColor('#05070c', 1)
      own.raw.value = 1
      own.around.value = null
      eye.position.copy(own.middle.value).add(root.position)
      root.updateWorldMatrix(true, true)
      eye.update(renderer, root)
      own.raw.value = 0
      own.around.value = around.texture
      renderer.setClearColor(was, a)
    }
    shine()
    fur.instanceCount = skin.layers
    put(fur, skin.fur, 1)
    const glow = put(tubes(about.tubes), skin.haze, 5)
    // Behind the steel there is nothing.
    const hull = put(new T.BoxGeometry(13, 9, 11).translate(0, 2.5, 0), new T.MeshBasicMaterial({ color: '#07090d', side: T.BackSide, fog: false }))
    const view = put(panes([[window_.x, window_.z, 4.27, window_.r + .02], [porthole.x, porthole.z, 4 - .1, porthole.r + .01]]), beyond)
    const glass = put(panes([[window_.x, window_.z, 4.16, window_.r + .02]]), skin.glass, 4)
    glass.geometry.index.array.reverse()
    // Said again after another room with such a window has been looked at.
    const wake = () => { beyond.uniforms.shift.value.copy(root.position); beyond.uniforms.frame.value.w = 0 }
    wake()

    // ---- Six small pictures of the town, one after another.
    const lens = new T.PerspectiveCamera(50, 448 / 280, .3, 200)
    let next = 0, due = 0, shown = cameras
    // The places the keeper has kept come first on the wall.
    const posts = list => { shown = [...list, ...cameras].slice(0, 6); next = due = 0 }
    const feed = (time, draw) => {
      if (time < due) return
      const c = shown[next % 6], x = next % 3, y = 1 - Math.floor(next % 6 / 3)
      lens.fov = c.fov * .9
      lens.updateProjectionMatrix()
      lens.position.set(...c.at)
      lens.lookAt(...c.to)
      lens.updateMatrixWorld()
      feeds.viewport.set(x * 448, y * 280, 448, 280)
      feeds.scissor.copy(feeds.viewport)
      feeds.scissorTest = true
      draw(lens, feeds)
      next++
      due = time + (next < 6 ? .05 : 2.5)
    }

    // ---- Where one walks. Two floors lie over each other here, so one is on the one or on the other.
    g.cell = .2
    g.near = 2.2
    const wall = (x, y, w, d, h = 9, y0 = 0) => { const q = spot(x, y); return g.overhead(q.x, q.z, w, d, h, y0) }
    const walls = [wall(-5, 0, .3, 8.4), wall(5, 0, .3, 8.4), wall(0, -4, 10.4, .3), wall(0, 4, 10.4, .3)]
    const below = [], above = [], put2 = (list, all, y) => { for (const [x0, x1, y0, y1, h] of all) { const q = spot((x0 + x1) / 2, (y0 + y1) / 2); g.block(q.x, q.z, x1 - x0, y1 - y0, h, y); list.push(g.solids.at(-1)) } }
    put2(below, boxes, 0)
    put2(above, upBoxes, loft.z)
    g.outline = (x, z, r) => { const y = mid - z; return state.up ? x > loft.x + .1 + r && y > loft.y0 + r && y < loft.y1 - r && x < 4.3 - r : abs(x) < 4.62 - r && abs(y) < 3.84 - r }
    g.roof = (x, z) => state.up ? dome(x) - .22 : x > loft.x - .25 ? loft.z - .34 : dome(x) - .22
    const places = []
    for (const s of seats) {
      const q = spot(s.x, s.y)
      g.seat({ x: q.x, z: q.z, dir: dirOf(s.a), kind: s.kind, height: s.height, ...s.recline && { recline: true, viewSide: s.side }, ...s.forward && { forward: s.forward } })
      places.push(Object.assign(g.seats.at(-1), { calm: true }, s.by && spot(...s.by)))
    }
    g.places = places
    const deck = { x: (loft.x + 5) / 2, z: mid - (loft.y0 + loft.y1) / 2, w: 5 - loft.x + .4, d: loft.y1 - loft.y0 + .6, h: loft.z, steps: { x: 99, w: 0, d: 1, n: 1 } }
    state.floor = () => {
      g.up = state.up
      g.solids = state.up ? above : below
      g.seats = state.up ? [] : places
      g.dais = state.up ? deck : undefined
      g.camera = [...walls, ...(state.up ? above : below).filter(b => b.h - (state.up ? loft.z : 0) >= 1.4)]
      g.grid = null
    }
    state.floor()

    const day = new T.Vector3(.86, .94, 1), dusk = new T.Vector3(1, .62, .44), dark = new T.Vector3(.42, .56, 1), sun = own.hue.value[3]
    updates.push((time, night, lamps) => {
      own.clock.value = time % 1000
      const evening = max(0, min(1, (lamps - night) * 1.25))
      sun.copy(day).lerp(dusk, evening).lerp(dark, night)
      own.level.value[3] = 3.4 * (1 - night) * (1 - .55 * evening) + 1.0 * night
    })
    return { view, feed, posts, wake, shine, way: high(), own, body, prints, dispose() { hull.geometry.dispose(); hull.material.dispose(); fur.dispose(); shape.dispose(); pics.dispose(); view.geometry.dispose(); glass.geometry.dispose(); glow.geometry.dispose(); feeds.dispose(); around.dispose(); own.desk.value.dispose(); own.stickers.value.dispose(); skin.dispose() } }
  }

  const foot = spot(stairs.x0 - .35, (stairs.y0 + stairs.y1) / 2), top = spot(loft.x + .44, stairs.y1 - .16)
  const climb = up => ({ ...(up ? foot : top), label: up ? 'ロフトへ上がる' : '下へ降りる', get hidden() { return state.up === up }, act({ step }) { state.up = up; state.floor(); step(up ? { ...spot(loft.x + 1, -.7), dir: dirOf(PI / 2) } : { ...foot, dir: dirOf(PI) }) } })
  // The computer on the desk, to the right of the chair. Not for guests: main.js gives it something to do or not.
  const pc = { ...spot(1.1, 2.12), label: '管理人のPCを使う', pc: true, hidden: true, box: new T.Box3(new T.Vector3(-1.1, .74, mid - 3.5), new T.Vector3(1.5, 1.42, mid - 2.9)) }
  // The screens on the left wall, and the window itself.
  const monitors = { ...spot(-3.55, .75), label: 'モニターを見る', down: true, hidden: true, box: new T.Box3(new T.Vector3(-5, 1.02, mid - 2.5), new T.Vector3(-4.55, 2.35, mid + .46)) }
  const outside = { ...spot(-1.35, 2.2), label: '窓から街を見る', down: true, box: new T.Box3(new T.Vector3(-window_.r, 1.5, mid - 4.4), new T.Vector3(window_.r, window_.z + window_.r, mid - 3.9)) }
  const both = [climb(true), climb(false)], at = spot(start.x, start.y), lower = [outside, monitors, pc]
  return {
    ...room, machines: [{ unit }], plan: { i: -1, id: keepRoom, name: '管理人の部屋' }, roomy: true, zoom: [5.0, 5.6], outlook: unit, keeper: true,
    start: { ...at, dir: dirOf(start.a), yaw: dirOf(start.a) + PI }, everyLink: both, pc, monitors, outside, get links() { return [...both, ...state.up ? [] : lower].filter(l => !l.hidden) },
    animate: (...a) => updates.forEach(f => f(...a)),
    dispose() { unit.view.removeFromParent(); root(unit).clear(); unit.dispose(); room.dispose() },
  }
}
// The lists of the model are kept for the next visit; only what the graphics card holds of them is given back.
const root = unit => unit.body.parent
