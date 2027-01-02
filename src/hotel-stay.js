// The guest rooms of the hotel: 202, 204, 301, 501. The models and their light come from
// tools/blender/hotel_stay.py, every place from hotel-stay-plan.js, what lies beyond the glass from
// hotel-window.js. Lamps, curtains and paper doors move on the screen of whoever moves them.
import { T, half } from './art.js'
import { lit } from './lit.js'
import { aside, flames, hotelGlass, hotelSkin, stayCut, stepAside } from './hotel-finish.js'
import { material as beyond, sweep } from './hotel-window.js'
import { lift } from './hotel-lift.js'
import { pictures } from './hotel-stay-art.js'
import * as plan from './hotel-stay-plan.js'

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math
const mid = -90, { stays, toRoom, fromRoom, dirOf } = plan
const art = typeof embeddedStay === 'undefined' ? null : embeddedStay
const spot = (s, x, y) => { const p = toRoom(s, x, y); return { x: p.x, z: p.z + mid } }
const box = (s, x, y, z, w, d, h) => { const p = spot(s, x, y); return new T.Box3().setFromCenterAndSize(new T.Vector3(p.x, z, p.z), new T.Vector3(w, h, d)) }

let made // the skins are kept: the programs need not be built anew at every visit
function skins() {
  if (made) return made
  const house = { value: 1 }, screen = { value: 1 }, tint = { value: new T.Color('#fff') }, clock = { value: 0 }, levels = { house, screen, tint }, stay = true
  return made = {
    house, screen, tint, clock, dusk: { value: 0 }, night: { value: 0 },
    room: hotelSkin({ ...levels, stay }), soft: hotelSkin({ ...levels, sway: 'soft', clock, side: T.DoubleSide, stay }), loose: hotelSkin({ ...levels, side: T.DoubleSide, round: true, stay }), glass: hotelGlass(stay),
  }
}
const shine = `vec3 falls=(vLight.rgb*1.72+vec3(.135,.108,.082))*house+tint*((vLight.a+.15)*screen);falls*=(1.+.12*falls)/(1.+.42*falls);`

// ---- Chart, scroll and paintings: one sheet for each room, cut up here. [left, top, width, height] of its size.
export const sheets = {
  202: { size: [1024, 626], chart: [0, 0, 1024, 626] },
  204: { size: [320, 824], scroll: [0, 0, 320, 824] },
  301: { size: [1920, 1000], easel: [0, 0, 640, 492], canvas2: [0, 496, 500, 400], canvas1: [504, 496, 400, 500], ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(k => ['study' + k, [908 + k * 166, 496, 162, 207]])) },
}
function gallery(id, skin) {
  const list = pictures[id], sheet = sheets[id], at = [], uv = [], light = [], own = [], index = []
  if (!list?.length) return null
  for (const [n, { name, art: a, at: corners, light: l }] of list.entries()) {
    const [x, y, w, h] = sheet[a], [W, H] = sheet.size, u0 = (x + 1) / W, u1 = (x + w - 1) / W, v0 = 1 - (y + h - 1) / H, v1 = 1 - (y + 1) / H
    // What lies flat on a table got no light of its own.
    const flat = l.every(c => c[0] + c[3] < .01)
    corners.forEach(([p, q, r], i) => {
      at.push(p, q + (flat ? .008 : 0), r)
      uv.push(i === 1 || i === 2 ? u1 : u0, i > 1 ? v1 : v0)
      light.push(...flat ? [.52, .34, .19, .30] : l[i])
      own.push(a === 'easel' ? 1 : 0, name.startsWith('study') && i < 2 ? 1 : 0) // changes with the hour; hangs from a cord
    })
    index.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3)
  }
  const geo = new T.BufferGeometry()
  for (const [name, list, size] of [['position', at, 3], ['uv', uv, 2], ['light', light, 4], ['own', own, 2]]) geo.setAttribute(name, new T.Float32BufferAttribute(list, size))
  geo.setIndex(index)
  const map = new T.Texture()
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  if (art?.[id] && typeof Image !== 'undefined') { const image = new Image(); image.onload = () => { map.image = image; map.needsUpdate = true; mesh.visible = true }; image.src = art[id] }
  const mesh = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: { map: { value: map }, house: skin.house, screen: skin.screen, tint: skin.tint, clock: skin.clock, dusk: skin.dusk, night: skin.night, ...stayCut }, side: T.DoubleSide, fog: false,
    vertexShader: `attribute vec4 light;attribute vec2 own;uniform float clock;varying vec2 q;varying vec4 vLight;varying float turns;varying vec3 vAt,vViewPosition;
    void main(){q=uv;vLight=light;turns=own.x;vAt=position;vec3 p=position;p.x+=own.y*.022*sin(clock*1.1+position.z*2.3);p.z+=own.y*.008*sin(clock*.8+position.z*3.1);vec4 m=modelViewMatrix*vec4(p,1.);vViewPosition=-m.xyz;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform sampler2D map;uniform float house,screen,dusk,night;uniform vec3 tint;varying vec2 q;varying vec4 vLight;varying float turns;varying vec3 vAt,vViewPosition;${stepAside}
    void main(){${aside}vec3 c=texture2D(map,q).rgb;if(turns>.5)c=mix(mix(c,texture2D(map,q+vec2(1./3.,0.)).rgb,dusk),texture2D(map,q+vec2(2./3.,0.)).rgb,night);
    ${shine}gl_FragColor=vec4(c*falls,1.);
    #include <colorspace_fragment>
    }`,
  }))
  mesh.visible = false
  mesh.name = 'hotel-stay-pictures'
  return mesh
}

// ---- The bath on the terrace: water that moves, and steam that turns towards whoever looks.
function water({ x, y, r, level }, skin) {
  const pool = new T.Mesh(new T.CircleGeometry(r, 48).rotateX(-half), new T.ShaderMaterial({
    uniforms: { clock: skin.clock, house: skin.house, screen: skin.screen, tint: skin.tint }, transparent: true, fog: false,
    vertexShader: 'varying vec2 q;varying vec3 see;void main(){q=position.xz;vec4 m=modelViewMatrix*vec4(position,1.);see=normalize((vec4(-m.xyz,0.)*viewMatrix).xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float clock,house,screen;uniform vec3 tint;varying vec2 q;varying vec3 see;
    float wave(vec2 p){float s=0.;for(int i=0;i<5;i++){float a=float(i)*2.4;s+=sin(dot(p,vec2(cos(a),sin(a)))*(7.+3.7*float(i))+clock*(1.1+.37*float(i)))/(1.4+float(i));}return s;}
    void main(){float e=.02,h=wave(q);vec2 g=vec2(wave(q+vec2(e,0.))-h,wave(q+vec2(0.,e))-h)/e;vec3 n=normalize(vec3(-g.x*.016,1.,-g.y*.016));
      float slant=pow(1.-max(0.,dot(n,normalize(see))),3.),net=pow(1.-abs(sin(h*2.6+clock*.3)),6.);
      vec3 deep=vec3(.045,.34,.35)*(.30*house+tint*screen*.95)+vec3(.05,.30,.27)*house*(1.1-length(q));
      vec3 sky=tint*screen*vec3(.55,.68,.76)+vec3(.05,.045,.05);
      gl_FragColor=vec4(mix(deep+net*.16*(tint*screen+vec3(.5,.62,.52)*house*.5),sky,.10+.62*slant),.93);
      #include <colorspace_fragment>
    }`,
  }))
  pool.position.set(x, level, -y)
  const steam = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
    uniforms: { clock: skin.clock, night: skin.night }, transparent: true, depthWrite: false, fog: false,
    vertexShader: `uniform float clock;varying vec2 q;varying float age;void main(){q=uv-.5;vec3 at=instanceMatrix[3].xyz;float own=at.x*3.1+at.z*7.3;age=fract(clock*.11+own);at.y+=age*1.15;at.x+=.12*sin(clock*.5+own)+.16*age;vec4 m=modelViewMatrix*vec4(at,1.);m.xy+=position.xy*(.55+.95*age);gl_Position=projectionMatrix*m;}`,
    fragmentShader: 'uniform float night;varying vec2 q;varying float age;void main(){gl_FragColor=vec4(vec3(mix(1.,.72,night)),.20*smoothstep(.5,.05,length(q))*sin(3.1416*age));}',
  }), 9)
  for (let i = 0; i < 9; i++) steam.setMatrixAt(i, new T.Matrix4().setPosition(x + r * .8 * sin(i * 2.4) * (i % 3 + 1) / 3, level + .12, -y + r * .8 * cos(i * 2.4) * (i % 3 + 1) / 3))
  steam.frustumCulled = false
  steam.renderOrder = 6
  return [pool, steam]
}

// ---- One room. `state` is what its links change.
function build(s, state) {
  return (p, updates) => {
    const { k, g } = p, skin = skins(), root = new T.Group(), name = 'hotel-stay-' + s.id, own = []
    root.position.set(-s.mid[0], 0, s.mid[1] + mid)
    k.root.add(root)
    const add = (o, order) => { if (order) o.renderOrder = order; root.add(o); return o }
    const mine = o => { own.push(o); return add(o) } // drawn for this visit only
    mine(new T.Mesh(new T.BoxGeometry(90, 60, 90), new T.MeshBasicMaterial({ color: '#0e0b0a', fog: false, side: T.BackSide })))
    const view = add(new T.Mesh(sweep(s.eye), beyond))
    view.frustumCulled = false
    beyond.uniforms.shift.value.copy(root.position)
    const room = add(lit(name, skin.room)), soft = add(lit(name + '-soft', skin.soft)), glass = add(lit(name + '-glass', skin.glass), 4)
    const hung = gallery(s.id, skin)
    if (hung) mine(hung)

    // ---- Where one walks and what stops the camera.
    // These rooms are narrow: everything gives way by a hand's breadth.
    const give = .08
    g.outline = (x, z, r) => { const q = fromRoom(s, x, z - mid); return plan.onFloor(s, q.x, q.y, max(.05, r - give), !!state.shoji) }
    g.cell = .2
    // The eye stays within the walls (camera.js); towards the sea it may go out over the terrace.
    g.near = 2.1
    g.roof = ceiling(s)
    const [left, right, back] = s.walls, far = s.eye[1] + 3, wide = min(right, 12), wall = (x0, y0, x1, y1) => { const q = spot(s, (x0 + x1) / 2, (y0 + y1) / 2); g.overhead(q.x, q.z, x1 - x0 + .1, y1 - y0 + .1, 9, 0) }
    wall(left, back, left, far)
    wall(left, back, wide, back)
    if (right < 90) wall(right, back, right, far)
    for (const [x0, x1, y0, y1, h] of s.boxes) if (h >= 1.4) wall(x0, y0, x1, y1) // wardrobes and bunks: behind them there is no wall to be seen
    for (const [x, y, r, h] of s.rounds) { const q = spot(s, x, y); g.round(q.x, q.z, max(.04, r - give), min(h, 1.39), 0) }
    for (const [x0, x1, y0, y1, h] of s.boxes) { const q = spot(s, (x0 + x1) / 2, (y0 + y1) / 2); g.block(q.x, q.z, x1 - x0 - 2 * give, y1 - y0 - 2 * give, min(h, 1.39), 0) }
    for (const c of s.seats) {
      const q = spot(s, c.x, c.y), by = c.by && spot(s, ...c.by)
      g.seat({ x: q.x, z: q.z, dir: dirOf(c.a), kind: c.kind, height: c.height, ...c.recline && { recline: true, viewSide: c.side }, ...c.forward && { forward: c.forward } })
      Object.assign(g.seats.at(-1), { calm: true }, by)
    }
    state.ground = g

    // ---- What moves.
    const ease = (now, to, dt, pace) => now + (to - now) * (1 - Math.exp(-pace * dt)), turn = new T.Matrix4(), face = new T.Quaternion(), size = new T.Vector3(), at = new T.Vector3(), up = new T.Vector3(0, 1, 0)
    const move = []
    if (s.id === '202') {
      const veil = add(lit(name + '-veil', skin.loose))
      let drawn = state.veil ? 1 : .16
      move.push(({ dt, eye, me }) => {
        drawn = ease(drawn, state.veil ? 1 : .16, dt, 3.2)
        veil.position.set(-.92, 0, -2.49)
        veil.scale.set(1, 1, drawn)
        // Whoever lies behind it still sees to the room.
        veil.visible = !(me.x < -.8 && me.y > 2.3 && me.y < 5 && eye.x > -.9 && state.veil)
      })
      const hands = mine(new T.InstancedMesh(new T.BoxGeometry(.006, 1, .010).translate(0, .42, 0), new T.MeshBasicMaterial({ color: '#171a22', fog: false }), 6))
      hands.frustumCulled = false
      move.push(({ eye }) => {
        const now = Date.now() / 60000
        plan.clocks.forEach((c, i) => {
          const m = now + (9 + c.shift) * 60
          ;[[m / 720, .52], [m / 60, .80]].forEach(([part, long], j) => hands.setMatrixAt(i * 2 + j, turn.compose(at.set(c.x - .02 - j * .006, c.z, -c.y), face.setFromAxisAngle(size.set(1, 0, 0), part % 1 * 2 * PI), size.set(1, c.r * long, 1.5 - j * .6))))
        })
        hands.instanceMatrix.needsUpdate = true
        hands.visible = eye.x < 2.3
      })
    }
    if (s.id === '204') {
      const from = lit(name + '-leaf', skin.loose), leaves = mine(new T.InstancedMesh(from.geometry, skin.loose, plan.leaves.length))
      own.pop() // its shape and skin are shared
      state.gone = () => leaves.dispose()
      leaves.frustumCulled = false
      let shut = state.shoji ? 1 : 0
      const d = plan.bow.deep, place = (k, row) => { const a = plan.oval(half * k / plan.halves, d), b = plan.oval(half * (k + 1) / plan.halves, d), t = atan2(b[1] - a[1], b[0] - a[0]), off = (row - .5) * .044; return [(a[0] + b[0]) / 2 - sin(t) * off, (a[1] + b[1]) / 2 + cos(t) * off, t, hypot(b[0] - a[0], b[1] - a[1])] }
      move.push(({ dt, eye, me }) => {
        shut = ease(shut, state.shoji ? 1 : 0, dt, 2.6)
        if (abs(shut - (state.shoji ? 1 : 0)) < .002) shut = state.shoji ? 1 : 0
        const ex = me.x - eye.x, ey = me.y - eye.y, far = ex * ex + ey * ey || 1
        plan.leaves.forEach((l, i) => {
          // It runs along the sill, from where it waits to its own field.
          const [x, y, t, w] = place(l.open + (l.closed - l.open) * shut, l.row % 3)
          const along = ((x - eye.x) * ex + (y - eye.y) * ey) / far, by = abs((x - eye.x) * ey - (y - eye.y) * ex) / Math.sqrt(far)
          leaves.setMatrixAt(i, turn.compose(at.set(x, 0, -y), face.setFromAxisAngle(up, t), size.setScalar(along > 0 && along < .97 && by < 1.5 ? 0 : 1).multiply(at.clone().set(w + .02, 1, 1))))
        })
        leaves.instanceMatrix.needsUpdate = true
      })
    }
    if (s.id === '501') {
      const { hearth, disc, bath } = plan
      mine(flames(Array.from({ length: hearth.n }, (_, i) => [hearth.x + .01 * (i % 2), hearth.z, -(hearth.y0 + i * hearth.step), .11, .22 + .05 * sin(i * 2.7)]), skin.clock))
      const glow = mine(new T.Mesh(new T.CircleGeometry(disc.r, 64), new T.ShaderMaterial({
        uniforms: { dusk: skin.dusk, night: skin.night, house: skin.house, clock: skin.clock }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
        vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform float dusk,night,house,clock;varying vec2 q;void main(){float r=length(q),low=smoothstep(1.,-.6,q.y);gl_FragColor=vec4(vec3(1.,.42,.16)*(dusk*(.34+.22*low)+night*house*.10*(1.-r*.6))*(1.+.03*sin(clock*.7)),1.);}',
      })))
      glow.position.set(disc.x, disc.z, -.108)
      glow.rotation.y = PI // it faces the sea, which is -z
      for (const o of water(bath, skin)) mine(o)
    }

    const day = new T.Color('#eef4ff'), evening = new T.Color('#ffb78a'), dark = new T.Color('#7f9ee0')
    let level = state.lamp ? 1 : 0, before = 0
    updates.push((time, night, lamps, _weather, player, _season, _at, lens) => {
      const dt = min(.1, max(0, time - before))
      before = time
      level = ease(level, state.lamp ? 1 : 0, dt, 6)
      skin.clock.value = time % 1000
      skin.night.value = night
      skin.dusk.value = max(0, min(1, (lamps - night) * 1.25))
      skin.house.value = (.74 + .26 * lamps) * (.035 + .965 * level)
      skin.screen.value = .035 + (1 - night) * (1.32 - .80 * lamps)
      skin.tint.value.copy(day).lerp(evening, max(0, lamps - .15 - night)).lerp(dark, night)
      if (!lens || !player) return
      const eye = fromRoom(s, lens.position.x, lens.position.z - mid), q = player.seat ?? player, me = fromRoom(s, q.x, q.z - mid)
      const within = inside(s, eye.x, eye.y), over = within && (eye.x < s.walls[0] || eye.x > s.walls[1] || eye.y < s.walls[2])
      stayCut.walls.value.set(s.walls[0], s.walls[1], s.walls[2], s.glass ?? (s.id === '501' ? 5.8 : 99))
      stayCut.indoors.value = within ? 1 : 0
      const cross = eye.y + (me.y - eye.y) * min(1, max(0, -eye.x / ((me.x - eye.x) || 1))) // where the line of sight meets the slats
      if (s.screen) stayCut.fin.value.set(.16, s.screen + .06, .45, within && (abs(eye.x) < .75 && eye.y < s.screen + .6 || eye.x * me.x < 0 && cross < s.screen + .15) ? 1 : 0)
      else stayCut.fin.value.setScalar(0)
      beyond.uniforms.frame.value.set(s.walls[0], s.walls[1], s.glass ?? 5.6, over ? s.H : 0)
      beyond.uniforms.bend.value.set(plan.bow.a, plan.bow.b, s.areas ? 0 : 1)
      if (s.areas && within !== inside(s, me.x, me.y)) stayCut.pane.value.set(s.glass ?? 5.35, s.glass ?? 5.8)
      else stayCut.pane.value.setScalar(99)
      stayCut.lensAt.value.set(eye.x, lens.position.y, -eye.y)
      stayCut.roofAt.value = s.H
      unit.under = beyondRim(s, eye.x, eye.y) < 0 && eye.x > max(s.walls[0], -4.6) - .1 && eye.x < s.walls[1] + .1
      for (const m of move) m({ dt, eye, me, time })
    })
    const unit = { group: root, room, soft, glass, view, pictures: hung, dispose() { state.gone?.(); view.geometry.dispose(); for (const o of own) { o.geometry.dispose(); o.material.uniforms?.map?.value.dispose(); o.material.dispose(); o.dispose?.() } } }
    return [{ unit }]
  }
}

// ---- What the town needs to know about each of them (origin-rooms.js).
const inside = (s, x, y) => s.areas ? y < (s.glass ?? (x < 0 ? 5.35 : 5.8)) : y < 0 || (x / plan.bow.a) ** 2 + (y / plan.bow.b) ** 2 < 1
// The edge of the terrace, which is that of the floor above it: how far it goes, or the half axes of the round one; and how far beyond it a place is.
const rim = s => s.areas ? [max(...s.areas.map(a => a[3])) - .1, 0] : [plan.brim.a - .4, plan.brim.b - .4]
const beyondRim = (s, x, y) => { const [a, b] = rim(s); return b ? (hypot(max(0, x) / a, max(0, y) / b) - 1) * a : y - a }
// How high the eye may rise: below the ceiling, and no higher over the terrace; a little more out in the open. It passes
// through the round window of 204 below its head.
const ceiling = s => (x, z, eye = { x, z }) => {
  const q = fromRoom(s, eye.x, eye.z - mid), high = s.H - .14 - (s.areas ? 0 : .24 * T.MathUtils.smoothstep(hypot(max(0, q.x) / plan.bow.a, max(0, q.y) / plan.bow.b), .84, .97))
  return high + (inside(s, q.x, q.y) ? 0 : (3.1 - high) * T.MathUtils.smoothstep(beyondRim(s, q.x, q.y), .2, 2.2))
}
function set(s) {
  const state = { lamp: true, veil: false, shoji: false }, e = s.entry, start = toRoom(s, ...s.start ?? [e.x, e.y]), dir = dirOf(e.a)
  // Labels say what the next press will do.
  const press = (key, labels) => ({ label: labels[+!!state[key]], act({ again }) { state[key] = !state[key]; this.label = labels[+state[key]]; if (key === 'shoji') state.ground.grid = null; again() } })
  const door = [e.x - .55 * cos(e.a), e.y - .55 * sin(e.a)]
  return {
    get shell() { Object.assign(state, { lamp: true, veil: false, shoji: false }); return build(s, state) },
    stay: { ...s, state }, floor: () => new T.MeshBasicMaterial({ visible: false }), lamp: ['#ffffff', 0], zoom: [5.1, 5.9], roomy: true, open: true,
    ceiling: ceiling(s),
    start: { ...start, dir, yaw: dir + PI },
    get links() {
      const lamp = s.lamp, at = ({ x, y, a }, more) => ({ ...toRoom(s, x, y), dir: dirOf(a), ...more })
      return [
        at({ ...e, a: e.a + PI }, { label: 'エレベーターへ', wall: true, act: io => lift(io, s), box: box(s, ...door, 1.1, abs(sin(e.a)) > .5 ? 1 : .3, abs(sin(e.a)) > .5 ? .3 : 1, 2.2) }),
        at(lamp, press('lamp', ['灯りをつける', '灯りを消す'])),
        ...plan.things[s.id].map(t => at(t, press(t.does, t.label))),
      ]
    },
  }
}
export const stayRooms = Object.fromEntries(stays.map(s => [s.room, set(s)]))
