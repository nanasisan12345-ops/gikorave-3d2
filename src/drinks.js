export const drinks = {
  sky: ['空いろソーダ', '#26accd'],
  peach: ['夕焼けピーチ', '#f26770'],
  tea: ['木もれび茶', '#77b358'],
}
export const isDrink = id => typeof id === 'string' && Object.hasOwn(drinks,id)
export const closeEnough = (a,b) => a && b && a.room === b.room && Math.hypot(a.x-b.x,a.z-b.z) <= 4

export function hand(player, kind, time, bonus = false) {
  if (player.drink || !isDrink(kind)) return false
  Object.assign(player, { drink:kind, extra:bonus, sips:0, sipAt:time+1, sipStart:-Infinity })
  return true
}
export function finishCan(player, time) {
  if (player.extra) {
    Object.assign(player, { extra:false, sips:0, sipAt:time+3 })
    return '当たりのもう1本を開けた！'
  }
  player.drink = null
  return 'ごちそうさま！'
}
export function sip(player, time) {
  if (player.meal || !player.drink || player.sipAt > time || player.action === 'dance' || player.seat?.slot.recline) return
  if (player.sips >= 3) return finishCan(player,time)
  if (player.gesture) return
  player.sips++
  player.sipStart = time
  player.sipAt = time + (player.sips === 3 ? 1.7 : 14)
}

export function drawCan(c, kind, x, y, tilt) {
  c.save()
  c.translate(x,y-5)
  c.rotate(tilt)
  c.fillStyle = drinks[kind][1]
  c.strokeStyle = '#352f42'
  c.lineWidth = 3
  c.beginPath()
  c.roundRect(-10,-16,20,33,4)
  c.fill()
  c.stroke()
  c.fillStyle = '#fff8e3'
  c.fillRect(-9,-15,18,3)
  c.fillRect(-9,12,18,3)
  c.beginPath()
  c.arc(0,0,5,0,Math.PI*2)
  c.fill()
  c.restore()
}
