// Drawn like an animated film: clear lines of ink round everything, light and shade as two flat tones.
// The line is a second skin turned inside out, in the same mesh, so it costs no draw call.
import { T } from './art.js'
import { richGeometry } from './rich.js'

const shapes = new Map()
export function inked(name) {
  if (shapes.has(name)) return shapes.get(name)
  const from = richGeometry(name), { position, normal, color, finish } = from.attributes, n = position.count, geo = new T.BufferGeometry()
  // Corners in one place share one direction, or the line would tear at every edge.
  const sums = new Map(), key = i => [position.getX(i), position.getY(i), position.getZ(i)].map(v => Math.round(v * 4000)).join()
  for (let i = 0; i < n; i++) {
    const k = key(i), s = sums.get(k) ?? sums.set(k, new T.Vector3()).get(k)
    s.x += normal.getX(i); s.y += normal.getY(i); s.z += normal.getZ(i)
  }
  const twice = (a, get) => { const out = new Float32Array(n * 6); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { out[i * 3 + j] = a.getComponent(i, j); out[(n + i) * 3 + j] = get ? get(i, j) : a.getComponent(i, j) } return new T.BufferAttribute(out, 3) }
  for (const s of sums.values()) s.normalize()
  geo.setAttribute('position', twice(position))
  geo.setAttribute('normal', twice(normal, (i, j) => sums.get(key(i)).getComponent(j)))
  geo.setAttribute('color', twice(color))
  geo.setAttribute('finish', twice(finish))
  // What is ink already, shines, or is only painted on (a little glow marks it) gets no line.
  const bare = i => finish.getZ(i) > .01 || Math.max(color.getX(i), color.getY(i), color.getZ(i)) < .035
  const line = new Float32Array(n * 2).fill(1, n), index = [], m = from.index.count
  const lines = []
  for (let i = 0; i < m; i += 3) {
    const [a, b, c] = [0, 1, 2].map(j => from.index.getX(i + j))
    index.push(a, b, c)
    if (!bare(a)) lines.push(n + a, n + c, n + b)
  }
  geo.setAttribute('line', new T.BufferAttribute(line, 1))
  geo.setIndex(new T.BufferAttribute(new Uint32Array([...index, ...lines]), 1))
  shapes.set(name, geo)
  return geo
}

// The light of a scene: `key` where it comes from, `day` and `dusk` the two tones, `spot` one lamp near by.
export const toonLight = () => ({
  key: { value: new T.Vector3(.35, .8, .6) }, day: { value: new T.Color(1, 1, 1) }, dusk: { value: new T.Color(.72, .70, .86) },
  spot: { value: new T.Vector3() }, spotColor: { value: new T.Color(0, 0, 0) }, spotReach: { value: 1 },
})
// `tint` dyes the white fur only: noses, cheeks and buttons keep their colours.
export const toonMaterial = (light, { tint = '#ffffff', thick = .0085, ink = '#3b2830' } = {}) => new T.ShaderMaterial({
  uniforms: { ...light, tint: { value: new T.Color(tint) }, thick: { value: thick }, ink: { value: new T.Color(ink) } },
  vertexShader: `attribute vec3 color;attribute vec3 finish;attribute float line;uniform float thick;uniform vec3 tint;
varying vec3 vN;varying vec3 vAt;varying vec3 vColor;varying float vLine;varying float vGlow;
void main(){
vec3 p=position,n=normal;
vColor=color;vGlow=finish.z;
if(min(color.r,min(color.g,color.b))>.84&&finish.z<.02){
vColor*=tint;
#ifdef USE_INSTANCING_COLOR
vColor*=instanceColor.rgb;
#endif
}
mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
vec4 w=m*vec4(p,1.);
vec3 wn=normalize(mat3(m)*n);
float far=-(viewMatrix*w).z;
w.xyz+=wn*line*thick*clamp(far*.42,.55,2.2);
vN=wn;vAt=w.xyz;vLine=line;
gl_Position=projectionMatrix*viewMatrix*w;
}`,
  fragmentShader: `uniform vec3 key;uniform vec3 day;uniform vec3 dusk;uniform vec3 spot;uniform vec3 spotColor;uniform float spotReach;uniform vec3 ink;
varying vec3 vN;varying vec3 vAt;varying vec3 vColor;varying float vLine;varying float vGlow;
void main(){
vec3 n=normalize(vN);
float s=smoothstep(-.03,.05,dot(n,normalize(key))+.12);
vec3 fall=mix(dusk,day,s);
vec3 to=spot-vAt;float d=length(to)/spotReach;
fall+=spotColor*smoothstep(1.,.35,d)*(.35+.65*smoothstep(-.03,.06,dot(n,to)));
vec3 c=vLine>.5?ink*(.35+.65*day):vColor*mix(fall,vec3(1.),clamp(vGlow,0.,1.));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`,
})
