// The town in its New Year dress: pines beside the doors, straw rings above them, rice cakes in the plaza.
// The shapes come from tools/blender/new_year.py. Outside the season nothing of it is unpacked or drawn.
import { T, lampTex, shadowMat } from './art.js'
import { richGeometry, richMaterial } from './rich.js'
import { townLit } from './night-light.js'
import { outdoors } from './bicycle-model.js'
import { height } from './town.js'
import { blocks, cakes, isNewYear, layout } from './new-year-plan.js'

const pick = 2            // so many of each kind show every needle, and only from close by
const fine = { pine: 6.5, ring: 5 }, reach = { pine: 60, ring: 38 }

// The lamps on the cloth throw warm light up on the front of the cakes.
function footlit(material, power) {
  const prepare = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-foot'
  material.onBeforeCompile = (shader, renderer) => {
    prepare(shader, renderer)
    shader.uniforms.footlight = power
    shader.fragmentShader = 'uniform float footlight;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `vec3 facing=inverseTransformDirection(normal,viewMatrix);
      outgoingLight+=vColor.rgb*vec3(1.,.70,.40)*footlight*(.16+.84*clamp(.12+facing.z*.85-facing.y*.12,0.,1.));
      #include <opaque_fragment>`)
  }
  return material
}

function dress(world, outside) {
  const root = new T.Group(), { rings, pines } = layout(world.doors)
  const metal = townLit(richMaterial({ fog: true, envMap: outdoors(), envMapIntensity: .55 }))
  const many = (geometry, material, count) => {
    const mesh = new T.InstancedMesh(geometry, material, count)
    mesh.frustumCulled = false
    mesh.receiveShadow = material === metal
    mesh.count = 0
    root.add(mesh)
    return mesh
  }
  const shade = new T.PlaneGeometry(.95, .95).rotateX(-Math.PI / 2)
  const kinds = [['pine', pines.map(p => ({ ...p, y: height(p.x, p.z) })), .62, .6], ['ring', rings, -.08, .3]].map(([name, list, middle, radius]) => ({
    name, radius, near: many(richGeometry('ny-' + name), metal, pick), low: many(richGeometry('ny-' + name + '-low'), metal, list.length), ground: name === 'pine' && many(shade, shadowMat, list.length),
    list: list.map(p => ({ at: new T.Matrix4().makeRotationY(p.yaw + (p.turn ?? 0)).setPosition(p.x, p.y, p.z), flat: new T.Matrix4().makeTranslation(p.x, p.y + .03, p.z), middle: new T.Vector3(p.x, p.y + middle, p.z) })),
  }))
  const power = { value: 0 }, white = footlit(townLit(richMaterial({ fog: true, envMap: outdoors(), envMapIntensity: .45 })), power)
  const mochi = new T.Mesh(richGeometry('ny-mochi'), white), y = height(cakes.x, cakes.z)
  mochi.position.set(cakes.x, y, cakes.z)
  mochi.rotation.y = cakes.yaw
  mochi.castShadow = mochi.receiveShadow = true
  // Two small lamps on the red cloth keep the cakes in sight after dark.
  const warm = more => ({ map: lampTex, color: 0xffd9a4, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, ...more })
  const pool = new T.Mesh(new T.PlaneGeometry(9.5, 8.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial(warm()))
  pool.position.set(cakes.x, y + .045, cakes.z)
  root.add(mochi, pool)
  root.traverse(o => { o.name ||= 'new-year' })
  outside.add(root)
  const view = new T.Frustum(), both = new T.Matrix4(), ball = new T.Sphere()
  return {
    root, blocks: blocks(pines),
    draw(lens, night) {
      metal.userData.glow.value = .3 + .7 * night
      white.userData.glow.value = .3 + .7 * night
      power.value = .5 * night
      pool.material.opacity = .8 * night
      pool.visible = night > .02
      view.setFromProjectionMatrix(both.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse))
      for (const k of kinds) {
        const seen = []
        for (const p of k.list) {
          const d = p.middle.distanceTo(lens.position)
          if (d > reach[k.name]) continue
          ball.center.copy(p.middle)
          ball.radius = k.radius
          if (view.intersectsSphere(ball)) seen.push({ p, d })
        }
        const close = new Set(seen.filter(s => s.d < fine[k.name]).sort((a, b) => a.d - b.d).slice(0, pick))
        let n = 0, m = 0
        for (const s of seen) {
          if (close.has(s)) k.near.setMatrixAt(m++, s.p.at)
          else k.low.setMatrixAt(n++, s.p.at)
        }
        k.near.count = m
        k.low.count = n
        k.near.instanceMatrix.needsUpdate = k.low.instanceMatrix.needsUpdate = true
        if (k.ground) {
          seen.forEach((s, i) => k.ground.setMatrixAt(i, s.p.flat))
          k.ground.count = seen.length
          k.ground.instanceMatrix.needsUpdate = true
        }
      }
    },
  }
}

export function newYear(world, outside) {
  let set, up = false, waiting = [], standing = [], last
  // The ways of a tap are laid out once; after a change they have to be found again.
  const solid = b => {
    const from = world.solids.length
    if (b.r) world.round(b.x, b.z, b.r, b.h)
    else world.block(b.x, b.z, b.w, b.d, b.h)
    standing.push(...world.solids.slice(from))
    world.grid = undefined
  }
  const clear = () => {
    for (const list of [world.solids, world.sight, world.camera]) for (const b of standing) {
      const i = list.indexOf(b)
      if (i >= 0) list.splice(i, 1)
    }
    standing = []
    waiting = []
    world.grid = undefined
  }
  return {
    get up() { return up },
    tick(now, { lens, night, player, shown }) {
      const second = Math.floor(now / 1000)
      if (second !== last) {
        last = second
        const due = isNewYear(now)
        if (due !== up) {
          up = due
          if (up) waiting = (set ??= dress(world, outside)).blocks.slice()
          else clear()
          set.root.visible = up
        }
        // Whoever stands on the spot at midnight is not shut in: it turns solid once they have stepped aside.
        if (waiting.length) waiting = waiting.filter(b => {
          const w = b.r ?? b.w / 2, d = b.r ?? b.d / 2
          if (Math.abs(player.x - b.x) < w + .45 && Math.abs(player.z - b.z) < d + .45) return true
          solid(b)
        })
      }
      if (up && shown) set.draw(lens, night)
    },
  }
}