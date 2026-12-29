// The sea floor: white coral sand that runs on from the beach, ribbed by the swell, with rubble and
// weed round every head of coral. The rows follow the curve of the shore, so it meets the beach cleanly.
import { T } from './art.js'
import { depthAt, strandAt } from './swimming.js'
import { bedAt, reefHeads, level } from './reef-plan.js'
import { submerge } from './sea-light.js'

const { sin, cos, max, hypot } = Math
export function seabed(root, sand) {
  const across = [-7, -.5, .5, .7, .9, 1.15, 1.6, 2.2, 3, 3.9, 4.9]
  for (let e = 6; e <= 36; e += 1.05) across.push(e)
  across.push(38, 41, 45, 50, 57, 66, 80, 110)
  const along = [-130, -100, -80, -70]
  for (let z = -62; z <= 80; z += 1.15) along.push(z)
  for (let z = 82.4; z <= 127; z += 2.3) along.push(z)
  along.push(133, 150)
  const heads = reefHeads(), w = across.length, h = along.length
  const position = new Float32Array(w * h * 3), uv = new Float32Array(w * h * 2), weed = new Float32Array(w * h), index = []
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const z = along[j], e = across[i], x = strandAt(z) + e, n = j * w + i
    const ribs = .05 * sin(x * 1.7 + 1.4 * cos(z * .8)) * Math.min(1, max(0, e - 1.5) * .4)
    position.set([x, e < .5 ? level - .3 : bedAt(x, z) + ribs, z], n * 3)
    // Along the bank the grains are measured down the slope, or they would be drawn out into streaks.
    uv.set([(x + (e < .7 ? 0 : Math.min(depthAt(x, z), 2.6)) - 10.5) / 16.12, (44.5 - z) / 79], n * 2)
    let k = 0
    for (const o of heads) {
      const d = hypot(x - o.x, z - o.z) / (o.r * 2.1)
      if (d < 1) k = max(k, 1 - d * d)
    }
    // The belt of old coral along the drop.
    const belt = Math.exp(-(((e - 19.5) / 4.6) ** 2)) * (.35 + .4 * sin(x * .5 + z * .37) * sin(z * .23 + 1))
    weed[n] = Math.min(1, max(k, belt))
    if (i && j) index.push(n - w - 1, n - 1, n - w, n - w, n - 1, n)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(position, 3))
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2))
  geo.setAttribute('weed', new T.BufferAttribute(weed, 1))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const m = submerge(new T.MeshLambertMaterial({ map: sand }), 'bed', { head: 'attribute float weed;varying float vWeed;', bend: 'vWeed=weed;' })
  const before = m.onBeforeCompile
  m.onBeforeCompile = shader => {
    before.call(m, shader)
    shader.fragmentShader = `varying float vWeed;
     float bedHash(vec2 p){return fract(sin(dot(p,vec2(51.23,64.29)))*4392.113);}
     float bedNoise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(bedHash(a),bedHash(a+vec2(1,0)),b.x),mix(bedHash(a+vec2(0,1)),bedHash(a+vec2(1,1)),b.x),b.y);}
     ` + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
     {
      float deep=max(0.,-.56-vSea.y),away=distance(vSea,cameraPosition);
      float grain=bedNoise(vSea.xz*2.1),broad=bedNoise(vSea.xz*.55+7.);
      // Coral sand is whiter than the dry beach.
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.87,.74)*(.93+.14*grain),.8*smoothstep(.1,2.4,deep));
      float rib=sin(vSea.x*5.2+vSea.z*1.1+2.4*sin(vSea.z*.7+broad*4.));
      diffuseColor.rgb*=1.+.055*rib*smoothstep(.4,1.6,deep)*exp(-away*.07);
      float cover=smoothstep(.34,.72,vWeed+.5*(grain-.5)+.42*(broad-.5));
      vec3 rubble=mix(vec3(.30,.25,.17),vec3(.17,.26,.17),broad)*(.75+.6*grain);
      rubble=mix(rubble,vec3(.62,.42,.40),smoothstep(.72,.9,bedNoise(vSea.xz*3.7+3.))*.6);
      diffuseColor.rgb=mix(diffuseColor.rgb,rubble,cover*.82);
     }`)
  }
  const mesh = new T.Mesh(geo, m)
  mesh.receiveShadow = false
  mesh.name = 'seabed'
  root.add(mesh)
  return mesh
}
