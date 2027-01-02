// The ground floor of the hotel: lobby, restaurant and lounge as one room. The models and their light come
// from tools/blender/hotel_ground.py, every place from hotel-ground-plan.js, what lies beyond the glass
// from hotel-window.js.
import { T, half } from './art.js'
import { enclosure } from './furnish.js'
import { lit } from './lit.js'
import { cut, flames, hotelGlass, hotelSkin } from './hotel-finish.js'
import { material as beyond, sheets } from './hotel-window.js'
import { desk, lift } from './hotel-lift.js'
import * as plan from './hotel-ground-plan.js'

const { PI, atan2, cos, hypot, max, min, sin } = Math
const mid = -90, { middle, lobby, lifts, H } = plan
const spot = (u, v) => { const p = plan.toRoom(u, v); return { x: p.x, z: p.z + mid } }
const door = [lobby.r * cos(lobby.door), lobby.r * sin(lobby.door)]
const box = (u, v, y, w, d, h) => { const p = spot(u, v); return new T.Box3().setFromCenterAndSize(new T.Vector3(p.x, y, p.z), new T.Vector3(w, h, d)) }
// Lobby and long rooms see each other through the opening beneath the gallery only.
const parts = { lobby: box(0, 0, 3.7, 12, 12, 7.6), dining: box(14.2, -.8, 1.7, 18, 10.6, 3.5), lounge: box(28.2, -3.9, 1.7, 10.6, 17, 3.5) }
const opening = box((lobby.r * .81 + lobby.r) / 2, (lobby.r * sin(lobby.open[0]) + lobby.r * sin(lobby.open[1])) / 2, H / 2, 1.2, lobby.r * (sin(lobby.open[1]) - sin(lobby.open[0])), H)
const inLobby = (u, v) => hypot(u, v) < lobby.r + .3 && !(u > lobby.r * .9 && v > lobby.r * sin(lobby.open[0]) && v < lobby.r * sin(lobby.open[1]))

// Who takes the order here: the waiter and the cook, or the barkeeper.
export const counterAt = (x, z) => { const { u } = plan.fromRoom(x, z - mid), area = plan.areaOf(u); return area === 'restaurant' ? 'ホテルのレストラン' : area === 'lounge' ? 'ホテルのバー' : '' }

const ceiling = (x, z) => { const { u, v } = plan.fromRoom(x, z - mid); return inLobby(u, v) ? 6.9 : u < 23 ? 2.7 : H - .22 }

let made // the skins are kept: the programs need not be built anew at every visit
function skins() {
  if (made) return made
  const house = { value: 1 }, fire = { value: 1 }, screen = { value: 1 }, tint = { value: new T.Color('#fff') }, clock = { value: 0 }, levels = { house, screen, tint }
  return made = {
    house, fire, screen, tint, clock,
    room: hotelSkin(levels), warm: hotelSkin({ ...levels, house: fire }), soft: hotelSkin({ ...levels, sway: 'soft', clock, side: T.DoubleSide }), drop: hotelSkin({ ...levels, sway: 'drop', clock, side: T.DoubleSide }), loose: hotelSkin({ ...levels, side: T.DoubleSide, round: true }), glass: hotelGlass(),
  }
}

function shell(p, updates) {
  const { k, g, X, Z } = p, skin = skins(), root = new T.Group()
  root.position.set(-middle.u, 0, middle.v + mid)
  k.root.add(root)
  enclosure(k, X, Z, 9)
  k.ground(0, -1.2, 0, 74, 54, new T.MeshBasicMaterial({ color: '#16110f', fog: false }))
  const piece = (name, material, order) => { const m = lit('hotel-in-' + name, material); if (order) m.renderOrder = order; root.add(m); return m }
  const rooms = { lobby: piece('lobby', skin.room), dining: piece('dining', skin.room), lounge: piece('lounge', skin.warm) }
  const soft = piece('soft', skin.soft), drops = piece('drops', skin.drop), wings = piece('wings', skin.loose), pan = piece('pan', skin.loose), glass = piece('glass', skin.glass, 4)
  wings.position.set(door[0], .03, -door[1])
  const view = new T.Mesh(sheets(), beyond)
  beyond.uniforms.shift.value.copy(root.position)
  view.frustumCulled = false
  root.add(view)
  // The hands over the lifts.
  const hands = lifts.u.map(u => {
    const m = new T.Mesh(new T.BoxGeometry(.25, .016, .012).translate(.105, 0, 0), new T.MeshBasicMaterial({ color: '#ffdf9a', fog: false }))
    m.position.set(u, 2.56, -(lifts.v + .09))
    root.add(m)
    return m
  })
  const { hearth, oven, staff } = plan, fire = flames([[hearth.u, .42, -hearth.v, .62, .86], [hearth.u - .26, .40, -hearth.v + .12, .44, .60], [hearth.u + .25, .40, -hearth.v - .14, .46, .66], [hearth.u + .05, .40, -hearth.v + .28, .40, .50], [oven.u - .1, 1.17, -(oven.v + .99), .36, .30], [oven.u + .14, 1.17, -(oven.v + .99), .30, .24]], skin.clock)
  root.add(fire)

  // ---- Where one walks and what stops the camera.
  g.outline = (x, z, r) => { const { u, v } = plan.fromRoom(x, z - mid); return plan.onFloor(u, v, r) }
  g.cell = .2
  g.near = 2.3
  g.roof = ceiling
  for (const [u, v, r, h] of plan.rounds) { const q = spot(u, v); g.round(q.x, q.z, r, h, 0) }
  for (const [u0, u1, v0, v1, h] of plan.boxes) { const q = spot((u0 + u1) / 2, (v0 + v1) / 2); g.block(q.x, q.z, u1 - u0, v1 - v0, h, 0) }
  for (const [u0, v0, u1, v1, y0, y1] of plan.screens) { const a = spot(u0, v0), b = spot(u1, v1); g.overhead((a.x + b.x) / 2, (a.z + b.z) / 2, hypot(b.x - a.x, b.z - a.z), .08, y1 - y0, y0, atan2(b.z - a.z, b.x - a.x)) }
  for (const [u0, u1, v0, v1, y0, y1] of plan.slabs) { const q = spot((u0 + u1) / 2, (v0 + v1) / 2); g.overhead(q.x, q.z, u1 - u0, v1 - v0, y1 - y0, y0) }
  for (const s of plan.seats) {
    const q = spot(s.u, s.v)
    g.seat({ x: q.x, z: q.z, dir: plan.dirOf(s.a), kind: s.kind, height: s.height, ...(s.forward && { forward: s.forward }) })
    Object.assign(g.seats.at(-1), { calm: true }, s.by && spot(...s.by))
  }

  const seen = new T.Frustum(), m4 = new T.Matrix4(), day = new T.Color('#eef4ff'), dusk = new T.Color('#ffb78a'), dark = new T.Color('#7f9ee0'), exit = spot(...door)
  let turn = 0, speed = .25, before = 0
  updates.push((time, night, lamps, _weather, player, _season, _at, lens) => {
    const dt = min(.1, max(0, time - before))
    before = time
    skin.clock.value = time % 1000
    skin.house.value = .80 + .20 * lamps
    skin.fire.value = (.84 + .16 * lamps) * (1 + .03 * sin(time * 7.3) * sin(time * 3.1) + .02 * sin(time * 12.7))
    skin.screen.value = .03 + (1 - night) * (1.08 - .74 * lamps)
    skin.tint.value.copy(day).lerp(dusk, max(0, lamps - .15 - night)).lerp(dark, night)
    // The door turns by itself, and faster for somebody who comes near.
    const near = player ? hypot(player.x - exit.x, player.z - exit.z) < 2.6 : false
    speed += ((near ? 1.1 : .22) - speed) * min(1, dt * 1.6)
    wings.rotation.y = turn = (turn + speed * dt) % (2 * PI)
    hands.forEach((m, i) => { m.rotation.z = PI * (.9 - .2 * (plan.liftFloor(Date.now(), i) - 1)) })
    // The cook shakes the pan, and now and then lets it fly.
    const toss = max(0, sin(time * 2.1)) ** 8 * (sin(time * .37) > -.2 ? 1 : 0)
    pan.position.set(staff.cook.u + .16 + .03 * sin(time * 5.2), 1.17 + .11 * toss, -(staff.cook.v + .44))
    pan.rotation.set(.30 * toss, .5, .05 * sin(time * 5.2))
    if (!lens) return
    lens.updateMatrixWorld()
    seen.setFromProjectionMatrix(m4.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse))
    const eye = plan.fromRoom(lens.position.x, lens.position.z - mid), me = plan.fromRoom(player.x, player.z - mid), out = !plan.indoors(eye.u, eye.v), here = out ? inLobby(me.u, me.v) : inLobby(eye.u, eye.v), through = seen.intersectsBox(opening)
    cut.value.set(eye.u, -eye.v, out ? here ? 1 : 2 : 0)
    for (const n in rooms) rooms[n].visible = seen.intersectsBox(parts[n]) && (here === (n === 'lobby') || through)
    drops.visible = hands[0].visible = hands[1].visible = rooms.lobby.visible
    pan.visible = rooms.dining.visible
    wings.visible = rooms.lobby.visible && !(out && here && (eye.u * door[0] + eye.v * door[1]) / hypot(eye.u, eye.v) > lobby.r * -.1)
    fire.visible = rooms.lounge.visible || rooms.dining.visible
  })
  return [{ unit: { group: root, view, rooms, glass, soft, drops, dispose() { view.geometry.dispose(); for (const m of hands) { m.geometry.dispose(); m.material.dispose() } fire.geometry.dispose(); fire.material.dispose() } } }]
}

const { exits } = plan
const begin = spot(3.15 * cos(lobby.door + .1), 3.15 * sin(lobby.door + .1))
// Coming in from the garden one stands inside the door and looks into the room.
export const arrivals = Object.fromEntries(['terrace', 'garden'].map(n => { const e = exits[n], q = spot(e.u - .9 * cos(e.out), e.v - .9 * sin(e.out)), dir = plan.dirOf(e.a); return [n, { ...q, dir, yaw: dir + PI }] }))
// Out of the lift: with the back to its doors.
{ const q = spot((lifts.u[0] + lifts.u[1]) / 2, lifts.v + .95), dir = plan.dirOf(half); arrivals.lift = { ...q, dir, yaw: dir - .6 } }
const asks = { a: 1.205, r: 3.62 } // where one stands at the desk, before the receptionist
const at = (e, more) => ({ ...plan.toRoom(e.u, e.v), dir: plan.dirOf(e.out), ...more })
export const hotelHall = {
  shell, floor: () => new T.MeshBasicMaterial({ visible: false }), lamp: ['#ffffff', 0], zoom: [6.1, 6.5], roomy: true, open: true,
  // How high the eye may rise.
  ceiling,
  start: { x: begin.x, z: begin.z - mid, dir: plan.dirOf(lobby.door) }, counter: counterAt,
  links: [
    at(exits.front, { out: 'front', label: '外に出る', box: box(...door, 1.3, 2.2, 2.2, 2.6) }),
    at(exits.terrace, { out: 'terrace', label: exits.terrace.label, box: box(4.85, 3.05, 1.3, 1.3, .3, 2.6) }),
    at(exits.garden, { out: 'garden', label: exits.garden.label, box: box(...plan.ell(plan.gardenDoor), 1.3, 1.5, 1.0, 2.6) }),
    { ...plan.toRoom(plan.drum.u + asks.r * cos(asks.a), plan.drum.v + asks.r * sin(asks.a)), dir: plan.dirOf(asks.a + PI), label: '部屋の鍵を受け取る', act: desk },
    ...lifts.u.map(u => ({ ...plan.toRoom(u, lifts.v + .75), dir: plan.dirOf(-half), label: 'エレベーターを呼ぶ', wall: true, act: io => lift(io), box: box(u, lifts.v, 1.25, 1.1, .3, 2.5) })),
  ],
}
