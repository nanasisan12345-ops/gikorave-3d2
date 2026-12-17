import { Kit, T } from './art.js'

// The wrist is in the same 192 × 224 drawing space as the rest of the AA pose.
// Profile drawings are mirrored by the avatar mesh, including its children.
export function rainGrip(side, back) {
  const sign = back ? -1 : 1
  return { arm: side || back ? 0 : 6, x:96 + sign * (side ? 63 : 57), y:119, sign }
}

export function holdUmbrella(p, grip, side) {
  const { arm:i, x, y, sign } = grip
  // Keep the elbow below the raised paw, even during the walking arm swing.
  p[i] = side ? 93 : 96 + sign * 28
  p[i+1] = 130
  p[i+2] = 96 + sign * (side ? 34 : 49)
  p[i+3] = 153
  p[i+4] = x
  p[i+5] = y
}

let template
export function rainModel() {
  if (!template) {
    const root = new T.Group(), k = new Kit(root)
    // The origin is inside the drawn paw. Leave the middle of the grip behind
    // the knuckles. All upper parts share the same axis and tilt together.
    k.cyl(0,.566,0,.034,1.018,'#283455',8)
    k.cyl(0,.58,.027,.013,1.01,'#ffda8a',6)
    k.cyl(0,.081,0,.047,.065,'#ffad46',10)
    k.cyl(0,-.094,0,.041,.085,'#ffad46',10)
    const hook = new T.TorusGeometry(.078,.038,8,14,Math.PI)
    k.add(hook,'#ffad46',.078,-.131,0,1,1,1,0,0,Math.PI)
    hook.dispose()
    k.ball(.156,-.13,0,.038,.045,.038,'#ffe1a1')
    k.cyl(0,.98,0,.083,.145,'#243751',10)
    k.cyl(0,1.02,0,.88,.066,'#fff1ce',12,.855)
    k.cyl(0,1.128,0,.878,.18,'#2985a7',12,.634)
    k.cyl(0,1.263,0,.637,.10,'#4eb8c3',12,.21)
    k.cyl(0,1.316,0,.21,.032,'#65cbd0',12,.05)
    k.ball(0,1.355,0,.056,.071,.056,'#ffbc56')
    for (let i=0;i<12;i++) k.group(0,0,0,i*Math.PI/6,()=>{
      k.beam([0,1.337,0],[0,1.218,.638],.015,'#c4efe5')
      k.beam([0,1.218,.638],[0,1.039,.884],.015,'#c4efe5')
      k.ball(0,1.005,.879,.026,.034,.026,'#ffcb6a')
    })
    k.finish()
    template = root.children[0]
    template.castShadow = false
  }
  // Share the geometry. A private material lets the whole prop fade with its owner.
  const mesh = template.clone()
  mesh.material = template.material.clone()
  mesh.material.transparent = true
  return mesh
}

export function attachUmbrella(model, grip, size, sitting, opacity) {
  const x = (grip.x - 96) * size * 1.364 / 192
  const row = 211 + (grip.y - 211 + 17 * sitting) * size
  model.position.set(x, (112 - row) * 1.59 / 224, .055)
  model.scale.set(grip.sign * size, size, size)
  model.rotation.z = grip.sign * .165
  model.material.opacity = opacity
  model.material.depthWrite = opacity > .95
}
