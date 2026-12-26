// Skewers in the ash round the fire: each side of a fish has a colour of its own, from raw to black,
// worked out from the clock of the town, so everybody sees the same. Nothing is drawn while nobody grills.
import { T, canvas, lampTex } from './art.js'
import { richGeometry, richMaterial } from './rich.js'
import { heat, isCut, placeAt } from './roast.js'

const { sin, cos, min, max, PI, exp } = Math
const ash = .085, puffs = 6
const clamp = v => max(0, min(1, v)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t) }
// Every skewer is turned a little towards the free end of its row: that way the flames and the eye
// beside them look at the same side of the fish.
const open = s => s % 3 === 0 ? -1 : s % 3 === 2 ? 1 : Math.floor(s / 3) === 1 ? -1 : 1, aslant = .62
// The skin and the meat of a slice, where they are not those of the model.
const hides = { madai: '#cf5648', buri: '#4f7a86', kue: '#7b5a3e', hirame: '#6f5d3d', karei: '#6f5d3d', tachi: '#d2dade', kurodai: '#50565c', saba: '#3d6d74' }, meats = { buri: '#ecb49a', saba: '#ecc3aa' }
// How long a fish is by the fire: the small ones a little larger than they are.
export const lengthOf = f => isCut(f) ? .5 : .36 + f.cm / 100 * .62

function grilling() {
  const m = richMaterial({ fog: true, envMapIntensity: .8 }), cook = { value: new T.Vector2() }, wave = { value: 0 }, hide = { value: new T.Vector4() }, meat = { value: new T.Vector3(1, 1, 1) }, before = m.onBeforeCompile
  m.onBeforeCompile = shader => {
    before(shader)
    Object.assign(shader.uniforms, { cook, wave, hide, meat })
    shader.vertexShader = 'uniform float wave;varying vec3 vSpot;varying float vFace;\n' + shader.vertexShader
      // Threaded on the skewer it swims: a bend in the body, the tail thrown back.
      .replace('vFinish=finish;', 'vFinish=finish;vSpot=position;vFace=normal.z;\ntransformed.z+=wave*sin((position.x+.42)*6.6);transformed.y+=wave*4.*pow(max(0.,position.x-.02),2.);')
    shader.fragmentShader = 'float lot(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(lot(i),lot(i+vec2(1,0)),f.x),mix(lot(i+vec2(0,1)),lot(i+1.),f.x),f.y);}uniform vec2 cook;uniform vec4 hide;uniform vec3 meat;varying vec3 vSpot;varying float vFace;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb=vFinish.x>.2?mix(diffuseColor.rgb,hide.rgb*(.55+1.6*dot(diffuseColor.rgb,vec3(.3,.5,.2))),hide.a):diffuseColor.rgb*meat;
      float turned=smoothstep(-.35,.35,vFace),mottle=(cloud(vSpot.xy*vec2(11.,15.)+turned*7.)*.68+cloud(vSpot.xy*vec2(31.,37.))*.32)*2.-1.;
      // Thin parts, fins and tail, are the first to go dark.
      float done=mix(cook.y,cook.x,turned),b=done+mottle*.30*smoothstep(.3,.9,done)+smoothstep(.34,.5,abs(vSpot.x))*.22*smoothstep(.4,1.,done),light=dot(diffuseColor.rgb,vec3(.3,.5,.2));
      vec3 c=mix(diffuseColor.rgb,vec3(.86,.70,.47)*(.42+.75*light),smoothstep(.22,.66,b)*.66);
      c=mix(c,vec3(.46,.165,.032)*(.5+.85*light),smoothstep(.62,1.02,b)*.92);
      c=mix(c,vec3(.13,.048,.016),smoothstep(1.28,1.68,b)*.92);
      c=mix(c,vec3(.012,.010,.010),smoothstep(1.62,1.95,b));
      // Coarse salt.
      vec2 at=vSpot.xy*74.,cell=floor(at),luck=fract(sin(vec2(dot(cell,vec2(12.98,78.23)),dot(cell,vec2(39.35,11.14))))*43758.5);
      float salt=step(.90,luck.x)*(1.-smoothstep(.16,.30,length(fract(at)-.3-.4*luck.yx)));
      diffuseColor.rgb=mix(c,vec3(.92,.88,.8),salt*(1.-smoothstep(1.4,1.8,b))*.72);
      float raw=1.-smoothstep(.2,.8,done);`)
      .replace('float metalnessFactor=vFinish.x;', 'float metalnessFactor=vFinish.x*raw;')
  }
  m.customProgramCacheKey = () => 'rich-grill'
  // Whose slice it is.
  const of = id => {
    const h = hides[id], c = new T.Color(h ?? 0)
    hide.value.set(c.r, c.g, c.b, h ? .9 : 0)
    const a = new T.Color(meats[id] ?? '#fff')
    meat.value.set(a.r, a.g, a.b)
  }
  return Object.assign(m, { cook, wave, of })
}
// For the picture on the card.
export const modelOf = f => isCut(f) ? f.id === 'tako' ? 'yaki-tako' : 'yaki-fillet' : 'fish-' + f.id
export const dressed = f => {
  const grade = f.grade, m = grilling(), v = [1.9, .98, 1.08][grade]
  m.cook.value.set(v, v)
  if (isCut(f)) m.of(f.id)
  return m
}
let bamboo, haze
const wool = () => haze ??= canvas(64, 64, (c, s) => {
  for (const [x, y, r, a] of [[32, 32, 30, .5], [24, 36, 18, .35], [41, 28, 17, .35], [34, 20, 14, .3]]) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(255,255,255,${a})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, s, s)
  }
})

class Skewer {
  constructor(root) {
    bamboo ??= richMaterial({ fog: true, envMapIntensity: .8 })
    this.group = new T.Group()
    this.lean = new T.Group()
    this.turn = new T.Group()
    this.stick = new T.Mesh(richGeometry('yaki-skewer'), bamboo)
    this.skin = grilling()
    this.fish = new T.Mesh(richGeometry('yaki-fillet'), this.skin)
    this.fish.rotation.z = -PI / 2
    this.turn.add(this.stick, this.fish)
    this.lean.add(this.turn)
    this.group.add(this.lean)
    this.smoke = Array.from({ length: puffs }, () => new T.Sprite(new T.SpriteMaterial({ map: wool(), color: '#d9cfc4', transparent: true, opacity: 0, depthWrite: false })))
    this.spark = new T.Sprite(new T.SpriteMaterial({ map: lampTex, color: 0xffb04a, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))
    this.group.add(...this.smoke, this.spark)
    root.add(this.group)
  }
  show(r, time, now, lens) {
    if (this.key !== r.id + r.cm + r.s) {
      this.key = r.id + r.cm + r.s
      this.face = r.face
      this.angle = r.face * PI
      this.born = time
      this.turned = -9
      const { x, z, dir } = placeAt(r.s), long = lengthOf(r)
      this.group.position.set(x, ash, z - 90)
      // Towards the fire: the first side of the fish looks at it.
      this.group.rotation.y = dir + PI
      this.slant = -open(r.s) * aslant
      this.skin.of(isCut(r) ? r.id : '')
      this.lean.rotation.x = .13
      this.fish.geometry = richGeometry(modelOf(r))
      this.fish.scale.setScalar(long)
      this.fish.position.y = .17 + long / 2
      this.stick.scale.set(1.15, .17 + long + .09, 1.15)
      this.skin.wave.value = isCut(r) ? 0 : .055
      this.long = long
    }
    if (r.face !== this.face) { this.face = r.face; this.turned = time }
    const goal = r.face * PI, k = clamp((time - this.turned) / .55)
    this.angle += (goal - this.angle) * (k < 1 ? ease(k) : 1)
    this.turn.rotation.y = this.angle + this.slant
    // Up out of the ash while it is turned, and in from above when it is put there.
    const drop = 1 - ease((time - this.born) / .45)
    this.lean.position.y = .11 * sin(PI * k) * (k < 1 ? 1 : 0) + .5 * drop
    const v = heat(r, now)
    this.skin.cook.value.set(v[0], v[1])
    const hot = v[r.face], much = clamp((hot - .5) / .5) * .42 + clamp((hot - 1.35) / .35) * .75, dark = clamp((hot - 1.4) / .4)
    for (const [i, s] of this.smoke.entries()) {
      const age = (time * .34 + i / puffs + r.s * .13) % 1, m = s.material
      s.visible = much > .02
      if (!s.visible) continue
      s.position.set(.05 * sin(time * 1.1 + i * 2) + .16 * age, .17 + this.long * .35 + age * (.80 + .45 * dark), .06 + .24 * age)
      s.scale.setScalar(.18 + .16 * dark + (.42 + .5 * dark) * age)
      m.opacity = min(1, much * 1.35) * sin(PI * min(1, age * 1.15)) * (1 - age * .3)
      m.color.setRGB(.90 - .24 * dark, .85 - .23 * dark, .80 - .20 * dark)
    }
    // Fat drips into the embers.
    const beat = time * .8 + r.s * .37, since = beat % 1 / .8
    this.spark.visible = hot > .65 && hot < 1.9 && since < .28 && Math.floor(beat) % 2 === 0
    if (this.spark.visible) {
      this.spark.position.set(.03, .06 + .05 * since, .30)
      this.spark.scale.setScalar(.34 * (1 - since / .28) + .06)
      this.spark.material.opacity = 1 - since / .28
    }
  }
}

export function skewers(root) {
  const all = new Map(), spare = []
  return {
    get count() { return all.size },
    tick(time, now, list) {
      const here = new Set(list.map(r => r.s))
      for (const [s, k] of all) if (!here.has(s)) {
        k.group.visible = false
        k.key = null
        spare.push(k)
        all.delete(s)
      }
      for (const r of list) {
        let k = all.get(r.s)
        if (!k) {
          k = spare.pop() ?? new Skewer(root)
          k.group.visible = true
          all.set(r.s, k)
        }
        k.show(r, time, now)
      }
    },
  }
}

// The eye beside the fire: it sees the side that looks at the flames, and the guest behind it.
export function hearthEye() {
  const camera = new T.PerspectiveCamera(30, 1, .1, 60), look = new T.Object3D()
  let k = 0, from = null
  return {
    camera,
    get on() { return k > .002 },
    tick(dt, r, base, time) {
      k += ((r ? 1 : 0) - k) * (1 - exp(-dt * 5.5))
      if (r) from = r
      if (!from || k < .002) return
      const { x, z, dir } = placeAt(from.s), long = lengthOf(from), tall = base.aspect < 1, mid = ash + .17 + long * .5
      const side = open(from.s), away = tall ? 2.0 : 1.55
      const ox = sin(dir), oz = cos(dir), sx = cos(dir) * side, sz = -sin(dir) * side
      const u = -.26, w = .97
      look.position.set(x + (ox * u + sx * w) * away, mid + away * .30, z - 90 + (oz * u + sz * w) * away)
      // The fish to one side, the flames to the other, and what lies below them behind the card.
      const across = tall ? -.20 : -.31, tx = x + ox * across, ty = mid - (tall ? .40 : .20), tz = z - 90 + oz * across
      look.lookAt(2 * look.position.x - tx, 2 * look.position.y - ty, 2 * look.position.z - tz)
      const e = ease(k)
      camera.aspect = base.aspect
      camera.fov = base.fov + ((tall ? 55 : 37) - base.fov) * e
      camera.position.lerpVectors(base.position, look.position, e)
      camera.quaternion.slerpQuaternions(base.quaternion, look.quaternion, e)
      camera.updateProjectionMatrix()
    },
    stop() { k = 0; from = null },
  }
}
