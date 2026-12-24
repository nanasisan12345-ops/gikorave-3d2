// Register the new songs of music-inbox/ジュークボックス for the jukebox of the bar.
// Without --apply this only says what it would do. The files in the inbox stay as they are.
import { constants } from 'node:fs'
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join, parse } from 'node:path'
import { pathToFileURL } from 'node:url'
import { imageExtension, imageType } from './covers.mjs'

const rates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], hertz = [44100, 48000, 32000]
// Length of an MPEG-1 layer III file, counted frame by frame.
export function mp3Length(b) {
  let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, seconds = 0
  while (i < b.length - 4) {
    const rate = rates[b[i + 2] >> 4], hz = hertz[b[i + 2] >> 2 & 3]
    if (b[i] !== 0xff || (b[i + 1] & 0xfe) !== 0xfa || !rate || !hz) {
      i++
      continue
    }
    seconds += 1152 / hz
    i += Math.floor(144000 * rate / hz) + (b[i + 2] >> 1 & 1)
  }
  return Math.round(seconds * 1000)
}
// A plain file name for the page; titles in Japanese are numbered instead.
export function fileStem(label, taken) {
  const plain = label.normalize('NFKC').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (/^[\x20-\x7e’]+$/.test(label) && plain && !taken.has(plain)) return plain
  let n = taken.size + 1
  while (taken.has('song-' + n)) n++
  return 'song-' + n
}

async function run(apply) {
  const inbox = 'music-inbox/ジュークボックス', out = 'assets/jukebox', path = out + '/playlist.json'
  const list = JSON.parse(await readFile(path, 'utf8')), files = await readdir(inbox), taken = new Set(list.map(s => parse(s.file).name)), queue = []
  for (const name of files.filter(f => /\.mp3$/i.test(f)).sort()) {
    const label = parse(name).name
    if (list.some(s => s.label === label)) continue
    const art = files.find(f => parse(f).name === label && imageType(f)), durationMs = mp3Length(await readFile(join(inbox, name)))
    if (!art || !durationMs) {
      console.warn('登録できません', label, art ? '（MP3を読めません）' : '（同じ名前の画像がありません）')
      continue
    }
    const stem = fileStem(label, taken), cover = stem + await imageExtension(join(inbox, art))
    taken.add(stem)
    list.push({ label, file: stem + '.mp3', durationMs, cover })
    queue.push([name, stem + '.mp3'], [art, cover])
    console.log(label, '→', stem, Math.round(durationMs / 1000) + '秒')
  }
  if (apply && queue.length) {
    await mkdir(out, { recursive: true })
    for (const [from, to] of queue) await copyFile(join(inbox, from), join(out, to), constants.COPYFILE_EXCL)
    await writeFile(path, '[\n' + list.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n]\n')
  }
  console.log(apply ? '登録完了' : '登録予定', queue.length / 2, '曲　全部で', list.length, '曲')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await run(process.argv.includes('--apply'))
