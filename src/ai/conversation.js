import { characters } from '../characters.js'
import { remember, recalling, topicOf, statement } from './response.js'
import { reunion, aboutVisit, returningGreeting } from './memory.js'
import { situation, interests } from './players.js'
import { moves } from '../steps.js'

// Tie replies about a prior meeting or a game action to verifiable details.
// Open-ended messages go through the regular generation path.
export function conversationalCue(line, history, extra, saved, previous) {
  const p = extra.profile
  const personal = recalling(line) || aboutVisit(line)
  if (aboutVisit(line) && Object.keys(previous).length) saved = previous
  if (personal || (!history.length && returningGreeting(line))) {
    let recall
    if (/どこ|場所/.test(line) && saved.place) recall = reunion({ place: saved.place })
    else if (/踊|ダンス/.test(line) && saved.dance && !/好き/.test(line))
      recall = reunion({ dance: saved.dance })
    else if (/曲|音楽/.test(line) && saved.track && !/好き/.test(line))
      recall = reunion({ track: saved.track })
    else if (personal && topicOf(line)) {
      const anchor = remember(line, history, saved)
      if (anchor) recall = { anchor, phrase: anchor + 'って言ってたよね' }
    } else if (aboutVisit(line) || !personal) recall = reunion(previous) || (personal && reunion(saved))
    else if (personal) {
      const anchor = remember(line, history, saved)
      if (anchor) recall = { anchor, phrase: anchor + 'って言ってたよね' }
    }
    if (recall) {
      const text = recall.phrase
      const hello = personal ? '' : 'おかえり、'
      return {
        options: [
          hello + text,
          personal ? 'うん、' + text + '？' : 'あ、また会えた！ ' + text,
          personal ? text + '、合ってる？' : 'おかえりー。' + text + '？',
        ],
      }
    }
    if (personal && !history.length)
      return {
        options: ['ごめん、ちょっと覚えてないや', 'なんだっけ、ヒントちょうだい', 'あれ、前にも話したっけ？'],
      }
    if (personal)
      return {
        guide: 'この会話にないことは覚えていないと答える。',
        fallback: 'ごめん、そこちょっと覚えてないや',
      }
  }
  if (/何して|なにして|何やって|何をして|なにやって/.test(line)) {
    const doing = situation(extra)
    const move = moves[extra.move]
    if (extra.action === 'dance' && move)
      return {
        options: [
          move + 'で踊ってるｗ',
          move + 'のタイミング合わせてた',
          extra.track ? extra.track + 'で' + move + 'やってる' : move + '試してるとこ',
        ],
      }
    if (extra.action === 'sit' || extra.action === 'walk')
      return { options: [doing + 'よ', doing + '。そっちは？', '今は' + doing + 'だけー'] }
    if (extra.action)
      return {
        options: p.polite
          ? ['ちょっとチャット見てました', '今はのんびりしてます', '誰か来ないかなって待ってました']
          : ['今？ぼーっとチャット見てたｗ', 'ちょうど暇してたとこ', '誰か来ないかなーって待ってた'],
      }
  }
  if (
    /^(うん|そう|まあね|そうそう)[。！!…]*$/.test(line) &&
    /疲れ|しんど|つかれ|つらい|きつい/.test(history.at(-2)?.content || '')
  ) {
    return {
      options: p.polite
        ? ['聞きますよ、話せる範囲で', 'ここで少し休みましょう']
        : ['話したくなったら聞くよ', 'じゃ、ちょっと一緒にぼーっとしよ', '無理に話さなくていいからね'],
    }
  }
  const self = characters[extra.avatar]?.name
  if (self && /アバ|キャラ/.test(line) && /好|お気に入り|どれ/.test(line))
    return {
      options: [
        '今使ってる' + self + 'かな',
        self + '！ 後ろ姿も好きなんだよね',
        '色々試しても結局' + self + 'に戻っちゃうｗ',
      ],
    }
  if (extra.track && /曲|音楽|BGM/.test(line) && /今|何|どれ|好き/.test(line)) {
    const t = extra.track
    return { options: [t + '！', '今の' + t + 'けっこう好き', t + '、これ踊りやすくない？'] }
  }
  const value = statement(line)?.value
  if (moves.includes(value)) {
    const own = extra.action === 'dance' ? moves[extra.move] : null
    return {
      options: [
        value + '、曲に合うと気持ちいいよねｗ',
        'あれ踊ってる人いるとつられて踊っちゃう',
        own && own !== value ? '今' + own + 'やってるけどそっちもいいね' : 'どの曲で踊るのが好き？',
      ],
    }
  }
  if (/趣味|何が好き|何にハマ/.test(line) && interests[p.name]) {
    return { guide: '自分は' + interests[p.name] + 'が好き。', fallback: interests[p.name] + 'かな' }
  }
  if (/疲れ|しんど|つかれ|つらい|きつい/.test(line))
    return {
      options: p.polite
        ? ['おつかれさまです', 'あら、大変でしたね', 'ゆっくりしましょ']
        : ['おつかれー', 'そっか、ちょっとここでだらだらしよ', 'おつかれ、なんかあった？'],
    }
  return {}
}
export function chooseReaction(line, profile, history, options) {
  const recent = history.filter((m) => m.role === 'assistant').map((m) => m.content)
  const fresh = options.filter((text) => !recent.includes(text))
  const choices = fresh.length ? fresh : options
  return {
    messages: [
      {
        role: 'system',
        content:
          'あなたは' +
          profile.name +
          '。ゲーム仲間とのチャットで直前の発言に自然に続く返事を一つ選ぶ。番号だけ答える。',
      },
      ...history.slice(-4),
      {
        role: 'user',
        content: line + '\n' + choices.map((v, i) => i + 1 + '. ' + v).join('\n') + ' /no_think',
      },
    ],
    render: (raw) =>
      choices[
        Number(
          raw
            .replace(/<think>[\s\S]*?<\/think>/gi, '')
            .trim()
            .match(/^[123]/)?.[0],
        ) - 1
      ] || choices[0],
  }
}
