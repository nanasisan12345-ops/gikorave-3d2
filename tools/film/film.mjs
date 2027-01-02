// node film.mjs part parts : films the scenes of script.json, each picture by itself, into frames/. Scenes are shared out by length.
import { readFileSync } from 'node:fs'
import { stage, here } from './stage.mjs'
const { bpm, fps, scenes } = JSON.parse(readFileSync(new URL('script.json', import.meta.url), 'utf8')), [part, parts] = process.argv.slice(2).map(Number)
let bar = 0
for (const s of scenes) { s.from = Math.round(bar * 240 / bpm * fps); bar += s.bars; s.to = Math.round(bar * 240 / bpm * fps) }
const load = Array(parts).fill(0), mine = []
for (const s of [...scenes].sort((a, b) => b.to - b.from - a.to + a.from)) { const k = load.indexOf(Math.min(...load)); load[k] += s.to - s.from + 40; if (k === part) mine.push(s) }
mine.sort((a, b) => a.from - b.from)
const g = await stage({ width: 1920, height: 1080, out: here + 'frames/' }), t0 = Date.now()
setTimeout(() => { console.log(part, 'OUT OF TIME'); process.exit(1) }, 170000)
for (const s of mine) {
  const ms = await g.run(`const s=${JSON.stringify(s)},t0=Date.now();if(s.go)__t.travel(s.go);
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),ease=k=>k*k*(3-2*k)*.45+k*.55
// From the first view to the last; around: the eye turns about what it looks at instead of going straight.
const view=k=>{const a=s.a,b=s.b,e=ease(k),l=mix(a.l,b.l,e),f=(a.fov??54)+((b.fov??54)-(a.fov??54))*e;if(!s.around)return [mix(a.p,b.p,e),l,f];const A=Math.atan2(a.p[0]-a.l[0],a.p[2]-a.l[2]),B=A+s.around*e,R=Math.hypot(a.p[0]-a.l[0],a.p[2]-a.l[2])+(s.nearer??0)*e;return [[l[0]+Math.sin(B)*R,a.p[1]+(b.p[1]-a.p[1])*e,l[2]+Math.cos(B)*R],l,f]}
const n=s.to-s.from,dt=1000/${fps};globalThis.__fire=s.fire?{at:Date.now()+40*dt-s.fire.t*1000,shapes:[s.fire.shape]}:undefined
__sky('晴れ',s.period??0);__t.player.unseen=!s.me;__t.player.action=s.me?'dance':'idle';__t.player.move=s.move??0
__put(...view(0));for(let i=0;i<40;i++)__step(dt)
let wait=[];for(let i=0;i<n;i++){__put(...view(i/(n-1)));__step(dt);wait.push(__save('f'+String(s.from+i).padStart(5,'0')+'.jpg',.95));if(wait.length>5)await wait.shift()}
await Promise.all(wait);return Date.now()-t0`).catch(e => String(e).slice(0, 300))
  console.log(part, s.n, s.from, s.to, ms)
}
await g.end(); process.exit(0)
