// play() rejects with a DOMException. A later media error has a numeric code.
export function playbackHint(error) {
  if (error?.name === 'NotAllowedError') return '自動再生が制限されています。再生ボタンを押してください。'
  if (error?.name === 'TimeoutError') return '曲の読み込みがタイムアウトしました。通信を確認してください。'
  if (error?.code === 2) return '通信が途切れました。曲をもう一度再生してください。'
  if (error?.code === 3) return '曲ファイルをデコードできません。別の曲を試してください。'
  if (error?.code === 4 || error?.name === 'NotSupportedError')
    return '曲ファイルを読み込めません。別の曲を試してください。'
  return '再生が中断されました。もう一度再生してください。'
}
