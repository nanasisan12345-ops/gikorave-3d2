// The charts written by tools/beat/chart.mjs, one for each song of src/beat-songs.js.
import mirror from '../assets/beat/mirror-ball-soda.json' with { type: 'json' }
import groove from '../assets/beat/neon-club-groove.json' with { type: 'json' }
import winter from '../assets/beat/winter-starlight.json' with { type: 'json' }
import fountain from '../assets/beat/fountain-lights.json' with { type: 'json' }
import half from '../assets/beat/half-past-five.json' with { type: 'json' }
import ramune from '../assets/beat/ramune-promise.json' with { type: 'json' }

export const charts = Object.fromEntries([mirror, groove, winter, fountain, half, ramune].map(c => [c.id, c]))
