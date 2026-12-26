// The orders of the photo studio: three views of the town a day, and how good a picture of one is.
// The page shows the result while one looks through the finder; the town server works it out again
// from where the camera stood and which way it looked. Views are kept by their id.
import { hash } from './market.js'

// at: the middle of what has to be in the picture. h, w: how high and wide it is. from: how near and
// how far away a picture can be taken. r: how far around the middle it is itself in the way.
export const views = [
  { id: 'lighthouse', name: '灯台', at: [55, 6.8, -26.4], h: 13.4, w: 5, r: 4.5, from: [8, 75], poi: 18, hint: '高台・桟橋・灯台の島から' },
  { id: 'wheel', name: '観覧車', at: [37.73, 6.1, -1], h: 10.4, w: 9, r: 6.5, from: [7, 60], poi: 16, hint: 'ギコシーサイドのどこからでも' },
  { id: 'clock', name: '時計塔', at: [.81, 10.3, -34.2], h: 11.8, w: 5.6, r: 5, from: [8, 60], poi: 14, hint: '噴水広場の南がわから' },
  { id: 'fountain', name: '噴水', at: [0, 1.5, -14], h: 3.2, w: 5, r: 3.4, from: [4, 26], poi: 12, hint: '広場のまわりから' },
  { id: 'tower', name: '電波塔', at: [-38.2, 16.6, -12.9], h: 17, w: 5, r: 6, from: [14, 90], poi: 14, hint: '西の商店街や、高台から' },
  { id: 'mirror', name: 'クラブのミラーボール', at: [-18.6, 8.2, -14], h: 3, w: 3, r: 3, from: [7, 45], poi: 12, hint: '噴水広場や、レコード屋の前から' },
  { id: 'torii', name: '神社の鳥居', at: [-54, 2.3, -39.6], h: 4.6, w: 5, r: 2.5, from: [5, 34], poi: 16, hint: '鰻道の先、参道から' },
  { id: 'silo', name: 'サイロ', at: [-71.4, 5.6, -60.6], h: 10.6, w: 13, r: 8, from: [10, 45], poi: 18, hint: '小川の草の丘から' },
  { id: 'school', name: 'ギコ学校', at: [-5.3, 3.4, -80], h: 5.6, w: 10, r: 5, from: [8, 42], poi: 15, hint: '校門の前や、校庭から' },
  { id: 'bridge', name: 'はねっこ橋', at: [33.5, 2, 11], h: 5.4, w: 9, r: 5, from: [5, 26], poi: 15, hint: 'ギコシーサイドの海岸通りから' },
  { id: 'mosaic', name: 'ギコモザイク', at: [27.5, 3.2, -8], h: 7.4, w: 12, r: 9, from: [9, 45], poi: 15, hint: '海がわのデッキや、桟橋から' },
  { id: 'arch', name: '南通りのアーチ', at: [-23.5, 2.9, 45.75], h: 5.8, w: 7.6, r: 3.6, from: [5, 28], poi: 14, hint: '西の商店街の南の抜け道から' },
]
export const viewOf = id => views.find(v => v.id === id)
// What the customer also wants to see. The first is nothing special.
export const wishes = [
  { id: '', text: '' },
  { id: '夕方', text: '夕方の色で' },
  { id: '夜', text: '夜の明かりで' },
  { id: 'who', text: 'だれかと一緒に' },
]
export const perDay = 3
export const dayOf = now => Math.floor((now + 9 * 3600000) / 86400000)
export function ordersOf(day) {
  const order = views.map((v, i) => i).sort((a, b) => hash(day, 'view', b) - hash(day, 'view', a) + .4 * (hash(day - 1, 'view', a) - hash(day - 1, 'view', b))).slice(0, perDay)
  return order.map((v, i) => ({ v: views[v].id, w: i === 0 ? 0 : 1 + Math.floor(hash(day, 'wish', i) * 3) }))
}
const shares = [0, .4, .7, 1]
export const pays = (o, stars) => Math.max(1, Math.round((viewOf(o.v).poi + (o.w ? 4 : 0)) * shares[stars]))

// camera: { x, y, z, yaw, pitch, fov, aspect }, yaw and pitch as in photo.js: the camera looks from
// where these point back to. Gives where the view is in the picture, -1 to 1, and how much of it fills.
export function framing(v, c) {
  const [x, y, z] = [v.at[0] - c.x, v.at[1] - c.y, v.at[2] - c.z], sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch)
  const forward = [-sy * cp, -sp, -cy * cp], right = [cy, 0, -sy], up = [-sy * sp, cp, -cy * sp]
  const dot = a => a[0] * x + a[1] * y + a[2] * z, depth = dot(forward), tan = Math.tan(c.fov * Math.PI / 360), far = Math.hypot(x, y, z)
  if (depth < .5) return null
  return { x: dot(right) / (depth * tan * c.aspect), y: dot(up) / (depth * tan), high: v.h / 2 / (depth * tan), wide: v.w / 2 / (depth * tan * c.aspect), far }
}
// 0: not a picture of it. Up to three stars; `tip` says what is missing for the next one.
export function judge(v, c, wish = true) {
  const f = framing(v, c)
  if (!f || Math.abs(f.x) > 1 || Math.abs(f.y) > 1) return { stars: 0, tip: '' }
  const fill = Math.max(f.high, f.wide), out = Math.max(Math.abs(f.x) + f.wide, Math.abs(f.y) + f.high)
  if (f.far < v.from[0]) return { stars: 0, tip: '近すぎます', f }
  if (f.far > v.from[1] || fill < .1) return { stars: 0, tip: '遠すぎます', f }
  const whole = out < 1.06, big = fill > .3, side = Math.abs(f.x), calm = side < .13 || Math.abs(side - .34) < .14
  const good = [whole, big, calm].filter(Boolean).length, stars = Math.max(1, good - (wish ? 0 : 1))
  const tip = !whole ? '全体を入れよう' : !big ? 'もっと大きく写そう（近づくか、拡大）' : !calm ? 'まん中か、三分の一の線に合わせよう' : !wish ? '' : 'いい構図！'
  return { stars, tip, f }
}

// In the purse: { day, jobs: [{ v, w, stars, sold }] }, and the best picture of every view so far.
export const film = saved => ({ day: Number.isSafeInteger(saved?.day) ? saved.day : 0, jobs: (Array.isArray(saved?.jobs) ? saved.jobs : []).filter(j => viewOf(j?.v) && wishes[j.w]).slice(0, 6).map(j => ({ v: j.v, w: j.w, stars: [1, 2, 3].includes(j.stars) ? j.stars : 0, sold: !!j.sold })) })
export const album = saved => Object.fromEntries(views.filter(v => [1, 2, 3].includes(saved?.[v.id])).map(v => [v.id, saved[v.id]]))
// Pictures that were taken but not handed in are still good tomorrow.
export const keptOver = jobs => jobs.filter(j => j.stars && !j.sold)
