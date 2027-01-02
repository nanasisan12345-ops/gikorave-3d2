// The monitors of the keeper's room, and its window: the town as it is at this moment, from wherever one likes.
// While somebody looks, the room is put aside (`prepare`) and the town, or one single room of it (`stage`), is
// drawn in its place; nothing of that is told to anybody. Names of people are always text, never markup.
import { T } from './art.js'
import { cameras } from './cctv.js'
import { areaName, areaOf } from './chat-area.js'
import { createOrbit } from './camera.js'
import { drawSmaller } from './hotel-window.js'
import { out } from './keep.js'
import { height } from './town.js'

const { PI, sin, cos, max, min, abs, exp, hypot, atan2, asin, tan } = Math, { clamp } = T.MathUtils
// A place to look at is one point with a side and a distance; a camera on its pole is turned into that.
export function viewOf({ at, to, name }) {
  const [x, y, z] = to, dx = at[0] - x, dy = at[1] - y, dz = at[2] - z, far = hypot(dx, dy, dz)
  return { name, room: out, x, y, z, yaw: atan2(dx, dz), pitch: asin(dy / far), far }
}
export const above = viewOf({ name: '街の上から', at: [124, 44, 52], to: [14, 1, 1] })
export const posts = [above, ...cameras.map(viewOf)]
// And back again, for the small screens on the wall of the room.
export const postOf = v => ({ name: v.name, fov: 56, to: [v.x, v.y, v.z], at: [v.x + v.far * cos(v.pitch) * sin(v.yaw), max(v.y + v.far * sin(v.pitch), .6), v.z + v.far * cos(v.pitch) * cos(v.yaw)] })
const turned = a => atan2(sin(a), cos(a))
export const reachOf = room => room === out ? [2.4, 190] : [1.8, 16]
export const unnamed = '名前のない部屋'

export function keepEye({ camera, renderer, scene, player, prepare, watch, stage, folk: ask, figure, place, zone, roomName, tune, keep, leave, toast }) {
  const root = document.createElement('section')
  root.id = 'eye'
  root.hidden = true
  root.innerHTML = `<canvas class="eyGlass"></canvas>
    <div class="eyTop"><div><b class="eyName"></b><small class="eyInfo"></small></div><button class="eyOff">おわる</button></div>
    <div class="eyWho" hidden><div><b data-own></b><small></small></div><div class="eyKeys"></div></div>
    <div class="eyDock"><div class="eyTabs"></div><div class="eyList"></div></div>`
  document.body.append(root)
  const $ = q => root.querySelector(q), glass = $('.eyGlass'), pen = glass.getContext('2d'), list = $('.eyList'), said = {}
  const eyes = Object.assign(Object.create(player), { room: 'street', x: 0, z: 0, seat: null, swim: undefined, gallery: false, sees: 90 })
  const look = new T.Vector3(), eye = new T.Vector3(), v = new T.Vector3(), ray = new T.Raycaster(), lens = new T.PerspectiveCamera(50, 1.6, .5, 310), fingers = new Map(), marks = [], seen = new Map()
  let back = null, orbit = createOrbit(), goal = { ...above }, here = { ...above }, inRoom = out, title = '', follow = null, lostFor = 0, cut = true, tab = 'town', plain = false
  let time = 0, due = 0, next = 0, drawn = '', planned = 0, fog = null, was = null, moved = 0
  let crowd = []
  const folk = () => crowd
  const say = (q, text) => { if (said[q] !== text) $(q).textContent = said[q] = text }
  const button = (text, click, kind = '') => { const b = document.createElement('button'); b.textContent = text; b.className = kind; b.onclick = click; return b }
  const small = () => innerWidth < 700 || innerHeight < 480
  const inside = p => inRoom === out ? p.room && !p.room.startsWith('door') : p.room === inRoom
  const placeName = p => place(p.room, p.at) || (p.room ? unnamed : '場所を確認しています')

  $('.eyOff').onclick = () => leave()

  // ---- Where one looks.
  function enter(room) {
    if (room === inRoom) return true
    if (!stage.show(room)) return false
    inRoom = room
    watch(room === out ? true : room)
    orbit = createOrbit()
    cut = true
    return true
  }
  function go(view, name = view.name) {
    if (!enter(view.room)) return toast('この部屋は映せません')
    follow = null
    title = name
    // Across the town at once; a short way is flown.
    if (hypot(view.x - here.x, view.z - here.z) > 60) cut = true
    goal = { ...view, yaw: here.yaw + turned(view.yaw - here.yaw) }
    told()
  }
  // A whole room: from the side one comes in, as far back as it allows.
  function goRoom(room) {
    if (!enter(room)) return toast('この部屋は映せません')
    const g = stage.ground, s = stage.start, mid = !s.only && g.can(0, -90, .2)
    go({ room, x: mid ? 0 : s.x - 2.5 * sin(s.yaw), y: 1.1, z: mid ? -90 : s.z - 2.5 * cos(s.yaw), yaw: s.yaw, pitch: .42, far: clamp(max(g.bounds?.x ?? 6, g.bounds?.z ?? 6) * .95, 4, 12) }, roomName(room) || unnamed)
  }
  function chase(id) {
    const p = folk().find(p => p.id === id)
    if (!p) return toast('その人は、いま街にいません')
    follow = { id, name: p.name, fresh: true }
    title = p.name
    lostFor = 0
    told()
  }
  function unfollow() {
    if (!follow) return
    follow = null
    title = ''
    told()
  }
  // Where the one who is followed stands now. Between two rooms there is no answer for a moment.
  function track(dt) {
    const p = folk().find(p => p.id === follow.id)
    if (!p) { toast(follow.name + ' は、街を出ました'); return unfollow() }
    const f = figure(p.id)
    if (!p.room || !f || f.room !== p.room) { lostFor += dt; return }
    const room = p.room.startsWith('door') ? p.room : out
    if (room !== inRoom && !enter(room)) { toast('この部屋は映せません'); return unfollow() }
    lostFor = 0
    const at = spotOf(f), far = hypot(at.x - here.x, at.z - here.z)
    if (follow.fresh || follow.room !== room) {
      Object.assign(goal, { far: room === out ? 7.5 : 5.4, pitch: .3 })
      if (follow.fresh) goal.yaw = here.yaw + turned(f.person.dir + PI - here.yaw)
      cut = true
      follow.fresh = false
      follow.room = room
    }
    if (far > 12) cut = true
    Object.assign(goal, { room, x: at.x, y: at.y + 1.05, z: at.z })
  }
  function spotOf(f) {
    const p = f.person, s = p.seat || p.life?.seat || p
    return { x: s.x, z: s.z, y: f.mesh.visible ? f.mesh.position.y - .71 : inRoom === out ? height(s.x, s.z) : 0 }
  }
  function aim(dt) {
    if (follow) track(dt)
    const k = cut ? 1 : 1 - exp(-dt * (follow ? 9 : 6)), g = stage.ground
    for (const n of ['x', 'y', 'z', 'yaw', 'pitch']) here[n] += (goal[n] - here[n]) * k
    here.far *= (goal.far / here.far) ** k
    here.room = inRoom
    look.set(here.x, here.y, here.z)
    const c = cos(here.pitch) * here.far
    eye.set(look.x + c * sin(here.yaw), look.y + here.far * sin(here.pitch), look.z + c * cos(here.yaw))
    // In a room, and close behind somebody, walls are in the way of the lens as they always are.
    if (inRoom !== out || follow && here.far < 18) orbit(g, look, eye, cut ? 1 : dt, innerHeight > innerWidth)
    else eye.y = max(eye.y, height(eye.x, eye.z) + .5, .4)
    cut = false
    camera.scope = false
    camera.fov = innerHeight > innerWidth ? 64 : 50
    camera.near = here.far > 24 ? .5 : .06
    camera.updateProjectionMatrix()
    camera.position.copy(eye)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    // Whatever in the town looks where the visitor is, looks where the picture is taken.
    const n = min(1, 12 / here.far)
    Object.assign(eyes, { x: look.x + (eye.x - look.x) * n, z: look.z + (eye.z - look.z) * n })
    eyes.room = inRoom === out ? zone(eyes.x, eyes.z) : 'inside'
  }

  // ---- By hand.
  const box = () => inRoom === out ? [-95, 75, -75, 112] : [-(stage.ground.bounds?.x ?? 6), stage.ground.bounds?.x ?? 6, -90 - (stage.ground.bounds?.z ?? 6), -90 + (stage.ground.bounds?.z ?? 6)]
  function shift(x, z) {
    if (follow) unfollow()
    const [x0, x1, z0, z1] = box()
    goal.x = clamp(x, x0, x1)
    goal.z = clamp(z, z0, z1)
    goal.y = (inRoom === out ? height(goal.x, goal.z) : 0) + 1
    if (title) { title = ''; told() }
  }
  const slide = (right, ahead) => shift(goal.x + right * cos(goal.yaw) - ahead * sin(goal.yaw), goal.z - right * sin(goal.yaw) - ahead * cos(goal.yaw))
  const turn = (dx, dy) => { goal.yaw -= dx; goal.pitch = clamp(goal.pitch + dy, .03, 1.45) }
  // The ground under a finger.
  function groundAt(x, y) {
    ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera)
    const { origin: o, direction: d } = ray.ray
    if (d.y > -.02) return null
    let h = 0, p
    for (let i = 0; i < 5; i++) { const t = (h - o.y) / d.y; p = { x: o.x + d.x * t, z: o.z + d.z * t }; if (inRoom !== out) break; h = height(clamp(p.x, -95, 75), clamp(p.z, -75, 112)) }
    return p
  }
  function zoom(k, x, y) {
    const [least, most] = reachOf(inRoom), far = clamp(goal.far * k, least, most), p = k < 1 && !follow && x !== undefined && groundAt(x, y)
    if (p && far < goal.far) { const n = 1 - far / goal.far; shift(goal.x + (p.x - goal.x) * n, goal.z + (p.z - goal.z) * n) }
    goal.far = far
  }
  function tap(x, y) {
    const hit = marks.filter(m => x > m.l - 8 && x < m.r + 8 && y > m.t - 8 && y < m.b + 8).sort((a, b) => a.far - b.far)[0]
    if (hit) return chase(hit.id)
    const p = !follow && groundAt(x, y)
    if (p && hypot(p.x - goal.x, p.z - goal.z) < goal.far * 2.5) shift(p.x, p.z)
  }
  glass.onpointerdown = e => {
    glass.setPointerCapture(e.pointerId)
    if (!fingers.size) moved = 0
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.button === 1 || e.shiftKey })
    if (fingers.size > 1) moved = 99
  }
  glass.onpointermove = e => {
    const f = fingers.get(e.pointerId)
    if (!f) return
    const dx = e.clientX - f.x, dy = e.clientY - f.y, scale = goal.far * 2 * tan(camera.fov * PI / 360) / innerHeight
    moved += hypot(dx, dy)
    if (moved < 5) return
    const pan = (dx, dy) => slide(-dx * scale, dy * scale / max(.45, sin(goal.pitch)))
    if (fingers.size === 1) { if (f.pan) pan(dx, dy); else turn(dx * .006, dy * .004) }
    else {
      const other = [...fingers].find(([id]) => id !== e.pointerId)[1], was = hypot(f.x - other.x, f.y - other.y), now = hypot(e.clientX - other.x, e.clientY - other.y)
      if (was > 10 && now > 10) zoom(was / now)
      if (!follow) pan(dx / 2, dy / 2)
    }
    f.x = e.clientX
    f.y = e.clientY
  }
  glass.onpointerup = e => { if (fingers.delete(e.pointerId) && !fingers.size && moved < 5 && e.button === 0) tap(e.clientX, e.clientY) }
  glass.onpointercancel = glass.onlostpointercapture = e => fingers.delete(e.pointerId)
  glass.oncontextmenu = e => e.preventDefault()
  glass.onwheel = e => { e.preventDefault(); zoom(exp(clamp(e.deltaY, -240, 240) * .0014), e.clientX, e.clientY) }
  // A mouse has one wheel, and the list lies on its side.
  list.onwheel = e => { if (abs(e.deltaY) > abs(e.deltaX) && list.scrollWidth > list.clientWidth) { e.preventDefault(); list.scrollLeft += e.deltaY } }

  // ---- What is written on the picture.
  const tabs = [['town', '街'], ['rooms', '部屋'], ['people', '人'], ['saved', '保存した位置']]
  const spotHere = () => ({ room: inRoom === out ? zone(goal.x, goal.z) : inRoom, x: goal.x, z: goal.z })
  const nameHere = () => inRoom !== out ? roomName(inRoom) || '' : place(zone(goal.x, goal.z), goal)
  function told() {
    drawn = ''
    const who = $('.eyWho'), keys = $('.eyKeys')
    who.hidden = !follow
    if (follow) {
      const id = follow.id, p = { id, name: follow.name }
      who.querySelector('b').textContent = follow.name
      keys.replaceChildren(button('そばへ飛ぶ', () => keep.fly({ id, name: p.name })), button('呼び寄せ', () => keep.call(p)), button('くわしく', () => keep.person(p)), button('追うのをやめる', unfollow))
    }
  }
  function head() {
    const free = !title && !follow, n = plain ? 0 : folk().filter(inside).length
    say('.eyName', free ? nameHere() || (inRoom === out ? '街' : unnamed) : title)
    $('.eyName').toggleAttribute('data-own', !!follow)
    const how = matchMedia('(pointer: coarse)').matches ? '1本指で回す・2本指で近づく、動かす' : 'ドラッグで回す・ホイールで近づく・矢印キーで動く'
    say('.eyInfo', plain ? how : follow ? lostFor > .8 ? '移動しています…' : placeName(folk().find(p => p.id === follow.id) ?? {}) : inRoom === out ? '外にいる人 ' + n + '人' : 'ここにいる人 ' + n + '人')
    if (follow) say('.eyWho small', said['.eyInfo'])
  }
  function bar() {
    $('.eyTabs').replaceChildren(...tabs.map(([id, text]) => { const b = button(text, () => { tab = id; bar(); drawn = ''; list.scrollLeft = list.scrollTop = 0 }); b.setAttribute('aria-pressed', String(id === tab)); return b }),
      button('この位置を保存', () => keep.saveView({ ...viewOf({ at: camera.position.toArray(), to: look.toArray() }), room: inRoom }, follow ? '' : title || nameHere()), 'eyDo'), button('ここへ飛ぶ', () => keep.fly({ to: spotHere(), label: title && !follow ? title : nameHere() || unnamed }), 'eyDo'))
  }
  const same = (a, b) => a.room === b.room && a.x === b.x && a.z === b.z && a.far === b.far
  function card(view, drop) {
    const b = button('', () => go(view)), name = document.createElement('span')
    b.setAttribute('aria-pressed', String(!follow && same(view, goal)))
    name.textContent = view.name
    if (drop) name.dataset.own = ''
    if (!small()) b.append(view.room === out ? picture(view) : plan(view.room))
    b.append(name)
    if (!drop) return b
    const both = document.createElement('div'), x = button('×', () => keep.dropView(view), 'eyDrop')
    x.setAttribute('aria-label', '消す')
    both.append(b, x)
    return both
  }
  const key = view => view.id ?? view.name
  function picture(view) {
    if (!seen.has(key(view))) seen.set(key(view), Object.assign(document.createElement('canvas'), { width: 208, height: 130 }))
    return seen.get(key(view))
  }
  // The other rooms: a plan with a dot for everybody who is there.
  function plan(room) {
    const c = Object.assign(document.createElement('canvas'), { width: 208, height: 130, className: 'eyPlan' })
    c.dataset.room = room
    return c
  }
  function dots(c) {
    const g = c.getContext('2d'), { w, d } = stage.size(c.dataset.room), k = min(188 / w, 110 / d), W = w * k, D = d * k, x0 = 104 - W / 2, y0 = 65 - D / 2
    g.clearRect(0, 0, 208, 130)
    g.fillStyle = '#17284a'; g.strokeStyle = '#7ba6dc'; g.lineWidth = 2
    g.beginPath(); g.roundRect(x0, y0, W, D, 5); g.fill(); g.stroke()
    for (const p of folk()) {
      if (p.room !== c.dataset.room || !p.at) continue
      g.fillStyle = p.id === follow?.id ? '#fff' : '#ffb45c'
      g.beginPath(); g.arc(clamp(104 + p.at.x * k, x0 + 6, x0 + W - 6), clamp(65 + (p.at.z + 90) * k, y0 + 6, y0 + D - 6), 5.5, 0, 7); g.fill()
    }
  }
  function fill() {
    const all = folk(), count = {}
    for (const p of all) if (p.room?.startsWith('door')) count[p.room] = (count[p.room] ?? 0) + 1
    const sign = tab + '|' + (follow?.id ?? key(goal) + goal.x + goal.far) + inRoom + small() + (tab === 'rooms' ? JSON.stringify(count) : tab === 'people' ? all.map(p => p.id + p.room + (p.room?.startsWith('door') ? '' : placeName(p))).join() : tab === 'saved' ? keep.views.map(v => v.id).join() : '')
    if (sign === drawn) return
    drawn = sign
    const left = list.scrollLeft, rows = []
    if (tab === 'town') rows.push(...posts.map(v => card(v)))
    else if (tab === 'saved') {
      rows.push(...keep.views.map(v => card(v, true)))
      if (!rows.length) rows.push(note('まだありません。見たい場所を映して「この位置を保存」を押すと、ここに並びます。'))
    } else if (tab === 'people') {
      for (const p of [...all].sort((a, b) => a.name.localeCompare(b.name, 'ja'))) {
        const b = button('', () => chase(p.id)), name = document.createElement('b'), where = document.createElement('small')
        name.textContent = p.name
        name.dataset.own = ''
        where.textContent = placeName(p)
        b.append(name, where)
        b.setAttribute('aria-pressed', String(follow?.id === p.id))
        rows.push(b)
      }
      if (!rows.length) rows.push(note('いま、街にはほかの人がいません。'))
    } else {
      const rooms = stage.list().filter(r => count[r.id] || r.listed).sort((a, b) => (count[b.id] ?? 0) - (count[a.id] ?? 0))
      for (const r of rooms) {
        const b = button('', () => goRoom(r.id)), name = document.createElement('span')
        name.textContent = r.name || unnamed
        if (count[r.id]) { if (!small()) b.append(plan(r.id)); b.append(name, Object.assign(document.createElement('em'), { textContent: count[r.id] + '人' })) } else b.append(name)
        b.setAttribute('aria-pressed', String(r.id === inRoom))
        rows.push(b)
      }
    }
    const top = list.scrollTop
    list.classList.toggle('many', tab === 'rooms')
    list.replaceChildren(...rows)
    list.scrollLeft = left
    list.scrollTop = top
    planned = 0
  }
  const note = text => Object.assign(document.createElement('p'), { textContent: text })

  // Names over the heads of those who are in the picture; from far away only as many as fit.
  function names() {
    const r = min(2, devicePixelRatio), w = innerWidth, h = innerHeight
    if (glass.width !== Math.round(w * r) || glass.height !== Math.round(h * r)) { glass.width = Math.round(w * r); glass.height = Math.round(h * r) }
    pen.setTransform(r, 0, 0, r, 0, 0)
    pen.clearRect(0, 0, w, h)
    marks.length = 0
    if (plain) return
    const all = []
    for (const p of folk()) {
      const f = inside(p) && figure(p.id)
      if (!f || f.room !== p.room) continue
      const s = spotOf(f)
      v.set(s.x, s.y + 1.72, s.z)
      const far = v.distanceTo(camera.position)
      v.project(camera)
      if (v.z < 1 && abs(v.x) < 1 && abs(v.y) < 1) all.push({ id: p.id, name: p.name, far, x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h })
    }
    pen.font = 'bold 13px "Hiragino Sans","BIZ UDPGothic",Meiryo,sans-serif'
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    for (const m of all.sort((a, b) => (b.id === follow?.id) - (a.id === follow?.id) || a.far - b.far)) {
      const mine = m.id === follow?.id, half = pen.measureText(m.name).width / 2 + 9, l = m.x - half, t = m.y - 30
      const room = !marks.some(o => l < o.r && m.x + half > o.l && t < o.b && t + 21 > o.t)
      pen.fillStyle = mine ? '#fff' : '#ffb45c'
      pen.strokeStyle = '#0b1428'
      pen.lineWidth = 2
      pen.beginPath(); pen.arc(m.x, m.y - 3, m.far > 30 ? 5 : 3.5, 0, 7); pen.fill(); pen.stroke()
      if (room) {
        pen.fillStyle = mine ? '#fffffff2' : '#0f1c38d9'
        pen.beginPath(); pen.roundRect(l, t, half * 2, 21, 10); pen.fill()
        pen.fillStyle = mine ? '#14264a' : '#fff'
        pen.fillText(m.name, m.x, t + 11.5)
      }
      marks.push({ id: m.id, far: m.far, l: room ? l : m.x - 8, r: room ? m.x + half : m.x + 8, t: room ? t : m.y - 10, b: m.y + 5 })
    }
  }

  // ---- The small pictures: one after another, every few seconds, and only while they can be seen.
  const clearer = y => 1 - .76 * T.MathUtils.smoothstep(y, 12, 34)
  function shot() {
    if (plain || small() || time < due) return
    const all = tab === 'town' ? posts : tab === 'saved' ? keep.views.filter(v => v.room === out) : []
    if (!all.length) return
    const view = all[next++ % all.length], c = picture(view), post = postOf(view), k = renderer.getPixelRatio()
    due = time + (c.dataset.at ? 1.6 : .12)
    c.dataset.at = '1'
    lens.near = view.far > 24 ? .5 : .1
    lens.fov = 52
    lens.updateProjectionMatrix()
    lens.position.set(...post.at)
    lens.lookAt(...post.to)
    lens.updateMatrixWorld()
    // The sky and the lights turn to this lens for a moment.
    tune(lens)
    if (scene.fog) scene.fog.density *= clearer(post.at[1])
    renderer.setViewport(0, 0, 208, 130)
    renderer.setScissor(0, 0, 208, 130)
    renderer.setScissorTest(true)
    stage.peek(() => drawSmaller(renderer, scene, lens, 130 / innerHeight))
    const dom = renderer.domElement
    c.getContext('2d').drawImage(dom, 0, dom.height - 130 * k, 208 * k, 130 * k, 0, 0, 208, 130)
    renderer.setScissorTest(false)
    renderer.setViewport(0, 0, innerWidth, innerHeight)
    tune(camera, inRoom !== out)
  }

  return {
    camera, eyes, click() {}, due: true,
    get following() { return follow?.id },
    get room() { return inRoom },
    frame(t, dt) {
      time = t
      crowd = ask()
      aim(dt)
      head()
      if (plain) return
      fill()
      if (time > planned) { planned = time + .5; for (const c of list.querySelectorAll('.eyPlan')) dots(c) }
    },
    // From high above, the air between has to be clear.
    before() {
      shot()
      if (!scene.fog) return
      fog = scene.fog.density
      scene.fog.density *= clearer(camera.position.y)
    },
    drawn() {
      if (fog !== null) scene.fog.density = fog
      fog = null
      names()
    },
    // what: { follow } somebody, or the window (`sky`). plain: for guests, the view and nothing else.
    open(what) {
      plain = !!what.plain
      was = { fov: camera.fov, near: camera.near }
      crowd = ask()
      back = prepare()
      inRoom = out
      watch(true)
      root.hidden = false
      root.classList.toggle('plain', plain)
      here = { ...above }
      goal = { ...above }
      follow = null
      title = above.name
      cut = true
      due = next = 0
      for (const c of seen.values()) delete c.dataset.at
      fingers.clear()
      bar()
      told()
      if (what.follow) chase(what.follow)
      else if (!what.sky) go(posts[1])
      cut = true
    },
    close() {
      follow = null
      root.hidden = true
      fingers.clear()
      stage.clear()
      inRoom = out
      watch(false)
      back?.()
      back = null
      Object.assign(camera, was)
      camera.updateProjectionMatrix()
    },
    key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'Escape') return leave()
      const step = clamp(goal.far * .1, .5, 9)
      const act = { ArrowLeft: () => slide(-step, 0), KeyA: () => slide(-step, 0), ArrowRight: () => slide(step, 0), KeyD: () => slide(step, 0), ArrowUp: () => slide(0, step), KeyW: () => slide(0, step), ArrowDown: () => slide(0, -step), KeyS: () => slide(0, -step),
        KeyQ: () => turn(-.16, 0), KeyR: () => turn(.16, 0), Equal: () => zoom(.84), NumpadAdd: () => zoom(.84), Minus: () => zoom(1.19), NumpadSubtract: () => zoom(1.19) }[e.code]
      if (act) { e.preventDefault(); act() }
    },
    look: () => ({ room: inRoom, title: said['.eyName'], info: said['.eyInfo'], follow: follow?.id, goal: { ...goal }, here: { ...here }, marks: marks.map(m => ({ ...m })), tab }),
    set(o) { if (o.follow) chase(o.follow); else if (o.room) goRoom(o.room); else if (o.view) go(o.view); else if (o.tab) { tab = o.tab; bar(); drawn = '' } },
    follow: chase,
  }
}
