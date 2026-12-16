import { checkCover, imageType } from './covers.mjs'
import { copyFile, mkdir, stat, readdir, unlink, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { records, radioTracks } from '../src/catalog.js'
import { tracks } from '../src/music.js'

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

export async function publishMusic() {
  const names = await validateMusic()
  for (const { src, durationMs } of records)
    if (!Number.isSafeInteger(durationMs) || durationMs <= 0) throw Error('Missing MP3 duration: ' + src)
  for (const src of names) {
    await mkdir('dist/' + dirname(src), { recursive: true })
    await copyFile('assets/' + src, 'dist/' + src)
  }
  // Remove stale music and cover outputs from earlier builds, including the old flat layout.
  await mkdir('dist/radio/jackets', { recursive: true })
  for (const dir of ['music', 'music/disco-house', 'music/trance', 'radio', 'radio/jackets']) {
    for (const file of await readdir('dist/' + dir)) {
      const src = dir + '/' + file
      if ((file.endsWith('.mp3') || imageType(file)) && !names.has(src)) await unlink('dist/' + src)
    }
  }
  await rm('dist/Tidal-Break.mp3', { force: true })
  console.log('Local MP3s:', tracks.length, 'club,', radioTracks.length, 'radio,', names.size - records.length, 'covers')
}
