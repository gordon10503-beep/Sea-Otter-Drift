// Storage boundary. Reading a damaged slot must not invalidate unrelated progress.
// Each gameplay module owns validation and legacy migration of its payload.
export const slots = Object.freeze({
  camera: 'otter-camera-v1', audio: 'otterAudio',
  gear: 'otter-gear-v1', forage: 'otter-forage-v1', mischief: 'otter-mischief-v1',
  trails: 'cove-trails-v2', damage: 'otter-cove-salvage-v1', marks: 'otter-cove-marks-v1'
})

// Access localStorage inside the try block. Some private browsers throw on access.
export function readText(key) {
  try { return localStorage.getItem(key) }
  catch { return null }
}
export function writeText(key, value) {
  try { localStorage.setItem(key, value); return true }
  catch { return false }
}
export function readSave(key) {
  try { return JSON.parse(readText(key)) }
  catch { return null }
}
export function writeSave(key, value) {
  try { return writeText(key, JSON.stringify(value)) }
  catch { return false }
}

export function loadStats() {
  const stats = {naughty:0, points:0, shells:0, cracked:0, hulls:0, holding:false}
  const saved = readSave(slots.forage)
  if (saved) {
    for (const k of ['points','shells','cracked','hulls']) {
      if (Number.isSafeInteger(saved[k]) && saved[k]>=0) stats[k]=saved[k]
    }
    stats.holding=saved.holding===true
  }
  return stats
}

export function loadMischief(stats) {
  const saved=readSave(slots.mischief)
  if (Number.isSafeInteger(saved?.n) && saved.n>=0) stats.naughty=saved.n
  return new Set(Array.isArray(saved?.done) ? saved.done : [])
}
