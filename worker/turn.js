// The dedicated Free account has a provider-side 500 MB hard stop. Only
// short-lived TURN logins cross the WebSocket, never the account key.
const lifetime = 900
const propagation = 120000
const urls = [
  'turn:global.relay.metered.ca:80?transport=udp',
  'turn:global.relay.metered.ca:443?transport=udp',
  'turn:global.relay.metered.ca:443?transport=tcp',
  'turns:global.relay.metered.ca:443?transport=tcp',
]
const endpoint = 'https://gikorave-3d2.metered.live/api/v1/turn/'

export class TurnPool {
  constructor(secret, request = fetch, clock = Date.now, storage) {
    this.secret = secret
    // Workers' native fetch requires the global receiver, never this pool.
    this.request = (...args) => request(...args)
    this.now = clock
    this.storage = storage
  }
  async api(path, body) {
    const auth = '?secretKey=' + encodeURIComponent(this.secret)
    const response = await this.request(endpoint + path + auth, {
      redirect: 'manual', signal: AbortSignal.timeout(4000),
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!response.ok) throw new Error([401, 403].includes(response.status) ? 'auth' : 'provider')
    return response.json()
  }
  async check() {
    if (!this.secret) return 'unconfigured'
    if (this.nextCheck > this.now()) return this.blocked
    if (!this.checking) this.checking = this.usage().then(({ quotaInGB: cap, usageInGB: used }) => {
      if (!Number.isFinite(cap) || cap <= 0 || !Number.isFinite(used) || used < 0) return 'unsafe'
      // Keep 20% in reserve for reporting delay. Never expand on a plan change.
      return used >= Math.min(0.4, cap * 0.8) ? 'quota' : null
    }).catch((err) => err?.message === 'auth' ? 'auth' : 'provider').then((reason) => {
      this.nextCheck = this.now() + 15000
      this.checking = null
      return this.blocked = reason
    })
    return this.checking
  }
  async usage() {
    try {
      return await this.api('current_usage')
    } catch (err) {
      if (err?.message === 'auth') throw err
      // Only the read is safe to retry after a transient connection failure.
      return this.api('current_usage')
    }
  }
  async create() {
    // Persist only a timestamp so hibernation cannot reset the issue limit.
    if (this.storage) {
      const next = await this.storage.get('turnNextIssue')
      if (next > this.now()) throw new Error('rate')
      await this.storage.put('turnNextIssue', this.nextCreate)
    }
    return this.api('credential', { expiryInSeconds: lifetime, label: 'town-live' })
  }
  // Credential propagation can take two minutes. Only failed direct pairs
  // can trigger creation. Credentials themselves never enter storage.
  async prepare() {
    const reason = await this.check()
    if (reason) return { reason }
    if (this.lease?.expires > this.now() + 150000) return this.lease
    if (this.pending) return this.pending
    if (this.nextCreate > this.now()) return { reason: this.createFailure || 'credential' }
    const start = this.now()
    this.nextCreate = start + 120000
    this.pending = this.create()
      .then(({ username, password, expiryInSeconds }) => {
        if (Number(expiryInSeconds) !== lifetime || typeof username !== 'string' || !username ||
            typeof password !== 'string' || !password) throw new Error('invalid')
        return this.lease = {
          available: this.now() + propagation, expires: start + lifetime * 1000,
          iceServers: [{ urls, username, credential: password }],
        }
      }).catch((err) => {
        this.createFailure = ['auth', 'invalid', 'rate'].includes(err?.message) ? err.message : 'credential'
        return { reason: this.createFailure }
      }).finally(() => { this.pending = null })
    return this.pending
  }
}
