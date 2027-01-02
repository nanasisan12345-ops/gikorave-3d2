import { samples } from '../src/piano-pieces.js'
import { publishMusic } from './music.mjs'
import { publishBeat } from './beat/cut.mjs'
import { loadModel, originModels, waterfrontModels, richModels, symbolSheet, moneyPictures, emaPictures, stayPictures, wearPictures } from './model.mjs'
import { loader, publishPacks } from './pack.mjs'
import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
// The sound thread of the DJ booth travels the same way.
const { outputFiles: [decks] } = await build({ entryPoints: ['src/dj-worklet.js'], bundle: true, minify: true, write: false, target: 'es2022' })
// The shogi opponent thinks in a worker that travels inside the page.
const { outputFiles: [mind] } = await build({ entryPoints: ['src/shogi-worker.js'], bundle: true, minify: true, write: false, target: 'es2022' })
// Every model and picture of the town. They travel beside the page (tools/pack.mjs).
const rest = {
  embeddedSymbols: await symbolSheet(),
  embeddedPoi: await moneyPictures(),
  embeddedEma: await emaPictures(),
  embeddedStay: await stayPictures(),
  embeddedWear: await wearPictures(),
  embeddedOrigin: await originModels(),
  embeddedWaterfront: await waterfrontModels(),
  embeddedCampus: Object.fromEntries(await Promise.all([...['bench','bin','bollard','shelter','sign'].map(n=>'stop-'+n),...['camera','clock','cone','endbox','fence','gate','goal','hurdle','light','marker'].map(n=>'stad-'+n),...['fish','catface','cateye','catpupil','catwink','whisker','winkstar','octohead','octoband','octomouth','octoeye','octopupil','octoarms','octohand','specseye','specspupil','disc','tonearm','hourhand','minutehand','cuckoo','shutter','pendulum','bladea','bladeb','swirlin','swirlout','vane','dome','bubble','dot','sticks','noodles','bankleaf','bankhour','bankminute','bankcoin','spycam','spyfan','spydish','spyled','bowlbig','bowlball','bowlpin'].map(n=>'move-'+n),'tackle-cart','tackle-vane','shore-boat','front-arcade','front-karaoke','front-bowling','academy','gymhall','catclock','yard-animal','yard-coop','yard-fence','yard-flag','yard-gate','yard-hen','yard-jungle','yard-lamp','yard-mikan','yard-platform','yard-sandpit','yard-swing','yard-swingseat','yard-trough','yard-walkway','yard-wall','cubbies','pupildesk','basket',...['nanashi','bar774','enkai','yojo','hacker','bar','giko','mart','gyudon','mona','shashin','hatoya','megane','ginga','yoimachi','koban','hana','yuzuki','kingyo','sabo','hiyori','tenmon','mizuiro','radio','yofukashi','udon','rihatsu','shiranami','coffee','hoshimi','kaihatsu','tsukimi','ramune','umikaze','nichiyo','wagashi','castella','kosho','seika','kazami','tokei','tako','midori','yubae','record','bank'].map(n=>'front-'+n),'silo-body','silo-turbine','silo-rotor','silo-piano','silo-bench','schoolslide','schoolwindow',...['bamboofence','banner','bell','ema','fence','fox','hall','house','komainu','lantern','office','omikuji','rocks','sasa','seat','stakes','stele','stool','ban','komadai','tray','koma','take','take-b','tearai','torii','tree','whitewall'].map(n=>'shrine-'+n),...['bench','counter','float','frame','guns','horn','jaga','kakigori','kuji','kujishelf','kyuri','lamp-red','lamp-white','nebuta','pool','prize-a','prize-b','prize-c','prize-d','prize-e','prize-f','taiyaki','tako','tiers','wataame','yakisoba'].map(n=>'fest-'+n),...['bench','bench-snow','bridge','bridge-snow','clover','cosmos','dandelion','flowers','grass','pampas','seatstone','stones-a','stones-b','stones-c','stool','tall','well','well-snow'].map(n=>'brook-'+n),...['sakura-a','sakura-b','shidare','keyaki','ichou','momiji','kunugi','shirakaba','yanagi','kusu','matsu-a','matsu-b','sugi-a','sugi-b','hinoki','momi'].map(n=>'tree-'+n)].map(async n=>[n,await loadModel(n)]))),
  embeddedRail: Object.fromEntries(await Promise.all(['bay','portal','leaves','gate','stair','machine','access'].map(async n=>[n,await loadModel('rail-'+n)]))),
  embeddedShop: Object.fromEntries(await Promise.all(['kissacup','pendant','chochin','kyusu','horn','bellows','udon','barber','refractor','longcase','rose'].map(async n=>[n,await loadModel(n)]))),
  embeddedViewer: await loadModel('lookout'),
  embeddedSpeaker: await loadModel('speaker'),
  embeddedBoard: await loadModel('reversi'),
  embeddedDisc: await loadModel('reversi-stone'),
}
const {
  outputFiles: [js],
} = await build({
  entryPoints: ['src/main.js'],
  define: {
    embeddedMind: JSON.stringify(mind.text),
    embeddedDecks: JSON.stringify(decks.text),
  },
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
  target: 'es2022',
  // The town opens when its models are there (src/load.js).
  banner: { js: 'globalThis.openTown=()=>{' },
  footer: { js: '}' },
})
const read = (p) => readFile(p, 'utf8')
const styles = await read('src/style.css') + '\n' + await read('src/studio-tools.css') + '\n' + await read('src/match.css') + '\n' + await read('src/arcade.css') + '\n' + await read('src/shogi.css') + '\n' + await read('src/stars.css') + '\n' + await read('src/den.css') + '\n' + await read('src/eye.css') + '\n' + await read('src/karaoke.css') + '\n' + await read('src/bowling.css') + '\n' + await read('src/dj.css') + '\n' + await read('src/bulletin.css'),
  license = await read('node_modules/three/LICENSE')
await mkdir('dist', { recursive: true })
const game = js.text + '\n' + await loader(await publishPacks({ rich: await richModels(), rest }))
const page = (await read('src/index.html'))
  .replace('/* style */', () => styles)
  .replace('/* main */', () => game.replaceAll('</script', '<\\/script'))
  .replace('<!-- license -->', () => '<!--\n' + license + '\n-->')
const { publishSite } = await import('./site.mjs')
const githubPages = process.argv.includes('--github-pages')
await publishSite(page, { githubPages })
const models = {
  fountain: await loadModel('studies/fountain'),
  soda: await loadModel('studies/soda'),
}
await writeFile('dist/studies.html', page.replace('</head>',
  '<script>globalThis.propStudies=' + JSON.stringify(models) + '</script></head>'))
await writeFile('dist/.nojekyll', '')
console.log(githubPages ? 'dist/index.html' : 'dist/play/index.html', Math.round(Buffer.byteLength(page) / 1024), 'KiB')
await build({
  entryPoints: ['src/ai/worker.js'],
  outfile: 'dist/npc-worker.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  minify: true,
  legalComments: 'eof',
  target: 'es2022',
  banner: { js: '/*! Includes @mlc-ai/web-llm under Apache-2.0. See webllm-LICENSE.txt */' },
})
await writeFile('dist/webllm-LICENSE.txt', await readFile('node_modules/@mlc-ai/web-llm/LICENSE'))
await publishMusic()
await publishBeat()
await mkdir('dist/dj', { recursive: true })
for (const { id } of JSON.parse(await read('assets/dj/songs.json'))) await copyFile('assets/dj/' + id + '.json', 'dist/dj/' + id + '.json')
// The room of the keeper, only for whoever comes in.
await mkdir('dist/keeper', { recursive: true })
await writeFile('dist/keeper/room.bin', gzipSync(await readFile('assets/keeper/room.bin'), { level: 9 }))
await mkdir('dist/piano', {recursive:true})
for(const name of [...samples.map(n=>n+'.mp3'),'CREDITS.txt'])
  await copyFile('assets/piano/'+name,'dist/piano/'+name)
