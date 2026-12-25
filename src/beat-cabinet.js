// GIKO BEAT as it stands in the game corner (tools/blender/beat.py): cabinet, neon with its
// halo, four buttons, the picture tube, and what happens around it while somebody plays: the
// hall grows dark, lamps sweep the floor and cats come to listen.
import { T, canvas } from './art.js'
import { drawFigure } from './avatar.js'
import { rich, richGeometry, richMaterial } from './rich.js'
import { BeatScreen, size } from './beat-screen.js'
import neon from '../assets/beat/neon.json' with { type: 'json' }

const { sin, cos, abs, exp, PI } = Math
export const buttons = [-.48, -.16, .16, .48]
export const deck = { y: .935, z: .42, slope: .13 }, picture = { y: 1.045, z: .115, tilt: .15, centre: .59 }
// What the black lacquer sees: a dark hall with long blue and pink lamps.
let night
const hall = () => {
  if (night) return night
  night = canvas(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    for (const [y, s] of [[0, '#2c2850'], [.3, '#1c1a3a'], [.5, '#0c0b1c'], [.6, '#14122a'], [1, '#08070f']]) g.addColorStop(y, s)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const lamp = (x, y, a, b, s) => { for (const at of [x - w, x, x + w]) { const r = c.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, s); r.addColorStop(.5, s); r.addColorStop(1, s + '00'); c.save(); c.translate(at, y); c.scale(a, b); c.fillStyle = r; c.fillRect(-1, -1, 2, 2); c.restore() } }
    lamp(128, 40, 70, 9, '#e9f1ff'); lamp(60, 70, 34, 6, '#54cfff'); lamp(200, 70, 34, 6, '#ff6ed0'); lamp(384, 44, 60, 10, '#cfd8ff')
    lamp(16, 104, 6, 34, '#34c4ff'); lamp(240, 104, 6, 34, '#ff4fc6'); lamp(300, 100, 8, 26, '#ffd9a0'); lamp(470, 100, 8, 26, '#8fb4ff')
    for (let i = 0; i < 9; i++) lamp(i * 58 + 12, 118, 5, 3, i % 3 ? '#ffcf8a' : '#ff8fd8')
  }, true)
  night.mapping = T.EquirectangularReflectionMapping
  return night
}
// Lacquer, woven carbon, the grille of the loudspeaker, and tubes that breathe with the music.
function lacquer(u) {
  const m = richMaterial({ envMap: hall(), envMapIntensity: 1.25, transparent: true }), base = m.onBeforeCompile
  m.onBeforeCompile = shader => {
    base(shader)
    Object.assign(shader.uniforms, u)
    shader.vertexShader = 'varying vec3 vAt,vUp;\n' + shader.vertexShader.replace('vFinish=finish;', 'vFinish=finish;vAt=position;vUp=normal;')
    shader.fragmentShader = `varying vec3 vAt,vUp;uniform vec3 uNeon;uniform float uTime,uBass,uChase;
      float neonAt(vec3 c){float k=c.r>c.b*.7&&c.g>c.b*2.?uNeon.z:c.r>c.g?uNeon.y:uNeon.x;return k*(1.-uChase*.42*(.5+.5*sin(vAt.y*5.+abs(vAt.x)*3.-uTime*3.2)));}\n` + shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float weave=0.;vec2 cloth=abs(vUp.x)>.7?vec2(vAt.z,vAt.y):vec2(vAt.x,vAt.y-vAt.z);
        if(abs(vFinish.y-.4078)<.006){vec2 q=cloth/.0115,f=fract(q),w=fwidth(q);float k=mod(floor(q.x)-floor(q.y),4.);float soft=smoothstep(.55,.18,max(w.x,w.y));
          weave=(k<2.?(f.x-.5)*.5+.42:(f.y-.5)*.5-.30)*soft;diffuseColor.rgb*=1.+weave*1.5;}
        if(abs(vFinish.y-.4275)<.006){vec2 q=cloth/.0135;q.x+=.5*mod(floor(q.y),2.);vec2 w=fwidth(q);float hole=smoothstep(.36,.26,length(fract(q)-.5))*smoothstep(.8,.3,max(w.x,w.y));
          diffuseColor.rgb*=1.-hole*.9;vec2 a=(vAt.xy-vec2(-.235,.50))*vec2(1.,1.5),b=(vAt.xy-vec2(.235,.50))*vec2(1.,1.5);
          weave=-hole;grille=(vec3(.05,.35,1.)*exp(-dot(a,a)*62.)+vec3(.85,.10,.75)*exp(-dot(b,b)*62.))*(.35+.75*hole)*uBass;}`)
      .replace('float roughnessFactor=vFinish.y;', 'float roughnessFactor=clamp(vFinish.y-weave*.28,.12,1.);')
      .replace('totalEmissiveRadiance+=vColor*vFinish.z*glowLevel;', `if(vFinish.z>.1){float k=neonAt(vColor),n=pow(max(0.,normalize(vNormal).z),3.);totalEmissiveRadiance+=vColor*vFinish.z*k+vec3(.55)*n*k*step(.9,vFinish.z);}totalEmissiveRadiance+=grille;`)
      .replace('void main() {', 'vec3 grille=vec3(0.);\nvoid main() {')
  }
  m.customProgramCacheKey = () => 'beat'
  return m
}
// Soft light around every tube, all of it in one mesh. Each straight piece has its own patch;
// where patches meet the brighter one counts, so that corners do not flare.
function halo(list, u) {
  const at = [], look = [], shape = [], index = [], v = i => new T.Vector3(...i)
  for (const { c, w, k, n, p } of list) {
    const normal = v(n), pts = []
    for (let i = 0; i < p.length; i += 3) pts.push(v(p.slice(i, i + 3)))
    for (let i = 1; i < pts.length; i++) {
      const way = pts[i].clone().sub(pts[i - 1]), long = way.length()
      if (long < 1e-5) continue
      way.divideScalar(long)
      const side = normal.clone().cross(way).normalize(), j = at.length / 3
      for (const [a, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
        const o = pts[a ? i : i - 1].clone().addScaledVector(way, a ? w : -w).addScaledVector(side, s * w).addScaledVector(normal, .011)
        at.push(o.x, o.y, o.z)
        shape.push(a ? 1 + long / w : -1, s, long / w)
        look.push(c, k)
      }
      index.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setAttribute('shape', new T.Float32BufferAttribute(shape, 3))
  g.setAttribute('look', new T.Float32BufferAttribute(look, 2))
  g.setIndex(index)
  return new T.Mesh(g, new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    vertexShader: 'attribute vec2 look;attribute vec3 shape;varying vec2 vLook;varying vec3 vShape,vAt;void main(){vLook=look;vShape=shape;vAt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vLook;varying vec3 vShape,vAt;uniform vec3 uNeon;uniform float uTime,uChase;
      void main(){vec3 c=vLook.x<.5?vec3(.05,.60,1.):vLook.x<1.5?vec3(1.,.14,.66):vec3(1.,.72,.08);float k=vLook.x<.5?uNeon.x:vLook.x<1.5?uNeon.y:uNeon.z;
        k*=1.-uChase*.42*(.5+.5*sin(vAt.y*5.+abs(vAt.x)*3.-uTime*3.2));
        float r=length(vec2(max(0.,max(-vShape.x,vShape.x-vShape.z)),vShape.y)),f=max(0.,1.-r);f*=f;if(f<.004)discard;gl_FragColor=vec4(c*(f*f*.62+f*.26)*vLook.y*k,1.);}`,
  }))
}
const booth = () => Object.assign(new T.Group(), { name: 'beat-booth' })

// Cats that come when it goes well. Kinds are those of characters.js; places are local.
const crowd = [[1, -1.46, .16], [4, 1.48, .12], [8, -2.02, -.02], [11, 2.06, .02], [5, -1.72, -.24], [16, 1.76, -.26], [9, -2.50, -.16], [12, 2.52, -.14]]
const poses = [[9, 8], [14, 16], [23, 21], [9, 14], [23, 8], [16, 14], [9, 23], [14, 9]]

export class BeatCabinet {
  constructor() {
    const u = this.u = { uNeon: { value: new T.Vector3(1, 1, 1) }, uTime: { value: 0 }, uBass: { value: .5 }, uChase: { value: 1 } }
    this.group = new T.Group()
    this.mat = lacquer(u)
    const put = (m, order) => { m.renderOrder = order; this.group.add(m); return m }
    this.body = put(rich('beat-cabinet', this.mat), 0)
    this.halo = put(halo(neon['beat-cabinet'], u), 0)
    this.halo.frustumCulled = false
    /* the four domes */
    this.lit = [0, 0, 0, 0]
    this.sunk = [0, 0, 0, 0]
    const domeGeo = richGeometry('beat-dome').clone(), press = this.press = new T.InstancedBufferAttribute(new Float32Array(4), 1)
    domeGeo.setAttribute('lit', press)
    domeGeo.setAttribute('side', new T.InstancedBufferAttribute(new Float32Array([0, 1, 0, 1]), 1))
    this.domes = put(new T.InstancedMesh(domeGeo, new T.ShaderMaterial({
      transparent: true,
      vertexShader: 'attribute float lit,side;varying float vLit,vSide;varying vec3 vN,vV;void main(){vLit=lit;vSide=side;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader: `varying float vLit,vSide;varying vec3 vN,vV;void main(){vec3 n=normalize(vN);float f=max(0.,dot(n,normalize(vV)));
        vec3 deep=vSide<.5?vec3(.02,.36,.86):vec3(.80,.06,.50),k=vSide<.5?vec3(.16,.80,1.):vec3(1.,.36,.80);
        vec3 c=mix(deep,k,smoothstep(.15,.85,f))*(.92+.4*vLit);c=mix(c,vec3(1.),pow(f,4.)*(.42+.52*vLit));
        // a lamp from above on the shell
        c+=vec3(1.)*pow(max(0.,dot(n,normalize(vec3(-.25,.92,.35)))),42.)*.8;gl_FragColor=vec4(c,1.);}`,
    }), 4), 0)
    this.domes.frustumCulled = false
    const glow = new T.PlaneGeometry(.52, .52), gm = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'attribute float lit,side;varying float vLit,vSide;varying vec2 vUv;void main(){vLit=lit;vSide=side;vUv=position.xy/.26;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float vLit,vSide;varying vec2 vUv;void main(){float r=length(vUv),a=max(0.,1.-r);a*=a;gl_FragColor=vec4((vSide<.5?vec3(.05,.55,1.):vec3(1.,.12,.62))*a*(.34+.95*vLit),1.);}',
    })
    glow.setAttribute('lit', press)
    glow.setAttribute('side', domeGeo.attributes.side)
    this.shine = put(new T.InstancedMesh(glow, gm, 4), 0)
    this.shine.frustumCulled = false
    const turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), deck.slope), up = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), deck.slope - PI / 2), one = new T.Vector3(1, 1, 1), m = new T.Matrix4()
    this.place = buttons.map(x => new T.Vector3(x, deck.y + .025 * sin(deck.slope) + .046 * cos(deck.slope), deck.z - .025 * cos(deck.slope) + .046 * sin(deck.slope)))
    this.turn = turn
    this.place.forEach((p, i) => { this.domes.setMatrixAt(i, m.compose(p, turn, one)); this.shine.setMatrixAt(i, m.compose(p.clone().add({ x: 0, y: .014, z: .004 }), up, one)) })
    /* the picture */
    this.screen = new BeatScreen()
    this.tube = new T.Group()
    this.tube.position.set(0, picture.y, picture.z)
    this.tube.rotation.x = -picture.tilt
    this.screen.group.position.set(0, picture.centre, -.024)
    this.tube.add(this.screen.group)
    this.group.add(this.tube)
    // A glass in front: one long, faint reflection.
    const shine = canvas(256, 220, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h * .8); for (const [k, a] of [[0, .10], [.22, .035], [.23, 0], [.62, 0], [.63, .03], [.72, 0], [1, 0]]) g.addColorStop(k, `rgba(210,225,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h) })
    this.glass = new T.Mesh(new T.PlaneGeometry(size.w, size.h), new T.MeshBasicMaterial({ map: shine, transparent: true, depthWrite: false, fog: false }))
    this.glass.position.set(0, picture.centre, .004)
    this.tube.add(this.glass)
    /* the hall while somebody plays */
    this.party = new T.Group()
    this.party.visible = false
    this.group.add(this.party)
    // Drawn over everything that is not part of the machine, whatever it is.
    this.dim = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      uniforms: { uDark: { value: 0 }, uWash: { value: new T.Color(0, 0, 0) } }, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: 'void main(){gl_Position=vec4(position.xy,.999,1.);}', fragmentShader: 'uniform float uDark;uniform vec3 uWash;void main(){gl_FragColor=vec4(uWash,uDark);}',
    }))
    this.dim.frustumCulled = false
    this.dim.renderOrder = 9
    this.party.add(this.dim)
    const cone = new T.CylinderGeometry(.05, .62, 4.4, 20, 1, true).translate(0, -2.2, 0), light = side => new T.ShaderMaterial({
      uniforms: { uOn: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: 'varying float vY;varying vec3 vN,vV;void main(){vY=-position.y/4.4;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: `uniform float uOn;varying float vY;varying vec3 vN,vV;void main(){float f=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(${side ? 'vec3(1.,.16,.66)' : 'vec3(.08,.58,1.)'}*f*f*(1.-vY)*uOn,1.);}`,
    })
    this.beams = [-1.75, 1.75, -1.15, 1.15, -2.5, 2.5].map((x, i) => {
      const b = new T.Mesh(cone, light(i % 4 === 1 || i % 4 === 2))
      b.position.set(x, 4.3, i < 2 ? .5 : -.05)
      b.renderOrder = 10
      this.party.add(b)
      return b
    })
    this.cats = null
    this.level = { heat: 0, dark: 0 }
    this.play = null
    this.kick = 0
  }
  // The listeners are drawn when the first song starts.
  invite() {
    if (this.cats) return
    this.cats = crowd.map(([kind, x, z], i) => {
      const maps = poses[i].map((frame, k) => { const t = canvas(192, 224, () => {}); drawFigure(t.image.getContext('2d'), kind, frame, false, k === 0); t.needsUpdate = true; return t })
      const m = new T.Mesh(new T.PlaneGeometry(1.364, 1.59).translate(0, .795, 0), new T.MeshBasicMaterial({ map: maps[0], transparent: true, alphaTest: .1, side: T.DoubleSide, opacity: 0, fog: false }))
      m.renderOrder = 11
      m.scale.setScalar(.94)
      m.visible = false
      this.party.add(m)
      return { m, maps, x, z, here: 0, seed: i * .37 }
    })
  }
  // Which button (0-3), 'select', 'start' or 'option' lies under a point of the screen.
  pick(x, y, camera) {
    const v = new T.Vector3(), at = (a, b, c) => { v.set(a, b, c); this.group.localToWorld(v).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }
    const scale = abs(at(.5, .93, .42)[0] - at(-.5, .93, .42)[0]), near = (p, r) => { const [a, b] = at(...p); return Math.hypot(a - x, (b - y) * 1.4) < r * scale }
    const i = this.place.findIndex(p => near(p.toArray(), .15))
    if (i >= 0) return i
    return [['select', -.262, .09], ['start', 0, .12], ['option', .262, .09]].find(([, a, r]) => near([a, .85, .765], r))?.[0] ?? null
  }
  // The corners of the picture in pixels.
  corners(camera) {
    const v = new T.Vector3()
    this.tube.updateWorldMatrix(true, false)
    return [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => { v.set(a * size.w / 2, picture.centre + b * size.h / 2, 0); this.tube.localToWorld(v).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] })
  }
  // state: null while nobody is here; else {menu, press, hit, pulse, beat, heat, bass} and the picture's own.
  tick(time, state = this.play) {
    const u = this.u, dt = Math.min(.1, Math.max(0, time - (this.time ?? time))), near = (a, b, k) => a + (b - a) * (1 - exp(-dt * k))
    this.time = time
    u.uTime.value = time
    const heat = state?.heat ?? 0, pulse = state?.pulse ?? 0, l = this.level
    l.heat = near(l.heat, heat, heat > l.heat ? 2.4 : 4)
    l.dark = near(l.dark, state ? state.menu ? .50 : .74 : 0, 2.6)
    u.uChase.value = near(u.uChase.value, state && !state.menu ? .25 : 1, 3)
    const glow = state && !state.menu ? .82 + .34 * pulse + .22 * l.heat : 1
    u.uNeon.value.set(glow, state && !state.menu ? .82 + .34 * (state.beat % 2 < 1 ? pulse : pulse * .4) + .22 * l.heat : 1, state?.menu ? .8 + .5 * abs(sin(time * 3)) : 1)
    u.uBass.value = near(u.uBass.value, state ? .35 + (state.bass ?? pulse) * 1.1 : .45 + .15 * sin(time * 1.7), 18)
    const m = new T.Matrix4(), one = new T.Vector3(1, 1, 1), q = new T.Vector3()
    let moved = false
    for (let i = 0; i < 4; i++) {
      const want = state ? state.press?.[i] ? 1 : 0 : .5 + .5 * sin(time * 2.4 - i * .9) > .9 ? .6 : 0
      const lit = Math.max(want, near(this.lit[i], want, 11), (state?.hit?.[i] ?? 0) * .9)
      if (abs(lit - this.lit[i]) > .002) { this.lit[i] = lit; this.press.array[i] = lit; this.press.needsUpdate = true }
      const sink = state?.press?.[i] ? 1 : 0
      if (sink !== this.sunk[i]) { this.sunk[i] = sink; moved = true; q.copy(this.place[i]).add({ x: 0, y: -.017 * sink * cos(deck.slope), z: -.017 * sink * sin(deck.slope) }); this.domes.setMatrixAt(i, m.compose(q, this.turn, one)) }
    }
    if (moved) this.domes.instanceMatrix.needsUpdate = true
    this.screen.tick(time, state ? { ...state, heat: l.heat } : {})
    /* the hall */
    const party = this.party.visible = !!state || l.dark > .01, order = party ? 11 : 0
    if (this.order !== order) {
      this.order = order
      this.body.renderOrder = order
      this.domes.renderOrder = order
      this.halo.renderOrder = this.shine.renderOrder = order && 12
      this.glass.renderOrder = 21
    }
    if (!party) return
    const beat = state?.beat ?? time * 2, wash = this.dim.material.uniforms.uWash.value
    this.dim.material.uniforms.uDark.value = l.dark - (state && !state.menu ? .10 * pulse * l.heat : 0)
    wash.setRGB(.02 + (beat % 4 < 2 ? .0 : .10) * l.heat, .012, .05 + .07 * l.heat)
    this.beams.forEach((b, i) => {
      const s = i % 2 ? -1 : 1
      // Two lamps are always on; more come with the combo.
      const on = state && !state.menu ? (i < 2 ? .16 + .20 * l.heat : Math.max(0, l.heat * 1.25 - .25 * (i >> 1)) * .34) * (.62 + .55 * pulse) : i < 2 ? .10 * l.dark : 0
      b.visible = on > .004
      b.material.uniforms.uOn.value = on
      b.rotation.set(.10 + .10 * sin(beat * PI / 4 + i), 0, s * (.05 + .30 * l.heat * sin(beat * PI / 4 + i * 1.3)) - s * .06)
    })
    if (!this.cats) return
    const guests = state && !state.menu ? [0, 2, 4, 6, 8][state.guests ?? 0] : state?.stay ? 4 : 0
    this.cats.forEach((c, i) => {
      c.here = Math.max(0, Math.min(1, c.here + (i < guests ? dt * 1.5 : -dt * 1.1)))
      c.m.visible = c.here > 0
      if (!c.here) return
      const s = Math.sign(c.x), e = 1 - (1 - c.here) ** 3, b = beat + c.seed * .2, walk = c.here < 1
      const jump = walk ? abs(sin(time * 9)) * .10 : abs(sin(PI * b)) * (.05 + .20 * l.heat)
      c.m.position.set(c.x + s * (1 - e) * 1.7, jump, c.z)
      c.m.rotation.set(0, -s * .22, sin(PI * b / 2 + c.seed * 4) * .05 * (1 + l.heat))
      const land = 1 - .06 * (1 - Math.min(1, jump * 12))
      c.m.scale.set(.94 / land, .94 * land, 1)
      c.m.material.opacity = e
      // Lit by the machine: blue on one side, pink on the other.
      const lamp = .60 + .24 * pulse + .10 * l.heat
      c.m.material.color.setRGB(lamp * (s < 0 ? .80 : 1), lamp * .86, lamp * (s < 0 ? 1.08 : .98))
      const map = c.maps[Math.floor(b / 2 + c.seed * 3) % 2 ? 1 : 0]
      if (c.m.material.map !== map) c.m.material.map = map
    })
  }
  dispose() {
    this.free?.()
    this.screen.dispose()
    for (const m of [this.halo, this.domes, this.shine, this.glass, this.dim, ...this.beams]) { m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose() }
    this.mat.dispose()
    for (const c of this.cats ?? []) { c.maps.forEach(t => t.dispose()); c.m.geometry.dispose(); c.m.material.dispose() }
  }
}
// The booth beside it keeps its lights on in the same rhythm.
export function beatBooth(unit) {
  const g = booth(), lamp = halo(neon['beat-booth'], unit.u)
  lamp.frustumCulled = false
  g.add(rich('beat-booth', unit.mat), lamp)
  return { group: g, dispose() { lamp.geometry.dispose(); lamp.material.dispose() } }
}
