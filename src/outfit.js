// Stable numeric item and palette IDs, in wire order. Zero restores the original layer.
export const wardrobe = [
  ['帽子', ['なし', 'キャップ', '麦わら帽子', 'ニット帽', 'サンタ帽']],
  ['顔まわり', ['なし', '丸めがね', 'サングラス', 'ヘッドホン']],
  ['首もと', ['なし', 'リボン', 'スカーフ', 'マフラー']],
  ['服', ['なし', 'エプロン', 'ベスト']],
  ['体', ['元の色', '白', 'クリーム', '桜', '空', 'ミント', '藤'], ['', '#fffefa', '#ffedc7', '#ffdce3', '#d4efff', '#c7f4e0', '#eadfff']],
  ['線', ['元の色', '黒', 'こげ茶', '藍', '深緑', 'ぶどう'], ['', '#171820', '#57352a', '#243761', '#18453d', '#552b51']],
  ['ほっぺ', ['元のまま', 'なし', '桃', 'あんず', '紅', 'ラベンダー'], ['', '', '#ff99ad', '#f59b6d', '#ef516a', '#b988e4']],
  ['小物の色', ['朱', '海', '若葉', '山吹', 'すみれ', '桜', '墨'], ['#e84646', '#3084dc', '#25ad91', '#ffb53a', '#9562d4', '#e66699', '#343b55']],
]
export const plain = Object.freeze(wardrobe.map(() => 0))
export const validOutfit = value => Array.isArray(value) && value.length === wardrobe.length &&
  wardrobe.every(([, choices], i) => Number.isInteger(value[i]) && value[i] >= 0 && value[i] < choices.length)
export const outfitKey = 'gikorave-3d2.outfit.v1'
export const suitKey = 'gikorave-3d2.outfit.keeper.v1'
export function restoreOutfit(key = outfitKey) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    if (validOutfit(value)) return value
  } catch {}
  return plain
}
// What is worn with the usual character and what with the suit of the keeper, kept apart: a colour
// that was chosen for a cat is not for the suit. The first time it takes over the things alone.
export function outfits() {
  let usual = restoreOutfit(), suit = null
  const keep = (key, values) => {
    try { localStorage.setItem(key, JSON.stringify(values)); return true } catch { return false }
  }
  function first() {
    let had = null
    try { had = localStorage.getItem(suitKey) } catch {}
    if (had) return restoreOutfit(suitKey)
    const things = usual.map((n, i) => i >= 4 && i <= 6 ? 0 : n)
    keep(suitKey, things)
    return things
  }
  const of = robe => robe ? suit ??= first() : usual
  return {
    of,
    put(player) {
      const values = of(player.robe)
      player.outfit = values.some(Boolean) ? values : undefined
    },
    save(robe, values) {
      robe ? suit = values : usual = values
      return keep(robe ? suitKey : outfitKey, values)
    },
  }
}

// What is worn in the bath: no hat, nothing round the neck, a wrap of cloth. Only drawn, never sent.
const wraps = new WeakMap(), bare = Object.freeze([0, 0, 0, 4, 0, 0, 0, 0])
export function bathing(outfit) {
  if (!outfit) return bare
  if (!wraps.has(outfit)) wraps.set(outfit, outfit.map((n, i) => i < 3 ? 0 : i === 3 ? 4 : n))
  return wraps.get(outfit)
}

// Under a hat the ears that stand up are tucked away. The headband of the festival staff is not a hat.
export const hatted = outfit => !!outfit?.[0] && outfit[0] !== 5
export function dress(base, outfit) {
  if (!outfit) return base
  const [, , , , body, line] = outfit
  return { ...base, outfit, ink: wardrobe[5][2][line] || base.ink, fur: wardrobe[4][2][body] || base.fur,
    shadow: body ? ['','#dce5ef','#ecd3a1','#f4bdcb','#b4d6ef','#a1d9c9','#cdbfe7'][body] : base.shadow }
}
