// Rooms whose light was worked out in Blender (tools/blender/litroom.py). Every corner brings the
// light of the lamps (rgb) and of the screen (a); here they are only added up, so any number of
// lamps costs nothing. Surfaces with a roughness of one wear the cloth of the room.
import { T, canvas } from './art.js'
import { surroundings, richGeometry } from './rich.js'

const reach = 2 // as in litroom.py
let grain
const speckle = () => {
  if (grain) return grain
  grain = canvas(128, 128, (c, w, h) => {
    c.fillStyle = '#808080'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 2600; i++) { const v = (i * 7919) % 97 / 97; c.fillStyle = `rgba(${v > .5 ? '255,255,255' : '0,0,0'},${.05 + .1 * Math.abs(v - .5)})`; c.fillRect((i * 41.3) % w, (i * 67.7 + i * i * .013) % h, 1 + i % 3, 1 + i % 2) }
  }, true)
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  return grain
}
// `cloth`: a texture laid out over the floor, one repeat for `span` metres. `house` and `screen` are the
// levels of the two kinds of light; `tint` is the colour of the picture that is running.
export function litMaterial({ cloth, span = 1.6, gloss = 1, house, screen, tint, shine = 1, bright = 1.5, fill = [.05, .045, .05], side = T.FrontSide, round = false } = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, envMap: surroundings(), envMapIntensity: shine, metalness: 1, roughness: 1, fog: false, side })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { house, screenLight: screen, tint, grain: { value: speckle() }, cloth: { value: cloth ?? speckle() }, span: { value: 1 / span }, gloss: { value: gloss } })
    s.vertexShader = 'attribute vec3 finish;attribute vec4 light;varying vec3 vFinish;varying vec4 vLight;varying vec3 vAt;varying vec3 vWay;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vFinish=finish;vLight=light*light*${reach.toFixed(1)};vAt=position;vWay=normal;`)
    s.fragmentShader = 'varying vec3 vFinish;varying vec4 vLight;varying vec3 vAt;varying vec3 vWay;uniform float house;uniform float screenLight;uniform vec3 tint;uniform sampler2D grain;uniform sampler2D cloth;uniform float span;uniform float gloss;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 a=abs(vWay);vec2 q=a.y>a.x&&a.y>a.z?vAt.xz:a.x>a.z?vAt.zy:vAt.xy;
${cloth ? 'if(vFinish.y>.99)diffuseColor.rgb=texture2D(cloth,vAt.xz*span).rgb;else ' : ''}diffuseColor.rgb*=.8+.4*texture2D(grain,q*1.7).r;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vFinish.y>.99?gloss:vFinish.y;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFinish.x;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor*vFinish.z*(.12+.88*house);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
vec3 falls=(vLight.rgb*${bright.toFixed(2)}+vec3(${fill.join()}))*house+tint*(vLight.a*screenLight);
${round ? 'falls*=.34+.46*max(0.,normal.y)+.40*max(0.,normal.z); // no light was measured for things that move\n' : ''}reflectedLight.directDiffuse=reflectedLight.directSpecular=vec3(0.); // the sun outside has no say here
reflectedLight.indirectDiffuse=diffuseColor.rgb*(1.-metalnessFactor)*falls;
reflectedLight.indirectSpecular*=(.12+1.5*dot(falls,vec3(.3,.5,.2)));`)
  }
  m.customProgramCacheKey = () => 'lit' + [!!cloth, bright, fill, round]
  return m
}
export const lit = (name, material) => {
  const mesh = new T.Mesh(richGeometry(name), material)
  if (!mesh.geometry.attributes.light) mesh.geometry.setAttribute('light', new T.BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count * 4).fill(.6), 4))
  mesh.name = name
  return mesh
}
