import { active, pianos, pianistStart } from './attractions.js'
import { placeGuest } from './seaside-visit.js'
import { pieces, duration, pieceAt, samples } from './piano-pieces.js'
import { arrange } from './piano-score.js'

export const range = 14
export function pianoVolume(listener,kind='piano') {
  const piano=pianos[kind]
  if (listener?.room!==piano.room) return 0
  const {x,z,y=0}=listener.seat || listener
  return Math.max(0,1-Math.hypot(x-piano.x,z-piano.z,y)/range)**2
}

// Salamander Grand Piano (Alexander Holm, CC BY 3.0), see piano/CREDITS.txt.
// Decode two keys at a time on first approach. Four seconds covers the
// longest sustained key. Do not keep the full tails in memory on phones.
let kept
export const loadKeys = c => kept??=fetchKeys(c).catch(e=>{kept=null;throw e})
async function fetchKeys(c) {
  const bank=[]
  let i=0
  async function load() {
    while(i<samples.length) {
      const index=i++
      const response=await fetch('piano/'+samples[index]+'.mp3')
      if(!response.ok) throw new Error('Piano '+response.status)
      const raw=await c.decodeAudioData(await response.arrayBuffer())
      const key=c.createBuffer(raw.numberOfChannels,Math.min(raw.length,raw.sampleRate*4),raw.sampleRate)
      for(let channel=0;channel<raw.numberOfChannels;channel++)
        key.copyToChannel(raw.getChannelData(channel).subarray(0,key.length),channel)
      bank[index]=key
    }
  }
  await Promise.all([load(),load()])
  return bank
}

// The only sound source is a recorded piano key. Speed interpolation
// supplies the intermediate pitches between sampled minor thirds.
export function strike(c,bus,bank,note,offset) {
  const index=Math.max(0,Math.min(bank.length-1,Math.round((note.key-45)/3)))
  const rate=2**((note.key-45-index*3)/12)
  const elapsed=Math.max(0,-offset)
  if(elapsed>=note.hold || elapsed*rate>=bank[index].duration) return
  const source=c.createBufferSource(), env=c.createGain()
  source.buffer=bank[index]
  source.playbackRate.value=rate
  const start=c.currentTime+Math.max(0,offset)
  const release=start+note.hold-elapsed
  env.gain.setValueAtTime(0,start)
  env.gain.linearRampToValueAtTime(note.gain,Math.min(release,start+.005))
  env.gain.setTargetAtTime(0,release,.071)
  source.connect(env).connect(bus)
  source.start(start,elapsed*rate)
  source.stop(release+.38)
}

// Without a performer the piano stays silent until somebody plays it.
export function streetPiano(music,performer,load=loadKeys,kind='piano') {
  let bank,loading,retry=0,bus,start,notes,cursor,previous=-1, npcAfter=0
  function silence() {
    if(!bus) return
    const output=bus
    output.gain.setTargetAtTime(0,music.ctx.currentTime,.018)
    setTimeout(()=>output.disconnect(),150)
    bus=null
  }
  return (now,listener,peers,reservedUntil=0)=>{
    const playing=a=>a?.kind===kind && active(a,now)
    const human=playing(listener?.activity)?listener:peers.find(p=>playing(p.activity))
    // A person taking the stool ends that NPC set, including after
    // a manual stop. Do not restart it halfway through for late arrivals.
    if(human) npcAfter=human.activity.start+duration(human.activity)
    const slot=pianistStart(now)
    const npcStart=slot!==null && slot>=Math.max(npcAfter,reservedUntil)?slot:null
    const resident=!!performer && !!listener && !human && npcStart!==null
    if(performer) performer.hidden=!resident
    if(resident){
      if(performer.activity?.start!==npcStart)
        performer.activity={kind,start:npcStart,track:pieceAt(npcStart)}
      placeGuest(performer,performer.activity,now)
    }
    const activity=human?.activity ?? (resident?performer.activity:null)
    const c=music.ctx, volume=pianoVolume(listener,kind)
    const audible=volume && music.ambientVolume && c?.state==='running' && !document.hidden
    if(audible && !bank && !loading && now>=retry) {
      loading=load(c).then(keys=>{bank=keys}).catch(()=>{retry=now+30000}).finally(()=>{loading=null})
    }
    if(!activity || !volume) { silence();return '' }
    const track=pieceAt(activity.start,activity.track)
    const remaining=Math.ceil((activity.start+duration(activity)-now)/1000)
    const progress=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')
    const state=!audible?'消音中':bank?progress:loading?'音源を準備中':'音源を再読込待ち'
    const status='♪ '+pieces[track].title+'\n演奏中　'+state+'　半径'+range+'m'
    if(!audible || !bank) { silence();return status }
    const elapsed=(now-activity.start)/1000
    if(!bus || start!==activity.start || elapsed<previous-.2 || elapsed>previous+.8) {
      silence()
      bus=c.createGain()
      bus.gain.value=0
      bus.connect(music.ambience.out)
      start=activity.start
      notes=arrange(track)
      cursor=0
      // Restore sustained notes on late join, never replay preceding bars.
      while(cursor<notes.length && notes[cursor].time+notes[cursor].hold<=elapsed) cursor++
    }
    previous=elapsed
    bus.gain.setTargetAtTime(volume,c.currentTime,.045)
    while(cursor<notes.length && notes[cursor].time<elapsed+.28) {
      const note=notes[cursor++]
      strike(c,bus,bank,note,note.time-elapsed)
    }
    return status
  }
}
