// Keep one shuffled round ahead and a bounded history for the club's back button.
export class Shuffle {
  upcoming = []
  history = []
  constructor(size, random = Math.random) {
    this.size = size
    this.random = random
    this.next()
  }
  next() {
    if (!this.upcoming.length) {
      const list = (this.upcoming = Array.from({ length: this.size }, (_, i) => i))
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1))
        ;[list[i], list[j]] = [list[j], list[i]]
      }
      if (list.length > 1 && list[0] === this.current) {
        const j = 1 + Math.floor(this.random() * (list.length - 1))
        ;[list[0], list[j]] = [list[j], list[0]]
      }
    }
    this.pick(this.upcoming[0])
  }
  pick(index) {
    const i = this.upcoming.indexOf(index)
    if (i >= 0) this.upcoming.splice(i, 1)
    if (index === this.current) return
    if (this.current !== undefined) this.history.push(this.current)
    if (this.history.length > this.size * 2) this.history.shift()
    this.current = index
  }
  previous() {
    if (!this.history.length) return
    this.upcoming.unshift(this.current)
    this.current = this.history.pop()
  }
}
