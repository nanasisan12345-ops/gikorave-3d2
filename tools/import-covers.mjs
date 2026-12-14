// Run after registering the adopted MP3s. Without --apply this only reports matches.
import { constants } from 'node:fs'
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, parse } from 'node:path'
import { coverPath, imageExtension, imageType } from './covers.mjs'
import { validateMusic } from './music.mjs'

const apply = process.argv.includes('--apply')
const key = (name) => name.normalize('NFKC').toLowerCase().replace(/[\s_-]/g, '')
const queue = []
const lists = new Map()
await validateMusic()

for (const [inbox, genre] of [['Disco House', 'disco-house'], ['Trance', 'trance'], ['高台', null]]) {
  const directory = join('music-inbox', inbox)
  const prefix = genre ? 'music/' + genre + '/' : 'radio/'
  const path = genre ? 'assets/music/playlist.json' : 'assets/radio/playlist.json'
  if (!lists.has(path)) lists.set(path, JSON.parse(await readFile(path, 'utf8')))
  const list = lists.get(path)
  const songs = genre ? list[genre] : list
  const seen = new Set()
  for (const file of await readdir(directory, { withFileTypes: true })) {
    if (!file.isFile() || !imageType(file.name)) continue
    const stem = parse(file.name).name
    const names = [stem, stem.replace(/[\s_-]*(?:cover|jacket|ジャケット|表紙)$/i, '')].map(key)
    const matches = songs.filter((s) => names.includes(key(s.label)) || names.includes(key(parse(s.file).name)))
    if (matches.length !== 1) {
      console.warn('要確認（対応する曲を特定できません）', inbox, file.name)
      continue
    }
    const song = matches[0]
    if (seen.has(song)) throw Error('ジャケット候補が複数あります ' + song.label)
    seen.add(song)
    const source = join(directory, file.name)
    const suffix = await imageExtension(source)
    const legacy = parse(song.file).name + suffix
    const cover = song.cover === legacy ? legacy : coverPath(prefix + song.file, suffix).slice(prefix.length)
    const target = join('assets', prefix, cover)
    if (song.cover && song.cover !== cover) throw Error('登録済みの画像を確認してください ' + song.label)
    const existing = await readFile(target).catch((error) => {
      if (error.code !== 'ENOENT') throw error
    })
    if (existing && !existing.equals(await readFile(source))) throw Error('既存の画像と異なります ' + target)
    if (song.cover === cover) continue
    console.log(source, '→', target)
    song.cover = cover
    queue.push({ source, target, path, existing: !!existing })
  }
  for (const song of songs) if (!song.cover) console.log('画像未登録', inbox, song.label)
}

if (apply) {
  for (const { source, target, existing } of queue) {
    if (!existing) {
      await mkdir(dirname(target), { recursive: true })
      await copyFile(source, target, constants.COPYFILE_EXCL)
    }
    if (!(await readFile(target)).equals(await readFile(source))) throw Error('コピー照合失敗 ' + source)
  }
  for (const path of new Set(queue.map((job) => job.path))) {
    const json = JSON.stringify(lists.get(path), null, 2)
    await writeFile(path, json + '\n')
  }
}
console.log(apply ? '登録完了' : '登録予定', queue.length, '枚')
