// はねっこ橋 after dark: strings of coloured bulbs over both balance beams, the portals, the
// handrails and the edge of the deck. The colours run from one bank to the other, the white timber
// takes them up, and they lie broken on the water of the inlet.
import { T } from './art.js'
import { keen, lampString } from './night-light.js'
import { bridge, inlet } from './quarter.js'
import { wharf } from './town.js'

const PER = .115, SPEED = .07, clock = { value: 0 }
// Bridge coordinates, as in tools/blender/harborland.py: x along the span, y from the quay.
const top = x => bridge.rise * (1 - (x / bridge.reach) ** 2)
const run = (n, make) => Array.from({ length: n }, (_, i) => make(i / (n - 1)))
export const lamps = []
for (const s of [-1, 1]) {
  for (const t of [-1, 1]) {
    // Balance beams: both upper edges, from the tip over the leaf to the counterweight.
    for (const e of [-1, 1]) lamps.push(...run(13, u => {
      const x = .5 + u * 3.32
      return { at: [s * x, 3.5 + (x - .42) * .146 + .13, t * 1.349 + e * .1], kind: 'beam' }
    }))
    for (const e of [-1, 1]) lamps.push(...run(9, u => ({ at: [s * (2.05 + e * .13), .74 + u * 1.86, t * 1.625], kind: 'post' })))
    lamps.push(...run(9, u => { const x = .18 + u * 2.3; return { at: [s * x, top(x) + .775, t * 1.2], kind: 'rail' } }))
    lamps.push(...run(9, u => { const x = .12 + u * 1.44; return { at: [s * x, top(x) - .1, t * 1.3], kind: 'edge' } }))
  }
  lamps.push(...run(11, u => ({ at: [s * 2.05, 3.57, (u - .5) * 2.4], kind: 'portal' })))
  lamps.push(...run(9, u => ({ at: [s * 4.26, 4.235, (u - .5) * 2.7], kind: 'weight' })))
}
const wide = { beam: 1.25, post: 1.05, rail: .8, edge: .95, portal: 1, weight: 1.35 }

const rainbow = 'vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}'
// Same colour, place by place, for the bulbs, the timber and the water.
export const phase = (x, y, z, time) => x * PER + y * .05 + z * .04 - time * SPEED

// The bulbs of the model give way to the coloured ones; the painted timber is lit by them.
export function litTimber(model) {
  const paint = new Map([0xeef0ea, 0xcfd3cd].map(color => {
    const material = new T.MeshLambertMaterial({ color, flatShading: true })
    material.onBeforeCompile = shader => {
      shader.uniforms.bridgeClock = clock
      shader.fragmentShader = 'uniform float bridgeClock;\n' + rainbow + '\n' + shader.fragmentShader
    }
    return [color, keen(material, .6, `
    vec3 spot=vTown-vec3(${bridge.x.toFixed(2)},${wharf.level.toFixed(2)},${bridge.z.toFixed(2)});
    vec3 tone=hue(spot.x*${PER}+spot.y*.05+spot.z*.04-bridgeClock*${SPEED});
    totalEmissiveRadiance+=diffuseColor.rgb*(tone*.62+.05)*(.55+.45*smoothstep(2.2,3.6,spot.y))*keenNight.x;`)]
  }))
  return model.filter(p => p.color !== '!#ffe9b0').map(p => paint.has(p.color) ? { ...p, color: paint.get(p.color) } : p)
}

export function bridgeLights(scene) {
  const group = new T.Group(), n = lamps.length, c = new T.Color(), core = new T.Color(), white = new T.Color('#ffffff'), m = new T.Matrix4()
  group.position.set(bridge.x, wharf.level, bridge.z)
  scene.add(group)
  const string = lampString(group, lamps.flatMap(l => l.at), lamps.map(l => wide[l.kind]))
  const bulbs = new T.InstancedMesh(new T.IcosahedronGeometry(.034, 1), new T.MeshBasicMaterial({ fog: false }), n)
  lamps.forEach((l, i) => bulbs.setMatrixAt(i, m.makeTranslation(...l.at)))
  bulbs.frustumCulled = false
  group.add(bulbs)
  const water = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40,
    uniforms: { clock, power: { value: 0 } },
    vertexShader: 'varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 at;uniform float clock,power;
${rainbow}
void main(){
  float x=at.x-${bridge.x.toFixed(2)},z=at.z-${bridge.z.toFixed(2)};
  float ripple=sin(z*9.+x*2.1-clock*1.9+1.6*sin(x*3.1+clock*.8));
  float band=.2+.8*smoothstep(-.1,.9,ripple)*(.45+.55*smoothstep(-.6,.7,sin(x*7.3+z*2.3+clock*1.3+2.*sin(z*1.7-clock*.6))));
  float side=smoothstep(0.,.3,at.x-${inlet.x0.toFixed(2)})*smoothstep(0.,.3,${inlet.x1.toFixed(2)}-at.x);
  float a=band*side*exp(-z*z*.075)*smoothstep(0.,.5,${(inlet.z1 + 2).toFixed(2)}-at.z);
  gl_FragColor=vec4(hue(x*.24+z*.05+.03*ripple-clock*${SPEED})*a*power,1.);
}`,
  })
  const pool = new T.Mesh(new T.PlaneGeometry(inlet.x1 - inlet.x0, inlet.z1 + 2 - inlet.z0).rotateX(-Math.PI / 2), water)
  // Just over the sea (-.56), which is drawn as number two and would cover it.
  pool.position.set((inlet.x0 + inlet.x1) / 2, -.51, (inlet.z0 + inlet.z1 + 2) / 2)
  pool.renderOrder = 3
  scene.add(pool)
  let lit = null
  return (time, strength) => {
    pool.visible = strength > .02
    if (!pool.visible && lit === false) return
    lit = pool.visible
    clock.value = lit ? time % 1000 : 0
    water.uniforms.power.value = .62 * strength
    const colors = string.geometry.attributes.color
    lamps.forEach((l, i) => {
      const [x, y, z] = l.at
      c.setHSL(((phase(x, y, z, clock.value) % 1) + 1) % 1, 1, .53)
      // A brighter patch runs along with the colours, and single bulbs twinkle.
      const glow = .62 + .42 * Math.max(0, Math.sin(x * 1.5 + y * 1.2 - clock.value * 2.2)) ** 4 + .25 * Math.max(0, Math.sin(clock.value * 2.7 + i * 2.4)) ** 8
      colors.setXYZ(i, c.r * glow, c.g * glow, c.b * glow)
      bulbs.setColorAt(i, core.copy(c).lerp(white, lit ? .22 : .3))
    })
    colors.needsUpdate = bulbs.instanceColor.needsUpdate = true
  }
}
