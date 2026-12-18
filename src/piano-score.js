import { pieces } from './piano-pieces.js'

// Each bar is one chord and a right-hand line in eighth notes.
// A dash holds, a dot rests. MIDI 60 = middle C. The four numbers
// per chord are the notes under the left hand, lowest to highest.
const voicings={
  C9:[48,55,59,64], C6:[48,55,57,64], C7:[48,55,58,64], Em:[52,59,62,67],
  Am:[45,52,55,60], A7:[45,52,55,61], Dm:[50,57,60,65], D7:[50,57,60,66],
  G9:[43,53,57,62], G:[43,50,55,59], Gm:[43,50,53,58], F9:[41,48,52,57],
  F6:[41,48,50,57], Fm:[41,48,53,56], Bb:[46,53,57,62], Bm:[47,53,57,62],
  E7:[40,47,50,56], Eb:[51,58,62,67], Ab:[44,51,55,60], Cs:[43,52,55,60],
}
const day=[
  ['C9','. E5 G5 - A5 G5 E5 D5'], ['A7','C#5 - E5 . B4 C#5 E5 -'],
  ['Dm','F5 - A5 G5 F5 E5 D5 -'], ['G9','. B4 D5 - A4 - B4 D5'],
  ['Em','G5 - E5 D5 B4 D5 - G4'], ['A7','A4 C#5 E5 - . G5 E5 C#5'],
  ['Dm','D5 - E5 F5 A5 - F5 D5'], ['G9','B4 - - . A4 B4 D5 -'],
  ['C9','. G4 B4 D5 E5 - G5 E5'], ['A7','C#5 B4 A4 - . C#5 E5 G5'],
  ['Dm','F5 - - A5 G5 F5 E5 D5'], ['G9','B4 - D5 . F5 E5 D5 B4'],
  ['C6','A4 C5 E5 G5 A5 - G5 E5'], ['C7','. Bb4 C5 - E5 G5 E5 C5'],
  ['F9','A4 - C5 E5 G5 - E5 C5'], ['Fm','Ab4 - C5 - - . G4 Ab4'],
  ['Em','B4 D5 G5 - F5 E5 D5 -'], ['A7','C#5 - E5 G5 B5 - A5 G5'],
  ['Dm','. F5 E5 D5 C5 A4 - C5'], ['G9','B4 D5 - F5 E5 - D5 -'],
  ['Gm','Bb4 D5 F5 - A5 G5 F5 -'], ['C7','E5 - G5 E5 C5 - Bb4 G4'],
  ['F9','A4 C5 E5 G5 A5 - C6 -'], ['G9','B5 - A5 G5 F5 D5 B4 D5'],
  ['C9','. E5 G5 - A5 G5 E5 D5'], ['A7','C#5 - E5 . B4 C#5 E5 -'],
  ['Dm','F5 A5 - G5 F5 E5 D5 C5'], ['G9','B4 D5 G5 - F5 - D5 B4'],
  ['Em','G4 B4 D5 - E5 G5 E5 -'], ['A7','C#5 - E5 - G5 A5 G5 E5'],
  ['Dm','F5 E5 D5 C5 A4 C5 D5 F5'], ['G9','E5 - D5 - C5 - - .'],
]
const dusk=[
  ['Am','E5 - - D5 C5 B4'], ['Em','G4 - B4 - E5 -'],
  ['F9','A4 - C5 E5 G5 -'], ['C9','E5 - - - D5 C5'],
  ['Dm','D5 - F5 - A5 G5'], ['Am','E5 - C5 - A4 -'],
  ['Bm','B4 D5 F5 - E5 D5'], ['E7','B4 - - G#4 B4 D5'],
  ['Am','E5 - - D5 C5 B4'], ['Em','G4 - B4 D5 E5 G5'],
  ['F9','A5 - G5 E5 C5 -'], ['Cs','G4 - - . E4 G4'],
  ['Dm','A4 - C5 D5 F5 -'], ['Fm','Ab5 - F5 - D5 -'],
  ['C9','E5 - - B4 C5 G4'], ['C7','Bb4 - - - C5 E5'],
  ['F9','A5 - - G5 E5 C5'], ['G9','D5 B4 G4 - A4 B4'],
  ['Em','G5 - E5 D5 B4 -'], ['Am','A4 - C5 - E5 -'],
  ['Bb','F5 - D5 - A4 Bb4'], ['F9','C5 - E5 - G5 A5'],
  ['Bm','F5 D5 B4 - D5 -'], ['E7','E5 - - - G#4 B4'],
  ['Am','C5 E5 - D5 C5 B4'], ['Em','G4 - B4 - E5 -'],
  ['F9','A4 - C5 E5 G5 -'], ['Cs','E5 - - - D5 C5'],
  ['Dm','F5 - A5 G5 F5 D5'], ['E7','B4 - G#4 - B4 D5'],
  ['Am','C5 - B4 - A4 -'], ['E7','E4 - - . G#4 B4'],
]
const night=[
  ['F9','A4 - - - C5 -'], ['C9','G4 - - . E4 -'],
  ['Dm','F4 - A4 - D5 -'], ['Am','C5 - - - - .'],
  ['Bb','D5 - F5 - A5 -'], ['F6','G5 - - F5 D5 -'],
  ['Gm','Bb4 - - D5 A4 -'], ['C7','G4 - - - . C5'],
  ['F9','A4 - - - C5 -'], ['C9','E5 - - - D5 -'],
  ['Dm','F5 - E5 D5 A4 -'], ['Am','C5 - - - - .'],
  ['Bb','D5 - F5 A5 G5 -'], ['Gm','F5 - - - D5 -'],
  ['C7','E5 - C5 - Bb4 -'], ['F6','A4 - - - - .'],
  ['Eb','G4 - Bb4 - D5 -'], ['Bb','F5 - - - D5 -'],
  ['Ab','C5 - Eb5 - G5 -'], ['Eb','Bb5 - - G5 F5 -'],
  ['Bb','D5 - - F5 C5 -'], ['F9','A4 - - - E5 -'],
  ['Gm','D5 - Bb4 - A4 -'], ['C7','G4 - - - . E4'],
  ['F9','A4 - - - C5 -'], ['C9','G4 - - . E4 -'],
  ['Dm','F4 - A4 - D5 -'], ['Am','C5 - - - - .'],
  ['Bb','D5 - F5 - D5 -'], ['C7','C5 - G4 - Bb4 -'],
  ['F6','A4 - - G4 F4 -'], ['F9','C4 - - - - .'],
]
export const scores={day,dusk,night}
function midi(pitch) {
  const [,name,accidental,octave]=pitch.match(/^([A-G])([b#]?)([0-8])$/)
  return 12*(Number(octave)+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name]+(accidental==='#'?1:accidental==='b'?-1:0)
}

export function arrange(track) {
  const {bpm,beats,bars}=pieces[track], eighth=30/bpm, notes=[]
  const day=track==='day', night=track==='night'
  const end=bars*beats*2*eighth
  for(const [i,[chord,melody]] of scores[track].entries()){
    const left=voicings[chord], right=melody.split(' ')
    const phrase=(night?.65:day?.95:.84)*(1+.12*Math.sin(i*Math.PI/4))*(i>=bars-2?.78:1)
    function play(key,step,hold,v) {
      const time=(i*beats*2+step)*eighth
      notes.push({time,key,hold:Math.min(hold*eighth,end-time),gain:v*phrase})
    }
    for(let j=0;j<right.length;j++){
      if(right[j]==='-'||right[j]==='.') continue
      let count=1
      while(right[j+count]==='-') count++
      play(midi(right[j]),j,count*(day?.9:1.12),j%2?.77:.91)
    }
    // Light off-beat comping, flowing broken chords and a spacious nocturne.
    play(left[0],0,day?2.8:5,.56)
    if(day && i%4!==2) {
      for(const j of [1.01,3.99,6.01]){
        play(left[1],j,1.36,.37)
        play(left[j===3.99?2:3],j+.045,1.32,.33)
      }
    } else {
      const pattern=day?[1,2,3,2,1,2,3]:night?[1,3,null,2]:[1,2,3,2,1]
      pattern.forEach((index,j)=>{
        if(index!=null && (i<bars-1||j<3)) play(left[index],j+1,night?3.95:2.52,.41-j*.022)
      })
    }
  }
  return notes.sort((a,b)=>a.time-b.time)
}
