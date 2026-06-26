import { describe, expect, it } from 'vitest';
import { addExperience, calculateDerivedStats, createMasteryProgress } from '../progression';

describe('progression', () => {
  it('levels a mastery when experience crosses the threshold', () => {
    const result = addExperience(createMasteryProgress('sword'), 120);

    expect(result.level).toBe(2);
    expect(result.experience).toBe(20);
  });

  it('calculates derived HP, MP, and attack values from stats', () => {
    const derived = calculateDerivedStats({ str: 8, vit: 7, agi: 5, dex: 4, int: 6, wis: 3 });

    expect(derived.maxHp).toBe(170);
    expect(derived.maxMp).toBe(92);
    expect(derived.meleePower).toBe(18);
    expect(derived.magicPower).toBe(15);
  });
});