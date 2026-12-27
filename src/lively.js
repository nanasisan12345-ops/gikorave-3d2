// What moves on the shop fronts: goldfish, the neon cat, the octopus, the watching
// spectacles, the great record, the cuckoo clock, scissors, weathercock, observatory,
// speech bubbles, steam and the udon sticks. The parts are Blender models (tools/blender/lively.py), each with its own
// pivot; the numbers here are places on the front they belong to.
// They move like the fountain and the big wheel do, also where the system asks for fewer
// animations: many Windows computers have that set, and there the whole street stood still.
import { T } from './art.js'
import { hallSite } from './arcade-front.js'
import { bankSite, bowlSite } from './south-plan.js'
import { bowlingParts } from './bowling-front.js'
import { marquee } from './cinema-front.js'

const models = typeof embeddedCampus === 'undefined' ? null : embeddedCampus
const { sin, cos, PI, max, min, abs, exp, hypot } = Math

// One geometry for a part, with its lit surfaces first and its glowing ones after them.
export function shape(name, parts = models?.['move-' + name] ?? []) {
  const geo = new T.BufferGeometry(), at = [], paint = [], c = new T.Color()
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
// The bird of the clock house: it comes out for three calls in every round.
export function cuckoo(time) {
  const t = ((time % 19) + 19) % 19, ease = v => { const c = min(1, max(0, v)); return c * c * (3 - 2 * c) }
  const open = ease(t / .5) - ease((t - 5.6) / .5), out = ease((t - .45) / .45) - ease((t - 5) / .5), call = t > 1 && t < 4.6 ? max(0, sin((t - 1) % 1.2 / 1.2 * PI * 2)) : 0
  return { open, out, call }
}
const swimmers = [
  [-.05, 4.42, -.24, .72, '#2d3138', .55, .62], [.05, 4.98, -.3, 1.08, '#e8562f', .42, .5],
  [0, 5.62, -.5, .95, '#fff4ea', .5, .55], [-.04, 6.22, -.26, 1.18, '#d9302a', .36, .48], [.06, 6.8, -.42, .9, '#f0944a', .47, .58],
].map(([x, y, z, size, color, pace, reach], i) => ({ x, y, z, size, color, pace, reach, lift: .07, phase: i * 2.1 }))
for (const s of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++)
  swimmers.push({ x: s * 1.98 + i - .5, y: .84 + j * .58, z: -.1, size: .46, color: ['#e8562f', '#fff4ea', '#3a3f48'][(i + j) % 3], pace: .5 + .13 * ((i * 2 + j + (s > 0)) % 4), reach: .2, lift: .035, phase: i * 2.6 + j * 1.3 + s })

export function livelyFronts(kit, root, doors) {
  const { solid, unlit } = kit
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

  shop('星空シネマ', marquee)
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

  // Puffs that rise, grow and thin out: soft round points, drawn in one go.
  const vapour = new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), tint: { value: new T.Color('#ffffff') }, high: { value: 600 } },
    vertexShader: 'attribute vec2 puff;varying float thin;uniform float high;\n#include <fog_pars_vertex>\nvoid main(){thin=puff.y;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;gl_PointSize=puff.x*high*projectionMatrix[1][1]/max(.1,-mvPosition.z);\n#include <fog_vertex>\n}',
    fragmentShader: 'uniform vec3 tint;varying float thin;\n#include <fog_pars_fragment>\nvoid main(){float d=length(gl_PointCoord-.5)*2.;float a=thin*(1.-smoothstep(.1,1.,d));if(a<.004)discard;gl_FragColor=vec4(tint,a);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}',
  }), dayTint = new T.Color('#ffffff'), nightTint = new T.Color('#8d97b8')
  const steam = (g, spots, n = 12) => {
    const geo = new T.BufferGeometry(), at = new T.Float32BufferAttribute(new Float32Array(spots.length * n * 3), 3), puff = new T.Float32BufferAttribute(new Float32Array(spots.length * n * 2), 2)
    geo.setAttribute('position', at)
    geo.setAttribute('puff', puff)
    const cloud = new T.Points(geo, vapour)
    cloud.frustumCulled = false
    cloud.onBeforeRender = renderer => { vapour.uniforms.high.value = renderer.domElement.height / 2 }
    g.add(cloud)
    return (time, dt, see, now) => {
      vapour.uniforms.tint.value.copy(dayTint).lerp(nightTint, now?.night ?? 0)
      spots.forEach(({ x, y, z, rise, size, pace = .2, drift = .15, thick = .5 }, j) => {
        for (let i = 0; i < n; i++) {
          const k = j * n + i, t = (time * pace + i / n + j * .37) % 1
          at.setXYZ(k, x + drift * t * (1.2 + sin(time * .7 + i * 2.1 + j)), y + rise * t, z + drift * .5 * sin(time * .9 + i * 1.7) * t)
          puff.setXY(k, size * (.7 + 2.1 * t), thick * min(1, t * 6) * (1 - t) ** 1.3)
        }
      })
      at.needsUpdate = puff.needsUpdate = true
    }
  }

  shop('レコード', (g, put) => {
    const disc = put('disc', -1.25, 4.62, 0), arm = put('tonearm', .95, 5.75, 0, g, true), n = 54
    const lamps = new T.InstancedMesh(new T.BoxGeometry(.25, .16, .02), new T.MeshBasicMaterial(), n), m = new T.Matrix4(), c = new T.Color()
    lamps.boundingSphere = new T.Sphere(new T.Vector3(2.2, 4.4, 0), 1.6)
    for (let i = 0; i < n; i++) lamps.setColorAt(i, c.set(['#4fd6a0', '#f6d33c', '#ff6a5a'][i % 9 < 4 ? 0 : i % 9 < 7 ? 1 : 2]))
    g.add(lamps)
    return time => {
      disc.rotation.z = -time * 2.1
      // Towards the label while the side plays, then back to its edge.
      const t = time % 42, k = t < 37 ? t / 37 : max(0, 1 - (t - 37) / 2.4)
      arm.rotation.z = -.2 * k
      arm.rotation.x = t > 36.6 && t < 39.8 ? -.05 : .003 * sin(time * 9)
      for (let i = 0; i < 6; i++) {
        const beat = abs(sin(time * 3.7 + i * .5)) ** 3, high = 2 + 6.6 * abs(sin(time * (1.3 + i * .37) + i * 1.9)) * (.55 + .45 * beat)
        for (let j = 0; j < 9; j++) lamps.setMatrixAt(i * 9 + j, m.makeScale(1, 1, j < high ? 1 : .01).setPosition(1.42 + i * .32, 3.5 + j * .215, j < high ? .05 : -.2))
      }
      lamps.instanceMatrix.needsUpdate = true
    }
  })

  shop('時計堂', (g, put) => {
    const hour = put('hourhand', 0, 5.3, 0), minute = put('minutehand', 0, 5.3, 0), bird = put('cuckoo', 0, 7.12, 0), swing = [-1, 1].map(s => put('pendulum', s * 2.62, 4.98, .15))
    const shutters = [-1, 1].map(s => { const d = put('shutter', s * .335, 7.12, .12); d.scale.x = s; return d })
    return (time, dt, see, now) => {
      if (now) {
        const m = now.minute + (now.second ?? 0) / 60
        minute.rotation.z = -m / 60 * PI * 2
        hour.rotation.z = -(now.hour % 12 + m / 60) / 12 * PI * 2
      }
      swing.forEach((p, i) => { p.rotation.z = .135 * sin(time * 3.14) * (i ? 1 : -1) })
      const { open, out, call } = cuckoo(time)
      shutters.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * 1.95 * open })
      bird.visible = out > .01
      bird.position.z = -.56 * (1 - out)
      bird.rotation.x = .3 * call
    }
  })

  shop('理髪店', (g, put) => {
    const blades = ['bladea', 'bladeb'].map(n => put(n, 2.75, 4.95, 0, g, true)), poles = [put('swirlin', -1.12, 1, .16), put('swirlin', 1.12, 1, .16), put('swirlout', -4.42, .12, .64)]
    return time => {
      // Two quick snips, then the blades rest open.
      const t = time % 3.4, shut = t < 1.3 ? sin(t / 1.3 * PI * 2) ** 2 : 0
      blades.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (.17 * shut) })
      for (const p of poles) p.rotation.y = time * 1.5
    }
  })

  shop('風見亭', (g, put) => {
    const vane = put('vane', 2.6, 7.55, -.9, g, true)
    return time => { vane.rotation.y = .9 * sin(time * .13) + .55 * sin(time * .37 + 1) + .09 * sin(time * 2.3) }
  })

  shop('天文堂', (g, put) => {
    const dome = put('dome', 0, 7, -2.95, g, true)
    // Follows a star for a while, then turns to the next one.
    return time => { const t = time / 9, i = Math.floor(t), k = min(1, (t - i) * 3), at = n => .62 * sin(n * 2.4); dome.rotation.y = at(i - 1) + (at(i) - at(i - 1)) * k * k * (3 - 2 * k) }
  })

  shop('日和湯', g => steam(g, [
    { x: 2.3, y: 9.3, z: -4.7, rise: 3.2, size: .8, pace: .11, drift: .9, thick: .62 },
    { x: -.75, y: 2.6, z: .45, rise: 1.7, size: .42, pace: .2, thick: .42 }, { x: .8, y: 2.6, z: .45, rise: 1.7, size: .42, pace: .18, thick: .42 },
    { x: 0, y: 7.45, z: .1, rise: 1.8, size: .55, pace: .15, drift: .4, thick: .5 },
  ]))

  shop('うどん', (g, put) => {
    const sticks = put('sticks', 0, 0, 0, g, true), noodles = put('noodles', 0, 4.25, 0), warm = steam(g, [{ x: -.62, y: 4.4, z: .5, rise: 1.7, size: .36, thick: .6 }, { x: .62, y: 4.4, z: .45, rise: 1.8, size: .4, thick: .6 }], 9)
    return (time, dt, see, now) => {
      const t = time % 5.2, lift = t < 1.6 ? .5 - .5 * cos(t / 1.6 * PI) : t < 3 ? 1 + .012 * sin(time * 9) : .5 + .5 * cos(min(1, (t - 3) / 1.6) * PI), s = .74 + .26 * lift
      noodles.scale.y = s
      noodles.rotation.z = .018 * sin(time * 2.6)
      sticks.position.y = 2.47 * (s - 1)
      warm(time, dt, see, now)
    }
  })

  // White and yellow butterflies about the plants of the green shop.
  shop('緑の店', g => {
    const wing = new T.BufferGeometry(), n = 5, tint = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), p = new T.Vector3(), s = new T.Vector3()
    wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, .03, .15, 0, .13, .13, 0, -.01, 0, 0, .03, .13, 0, -.01, .1, 0, -.12, 0, 0, .03, .1, 0, -.12, 0, 0, -.04], 3))
    wing.computeVertexNormals()
    const wings = new T.InstancedMesh(wing, new T.MeshLambertMaterial({ side: T.DoubleSide }), n * 2)
    wings.boundingSphere = new T.Sphere(new T.Vector3(0, 3.6, .8), 5)
    for (let i = 0; i < n * 2; i++) wings.setColorAt(i, tint.set(['#fff8e0', '#ffe07a', '#cfe4ff'][(i >> 1) % 3]))
    g.add(wings)
    return (time, dt, see, now) => {
      // They sleep at night.
      wings.visible = !(now?.night > .6)
      if (!wings.visible) return
      for (let i = 0; i < n; i++) {
        const a = time * (.33 + .05 * i) + i * 2.3, x = 2.7 * sin(a) + .5 * sin(a * 3.1), y = 3.7 + .9 * sin(a * 1.7 + i) + .12 * sin(time * 5 + i), z = .75 + .55 * cos(a * 1.3 + i), beat = .25 + .95 * abs(sin(time * 9 + i * 1.7))
        const way = Math.atan2(cos(a), -.4 * sin(a * 1.3 + i))
        for (const [j, side] of [1, -1].entries()) wings.setMatrixAt(i * 2 + j, m.compose(p.set(x, y, z), q.setFromEuler(e.set(0, way, side * beat)), s.set(side, 1, 1)))
      }
      wings.instanceMatrix.needsUpdate = true
    }
  })

  // The bowling hall: the great pin turns, a ball rolls along the canopy.
  if (doors.some(d => d.index === 40)) front(bowlSite.x, bowlSite.z, PI / 2, (g, put) => bowlingParts(g, put, shape))

  // The bank: sliding doors, the clock in its bay and the coin turning on the board.
  if (doors.some(d => d.index === 33)) front(bankSite.x, bankSite.z, PI, (g, put) => {
    const leaves = [-1, 1].map(s => put('bankleaf', s * .31, 0, -.1)), hour = put('bankhour', -2.95, 6.3, 0), minute = put('bankminute', -2.95, 6.3, 0), coin = put('bankcoin', 3.71, 7.75, .63, g, true)
    let open = 0
    return (time, dt, see, now) => {
      const near = see.z > -.2 && see.z < 2.7 && abs(see.x) < 1.7
      open += ((near ? 1 : 0) - open) * (1 - exp(-dt * 5.5))
      leaves.forEach((l, i) => { l.position.x = (i ? 1 : -1) * (.31 + .53 * open) })
      if (now) {
        const m = now.minute + (now.second ?? 0) / 60
        minute.rotation.z = -m / 60 * PI * 2
        hour.rotation.z = -(now.hour % 12 + m / 60) / 12 * PI * 2
      }
      coin.rotation.y = time * .7
    }
  })

  // The hackers' den: its camera follows whoever comes near, the dish listens around.
  const den = doors.find(d => d.index === 15)
  if (den) front(den.x - 1.61 * sin(den.yaw), den.z - 1.61 * cos(den.yaw), den.yaw, (g, put) => {
    const eye = put('spycam', 1.03, 2.2, .24), fan = put('spyfan', 2.66, 2.52, .12), dish = put('spydish', -2.85, 3.86, -.2, g, true), lamp = put('spyled', 0, -.095, .2, eye)
    const tips = [[-1.7, 6.52, -1.7], [1.6, 7.0, -1.9]].map(p => put('spyled', ...p))
    let turn = 0
    return (time, dt, see) => {
      const d = hypot(see.x - 1.03, see.z - .24), look = see.z > .5 && d < 7 ? max(-1.15, min(1.15, Math.atan2(see.x - 1.03, see.z - .24))) : .85 * max(-1, min(1, 1.6 * sin(time * .45)))
      turn += (look - turn) * (1 - exp(-dt * 3.2))
      eye.rotation.set(.22, turn, 0, 'YXZ')
      fan.rotation.z = -time * 7
      dish.rotation.set(-.42, .6 * sin(time * .16) + .25 * sin(time * .41), 0, 'YXZ')
      lamp.visible = time % 1.2 < .7
      tips.forEach((t, i) => { t.visible = (time + i * .9) % 1.8 < .5; t.scale.setScalar(1.6) })
    }
  })

  // The lounge on the north street: its door mat is 1.61 m before the wall.
  const chat = doors.find(d => d.index === 17)
  if (chat) front(chat.x - 1.61 * sin(chat.yaw), chat.z - 1.61 * cos(chat.yaw), chat.yaw, (g, put) => {
    const hang = new T.MeshLambertMaterial({ color: '#9a9ba2' }), wire = new T.CylinderGeometry(.01, .01, 1, 5)
    const bubbles = [[-2.35, 5.05, -.2, .62, '#8a5fd6'], [-1.35, 5.35, -.5, .6, '#5b86e8'], [-1.75, 4.55, .12, .6, '#f0944a'], [-.55, 4.8, -.05, .66, '#f0d63e'], [.05, 5.4, -.45, .64, '#e85fd0'], [.42, 4.55, .14, .62, '#45d2e0'], [1, 5.12, -.2, .5, '#48cf62']].map(([x, y, z, r, color], i) => {
      const swing = new T.Group(), body = new T.Group(), string = new T.Mesh(wire, hang), b = put('bubble', 0, 0, 0, body), long = 5.78 - y
      swing.position.set(x, 5.78, z)
      body.position.y = -long
      body.scale.set(r / .6, r * .42 / .6 * 1.12, 1)
      string.position.y = -(long - .2) / 2
      string.scale.y = max(.05, long - .2)
      b.material = [b.material[0], new T.MeshBasicMaterial({ color })]
      swing.add(body, string)
      g.add(swing)
      const dots = [-1, 0, 1].map(k => { const d = put('dot', k * .2, 0, 0, body); d.scale.y = 1.4; return d })
      return { swing, body, dots, r, i }
    })
    return time => {
      // They take turns: whoever is writing swells a little and shows three dots.
      const turn = Math.floor(time / 2.6), who = turn * 3 % 7, t = time / 2.6 - turn
      for (const { swing, body, dots, r, i } of bubbles) {
        const up = i === who ? min(1, t * 6, (1 - t) * 6) : 0
        swing.rotation.z = .035 * sin(time * 1.3 + i * 1.7) + .03 * up * sin(time * 9)
        body.scale.set(r / .6 * (1 + .1 * up), r * .47 / .6 * (1 + .16 * up), 1)
        dots.forEach((d, k) => { d.visible = up > .1 && t * 5 > k + .6; d.position.y = .05 * sin(time * 7 - k) })
      }
    }
  })

  let last = null, started = false
  return {
    // Far away nothing is worked out; the parts just stand as they were.
    tick(time, player, now) {
      const dt = min(.1, max(0, time - (last ?? time)))
      last = time
      for (const f of fronts) {
        const dx = player.x - f.x, dz = player.z - f.z
        if (started && hypot(dx, dz) > 46) continue
        f.tick(time, dt, { x: dx * f.cos - dz * f.sin, z: dx * f.sin + dz * f.cos }, now)
      }
      started = true
    },
  }
}
