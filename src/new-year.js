// The town in its New Year dress: pines beside the doors, straw rings above them, rice cakes in the plaza.
// The shapes come from tools/blender/new_year.py. Outside the season nothing of it is unpacked or drawn.
import { T, canvas, lampTex, shadowMat } from './art.js'
import { hold } from './lean.js'
import { richGeometry, richMaterial } from './rich.js'
import { townLit } from './night-light.js'
import { outdoors } from './bicycle-model.js'
import { height } from './town.js'
import { blocks, cakes, isNewYear, layout, nameOf, tablet, yearOf } from './new-year-plan.js'
import { paintTablet, pictureOf, size, tablet as board } from './ema-art.js'

const lift = .08          // the stones under the tablet
const pick = 2            // so many of each kind show every needle, and only from close by
const fine = { pine: 6.5, ring: 5 }, reach = { pine: 60, ring: 38 }

// The lamps of the tablet: two fans of warm light that rise over the picture.
function uplit(material, power) {
  material.onBeforeCompile = shader => {
    shader.uniforms.lamps = power
    shader.fragmentShader = 'uniform float lamps;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `float fan=0.;
      for(int i=0;i<2;i++){vec2 from=vec2((vMapUv.x-(i==0?.3:.7))*2.5,vMapUv.y*1.62+.30);float side=from.x/(from.y*.70+.10);fan+=exp(-side*side)*(.14+1.35*exp(-from.y*1.25));}
      outgoingLight+=diffuseColor.rgb*vec3(1.,.76,.47)*lamps*(.10+fan);
      #include <opaque_fragment>`)
  }
  return material
}

// Sawn timber: rings, fibres and drying cracks run through the solid piece, so faces and cut ends belong together.
// The roughness given in Blender names the way the grain runs.
function grained(material) {
  const prepare = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-grain'
  material.onBeforeCompile = (shader, renderer) => {
    prepare(shader, renderer)
    shader.vertexShader = 'varying vec3 vPlace;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace=position;')
    shader.fragmentShader = `varying vec3 vPlace;
      float speck(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      float cloud(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(speck(i),speck(i+vec3(1,0,0)),f.x),mix(speck(i+vec3(0,1,0)),speck(i+vec3(1,1,0)),f.x),f.y),mix(mix(speck(i+vec3(0,0,1)),speck(i+vec3(1,0,1)),f.x),mix(speck(i+vec3(0,1,1)),speck(i+vec3(1,1,1)),f.x),f.y),f.z);}
      ` + shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      float relief=0.,dull=0.,way=floor((vFinish.y-.59)/.04);
      if(vFinish.x<.1&&vFinish.z<.1&&way>-.5&&way<3.5){
        vec3 p=vPlace,q=way<.5?p:way<1.5?p.zxy:way<2.5?p.yzx:vec3(.952*abs(p.x)-.305*p.y,.305*abs(p.x)+.952*p.y,p.z);
        q.x+=7.*way;
        float bend=cloud(vec3(q.x*1.7,q.yz*5.)),far=length(fwidth(q.yz));
        float ring=fract(length(q.yz-vec2(.17,-.23)+(bend-.5)*.035)*46.+bend*1.6);
        float late=smoothstep(.25,.90,ring)*(1.-smoothstep(.92,1.,ring))*(1.-smoothstep(.006,.022,far));
        float fibre=(cloud(vec3(q.x*11.,q.yz*330.))-.5)*(1.-smoothstep(.0012,.0045,far));
        vec3 cut=normalize(cross(dFdx(q),dFdy(q))+1e-12);
        float streak=cloud(vec3(q.x*2.3,q.yz*62.))-.5;
        float crack=smoothstep(.80,.88,cloud(vec3(q.x*1.9+3.,q.yz*38.)))*(1.-smoothstep(.003,.012,far))*(1.-smoothstep(.5,.8,abs(cut.x)));
        diffuseColor.rgb*=(1.10-.36*late+.34*fibre+.34*streak)*(1.-.62*crack)*mix(.66,1.,smoothstep(0.,.20,p.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,.93,.78),late*.7);
        relief=(-.35*late+.8*fibre+.4*streak-1.6*crack)*.0011;
        dull=.10*fibre-.10*late;
      }`)
      .replace('float roughnessFactor=vFinish.y;', 'float roughnessFactor=clamp(vFinish.y+dull,.05,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 stepX=dFdx(-vViewPosition),stepY=dFdy(-vViewPosition),sideA=cross(stepY,normal),sideB=cross(normal,stepX);
      float span=dot(stepX,sideA);
      if(abs(span)>1e-12)normal=normalize(abs(span)*normal-sign(span)*(dFdx(relief)*sideA+dFdy(relief)*sideB));`)
  }
  return material
}

// The lamps on the ground throw warm light up on whatever looks towards them.
function footlit(material, power, toward = new T.Vector3(0, 0, 1)) {
  const prepare = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-foot' + toward.toArray().map(v => v.toFixed(2))
  material.onBeforeCompile = (shader, renderer) => {
    prepare(shader, renderer)
    shader.uniforms.footlight = power
    shader.uniforms.toward = { value: toward }
    shader.fragmentShader = 'uniform float footlight;uniform vec3 toward;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `vec3 facing=inverseTransformDirection(normal,viewMatrix);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.70,.40)*footlight*(.16+.84*clamp(.12+dot(facing,toward)*.85-facing.y*.12,0.,1.));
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
  // The votive tablet: a board from Blender, and the picture of the year on its face.
  const ema = new T.Group(), shape = new T.Shape([[-board.wide / 2, 0], [board.wide / 2, 0], [board.wide / 2, board.eave], [0, board.tall], [-board.wide / 2, board.eave]].map(p => new T.Vector2(...p)))
  const face = new T.ShapeGeometry(shape), { position, uv } = face.attributes
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / board.wide + .5, position.getY(i) / board.tall)
  const picture = new T.Mesh(face, uplit(new T.MeshLambertMaterial(), power)), timber = footlit(townLit(grained(richMaterial({ fog: true, envMap: outdoors(), envMapIntensity: .55 }))), power, new T.Vector3(Math.sin(tablet.yaw), 0, Math.cos(tablet.yaw)))
  const frame = new T.Mesh(richGeometry('ny-ema'), timber)
  picture.position.set(0, .20, .054)
  frame.castShadow = frame.receiveShadow = picture.receiveShadow = true
  const under = new T.Mesh(new T.PlaneGeometry(3.6, 1.7).rotateX(-Math.PI / 2), shadowMat)
  under.position.y = .025 - lift
  const spill = new T.Mesh(new T.PlaneGeometry(4.6, 3.4).rotateX(-Math.PI / 2), pool.material)
  spill.position.set(0, .04 - lift, .75)
  ema.add(frame, picture, under, spill)
  ema.position.set(tablet.x, height(tablet.x, tablet.z) + lift, tablet.z)
  ema.rotation.y = tablet.yaw
  root.add(ema)
  root.traverse(o => { o.name ||= 'new-year' })
  outside.add(root)
  const view = new T.Frustum(), both = new T.Matrix4(), ball = new T.Sphere()
  return {
    root, blocks: blocks(pines),
    paint(year) {
      if (picture.userData.year === year) return
      const name = nameOf(year)
      let sheet
      const map = hold(canvas(...size, c => paintTablet(sheet = c, name), true))
      // The painting follows as soon as it is unpacked.
      pictureOf(name.animal)?.then(art => {
        if (picture.userData.year !== year) return
        paintTablet(sheet, name, art)
        map.needsUpdate = true
      })
      picture.material.map?.dispose()
      picture.material.map = map
      picture.material.needsUpdate = true
      picture.userData.year = year
    },
    draw(lens, night) {
      metal.userData.glow.value = .3 + .7 * night
      white.userData.glow.value = timber.userData.glow.value = .3 + .7 * night
      power.value = .5 * night
      pool.material.opacity = .8 * night
      pool.visible = night > .02
      ema.visible = Math.hypot(lens.position.x - tablet.x, lens.position.z - tablet.z) < 45
      spill.visible = pool.visible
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
          if (up) {
            waiting = (set ??= dress(world, outside)).blocks.slice()
            set.paint(yearOf(now))
          }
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