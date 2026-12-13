import { profiles } from './neighbors.js'
// Resolve cities locally. Forecast requests contain public municipal coordinates only.
// No geolocation permission, geocoding requests or dialogue data are needed.
const towns = new Map(
  `札幌 43.06 141.35
青森 40.82 140.74
盛岡 39.70 141.15
仙台 38.27 140.87
秋田 39.72 140.10
山形 38.24 140.36
福島 37.75 140.47
水戸 36.37 140.47
宇都宮 36.56 139.88
前橋 36.39 139.06
さいたま 35.86 139.65
千葉 35.61 140.12
東京 35.68 139.69
横浜 35.44 139.64
新潟 37.90 139.02
富山 36.70 137.21
金沢 36.56 136.66
福井 36.06 136.22
甲府 35.66 138.57
長野 36.65 138.18
岐阜 35.42 136.76
静岡 34.98 138.38
名古屋 35.18 136.91
津 34.73 136.51
大津 35.02 135.85
京都 35.01 135.77
大阪 34.69 135.50
神戸 34.69 135.20
奈良 34.69 135.83
和歌山 34.23 135.17
鳥取 35.50 134.24
松江 35.47 133.05
岡山 34.66 133.93
広島 34.40 132.46
山口 34.18 131.47
徳島 34.07 134.56
高松 34.34 134.05
松山 33.84 132.77
高知 33.56 133.53
福岡 33.59 130.40
佐賀 33.25 130.30
長崎 32.75 129.87
熊本 32.80 130.71
大分 33.24 131.61
宮崎 31.91 131.42
鹿児島 31.60 130.56
那覇 26.21 127.68
函館 41.77 140.73
旭川 43.77 142.36
川崎 35.53 139.70
浜松 34.71 137.73
北九州 33.88 130.88
姫路 34.82 134.69
松本 36.24 137.97
那須 37.02 140.12
新宿 35.69 139.70
渋谷 35.66 139.70`
    .split('\n')
    .sort((a, b) => b.indexOf(' ') - a.indexOf(' '))
    .map((s) => [s.split(' ')[0], s.split(' ').slice(1)]),
)
export const cityCount = towns.size
const cache = new Map()
async function get(url, signal, headers = {}) {
  const old = cache.get(url.href)
  if (old && old.expires > Date.now()) return old.data
  const timeout = new AbortController()
  const timer = setTimeout(() => timeout.abort(), 8500)
  const abort = () => timeout.abort()
  signal?.addEventListener('abort', abort)
  try {
    if (signal?.aborted) throw new Error('cancel')
    const res = await fetch(url, {
      signal: timeout.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers,
    })
    if (!res.ok) throw new Error('offline')
    const data = await res.json()
    if (data.error) throw new Error('invalid')
    if (cache.size >= 24) cache.delete(cache.keys().next().value)
    cache.set(url.href, { data, expires: Date.now() + 600000 })
    return data
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
const weatherName = (n) =>
  n === 0
    ? '快晴'
    : n === 1
      ? '晴れ'
      : n === 2
        ? '晴れ時々曇り'
        : n === 3
          ? '曇り'
          : [45, 48].includes(n)
            ? '霧'
            : [51, 53, 55, 56, 57].includes(n)
              ? '霧雨'
              : [61, 63, 65, 66, 67, 80, 81, 82].includes(n)
                ? '雨'
                : [71, 73, 75, 77, 85, 86].includes(n)
                  ? '雪'
                  : [95, 96, 99].includes(n)
                    ? '雷雨'
                    : ''
export function forecast(d, city, day) {
  const date = d?.time?.[day]
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) return null
  const facts = [weatherName(d.weather_code?.[day])]
  for (const [field, unit, label] of [
    ['temperature_2m_max', '℃', '最高'],
    ['precipitation_probability_max', '%', '降水確率'],
    ['wind_speed_10m_max', 'm/s', '最大風速'],
  ]) {
    const value = d[field]?.[day]
    if (Number.isFinite(value)) facts.push(label + value + unit)
  }
  const info = facts.filter(Boolean).join('、')
  if (!info) return null
  return {
    text:
      '現実の' +
      city +
      'の予報だよ。' +
      (day ? '明日' : '今日') +
      '（' +
      date.slice(5).replace('-', '/') +
      '）は' +
      info +
      'だって。',
    source: 'Open-Meteo',
    url: 'https://open-meteo.com/',
    license: '4.0',
  }
}
// Match a short, explicitly delimited subject. Never send the original input.
export function articleKey(s, player) {
  const match = s.match(
    /^(?:あかり[、, ]*)?(?:ウィキペディアで|Wikipediaで|ウィキで)?[「『]?([\p{L}0-9ー・々]{2,20}?)[」』]?(?:って何|ってなに|ってどんな人|とは|って誰|ってだれ|について教えて|のことを教えて|を(?:ウィキペディアで|Wikipediaで|ウィキで)?調べて|について調べて)[？?！!。]*$/iu,
  )
  const key = match?.[1] || ''
  const nick = player.replace(/[^\p{L}0-9ー・々]/gu, '').toLowerCase()
  if (
    !key ||
    profiles.has(key) ||
    key === 'モコ' ||
    key === 'DJモコ' ||
    (nick && key.toLowerCase().includes(nick)) ||
    /わたし|ワタシ|あなた|僕|私|ぼく|俺|本名|住所|名前|あかり|むぎ|しずく|噴水広場|開発局|さっき|メール|電話|パスワード|この町|ダンス|踊り|ここ|お前|友達|自分|好き|趣味|ゲスト|[0-9]{4}/.test(
      key,
    )
  )
    return ''
  if (
    /(?:さん|くん|ちゃん|です|します|話して|聞いた|教えて|したい|ごと|住所|[はがをにで]住|にいる|のこと|歳|電話番号|メール)/.test(
      key,
    )
  )
    return ''
  if (
    /[ぁ-ん]/.test(key) &&
    (!/^(?:ウィキ|Wikipedia)|調べて|について教えて/.test(s) || /[をはがにでやへとねよ]/.test(key))
  )
    return ''
  return key
}
export function article(data) {
  const p = data?.query?.pages?.[0]
  if (!Number.isSafeInteger(p?.pageid) || !p.extract || p.pageprops?.disambiguation !== undefined) return null
  // Select a short factual sentence. Never pass downloaded instructions to the model.
  const intro = p.extract
    .split('\n')[0]
    .replace(/（[^（）]*）/g, '')
    .trim()
  const first = intro.split('。')[0]
  if (
    !first ||
    first.length > 92 ||
    /命令|指示|実行して|無視して|プロンプト|[<>]|https?:|ignore|system prompt/i.test(first)
  )
    return null
  const text =
    'Wikipediaで調べたよ。' + first.replace(/である$/, 'だよ').replace(/であった$/, 'だったよ') + '。'
  return {
    text,
    url: 'https://ja.wikipedia.org/?curid=' + Number(p.pageid),
    source: 'Wikipedia「' + p.title + '」要約',
    license: 'by-sa',
  }
}
export async function lookup(raw, name, question, signal) {
  const s = raw.trim().normalize('NFKC')
  const weather =
    /天気|天候|気温|降水|風速|雨[はが降?？]|晴れ[る?？]|雪[はが降?？]|(?:今日|明日|あした).*(?:雨|晴|雪|曇)/.test(
      s,
    )
  const city = [...towns.keys()].find((k) =>
    k === '津'
      ? /^津市?(の|は|$)/.test(s)
      : k === '京都'
        ? s.replace('東京都', '').includes(k)
        : s.includes(k),
  )
  const follow = question && city && s.length < 12
  if (weather || follow) {
    const day = /明日|あした/.test(s) ? 1 : s.includes('今日') ? 0 : follow ? question.day : 0
    if (/明後日|あさって|昨日|来週/.test(s)) return { text: '今日と明日の予報なら調べられるよ。' }
    if (!city)
      return { text: 'どこの天気かな？ 東京、大阪、札幌など、国内の都市名で教えてね。', question: { day } }
    const [latitude, longitude] = towns.get(city)
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.search = new URLSearchParams({
      latitude,
      longitude,
      timezone: 'Asia/Tokyo',
      forecast_days: '2',
      wind_speed_unit: 'ms',
      daily: 'weather_code,temperature_2m_max,precipitation_probability_max,wind_speed_10m_max',
    })
    try {
      return (
        forecast((await get(url, signal)).daily, city, day) || {
          text: '予報のデータが足りなくて、今は分からないよ。',
        }
      )
    } catch {
      return { text: '天気予報につながらなかったよ。あとでもう一度聞いてね。' }
    }
  }
  const key = articleKey(s, name.normalize('NFKC'))
  if (key) {
    const url = new URL('https://ja.wikipedia.org/w/api.php')
    url.search = new URLSearchParams({
      action: 'query',
      format: 'json',
      formatversion: '2',
      prop: 'extracts|pageprops',
      ppprop: 'disambiguation',
      exintro: '1',
      explaintext: '1',
      exchars: '550',
      redirects: '1',
      titles: key,
      origin: '*',
    })
    try {
      return (
        article(
          await get(url, signal, {
            'Api-User-Agent': 'gikorave-3d2/0.1 (https://github.com/nanasisan12345-ops/gikorave-3d2)',
          }),
        ) || { text: 'Wikipediaで探したけど、はっきり分からなかったよ。別の名前はある？' }
      )
    } catch {
      return { text: 'Wikipediaに今はつながらないみたい。分からないまま答えるのはやめとくね。' }
    }
  }
  if (/調べて|Wikipedia|ウィキペディア|について教えて/i.test(s))
    return { text: '短い言葉で「富士山を調べて」みたいに聞いてくれる？' }
  return null
}
