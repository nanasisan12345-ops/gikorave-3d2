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

const none = () => ({ in: 0, out: 0 })
export function bankLine({ toast = () => {}, opened = () => {}, hand = () => {} } = {}) {
  let send = null, wallet = null, money = null, ticket = null, storage = null, name = '', live = false, ready = false, count = 0, sent = [], log = '', tally = none(), late = [], asleep = false, still = true, many = 1, answer = null, entered = null, since = 0, last = 0, offset = 0, told = -1e9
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
    post(item)
    return got
  }
  // Medals staked and won, all rounds since the last time in one action.
  function rounds() {
    if (!tally.in && !tally.out || !live) return
    const item = { n: ++count, op: { k: 'play', in: tally.in, out: tally.out }, at: now() }
    tally = none()
    last = Date.now()
    sent.push(item)
    wallet.save()
    post(item)
  }
  // What happened on the board is gathered for a moment and sent as one action. It has been
  // worked out already, ball by ball.
  function flush(rest = false) {
    rounds()
    if (rest && still || !log && !rest || !live) return
    still = rest
    const item = { n: ++count, op: { k: 'board', log, rest: rest || undefined }, at: now() }
    log = ''
    last = Date.now()
    sent.push(item)
    post(item)
  }
  function take(m) {
    offset = m.now - Date.now()
    many = m.many ?? 1
    while (sent.length && sent[0].n <= m.n) {
      const item = sent.shift(), answered = item.n === m.n && m.act === 'ok' && 'got' in m
      if (answered && m.got?.cut) toast('きょうメダルを受け取れるのは、ここまでです')
      item.done?.(answered ? m.got : null)
    }
    money.adopt(m.data)
    // Whatever the server has not seen yet, on top of its word.
    for (const { op, at } of sent) act(money, op, { now: at, guess: true })
    for (const mark of log) ball(money, mark, { draw: null })
    money.play(tally.in, tally.out)
    wallet.save()
  }
  function keep() {
    try { storage.setItem(store + name, JSON.stringify(ticket)) } catch {}
  }
  // `blank`: a purse that begins empty, whatever this page still shows of another one.
  function hello() {
    const { blank } = ticket
    const { poi, balls, koban, handful, pachi, days, finds, errand, medals, gift } = money.data
    send({ type: 'bank', act: 'open', key: ticket.key, fresh: !!ticket.fresh, old: blank ? { medals: 0, gift: true } : { poi, balls, koban, handful, pachi, days, finds: { cats: finds.cats, carrying: finds.carrying }, errand, medals, gift } })
  }
  // This device now holds the key to another purse.
  function change(to) {
    ticket = to
    keep()
    live = ready = false
    sent = []
    log = ''
    tally = none()
    late = []
    hello()
    return new Promise(done => { entered = done })
  }
  function request(m) {
    if (!live) { off(); return Promise.resolve(null) }
    flush()
    answer?.(null)
    return new Promise(done => {
      const end = v => { clearTimeout(timer); answer = null; done(v) }, timer = setTimeout(() => end(null), 9000)
      answer = end
      send({ type: 'bank', ...m })
    })
  }
  const line = {
    get live() { return live },
    // The key of this device, for the one door that asks for it.
    get key() { return ticket?.key },
    // Not after the same purse was opened somewhere else.
    awake() {
      if (asleep) off()
      return !asleep
    },
    // Rounds the server has not answered for, those already on their way with their number: a page
    // that is closed now can tell the next time whether they arrived.
    get owed() {
      const under = [...late, ...sent.filter(s => s.op.k === 'play').map(({ n, op }) => ({ n, in: op.in, out: op.out }))]
      return tally.in || tally.out || under.length ? { ...tally, sent: under } : undefined
    },
    play(stake, win) {
      if (!tally.in && !tally.out) since = Date.now()
      still = false
      tally.in += stake
      tally.out += win
      money.play(stake, win)
    },
    // The password as far as this device knows it, and what else there is to say about devices.
    get password() {
      const at = money?.data.word?.at
      return { made: !!at, text: at && ticket.word?.at === at ? ticket.word.text : null, many, before: !!ticket?.before }
    },
    async renew(alone) {
      const m = await request({ act: 'word', alone: alone || undefined })
      if (m?.act !== 'word') return m
      ticket.word = { text: m.text, at: m.data.word.at }
      keep()
      return m
    },
    async link(word) {
      const key = newKey(), m = await request({ act: 'link', key, word })
      if (m?.act !== 'linked') return m
      // The purse this device had is kept, not thrown away.
      await change({ key, word: { text: word, at: m.at }, before: ticket.before ?? { key: ticket.key, word: ticket.word } })
      return m
    },
    async back() {
      if (!live) return off()
      if (!ticket.before) return
      flush()
      await change({ ...ticket.before })
      return true
    },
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
      tally = { in: purse.owed.in, out: purse.owed.out }
      late = purse.owed.sent
      asleep = false
      purse.connect(line)
    },
    connect(to) {
      send = to
      if (!ticket) return
      hello()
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
        for (const s of late) if (s.n > m.n) { tally.in += s.in; tally.out += s.out }
        late = []
        live = true
        asleep = false
        take(m)
        count = Math.max(m.n, sent.at(-1)?.n ?? 0)
        sent.forEach(post)
        ready = true
        delete ticket.fresh
        delete ticket.blank
        keep()
        opened(m.made)
        entered?.()
        entered = null
      } else if (m.act === 'ok') take(m)
      else if (m.act === 'word' || m.act === 'keeper' || m.act === 'staff') { take(m); answer?.(m) }
      else if (m.act === 'linked' || m.act === 'unlinked') answer?.(m)
      else if (m.act === 'cut') {
        const { before } = ticket
        toast('このおさいふは、別の端末で切り離されました' + (before ? '。前のおさいふに戻します' : ''))
        change(before ? { ...before } : { key: newKey(), blank: true })
      }
      else if (m.act === 'gave' || m.act === 'got') { take(m); hand(m) }
      else if (m.act === 'shut') {
        live = false
        for (const item of sent) item.done?.(null)
        sent = []
        log = ''
        take(m)
        count = m.n
        toast('きょうのおさいふは、ここまでです。朝9時からまた使えます')
      } else if (m.act === 'away') {
        live = false
        asleep = true
        for (const item of sent) item.done?.(null)
        sent = []
        hand({ act: 'off' })
        toast('別の画面で同じおさいふを開いたので、こちらではポイとメダルを使えません')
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
      still = false
      log += mark
      if (log.length > 300) flush()
      return got
    },
    flush,
    // A ball in the start pocket waits for its answer, the rest has time.
    tick() {
      if ((tally.in || tally.out) && live && Date.now() - since > 1500) rounds()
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
