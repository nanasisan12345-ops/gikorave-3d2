// A build for filming only, into FILM_OUT/site: a hook for the camera and a window into the game. main.js is put back.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { here } from './stage.mjs'
const d = fileURLToPath(new URL('../../', import.meta.url)), o = here + 'site/'
const f = d + 'src/main.js', was = readFileSync(f), text = was.toString('utf8'), mark = '  lens.updateMatrixWorld(true)'
const build = () => execFileSync(process.execPath, ['tools/build.mjs'], { cwd: d, encoding: 'utf8' }).split('\n')[0]
if (text.split(mark).length !== 2) throw new Error('mark')
try {
  // The cats dance to the beat of the film's song.
  const beat = 'const beat = djs.beat ?? music.beat,'; if (text.split(beat).length !== 2) throw new Error('beat')
  writeFileSync(f, text.replace(mark, '  globalThis.__cam?.(lens)\n' + mark).replace(beat, 'const beat = (globalThis.__time = time, globalThis.__beat ?? djs.beat ?? music.beat),') + `
import {cutNear as mvCut} from './art.js'
globalThis.__t={sky,cutNear:mvCut,renderer,scene,camera,player,npcs,actors,visuals,world,travel,townNews,clock,climate,T,canvas,visitRoom}
`)
  console.log('film', build())
  mkdirSync(o + 'play', { recursive: true })
  const page = readFileSync(d + 'dist/play/index.html', 'utf8'); writeFileSync(o + 'play/index.html', page)
  for (const b of readdirSync(d + 'dist').filter(x => x.endsWith('.bin') && page.includes(x))) copyFileSync(d + 'dist/' + b, o + b)
} finally { writeFileSync(f, was) }
console.log('dist again', build())
