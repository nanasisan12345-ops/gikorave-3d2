import { mkdir, copyFile, writeFile } from 'node:fs/promises'
import { sections } from './guide.mjs'
import { sections as sectionsEn } from './guide-en.mjs'
import { updates, updatesHtml } from '../src/updates.js'

const url = 'https://gikorave-3d2.pages.dev/'
const name = 'gikorave-3d2'
const about = 'ギコっぽいぽいから生まれた3Dの街。高台やお店を歩き回って、みんなと過ごせるブラウザの町です。登録不要・無料。16歳以上。'
const pages = {
  '': ['ギコっぽいぽい 3D｜海辺の街で遊べる3Dチャット', about],
  'play/': ['街へ入る｜ギコっぽいぽい 3D', 'アバターを選んで、ギコっぽいぽいの世界から生まれた3Dの街へ。ブラウザでチャットやゲーム、音楽を一緒に楽しめます。16歳以上。'],
  'help/': ['遊び方・ヘルプ｜ギコっぽいぽい 3D', 'ギコっぽいぽい 3Dの操作や町の案内を検索できます。ポイと銀行の合言葉、釣り、配信、接続できないときの対処も紹介。'],
  'en/': ['Giko 3D Town: a 3D chat town by the sea', 'A 3D town born from the world of Gikopoipoi. Walk around the hill and the shops and spend time together, right in your browser. Free, no sign-up. Ages 16 and over.'],
  'en/help/': ['How to play & Help: Giko 3D Town', 'Search the controls and the places of the town. Also covers Poi and the bank, fishing, streaming, and what to do when you cannot connect.'],
}
const english = path => path.startsWith('en/')
// The same page in the other language, for the pages that have one.
const other = path => english(path) ? path.slice(3) : 'en/' + path
function meta(path) {
  const [label, description] = pages[path]
  const title = label + ' | ' + name
  const en = english(path), ja = en ? other(path) : path
  const pair = pages['en/' + ja] ? `
<link rel="alternate" hreflang="ja" href="${url + ja}">
<link rel="alternate" hreflang="en" href="${url}en/${ja}">
<link rel="alternate" hreflang="x-default" href="${url + ja}">` : ''
  return `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url + path}">${pair}
<meta property="og:type" content="website">
<meta property="og:locale" content="${en ? 'en_US' : 'ja_JP'}">
<meta property="og:site_name" content="gikorave-3d2">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url + path}">
<meta property="og:image" content="${url}night.jpg">
<meta property="og:image:alt" content="${en ? 'The Ferris wheel and the lighthouse at night, seen from the hill' : '高台から見た観覧車と灯台の夜景'}">
<meta name="twitter:card" content="summary_large_image">`
}
const spots = [
  ['piano-dusk','高台と港','高台でラヂヲを聴いたら、灯りをたどって桟橋へ。ピアノの椅子に座ると、その時間だけの曲が始まります。','music'],
  ['club','Neon Club','ネオンの下で、誰かと同じ曲に合わせて踊ろう。ロボットから盆踊りまで、踊り方は8種類。','music'],
  ['crane-game','ゲームセンター','奥のゲームコーナーでクレーンを動かして、ねらった子をつかめるかな。取れたぬいぐるみは自分のロッカーに並びます。','arcade'],
  ['karaoke','カラオケボックス','次に歌う曲を予約して、順番が来たら歌詞を追いかけよう。聴く人もリズムに乗って手拍子を。','music'],
  ['fishing','海辺の釣り','ウキが沈んだら、魚との引っ張り合い。釣果を売りに行くか、囲炉裏で焼いて分けるかはあなた次第。','life'],
  ['cruise','灯台の島','桟橋から船に乗って、海の向こうの灯台へ。町を振り返ると、高台とは違う景色が見えます。','map'],
]
const spotsEn = {
  'piano-dusk': ['The hill and the harbor','Listen to the radio on the hill, then follow the lights down to the pier. Sit at the piano and a piece for that time of day begins.'],
  club: ['Neon Club','Dance under the neon lights to the same song as everybody else. There are 8 dances, from the robot to the bon dance.'],
  'crane-game': ['Game Center','Move the crane in the Game Corner. Can you catch the plush you want? What you win is kept in your own locker.'],
  karaoke: ['Karaoke Box','Queue your next song and follow the lyrics when it is your turn. Listeners clap along to the beat.'],
  fishing: ['Fishing by the sea','When the float goes under, the tug of war begins. Sell your catch, or grill it at the hearth and share it.'],
  cruise: ['Lighthouse Island','Take the boat from the pier to the lighthouse across the water, and look back at the town from the other side.'],
}
// Everything the shell and the pages say, in both languages.
const words = {
  ja: { spots: '街の見どころ', news: '更新情報', home: 'トップ', help: 'ヘルプ', enter: '街へ入る', privacy: '年齢制限とプライバシー', open: 'ゲームを開く ↗', lang: 'English', older: '以前の更新を見る',
    scene: '観覧車と灯台が光る夜の高台に立つ、白い猫のアバター', eyebrow: '海辺の町　/　みんなと遊ぶ', title: 'ギコっぽいぽいから<br>生まれた、<em>3Dの街。</em>', lead: '高台やお店を歩き回って、<br>みんなと過ごせるブラウザの町です。', free: '登録不要・無料', age: '16歳以上の方が対象です', caption: '高台からの夜景',
    before: '前の場所', after: '次の場所', rail: '街の見どころを横にスクロール', shot: t => t + 'のゲーム画面', where: 'まずは、どこへ行こう？', find: '操作や遊び方は、ヘルプで検索できます。', openHelp: 'ヘルプを開く', again: a => '次回からは「' + a + '」のリンク先をブックマークすると、直接入室画面を開けます。',
    guide: '遊び方・ヘルプ', hint: '釣り、ATM、配信などを検索', search: 'ヘルプを検索', contents: '目次', back: '↑ 検索に戻る' },
  en: { spots: 'Places to see', news: 'What\'s new', home: 'Home', help: 'Help', enter: 'Enter the town', privacy: 'Age limit & privacy', open: 'Open the game ↗', lang: '日本語', older: 'Earlier updates',
    scene: 'A white cat avatar on the hill at night, with the Ferris wheel and the lighthouse shining', eyebrow: 'A seaside town　/　Play together', title: 'A 3D town<br>born from <em>Gikopoipoi.</em>', lead: 'Walk around the hill and the shops,<br>and spend time together in your browser.', free: 'Free, no sign-up', age: 'For ages 16 and over', caption: 'Night view from the hill',
    before: 'Previous place', after: 'Next place', rail: 'Scroll sideways through the places to see', shot: t => t + ' in the game', where: 'Where shall we go first?', find: 'Search the Help page for controls and how to play.', openHelp: 'Open Help', again: a => 'Next time, bookmark "' + a + '" to open the entry screen directly.',
    guide: 'How to play & Help', hint: 'Search: fishing, ATM, streaming…', search: 'Search Help', contents: 'Contents', back: '↑ Back to search' },
}
const arrow = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const logo = `<svg viewBox="0 0 48 42" width="42" height="37" aria-hidden="true"><path fill="currentColor" d="M3 30 9 3l13 10h5L40 3l6 27Q45 40 24 40T3 30"/><path stroke="#0b1427" stroke-width="2.8" fill="none" d="M14 22v5m20-5v5M20 31l4-6 4 6Z"/></svg>gikorave<span>-3d2</span>`
function shell(path, content, githubPages = false) {
  const en = english(path), w = words[en ? 'en' : 'ja'], root = '../'.repeat(path.split('/').length - 1) || './'
  // The front page of this language; on GitHub Pages that address is the game itself.
  const front = en && !githubPages ? root + 'en/' : root, play = githubPages ? root : root + 'play/'
  const start = path.endsWith('help/')
  return `<!doctype html><html lang="${en ? 'en' : 'ja'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#12192b">
${meta(path)}
<link rel="stylesheet" href="${root}guide.css"><script defer src="${root}guide.js"></script>
</head><body>
<header><nav class="wrap"><a class="brand" href="${front}">${logo}</a>
<a class="places" href="${githubPages ? url + (en ? 'en/' : '') : front}#spots">${w.spots}</a>
<a class="places" href="${githubPages ? url + (en ? 'en/' : '') : front}#updates">${w.news}</a>
${githubPages ? '' : `<a href="${start ? front : './help/'}">${start ? w.home : w.help}</a>`}
<a class="lang" href="${root}${other(path)}" lang="${en ? 'ja' : 'en'}" hreflang="${en ? 'ja' : 'en'}">${w.lang}</a>
<a class="mini" href="${play}">${w.enter} ${arrow}</a></nav></header>
<main>${content}</main>
<footer class="wrap"><a class="brand" href="${front}">${logo}</a><a href="${root}${en ? 'en/' : ''}help/#privacy">${w.privacy}</a><a href="${play}">${w.open}</a></footer>
</body></html>`
}
function home(lang) {
  const w = words[lang], root = lang === 'en' ? '../' : './'
  return `
<section class="hero">
<img class="scene" src="${root}night.jpg" fetchpriority="high" alt="${w.scene}">
<div class="wrap"><div class="copy">
<div class="eyebrow"><i></i> ${w.eyebrow}</div>
<h1>${w.title}</h1>
<p>${w.lead}</p>
<div class="actions"><a class="cta" href="${root}play/">${w.enter} ${arrow}</a><div><strong>${w.free}</strong><small>${w.age}</small></div></div>
</div></div><div class="caption"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22S4 13 4 9a8 8 0 1 1 16 0c0 4-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/></svg>${w.caption}</div>
</section>
<section class="wrap tour" id="spots">
<div class="row"><h2><b>✦</b> ${w.spots}</h2><button aria-label="${w.before}">${arrow}</button><button aria-label="${w.after}">${arrow}</button></div>
<div class="rail" tabindex="0" aria-label="${w.rail}">${spots.map(([id,...ja],i)=>{
  const section = ja[2], [title,copy] = lang === 'en' ? spotsEn[id] : ja
  return `
<a class="spot" href="./help/#${section}"><div><img src="${root}${id}.jpg" loading="lazy" alt="${w.shot(title)}"><span>0${i+1}</span></div>
<h3>${title} ${arrow}</h3><p>${copy}</p></a>`}).join('')}</div>
</section>
<section class="wrap news" id="updates"><h2><b>✦</b> ${w.news}</h2>${updatesHtml(lang, 0, 2)}<details><summary>${w.older}</summary>${updatesHtml(lang, 2, updates.length)}</details></section>
<section class="wrap more"><h2>${w.where}</h2><p>${w.find}</p><a class="mini" href="./help/">${w.openHelp} ${arrow}</a><p>${w.again('<a href="' + root + 'play/">' + w.enter + '</a>')}</p></section>`
}

function help(lang) {
  const w = words[lang], list = lang === 'en' ? sectionsEn : sections
  return `<div class="wrap help"><h1>${w.guide}</h1>
<label class="search"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg><input id="q" type="search" placeholder="${w.hint}" aria-label="${w.search}"></label>
<p id="result" role="status"></p><div class="columns">
<aside><strong>${w.contents}</strong>${list.map(([id,title])=>`<a href="#${id}">${title}</a>`).join('')}</aside>
<div class="answers">${list.map(([id,title,...topics])=>`<section id="${id}"><h2>${title}</h2>${topics.map(([q,a])=>`<article><h3>${q}</h3><p>${a}</p></article>`).join('')}<a href="#q">${w.back}</a></section>`).join('')}</div></div></div>`
}

export async function publishSite(game, { githubPages = false } = {}) {
  for (const dir of ['play','help','en/help']) await mkdir('dist/' + dir, {recursive:true})
  // Keep a single copy of the game. The original GitHub URL remains the entry point.
  const base = githubPages ? '' : '<base href="../">'
  const entry = game.replace('<title>gikorave-3d2</title>', () => base + meta('play/'))
  for (const [path,lang] of [['help/','ja'],['en/help/','en']]) {
    const guide = shell(path,help(lang),githubPages)
    await writeFile('dist/' + path + 'index.html', githubPages ? guide.replaceAll('../play/"','../"') : guide)
  }
  for (const f of ['guide.css','guide.js']) await copyFile('tools/'+f,'dist/'+f)
  if (githubPages) {
    await writeFile('dist/index.html', entry)
    await writeFile('dist/play/index.html', `<!doctype html><html lang="ja"><meta charset="utf-8">
${meta('play/')}
<script>location.replace('../' + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=../"></noscript>
<a href="../">街へ入る</a></html>`)
    return
  }
  await writeFile('dist/play/index.html', entry)
  await writeFile('dist/index.html', shell('',home('ja')))
  await writeFile('dist/en/index.html', shell('en/',home('en')))
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages).map(p=>'<url><loc>'+url+p+'</loc></url>').join('\n')}
</urlset>`)
  await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+url+'sitemap.xml\n')
  for (const [id] of spots) await copyFile('docs/preview/'+(['cruise','piano-dusk'].includes(id)?'harbor/':'')+id+'.jpg','dist/'+id+'.jpg')
  await copyFile('docs/preview/harbor/hill-night.jpg','dist/night.jpg')
}
