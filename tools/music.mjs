import { checkCover, imageType } from './covers.mjs'
import { copyFile, mkdir, stat, readdir, unlink, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { records, radioTracks } from '../src/catalog.js'
import { tracks } from '../src/music.js'
import { readFile } from 'node:fs/promises'

// Validate every entry before changing any output. Only explicitly released
// tracks are copied, never drafts or inbox files.
export async function validateMusic() {
  if (!tracks.length || !radioTracks.length) throw Error('Empty playlist')
  const names = new Set()
  for (const { src, label, bpm, genre, cover } of records) {
    const valid = genre
      ? (genre === 'trance' ? /^music\/trance\/forest-[1-9]\d*\.mp3$/ : /^music\/disco-house\/laser-[1-9]\d*\.mp3$/).test(src) &&
        Number.isFinite(bpm) && bpm > 0
      : /^radio\/[\p{L}\p{N}][\p{L}\p{N}_-]*\.mp3$/u.test(src)
    if (!valid || !label?.trim() || names.has(src)) throw Error('Invalid or duplicate track: ' + src)
    names.add(src)
    if (cover !== undefined) {
      await checkCover(src, cover)
      names.add(cover)
    }
    const file = await stat('assets/' + src)
    if (!file.isFile() || !file.size) throw Error('Invalid MP3: ' + src)
  }
  return names
}

// The jukebox of the bar has its own list; the studio and its server do not know it.
export async function jukeboxFiles() {
  const list = JSON.parse(await readFile('assets/jukebox/playlist.json', 'utf8').catch(e => { if (e.code === 'ENOENT') return '[]'; throw e })), names = new Set()
  for (const { label, file, cover, durationMs } of list) {
    const src = 'jukebox/' + file
    if (!/^[a-z0-9-]+\.mp3$/.test(file) || !label?.trim() || names.has(src) || !Number.isSafeInteger(durationMs) || durationMs <= 0) throw Error('Invalid jukebox song: ' + file)
    await checkCover(src, 'jukebox/' + cover)
    if (!(await stat('assets/' + src)).size) throw Error('Invalid MP3: ' + src)
    names.add(src).add('jukebox/' + cover)
  }
  return names
}

export async function publishMusic() {
  const names = await validateMusic(), covers = names.size - records.length, juke = await jukeboxFiles()
  for (const name of juke) names.add(name)
  for (const { src, durationMs } of records)
    if (!Number.isSafeInteger(durationMs) || durationMs <= 0) throw Error('Missing MP3 duration: ' + src)
  for (const src of names) {
    await mkdir('dist/' + dirname(src), { recursive: true })
    await copyFile('assets/' + src, 'dist/' + src)
  }
  // Remove stale music and cover outputs from earlier builds, including the old flat layout.
  await mkdir('dist/radio/jackets', { recursive: true })
  await mkdir('dist/jukebox', { recursive: true })
  for (const dir of ['music', 'music/disco-house', 'music/trance', 'radio', 'radio/jackets', 'jukebox']) {
    for (const file of await readdir('dist/' + dir)) {
      const src = dir + '/' + file
      if ((file.endsWith('.mp3') || imageType(file)) && !names.has(src)) await unlink('dist/' + src)
    }
  }
  await rm('dist/Tidal-Break.mp3', { force: true })
  console.log('Local MP3s:', tracks.length, 'club,', radioTracks.length, 'radio,', covers, 'covers,', juke.size / 2, 'jukebox')
}
