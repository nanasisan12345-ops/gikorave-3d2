export function outputSize(width, height, high, mobile) {
  const max = mobile ? 2048 : 3840
  const area = mobile ? 3200000 : 8300000
  const scale = Math.min((high ? max : Math.min(1600, max)) / Math.max(width, height),
    Math.sqrt(area / (width * height)))
  return [Math.max(1, Math.floor(width * scale)), Math.max(1, Math.floor(height * scale))]
}

export function photoDate(date) {
  return new Date(date.getTime() + 9 * 3600000).toISOString().slice(0, 19).replace('T', '_').replaceAll(':', '')
}

export function photoFilename(date, place) {
  return 'gikorave_' + photoDate(date) + '_' + place.replace(/[\\/:*?"<>|]/g, '') + '.png'
}
