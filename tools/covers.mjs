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

export async function checkCover(src, cover) {
  const suffix = extname(cover)
  if (!imageType(cover) || cover !== src.slice(0, -4) + suffix)
    throw Error('Expected a cover beside its MP3 with the same stem: ' + cover)
  const type = await imageExtension('assets/' + cover)
  if (formats.get(type) !== imageType(cover)) throw Error('Incorrect image extension: ' + cover)
}
