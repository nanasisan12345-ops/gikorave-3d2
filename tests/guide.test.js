import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { sections } from '../tools/guide.mjs'

test('the town guide and both game builds work at either site prefix', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'giko-guide-'))
  try {
    for (const folder of ['docs','tools']) await symlink(resolve(folder),join(cwd,folder),'junction')
    const run = code => execFileSync(process.execPath,['--input-type=module','-e',code],{cwd})
    const get = path => readFile(join(cwd,'dist',path),'utf8')
    const build = githubPages => run(`import {publishSite} from './tools/site.mjs'
      import {writeFile} from 'node:fs/promises'
      const page = '<title>gikorave-3d2</title><script>console.log("game")</script>'
      await publishSite(page, { githubPages: ${githubPages} })
      await writeFile('dist/studies.html',page)`)
    build(true)
    const direct = await get('index.html'), alias = await get('play/index.html')
    assert.ok(direct.includes('<script>console.log("game")</script>'))
    assert.ok(!direct.includes('<base') && !direct.includes('class="hero"'))
    assert.ok(direct.includes('rel="canonical" href="https://gikorave-3d2.pages.dev/play/"'))
    assert.ok(alias.includes("location.replace('../' + location.search + location.hash)"))
    assert.ok((await get('help/index.html')).includes('class="mini" href="../"'))
    build(false)
    const home = await get('index.html'), help = await get('help/index.html')
    const game = await get('play/index.html')
    assert.equal(game.replace('<base href="../">',''),direct)
    assert.ok(game.includes('<base href="../">'))
    assert.ok(game.includes('<script>console.log("game")</script>'))
    assert.ok(!home.includes('console.log("game")'))
    const map = await get('sitemap.xml')
    for (const [path,html] of [['',home],['help/',help],['play/',game]]) {
      const url = 'https://gikorave-3d2.pages.dev/'+path
      assert.ok(html.includes('rel="canonical" href="'+url+'"'))
      assert.ok(html.includes('property="og:url" content="'+url+'"'))
      assert.ok(map.includes('<loc>'+url+'</loc>'))
    }
    for (const [id] of sections) assert.ok(help.includes('href="#'+id+'"') && help.includes('id="'+id+'"'))
    for (const [,id] of home.matchAll(/help\/#([a-z]+)/g)) assert.ok(help.includes('id="'+id+'"'))
    run("import './tools/cloudflare-pages.mjs'")
    assert.equal(await get('index.html'),home)
    assert.equal(await get('help/index.html'),help)
    const split = await get('play/index.html')
    const src = split.match(/src="(.+?\.js)"/)[1]
    assert.ok((await get('studies.html')).includes(src))
    assert.ok((await get(src)).includes('gameParts.push'))
    for (const root of ['https://example.org/','https://example.org/gikorave-3d2/']) {
      const play = new URL(home.match(/class="cta" href="([^"]+)"/)[1], root)
      assert.equal(play.href,root+'play/')
      assert.equal(new URL(src,new URL('../',play)).href,root+src.slice(2))
    }
  } finally {
    await rm(cwd,{force:true,recursive:true})
  }
})
