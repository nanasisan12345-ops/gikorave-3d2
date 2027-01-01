// What the large button offers where several things are within reach at once. Whatever lies on the
// ground comes first: it is gone once it is picked up, while the sea, the telescope and the place for
// a picture stay. By the jetty it was the other way round, and the cartridge there could not be had.
export const atTelescope = p => p.room === 'hill' && [1.69, 5.17].some(z => Math.hypot(p.x - 20.69, p.z - z) < 1.74)
export const atPose = p => p.room === 'sea' && p.x < 30 && Math.hypot(p.x - 28, p.z + 18.96) < 2.36
export const atHand = (p, { found, telescope, pose, shore }) =>
  found || (atTelescope(p) ? telescope : atPose(p) ? pose : shore) || null
