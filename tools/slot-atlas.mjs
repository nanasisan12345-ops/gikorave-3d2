// Puts the rendered reel symbols together: node tools/slot-atlas.mjs <folder with the png files>
// Needs the sharp package, which the game itself does not use.
import { createRequire } from 'node:module'
import { join } from 'node:path'
const load = createRequire((process.env.QA_MODULES ?? process.cwd() + '/node_modules') + '/x.js')
const sharp = load('sharp'), size = 256
export const order = ['paw', 'fish', 'yarn', 'bell', 'crown', 'cat', 'seven', 'medal']
const cells = await Promise.all(order.map(async (name, i) => ({
  input: await sharp(join(process.argv[2], name + '.png')).resize(size - 8, size - 8).toBuffer(),
  left: (i % 4) * size + 4, top: Math.floor(i / 4) * size + 4,
})))
const { size: bytes } = await sharp({ create: { width: size * 4, height: size * 2, channels: 4, background: '#0000' } })
  .composite(cells).webp({ quality: 88, alphaQuality: 92 }).toFile('assets/slot-symbols.webp')
console.log('assets/slot-symbols.webp', Math.round(bytes / 1024), 'KiB')
