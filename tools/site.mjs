import { mkdir, copyFile, writeFile } from 'node:fs/promises'
import { sections } from './guide.mjs'

const url = 'https://gikorave-3d2.pages.dev/'
const name = 'gikorave-3d2'
const about = 'ギコっぽいぽいから生まれた3Dの街。高台やお店を歩き回って、みんなと過ごせるブラウザの町です。登録不要・無料。16歳以上。'
const pages = {
  '': ['ギコっぽいぽい 3D｜海辺の街で遊べる3Dチャット', about],
  'play/': ['街へ入る｜ギコっぽいぽい 3D', 'アバターを選んで、ギコっぽいぽいの世界から生まれた3Dの街へ。ブラウザでチャットやゲーム、音楽を一緒に楽しめます。16歳以上。'],
  'help/': ['遊び方・ヘルプ｜ギコっぽいぽい 3D', 'ギコっぽいぽい 3Dの操作や町の案内を検索できます。ポイと銀行の合言葉、釣り、配信、接続できないときの対処も紹介。'],
}
function meta(path) {
  const [label, description] = pages[path]
  const title = label + ' | ' + name
  return `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url + path}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ja_JP">
<meta property="og:site_name" content="gikorave-3d2">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url + path}">
<meta property="og:image" content="${url}night.jpg">
<meta property="og:image:alt" content="高台から見た観覧車と灯台の夜景">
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
const arrow = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const logo = `<svg viewBox="0 0 48 42" width="42" height="37" aria-hidden="true"><path fill="currentColor" d="M3 30 9 3l13 10h5L40 3l6 27Q45 40 24 40T3 30"/><path stroke="#0b1427" stroke-width="2.8" fill="none" d="M14 22v5m20-5v5M20 31l4-6 4 6Z"/></svg>gikorave<span>-3d2</span>`
function shell(path, content, githubPages = false) {
  const root = path ? '../' : './'
  const play = githubPages ? root : root + 'play/'
  return `<!doctype html><html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#12192b">
${meta(path)}
<link rel="stylesheet" href="${root}guide.css"><script defer src="${root}guide.js"></script>
</head><body>
<header><nav class="wrap"><a class="brand" href="${root}">${logo}</a>
<a class="places" href="${githubPages ? url : root}#spots">街の見どころ</a>
${githubPages ? '' : `<a href="${path ? root : './help/'}">${path ? 'トップ' : 'ヘルプ'}</a>`}
<a class="mini" href="${play}">街へ入る ${arrow}</a></nav></header>
<main>${content}</main>
<footer class="wrap"><a class="brand" href="${root}">${logo}</a><a href="${root}help/#privacy">年齢制限とプライバシー</a><a href="${play}">ゲームを開く ↗</a></footer>
</body></html>`
}
const home = `
<section class="hero">
<img class="scene" src="night.jpg" fetchpriority="high" alt="観覧車と灯台が光る夜の高台に立つ、白い猫のアバター">
<div class="wrap"><div class="copy">
<div class="eyebrow"><i></i> 海辺の町　/　みんなと遊ぶ</div>
<h1>ギコっぽいぽいから<br>生まれた、<em>3Dの街。</em></h1>
<p>高台やお店を歩き回って、<br>みんなと過ごせるブラウザの町です。</p>
<div class="actions"><a class="cta" href="./play/">街へ入る ${arrow}</a><div><strong>登録不要・無料</strong><small>16歳以上の方が対象です</small></div></div>
</div></div><div class="caption"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22S4 13 4 9a8 8 0 1 1 16 0c0 4-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/></svg>高台からの夜景</div>
</section>
<section class="wrap tour" id="spots">
<div class="row"><h2><b>✦</b> 街の見どころ</h2><button aria-label="前の場所">${arrow}</button><button aria-label="次の場所">${arrow}</button></div>
<div class="rail" tabindex="0" aria-label="街の見どころを横にスクロール">${spots.map(([id,title,copy,section],i)=>`
<a class="spot" href="./help/#${section}"><div><img src="${id}.jpg" loading="lazy" alt="${title}のゲーム画面"><span>0${i+1}</span></div>
<h3>${title} ${arrow}</h3><p>${copy}</p></a>`).join('')}</div>
</section>
<section class="wrap more"><h2>まずは、どこへ行こう？</h2><p>操作や遊び方は、ヘルプで検索できます。</p><a class="mini" href="./help/">ヘルプを開く ${arrow}</a><p>次回からは「<a href="./play/">街へ入る</a>」のリンク先をブックマークすると、直接入室画面を開けます。</p></section>`

function help() {
  return `<div class="wrap help"><h1>遊び方・ヘルプ</h1>
<label class="search"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg><input id="q" type="search" placeholder="釣り、ATM、配信などを検索" aria-label="ヘルプを検索"></label>
<p id="result" role="status"></p><div class="columns">
<aside><strong>目次</strong>${sections.map(([id,title])=>`<a href="#${id}">${title}</a>`).join('')}</aside>
<div class="answers">${sections.map(([id,title,...topics])=>`<section id="${id}"><h2>${title}</h2>${topics.map(([q,a])=>`<article><h3>${q}</h3><p>${a}</p></article>`).join('')}<a href="#q">↑ 検索に戻る</a></section>`).join('')}</div></div></div>`
}

export async function publishSite(game, { githubPages = false } = {}) {
  for (const dir of ['play','help']) await mkdir('dist/' + dir, {recursive:true})
  // Keep a single copy of the game. The original GitHub URL remains the entry point.
  const base = githubPages ? '' : '<base href="../">'
  const entry = game.replace('<title>gikorave-3d2</title>', () => base + meta('play/'))
  const guide = shell('help/',help(),githubPages)
  await writeFile('dist/help/index.html', githubPages ? guide.replaceAll('href="../play/"','href="../"') : guide)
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
  await writeFile('dist/index.html', shell('',home))
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages).map(p=>'<url><loc>'+url+p+'</loc></url>').join('\n')}
</urlset>`)
  await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+url+'sitemap.xml\n')
  for (const [id] of spots) await copyFile('docs/preview/'+(['cruise','piano-dusk'].includes(id)?'harbor/':'')+id+'.jpg','dist/'+id+'.jpg')
  await copyFile('docs/preview/harbor/hill-night.jpg','dist/night.jpg')
}
