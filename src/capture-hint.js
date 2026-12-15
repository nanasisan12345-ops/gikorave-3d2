// Only diagnose after an explicit start attempt. Reading permission state
// never opens a second prompt or starts another stream.
export async function captureHint(error, camera, permissions = globalThis.navigator?.permissions) {
  const inputs = camera ? 'マイクとカメラ' : 'マイク'
  const audioOnly = camera ? ' 音声だけなら「音声配信開始」を押してください。' : ''
  switch (error?.name) {
    case 'NotAllowedError':
    case 'SecurityError': {
      const denied = async (name) => {
        try {
          return (await permissions?.query({ name }))?.state === 'denied'
        } catch {
          return false
        }
      }
      const micBlocked = await denied('microphone')
      const cameraBlocked = camera && (await denied('camera'))
      const blocked = micBlocked && !cameraBlocked ? 'マイク' : !micBlocked && cameraBlocked ? 'カメラ' : inputs
      return (
        blocked + 'の使用が許可されていません。アドレスバー左のサイト設定で許可し、ページを再読み込みしてください。' +
        (cameraBlocked && !micBlocked ? audioOnly : '')
      )
    }
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return camera
        ? 'カメラまたはマイクが見つかりません。両方の接続を確認してください。' + audioOnly
        : 'マイクが見つかりません。接続と端末の入力設定を確認してください。'
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return inputs + 'を起動できません。使用中のアプリを閉じ、ブラウザの入力機器を確認してください。' + audioOnly
    case 'OverconstrainedError':
      return '機器が配信の設定に対応していません。別の入力機器を選んでください。' + audioOnly
    default:
      return inputs + 'の取得に失敗しました。ブラウザと端末の権限を確認してください。'
  }
}
