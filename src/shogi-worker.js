// Thinks beside the page, so that the town keeps moving on a phone as well.
import { choose } from './shogi-mind.js'
onmessage = ({ data: { id, game, level, time } }) => postMessage({ id, move: choose(game, level, time ? { time } : {}) })
