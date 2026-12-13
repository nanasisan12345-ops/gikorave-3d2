import { readFile } from 'node:fs/promises'

// Only ship files explicitly listed for the hill. Keep draft songs out of dist.
const songs = JSON.parse(await readFile(new URL('../assets/radio/playlist.json', import.meta.url), 'utf8'))
export const radioFiles = songs.map(({ label, file }) => {
  if (
    typeof file !== 'string' ||
    !/^[\p{L}\p{N}][\p{L}\p{N}_-]*\.mp3$/u.test(file) ||
    typeof label !== 'string' ||
    !label.trim()
  )
    throw Error('Invalid radio entry: ' + file)
  return { label, src: 'radio/' + file }
})
