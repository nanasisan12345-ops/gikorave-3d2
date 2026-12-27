// The town after dark. Away from the lamps the ground, walls and trees sink into a cool,
// dim moonlight; around every lamp, stall and lit shop front they are lit warmly. No real lights are added: the
// places of the lamps are drawn once into a small map of the town, and every outdoor
// surface looks up its own spot in it. Rooms and the Neon Club keep the light they had.
import { T, pools, bulbs, glows, lampTex } from './art.js'

// The club stage with its walls, truss and beacon. Nothing in here changes at night.
export const clubBounds = { x0: -21.7, x1: -13.5, z0: -20.1, z1: -7.9 }
const SIZE = 1024, LOW = -4, HIGH = 28, PEAK = 3.1
const f = n => n.toFixed(2)
const blank = () => new T.DataTexture(new Uint8Array(4), 1, 1)
// Shared by all materials on purpose. A clone per material would upload the map again and again.
const map = blank()
map.clone = () => map
const night = { x: 0, y: 0, z: 0, w: 0 }, frame = { x: 0, y: 0, z: 1, w: 1 }
// The light of the fireworks on the town.
const sparkle = { x: 0, y: 0, z: 0 }
export const glare = (x, y, z) => { sparkle.x = x; sparkle.y = y; sparkle.z = z }
export const moonlight = { key: { x: .12, y: .19, z: .38 }, fill: { x: .2, y: .29, z: .52 } }

// One lamp: a soft round spot that ends at its rim.
export const spot = r => r >= 1 ? 0 : (1 - r * r) ** 2
export function plot(lamps, size = SIZE) {
  const box = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }
  for (const l of lamps) {
    box.x0 = Math.min(box.x0, l.x - l.r); box.x1 = Math.max(box.x1, l.x + l.r)
    box.z0 = Math.min(box.z0, l.z - l.r); box.z1 = Math.max(box.z1, l.z + l.r)
  }
  const w = box.x1 - box.x0 + 2, d = box.z1 - box.z0 + 2, x0 = box.x0 - 1, z0 = box.z0 - 1
  const sum = new Float32Array(size * size * 5), data = new Uint8Array(size * size * 4)
  for (const l of lamps) {
    const i0 = Math.max(0, Math.floor((l.x - l.r - x0) / w * size)), i1 = Math.min(size - 1, Math.ceil((l.x + l.r - x0) / w * size))
    const j0 = Math.max(0, Math.floor((l.z - l.r - z0) / d * size)), j1 = Math.min(size - 1, Math.ceil((l.z + l.r - z0) / d * size))
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const v = spot(Math.hypot((i + .5) / size * w + x0 - l.x, (j + .5) / size * d + z0 - l.z) / l.r) * l.power
      if (!v) continue
      const k = (j * size + i) * 5
      sum[k] += v * l.color[0]; sum[k + 1] += v * l.color[1]; sum[k + 2] += v * l.color[2]
      sum[k + 3] += v; sum[k + 4] += v * l.y
    }
  }
  for (let i = 0, k = 0; i < data.length; i += 4, k += 5) {
    // Overlapping lamps flatten out instead of burning white.
    const top = Math.max(sum[k], sum[k + 1], sum[k + 2]), soft = top > 0 ? PEAK * (1 - Math.exp(-top / PEAK)) / top : 0
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(255 * Math.sqrt(sum[k + c] * soft / PEAK))
    data[i + 3] = sum[k + 3] ? Math.round(255 * Math.min(1, Math.max(0, (sum[k + 4] / sum[k + 3] - LOW) / (HIGH - LOW)))) : 0
  }
  return { data, size, x0, z0, w, d }
}

const within = (o, root) => { for (; o; o = o.parent) if (o === root) return true; return false }
const inClub = p => p.x > clubBounds.x0 && p.x < clubBounds.x1 && p.z > clubBounds.z0 && p.z < clubBounds.z1
export function lampsOf(root) {
  const at = new T.Vector3(), color = new T.Color(), lamps = []
  for (const p of pools) {
    if (!within(p.root, root)) continue
    p.root.updateWorldMatrix(true, false)
    at.copy(p.at).applyMatrix4(p.root.matrixWorld)
    if (inClub(at)) continue
    color.set(p.color)
    lamps.push({ x: at.x, y: at.y, z: at.z, r: Math.max(2.4, (p.w + p.d) / 4 * 1.42), power: .16 + .94 * p.opacity, color: color.toArray() })
  }
  return lamps
}

// A soft halo round every bulb, lamp and lit pane: one draw call for all that hang on the same thing.
const halo = new T.PointsMaterial({ size: 1, map: lampTex, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })
// Right before the eye a halo would only be a blinding patch.
halo.onBeforeCompile = shader => {
  shader.vertexShader = 'attribute float wide;varying float far;\n' + shader.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size*wide;')
    // Drawn a little nearer than it is, or the wall behind the lamp would cut it in half.
    .replace('#include <fog_vertex>', '#include <fog_vertex>\nfar=-mvPosition.z;vec4 fore=projectionMatrix*vec4(mvPosition.xyz*(1.-min(.5,.7/max(far,.1))),1.);gl_Position.z=fore.z/fore.w*gl_Position.w;')
  shader.fragmentShader = 'varying float far;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a*=smoothstep(2.,7.,far);\n#include <opaque_fragment>')
}
const strings = []
// Lamps of something that moves or changes colour: its owner keeps the places and the
// colours, and they glow with the rest of the town.
export function lampString(parent, places, wide) {
  const g = new T.BufferGeometry(), n = places.length / 3
  for (const [name, list, k] of [['position', places, 3], ['color', Array(n * 3).fill(1), 3], ['wide', wide, 1]]) g.setAttribute(name, new T.Float32BufferAttribute(list, k))
  const points = new T.Points(g, halo)
  points.visible = points.frustumCulled = false
  parent.add(points)
  strings.push(points)
  return points
}
export function halos(root) {
  const at = new T.Vector3(), color = new T.Color(), sets = new Map()
  for (const b of [...bulbs, ...glows]) {
    if (!within(b.root, root)) continue
    b.root.updateWorldMatrix(true, false)
    if (inClub(at.copy(b.at).applyMatrix4(b.root.matrixWorld))) continue
    if (!sets.has(b.root)) sets.set(b.root, [[], [], []])
    const [places, colors, wide] = sets.get(b.root), lamp = b.opacity ?? 0
    places.push(...b.at.toArray())
    colors.push(...color.set(b.color).multiplyScalar(lamp ? Math.min(.55, .82 * lamp) : 1).toArray())
    wide.push(lamp ? Math.min(7, b.size * 1.5) : 1.65)
  }
  for (const [parent, [places, colors, wide]] of sets) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(places, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('wide', new T.Float32BufferAttribute(wide, 1))
    const points = new T.Points(g, halo)
    points.visible = false
    parent.add(points)
    strings.push(points)
  }
  return strings
}

// Lights far away shine through the haze of the night instead of drowning in it.
export function keen(material, amount, more = '') {
  const prepare = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-keen' + amount + more
  material.onBeforeCompile = (shader, renderer) => {
    prepare(shader, renderer)
    shader.uniforms.keenNight = { value: night }
    shader.fragmentShader = 'uniform vec4 keenNight;\n' + shader.fragmentShader
      .replace('#include <fog_fragment>', T.ShaderChunk.fog_fragment.replace('fogColor, fogFactor', 'fogColor, fogFactor*(1.-' + f(amount) + '*keenNight.x)'))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + more)
  }
  return material
}

let ready = false
export function lightTown(root) {
  if (ready) return
  ready = true
  const lamps = lampsOf(root)
  halos(root)
  pools.length = bulbs.length = glows.length = 0
  if (!lamps.length) return
  const m = plot(lamps)
  Object.assign(frame, { x: m.x0, y: m.z0, z: 1 / m.w, w: 1 / m.d })
  map.image = { data: m.data, width: m.size, height: m.size }
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
}
// 0 leaves everything as it was: by day, at dusk, in rooms and under water.
export function nightfall(amount) {
  night.x = amount
  halo.opacity = .95 * amount
  for (const s of strings) s.visible = amount > .02
}

const lambert = T.ShaderLib.lambert
const uniforms = () => ({ townNight: { value: night }, townFrame: { value: frame }, townLamps: { value: map }, moonKey: { value: moonlight.key }, moonFill: { value: moonlight.fill }, townGlare: { value: sparkle } })
Object.assign(lambert.uniforms, uniforms())
const placed = s => s.replace('varying vec3 vViewPosition;', 'varying vec3 vViewPosition;\nvarying vec3 vTown;').replace('#include <fog_vertex>', `#include <fog_vertex>
	vec4 townAt=vec4(transformed,1.);
	#ifdef USE_INSTANCING
		townAt=instanceMatrix*townAt;
	#endif
	vTown=(modelMatrix*townAt).xyz;`)
lambert.vertexShader = placed(lambert.vertexShader)
// `color` is what the surface throws back of the lamps, `more` what else changes after dark.
const lit = (s, color, more = '') => s.replace('uniform vec3 diffuse;', 'uniform vec3 diffuse;\nuniform vec4 townNight,townFrame;uniform vec3 moonKey,moonFill,townGlare;uniform sampler2D townLamps;varying vec3 vTown;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	if(townNight.x>0.){
		vec2 off=max(vec2(${f(clubBounds.x0)},${f(clubBounds.z0)})-vTown.xz,vTown.xz-vec2(${f(clubBounds.x1)},${f(clubBounds.z1)}));
		float open=townNight.x*smoothstep(0.,1.1,max(off.x,off.y));
		vec4 lamp=texture2D(townLamps,(vTown.xz-townFrame.xy)*townFrame.zw);
		float above=vTown.y-(lamp.a*${f(HIGH - LOW)}+${f(LOW)});
		float reach=smoothstep(-1.6,-.4,above)/(1.+.24*pow(max(0.,above-1.2),2.));
		float up=inverseTransformDirection(normal,viewMatrix).y;
		reflectedLight.directDiffuse*=mix(vec3(1.),moonKey,open);
		reflectedLight.indirectDiffuse*=mix(vec3(1.),moonFill,open);
		reflectedLight.directDiffuse+=${color}*lamp.rgb*lamp.rgb*(${f(PEAK)}*open*reach*(.56+.44*up));
		reflectedLight.directDiffuse+=${color}*townGlare*(.085*open*(.5+.5*up));${more}
	}`)
lambert.fragmentShader = lit(lambert.fragmentShader, 'diffuseColor.rgb')
// Metal and lacquer out in the streets: the same moon and lamps, and the mirrored sky goes dark with the rest.
export function townLit(material) {
  const prepare = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-town'
  material.onBeforeCompile = (shader, renderer) => {
    prepare(shader, renderer)
    Object.assign(shader.uniforms, uniforms())
    shader.vertexShader = placed(shader.vertexShader)
    shader.fragmentShader = lit(shader.fragmentShader, 'material.diffuseColor', `
		reflectedLight.directSpecular*=mix(vec3(1.),moonKey,open);
		reflectedLight.indirectSpecular*=mix(vec3(1.),moonFill*.55,open);
		reflectedLight.indirectSpecular+=material.specularColor*(lamp.rgb*lamp.rgb*reach+townGlare*.05)*(${f(PEAK)}*.3*open);`)
  }
  return material
}