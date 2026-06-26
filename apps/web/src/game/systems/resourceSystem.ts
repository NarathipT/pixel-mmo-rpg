export type ResourceNode = {
  nodeId: string;
  actionId: string;
  label: string;
};

export const RESOURCE_ACTIONS: Record<string, ResourceNode> = {
  'wild-herb': { nodeId: 'wild-herb', actionId: 'gather:herb', label: 'Wild Herb' },
  'copper-ore': { nodeId: 'copper-ore', actionId: 'gather:ore', label: 'Copper Ore' },
  'river-fish': { nodeId: 'river-fish', actionId: 'gather:fish', label: 'River Fish' }
};