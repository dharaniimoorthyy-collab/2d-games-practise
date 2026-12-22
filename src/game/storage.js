/**
 * Safe LocalStorage persistence for OXYGEN ZERO [G0154].
 * Preserves unlocked levels, high scores, and unique achievements.
 */
const STORAGE_KEY = 'oxygen-zero-save-v1';

const DEFAULT_SAVE = {
  unlockedLevels: ['sector-01'],
  highScores: {},
  achievements: [],
};

export function loadSaveData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw);
    return {
      unlockedLevels:
        Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length > 0
          ? parsed.unlockedLevels
          : ['sector-01'],
      highScores: parsed.highScores && typeof parsed.highScores === 'object' ? parsed.highScores : {},
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or privacy errors
  }
}

export function recordLevelCompletion(levelId, nextLevelId, score, newAchievements = []) {
  const current = loadSaveData();

  if (nextLevelId && !current.unlockedLevels.includes(nextLevelId)) {
    current.unlockedLevels.push(nextLevelId);
  }

  const prevBest = current.highScores[levelId] || 0;
  if (score > prevBest) {
    current.highScores[levelId] = score;
  }

  const existingIds = new Set(current.achievements.map((a) => a.id));
  for (const ach of newAchievements) {
    if (ach && !existingIds.has(ach.id)) {
      current.achievements.push(ach);
      existingIds.add(ach.id);
    }
  }

  saveData(current);
  return current;
}
