import { akari } from './profile.js'

// Local topics provide the vocabulary. The model chooses a conversational
// intent on each turn. Only the lines that were actually said are carried over.
const friends = {
  むぎ: {
    voice: 'のんびり屋。石段を数え間違えても笑う',
    tangent: ['あ、そうだ。おやつ持ってきたんだった。', '……なんか、焼きたての匂いしない？'],
    topics: [
      {
        subject: '高台の石段',
        detail: '数えるたびに段数が変わる',
        joke: '一晩で一段増えた説、あるよね。',
        idea: '次は一段ずつ交代で数えよ。',
        aside: '途中で猫が通るともうだめ。',
        echo: '一晩',
      },
      {
        subject: '高台の灯台',
        detail: '絵に描くとどうしても傾く',
        joke: '紙のほうを傾けるのはどう？',
        idea: '今度、二人で描き比べてみよ。',
        aside: '絵にすると鉛筆みたいになるんだよね。',
        echo: '傾',
      },
      {
        subject: '通りのベンチ',
        detail: '一度座ると立つ気がなくなる',
        joke: 'あれはもう、座ったら負け。',
        idea: '休憩は一回だけにしよっか。',
        aside: 'この前、あそこでちょっと寝ちゃった。',
        echo: '負け',
      },
    ],
  },
  しずく: {
    voice: '穏やかで口数が少ない。水音が好き',
    tangent: ['……クラブの低音、ここまで届くね。', 'あ。あそこの窓、水面みたいな色だね。'],
    topics: [
      {
        subject: '噴水の音',
        detail: 'ずっと聞いてると眠くなる',
        joke: '寝たら起こす係、どっちにする？',
        idea: 'もう少しここで聞いてこ。',
        aside: 'たまに波の音みたいに聞こえる。',
        echo: '寝たら',
      },
      {
        subject: '噴水の色',
        detail: '絵に描こうとすると迷う',
        joke: '白い紙に水だけ塗っとく？',
        idea: '水色にちょっとだけ紫を混ぜてみよ。',
        aside: '見る角度によっては銀色にも見えるね。',
        echo: '塗っとく',
      },
      {
        subject: '盆踊りの振り',
        detail: '気づくとみんなと左右が逆になる',
        joke: '向かい合えばちょうどいいかも。',
        idea: 'まず手だけ合わせてみよ。',
        aside: '足まで動かすと、急に難しい。',
        echo: '向かい合',
      },
    ],
  },
}

const rhythm = {
  あかり: ['ねえ、', 'あのさ、', 'わかる。', 'ほんとだね。'],
  むぎ: ['あ、', 'そうそう、', 'それなあ。', 'あはは、たしかに。'],
  しずく: ['……ね、', 'ふとね、', 'うん。', '……たしかに。'],
}

export function createSocial({ random = Math.random } = {}) {
  const previous = new Map()
  const pick = (items) => items[Math.floor(random() * items.length)]
  let scene

  function turn(ctx, speaker, other, intents, lines, delay) {
    const voice = speaker === ctx.npc ? akari.character : ctx.friend.voice
    const mood = speaker.life?.mood
    const messages = [
      {
        role: 'system',
        content: [
          'あなたは' + speaker.name + '。' + voice + '。',
          ctx.period + 'の' + ctx.place + 'で友達の' + other.name + 'と雑談中。',
          mood ? '今の気分は' + mood + '。' : '',
          '次の反応を選び、番号だけ答えて。',
        ].join(''),
      },
      {
        role: 'user',
        content: [
          '話題は' + ctx.topic.subject + '。' + ctx.topic.detail + '。',
          ...ctx.history,
          ...intents.map((intent, i) => i + 1 + '. ' + intent),
          '/no_think',
        ].join('\n'),
      },
    ]
    return { speaker, messages, delay, render: (choice) => lines[choice - 1] }
  }

  function start(npc, friend, { place, period }) {
    scene = null
    if (npc.name !== akari.name || !Object.hasOwn(friends, friend.name)) return null
    const detail = friends[friend.name]
    const topic = pick(detail.topics.filter((t) => t !== previous.get(friend.name)))
    previous.set(friend.name, topic)
    const [first, second] = random() < 0.28 ? [friend, npc] : [npc, friend]
    scene = { npc, friend: detail, first, second, place, period, topic, history: [] }
    const [hey, aside] = rhythm[first.name]
    const focus = first.action === 'sit' ? '座ってて思ったんだけど、' : aside
    const { subject, detail: thought } = topic
    return turn(
      scene,
      first,
      second,
      ['共感を求める', '独り言をこぼす', 'ふと話を振る'],
      [
        hey + subject + 'ってさ、' + thought + 'ことない？',
        subject + '、' + thought + 'んだよね' + pick(['。', '……。']),
        focus + subject + '、' + thought + 'の私だけ？',
      ],
      0.6 + random() * 1.2,
    )
  }

  function next(text) {
    const ctx = scene
    if (!ctx || !text?.trim()) {
      scene = null
      return null
    }
    const { first, second, friend, topic, history } = ctx
    const pause = 0.9 + Math.min(1.7, text.length * 0.04) + random() * 1.1
    const question = /[?？]$/.test(text)
    if (!history.length) {
      history.push(first.name + '「' + text + '」')
      const ack = pick(rhythm[second.name].slice(2))
      const agree = text.includes('私だけ') ? '私も。' : question ? 'あるある。' : ack
      return turn(
        ctx,
        second,
        first,
        ['自分の話をする', '冗談で返す', '提案する'],
        [
          agree + topic.aside,
          (second.name === 'しずく' ? '……' : '') + topic.joke,
          (second.name === 'むぎ' ? 'じゃあ、' : '') + topic.idea,
        ],
        pause,
      )
    }
    scene = null
    const roll = random()
    if (!question && roll < 0.46) return null
    history.push(second.name + '「' + text + '」')
    const joke = text.includes(topic.echo)
    const reaction = text.includes('寝たら')
      ? 'じゃ、私が起こす。たぶん。'
      : joke
        ? pick(['あはは、それはずるい。', 'その発想なかった。'])
        : text.includes(topic.idea)
          ? pick(['うん、そうしよ。', 'それいいね。'])
          : pick(rhythm[first.name].slice(2))
    return turn(
      ctx,
      first,
      second,
      ['ひと言返す', '少し脱線する', '相づちを打つ'],
      [
        reaction,
        (question ? reaction + ' ' : '') + pick(friend.tangent),
        question ? 'じゃ、私からやるよ。' : pick(['そっか。', 'ふふっ。', 'なるほどね。']),
      ],
      pause + (roll > 0.8 ? 1.6 : 0),
    )
  }
  return {
    start,
    next,
    reset() {
      scene = null
    },
  }
}
