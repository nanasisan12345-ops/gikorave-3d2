import { extname } from 'node:path'
import { open } from 'node:fs/promises'

const formats = new Map([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
  ['.avif', 'image/avif'],
])
export const imageType = (file) => formats.get(extname(file).toLowerCase())

// Check the actual file header too. A downloaded JPEG may have a .png suffix.
export async function imageExtension(path) {
  const input = await open(path, 'r')
  const bytes = Buffer.alloc(16)
  try {
    await input.read(bytes)
  } finally {
    await input.close()
  }
  const sig = bytes.toString('latin1')
  if (sig.startsWith('\xff\xd8\xff')) return '.jpg'
  if (sig.startsWith('\x89PNG\r\n\x1a\n')) return '.png'
  if (sig.startsWith('RIFF') && sig.slice(8, 12) === 'WEBP') return '.webp'
  if (sig.slice(4, 12) === 'ftypavif') return '.avif'
  throw Error('Unrecognized cover image: ' + path)
}

// Always use URL separators, including in playlists prepared on Windows.
export function coverPath(src, suffix) {
  return src.slice(0, -4).replace(/^radio\//, 'radio/jackets/') + suffix
}

export async function checkCover(src, cover) {
  const suffix = extname(cover)
  const legacy = src.slice(0, -4) + suffix
  if (!imageType(cover) || (cover !== coverPath(src, suffix) && cover !== legacy))
    throw Error('Expected a cover matching its MP3: ' + cover)
  const type = await imageExtension('assets/' + cover)
  if (formats.get(type) !== imageType(cover)) throw Error('Incorrect image extension: ' + cover)
}
