// The filming build and the stage for the second film. main.js of the town is put back after the build.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const base = 'C:/Users/nanas/AppData/Local/Temp/claude/s/410622842029/scratchpad/', d = 'C:/Users/nanas/AppData/Local/Temp/claude/s/958399983935/scratchpad/ht/', o = base + 'mv2/site/'
const f = d + 'src/main.js', was = readFileSync(f), text = was.toString('utf8')
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('mark ' + a); return t.replace(a, () => b) }
try {
  let t = swap(text, '  lens.updateMatrixWorld(true)', '  globalThis.__cam?.(lens)\n  lens.updateMatrixWorld(true)')
  t = swap(t, 'const beat = djs.beat ?? music.beat,', 'const beat = (globalThis.__time = time, globalThis.__beat ?? djs.beat ?? music.beat),')
  t = swap(t, '    renderer.render(lens === stars.camera && stars.scene || scene, lens)', '    globalThis.__before?.(lens)\n    renderer.render(lens === stars.camera && stars.scene || scene, lens)')
  writeFileSync(f, t + `
import {cutNear as mvCut} from './art.js'
globalThis.__t={sky,cutNear:mvCut,renderer,scene,camera,player,npcs,actors,visuals,world,travel,townNews,clock,climate,T,canvas,visitRoom,leaveShop,games,matches,shogi,rod,sing,djs,cycle,stars,shore,outside,makeVisual,view,clerk,keepers,cardRoom,bowlingHall,get inside(){return inside},get ground(){return ground},get purse(){return ownPurse}}
`)
  console.log(execFileSync(process.execPath, ['tools/build.mjs'], { cwd: d, encoding: 'utf8' }).split('\n')[0])
  mkdirSync(o + 'play', { recursive: true })
  const page = readFileSync(d + 'dist/play/index.html', 'utf8'); writeFileSync(o + 'play/index.html', page)
  for (const b of readdirSync(d + 'dist').filter(x => x.endsWith('.bin') && page.includes(x))) copyFileSync(d + 'dist/' + b, o + b)
} finally { writeFileSync(f, was) }
// The stage: that of the first film, with the town's last shader step put in before the game and the film's lens after it.
let s = readFileSync(base + 'mv/stage.mjs', 'utf8')
s = swap(s, "'C:/Users/nanas/AppData/Local/Temp/claude/s/410622842029/scratchpad/mv/'", "'" + base + "mv2/'")
s = swap(s, "  await b.go(`http", "  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(here + 'fx.js', 'utf8') })\n  await b.go(`http")
s = swap(s, "  return { ...b, async end()", `  await b.run(readFileSync(here + 'post.js', 'utf8') + ';' + readFileSync(here + 'words.js', 'utf8') + \`;
const {T,scene}=__t,near=T.Frustum.prototype.intersectsSphere,obj=T.Frustum.prototype.intersectsObject;
T.Frustum.prototype.intersectsObject=function(o){return __fx.wide?true:obj.call(this,o)};T.Frustum.prototype.intersectsSphere=function(o){return __fx.wide?true:near.call(this,o)}
// The open sea is one large sheet: finer, so that it can bend, and told apart from the sky by a word in its shader.
scene.traverse(o=>{if(o.geometry?.parameters?.width===740){globalThis.__sea=o;const was=o.geometry;was.computeBoundingBox();const flat=was.boundingBox.max.z-was.boundingBox.min.z>1,g=new T.PlaneGeometry(740,740,260,260);if(flat)g.rotateX(-Math.PI/2);o.geometry=g;o.material.vertexShader+=' //sea';o.material.needsUpdate=true}})
globalThis.__before=()=>__fx.send()
globalThis.__shot=async(name,q=.95)=>{const c=__post.run(__t.renderer.domElement,__now()/1000),b=await new Promise(f=>c.toBlob(f,'image/jpeg',q));await fetch('/'+name,{method:'POST',body:b})}
await document.fonts.load('900 60px "Noto Sans JP"')\`)
  return { ...b, async end()`)
writeFileSync(base + 'mv2/stage.mjs', s)
console.log('ready')
