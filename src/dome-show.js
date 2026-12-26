// When the lamps of 天文堂 are down, and which hour of tonight the dome shows. Used by the page and by
// the server of the town, so that everybody under the dome sees the same sky.
export const domeRoom = 'door15', showTime = 10 * 60e3, rest = 1500
const hour = 3600e3
export const running = (show, now) => !!show && now >= show.at - 5000 && now < show.until
// Ten minutes under the dome are five hours outside: from dusk on, `dusk` being when it is dark.
export const skyAt = (show, now, dusk) => dusk + .4 * hour + Math.max(0, Math.min(1, (now - show.at) / showTime)) * 5 * hour
