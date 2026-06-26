export type ItemDefinition = {
  id: string;
  name: string;
  kind: 'material' | 'consumable' | 'weapon' | 'tool' | 'food';
};

export const ITEMS: ItemDefinition[] = [
  { id: 'wood', name: 'Wood', kind: 'material' },
  { id: 'copper-ore', name: 'Copper Ore', kind: 'material' },
  { id: 'wild-herb', name: 'Wild Herb', kind: 'material' },
  { id: 'river-fish', name: 'River Fish', kind: 'material' },
  { id: 'minor-potion', name: 'Minor Potion', kind: 'consumable' },
  { id: 'grilled-fish', name: 'Grilled Fish', kind: 'food' },
  { id: 'training-sword', name: 'Training Sword', kind: 'weapon' },
  { id: 'copper-pick', name: 'Copper Pick', kind: 'tool' }
];