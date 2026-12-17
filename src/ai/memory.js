import { statement } from './response.js'
import { moves } from '../steps.js'
import { tracks } from '../music.js'
import { destinations } from '../town.js'
import { profiles } from './neighbors.js'

// Store only validated game vocabulary. Storage is local to this browser.
// A future authenticated caller can supply a stable account id instead of a nickname.
const vocabulary = new Set([
  ...moves,
  ...tracks.map((t) => t.label),
  ...'猫 白い猫 黒猫 犬 白い犬 小鳥 うさぎ 動物 ゲーム 映画 漫画 アニメ 読書 音楽 ダンス ダブステップ テクノ トランス ユーロビート ローファイ 釣り 散歩 海 海辺 海岸 夜景 噴水 広場 高台 りんご コーヒー 紅茶 ラーメン カレー チョコ アイス スクショ 写真 アバター 着せ替え'.split(
    ' ',
  ),
])
const fields = {
  like: vocabulary,
  collection: vocabulary,
  place: new Set(destinations.map((p) => p.name).concat('お店の中')),
  dance: new Set(moves),
  track: new Set(tracks.map((t) => t.label)),
  topic: new Set(['ダンス', 'アバター', '音楽', 'ゲーム', 'スクショ', '海辺', '操作']),
}
const interest = [
  ['ダンス', /踊|ダンス|パラパラ|ブレイク|シャッフル/],
  ['アバター', /アバ|着せ替え|キャラ|帽子/],
  ['スクショ', /スクショ|スクリーンショット/],
  ['音楽', /音楽|曲|低音|ビート|テクノ/],
  ['ゲーム', /ゲーム|ゲーム機/],
  ['海辺', /海岸|海辺|波の音/],
  ['操作', /操作|キー|マウス|カメラ/],
]
const prefix = 'gikorave-3d2:visits:'
const lifetime = 30 * 86400000
function valid(row) {
  const result = {}
  for (const [k, allowed] of Object.entries(fields)) {
    const entry = row?.[k]
    if (entry && allowed.has(entry.value) && Number.isFinite(entry.until) && Date.now() < entry.until)
      result[k] = { value: entry.value, until: entry.until }
  }
  return result
}
export function createMemory(env) {
  let store,
    key,
    session = 0,
    enabled = false
  let previous = {},
    seen = new Set()
  function load(id) {
    const safe = {}
    try {
      const data = JSON.parse(store.getItem(id) || '{}')
      for (const [name, values] of Object.entries(data)) {
        if (!profiles.has(name)) continue
        const row = valid(values)
        if (Object.keys(row).length) safe[name] = row
      }
    } catch {}
    return safe
  }
  function write(id, data) {
    try {
      if (Object.keys(data).length) store.setItem(id, JSON.stringify(data))
      else store.removeItem(id)
      return true
    } catch {
      return false
    }
  }
  try {
    store = env.localStorage
    if (store) {
      for (let i = store.length - 1; i >= 0; i--) {
        const id = store.key(i)
        if (/^gikorave-3d2:visits:[a-f0-9]{64}$/.test(id)) write(id, load(id))
      }
    }
  } catch {
    store = null
  }
  function read(name, returning = false) {
    if (!key || !enabled) return {}
    const row = valid((returning ? previous : load(key))[name])
    return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v.value]))
  }
  function clear() {
    previous = {}
    seen.clear()
    return !key || write(key, {})
  }
  return {
    get enabled() {
      return enabled
    },
    get available() {
      return !!store && !!env.crypto?.subtle
    },
    release() {
      session++
      key = null
      previous = {}
      seen.clear()
      enabled = false
    },
    async identify(nick, accountId) {
      this.release()
      const current = session
      if (!this.available) return
      try {
        let salt = store.getItem(prefix + 'salt')
        if (!salt) {
          salt = env.crypto.randomUUID()
          store.setItem(prefix + 'salt', salt)
        }
        const id = accountId ? 'account/' + accountId : 'local/' + nick.normalize('NFKC').trim()
        const hash = await env.crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + '/' + id))
        if (current !== session) return
        key = prefix + Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')
        seen.clear()
        enabled = store.getItem(prefix + 'disabled') !== 'yes'
        previous = enabled ? load(key) : {}
      } catch {
        if (current !== session) return
        store = null
        enabled = false
      }
    },
    set(on) {
      try {
        enabled = !!on
        if (on) store.removeItem(prefix + 'disabled')
        else store.setItem(prefix + 'disabled', 'yes')
        return on || clear()
      } catch {
        enabled = false
        return false
      }
    },
    clear,
    read,
    returning(name) {
      return seen.has(name) ? {} : read(name, true)
    },
    save(name, line, scene = {}) {
      if (!enabled || !key || !profiles.has(name)) return
      seen.add(name)
      const records = load(key)
      const row = (records[name] ??= {})
      const put = (k, value) => {
        if (fields[k].has(value)) row[k] = { value, until: Date.now() + lifetime }
        else delete row[k]
      }
      const fact = statement(line)
      if (fact && ['like', 'collection'].includes(fact.key)) put(fact.key, fact.value)
      const topic = interest.find(([, p]) => p.test(line))?.[0]
      if (topic) put('topic', topic)
      if (scene.place) put('place', scene.place)
      if (scene.dance) put('dance', scene.dance)
      if (scene.track) put('track', scene.track)
      if (!write(key, records)) enabled = false
    },
  }
}

export function reunion(data) {
  if (data.like) return { anchor: data.like, phrase: data.like + 'が好きって言ってたよね' }
  if (data.dance) return { anchor: data.dance, phrase: '前に' + data.dance + '踊ってたよね' }
  if (data.track) return { anchor: data.track, phrase: 'この前' + data.track + '流れてたよね' }
  if (data.topic) return { anchor: data.topic, phrase: 'この前' + data.topic + 'の話したよね' }
  if (data.collection)
    return { anchor: data.collection, phrase: data.collection + '集めてるって言ってたよね' }
  if (data.place) return { anchor: data.place, phrase: '前に' + data.place + 'で話したよね' }
}
export const returningGreeting = (line) =>
  /^(?:やほ|やっほ|おはよ|こん|ばんは|ただいま|おひさ|久しぶり|ひさしぶり|また来|戻った|やあ|おーい|ちわ|こんばんは)/.test(
    line,
  )
export const aboutVisit = (line) =>
  /前回|この前|前に|前も|前来|前の|(?:俺|私|わたし|僕|ぼく)(?:のこと|の事)?(?:を)?覚えて|^覚えてる/.test(line)
