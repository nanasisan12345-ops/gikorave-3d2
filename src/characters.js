// Keep the original four indices for existing actors. Persist stable keys only.
export const characters = [
  ['white', 'しろ耳', '#fffefa', '#dce5ef', 1],
  ['blush', 'ほほ紅', '#fffaf6', '#f2dce0', 0.97],
  ['round', 'まる', '#fbfdff', '#dce5ef', 1.02],
  ['pup', 'たれ耳', '#fafffe', '#dae8ed', 1],
  ['bunny', '雪うさぎ', '#fffbfa', '#f2dce5', 1, 'animals'],
  ['bear', 'みつくま', '#edb26b', '#c28255', 1.04, 'animals'],
  ['sparrow', 'すずめ', '#b7754e', '#874c39', 0.88, 'animals'],
  ['tanuki', 'こだぬき', '#c99974', '#9e6550', 0.96, 'animals'],
  ['fox', 'こぎつね', '#fff6df', '#ffdbac', 1.02, 'animals'],
  ['frog', '雨がえる', '#aae482', '#70c696', 0.92, 'animals'],
  ['penguin', '波ペンギン', '#344565', '#23304d', 0.99, 'animals'],
  ['dj', '夜ねこ', '#464161', '#2d294a', 1, 'animals'],
  ['hook', 'かぎ尾', '#fffefd', '#e6e9ee', 0.97],
  ['doze', 'ねむ耳', '#fffefe', '#eee6ed', 0.93],
  ['lens', 'すまし', '#ffffff', '#e2e9ed', 1.03],
  ['rice', 'さんかく', '#fffffb', '#e5e9ef', 0.92],
  ['sprout', 'ふたば', '#fffefc', '#e7ebeb', 0.95],
  ['stripe', 'しま耳', '#fffeff', '#dce3ee', 1],
  ['breeze', '風まき', '#ffffff', '#dfeaf2', 1],
  ['moon', 'つき耳', '#fffdfa', '#f1e5e5', 0.92],
  ['apple', 'りんご耳', '#fffefd', '#e5ebed', 0.98, 'items'],
  ['noel', '雪ぼうし', '#fffdf9', '#ebe5e4', 0.98, 'items'],
  ['snow', '冬うさぎ', '#fffbfc', '#f4e3ea', 0.98, 'items'],
  ['holly', '冬めがね', '#ffffff', '#e5e9ed', 1, 'items'],
].map(([key, name, fur, shadow, size, group = 'aa']) => ({ key, name, fur, shadow, size, group }))

export const avatarKey = 'gikorave-3d2.avatar'
export function avatarIndex(key) {
  return Math.max(
    0,
    characters.findIndex((a) => a.key === key),
  )
}
export function restoreAvatar() {
  try {
    return avatarIndex(localStorage.getItem(avatarKey))
  } catch {
    return 0
  }
}
export function rememberAvatar(index) {
  try {
    localStorage.setItem(avatarKey, characters[index].key)
  } catch {
    /* Private browsing or storage disabled. The in-memory choice still works. */
  }
}
