// The locker on paper: a small picture of every prize, a shadow of those still missing.
import { portraits } from './portraits.js'
import { kinds, pieces, prizes } from './prizes.js'

export function showPrizes(panel, own, renderer) {
  const look = portraits(renderer, prizes.map(p => 'plush-' + p.id), { turn: [0, -.28, 0], fit: false, eye: [0, .10, .66], look: [0, .018, 0] }), all = kinds(own) === prizes.length
  panel('自分の景品ロッカー', `<p>${pieces(own) ? `${kinds(own)} / ${prizes.length}種類　ぜんぶで${pieces(own)}こ${all ? '　<b>コンプリート！</b>' : ''}` : 'まだからっぽです。となりの「まるぬいキャッチ」で取った景品が、ここにならびます。'}</p>
    <div class="prizeShelf">${prizes.map(p => own[p.id] ? `<figure${p.rare ? ' class="rare"' : ''}><img src="${look['plush-' + p.id]}" alt=""><figcaption>${p.name}<b>×${own[p.id]}</b></figcaption></figure>` : `<figure class="lack"><img src="${look['plush-' + p.id]}" alt=""><figcaption>？？？</figcaption></figure>`).join('')}</div>
    <p><small>このロッカーには、見る人それぞれの景品がならびます。</small></p>`)
}
