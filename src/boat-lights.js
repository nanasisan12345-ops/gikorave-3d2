// The yachts after dark: bulbs from the bow over the masthead to the stern, sails lit from the
// deck, side lights, and a broken path of light on the water that turns to whoever looks.
import { T } from './art.js'
import { keen, lampString } from './night-light.js'

// Boat coordinates: the bow is at +z, port at +x. The stays are those of the rig (seaside.py).
const line = (a, b, n) => Array.from({ length: n }, (_, i) => a.map((v, k) => v + (b[k] - v) * (i + 1) / (n + 1)))
const top = [0, 6.92, .38], warm = '#ffdf9a'
export const lamps = [
  ...line([0, 6.68, .38], [0, 1.3, 3.44], 9).map(at => ({ at, color: warm, wide: 1.15 })),
  ...line([0, 6.68, .38], [0, 1.5, -3.2], 10).map(at => ({ at, color: warm, wide: 1.15 })),
  { at: top, color: '#fff6dc', wide: 2.6 },
  { at: [.62, 1.5, 2.7], color: '#ff4a3a', wide: 1.5 }, { at: [-.62, 1.5, 2.7], color: '#4dff8e', wide: 1.5 },
  ...[-1, 1].map(s => ({ at: [s * .9, 1.42, -.4], color: '#ffb458', wide: 3 })),
]
const sails = [0xfffae8, 0x148e9e, 0xeca24e]
export function sailCloth(model) {
  const cloth = new Map(sails.map(color => [color, keen(new T.MeshLambertMaterial({ color, flatShading: true }), .85, `
    float up=vTown.y-.75;totalEmissiveRadiance+=diffuseColor.rgb*vec3(.95,.66,.36)*smoothstep(0.,.5,up)*(.13+.62*exp(-max(0.,up)*.42))*keenNight.x;`)]))
  return model.map(p => cloth.has(p.color) ? { ...p, color: cloth.get(p.color) } : p)
}

export function boatLights(scene, boats) {
  const color = new T.Color(), bulb = new T.IcosahedronGeometry(.036, 0), glass = new T.MeshBasicMaterial({ fog: false })
  const path = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40,
    uniforms: { time: { value: 0 }, power: { value: 0 } },
    vertexShader: 'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 at;uniform float time,power;
void main(){
  float far=at.y,x=(at.x-.5+.10*far*sin(far*34.-time*2.1)+.05*sin(far*87.+time*3.1))*2.;
  float band=smoothstep(.22,.8,.5+.5*sin(far*62.-time*1.6+1.7*sin(at.x*8.+time*.7)));
  float a=exp(-x*x*(11.-6.*far))*mix(1.,band,smoothstep(0.,.14,far))*pow(1.-far,1.15)*smoothstep(0.,.03,far);
  gl_FragColor=vec4(vec3(1.,.70,.34)*a*power,1.);
}`,
  })
  const strip = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -.5)
  const paths = boats.map(boat => {
    const n = boat.scale.x, string = lampString(boat, lamps.flatMap(l => l.at), lamps.map(l => l.wide * (n < .85 ? 1.9 : 1)))
    lamps.forEach((l, i) => { color.set(l.color); string.geometry.attributes.color.setXYZ(i, color.r, color.g, color.b) })
    const bulbs = new T.InstancedMesh(bulb, glass, lamps.length - 2), m = new T.Matrix4()
    for (let i = 0; i < bulbs.count; i++) { bulbs.setMatrixAt(i, m.makeTranslation(...lamps[i].at)); bulbs.setColorAt(i, color.set(lamps[i].color)) }
    bulbs.frustumCulled = false
    boat.add(bulbs)
    const mesh = new T.Mesh(strip, path)
    mesh.scale.set(5 * n, 1, 1)
    // The sea is drawn as number two (sky.js) and would cover it.
    mesh.renderOrder = 3
    scene.add(mesh)
    return { mesh, boat, long: 34 * n }
  })
  return (time, strength, viewer) => {
    path.uniforms.time.value = time % 1000
    path.uniforms.power.value = 1.25 * strength
    for (const { mesh, boat, long } of paths) {
      if (!(mesh.visible = strength > .02)) continue
      mesh.position.set(boat.position.x, -.56 + .05, boat.position.z)
      // The far end of the strip points at the viewer.
      mesh.scale.z = Math.min(long, .55 * Math.hypot(boat.position.x - viewer.x, boat.position.z - viewer.z))
      mesh.rotation.y = Math.atan2(boat.position.x - viewer.x, boat.position.z - viewer.z)
    }
  }
}