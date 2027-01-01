import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkCover } from '../tools/covers.mjs'

test('cover paths must belong to the selected song', async () => {
  for (const cover of ['radio/jackets/別の曲.jpg', 'radio/jackets/../曲.png', 'radio/別の曲.jpg', 'radio/../曲.jpg', 'radio/曲.svg', 'https://example.org/曲.png'])
    await assert.rejects(checkCover('radio/曲.mp3', cover), /Expected a cover/)
})

test('cover import previews, matches all three folders, preserves originals and rejects duplicates', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'studio-covers-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const put = (path, value) => writeFile(join(root, path), value)
  const get = (path) => readFile(join(root, path))
  const run = (...args) => execFileSync(process.execPath, ['tools/import-covers.mjs', ...args], {
    cwd: root, encoding: 'utf8', stdio: 'pipe',
  })
  for (const file of ['package.json', 'src/catalog.js', 'src/music.js', 'src/audio-recovery.js', 'src/audio-limits.js', 'src/track-source.js',
    'src/shuffle.js', 'src/ambience.js',
    'tools/import-covers.mjs', 'tools/covers.mjs', 'tools/music.mjs'])
    await cp(file, join(root, file))
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
  )
  const pairs = [
    ['Disco House', 'Mirror Ball Soda', 'music/disco-house', 'laser-6'],
    ['Trance', 'Neon Horizon', 'music/trance', 'forest-4'],
    ['高台', '桜色のログイン', 'radio', '桜色のログイン'],
  ]
  const club = {}, hill = []
  for (const [inbox, label, folder, stem] of pairs) {
    await mkdir(join(root, 'music-inbox', inbox), { recursive: true })
    await mkdir(join(root, 'assets', folder), { recursive: true })
    await put('music-inbox/' + inbox + '/' + label + ' Cover.PNG', png)
    await put('assets/' + folder + '/' + stem + '.mp3', 'test')
    const item = { file: stem + '.mp3', label, durationMs: 180000 }
    if (folder === 'radio') hill.push(item)
    else club[folder.split('/')[1]] = [{ ...item, bpm: 125 }]
  }
  await put('assets/music/playlist.json', JSON.stringify(club))
  await put('assets/radio/playlist.json', JSON.stringify(hill))
  assert.match(run(), /登録予定 3 枚/)
  await assert.rejects(get('assets/music/disco-house/laser-6.png'), { code: 'ENOENT' })
  assert.match(run('--apply'), /登録完了 3 枚/)
  assert.match(run('--apply'), /登録完了 0 枚/)
  execFileSync(process.execPath, ['--input-type=module', '-e',
    "import { publishMusic } from './tools/music.mjs'; await publishMusic()",
  ], { cwd: root })
  for (const [inbox, label, folder, stem] of pairs) {
    const cover = (folder === 'radio' ? 'jackets/' : '') + stem + '.png'
    assert.deepEqual(await get('music-inbox/' + inbox + '/' + label + ' Cover.PNG'), png)
    assert.deepEqual(await get('assets/' + folder + '/' + cover), png)
    assert.deepEqual(await get('dist/' + folder + '/' + cover), png)
    const [group, genre] = folder.split('/')
    const list = JSON.parse(await get('assets/' + group + '/playlist.json'))
    assert.equal((genre ? list[genre] : list)[0].cover, cover)
  }
  await put('music-inbox/Trance/Neon Horizon.png', png)
  assert.throws(() => run('--apply'), /ジャケット候補が複数/)
})
