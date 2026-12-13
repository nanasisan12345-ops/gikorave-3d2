import { T, TAU, half, label, flat, rand } from './art.js'
import { iron, brass, wood } from './props.js'

export { moves, bpm } from './steps.js'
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
export function club(k, g, scene) {
  const root = new T.Group()
  scene.add(root)
  root.position.set(-18, 0, -14)
  root.rotation.y = half
  const orb = new T.Group()
  root.add(orb)
  orb.position.set(0, 4.14, 0.38)
  const mirror = new T.Mesh(
    new T.IcosahedronGeometry(0.546, 2),
    new T.MeshNormalMaterial({ flatShading: true }),
  )
  orb.add(mirror)
  const tiles = [],
    bars = []
  k.group(-18, 0, -14, half, () => {
    k.box(0, 2.79, -2.995, 11.96, 5.67, 0.33, '#202039')
    k.box(0, 0.044, 0.555, 10.66, 0.084, 7.5, '#282444')
    k.box(0, 0.29, -1.776, 10.81, 0.58, 2.584, '#242038')
    k.box(0, 0.376, -0.472, 10.69, 0.055, 0.08, '!#37eeeb')
    k.box(0, 5.525, -0.76, 11.88, 0.24, 5.08, iron)
    k.box(0, 5.39, 1.764, 11.66, 0.07, 0.07, '!#cf75ff')
    for (let s of [-1, 1]) {
      k.box(s * 5.56, 2.74, -0.79, 0.23, 5.5, 4.986, iron)
      k.box(s * 5.551, 2.74, 1.71, 0.14, 5.38, 0.075, '!#6de1e7')
      k.box(s * 4.24, 1.91, -1.09, 1.31, 2.67, 1.08, '#1b2233')
      for (let y of [1.23, 2.339]) {
        k.cyl(s * 4.24, y, -0.513, 0.509, 0.092, '#63708d', 24, 0.506, half)
        k.cyl(s * 4.24, y, -0.449, 0.453, 0.09, '#14152a', 24, 0.45, half)
        k.cyl(s * 4.24, y, -0.389, 0.177, 0.099, '#6c6588', 24, 0.145, half)
      }
      for (let i = 0; i < 3; i++) {
        k.box(s * (5 - i * 1.35), 5.14, 1.51, 0.41, 0.46, 0.427, iron, 0, -0.46)
        k.ball(s * (5 - i * 1.35), 4.956, 1.67, 0.136, 0.13, 0.13, '!#fff3e6')
        k.glow(s * (5 - i * 1.35), 4.91, 1.71, 2.62, s > 0 ? 0xf767fd : 0x50f9ff, 0.62)
      }
    }
    k.plane(0, 3.634, -2.773, 6.2, 1.38, label('NEON CLUB', '#ff98e8', '#211e3d', 100))
    for (let y of [2.9, 4.377]) k.box(0, y, -2.733, 6.87, 0.042, 0.056, '!#75f7ff')
    k.box(0, 1, -0.915, 3.31, 0.89, 0.874, '#3a3d56')
    k.box(0, 1.48, -0.915, 3.47, 0.099, 0.99, iron)
    for (let s of [-1, 1]) {
      k.cyl(0.94 * s, 1.565, -0.88, 0.427, 0.072, '#0a122b', 24)
      k.cyl(0.94 * s, 1.617, -0.88, 0.134, 0.033, '!#f687cf', 16)
      for (let l = 0; l < 4; l++)
        k.box((0.11 + l * 0.112) * s, 1.579, -0.84, 0.051, 0.1, 0.44, l % 2 ? '!#66e5ea' : '#a2a0b2')
    }
    k.plane(0, 1.023, -0.465, 1.85, 0.474, label('ON  AIR', '#6feef7', '#1a1942'))
    k.cyl(0, 4.934, 0.38, 0.022, 1, iron)
    k.glow(0, 4.14, 0.38, 4.2, 0xee7aff)
    k.light(0, 0.106, 2, 9, 7, 0xbc71ff, 0.48)
  })
  g.block(-19.69, -14, 2.56, 10.9, 2.58)
  g.block(-21, -14, 0.4, 11.77, 5.69)
  for (const s of [-1, 1]) g.block(-18.8, -14 + s * 5.56, 5, 0.23, 5.53)
  const geo = new T.BoxGeometry(1, 1, 1)
  const colors = ['#1d788b', '#504da1', '#ad408a', '#554276', '#405484'].map((c) => new T.Color(c))
  const squares = new T.InstancedMesh(geo, flat('#ffffff'), 50)
  root.add(squares)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 5; j++) {
      const mat = new T.Matrix4().makeScale(0.946, 0.026, 0.885)
      mat.setPosition(i - 4.5, 0.092, 0.065 + j * 0.936)
      squares.setMatrixAt(tiles.length, mat)
      tiles.push([i, j])
    }
  const leds = new T.InstancedMesh(geo, flat('#ffffff'), 38)
  root.add(leds)
  for (let i = 0; i < 38; i++) {
    leds.setColorAt(i, colors[i % 5])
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
    for (let y of [1.23, 2.339]) {
      const band = new T.Mesh(new T.TorusGeometry(0.485, 0.018, 6, 36), flat(s < 0 ? '#55edff' : '#ff75dd'))
      band.position.set(s * 4.24, y, -0.366)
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
  return (beat, playing) => {
    const bar = Math.floor(beat / 4) % 64
    const heavy = playing && ((bar >= 8 && bar < 24) || (bar >= 36 && bar < 60))
    const pulse = 0.5 + 0.5 * Math.cos(beat * Math.PI * 2)
    for (const { cone, j, s } of lamps) {
      cone.rotation.z = -s * (0.44 + 0.29 * Math.sin(beat * 0.48 + j * 1.47))
      cone.rotation.x = -0.16 + 0.23 * Math.cos(beat * 0.33 + s * j)
      cone.material.uniforms.power.value = 0.26 + (heavy ? 0.22 : 0.08) * pulse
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
    orb.rotation.y = beat * 0.475
    orb.rotation.z = 0.21
    for (let i = 0; i < tiles.length; i++) {
      const [u, v] = tiles[i]
      temp
        .copy(colors[(u + v * 2) % 5])
        .multiplyScalar(0.68 + Math.sin((u + v * 0.73 - beat) * 1.397) * 0.29 + (heavy ? 0.21 : 0.08) * pulse)
      squares.setColorAt(i, temp)
    }
    squares.instanceColor.needsUpdate = true
    bars.forEach((phase, i) => {
      const h = 1.17 + 0.646 * Math.sin(phase + beat * Math.PI) + 0.23 * Math.cos(beat * TAU)
      mx.makeScale(0.196, h, 0.101).setPosition((i - 18.5) * 0.275, 0.66 + h * 0.5, -2.662)
      leds.setMatrixAt(i, mx)
    })
    leds.instanceMatrix.needsUpdate = true
  }
}
