export const walls = [
  { id:'plaza', name:'噴水広場', x:-3.6, z:-7.55, y:0, dir:.57 },
  { id:'hill', name:'高台', x:20, z:7, y:4.5, dir:Math.PI },
]
export const categories = ['ひとこと','配信予定','イベント','対局募集']
export const lifetime = 24*60*60*1000
export const noteLimit = 80
export const capacity = 12
export const perWriter = 3
export const cooldownMs = 60000

// Spaces are taken out to find what was spaced out on purpose. In English that would make an address of
// the end of one sentence and the start of the next, and a LINE of the end of "online".
const endings = 'com|net|org|jp|io|gg|tv|co|xyz|dev'
const sentence = new RegExp('([a-z0-9\'")])\\.\\s+(?!(?:' + endings + ')(?![a-z]))(?=(?:i|a|[a-z\']{2,})(?![a-z]))', 'g')
export function checkNote(value, most = noteLimit) {
  if (typeof value !== 'string' || !value.trim() || Array.from(value).length > most ||
      /[\p{Cc}\p{Cf}]/u.test(value)) return '改行なしで' + most + '文字以内にしてください'
  const said = value.normalize('NFKC').toLowerCase(), s = said.replace(sentence,'$1|').replace(/\s/g,'')
  if (/https?:?|www[.。]|[a-z0-9-]+[.。][a-z]{2,}|[@＠]|(?:\d{1,3}\.){3}\d|(?<![a-z])line(?![a-z])|(?:discord|インスタ|twitter|電話|メール|連絡先|住所|本名|郵便番号)|(?:\d[-().ー]*){7}|[市区町村郡].{0,12}(丁目|番地)|\d+丁目|\d+-\d+-\d+/.test(s) || /\bline\s*(?:id\b|[:@])/.test(said))
    return 'URL・連絡先・個人情報は書けません'
  if (/死ね|殺す|しねよ|ころすぞ|くたばれ|消えろ/.test(s.replace(/[\p{P}\p{S}]/gu,''))) return '言葉を見直してください'
  return ''
}
