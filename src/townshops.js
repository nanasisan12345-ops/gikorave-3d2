import { half, label } from './art.js'
import { lantern } from './props.js'
import { plaque } from './shop-signs.js'
import { dressCinema } from './cinema-front.js'

// One building for each shop of the arcade, the plaza and the alleys, modelled in
// tools/blender/townshops.py. Lengths are on the facade: x right, y up, z to the street.
// sign: name board [x,y,z,w,h] with its frame colour, legs reach down from a standing board.
// eaves: parts over the pavement [x,z,width,depth,height,base] kept clear of cameras.
// prop: side with the one object that stands on the pavement and has its own collision.
const words = (k, x, y, z, w, h, text, fg, bg = 'transparent') => k.plane(x, y, z, w, h, label(text, fg, bg, 91))
const column = (k, x, y, z, size, text, fg, bg = 'transparent') => Array.from(text).forEach((c, i) =>
  words(k, x, y - i * size, z, size, size, c, fg, bg))
const awning = (w, d = 1.05, base = 2.35, h = .8) => [0, d / 2, w, d, h, base]

export const townFronts = {
  写真館: { model: 'shashin', height: 5.5, sign: [0, 3.29, .8, 2.9, .72], frame: '#2f3a44', legs: .1, prop: -1, eaves: [awning(5.8, .9, 2.7, 1)] },
  洋食ハトヤ: { model: 'hatoya', height: 7.6, sign: [0, 3.76, .14, 3.6, .86], frame: '#4a2b20', prop: 1, eaves: [awning(6.2)] },
  めがね: { model: 'megane', height: 5.8, sign: [0, 3.15, .24, 2.9, .72], frame: '#573071', prop: -1, eaves: [[0, .2, 3.2, .5, 2.8, 2.75]] },
  '喫茶☆銀河': { model: 'ginga', height: 4.7, sign: [-.45, 3.52, .42, 3.8, .74], prop: 1, eaves: [[1, .55, 3.95, 1.1, .8, 2.3], [0, .2, 6.45, .45, 1.8, 3]],
    dress(k) { words(k, 1.2, 2.42, 1.108, 1.1, .17, 'welcome', '#f7ecd2', '#5a1620') } },
  宵待: { model: 'yoimachi', height: 9.3, sign: [0, 3, .84, 2.7, .66], frame: '#da9857', legs: .1, prop: -1, eaves: [awning(4.8, .95, 2.4, 1)] },
  交番: { model: 'koban', height: 3.86, sign: [.2, 3.32, .09, 2.3, .62], frame: '#8b9aa0', prop: 1, light: 0xffffff, eaves: [[.78, .57, 3.5, 1.14, .95, 2.48]],
    dress(k) { words(k, -1.92, 2.42, .04, 1.5, .36, 'KOBAN', '#20282c', '#fbf8e2') } },
  花屋: { model: 'hana', height: 6, sign: [0, 3.46, .1, 3, .74], frame: '#f6f3ea', prop: -1, light: 0xf4ffd8, eaves: [awning(6.8)] },
  夕月堂: { model: 'yuzuki', height: 4.9, sign: [0, 3.72, .94, 3.1, .76], frame: '#8a5a35', prop: -1, eaves: [awning(7, 1.12, 2.75, 1.4)] },
  金魚屋: { model: 'kingyo', height: 8.9, sign: [0, 3.6, .84, 3, .72], frame: '#c93a2a', legs: .2, prop: -1, light: 0x9fe8ff, eaves: [awning(7, 1.05, 2.85, 1.1)] },
  茶房: { model: 'sabo', height: 6.2, sign: [0, 3.06, 1.26, 2.7, .62], frame: '#5b3a28', prop: 1, eaves: [awning(7.1, 1.3, 2.68, .8)] },
  日和湯: { model: 'hiyori', height: 7, sign: [0, 4.42, 1.02, 2.8, .7], frame: '#a4683c', legs: .2, prop: 1, eaves: [awning(4.3, 1.2, 2.78, 1.9)],
    dress(k) {
      words(k, -.73, 2.08, .108, .46, .5, '男', '#fff7ea', '#2f5f9c')
      words(k, .73, 2.08, .108, .46, .5, '女', '#fff7ea', '#c0392f')
      column(k, 2.3, 8.35, -4.42, .5, 'ゆ', '#a4553c', '#d8d2c4')
    } },
  天文堂: { model: 'tenmon', height: 7.6, sign: [0, 3.5, .2, 2.9, .74], frame: '#c4cedb', prop: -1, light: 0xbfd0ff, eaves: [awning(2, .95, 2.52, .4), [0, .1, 2.2, .5, 1.6, 7.6]] },
  ミズイロ: { model: 'mizuiro', height: 5.8, sign: [-.6, 3.34, .16, 2.9, .6], frame: '#f6f3ea', prop: 1, light: 0xbff4ff, eaves: [awning(6.7, 1.03, 2.4, .7), [2.2, .3, 2.2, .7, 2.4, 3.05]] },
  ラヂヲ局: { model: 'radio', height: 6.7, sign: [0, 3.31, .94, 3, .74], frame: '#4f2a18', legs: .1, prop: 1, eaves: [awning(6.7, 1, 2.8, .95)] },
  夜ふかし: { model: 'yofukashi', height: 3.6, sign: [0, 3.9, .06, 3.3, .74], frame: '#c1cbd6', prop: -1, light: 0xffb0d0, eaves: [] },
  うどん: { model: 'udon', height: 8.8, sign: [0, 3.39, 1.09, 2.9, .68], frame: '#6b4128', legs: .1, prop: -1, eaves: [awning(7, 1.1, 2.86, .9)] },
  理髪店: { model: 'rihatsu', height: 4.5, sign: [0, 3.25, .94, 3.4, .74], frame: '#c3ccd0', legs: .1, prop: -1, light: 0xf2fff8, eaves: [awning(10.2, 1.03, 2.66, 1)] },
  白波: { model: 'shiranami', height: 6, sign: [0, 3.62, 1.02, 3.2, .76], frame: '#f6f3ea', prop: -1, eaves: [awning(10.2, 1.08, 2.9, 1.1)] },
  珈琲豆: { model: 'coffee', height: 4.5, sign: [0, 3.36, .84, 2.9, .72], frame: '#2f2a28', legs: .2, prop: 1, eaves: [awning(5.9, .98, 2.8, .95)] },
  星空シネマ: { model: 'hoshimi', height: 7.5, sign: [0, 4.62, .42, 5.16, 1.56], own: true, prop: 1, light: 0xffd98a, eaves: [awning(5.96, 1.1, 2.68, .6)], dress: dressCinema },
  開発局: { model: 'kaihatsu', height: 4.4, sign: [0, 3.12, .09, 2.4, .56], frame: '#8f7f78', prop: 0, eaves: [[0, .48, 5.8, 1, 2.2, 2.42]],
    dress(k) {
      column(k, -1.55, 2.12, .012, .19, '押し売り', '#7a706a', '#d9cfc6')
      column(k, -1.77, 1.98, .012, .19, 'お断り', '#7a706a', '#d9cfc6')
      column(k, -2.98, 1.52, .013, .19, 'ゴミ出し日', '#4c4a42', '#bdb9a4')
      column(k, -3.24, 1.36, .013, .19, '水曜日', '#4c4a42', '#bdb9a4')
    } },
  月見堂: { model: 'tsukimi', height: 6.5, sign: [0, 3.47, 1.1, 3, .78], frame: '#4f2c21', legs: .1, prop: -1, eaves: [awning(10.7, 1.14, 2.84, 1)],
    dress(k) { for (const s of [-1, 1]) lantern(k, s * 1.02, 2.28, .72, .8, false) } },
  ラムネ: { model: 'ramune', height: 6, sign: [0, 3.44, .1, 3.1, .78], frame: '#f6f3ea', prop: -1, light: 0xbff4ff, eaves: [awning(5.6)] },
  海風荘: { model: 'umikaze', height: 6.6, sign: [0, 3.56, .82, 2.8, .7], frame: '#2f6f9c', legs: .24, prop: 1, eaves: [awning(6, 1, 2.8, 1.15)] },
  日用品店: { model: 'nichiyo', height: 6.4, sign: [0, 3.61, .12, 2.9, .72], frame: '#4b8a78', prop: 1, eaves: [awning(5.97, 1.05, 2.74, .5)] },
  和菓子: { model: 'wagashi', height: 6.8, sign: [0, 3.78, .14, 2.9, .68], frame: '#a4683c', prop: 1, eaves: [awning(6, 1.05, 2.8, .7)],
    dress(k) { for (const s of [-1, 1]) lantern(k, s * 1.02, 2.22, .7, .74) } },
  カステラ: { model: 'castella', height: 6.3, sign: [0, 3.06, .54, 2.9, .62], frame: '#3f7a5e', prop: 1, eaves: [[0, .28, 5.9, .56, .7, 2.7]] },
  古書店: { model: 'kosho', height: 6.4, sign: [0, 3.53, .12, 2.9, .68], frame: '#cbb58c', prop: 1, eaves: [awning(3.3, 1.06, 2.6, .6)] },
  青果店: { model: 'seika', height: 5.2, sign: [0, 3.5, .1, 3, .76], frame: '#2f7a4a', prop: 0, light: 0xfff0c0, eaves: [awning(7.2, 1, 2.42, .6)] },
  風見亭: { model: 'kazami', height: 5.6, sign: [0, 3.38, .84, 3, .7], frame: '#b07a46', legs: .18, prop: 0, eaves: [awning(7.3, 1, 2.76, 1)] },
  時計堂: { model: 'tokei', height: 7.4, sign: [0, 3.56, .34, 3, .74], frame: '#6d3a20', prop: 0, eaves: [awning(7.1, .98, 2.66, .5)] },
  たこ焼き: { model: 'tako', height: 4.6, sign: [0, 3.24, .8, 3, .7], frame: '#8c1f18', legs: .3, prop: 0, eaves: [awning(7.2, 1, 2.32, 1.3)] },
  緑の店: { model: 'midori', height: 6.1, sign: [0, 3.36, .94, 3, .74], frame: '#8a5a35', legs: .06, prop: 0, light: 0xf0ffd0, eaves: [awning(7.2, 1, 2.84, .95)] },
  夕映え: { model: 'yubae', height: 4.6, sign: [0, 3.05, .14, 2.7, .6], frame: '#8a4a2c', prop: 0, light: 0xff9a50, eaves: [awning(3.1, 1, 2.52, .3)] },
  レコード: { model: 'record', height: 6.3, sign: [0, 2.99, .97, 3, .7], frame: '#1e1c26', prop: 1, light: 0xffa0d8, eaves: [awning(6.7, 1, 2.48, .9)] },
}

// Body, name board, collisions and lights, from the middle of the building.
export function townShop(k, g, x, z, w, yaw, name) {
  const shop = townFronts[name], f = 2.9
  const sin = Math.round(Math.sin(yaw)), cos = Math.round(Math.cos(yaw))
  const at = (u, v) => [x + u * cos + (v + f) * sin, z - u * sin + (v + f) * cos]
  g.block(x, z, sin ? 2 * f : w, sin ? w : 2 * f, shop.height, 0)
  const [sx, sy, sz, sw, sh] = shop.sign
  for (const [u, v, a, d, h, y] of [...shop.eaves, [sx, sz - .1, sw + .2, .36, sh + .2, sy - sh / 2 - .1]])
    g.overhead(...at(u, v), sin ? d : a, sin ? a : d, h, y)
  // The only object on the pavement stands where the planters used to be.
  if (shop.prop) g.round(...at(shop.prop * (w / 2 - .68), .64), .2838, .86)
  const light = shop.light ?? 0xff9135
  k.group(x + f * sin, 0, z + f * cos, yaw, () => {
    if (typeof embeddedCampus !== 'undefined') k.model(embeddedCampus['front-' + shop.model])
    if (shop.frame) {
      k.box(sx, sy, sz - .07, sw + .18, sh + .16, .14, shop.frame)
      if (shop.legs) for (const s of [-1, 1])
        k.box(sx + s * sw * .36, sy - sh / 2 - .08 - shop.legs / 2, sz - .07, .1, shop.legs + .02, .1, shop.frame)
    }
    if (!shop.own) k.plane(sx, sy, sz + .012, sw, sh, plaque(name))
    shop.dress?.(k)
    k.shade(0, .01, .16, w * 1.45, 2.65)
    k.glow(0, sy + .1, sz + .16, sw * 1.12, 0xffb669, .22)
    k.light(0, 0, .4, w * 1.73, 6.4, light, .62)
    k.glow(0, 1.55, .41, 4.12, light, .31)
  })
}
