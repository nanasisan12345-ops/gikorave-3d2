// What the tables of the game hall have in common on the screen: medals above, a word in the
// middle, buttons below, and an eye that keeps the table between them.
import { T } from './art.js'
import { SlotSound } from './slot-sound.js'

export const number = n => Math.round(n).toLocaleString('ja-JP')
const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls ?? '', textContent: text ?? '' })

export function tableFrame({ id, stake = '賭け', unit = 'メダル', Sound = SlotSound, leave, audio, volume }) {
  const root = document.createElement('section')
  root.id = id
  root.className = 'gameTable'
  root.hidden = true
  root.innerHTML = `<div class="gtTop glass"><span>${unit}<b data-medals></b></span><span data-stake>${stake}<b></b></span><span data-win>WIN<b>0</b></span><button data-exit>席を立つ</button></div>
    <div class="gtSide" data-side></div><div class="gtBanner" role="status" aria-live="polite" hidden></div><div class="gtBar"></div>`
  document.body.append(root)
  const $ = q => root.querySelector(q), bar = $('.gtBar'), note = $('.gtBanner')
  $('[data-exit]').onclick = () => leave()
  const camera = Object.assign(new T.PerspectiveCamera(32, 1, .05, 60), { playing: true }), look = new T.Vector3(), eye = new T.Vector3(), origin = new T.Vector3()
  let blend = null, until = 0, clock = 0, shown = 0, goal = 0, sound = null
  const frame = {
    root, bar, camera, side: $('[data-side]'),
    get sound() { return sound },
    button(text, click, cls = '', parent = bar) {
      const b = make('button', cls, text)
      b.onclick = click
      parent.append(b)
      return b
    },
    row(cls) { const r = make('div', cls); bar.append(r); return r },
    open(group, medals) {
      group.getWorldPosition(origin)
      blend = null
      shown = goal = medals
      const c = audio()
      sound = c ? new Sound(c, volume) : null
      root.hidden = false
      note.hidden = true
      frame.win(0)
      frame.medals(medals, true)
    },
    close() {
      sound?.stop()
      sound = null
      root.hidden = true
    },
    medals(n, now) {
      goal = n
      if (now) shown = n
      $('[data-medals]').textContent = number(shown)
    },
    stake(n) { $('[data-stake] b').textContent = number(n) },
    win(n) {
      $('[data-win] b').textContent = number(n)
      $('[data-win]').classList.toggle('lit', n > 0)
    },
    banner(title, text = '', time = 1.6, kind = '') {
      note.className = 'gtBanner ' + kind
      note.style.setProperty('--len', [...title].length)
      note.replaceChildren(make('strong', '', title), ...(text ? [make('span', '', text)] : []))
      note.hidden = false
      until = clock + time
    },
    quiet() { note.hidden = true },
    // view: what has to be seen (centre, width, depth on the table) and from where.
    // below: the buttons stay under the table on a low screen too.
    // turned: the table lies lengthwise on a tall screen, seen from its right end.
    frame(time, dt, view) {
      clock = time
      sound?.frame()
      if (shown !== goal) {
        shown = shown < goal ? Math.min(goal, shown + Math.max(1, (goal - shown) * Math.min(1, dt * 5))) : goal
        $('[data-medals]').textContent = number(shown)
      }
      if (clock > until) note.hidden = true
      const w = innerWidth, h = innerHeight, beside = !view.below && h <= 500 && w > h
      const upper = (beside ? 6 : $('.gtTop').offsetHeight + 16) + (view.over ?? 0), lower = beside ? 6 : bar.offsetHeight + 16, right = beside ? bar.offsetWidth + 16 : 0
      const tall = Math.max(150, h - upper - lower), wide = Math.max(150, w - right)
      camera.aspect = w / h
      const f = Math.tan(camera.fov * Math.PI / 360), rise = view.rise ?? 1.1, across = view.turned ? view.d : view.w, along = view.turned ? view.w : view.d
      // Lying flat, the depth is foreshortened; the near edge is also a little larger.
      const seen = along * Math.sin(rise) + (view.h ?? .1) * Math.cos(rise)
      const far = Math.max(seen / 2 / f * h / tall, across / 2 / f * h / wide) * (view.air ?? 1.04) + along / 2 * Math.cos(rise)
      const aim = { x: view.x, y: view.y, z: view.z, far, rise, turn: view.turned ? Math.PI / 2 : 0, shift: (lower - upper) / 2, side: right / 2 }
      if (!blend || blend.turn !== aim.turn) blend = { ...aim }
      const k = 1 - Math.exp(-dt * (view.pace ?? 3.4))
      for (const n in aim) blend[n] += (aim[n] - blend[n]) * k
      blend.turn = aim.turn
      look.set(origin.x + (view.yaw ? 0 : blend.x), origin.y + blend.y, origin.z + (view.yaw ? 0 : blend.z))
      if (view.yaw) look.add({ x: Math.cos(view.yaw) * blend.x + Math.sin(view.yaw) * blend.z, y: 0, z: Math.cos(view.yaw) * blend.z - Math.sin(view.yaw) * blend.x })
      const a = blend.turn + (view.yaw ?? 0), flat = Math.cos(blend.rise) * blend.far
      eye.copy(look).add({ x: Math.sin(a) * flat, y: Math.sin(blend.rise) * blend.far, z: Math.cos(a) * flat })
      camera.position.copy(eye)
      camera.lookAt(look)
      // On a tall screen the eye stands far back, even behind the wall of the room: whatever is
      // closer than this in front of the table is left out.
      camera.near = Math.max(.05, view.clear ? blend.far - view.clear : 0)
      camera.setViewOffset(w, h, blend.side, blend.shift, w, h)
      camera.updateProjectionMatrix()
    },
  }
  const ray = new T.Raycaster(), spot = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0)), hit = new T.Vector3()
  // Where a tap on the screen meets the level of the table, in its own coordinates.
  frame.onTable = (x, y, level, yaw = 0) => {
    spot.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2)
    camera.updateMatrixWorld()
    ray.setFromCamera(spot, camera)
    plane.constant = -(origin.y + level)
    if (!ray.ray.intersectPlane(plane, hit)) return null
    hit.sub(origin)
    return { x: Math.cos(yaw) * hit.x - Math.sin(yaw) * hit.z, z: Math.sin(yaw) * hit.x + Math.cos(yaw) * hit.z }
  }
  return frame
}
export const tallScreen = () => innerHeight > innerWidth * 1.05
