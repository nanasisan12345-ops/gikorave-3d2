import { T, TAU, half, canvas, flat, lampTex } from './art.js'
import { brass, iron } from './props.js'
import { plazaLampX } from './town.js'
import { trial } from './studies.js'
import { keen } from './night-light.js'

const enamel = '#135466',
  copper = '#3f948b',
  gold = '!#ffd485',
  ivory = '#f3e2be'

function clockFace(c, seconds) {
  c.save()
  c.translate(192, 192)
  const glow = c.createRadialGradient(0, 0, 12, 0, 0, 190)
  glow.addColorStop(0, '#fffef0')
  glow.addColorStop(1, '#ffcf78')
  c.fillStyle = glow
  c.beginPath()
  c.arc(0, 0, 191, 0, TAU)
  c.clip()
  c.fillRect(-192, -192, 384, 384)
  c.fillStyle = '#122c43'
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0
    c.fillRect(major ? -5 : -2, -175, major ? 10 : 4, major ? 26 : 12)
    c.rotate(TAU / 60)
  }
  for (const [period, length, w, color] of [
    [43200, 98, 20, '#122c43'],
    [3600, 139, 13, '#122c43'],
    [60, 150, 5, '#c63e27'],
  ]) {
    c.save()
    c.fillStyle = color
    c.rotate((TAU * (seconds % period)) / period)
    c.fillRect(-w / 2, -length, w, length + 24)
    c.restore()
  }
  c.fillStyle = '#b04b35'
  c.beginPath()
  c.arc(0, 0, 16, 0, TAU)
  c.fill()
  c.restore()
}

export const clockTower = { x: 0.81, z: -34.22 }
function tower(k, face) {
  // Stands on the roof of 宵待. Keep in step with its row in streetscape.js.
  // After dark floodlights on the ledge wash the walls, brightest at the foot, and a row of
  // bulbs runs round the eaves and up the ridges of the roof.
  const lit = (color, foot, r, g, b) => keen(new T.MeshLambertMaterial({ color, flatShading: true }), .85, `
    float up=max(0.,vTown.y-${foot});totalEmissiveRadiance+=diffuseColor.rgb*vec3(${r},${g},${b})*(.34+.9*exp(-up*.62))*keenNight.x;`)
  const wall = lit(ivory, '9.8', '1.25', '.80', '.40'), roof = lit(copper, '13.9', '.62', '.62', '.50'), bulb = '!#ffe0a0'
  k.group(clockTower.x, 0, clockTower.z, 0, () => {
    for (let i = 0; i < 4; i++) k.group(0, 0, 0, i * half, () => {
      for (let j = -4; j <= 4; j++) k.ball(j * .66, 13.8, 2.80, .062, .062, .062, bulb)
      for (const s of [-1, 1]) { k.box(s * 1.2, 9.90, 2.62, .46, .13, .16, iron); k.box(s * 1.2, 9.975, 2.62, .38, .03, .11, gold) }
      k.glow(0, 10.3, 2.62, 3.6, 0xffb45a, .34)
      for (const t of [.2, .45, .7]) k.ball(-2.79 + 2.11 * t, 14.19 + 1.85 * t, 2.79 - 2.11 * t, .055, .055, .055, bulb)
    })
    k.box(0, 9.58, 0, 5.52, 0.49, 5.52, enamel)
    k.box(0, 11.66, 0, 4.58, 4.14, 4.58, wall)
    for (let i = 0; i < 4; i++)
      k.group(0, 0, 0, i * half, () => {
        for (const side of [-1, 1]) {
          k.box(side * 2.15, 11.73, 2.26, 0.32, 4.14, 0.34, enamel)
          k.box(side * 2.15, 11.76, 2.45, 0.081, 3.83, 0.04, brass)
          for (const y of [10.13, 13.3])
            k.box(side * 1.66, y, 2.33, 0.25, 0.25, 0.14, brass, 0, 0, Math.PI / 4)
        }
        for (const [r, z, color] of [
          [1.87, 2.32, enamel],
          [1.73, 2.42, brass],
          [1.62, 2.49, iron],
        ])
          k.cyl(0, 11.72, z, r, 0.15, color, 48, r, half)
        k.plane(0, 11.72, 2.58, 3.1, 3.1, face)
        k.glow(0, 11.72, 2.64, 6.7, 0xffce6e, 0.46)
      })
    for (const [y, size, h, color] of [
      [9.84, 5, 0.1, gold],
      [13.66, 5, 0.22, brass],
      [13.83, 5.45, 0.15, gold],
      [13.99, 5.75, 0.21, enamel],
    ]) {
      k.box(0, y, 0, size, h, size, color)
    }
    k.group(0, 0, 0, Math.PI / 4, () => k.cyl(0, 14.99, 0, 3.98, 1.88, roof, 4, 0.96))
    for (const a of [-1, 1])
      for (const b of [-1, 1]) k.beam([a * 2.79, 14.1, b * 2.79], [a * 0.68, 15.95, b * 0.68], 0.105, brass)
    k.box(0, 15.97, 0, 1.52, 0.15, 1.52, enamel)
    k.cyl(0, 16.34, 0, 0.49, 0.73, gold, 8)
    k.cyl(0, 16.96, 0, 0.85, 0.62, enamel, 8, 0.08)
    k.ball(0, 17.36, 0, 0.16, 0.16, 0.16, gold)
    k.glow(0, 16.4, 0, 5.4, 0xffa458, 0.66)
  })
}

// Screen-printed banners on the existing lamp posts.
const palette = {
  春: ['#a33461', '#ffbbcb', '#fff2c8'],
  夏: ['#075b80', '#37dcc7', '#ffda60'],
  秋: ['#a43826', '#ffae42', '#fff1a8'],
  冬: ['#263761', '#93deff', '#fff6ee'],
}
function printBanner(c, season) {
  const [base, light, ink] = palette[season]
  c.save()
  c.fillStyle = base
  c.fillRect(0, 0, 200, 400)
  c.fillStyle = light
  c.fillRect(0, 376, 200, 12)
  c.strokeStyle = ink
  c.lineWidth = 3
  c.strokeRect(10, 10, 180, 350)
  c.translate(100, 133)
  c.fillStyle = light
  c.lineWidth = 8
  c.lineCap = 'round'
  const petals = { 春: 5, 夏: 12, 秋: 7, 冬: 6 }[season]
  for (let i = 0; i < petals; i++) {
    if (season === '冬') {
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -74)
      c.moveTo(-17, -55)
      c.lineTo(0, -38)
      c.lineTo(17, -55)
      c.stroke()
    } else {
      const width = season === '春' ? 27 : 12
      c.beginPath()
      c.ellipse(0, -39, width, 35, 0, 0, TAU)
      c.fill()
    }
    c.rotate(TAU / petals)
  }
  c.fillStyle = ink
  c.beginPath()
  c.arc(0, 0, season === '夏' ? 37 : 13, 0, TAU)
  c.fill()
  c.font = 'bold 76px sans-serif'
  c.textAlign = 'center'
  c.fillText(season, 0, 310 - 133)
  c.restore()
}

export function square(k, g) {
  const dial = canvas(384, 384, (c) => clockFace(c, 0))
  const face=keen(flat(0xffffff,{map:dial,alphaTest:.45}),.95)
  tower(k,face)
  const fabric = canvas(200, 400, (c) => printBanner(c, '春'))
  const banner = flat(0xffffff, { map: fabric })
  const trim = flat(0xffffff)
  for (const s of [-1, 1])
    for (const z of [-7.34, -20.66]) {
      const x = s * (z < -14 ? plazaLampX.north : plazaLampX.south)
      k.box(x - s * 0.47, 2.91, z, 0.99, 0.059, 0.062, brass)
      k.ball(x - s * 0.99, 2.91, z, 0.088, 0.088, 0.088, gold)
      for (const dir of [0, Math.PI]) k.plane(x - s * 0.54, 2.35, z, 0.53, 1.06, banner, dir)
      k.box(x - s * 0.54, 1.8, z, 0.62, 0.05, 0.055, brass)
      g.overhead(x - s * 0.54, z, 0.62, 0.06, 1.13, 1.78)
    }
  if (trial !== 'fountain') for (let i = 0; i < 16; i++)
    k.group(0, 0, -14, (i * TAU) / 16, () => {
      k.box(0, 0.43, 2.328, 0.19, 0.19, 0.052, trim, 0, 0, Math.PI / 4)
    })
  let last, previous
  return {face,update(seconds,season){
    if (last !== seconds) {
      clockFace(dial.image.getContext('2d'), seconds)
      dial.needsUpdate = true
      last = seconds
    }
    if (previous !== season) {
      printBanner(fabric.image.getContext('2d'), season)
      fabric.needsUpdate = true
      trim.color.set(palette[season][1])
      previous = season
    }
  }}
}

// The tower itself after dark: sodium floodlights round its foot turn every wall orange,
// from the ground to the lantern. The side away from them stays a little deeper.
const washed = new Map()
export function floodlit(color) {
  if (!washed.has(color)) washed.set(color, keen(new T.MeshLambertMaterial({ color, flatShading: true }), .9, `
    vec3 face=inverseTransformDirection(normal,viewMatrix);
    float rise=max(0.,vTown.y-.18),form=.74+.26*dot(normalize(face.xz+vec2(1e-4)),vec2(-.62,.78));
    totalEmissiveRadiance+=(diffuseColor.rgb*vec3(1.36,.50,.07)+vec3(.17,.045,.0))*(.62+.42*exp(-rise*.28)+.16*smoothstep(6.,10.,rise))*form*keenNight.x;`))
  return washed.get(color)
}

// Two cones, one each way: a bright heart in a wide soft one. They fade at both edges and at the far end. No shadow pass or
// additional scene light is needed for a beam over the open water.
export function lighthouse(root) {
  const group = new T.Group()
  group.position.set(55, .18 + 9.96 * 1.12, -26.4)
  root.add(group)
  const light = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { power: { value: 0 } },
      vertexShader: `varying float fade;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 float edge=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
 fade=(.16*uv.y+.84*pow(uv.y,3.))*edge*edge;
 gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `varying float fade;uniform float power;
 void main(){gl_FragColor=vec4(1.,.87,.58,fade*power);}`,
    })
  for (const [s, end, long] of [[1, 5.4, 58], [1, 2.1, 44], [-1, 5.4, 58], [-1, 2.1, 44]]) {
    const beam = new T.Mesh(new T.CylinderGeometry(.42, end, long, 32, 1, true), light)
    beam.rotation.z = s * half
    beam.position.x = s * long / 2
    beam.frustumCulled = false
    group.add(beam)
  }
  const flash = new T.Sprite(
    new T.SpriteMaterial({ map: lampTex, color: 0xffdf97, depthWrite: false, blending: T.AdditiveBlending }),
  )
  group.add(flash)
  return (time, camera, lamps, haze) => {
    const power = T.MathUtils.smoothstep(lamps, 0.4, 0.94)
    group.visible = power > 0
    if (!group.visible) return
    const a = (TAU * time) / 28
    group.rotation.y = a
    const dx = camera.position.x - group.position.x,
      dz = camera.position.z - group.position.z
    const toward = Math.abs((dx * Math.cos(a) - dz * Math.sin(a)) / Math.max(1, Math.hypot(dx, dz)))
    const strength = power * Math.exp(-haze * Math.hypot(dx, dz))
    light.uniforms.power.value = .52 * strength
    flash.material.opacity = strength * (.62 + .38 * toward ** 25)
    const size = 11 + 17 * toward ** 25
    flash.scale.set(size, size, 1)
  }
}
