import { mast } from './studio.js'
import { trial, studyFountain } from './studies.js'
import { plazaLampX, shoreBenches } from './town.js'
import { square } from './landmarks.js'
import { T, rand, TAU, half, tiled, label, flat, worldPlane, canvas } from './art.js'
import { bench, tree, board, lamp, rail, pot, wood, iron, stone, brass, cream, strand } from './props.js'
import { office, house } from './houses.js'
function fountain(k, g, scene) {
  // The outermost stone reaches 2.60 m. Allow for the width of a walking sprite.
  g.round(0, -14, 2.78, 0.79)
  g.block(0, -14, 0.94, 0.94, 3.32)
  g.overhead(0, -14, 2.1, 2.1, 0.49, 1.31)
  const spin = new T.Group()
  scene.add(spin)
  spin.position.set(0, 0, -14)
  let ripple
  k.group(0, 0, -14, 0, () => {
    k.shade(0, 0.005, 0, 9)
    if (trial === 'fountain') {
      ripple = studyFountain(k)
      return
    }
    for (let i = 0; i < 48; i++)
      k.group(0, 0, 0, (TAU * i) / 48, () => {
        k.box(0, 0.034, 3.91, 0.49, 0.04, 0.51, i % 2 ? '#fbc68b' : '#b07b67')
        k.box(0, 0.024, 3.44, 0.43, 0.047, 0.125, cream)
        k.box(0, 0.129, 2.39, 0.308, 0.2, 0.42, '#d3b193')
        k.box(0, 0.428, 2.12, 0.279, 0.48, 0.36, i % 3 ? '#688496' : '#667689')
        k.box(0, 0.704, 2.16, 0.284, 0.155, 0.49, '#ffe0b3')
      })
    for (let r of [2.3, 2.04, 1.85]) k.cyl(0, 0.275, 0, r, 0.25, '#ead4ad', 48)
    k.cyl(0, 0.585, 0, 2.06, 0.061, '!#36bada', 48)
    k.cyl(0, 0.854, 0, 0.58, 0.58, '#4786a8', 16, 0.34)
    k.cyl(0, 1.33, 0, 0.286, 0.738, cream, 16, 0.22)
    for (const [y, r] of [
      [1.49, 1.05],
      [2.38, 0.56],
    ]) {
      k.cyl(0, y, 0, 0.29, 0.36, '#be9366', 24, r)
      k.cyl(0, y + 0.21, 0, r, 0.12, cream, 32)
      k.cyl(0, y + 0.288, 0, r * 0.94, 0.047, '!#70efff', 32)
      k.cyl(0, y + 0.54, 0, 0.148, 0.57, brass, 14, 0.09)
    }
    k.ball(0, 3.09, 0, 0.19, 0.19, 0.19, '!#fff3ba', 1)
    k.glow(0, 3.11, 0, 2.2)
    k.glow(0, 0.98, 0, 5, 0x54ecff, 0.64)
    k.light(0, 0.05, 0, 9, 9, 0x5cdfff, 0.72)
  })
  const jets = fountainJets(spin)
  // Small broken reflections, confined to the basin. Share one draw call.
  const glints = new T.InstancedMesh(new T.PlaneGeometry(1,1),
    flat(0xffe4a2,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),36)
  const streak = new T.Object3D()
  spin.add(glints)
  const rings=new T.InstancedMesh(new T.RingGeometry(.81,1,18,1,.21,5.22),
    flat('#e6fbff',{transparent:true,opacity:.63,depthWrite:false}),24)
  rings.frustumCulled=false
  spin.add(rings)
  const drops = new Float32Array(3 * 170)
  const mesh = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#e3fcff', size: 0.052 }))
  mesh.geometry.setAttribute('position', new T.BufferAttribute(drops, 3))
  spin.add(mesh)
  return (t, season, night) => {
    if (ripple) {
      spin.visible = ripple(t, night)
      if (!spin.visible) return
    }
    jets(t, season)
    for(let i=0;i<24;i++){
      const a=Math.floor(i/2)*TAU/12
      const p=(t*1.28+i*.5+Math.sin(a*7)+1)%1,r=.04+.21*p
      streak.position.set(Math.sin(a)*1.78,.624,Math.cos(a)*1.78)
      streak.rotation.set(-half,a+p,0,'YXZ')
      streak.scale.set(r,r*.82,1)
      streak.updateMatrix()
      rings.setMatrixAt(i,streak.matrix)
    }
    rings.instanceMatrix.needsUpdate=true
    glints.visible=true
    if(glints.visible){
      glints.material.opacity=.23+.28*night
      glints.material.color.set({春:0xffb4cd,夏:0xa8ffff,秋:0xffb262,冬:0xffedbe}[season]??0xffedbe)
      for(let i=0;i<glints.count;i++){
        const a=(i%6)*TAU/6+.22, phase=t*2.7+i*8.5
        const r=.83+.181*Math.floor(i/6)+.076*Math.sin(phase)
        streak.position.set(Math.sin(a)*r,.623,Math.cos(a)*r)
        streak.rotation.set(-half,a,0,'YXZ')
        streak.scale.set(.22+.14*Math.cos(phase),.035,1)
        streak.updateMatrix()
        glints.setMatrixAt(i,streak.matrix)
      }
      glints.instanceMatrix.needsUpdate=true
    }
    for (let i = 0; i < drops.length; i += 3) {
      const a = i * 2.41,
        f = (t * 1.13 + i * 0.843) % 1,
        r = 1.78 + f * 0.23
      drops[i] = Math.sin(a) * r
      drops[i + 1] = 0.605 + f * (1 - f) * (0.39 + (i % 7) * 0.15)
      drops[i + 2] = Math.cos(a) * r
    }
    mesh.geometry.attributes.position.needsUpdate = true
  }
}
import { streetscape, evening } from './streetscape.js'
import {aroundGate,upper} from './metro.js'
export function town(k, g, scene) {
  const plaza = worldPlane(scene, 46, 32, tiled('brick', 9.8, 6.85), -13, 0, -16)
  const floors=[plaza]
  aroundGate(-13,22.5,46,45,(x,z,w,d)=>floors.push(worldPlane(scene,w,d,tiled('stone',w/5,d/5),x,0,z)))
  aroundGate(-15,6.5,50,81,(x,z,w,d)=>{
    // Leave the full concourse width clear under the pavement at the stair.
    const slab=(l,r,h)=>k.box((l+r)/2,-.02-h/2,z,r-l,h,d,'#716163')
    const l=x-w/2,r=x+w/2
    const a=Math.max(l,upper.x-6.2),b=Math.min(r,upper.x+6.2)
    if(a>=b || z>upper.z)return slab(l,r,1.17)
    if(l<a)slab(l,a,1.17)
    slab(a,b,.13)
    if(r>b)slab(b,r,1.17)
  })
  for (let s of [-1, 1]) {
    k.ground(s * 4.3, 0.009, 22.5, 3.52, 45, tiled('brick', 0.75, 9.64))
    for (let j = 0; j < 45; j++)
      if (j < 19 || j > 26) k.box(s * 2.59, 0.044, j + 0.5, 0.19, 0.088, 0.98, '#c8b7a3')
    for (let j of [0, 1, 2, 3, 6, 7, 8]) k.box(s * 2.19, 0.014, 2.9 + j * 4.51, 0.068, 0.014, 2.8, '#f2dca8')
  }
  k.ground(0, 0.023, 1.35, 4.08, 1.17, label('止 ま れ', '#e4d5b5', 'transparent'))
  k.box(0, 0.02, 0.46, 4.1, 0.012, 0.094, '#ffe0b1')
  for (const z of [4, 14, 30, 39]) {
    k.cyl(1.28, 0.026, z, 0.45, 0.024, iron, 32)
    k.cyl(1.28, 0.043, z, 0.381, 0.02, '#666975', 32)
    for (let j = -2; j <= 2; j++) k.box(1.28, 0.056, z + j * 0.114, 0.54, 0.012, 0.031, iron)
  }
  office(k, g)
  house(k, g, -8.63, 14.87, 10.67, half, '月見堂', 1, 2)
  house(k, g, 9.16, 10.01, 7.6, -half, 'ラムネ', 1, 2)
  house(k, g, 9.16, 16.96, 5.93, -half, '海風荘', 0, 2)
  streetscape(k, g)
  for (const [x, z, s, pink, crown, species] of [
    [-6.42, -0.14, 0.92, 1, 0.69, 'sakura-a'],
    [6.7, -2.3, 0.92, 0, 0.69, 'kunugi'],
    [-7.48, 21.42, 0.96, 0, 0.59, 'ichou'],
    [7.51, 21.44, 0.92, 1, 0.59, 'sakura-b'],
    [-11.7, -22.04, 0.98, 0, 0.69, 'pine'],
    [-4.21, -23.68, 0.91, 1, 0.55, 'sakura-b'],
    [6.86, -23.26, 0.97, 0, 0.69, 'cedar'],
    [8.74, -26.36, 0.93, 1, 0.69, 'sakura-a'],
    [8.21, -6.1, 1.03, 0, 0.69, 'keyaki'],
    [-10.1, -0.2, 1, 1, 0.69, 'sakura-b'],
    [-19.04, -23.26, 0.96, 0, 0.69, 'momiji'],
  ]) {
    k.cyl(x, 0.184, z, 0.84, 0.38, '#aa8d78', 12)
    k.cyl(x, 0.398, z, 0.9, 0.123, cream, 12)
    k.cyl(x, 0.465, z, 0.774, 0.03, '#415e40', 12)
    g.round(x, z, 0.9, 0.5)
    tree(k, g, x, 0.48, z, s, pink, crown, species)
  }
  const { north, south } = plazaLampX
  const rampLamps = [
    [north, -20.66, shoreBenches.north - 1.55],
    [south, -7.34, shoreBenches.south + 1.55],
  ]
  for (const [x, z] of [
    [-4.44, 1.08],
    [4.75, 12.64],
    [-3.56, 16.55],
    [5.12, 6.28],
    [-south, -7.34],
    [south, -7.34],
    [north, -20.66],
    [-north, -20.66],
    [-11.4, -9.9],
    [-11.4, -18.1],
  ])
    lamp(k, g, x, 0, z)
  for (const [x, z, a] of [
    [-3.62, -21.82, 0],
    [3.62, -21.82, 0],
    [shoreBenches.x, shoreBenches.north, half],
    [shoreBenches.x, shoreBenches.south, half],
    [-8.45, -6.39, Math.PI],
    [4.66, 14.54, -half],
    [-12.25, -7.12, Math.PI],
    [-9.22, -18.05, half],
  ])
    bench(k, g, x, 0, z, a)
  board(k, g, 4.73, 0, 0.58, -1.22, ['↑ 高台の階段', '海岸は左へ'])
  board(k, g, 5.44, 0, -10.68, -0.53, ['海 岸  →', '← 西の商店街'])
  board(k, g, -4.15, 0, -3.28, 0.39, ['← Neon Club', '開発局通り ↓'])
  for (let z of [8.4, 12.94, 18.2, 32, 38]) strand(k, -5.95, 5.36, z, 6.46, 5.62, z - 1.79, 1.14, 16)
  // The single-storey office is lower than its neighbours, so it carries a short pole.
  k.cyl(-5.95, 4.62, 8.4, 0.05, 1.6, iron, 8)
  // Frame the shortcut instead of hanging bulbs across the walking camera.
  for (const [x, z, end] of rampLamps) {
    lamp(k, g, 9.44, 0, end)
    strand(k, x, 3.09, z, 9.44, 3.09, end, 0.3, 5)
  }
  // Frame the stage with two strings between the plaza lamps, leaving the sightline clear.
  for (const s of [-1, 1]) strand(k, s < 0 ? -north : -south, 3.09, -14 + s * 6.66, -11.4, 3.09, -14 + s * 4.1, 0.42, 7)
  // Raised planting beds divide the town from the lower shore.
  for (const [start, end] of [
    [-32, -17.3],
    [-10.7, 0.04],
    [6.24, 19.7],
    [26.3, 42],
  ]) {
    const z = (start + end) / 2,
      d = end - start
    g.block(12,z,3.86,d-.08,1.47,-.57)
    k.box(11.97, -0.25, z, 3.95, 1.53, d, stone)
    k.box(11.97, 0.57, z, 4.04, 0.16, d - 0.05, cream)
    for (let j = 0; j < d * 3; j++)
      k.ball(
        10.73 + rand() * 2.43,
        0.792,
        z + (rand() - 0.5) * (d - 1.38),
        0.74,
        0.48,
        0.65,
        j % 2 ? '#337454' : '#528c55',
      )
  }
  // The last bed runs on to the end of the south alley.
  g.block(12, 43.5, 3.86, 3, 1.47, -.57)
  k.box(11.97, -.25, 43.5, 3.95, 1.53, 3, stone)
  k.box(11.97, .57, 43.5, 4.04, .16, 3, cream)
  for (let j = 0; j < 9; j++) k.ball(10.9 + .28 * (j * 5 % 8), .792, 42.4 + .31 * j, .74, .48, .65, j % 2 ? '#337454' : '#528c55')
  for (const s of [-1, 1]) {
    k.box(9.5, -.17, 3.25 + s * 2.59, 9, .26, .99, stone)
    k.box(9.5, -0.56, 3.25 + s * 2.44, 9, 1, 1, stone)
  }
  const water = fountain(k, g, scene),
    wind = evening(scene),
    townClock = square(k, g),
    beacon = mast(k)
  return {
    floors, clockFace:townClock.face,
    tick: (t, seconds, climate, night) => {
      water(t, climate.season, night)
      beacon(t)
      townClock.update(seconds, climate.season)
      wind(t, climate)
    },
  }
}

// Both tiers share one draw call. The endpoints remain pinned to the nozzle
// and basin. Vary the head of water around the ring, keeping a ballistic arc.
function fountainJets(group) {
  const points = [],
    flow = [],
    indices = []
  for (const [count, from, to, y0, y1, rise] of [
    [12, 0.15, 1.78, 1.79, 0.616, 0.8],
    [8, 0.1, 0.878, 2.707, 1.778, 0.51],
  ]) {
    for (let j = 0; j < count; j++) {
      const angle = (j * TAU) / count,
        s = Math.sin(angle),
        c = Math.cos(angle)
      for (let i = 0; i <= 24; i++) {
        const f = i / 24,
          r = from + (to - from) * f,
          y = y0 + (y1 - y0) * f
        const slope = (y1 - y0 + 4 * rise * (1 - 2 * f)) / (to - from)
        const normal = 1 / Math.hypot(1, slope)
        for (let a = 0; a < 5; a++) {
          const v = (TAU * a) / 5,
            width = .032 + .013 * normal + .005*Math.sin(f*31+angle)
          const along = Math.sin(v) * width * normal,
            across = Math.cos(v) * width
          const n = points.length / 3
          points.push(s * (r - along * slope) + c * across, y + along, c * (r - along * slope) - s * across)
          flow.push(f, 4 * rise * f * (1 - f), angle * 2)
          if (i > 0) {
            const next = n + (a === 4 ? -4 : 1)
            indices.push(n - 5, next - 5, n, n, next - 5, next)
          }
        }
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setAttribute('flow', new T.Float32BufferAttribute(flow, 3))
  geometry.setIndex(indices)
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 1.8, 0), 2.6)
  const clock = { value: 0 }
  const material = flat(0xffffff, { side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.jetTime = clock
    shader.vertexShader =
      'uniform float jetTime;attribute vec3 flow;varying float shine;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
 #include <begin_vertex>
 float phase=jetTime*1.1+flow.z;
 transformed.y+=flow.y*(1.+.31*sin(phase)+.1*cos(jetTime*2.2));
 shine=pow(.5+.5*sin(42.*flow.x-jetTime*29.+flow.z),4.);
 `,
      )
    shader.fragmentShader =
      'varying float shine;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 outgoingLight=mix(outgoingLight,vec3(.94,1.,1.),shine*.95);
 #include <opaque_fragment>`,
      )
  }
  const color = { 春: 0x63e1ff, 夏: 0x35ffe2, 秋: 0xffbb66, 冬: 0xb3cdff }
  group.add(new T.Mesh(geometry, material))
  return (time, season) => {
    clock.value = time
    material.color.set(color[season])
  }
}
