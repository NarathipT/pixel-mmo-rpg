import type { DerivedStats, MasteryId, MasteryProgress, Stats } from './types';

export function createMasteryProgress(id: MasteryId): MasteryProgress {
  return { id, level: 1, experience: 0 };
}

export function masteryThreshold(level: number): number {
  return level * 100;
}

export function addExperience(progress: MasteryProgress, gained: number): MasteryProgress {
  let level = progress.level;
  let experience = progress.experience + Math.max(0, gained);

  while (experience >= masteryThreshold(level)) {
    experience -= masteryThreshold(level);
    level += 1;
  }

  return { ...progress, level, experience };
}

export function calculateDerivedStats(stats: Stats): DerivedStats {
  return {
    maxHp: 100 + stats.vit * 10,
    maxMp: 50 + stats.int * 7,
    meleePower: 10 + stats.str,
    magicPower: 9 + stats.int,
    dodge: Math.floor(stats.agi / 2),
    gatherPower: 5 + stats.str + Math.floor(stats.dex / 2)
  };
}