// The hotel after dark as the hill, the lighthouse and the sea have it: the small lamps of the terraces and
// the garden, which the simple model of the house is too coarse for, and the light that lies on the water.
import { T } from './art.js'
import { lampString } from './night-light.js'
import { cabanas, edge, floor, front, lampPosts, palms, portPoint, round, tower, wayLamps, toHouse } from './hotel-plan.js'

const { PI, cos, sin, hypot } = Math
const warm = '#ffbe7a', pale = '#ffd9a6', cyan = '#74e8ee'

// [u, v, height, colour, how bright, how wide]
export function lamps() {
  const out = []
  for (let f = 2; f <= 5; f++) {
    const line = edge(front[f] - .5, round[f] - .5), y = floor + 3.9 + 3.15 * (f - 2) - .5
    let left = 1.15
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1], [c, d] = line[i], l = hypot(c - a, d - b)
      for (; left < l; left += 2.3) out.push([a + (c - a) * left / l, b + (d - b) * left / l, y, warm, .62, 1])
      left -= l
    }
  }
  for (const [r, y, n] of [[tower.radius + .8, 6.8, 16], [5.5, 14, 14], [5.3, 17.2, 14]]) for (let i = 0; i < n; i++) out.push([r * cos(i * 2 * PI / n), r * sin(i * 2 * PI / n), floor + y, pale, .55, 1.1])
  out.push([0, 0, floor + 22.5, '#ffe6bc', .8, 4])
  for (const { u, v } of lampPosts) out.push([u, v, .6, warm, .8, 1.5])
  for (const { x, z } of wayLamps) { const p = toHouse(x, z); out.push([p.u, p.v, .7, warm, .8, 1.5]) }
  for (const { u, v } of cabanas) out.push([u, v, 2.2, warm, .6, 2.6])
  for (const { u, v } of palms) out.push([u + .5, v, .5, warm, .5, 1.5])
  for (const p of [-3.4, 0, 3.4]) { const [u, v] = portPoint(p, 0); out.push([u, v, 4.2, pale, .55, 2.8]) }
  for (let i = 0; i < 9; i++) out.push([9.8 + i * 2.2, 18.2, .1, cyan, .34, 2.4])
  return out
}

// [u, v, half the width, length, colour]: where on the shore each streak begins.
const streaks = [
  ...[2, 5.2, 8.1, 11.4, 14.2, 17.5, 20.6, 23.8, 26.7, 29.6].map((u, i) => [u, 21.8, .7 + .5 * (i * 7 % 5) / 4, 34 + 22 * (i * 3 % 7) / 6, i % 3 ? '#ff9a3c' : '#ffb45e']),
  [0, 21.6, 1.5, 62, '#ffae58'], [12.5, 22, 2.3, 24, '#35c3cc'], [22, 22, 2.3, 24, '#35c3cc'],
]
function onTheWater(own) {
  const at = [], way = [], reach = [], paint = [], index = [], color = new T.Color()
  for (const [u, v, w, long, c] of streaks) {
    const i = at.length / 3
    for (const [s, e] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { at.push(u, -.42, -v); way.push(s, e); reach.push(w, long); paint.push(...color.set(c).convertLinearToSRGB().toArray()) }
    index.push(i, i + 2, i + 1, i, i + 3, i + 2)
  }
  const geo = new T.BufferGeometry()
  for (const [n, list, k] of [['position', at, 3], ['way', way, 2], ['reach', reach, 2], ['paint', paint, 3]]) geo.setAttribute(n, new T.Float32BufferAttribute(list, k))
  geo.setIndex(index)
  const mesh = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: own, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    // They run towards whoever looks, as lights on moving water do, and end well before the feet.
    vertexShader: `attribute vec2 way,reach;attribute vec3 paint;varying vec2 w;varying vec3 c;varying float far;
    void main(){w=way;c=paint;vec3 p=(modelMatrix*vec4(position,1.)).xyz;vec2 to=cameraPosition.xz-p.xz;float d=length(to);to/=d;
      far=way.y*min(reach.y,d*.7);p.xz+=to*far+vec2(-to.y,to.x)*way.x*reach.x*(1.+way.y*.6);c*=smoothstep(14.,40.,d)*(1.-smoothstep(.12,.42,(cameraPosition.y-p.y)/d)); // seen from above the water shows its own depth
      
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float time,evening;varying vec2 w;varying vec3 c;varying float far;
    void main(){float a=(1.-w.x*w.x)*(1.-w.y)*(1.-w.y)*smoothstep(0.,.06,w.y+.03);
      a*=.50+.34*sin(far*3.1-time*1.6+c.b*11.+w.x*1.7)*sin(far*.83+time*.7+c.g*5.)+.16*sin(far*6.3+time*2.3-w.x*3.);
      gl_FragColor=vec4(c*a*.95*evening,1.);}`,
  }))
  mesh.name = 'hotel-streaks'
  mesh.frustumCulled = false
  mesh.renderOrder = 3 // after the sea, which is drawn with the see-through things
  return mesh
}

export function hotelNight(root, own) {
  const far = new T.Group(), list = lamps(), string = lampString(far, list.flatMap(([u, v, y]) => [u, y, -v]), list.map(l => l[5])), color = new T.Color()
  list.forEach(([, , , c, k], i) => string.geometry.attributes.color.setXYZ(i, ...color.set(c).multiplyScalar(k).toArray()))
  const water = onTheWater(own)
  far.name = 'hotel-lamps'
  root.add(far, water)
  return {
    water,
    // by: the eye is near enough for the house as it is, which has these lamps itself.
    tick(by, evening) { far.visible = !by; water.visible = evening > .02 && !water.userData.gone },
  }
}
