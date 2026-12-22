/**
 * Fair scoring and achievement evaluation for OXYGEN ZERO [G0154].
 */

export function calculateLevelScore({
  oxygenPercent = 0,
  healthPercent = 0,
  collectiblesFound = 0,
  puzzlesSolved = 0,
  secondsRemaining = 0,
  escaped = true,
  tookDamage = false,
} = {}) {
  const escapeBonus = escaped ? 500 : 0;
  const oxygenScore = Math.round(oxygenPercent * 6);
  const healthScore = Math.round(healthPercent * 4);
  const timeScore = Math.round(secondsRemaining * 2);
  const collectibleScore = collectiblesFound * 150;
  const puzzleScore = puzzlesSolved * 200;

  const total = escapeBonus + oxygenScore + healthScore + timeScore + collectibleScore + puzzleScore;

  const stars = total >= 1600 ? 3 : total >= 1100 ? 2 : escaped ? 1 : 0;

  const achievements = [];
  if (escaped && oxygenPercent >= 50) {
    achievements.push({ id: 'oxygen_saver', name: 'Oxygen Saver', badge: 'O₂' });
  }
  if (escaped && !tookDamage) {
    achievements.push({ id: 'silent_survivor', name: 'Silent Survivor', badge: 'SHD' });
  }
  if (collectiblesFound >= 3) {
    achievements.push({ id: 'explorer', name: 'Explorer', badge: 'MAP' });
  }
  if (escaped && oxygenPercent >= 50 && !tookDamage && puzzlesSolved >= 2) {
    achievements.push({ id: 'perfect_escape', name: 'Perfect Escape', badge: '★' });
  }

  return {
    total,
    stars,
    achievements,
    breakdown: {
      escapeBonus,
      oxygenScore,
      healthScore,
      timeScore,
      collectibleScore,
      puzzleScore,
    },
  };
}
