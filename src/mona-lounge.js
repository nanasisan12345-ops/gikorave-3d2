// The moving parts of もなちゃと: what people say floats through the room as large bubbles, and the
// screen on the right wall shows what they have drawn (tools/blender/monatalk.py).
import { T, canvas } from './art.js'
import { rich, richGeometry, richMaterial } from './rich.js'
import { board, decode, paint } from './easel.js'

export const colours = ['#ff8f2e', '#3f7cff', '#ffd51f', '#ff4fd8', '#21c95a', '#1fd3e6', '#a24dff', '#ff4b5c']
const system = '#cfd6e2'
export const colourOf = id => { if (!id) return system; let n = 7; for (const ch of String(id)) n = n * 31 + ch.codePointAt(0) >>> 0; return colours[n % colours.length] }
// Newest first: large in the middle, then out to the sides and up, growing smaller. x, y, z, size.
export const berths = {
  wide: [[-1.0, 1.98, -1.75, 1.06], [2.45, 2.2, -2.0, .96], [-3.35, 2.55, -1.5, .9], [3.75, 3.1, -1.9, .76], [-4.05, 3.3, .5, .72]],
  tall: [[-.35, 2.02, -1.75, .92], [1.05, 3.58, -1.2, .66], [-1.05, 3.6, -1.3, .64], [1.95, 2.15, -2.7, .66], [-2.25, 2.3, -2.7, .62]],
}
export const stay = 150, room = 5
const W = 768, H = 352

// Breaks a line where it is full; a comma or a full stop never begins one.
export function wrap(text, width, measure) {
  const lines = ['']
  for (const ch of text) {
    const last = lines.length - 1
    if (lines[last] && measure(lines[last] + ch) > width && !'、。，．！？!?)」』】ー～…'.includes(ch)) lines.push(ch.trimStart())
    else lines[last] += ch
  }
  return lines
}
function write(c, { name, text }, colour) {
  c.fillStyle = '#fffefb'
  c.fillRect(0, 0, W, H)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  let y = H / 2, high = H - 34
  if (name) {
    c.font = '900 44px "BIZ UDPGothic","Yu Gothic UI",Meiryo,sans-serif'
    c.fillStyle = colour
    const w = Math.min(W - 150, c.measureText(name).width + 52)
    c.beginPath(); c.roundRect(W / 2 - w / 2, 12, w, 62, 31); c.fill()
    c.fillStyle = '#17171c'
    c.fillText(name, W / 2, 44, w - 30)
    y = 86 + (H - 86 - 18) / 2
    high = H - 86 - 18
  }
  c.fillStyle = '#17171c'
  for (let size = 86; ; size -= 6) {
    c.font = '800 ' + size + 'px "BIZ UDPGothic","Yu Gothic UI",Meiryo,sans-serif'
    const lines = wrap(text, W - 96, s => c.measureText(s).width)
    if (lines.length * size * 1.2 > high && size > 32) continue
    lines.forEach((line, i) => c.fillText(line, W / 2, y + (i - (lines.length - 1) / 2) * size * 1.2, W - 60))
    break
  }
}
// The white middle of a bubble.
function face() {
  const s = new T.Shape(), w = .97, h = .4, r = .36
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2)
  s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5)
  const g = new T.ShapeGeometry(s, 6), p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) / w + 1) / 2, (p.getY(i) / h + 1) / 2)
  return g
}
const ease = t => t < 0 ? 0 : t > 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

export function monaLounge(parent, wall) {
  const group = new T.Group(), own = []
  group.position.z = -90
  parent.add(group)
  const keep = x => (own.push(x), x)
  const wagon = rich('mona-wagon')
  // Against the white wall: the way behind the counter leads to the ladder of the loft.
  wagon.position.set(-.9, 0, -3.98)
  group.add(wagon)
  /* ------- bubbles */
  const balloon = keep(richMaterial({ envMapIntensity: .8 }))
  balloon.userData.glow.value = 1.5
  const cushions = new T.InstancedMesh(richGeometry('mona-talk'), balloon, room)
  cushions.count = 0
  cushions.frustumCulled = false
  group.add(cushions)
  const sheet = keep(face()), slates = Array.from({ length: room }, () => {
    const mesh = new T.Mesh(sheet, keep(new T.MeshBasicMaterial({ fog: false })))
    mesh.visible = false
    group.add(mesh)
    return mesh
  })
  let talk = []
  const at = new T.Matrix4(), turned = new T.Quaternion(), spot = new T.Vector3(), size = new T.Vector3(), tint = new T.Color(), up = new T.Vector3(0, 1, 0), ahead = new T.Vector3()
  const free = () => slates.find(s => !talk.some(b => b.slate === s))
  function drop(b) { b.slate.visible = false; talk = talk.filter(q => q !== b) }
  function say(post, time) {
    if (talk.length === room) drop(talk[room - 1])
    const slate = free(), colour = colourOf(post.id)
    slate.material.map ??= keep(canvas(W, H, () => {}))
    write(slate.material.map.image.getContext('2d'), post, colour)
    slate.material.map.needsUpdate = true
    slate.material.needsUpdate = true
    talk.unshift({ ...post, colour, slate, born: post.born ?? time, shown: time, sway: Math.random() * 6, from: null })
  }
  /* ------- the screen */
  const easel = new T.Group()
  easel.position.set(wall - .01, 2, 1.9)
  easel.rotation.y = -Math.PI / 2
  group.add(easel)
  const art = canvas(board.w, board.h, () => {}), names = canvas(512, 64, () => {})
  const edge = keep(new T.MeshBasicMaterial({ color: '#e9e6df', fog: false }))
  const cloth = new T.Mesh(keep(new T.BoxGeometry(1.64, 1.24, .012)), [...Array(4).fill(edge), keep(new T.MeshBasicMaterial({ map: keep(art), fog: false })), edge])
  const plate = new T.Mesh(keep(new T.PlaneGeometry(1.36, .17)), keep(new T.MeshBasicMaterial({ map: keep(names), fog: false })))
  plate.position.set(-.14, .88, .064)
  const roller = new T.Mesh(keep(new T.CylinderGeometry(.04, .04, 1.74, 12)), keep(new T.MeshLambertMaterial({ color: '#d5d8dd' })))
  roller.rotation.z = Math.PI / 2
  roller.position.set(-.14, .735, .115)
  easel.add(cloth, plate, roller)
  cloth.visible = plate.visible = false
  let shown = null, strokes = [], points = 0, began = 0, drawn = -1, down = 0
  function change(item, time) {
    shown = item
    strokes = item ? decode(item.art) ?? [] : strokes
    points = strokes.reduce((n, s) => n + s.at.length, 0)
    began = time
    drawn = -1
    if (!item) return
    const c = names.image.getContext('2d')
    c.fillStyle = '#101012'; c.fillRect(0, 0, 512, 64)
    c.font = '800 36px "BIZ UDPGothic","Yu Gothic UI",Meiryo,sans-serif'
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fffdf8'
    c.fillText('え：' + item.name, 256, 34, 490)
    names.needsUpdate = true
  }
  return {
    say,
    hush(test) { for (const b of [...talk]) if (test(b)) drop(b) },
    look: () => ({ talk: talk.map(b => ({ name: b.name, text: b.text, x: b.from?.x, y: b.from?.y, z: b.from?.z, size: b.from?.s })), shown: shown?.id ?? null, drawn, down }),
    tick(time, dt, camera, item) {
      const list = berths[camera.aspect < .8 ? 'tall' : 'wide'], pull = 1 - Math.exp(-dt * 2.6)
      for (const b of [...talk]) if (time - b.born > stay) drop(b)
      talk.forEach((b, i) => {
        const [x, y, z, s] = list[i]
        // A new one rises from the counter; the others make room.
        b.from ??= { x: x * .5, y: .95, z: z + .7, s }
        for (const [k, v] of [['x', x], ['y', y], ['z', z], ['s', s]]) b.from[k] += (v - b.from[k]) * pull
        const grow = Math.min(ease((time - b.shown) / .6), Math.max(0, (stay - time + b.born) / 1.2)), f = b.from
        spot.set(f.x + Math.sin(time * .43 + b.sway) * .07, f.y + Math.sin(time * .9 + b.sway * 2) * .055, f.z)
        const yaw = Math.atan2(camera.position.x - spot.x, camera.position.z + 90 - spot.z) * .8
        turned.setFromAxisAngle(up, yaw + Math.sin(time * .5 + b.sway) * .05)
        size.setScalar(Math.max(.001, f.s * grow))
        cushions.setMatrixAt(i, at.compose(spot, turned, size))
        cushions.setColorAt(i, tint.set(b.colour))
        ahead.set(0, 0, .174 * size.x).applyQuaternion(turned)
        b.slate.position.copy(spot).add(ahead)
        b.slate.quaternion.copy(turned)
        b.slate.scale.copy(size)
        b.slate.visible = true
      })
      cushions.count = talk.length
      if (talk.length) { cushions.instanceMatrix.needsUpdate = true; cushions.instanceColor.needsUpdate = true }
      // The cloth comes down for a drawing and is rolled up when there is none.
      if ((item?.id ?? null) !== (shown?.id ?? null)) change(item, time)
      down = Math.max(0, Math.min(1, down + (item ? dt : -dt) * 1.7))
      cloth.visible = down > 0
      plate.visible = down > .9 && !!shown
      cloth.scale.y = Math.max(.001, down)
      cloth.position.set(-.14, .7 - .62 * down, .112)
      if (item) {
        const upto = Math.min(points, Math.max(0, (time - began - .5) / 3.4 * points))
        if (Math.floor(upto) !== drawn) { drawn = Math.floor(upto); paint(art.image.getContext('2d'), strokes, drawn); art.needsUpdate = true }
      }
    },
    dispose() {
      cushions.dispose()
      for (const x of own) x.dispose()
      group.removeFromParent()
    },
  }
}
