import { active, piano, pianistStart } from './attractions.js'
import { placeGuest } from './seaside-visit.js'

// Eight bars in 3/4. Offsets are semitones above middle C. Tick through the
// shared timeline instead of replaying skipped notes after a tab suspension.
const melody = [4,7,12,11,9,7, 5,9,12,14,12,9, 7,11,14,16,14,11, 12,null,7,4,2,null,
  4,7,9,12,14,16, 17,16,14,12,9,5, 7,9,11,14,11,7, 12,null,null,null,null,null]
const bass = [-12,-7,-5,-12,-15,-7,-5,-12]

export function pianoVolume(listener) {
  if (listener.room!=='sea') return 0
  const {x,z,y=0}=listener.seat || listener
  return Math.max(0,1-Math.hypot(x-piano.x,z-piano.z,y)/14)**2
}

function strike(c,bus,note,velocity) {
  if(note===null) return
  const t=c.currentTime
  for(const partial of [1,2,3]){
    const tone=c.createOscillator(), env=c.createGain()
    tone.frequency.value=261.626*2**(note/12)*partial*(1+.00022*partial*partial)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(velocity/partial**2,t+.008)
    env.gain.exponentialRampToValueAtTime(.0001,t+1.45/partial)
    tone.connect(env).connect(bus)
    tone.start(t)
    tone.stop(t+1.5/partial)
  }
}

export function streetPiano(music,performer) {
  let bus, previous, last=-1
  function silence() {
    if(!bus) return
    const output=bus
    output.gain.setTargetAtTime(0,music.ctx.currentTime,.018)
    setTimeout(()=>output.disconnect(),180)
    bus=null
  }
  return (now,listener,peers)=>{
    const playing=a=>a?.kind==='piano' && active(a,now)
    const human=playing(listener?.activity)?listener:peers.find(p=>playing(p.activity))
    const npcStart=pianistStart(now)
    performer.hidden=!listener || !!human || npcStart===null
    if(!performer.hidden){
      if(performer.activity?.start!==npcStart) performer.activity={kind:'piano',start:npcStart}
      placeGuest(performer,performer.activity,now)
    }
    const start=human?.activity.start ?? npcStart
    const c=music.ctx
    const volume=listener && start!==null ? pianoVolume(listener) : 0
    if(!volume || !music.ambientVolume || c?.state!=='running' || document.hidden) {
      if(!volume || !music.ambientVolume || document.hidden) silence()
      return
    }
    if(previous!==start) { silence();previous=start;last=-1 }
    if(!bus) {
      bus=c.createGain()
      bus.gain.value=0
      bus.connect(music.ambience.out)
    }
    bus.gain.setTargetAtTime(volume,c.currentTime,.045)
    const step=Math.floor((now-start)/250)
    if(step<=last || step<0 || step>=melody.length) return
    last=step
    strike(c,bus,melody[step],.42)
    if(step%6===0) strike(c,bus,bass[step/6],.32)
  }
}
