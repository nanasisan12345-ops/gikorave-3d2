// What moves on the shop fronts: goldfish, the neon cat, the octopus and the watching
// spectacles. The parts are Blender models (tools/blender/lively.py), each with its own
// pivot; the numbers here are places on the front they belong to.
import { T } from './art.js'
import { hallSite } from './arcade-front.js'

const models = typeof embeddedCampus === 'undefined' ? null : embeddedCampus
const { sin, cos, PI, max, min, abs, exp, hypot } = Math

// One geometry for a part, with its lit surfaces first and its glowing ones after them.
function shape(name) {
  const parts = models?.['move-' + name] ?? [], geo = new T.BufferGeometry(), at = [], paint = [], c = new T.Color()
  let start = 0
  for (const glow of [false, true]) {
    for (const { color, mm, indices } of parts) {
      if ((typeof color === 'string' && color[0] === '!') !== glow) continue
      c.set(glow ? color.slice(1) : color)
      for (const i of indices) {
        at.push(mm[i * 3] / 1000, mm[i * 3 + 1] / 1000, mm[i * 3 + 2] / 1000)
        paint.push(c.r, c.g, c.b)
      }
    }
    if (at.length / 3 > start) geo.addGroup(start, at.length / 3 - start, +glow)
    start = at.length / 3
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(paint, 3))
  geo.computeVertexNormals()
  return geo
}
// 1 for a short while in every round, with soft ends.
export const pulse = (time, every, long, soft = .12, shift = 0) => {
  const t = ((time + shift) % every + every) % every
  return t > long ? 0 : min(1, t / soft, (long - t) / soft)
}
// Where a goldfish is on its way to and fro. It turns with its face to the street.
export function lane(time, f) {
  const a = time * f.pace + f.phase, ahead = cos(a), t = min(1, max(0, .5 - ahead * 2.2))
  return { x: f.x + f.reach * sin(a), y: f.y + f.lift * sin(a * 1.7 + f.phase), turn: -PI * t * t * (3 - 2 * t), tilt: f.lift * 1.6 * cos(a * 1.7 + f.phase) }
}
const swimmers = [
  [-.05, 4.42, -.24, .72, '#2d3138', .55, .62], [.05, 4.98, -.3, 1.08, '#e8562f', .42, .5],
  [0, 5.62, -.5, .95, '#fff4ea', .5, .55], [-.04, 6.22, -.26, 1.18, '#d9302a', .36, .48], [.06, 6.8, -.42, .9, '#f0944a', .47, .58],
].map(([x, y, z, size, color, pace, reach], i) => ({ x, y, z, size, color, pace, reach, lift: .07, phase: i * 2.1 }))
for (const s of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++)
  swimmers.push({ x: s * 1.98 + i - .5, y: .84 + j * .58, z: -.1, size: .46, color: ['#e8562f', '#fff4ea', '#3a3f48'][(i + j) % 3], pace: .5 + .13 * ((i * 2 + j + (s > 0)) % 4), reach: .2, lift: .035, phase: i * 2.6 + j * 1.3 + s })

export function livelyFronts(kit, root, doors) {
  const { solid, unlit } = kit, calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const fronts = []
  // A frame with the axes of the shop front. The door mat is 1.15 m before the wall.
  const front = (x, z, yaw, build) => {
    const g = new T.Group()
    g.position.set(x, 0, z)
    g.rotation.y = yaw
    root.add(g)
    const put = (name, px, py, pz, parent = g, shadow = false) => {
      const m = new T.Mesh(shape(name), [solid, unlit])
      m.position.set(px, py, pz)
      m.castShadow = shadow
      parent.add(m)
      return m
    }
    fronts.push({ x, z, sin: sin(yaw), cos: cos(yaw), tick: build(g, put) })
  }
  const shop = (name, build) => {
    const d = doors.find(d => d.name === name)
    if (d) front(d.x - 1.15 * sin(d.yaw), d.z - 1.15 * cos(d.yaw), d.yaw, build)
  }
  // Looks towards the visitor: -1 to 1 to the side, and up or down.
  const gaze = () => {
    const now = { x: 0, y: 0 }
    return (see, dt, time) => {
      const near = see.z > 0 && see.z < 16 && abs(see.x) < 14
      const x = near ? max(-1, min(1, see.x / (1.5 + see.z * .45))) : sin(time * .5) * .8, y = near ? -min(1, 4 / max(1.5, see.z)) : 0, k = 1 - exp(-dt * 5)
      now.x += (x - now.x) * k
      now.y += (y - now.y) * k
      return now
    }
  }

  shop('金魚屋', g => {
    const paint = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), clock = { value: 0 }
    paint.onBeforeCompile = shader => {
      shader.uniforms.swim = clock
      // The tail beats; the water is lit from inside, so the fish are never quite dark.
      shader.vertexShader = 'uniform float swim;\n' + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfloat tail=max(0.,.1-position.x);transformed.z+=tail*tail*.62*sin(swim*7.-position.x*5.+instanceMatrix[3].y*9.);')
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.34;')
    }
    const n = swimmers.length + 2, fish = new T.InstancedMesh(shape('fish'), paint, n), tint = new T.Color()
    fish.geometry.clearGroups()
    swimmers.forEach((f, i) => fish.setColorAt(i, tint.set(f.color)))
    fish.setColorAt(n - 2, tint.set('#e8562f'))
    fish.setColorAt(n - 1, tint.set('#fff4ea'))
    const beads = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: '#dff8ff', transparent: true, opacity: .62, depthWrite: false }), 9)
    fish.boundingSphere = beads.boundingSphere = new T.Sphere(new T.Vector3(0, 3.8, 0), 5.2)
    g.add(fish, beads)
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), p = new T.Vector3(), s = new T.Vector3()
    return time => {
      clock.value = time
      swimmers.forEach((f, i) => {
        const w = lane(time, f)
        fish.setMatrixAt(i, m.compose(p.set(w.x, w.y, f.z), q.setFromEuler(e.set(0, w.turn, w.tilt)), s.setScalar(f.size)))
      })
      // Two small ones go round in the tub beside the door.
      for (const i of [0, 1]) {
        const a = time * .55 + i * PI
        fish.setMatrixAt(n - 2 + i, m.compose(p.set(-2.78 + .13 * cos(a), .418, .64 - .13 * sin(a)), q.setFromEuler(e.set(0, a + PI / 2, 0)), s.setScalar(.2)))
      }
      for (let i = 0; i < 9; i++) {
        const t = (time * (.13 + .02 * (i % 3)) + i * .37) % 1, x = [-.82, .3, .78][i % 3]
        beads.setMatrixAt(i, m.compose(p.set(x + .04 * sin(time * 2.4 + i), 4.1 + 3.05 * t, -.2), q.identity(), s.setScalar((.018 + .008 * (i % 4)) * min(1, t * 8, (1 - t) * 14))))
      }
      fish.instanceMatrix.needsUpdate = beads.instanceMatrix.needsUpdate = true
    }
  })

  front(hallSite.x, hallSite.z, PI / 2, (g, put) => {
    const head = new T.Group(), look = gaze()
    head.position.set(0, 5.56, 0)
    g.add(head)
    put('catface', 0, 0, 0, head)
    const eyes = [-1, 1].map(s => {
      const eye = new T.Group()
      eye.position.set(s * .38, .04, 0)
      head.add(eye)
      put('cateye', 0, 0, 0, eye)
      return { eye, pupil: put('catpupil', 0, 0, 0, eye) }
    })
    const wink = put('catwink', .38, .04, 0, head), star = put('winkstar', .98, .5, .3, head)
    const whiskers = [-1, 1].map(s => {
      const w = put('whisker', s * .46, -.36, 0, head)
      w.scale.x = s
      return w
    })
    wink.visible = star.visible = false
    return (time, dt, see) => {
      const v = look(see, dt, time), shut = pulse(time, 7.4, 1.25, .16), blink = pulse(time, 3.7, .2, .09, 1.6)
      head.rotation.z = -.085 * shut + .022 * sin(time * 1.3)
      eyes.forEach(({ eye, pupil }, i) => {
        eye.scale.y = max(.06, 1 - max(blink * (1 - shut), i ? shut : 0))
        pupil.position.set(v.x * .062, v.y * .03, 0)
      })
      eyes[1].eye.visible = shut < .85
      wink.visible = !eyes[1].eye.visible
      const flash = pulse(time, 7.4, .9, .3, -.16)
      star.visible = flash > .02
      star.scale.setScalar(max(.01, flash))
      star.rotation.z = time * 1.4
      const twitch = pulse(time, 5.3, .7, .2, .8) * .11 * sin(time * 26)
      whiskers.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (twitch + .03 * sin(time * 1.7)) })
    }
  })

  shop('たこ焼き', (g, put) => {
    const head = new T.Group(), look = gaze(), clock = { value: 0 }
    head.position.set(0, 3.9, -1.5)
    g.add(head)
    put('octohead', 0, 0, 0, head, true)
    const mouth = put('octomouth', 0, .62, .9, head), band = put('octoband', .9, 1.7, .88, head)
    const eyes = [-1, 1].map(s => {
      const eye = new T.Group()
      eye.position.set(s * .45, 1.08, 1)
      head.add(eye)
      put('octoeye', 0, 0, 0, eye)
      return { eye, pupil: put('octopupil', 0, 0, 0, eye) }
    })
    // The ends of the arms swing where they hang over the edge of the roof.
    const skin = solid.clone()
    skin.onBeforeCompile = shader => {
      shader.uniforms.sway = clock
      shader.vertexShader = 'uniform float sway;\n' + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nfloat hang=smoothstep(4.05,3.3,position.y);transformed.x+=hang*.13*sin(sway*1.9+position.x*1.3);transformed.y+=hang*.06*sin(sway*2.6+position.x*2.1);')
    }
    skin.customProgramCacheKey = () => 'octopus-arms'
    const arms = new T.Mesh(shape('octoarms'), skin)
    arms.geometry.clearGroups()
    arms.castShadow = true
    g.add(arms)
    const hand = put('octohand', -.9 - 2.2 * .8, 4.08, -.05)
    return (time, dt, see) => {
      clock.value = time
      const v = look(see, dt, time), puff = pulse(time, 6.1, 1.5, .5, 2), beat = sin(time * 2.2), blink = pulse(time, 4.3, .2, .09)
      head.scale.set(1 - .018 * beat + .03 * puff, 1 + .03 * beat, 1 - .018 * beat + .03 * puff)
      head.rotation.z = .045 * sin(time * 1.1)
      head.rotation.y = .1 * v.x
      mouth.scale.set(1 + .3 * puff, 1 + .3 * puff, 1)
      band.rotation.z = .12 * sin(time * 3.1)
      for (const { eye, pupil } of eyes) {
        eye.scale.y = max(.07, 1 - blink)
        pupil.position.set(v.x * .1, v.y * .1, 0)
      }
      // Every now and then the arm at the corner lets go and waves.
      const up = pulse(time, 9.2, 3.4, .55, 4)
      hand.rotation.z = -up * (2.15 + .34 * sin(time * 8)) + (1 - up) * .05 * sin(time * 1.9)
      hand.position.z = -.05 + .12 * up
    }
  })

  shop('めがね', (g, put) => {
    const look = gaze(), eyes = [-1, 1].map(s => {
      const eye = new T.Group(), white = put('specseye', 0, 0, 0, eye)
      white.scale.x = s
      eye.position.set(s * .67, 4.74, 0)
      g.add(eye)
      return { eye, pupil: put('specspupil', 0, 0, 0, eye) }
    })
    return (time, dt, see) => {
      const v = look(see, dt, time), blink = max(pulse(time, 4.9, .22, .1), pulse(time, 4.9, .2, .09, -.34))
      // Now and again a quick look to both sides.
      const dart = pulse(time, 11, 1.8, .12, 3), x = v.x * (1 - dart) + dart * (((time + 3) % 11) < .9 ? -1 : 1)
      for (const { eye, pupil } of eyes) {
        eye.scale.y = max(.05, 1 - blink)
        eye.position.y = 4.74 - .02 * blink
        pupil.position.set(x * .15, .03 + v.y * .07, 0)
      }
    }
  })

  let last = null, started = false
  return {
    // Far away nothing is worked out; the parts just stand as they were.
    tick(time, player) {
      const dt = min(.1, max(0, time - (last ?? time)))
      last = time
      for (const f of fronts) {
        const dx = player.x - f.x, dz = player.z - f.z
        if (started && (calm || hypot(dx, dz) > 46)) continue
        f.tick(calm ? 2.6 : time, dt, { x: dx * f.cos - dz * f.sin, z: dx * f.sin + dz * f.cos })
      }
      started = true
    },
  }
}
