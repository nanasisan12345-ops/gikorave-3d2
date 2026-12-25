// Makes the key of the keeper of the town and tells the Worker its fingerprint.
//   node tools/keeper-key.mjs <path of wrangler.js>
// The key is shown here once and written nowhere. Running this again makes a new one, and the
// one before, with every purse it had opened, is an ordinary one again.
import { spawnSync } from 'node:child_process'
import { webcrypto } from 'node:crypto'
import { phrase } from '../worker/words.js'
import { sealOf } from '../worker/bank.js'

globalThis.crypto ??= webcrypto
const wrangler = process.argv[2]
if (!wrangler) {
  console.log('使い方: node tools/keeper-key.mjs <wrangler.js の場所>')
  process.exit(1)
}
const key = [phrase(), phrase()].join('・').split('・').slice(0, 8).join('・')
const { status } = spawnSync(process.execPath, [wrangler, 'secret', 'put', 'KEEPER'], { input: await sealOf(key), stdio: ['pipe', 'ignore', 'inherit'], env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' } })
if (status) {
  console.log('街のサーバーに登録できませんでした。鍵は作られていません。')
  process.exit(1)
}
console.log('\n管理人の鍵ができました。この画面にしか出ません。紙などに書きとめてください。\n\n  ' + key + '\n\n街のしおかぜ銀行、3番窓口の「合言葉」→「別の端末の合言葉を入れる」に、この鍵を入れてください。\n人には教えないでください。\n')
