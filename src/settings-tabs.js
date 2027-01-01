// The settings in tabs, like those of a game. The tab that was open is open again the next time.
let last = 'general'
export const tabs = [['general', '全般'], ['display', '画面'], ['sound', '音'], ['sky', '時間と天気'], ['chat', 'チャット']]

// `parts` holds the fields of each tab.
export const settingsHtml = parts =>
  '<div class="setTabs" role="tablist" aria-label="設定の種類">' + tabs.map(([id, name]) =>
    `<button type="button" role="tab" id="setTab-${id}" data-tab="${id}" aria-controls="set-${id}">${name}</button>`).join('') + '</div>' +
  tabs.map(([id]) => `<section class="setPage" role="tabpanel" id="set-${id}" aria-labelledby="setTab-${id}">${parts[id]}</section>`).join('')

export function mountTabs(root, scroller) {
  const keys = [...root.querySelectorAll('[role=tab]')]
  const open = (id, focus) => {
    last = id
    for (const k of keys) {
      const on = k.dataset.tab === id
      k.setAttribute('aria-selected', on)
      k.tabIndex = on ? 0 : -1
      root.querySelector('#set-' + k.dataset.tab).hidden = !on
      if (on && focus) k.focus()
    }
    if (scroller) scroller.scrollTop = 0
  }
  keys.forEach((k, i) => {
    k.onclick = () => open(k.dataset.tab)
    k.onkeydown = e => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: keys.length - 1 }[e.key]
      if (to === undefined) return
      e.preventDefault()
      open(keys[(to + keys.length) % keys.length].dataset.tab, true)
    }
  })
  open(last)
}
