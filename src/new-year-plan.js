// When and where the town dresses for New Year. No drawing here, so tests can read it.
// From 28 December to 7 January by the calendar of Japan, whatever clock the visitor has chosen for the light.
export function isNewYear(now) {
  const d = new Date(now + 9 * 3600000), month = d.getUTCMonth(), day = d.getUTCDate()
  return month === 11 && day >= 28 || month === 0 && day <= 7
}

// By the name of the door. Lengths are taken from the place in front of the door where one goes in:
// u to the right as seen from the street, y up, v towards the street. Measured on the fronts.
// hang: [y, v] of the straw ring, on the lintel or the short curtain. pines: [u, v], one to each side.
const lintel = [2.08, -1.2], curtain = [2.08, -.95]
export const fronts = {
  月見堂: { hang: [2.08, -1], pines: [.8, -.84] }, 洋食ハトヤ: { hang: lintel, pines: [.8, -.9] }, 宵待: { hang: lintel, pines: [.8, -.75] },
  夕月堂: { hang: [2.08, -.92], pines: [.8, -.72] }, 茶房: { hang: curtain, pines: [.8, -.86] }, 日和湯: { hang: [2.16, -1.03], pines: [1.12, -.78] },
  うどん: { hang: [2.12, -.98], pines: [.8, -.92] }, 和菓子: { hang: curtain, pines: [.8, -.84] }, 風見亭: { hang: curtain, pines: [.8, -.88] },
  時計堂: { hang: lintel, pines: [.8, -.88] }, 花屋: { hang: lintel, pines: [.8, -.86] }, 星空シネマ: { hang: [2.02, -1.36], pines: [1.05, -.84] },
  開発局: { hang: [2.12, -1.08] }, ラムネ: { hang: lintel }, 海風荘: { hang: [2.08, -.98] }, 写真館: { hang: lintel }, めがね: { hang: lintel }, '喫茶☆銀河': { hang: lintel },
  金魚屋: { hang: lintel }, 天文堂: { hang: lintel }, ミズイロ: { hang: lintel }, ラヂヲ局: { hang: lintel }, 夜ふかし: { hang: lintel }, 理髪店: { hang: lintel }, 白波: { hang: lintel },
  カステラ: { hang: [2.08, -2.09] }, 古書店: { hang: lintel }, 日用品店: { hang: lintel }, 珈琲豆: { hang: lintel }, 青果店: { hang: lintel }, たこ焼き: { hang: [2.08, -1] },
  緑の店: { hang: lintel }, 夕映え: { hang: lintel }, レコード: { hang: lintel },
  // The open front of the police box has a beam of its own.
  交番: { hang: [2.76, .01], pines: [1.2, -.9] },
  囲炉裏: { hang: [1.9, -1.95] }, 宴会場: { hang: [2.34, -1.16], pines: [1.16, -1.08] }, 四畳半: { hang: [2.08, -1.5] }, バー: { hang: [2.12, -1.62] }, BARギコ: { hang: [2.66, -1.59] },
  コンビニ: { hang: [2.12, -1.51] }, 吉野家: { hang: [2.1, -1.53] }, カラオケボックス: { hang: [2.1, -1.55] },
  ギコ学校: { hang: [2.2, -1.36], pines: [1.72, -1.1] }, ゲームセンター: { hang: [2.22, -2], pines: [1.32, -1.3] }, 銀行: { hang: [2.14, -1.66], pines: [1, -1.44] },
  しおさいボウル: { pines: [1.14, -1.5] }, 波音カフェ: { pines: [.86, -.8] }, 港の雑貨店: { pines: [.86, -.76] },
}
// The rice cakes in front of the fountain, seen by everybody who comes up the street, and just clear of the walk of しずく.
export const cakes = { x: 0, z: -8, yaw: 0, wide: 2.52, deep: 2.12, tall: 2.3 }
// The pines on both sides of the steps to the hall of the shrine.
export const gate = [[-56.5, -26.95], [-51.5, -26.95]].map(([x, z], i) => ({ x, z, yaw: Math.PI, turn: i ? -.22 : .22 }))
export const pineRadius = .17
// The great votive tablet stands at the right hand of the path of the shrine and looks at whoever comes in.
export const tablet = { x: -57.9, z: -29.9, yaw: Math.PI - .2, wide: 2.62, deep: 1.05, tall: 1.9 }

// Every New Year has a picture of its own. From December on it is the year to come.
export const yearOf = now => { const d = new Date(now + 9 * 3600000); return d.getUTCFullYear() + (d.getUTCMonth() === 11 ? 1 : 0) }
const digits = '〇一二三四五六七八九', numeral = n => n < 10 ? digits[n] : (n < 20 ? '' : digits[Math.floor(n / 10)]) + '十' + (n % 10 ? digits[n % 10] : '')
export function nameOf(year) {
  const n = year - 2018, animal = (year + 8) % 12, branch = '子丑寅卯辰巳午未申酉戌亥'[animal]
  return { era: '令和' + (n === 1 ? '元' : numeral(n)) + '年', sign: '甲乙丙丁戊己庚辛壬癸'[(year + 6) % 10] + branch + '歳', branch, animal }
}

export function layout(doors) {
  const rings = [], pines = []
  for (const [name, { hang, pines: pair }] of Object.entries(fronts)) {
    const door = doors.find(d => d.name === name)
    if (!door) continue
    const s = Math.sin(door.yaw), c = Math.cos(door.yaw), at = (u, v) => ({ x: door.x + u * c + v * s, z: door.z - u * s + v * c, yaw: door.yaw })
    if (hang) rings.push({ name, ...at(0, hang[1]), y: hang[0] })
    // The two look a little towards each other's side of the street.
    if (pair) for (const side of [-1, 1]) pines.push({ name, ...at(side * pair[0], pair[1]), turn: side * .2 })
  }
  for (const p of gate) pines.push({ name: '神社', ...p })
  return { rings, pines }
}

// What one cannot walk through while the dress is up.
export const blocks = pines => [{ x: cakes.x, z: cakes.z, w: cakes.wide, d: cakes.deep, h: cakes.tall }, { x: tablet.x, z: tablet.z, w: tablet.wide, d: tablet.deep, h: tablet.tall }, ...pines.map(p => ({ x: p.x, z: p.z, r: pineRadius, h: 1.15 }))]
