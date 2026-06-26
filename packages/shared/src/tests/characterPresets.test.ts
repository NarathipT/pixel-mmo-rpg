import { describe, expect, it } from 'vitest';
import { STARTER_PRESETS, STARTING_STAT_TOTAL } from '../characterPresets';

describe('character presets', () => {
  it('keeps every starter preset within the same stat budget', () => {
    for (const preset of STARTER_PRESETS) {
      const total = Object.values(preset.stats).reduce((sum, value) => sum + value, 0);

      expect(total).toBe(STARTING_STAT_TOTAL);
    }
  });

  it('includes combat and life-skill starting options', () => {
    expect(STARTER_PRESETS.map((preset) => preset.id)).toEqual([
      'blade-trainee',
      'arcane-student',
      'forest-scout',
      'village-crafter'
    ]);
  });
});