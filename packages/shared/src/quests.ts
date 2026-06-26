export const QUESTS = [
  {
    id: 'first-supplies',
    name: 'First Supplies',
    objectives: [
      { kind: 'collect', itemId: 'wild-herb', quantity: 2 },
      { kind: 'defeat', monsterId: 'green-slime', quantity: 1 }
    ],
    rewards: { baseXp: 50, items: [{ itemId: 'minor-potion', quantity: 1 }] }
  }
] as const;