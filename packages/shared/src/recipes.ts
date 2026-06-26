export type RecipeDefinition = {
  id: string;
  name: string;
  station: 'forge' | 'kitchen' | 'herbalist';
  ingredients: Record<string, number>;
  output: { itemId: string; quantity: number };
};

export const RECIPES: RecipeDefinition[] = [
  { id: 'minor-potion', name: 'Minor Potion', station: 'herbalist', ingredients: { 'wild-herb': 2 }, output: { itemId: 'minor-potion', quantity: 1 } },
  { id: 'grilled-fish', name: 'Grilled Fish', station: 'kitchen', ingredients: { 'river-fish': 1, wood: 1 }, output: { itemId: 'grilled-fish', quantity: 1 } },
  { id: 'copper-pick', name: 'Copper Pick', station: 'forge', ingredients: { 'copper-ore': 3, wood: 1 }, output: { itemId: 'copper-pick', quantity: 1 } }
];