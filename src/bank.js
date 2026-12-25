// The line between this page and the purse the town keeps for its visitor. An action is worked
// out here at once, sent with a number, and replaced by what the server says. What was under
// way when the connection broke is sent again with the same number, and counts once.
import { act, ball, nothing } from './ledger.js'

const store = 'gikorave.bank.v1.'
const newKey = () => [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('')
// The key to the purse stays on this device; the server only knows its fingerprint.
export function keyOf(storage, name, fresh) {
  try {
    const kept = JSON.parse(storage.getItem(store + name))
    if (/^[0-9a-f]{64}$/.test(kept?.key)) return kept
  } catch {}
  const made = { key: newKey(), fresh }
  try { storage.setItem(store + name, JSON.stringify(made)) } catch {}
  return made
}

export function bankLine({ toast = () => {}, opened = () => {}, hand = () => {} } = {}) {
  let send = null, wallet = null, money = null, ticket = null, storage = null, name = '', live = false, ready = false, count = 0, sent = [], log = '', since = 0, last = 0, offset = 0, told = -1e9
  const now = () => Date.now() + offset
  const post = item => send?.({ type: 'bank', n: item.n, op: item.op })
  function off() {
    if (Date.now() - told < 2500) return
    told = Date.now()
    toast('いま、おさいふにつながっていません')
  }
  function put(op, done) {
    const item = { n: ++count, op, at: now(), done }
    sent.push(item)
    const got = act(money, op, { now: item.at, guess: true })
    if (op.k === 'medals') wallet.pour(got)
    post(item)
    return got
  }
  // What happened on the board is gathered for a moment and sent as one action. It has been
  // worked out already, ball by ball.
  function flush(rest = false) {
    if (!log && !rest || !live) return
    const item = { n: ++count, op: { k: 'board', log, rest: rest || undefined }, at: now() }
    log = ''
    last = Date.now()
    sent.push(item)
    post(item)
  }
  function take(m) {
    offset = m.now - Date.now()
    while (sent.length && sent[0].n <= m.n) {
      const item = sent.shift(), answered = item.n === m.n && m.act === 'ok' && 'got' in m
      if (answered && item.op.k === 'medals' && !m.got) wallet.pour(-item.op.poi)
      item.done?.(answered ? m.got : null)
    }
    money.adopt(m.data)
    // Whatever the server has not seen yet, on top of its word.
    for (const { op, at } of sent) act(money, op, { now: at, guess: true })
    for (const mark of log) ball(money, mark, { draw: null })
    wallet.save()
  }
  const line = {
    get live() { return live },
    now,
    start(purse, box, who, fresh) {
      wallet = purse
      money = purse.money
      storage = box
      name = who
      ticket = keyOf(box, who, fresh)
      live = ready = false
      count = 0
      sent = []
      log = ''
      purse.connect(line)
    },
    connect(to) {
      send = to
      if (!ticket) return
      const { poi, balls, koban, handful, pachi, days, finds, errand } = money.data
      send({ type: 'bank', act: 'open', key: ticket.key, fresh: !!ticket.fresh, old: { poi, balls, koban, handful, pachi, days, finds: { cats: finds.cats, carrying: finds.carrying }, errand } })
    },
    disconnect() {
      send = null
      live = false
      hand({ act: 'off' })
    },
    receive(m) {
      if (!money) return
      if (m.act === 'open') {
        if (!ready) { sent = []; log = '' }
        live = true
        take(m)
        count = Math.max(m.n, sent.at(-1)?.n ?? 0)
        sent.forEach(post)
        ready = true
        delete ticket.fresh
        try { storage.setItem(store + name, JSON.stringify(ticket)) } catch {}
        opened(m.made)
      } else if (m.act === 'ok') take(m)
      else if (m.act === 'gave' || m.act === 'got') { take(m); hand(m) }
      else if (m.act === 'shut') {
        live = false
        for (const item of sent) { if (item.op.k === 'medals') wallet.pour(-item.op.poi); item.done?.(null) }
        sent = []
        log = ''
        take(m)
        count = m.n
        toast('きょうのおさいふは、ここまでです。朝9時からまた使えます')
      } else if (m.act === 'away') {
        live = false
        hand({ act: 'off' })
        toast('別の画面で同じおさいふを開いたので、こちらではポイを使えません')
      } else if (m.act === 'full') toast('いまは新しいおさいふを作れません。あしたまた来てください')
      else hand(m)
    },
    run(op) {
      if (!live) { off(); return nothing(op.k) }
      flush()
      return put(op)
    },
    ask(op) {
      if (!live) { off(); return Promise.resolve(null) }
      flush()
      return new Promise(done => put(op, done))
    },
    board(mark) {
      if (!ready) return null
      const got = ball(money, mark, { draw: null })
      if (!got) return null
      if (!log) since = Date.now()
      log += mark
      if (log.length > 300) flush()
      return got
    },
    flush,
    // A ball in the start pocket waits for its answer, the rest has time.
    tick() {
      if (log && live && Date.now() - last > 300 && (/[sw]/.test(log) || Date.now() - since > 3000)) flush()
    },
    say(m) {
      if (!live) return off()
      flush()
      send({ type: 'bank', ...m })
    },
  }
  return line
}
