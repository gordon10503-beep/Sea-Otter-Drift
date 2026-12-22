// Shared gameplay balance. Distances in metres, times in seconds, speeds in m/s.
// Keep rendering constants and model dimensions with their respective modules.
export const movementRules = Object.freeze({
  swim: 3.2, sprint: 6.4, vertical: 2.15, verticalSprint: 4.3,
  board: 7.1, boardSprint: 10, dash: 11.8, boardDash: 14.5,
  dashDuration: .30, dashCooldown: .68, dashHold: .055, dashVerticalScale: .52
})

export const patrolRules = Object.freeze({
  secondAt: 1000, captainAt: 2500, captainSpeedScale: .95
})

export const companionRules = Object.freeze({
  callRadius: 10, pingSeconds: 8, welcomeChance: .15,
  swimPercent: 2, maxSwimPercent: 10, slowPercent: 3, maxSlowPercent: 12,
  hajHitRadius: 6, hajHitInterval: 5, hajSlowRadius: 12, hajPursuitScale: .9
})

export const rewards = Object.freeze({
  maxGifts: 3, hitsPerSupport: 30, collapsePoints: 400
})

export const tourRules = Object.freeze({
  cruise: 1.24, speedScale: 1.18, launchAt: 7, boardingPause: 6
})
