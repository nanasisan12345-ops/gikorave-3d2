// The language that was chosen, shared with the game. Nobody is sent away from a page without having chosen:
// a visitor whose browser is not in Japanese is only shown where the English page is.
const shown = document.documentElement.lang, link = document.querySelector('a.lang')
const keep = lang => { try { localStorage.setItem('gikorave.language', lang) } catch {} }
if (link) {
  let chosen
  try { chosen = localStorage.getItem('gikorave.language') } catch {}
  link.onclick = () => keep(link.lang)
  if (shown === 'en') document.querySelectorAll('a[href$="play/"], a.mini, footer a:last-child').forEach(a => a.addEventListener('click', () => keep('en')))
  else if (chosen === 'en') location.replace(link.href + location.hash)
  else if (!chosen && !/^ja\b/i.test(navigator.language)) {
    const band = document.createElement('a')
    band.className = 'band'
    band.lang = 'en'
    band.href = link.href
    band.textContent = 'This page is available in English →'
    band.onclick = link.onclick
    document.body.prepend(band)
  }
}
// What the keeper added to the list of what is new, or wrote anew. Without an answer the page stays as it is.
const news = document.querySelector('#updates')
if (news) fetch('https://gikorave-multiplayer.dropvault.workers.dev/news', { credentials: 'omit' }).then(r => r.ok ? r.json() : {}).then(({ news: changes = [] }) => {
  const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e }
  const dated = date => new Intl.DateTimeFormat(shown === 'en' ? 'en-US' : 'ja-JP', { timeZone: 'UTC', dateStyle: shown === 'en' ? 'medium' : 'long' }).format(new Date(date))
  for (const n of changes) {
    const old = news.querySelector('[data-id="' + CSS.escape(n.id) + '"]')
    if (n.gone) { old?.remove(); continue }
    const [title, lines] = (shown === 'en' ? n.en : null) ?? n.ja, one = el('article'), time = el('time', dated(n.date)), list = el('ul')
    time.dateTime = n.date
    list.append(...lines.map(l => el('li', l)))
    one.append(time, el('h3', title), list)
    old?.remove()
    const next = [...news.querySelectorAll('article')].find(a => a.querySelector('time').dateTime <= n.date)
    next ? next.before(one) : news.querySelector('details .updates').append(one)
  }
}).catch(() => {})
const rail = document.querySelector('.rail')
if (rail) {
  const buttons = document.querySelectorAll('.row button')
  function update() {
    buttons[0].disabled = rail.scrollLeft <= 1
    buttons[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1
  }
  buttons.forEach((button, i) => button.onclick = () => {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft
    rail.scrollBy({left:(i ? 1 : -1) * step, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
  })
  rail.addEventListener('scroll', update)
  window.addEventListener('resize', update)
  update()
}
const field = document.querySelector('#q')
if (field) {
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, c=>String.fromCharCode(c.charCodeAt(0)-96))
  const items = Array.from(document.querySelectorAll('.answers section'), section => ({
    section, link:document.querySelector('aside a[href="#'+section.id+'"]'),
    topics:Array.from(section.querySelectorAll('article'), node=>({
      node, text:normalize(section.querySelector('h2').textContent+' '+node.textContent)
    }))
  }))
  function search() {
    const terms = normalize(field.value.trim()).split(/\s+/)
    let total = 0
    for (const {section,link,topics} of items) {
      let count = 0
      for (const {node,text} of topics) {
        node.hidden = !terms.every(term => text.includes(term))
        if (!node.hidden) count++
      }
      section.hidden = link.hidden = !count
      total += count
    }
    document.querySelector('#result').textContent = shown === 'en'
      ? total ? total+(total === 1 ? ' topic' : ' topics') : 'Nothing found. Try a shorter word, or clear the box.'
      : total ? total+'件の項目' : '見つかりません。短い言葉で検索するか、入力を消してください。'
  }
  field.addEventListener('input',search)
  search()
}
