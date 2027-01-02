// node shoot.mjs part parts [look | only 05,06] : films the scenes of song.json, each picture by itself, into frames/.
// Scenes are shared out by length. With look only the first and the last picture of every scene, small, into look/.
import { readFileSync } from 'node:fs'
import { stage, here } from './stage.mjs'
const [part, parts] = process.argv.slice(2, 4).map(Number), look = process.argv.includes('look'), at = process.argv.indexOf('only'), only = at > 0 ? process.argv[at + 1].split(',') : null
const { bpm, bar0, end, fps, scenes } = JSON.parse(readFileSync(new URL('song.json', import.meta.url), 'utf8')), beat = 60 / bpm
// A scene starts on a bar of the song; the first picture belongs to the song's first moment.
const frame = bar => Math.max(0, Math.round((bar0 + bar * 4 * beat) * fps))
scenes.forEach((s, i) => { s.from = i ? frame(s.at) : 0; s.to = scenes[i + 1] ? frame(scenes[i + 1].at) : Math.round(end * fps) })
const load = Array(parts).fill(0), mine = [], cost = s => look ? 1 : s.to - s.from + 60
for (const s of [...scenes].filter(s => !only || only.some(n => s.n.startsWith(n))).sort((a, b) => cost(b) - cost(a))) { const k = load.indexOf(Math.min(...load)); load[k] += cost(s); if (k === part) mine.push(s) }
const sky = s => (s.season ?? '') + (s.sky ?? '') + (s.after ?? '')
mine.sort((a, b) => sky(a).localeCompare(sky(b)) || a.from - b.from)
const g = await stage({ width: look ? 640 : 1920, height: look ? 360 : 1080, out: here + (look ? 'look/' : 'frames/') }), t0 = Date.now()
setTimeout(() => { console.log(part, 'OUT OF TIME'); process.exit(1) }, look ? 90000 : 570000)
let was
for (const s of mine) {
  const r = await g.run(`const s=${JSON.stringify(s)},look=${look},fps=${fps},dt=1000/fps,n=s.to-s.from,P=__t.player,beat=${beat};
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),ease=k=>k*k*(3-2*k)*.35+k*.65
// From the first view to the last; around: the eye turns about what it looks at instead of going straight.
const view=q=>{const [x,y]=s.part??[0,1],k=x+(y-x)*q,a=s.a,b=s.b,e=s.part?k:ease(k);let l=mix(a.l,b.l,e),p=mix(a.p,b.p,e);const f=(a.fov??54)+((b.fov??54)-(a.fov??54))*e
if(s.around){const A=Math.atan2(a.p[0]-a.l[0],a.p[2]-a.l[2])+s.around*e,R=Math.hypot(a.p[0]-a.l[0],a.p[2]-a.l[2]);p=[l[0]+Math.sin(A)*R,p[1],l[2]+Math.cos(A)*R]}
if(s.rel){p=[p[0]+P.x,p[1],p[2]+P.z];l=[l[0]+P.x,l[1],l[2]+P.z]}return [p,l,f]}
const beats=i=>{globalThis.__beat=((s.from+i)/fps-${bar0})/beat}
// A walk of our own: where the cat is at picture i, set again after the game has had its say.
let step=0;globalThis.__pose=()=>{if(s.stroll){const w=s.stroll,t=step/fps;P.x=w.from[0]+w.v[0]*t;P.z=w.from[1]+w.v[1]*t;P.dir=Math.atan2(w.v[0],w.v[1]);P.action='walk'}if(s.fog)__t.scene.fog.density=s.fog}
const pose=()=>{__pose();if(s.put){P.x=s.put[0];P.z=s.put[1];P.dir=s.put[2]??0}if(!s.walk&&!s.stroll)P.action=s.dance?'dance':s.sit?'sit':'idle';if(s.gesture&&(!P.gesture||__time-P.gesture.start>1.4))P.gesture={id:s.gesture,start:__time}}
if(s.go)__t.travel(s.go);P.unseen=!s.me;P.move=s.move??0;for(const c of __t.npcs)c.unseen=!!s.empty
globalThis.__fire=undefined;__season(s.season??'日本の暦');beats(-60)
if(s.after){__sky(s.after,s.period??0);__put(...view(0));for(let i=0;i<60;i++)__step(150)}
__sky(s.sky??'晴れ',s.period??0);pose();__put(...view(0))
if(${!!s.after || sky(s) !== was})for(let i=0;i<${s.after ? 46 : 90};i++)__step(130)
if(s.fire){globalThis.__fire={at:Date.now()+41*dt-s.fire.t*1000,shapes:[s.fire.shape]};__sky(s.sky??'晴れ',s.period??0)}
for(let i=0;i<40;i++){step=i-40;beats(i-40);pose();if(s.walk&&i===28)__key('KeyW',1);__put(...view(0));__step(dt)}
if(s.turn){__sky(s.sky??'晴れ',s.turn.to);__t.sky.set(s.period??0,.01);__step(dt);__t.sky.set(s.turn.to,s.turn.sec)}
let wait=[];for(let i=0;i<n;i++){const keep=!look||i===8||i===n-1;if(look&&!keep&&!s.walk&&!s.turn&&!s.fire&&i%8)continue;step=i;beats(i);pose();__put(...view(i/(n-1)));__step(look&&!s.walk&&!s.turn&&!s.fire?dt*4:dt);if(keep){wait.push(__save(look?s.n+(i===8?'-a':'-b')+'.jpg':'f'+String(s.from+i).padStart(5,'0')+'.jpg',.95));if(wait.length>5)await wait.shift()}}
if(s.walk)__key('KeyW',0);await Promise.all(wait);return [P.room,+P.x.toFixed(1),+P.z.toFixed(1),P.action]`).catch(e => String(e).slice(0, 300))
  was = s.after ? 'after' : sky(s)
  console.log(part, s.n, s.from, s.to, JSON.stringify(r), Math.round((Date.now() - t0) / 1000) + 's'); if (typeof r === 'string') process.exit(1)
}
await g.end(); process.exit(0)
