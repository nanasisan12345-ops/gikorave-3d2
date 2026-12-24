import { neonStage, sodaCart } from './neon.js'
import { T, TAU, half, label, flat, rand } from './art.js'
import { iron } from './props.js'
import { clubStage } from './town.js'

export { moves } from './steps.js'
const para = [14, 15, 3, 16, 17, 16, 11, 3, 17, 16, 3, 15, 14, 15, 11, 7]
const shuffle = [18, 13, 19, 11, 18, 2, 19, 1]
const robot = [20, 20, 21, 13, 22, 22, 23, 11]
const freeze = [8, 8, 24, 24, 25, 26, 25, 24, 26, 25, 26, 25, 25, 25, 24, 8]
function ease(t) {
  t = Math.max(0, Math.min(1, t))
  return t * t * (3 - 2 * t)
}
function sequence(seq, t, snap = 1) {
  const n = Math.floor(t)
  return { frame: seq[n % seq.length], next: seq[(n + 1) % seq.length], blend: ease((t - n) * snap) }
}

export function toggleDance(p) {
  p.action = p.action === 'dance' ? 'idle' : 'dance'
}
export function pose(kind, beat, phase = 0) {
  const t = TAU * (beat + phase),
    s = Math.sin(t),
    b = 0.5 - 0.5 * Math.cos(t)
  const step = (((beat + phase) % 8) + 8) % 8
  const odd = Math.floor(step) % 2
  if (kind === 4)
    return {
      ...sequence(para, step * 2, 1.48),
      lift: 0.048 * b,
      lean: 0.07 * Math.cos(t / 2),
      slide: 0.13 * Math.sin(t / 4),
    }
  if (kind === 5) {
    // One eight-count: crouch, kick up, spin twice, hold the freeze, spring back.
    const invert = ease((step - 0.52) / 1.17) - ease((step - 6.56) / 1.25)
    const spin = TAU * 2 * ease((step - 1.8) / 3.83)
    return {
      ...sequence(freeze, step * 2),
      lift: 0.14 * Math.sin(Math.PI * invert) + 0.026 * b,
      lean: invert * Math.PI + 0.08 * s * (1 - invert),
      spin,
      slide: -0.17 * Math.sin(invert * Math.PI),
    }
  }
  if (kind === 6)
    return {
      ...sequence(shuffle, step * 2),
      lift: 0.115 * b,
      lean: 0.13 * Math.cos(t / 2),
      slide: 0.24 * Math.sin(t / 2 + 0.52),
    }
  if (kind === 7) {
    const hit = Math.round(Math.sin(Math.PI * step) * 1.4)
    return { ...sequence(robot, step * 2, 3.6), lift: 0.02 + 0.024 * b, lean: 0.14 * hit, slide: 0.085 * hit }
  }
  if (kind === 3) {
    const key = Math.floor(step * 2) % 8
    return {
      lift: 0.046 * b,
      lean: 0.072 * Math.sin(0.5 * t),
      slide: 0.135 * Math.sin(0.5 * t),
      frame: [9, 9, 11, 12, 10, 10, 11, 7][key],
    }
  }
  if (kind === 1) return { lift: 0.055 * b, lean: 0.23 * s, slide: 0.16 * s, frame: s > 0 ? 6 : 12 }
  if (kind === 2)
    return { lift: 0.38 * b, lean: 0.063 * s, slide: 0.043 * s, frame: b > 0.5 ? 3 : b < 0.18 ? 8 : 7 }
  return {
    lift: 0.095 * b,
    lean: 0.096 * s,
    slide: 0.21 * Math.sin(t * 0.5),
    frame: b < 0.25 ? 13 : odd ? 1 : 2,
  }
}
export function club(k, g, scene, speaker) {
  const root = new T.Group()
  scene.add(root)
  root.position.set(clubStage.x, 0, clubStage.z)
  root.rotation.y = clubStage.dir
  sodaCart(k, g)
  const bars = []
  let stage
  k.group(clubStage.x, 0, clubStage.z, clubStage.dir, () => {
    stage = neonStage(k, root)
    k.box(0, 2.79, -2.995, 11.96, 5.67, 0.33, '#202039')
    k.box(0, 0.044, 0.555, 10.66, 0.084, 7.5, '#282444')
    k.box(0, 0.29, -1.776, 10.81, 0.58, 2.584, '#242038')
    // The riser is wholly inside the existing stage barrier, behind the desk.
    k.box(0, (clubStage.djHeight + .58) / 2, -1.98, 2.24, clubStage.djHeight - .58, 1.2, '#242038')
    k.box(0, 0.376, -0.472, 10.69, 0.055, 0.08, '!#37eeeb')
    k.box(0, 5.525, -0.76, 11.88, 0.24, 5.08, iron)
    k.box(0, 5.39, 1.764, 11.66, 0.07, 0.07, '!#cf75ff')
    for (let s of [-1, 1]) {
      k.box(s * 5.56, 2.74, -0.79, 0.23, 5.5, 4.986, iron)
      k.group(s * 4.34, 0.59, -0.605, 0, () => k.model(speaker))
      for (let i = 0; i < 3; i++) {
        k.box(s * (5 - i * 1.35), 5.14, 1.51, 0.41, 0.46, 0.427, iron, 0, -0.46)
        k.ball(s * (5 - i * 1.35), 4.956, 1.67, 0.136, 0.13, 0.13, '!#fff3e6')
        k.glow(s * (5 - i * 1.35), 4.91, 1.71, 2.62, s > 0 ? 0xf767fd : 0x50f9ff, 0.62)
      }
    }
    k.box(0, 1, -0.915, 3.31, 0.89, 0.874, '#3a3d56')
    k.box(0, 1.48, -0.915, 3.47, 0.099, 0.99, iron)
    for (let s of [-1, 1]) {
      k.cyl(0.94 * s, 1.565, -0.88, 0.427, 0.072, '#0a122b', 24)
      k.cyl(0.94 * s, 1.617, -0.88, 0.134, 0.033, '!#f687cf', 16)
      for (let l = 0; l < 4; l++)
        k.box((0.11 + l * 0.112) * s, 1.579, -0.84, 0.051, 0.1, 0.44, l % 2 ? '!#66e5ea' : '#a2a0b2')
    }
    k.box(0, 1, -0.452, 3.31, 0.79, 0.06, '#1d1738')
    for (const y of [0.665, 1.355]) k.box(0, y, -0.416, 3.26, 0.042, 0.022, '!#b677ff')
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        k.box(
          s * (1.48 - i * 0.136),
          1.016,
          -0.414,
          0.032,
          0.45,
          0.05,
          s < 0 ? '!#3fd6ff' : '!#ff538c',
          0,
          0,
          -0.31,
        )
      }
      k.cyl(s * 1.415, 1.61, -0.69, 0.047, 0.163, '!#ffba64', 12)
      k.beam([s * 1.42, 1.66, -0.96], [s * 1.18, 1.74, -0.71], 0.04, '#d89555')
    }
    k.plane(0, 1.024, -0.404, 1.49, 0.433, label('DJ  MOCO', '#ffe1ad', '#191328', 70, false))
  })
  // The DJ stands on the low platform. The desk and speakers obstruct different
  // lines of sight, with a clear view of the DJ over the mixing console.
  g.block(-19.69, clubStage.z, 2.56, 10.9, 0.58)
  g.overhead(-18.92, clubStage.z, 1.04, 3.47, 1.08, 0.58)
  for (const s of [-1, 1]) g.overhead(-19, -14 + s * 4.34, 1.43, 1.59, 3.1, 0.59)
  g.overhead(-18.76, -14, 5.08, 11.88, 0.24, 5.405)
  g.block(-21, -14, 0.4, 11.77, 5.69)
  for (const s of [-1, 1]) g.block(-18.8, -14 + s * 5.56, 5, 0.23, 5.53)
  const geo = new T.BoxGeometry(1, 1, 1)
  const leds = new T.InstancedMesh(geo, flat('#ffffff'), 38)
  root.add(leds)
  for (let i = 0; i < 38; i++) {
    leds.setColorAt(i, new T.Color(0xffffff))
    bars.push(rand() * TAU)
  }
  leds.frustumCulled = false
  const temp = new T.Color(),
    mx = new T.Matrix4()
  const lamps = []
  const haze = new T.CylinderGeometry(0.074, 0.91, 5.3, 20, 1, true)
  haze.translate(0, -2.65, 0)
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const color = new T.Color([0x55faff, 0x7f7dff, 0xfe61be][s > 0 ? j : 2 - j])
      const mat = new T.ShaderMaterial({
        uniforms: { tint: { value: color }, power: { value: 0.22 } },
        vertexShader:
          'varying vec2 uv2d;void main(){uv2d=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 uv2d; uniform vec3 tint;uniform float power;void main(){float v=uv2d.y; gl_FragColor=vec4(tint,power*pow(v,1.5));}',
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      })
      const cone = new T.Mesh(haze, mat)
      cone.position.set(s * (5 - j * 1.35), 4.95, 1.67)
      root.add(cone)
      lamps.push({ cone, j, s })
    }
  for (let s of [-1, 1])
    for (let y of [1.293, 2.53]) {
      const band = new T.Mesh(new T.TorusGeometry(0.53, 0.026, 6, 36), flat(s < 0 ? '#55edff' : '#ff75dd'))
      band.position.set(s * 4.34, y, -0.512)
      root.add(band)
    }
  const spots = new T.InstancedMesh(
    new T.CircleGeometry(1, 8),
    flat('#fbe7ff', { transparent: true, opacity: 0.56, depthWrite: false, blending: T.AdditiveBlending }),
    62,
  )
  spots.frustumCulled = false
  root.add(spots)
  const spin = new T.Object3D()
  const { uniforms, halo, star } = stage
  const palettes = [
    [0x21eafa, 0xff3cba],
    [0x876bff, 0xff934f],
    [0x16ffd6, 0xb056ff],
    [0xff61a9, 0x6a9dff],
  ].map((pair) => pair.map((hex) => new T.Color(hex)))
  return (beat, playing, track = 0, mode = 0, bands = null) => {
    const pulse = 0.5 + 0.5 * Math.cos(beat * Math.PI * 2)
    const colors = palettes[track % palettes.length]
    const bass = bands ? Math.max(bands[0], bands[1], bands[2]) : pulse
    const energy = playing ? 0.12 + 0.35 * pulse + 0.51 * bass : 0.08
    uniforms.beat.value = beat
    uniforms.energy.value = energy
    for (const [i, key] of ['leftColor', 'rightColor'].entries()) {
      const c = temp.copy(colors[i]).convertLinearToSRGB()
      uniforms[key].value.set(c.r, c.g, c.b)
    }
    halo.color
      .copy(colors[0])
      .lerp(colors[1], 0.5 + 0.5 * Math.sin(beat * 0.38))
      .multiplyScalar((mode === 0 ? 1.11 : 0.74) + energy * 0.44)
    star.rotation.y = 0.35 * Math.sin(beat * 0.15)
    for (const { cone, j, s } of lamps) {
      cone.rotation.z = -s * (0.39 + 0.28 * Math.sin(beat * 0.48 + j * 1.47))
      cone.rotation.x = -0.16 + 0.23 * Math.cos(beat * 0.33 + s * j)
      const intensity = mode === 0 ? 1 : 0.76
      cone.material.uniforms.power.value = (0.235 + 0.19 * energy) * intensity
      const range = 4.84 / (Math.cos(cone.rotation.z) * Math.cos(cone.rotation.x))
      cone.scale.y = range / 5.3
      uniforms.pools.value[(s < 0 ? 0 : 3) + j].set(
        cone.position.x + Math.sin(cone.rotation.z) * range,
        cone.position.z - 4.84 * Math.tan(cone.rotation.x),
      )
    }
    for (let i = 0; i < 62; i++) {
      const a = TAU * i * 0.618 + beat * 0.18,
        r = (i % 13) / 13
      spin.position.set(4.88 * r * Math.cos(a), 0.119, 2.17 + 2 * r * Math.sin(a))
      spin.rotation.x = -half
      spin.scale.set(0.045, 0.08, 0.05)
      spin.updateMatrix()
      spots.setMatrixAt(i, spin.matrix)
    }
    spots.instanceMatrix.needsUpdate = true
    bars.forEach((phase, i) => {
      const band = i < 19 ? 18 - i : i - 19
      const h = bands
        ? 0.12 + 2.05 * bands[band] ** 2
        : 0.16 + (0.49 + 0.29 * Math.sin(phase + beat * 1.72) + 0.41 * energy) * (playing ? 1.57 : 0.6)
      leds.setColorAt(i, temp.copy(colors[i < 19 ? 0 : 1]).multiplyScalar(0.47 + h * 0.16))
      mx.makeScale(0.185, h, 0.06).setPosition((i - 18.5) * 0.275, 0.65 + h * 0.5, -2.66)
      leds.setMatrixAt(i, mx)
    })
    leds.instanceMatrix.needsUpdate = true
    leds.instanceColor.needsUpdate = true
  }
}
