import * as T from 'three'
import { onWharf, footHeight, isUnder } from './town.js'
import { isHotel } from './hotel-plan.js'

export function trailType(season, weather) {
  if (weather === '雪') return season === '冬' ? 'snow' : null
  if (weather === '雨') return null
  return season === '秋' ? 'leaf' : season === '春' ? 'petal' : null
}

// Reuse one instanced mesh and an upper bound of 24 marks, even after a long walk.
export function seasonalWalk(root) {
  const mesh = new T.InstancedMesh(new T.CircleGeometry(1,6),
    new T.MeshBasicMaterial({ side:T.DoubleSide, depthWrite:false, transparent:true, opacity:.81 }),24)
  mesh.visible = mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh)
  const pivot = new T.Object3D(), marks = []
  let last = -1, lastX = Infinity, lastZ = 0, type, left = 1
  return (time, player, climate) => {
    if (time-last < .066) return
    last = time
    const count = climate.settings.density * 12
    const sand=player.room==='sea' && !player.swim && !player.ticket && player.x>14 && !onWharf(player.x,player.z) && !isHotel(player.x,player.z) && !isUnder(player)
    const next = sand?'sand':count && !isUnder(player) && !player.swim && player.room !== 'inside' && player.room !== 'club' &&
      trailType(climate.season,climate.weather)
    if (next !== type || Math.hypot(player.x-lastX,player.z-lastZ) > 3) {
      type = next
      marks.length = 0
      lastX = player.x
      lastZ = player.z
      mesh.visible = false
      if (type) mesh.material.color.set({ sand:'#b27c5b',snow:'#7383a4', leaf:'#ff8a35', petal:'#ffa4c3' }[type])
    }
    if (!type) return
    const snow = type === 'snow'||sand, life = sand?5:snow ? 8 : 1.38
    if (player.action === 'walk' && Math.hypot(player.x-lastX,player.z-lastZ) > (snow ? .44 : .76)) {
      const a = player.dir, s = Math.sin(a), c = Math.cos(a)
      left = -left
      lastX = player.x
      lastZ = player.z
      for (let i=0;i<(snow ? 1 : 3);i++) {
        const side = left*(.12+i*.08), front = snow ? -.12 : .23
        const x = player.x + c*side + s*front, z = player.z - s*side + c*front
        marks.push({ x, z, y:footHeight(x,z)+.034, start:time, a, speed:i*.29+.55, side:side*3 })
      }
    }
    while (marks.length && (marks.length > (sand ? 20 : count) || time-marks[0].start >= life)) marks.shift()
    mesh.visible = marks.length > 0
    if (!mesh.visible) return
    mesh.count = marks.length
    marks.forEach(({x,y,z,a,start,speed,side},i) => {
      const age = (time-start)/life
      const scale = Math.min(1,(1-age)*5)
      if (snow) {
        pivot.position.set(x,y,z)
        pivot.rotation.set(-Math.PI/2,a,0,'YXZ')
        pivot.scale.set(.069*scale,.122*scale,1)
      } else {
        const s = Math.sin(a), c = Math.cos(a)
        pivot.position.set(x+(s*speed+c*side)*age,y+Math.sin(age*Math.PI)*speed*.55,z+(c*speed-s*side)*age)
        pivot.rotation.set(age*9,side+age*6,age*7)
        pivot.scale.set(.058*scale,.11*scale,1)
      }
      pivot.updateMatrix()
      mesh.setMatrixAt(i,pivot.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
}
