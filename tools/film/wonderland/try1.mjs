// First looks at the tricks: birth, roll, planet, lettering.
import { stage, here } from './stage.mjs'
import { execFileSync } from 'node:child_process'
setTimeout(() => { console.log('OUT OF TIME'); process.exit(1) }, 110000)
const s = await stage({ width: 1280, height: 720, out: here + 'try/' }), names = []
const shot = async (n, code) => { names.push(n + '.jpg'); const r = await s.run(`__fx.reset();Object.assign(__post,__post.rest);__fx.wide=true;const {T}=__t;${code};for(let i=0;i<6;i++)__step(33);await __shot('${n}.jpg');return 1`).catch(e => String(e).slice(0, 300)); if (r !== 1) console.log(n, r) }
await s.run(`__t.travel({x:18,z:3});__t.player.unseen=true;__season('日本の暦');__sky('晴れ',0);__put([74,20,42],[20,3,-3],46);for(let i=0;i<60;i++)__step(130)`)
await shot('b-born2', `__put([74,26,46],[16,2,-4],46);__fx.born=[0,-8,48,9]`)
await shot('h-planet', `__put([14,44,84],[4,-34,-6],52);__fx.ball=[4,-6,1/36,0]`)
await shot('i-planet2', `__put([-30,26,60],[8,-26,-6],60);__fx.ball=[4,-6,1/30,0]`)
await s.run(`__t.travel({x:0,z:13});for(let i=0;i<20;i++)__step(60)`)
await shot('e-street', `__put([0,2.2,24],[0,3,0],60)`)
await shot('g-roll2', `__put([0,2.2,22],[0,9,0],74);__fx.roll=[0,20,1/15,4];__fx.way=[0,-1,1,0]`)
await shot('g-roll3', `__put([0,2.6,12],[0,6,-6],84);__fx.roll=[0,10,1/24,5];__fx.way=[0,-1,1,0]`)
await shot('j-words', `__put([-.6,1.5,22],[0,3.4,4],56);globalThis.W1=__words.line('よふかし',{size:2.3});W1.group.position.set(0,6.1,9);globalThis.W2=__words.line('ワンダーランド',{size:1.75,a:'#ffb43d',b:'#ff4fb4'});W2.group.position.set(.2,3.7,10);W1.chars.forEach(c=>c.lit=1);W2.chars.forEach((c,i)=>c.lit=i<4?1:0)`)
await shot('k-words-side', `__put([-4.4,1.2,15],[1.6,5,8],60)`)
await shot('l-words-roll', `__put([0,2.2,22],[0,7,0],74);__fx.roll=[0,20,1/15,4];__fx.way=[0,-1,1,0];__fx.ring=[0,10,5,.35]`)
await s.end()
console.log(execFileSync(process.execPath, [here.replace('mv2/', 'montage.mjs'), here + 'try1.jpg', '3', '1900', 'try', ...names], { encoding: 'utf8', env: { ...process.env, FROM: 'mv2/try/' } }))
process.exit(0)
