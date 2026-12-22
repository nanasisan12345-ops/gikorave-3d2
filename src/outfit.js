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
export function restoreOutfit() {
  try {
    const value = JSON.parse(localStorage.getItem(outfitKey))
    if (validOutfit(value)) return value
  } catch {}
  return plain
}

export function dress(base, outfit) {
  if (!outfit) return base
  const [, , , , body, line] = outfit
  return { ...base, outfit, ink: wardrobe[5][2][line] || base.ink, fur: wardrobe[4][2][body] || base.fur,
    shadow: body ? ['','#dce5ef','#ecd3a1','#f4bdcb','#b4d6ef','#a1d9c9','#cdbfe7'][body] : base.shadow }
}
