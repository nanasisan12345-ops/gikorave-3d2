// The list of today's films in the five rooms, to read and to choose a room from.
import { houses, bill, dayIn, programme, minutesOf, clock, clockText, lengthText, spell } from './cinema-films.js'
import { colors } from './cinema-print.js'

const safe = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export function filmList(now, broken) {
  return houses.map((house, h) => {
    const day = dayIn(now, h), show = programme(now, broken, h), next = show.next.film
    return `<section style="--room:${colors[h]}"><div class="filmRoom"><i>${h + 1}</i><b>${safe(house.name)}</b><small>${safe(house.genre)}</small><button data-room="${h}">入る</button></div>
<p>${show.playing ? `<em>上映中</em>${safe(show.film.title)}<small>のこり ${spell(show.film.long - show.at)}</small>` : next ? `<em class="rest">つぎ ${clockText(show.next.from)}</em>${safe(next.title)}<small>あと ${spell(show.next.wait)}</small>` : '本日はお休みです'}</p>
<ul>${bill(day, h).map((f, k) => `<li>${safe(f.title)}<small>毎時 ${minutesOf(day, k, h)}分から　${lengthText(f)}・${safe(f.note)}・${safe(f.by)}</small></li>`).join('')}</ul></section>`
  }).join('')
}
export function filmTable(panel, broken, enter) {
  const show = () => filmList(clock.now(), broken)
  panel('本日の上映表', `<p class="filmSay">5つの部屋で同時に上映しています。作品は毎日替わります。</p><div id="filmList">${show()}</div>`)
  const list = document.getElementById('filmList'), modal = document.getElementById('modal')
  list.onclick = e => { const b = e.target.closest('[data-room]'); if (b) { modal.close(); enter(+b.dataset.room) } }
  // The times go on while one reads.
  const timer = setInterval(() => { if (!modal.open || !list.isConnected) return clearInterval(timer); list.innerHTML = show() }, 5000)
}
