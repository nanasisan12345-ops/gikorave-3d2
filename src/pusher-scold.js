// The alarm of the medal pusher has gone off: the keeper of the hall hurries over from her counter,
// says what has to be said and goes back. The eye turns to her and then to the table again.
import { T } from './art.js'

// In the coordinates of the side that is played: from where she comes, where she stops.
const from = [3.2, 3.5], spot = [1.18, 2.12], arrive = 1.35, run = .95
const words = {
  warn: ['お客さまっ！ 台を揺らすのは、ご遠慮ください！　次は、止めちゃいますからね？', 'すみません……'],
  out: ['もうっ！ さっき注意しましたよね？　この台は、しばらくお休みです。　頭を冷やしてきてください！', 'はい……'],
}
const at = new T.Vector3(), eye = new T.Vector3(), look = new T.Vector3(), turn = new T.Quaternion(), frame = new T.Matrix4(), up = new T.Vector3(0, 1, 0)
const ease = v => v * v * (3 - 2 * v)

export class Scolding {
  phase = 'alarm'
  age = 0
  view = 0
  nod = 0
  constructor({ ui, side, keeper, out, done }) {
    Object.assign(this, { ui, side, out, done, who: keeper ?? null })
    if (keeper) this.home = { x: keeper.x, z: keeper.z, dir: keeper.dir, stand: keeper.stand }
    ui.root.classList.add('alarm', 'scolded')
    const [text, reply] = words[out ? 'out' : 'warn'], box = this.box = document.createElement('div')
    box.className = 'gtPick gtTalk'
    box.hidden = true
    box.setAttribute('role', 'alert')
    const name = document.createElement('b'), p = document.createElement('p'), b = document.createElement('button')
    name.textContent = keeper?.name ?? 'ぴこ'
    // Every sentence stays in one piece where there is room for it.
    p.append(...text.split('　').map(s => Object.assign(document.createElement('span'), { textContent: s })))
    b.textContent = reply
    b.onclick = () => this.answer()
    box.append(name, p, b)
    ui.root.append(box)
  }
  place([x, z], walking) {
    const { who, side } = this
    if (!who) return
    side.group.localToWorld(at.set(x, 0, z))
    Object.assign(who, { x: at.x, z: at.z, stand: 0, action: walking ? 'walk' : 'idle', dir: side.yaw + Math.atan2(...(walking ? [spot[0] - from[0], spot[1] - from[1]] : [-2.6, 2.4])) })
  }
  answer() {
    if (this.phase !== 'talk' || this.age < .35) return
    this.phase = 'over'
    this.age = 0
    this.box.hidden = true
    this.ui.root.classList.remove('alarm')
    this.side.alarm(false)
    if (this.who) this.who.gesture = { id: this.out ? 'shake' : 'bow', start: this.now }
  }
  frame(time, dt) {
    this.now = time
    this.age += dt
    const { ui, side, who } = this, talking = this.phase === 'talk'
    if (this.phase === 'alarm') {
      if (this.age > arrive && !this.ran) { this.ran = true; ui.sound?.steps() }
      const k = Math.min(1, Math.max(0, (this.age - arrive) / run))
      if (this.ran) this.place(from.map((v, i) => v + (spot[i] - v) * k), k < 1)
      if (k === 1) { this.phase = 'talk'; this.age = 0; this.box.hidden = false; this.nod = time + .1; if (who) who.gesture = null }
    }
    if (talking && who && time > this.nod) { who.gesture = { id: this.out ? 'shake' : this.nods ? 'shake' : 'surprise', start: time }; this.nods = true; this.nod = time + 2.6 }
    const away = this.phase === 'over' && this.age > .75
    this.view = Math.max(0, Math.min(1, this.view + (away ? -dt * 2.4 : this.age > 1.15 || this.phase !== 'alarm' ? dt * 1.9 : 0)))
    if (this.view) this.turn(ui.camera, ease(this.view))
    // She is asked to leave the machine before the eye goes back to it.
    if (away && (this.out ? this.age > 1.1 : !this.view)) this.done()
  }
  // From the seat of the player, a little to the side, so that the cabinet stays in the picture.
  turn(camera, k) {
    const { side } = this, tall = innerHeight > innerWidth * 1.05, far = tall ? 4.3 : 3.4
    side.group.localToWorld(look.set(spot[0] - (tall ? .1 : .45), tall ? .62 : .78, spot[1] - .1))
    side.group.localToWorld(eye.set(spot[0] - far * .68, 1.72, spot[1] + far * .70))
    turn.setFromRotationMatrix(frame.lookAt(eye, look, up))
    camera.position.lerp(eye, k)
    camera.quaternion.slerp(turn, k)
    camera.near = camera.near + (.05 - camera.near) * k
    if (camera.view) { camera.view.offsetX *= 1 - k; camera.view.offsetY *= 1 - k }
    camera.updateProjectionMatrix()
  }
  stop() {
    this.box.remove()
    this.ui.root.classList.remove('alarm', 'scolded')
    if (this.who) Object.assign(this.who, this.home, { gesture: null, action: 'idle' })
  }
}
