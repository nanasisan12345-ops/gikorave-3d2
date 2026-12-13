import { remember, removeEcho } from './response.js'

function neighborTurn(
  s,
  { p, life, player, period, place, initiate, fact, subject, last, pick, say, extra },
) {
  const { hello, bio, question, yes, no, aside } = p.notes
  const { discovery, ack } = p.story
  const polite = p.polite
  const now = life.partner
    ? life.partner + 'と話して' + (polite ? 'います。' : 'るよ。')
    : life.goal + (polite ? 'ところです。' : 'ところ。')
  const favorite = pick(...p.likes) + (polite ? 'が好きです。' : 'が好き。')
  const unsure = polite ? 'すみません、そこは詳しくなくて。' : 'んー、ちょっとわかんないや。'
  const mentioned = p.friends.find((f) =>
    f.length > 1 ? s.includes(f) : s.startsWith(f + 'さん') || s.startsWith(f + 'って'),
  )
  const greet = life.visiting ? (polite ? 'どうも、今日は寄り道です。' : 'やっほ、今ちょっと休憩中。') : hello
  if (initiate) {
    if (extra.action === 'sit') say(polite ? '隣、空いてますよ。' : 'ここ、座る？', discovery, question)
    else if (player.action === 'dance') say(polite ? 'いい動きですね。' : 'お、今のいいね！', discovery, '')
    else say(pick(greet, discovery), now, question)
  } else if (fact) say(fact + (polite ? 'でしたよね。' : 'だったよね。'), ack, '')
  else if (/覚えて|おぼえて|だったっけ|何だっけ|なんだっけ/.test(s))
    say(unsure, '', polite ? 'もう一度聞いてもいいですか？' : 'もう一回教えて？')
  else if (
    !s ||
    /^(こんにちは|こんばんは|はじめまして|やほ|やっほー?|おはよ[うー]?|おーい|おす|やあ|こん|ただいま|ひさしぶり|よろしく|hello)$/i.test(
      s,
    )
  ) {
    say(greet, now, question)
  } else if (
    /名前|自己紹介|どんな人|何者|だれ|誰/.test(s) &&
    !mentioned &&
    !/友達|友だち|知り合い|仲良/.test(s)
  ) {
    say(bio, favorite, question)
  } else if (/今どこ|ここは|ここって/.test(s) && !/行|いく/.test(s))
    say(place + (polite ? 'です。' : 'だよ。'), now, question)
  else if (/気分|調子|元気/.test(s)) say('今は' + life.mood + (polite ? 'です。' : '。'), now, question)
  else if (/何して|なにして|何をして|どこ行|どこに行|どこへ|どこ向か|どこいく|目的|予定|これから/.test(s))
    say(now, life.mood + '。', question)
  else if (/いつも|ふだん|普段|日課|毎日/.test(s))
    say(
      period + 'は' + p.routine[period] + (polite ? 'ことが多いです。' : 'ことが多いよ。'),
      discovery,
      question,
    )
  else if (/住んで|住まい/.test(s)) say(p.home + (polite ? 'に住んでいます。' : 'に住んでるよ。'), aside, '')
  else if (/よく行く|好きな場所|お気に入りの場所/.test(s))
    say(pick(...p.places) + (polite ? 'によく行きます。' : 'によく行くよ。'), discovery, question)
  else if (mentioned || /友達|仲良|友だち|知り合い/.test(s)) {
    const who = mentioned || pick(...p.friends)
    say(
      who + (polite ? 'さんとよく話します。' : 'とよくしゃべるよ。'),
      discovery,
      who + (polite ? 'さんには会いました？' : 'とはもう会った？'),
    )
  } else if (
    /^(うん|はい|まだ|ううん|あるよ|そう|そうだね|へえ|なるほど|いいね|そっか|大好き|好きだよ|ないよ|苦手|いいえ|もちろん)$/.test(
      s,
    )
  ) {
    const asked = (last || extra.style || '').includes(question)
    say(asked ? (/まだ|ううん|ないよ|苦手|いいえ/.test(s) ? no : yes) : ack, asked ? '' : aside, '')
  } else if (subject)
    say(
      polite ? 'へえ、いいですね。' : 'いいね。',
      favorite,
      polite ? 'いつからですか？' : 'いつから好きなの？',
    )
  else if (/趣味|好き|すき|ハマって|好物|お気に入り/.test(s)) say(favorite, discovery, question)
  else if (/楽しいこと|最近|いいこと|面白い|おもしろい/.test(s) || s.includes(p.story.subject))
    say(discovery, '', question)
  else if (/疲れ|つかれ|しんど|寂し|さびし|つらい|悲し|眠い/.test(s))
    say(
      polite ? 'お疲れさまです。' : 'おつかれ。',
      polite ? '無理せずに。' : 'ちょっと休も。',
      polite ? '少しお話しします？' : '話、聞こうか？',
    )
  else if (/またね|おやすみ|バイバイ|ばいばい/.test(s))
    say(polite ? 'またお会いしましょう。' : 'じゃ、また今度ね。', '', '')
  else if (/ありがと/.test(s)) say(polite ? 'こちらこそ。' : 'どういたしまして。', '', '')
  else if (/オウム返し|まねし|真似し|わかる|知ってる/.test(s)) say(unsure, '', '')
  else if (/踊|ダンス|音楽|クラブ|ドロップ|低音/.test(s) && extra.life.club)
    say(pick(aside, discovery), p.notes.thought, question)
  else return false
  return true
}

// A small model can decide when to listen, share, or ask a question more
// reliably than it can describe a position from coordinates. Realise the
// speech act in Japanese from the same facts as the simulation.
export function planConversation(line, player, place, period, history, extra, random = Math.random) {
  const { profile: p, life, initiate } = extra
  if ((!p?.speech && !p?.notes) || !life || extra.dialogue) return
  const { activity, mood, partner, withPlayer } = life
  const last = history.at(-1)?.content || ''
  const lastUser = history.at(-2)?.content || ''
  const pick = (...values) => values[Math.floor(random() * values.length)]
  const friend = !withPlayer && partner && p.friends.includes(partner) ? partner : null
  const s = (line.startsWith(p.name) ? line.slice(p.name.length) : line).replace(/[ 、！？!?。〜]/g, '')
  const fact = remember(line, history)
  const subject = remember('さっき', [{ role: 'user', content: line }])
  const day = period === '夜' ? '今夜' : period === '夕方' ? '夕方' : 'お昼'
  const name = player.name === 'ゲスト' ? 'そっち' : player.name + 'さん'
  const stop = p.speech?.[activity]
  if (!stop && !p.notes) return

  let lead, share, question
  const say = (head, detail, ask) => {
    lead = head
    share = detail
    question = ask
  }
  if (p.notes) {
    if (!neighborTurn(s, { p, life, player, period, place, initiate, fact, subject, last, pick, say, extra }))
      return
  } else {
    const what = friend ? friend + 'と立ち話してる' : extra.action === 'walk' ? stop.walk : stop.now
    const now = what + pick('んだ。', 'んだよ。', 'の。')
    const anecdote = pick(...stop.thoughts)
    if (initiate) {
      if (player.action === 'dance')
        say('おっ、その動き！', '私、手と足が一緒に出ちゃうんだ。', 'もう一回やってみてくれる？')
      else if (extra.action === 'sit') say('あ、ここ空いてるよ。', anecdote, '隣、座る？')
      else
        say(
          pick('ねえ、ちょっといい？', 'あ、やっほ。', 'ここ、よく通るの？'),
          anecdote,
          pick(...stop.questions),
        )
    } else if (fact) {
      say(fact + pick('でしょ。', 'だよね。', 'だったよね？'), 'ふふ、ちゃんと聞いてたよ。', '')
    } else if (/オウム返し|おうむ返し|繰り返さ|真似し|まねし|同じことばっか/.test(s)) {
      say('あ、ごめん。', '自分の言葉で言い直すね。' + anecdote, 'ちょっと考えてもいい？')
    } else if (
      /^(?:やっほ[ーお]?|こんにちは|こんばんは|おはよ[うー]?|やあ|こん|はじめまして|おーい|お疲れ様|ひさしぶり|久しぶり|元気|ただいま|よろしく|もしもし|おす|よっ|おっす|こんちゃ|hello)(?:です|だよ|ございます|なの|してる|か)?$/i.test(
        s,
      ) ||
      !s
    ) {
      const hi = /元気/.test(s)
        ? 'うん、元気！'
        : /ただいま/.test(s)
          ? 'おかえり！'
          : /はじめまして/.test(s)
            ? 'あかりだよ、よろしくね。'
            : pick('あ、やっほ。', 'おっ、会えた。', period === '夜' ? 'こんばんは。' : 'やあ。')
      say(hi, now, pick(...stop.questions))
    } else if (
      /何して|なにして|何をして|今どうして|どこに?行|どこへ|どこ向か|何しに|目的|予定|何やって/.test(s)
    ) {
      say(now, anecdote, pick(...stop.questions))
    } else if (/気分|調子|元気/.test(s)) {
      const feeling = /そわそわ|のんびり|ぼんやり|うきうき/.test(mood) ? mood + 'してる' : mood
      say('今は' + feeling + 'かな。', anecdote, name + 'はどう？')
    } else if (/^(?:私|僕|俺|ぼく|わたし)の名前/.test(s)) {
      say(player.name + 'さんだよね。', '次の手紙の宛名、間違えないようにしよ。', '')
    } else if (/自己紹介|名前は|誰なの|だれなの|どこに住|どこ住/.test(s)) {
      say(
        p.name + 'だよ。' + p.home + 'に住んでるの。',
        p.likes[1] + 'を描くのが好きなんだ。',
        name + 'はよくここに来るの？',
      )
    } else if (subject && /集め|コレクション|すき|好き|お気に入り/.test(s)) {
      const collecting = /集め|コレクション/.test(s)
      const letter = /切手|はがき|手紙/.test(subject)
      say(
        pick('あ、いいな。', 'へえ、そうなんだ。', 'おっ、ちょっと気になる。'),
        letter
          ? '私は' + p.likes[0] + 'を集めてるよ。'
          : collecting
            ? '私も切手、つい集めちゃう。'
            : subject + '、今度むぎにも話してみよ。',
        collecting
          ? pick(
              letter ? '最初の一枚って覚えてる？' : '最初に集めたのはどんなの？',
              '今いくつくらい持ってるの？',
            )
          : 'いつから好きなの？',
      )
    } else if (/良いこと|いいこと|面白いこと|楽しいこと|おもしろいこと/.test(s)) {
      const who = pick(...p.friends)
      const cause =
        who === 'むぎ'
          ? '石段を数え直したら、初めて数が合ったんだ。'
          : '二人で噴水を見てたら、水に虹がかかったんだ。'
      say('うん、' + who + 'と会えたよ。', cause, name + 'は何かあった？')
    } else if (/切手|趣味|何が好き|好きなもの|好きなこと/.test(s)) {
      const liking = /切手/.test(s) ? pick('灯台', '小鳥') + 'の切手' : pick(...p.likes)
      say(
        '私は' + liking + 'が好き。',
        liking.includes('切手')
          ? '使うのが惜しくて、いつも二枚ずつ買っちゃう。'
          : liking + 'なら時間を忘れちゃうな。',
        name + 'は何が好き？',
      )
    } else if (/友だち|友達|知り合い|仲良|むぎ|しずく/.test(s)) {
      const who = p.friends.find((friend) => s.includes(friend)) || pick(...p.friends)
      say(
        who + 'とはよく会うよ。',
        who === 'むぎ'
          ? '一緒に石段を数えたら、二人とも違う数でさ。'
          : '噴水の前で、二人で黙って水の音を聞くんだ。',
        who + 'とはもう話した？',
      )
    } else if (/覚えて|おぼえて|何だっけ|だったっけ|知ってる|知ってますか/.test(s)) {
      say(
        pick('んー、ちょっとわかんない。', 'ごめん、思い浮かばないや。'),
        '気になるなあ。',
        'もうちょっと教えて？',
      )
    } else if (/天気|雨降|降水/.test(s)) return
    else if (/今どこ|ここは|ここって|時間帯/.test(s)) {
      say(place + 'だよ。', day + 'はここで' + what + 'んだ。', 'どこか行きたいの？')
    } else if (/踊|ダンス|クラブ|音楽/.test(s)) {
      say(
        player.action === 'dance' ? '今のステップ、いいね！' : '私、盆踊りが好きなんだ。',
        'クラブでユズに教わったの。まだ手と足が逆になるけど。',
        '一緒に踊ってみる？',
      )
    } else if (/つかれ|疲れ|しんど|さびし|寂し|つらい|悲し|眠い/.test(s)) {
      say(pick('そっか…。', 'おつかれさま。'), '少しここでぼーっとしてよっか。', '話、聞こうか？')
    } else if (
      /^(?:うん|そう|はい|まだ|ううん|あるよ|そうだよ|そうだね|へえ|なるほど|いいね|そっか|ふーん)$/.test(
        s,
      ) &&
      (last || extra.style)
    ) {
      const asked = last || extra.style
      if (/手紙|絵はがき/.test(asked) && /うん|ある|まだ|ううん/.test(s)) {
        const yes = /うん|ある/.test(s) && !s.includes('ううん')
        say(
          yes ? 'いいなあ。' : '私もたまにしか書かないよ。',
          anecdote,
          yes ? 'どんな絵柄だった？' : '一緒に書いてみる？',
        )
      } else say(pick('ふふ。', 'そっか。', 'ん。'), anecdote, 'そうだ、' + pick(...stop.questions))
    } else if (/ありがと|またね|おやすみ|ばいばい/.test(s)) {
      say(
        /ありがと/.test(s) ? 'どういたしまして。' : 'うん、またね。',
        '次に会ったら、手紙の続き聞いてね。',
        '',
      )
    } else return
  }
  const messages = [
    {
      role: 'system',
      content:
        'あなたは' +
        p.name +
        '。' +
        p.character +
        '。' +
        p.voice +
        '。今は' +
        mood +
        '。' +
        life.goal +
        '予定。',
    },
    {
      role: 'user',
      content:
        (initiate
          ? '近くの人に声をかけたい。' + extra.topic
          : (lastUser ? '前の話題「' + lastUser + '」。' : '') + '相手の発言「' + line + '」。') +
        '会話に合うのはどれ？ 1 短く話す 2 自分のことも話す 3 相手に質問する。数字だけ答えて。 /no_think',
    },
  ]
  return {
    messages,
    render(choice) {
      const extraText =
        choice === 3
          ? question || share
          : choice === 2
            ? share
            : initiate && !lead.endsWith('？')
              ? question
              : ''
      const candidates = [lead + extraText, lead + share, lead + question, lead]
        .map((a) => removeEcho(line, a))
        .filter((a) => a && !history.some((h) => h.role === 'assistant' && h.content === a))
      return candidates[0] || ''
    },
  }
}
