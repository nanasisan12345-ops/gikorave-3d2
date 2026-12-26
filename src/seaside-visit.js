import {active, isPiano, pianoNear, nearFacility, reserve, exitPoint, spot} from './attractions.js'
import {footHeight} from './town.js'

export function placeGuest(person,activity,now) {
  if (!active(activity,now)) return false
  const q=spot(activity,now)
  if (!q) {
    Object.assign(person,exitPoint(activity),{seat:null,action:'idle'})
    return true
  }
  const {x,y,z,dir}=q
  person.x=x
  person.z=z
  person.dir=dir
  person.action='sit'
  if (!person.seat?.slot.ride) {
    person.seat={slot:{ride:true,center:{}},progress:1,weight:1}
  }
  const seat=person.seat
  seat.x=seat.slot.center.x=x
  seat.z=seat.slot.center.z=z
  seat.slot.dir=dir
  seat.slot.keys=isPiano(activity.kind)
  seat.y=y-footHeight(x,z)
  return true
}

export function seasideVisit(player,{now,send,changed,toast,track,leaving}) {
  let pending=0, button
  function finish(){
    const a=player.activity
    pending=0
    if(!a) return
    Object.assign(player,exitPoint(a),{activity:null,seat:null,action:'idle'})
    changed(null)
  }
  function begin(a){
    pending=0
    player.activity=a
    player.gesture=null
    placeGuest(player,a,now())
    changed(a.kind)
  }
  function request(op){
    if(pending>now()) return
    if(op==='leave') leaving?.()
    const piece=isPiano(op)?track():undefined
    if(send(op,piece)) {
      pending=now()+4500
      return
    }
    if(op==='leave') return finish()
    const a=reserve(player,op,now(),[],piece)
    if(a) begin(a)
  }
  function control(label,op) {
    if(button?.label!==label || button.op!==op) button={label,op,boat:true,use:()=>request(op)}
    return button
  }
  return {
    get busy(){return !!player.activity || pending>now()},
    reset:finish,
    pianoUntil:0,
    reserveUntil(t){ if(Number.isFinite(t)) this.pianoUntil=t },
    receive(m,self){
      if(m.error) {pending=0;toast(m.error);return}
      this.reserveUntil(m.pianoUntil)
      if(m.pose.id!==self) return
      if(m.pose.activity) begin(m.pose.activity)
      else finish()
    },
    position(p,a){return placeGuest(p,a,now())},
    tick(){
      if(player.activity && !placeGuest(player,player.activity,now())) finish()
    },
    context(){
      const a=player.activity
      if(a?.kind==='wheel'){
        const wait=Math.ceil((a.start-now())/1000)
        return control(wait>0?'あと'+wait+'秒で乗車・取消':'観覧車を降りる','leave')
      }
      if(a) return control('演奏を終える','leave')
      if(nearFacility(player,'wheel')) return control('観覧車に乗る','wheel')
      const keys=pianoNear(player)
      if(keys) return control('ピアノを弾く',keys)
    }
  }
}
