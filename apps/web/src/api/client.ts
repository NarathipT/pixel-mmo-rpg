import type { Stats } from '@pixel-mmo/shared';

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://127.0.0.1:3001/api';

export type AuthResponse = { token: string; accountId: number; username: string };
export type CreateCharacterInput = { name: string; appearance: string; stats: Stats };

export type CharacterState = {
  id: number;
  name: string;
  appearance: string;
  level: number;
  experience: number;
  statPoints: number;
  currentZone: string;
  x: number;
  y: number;
  stats: Stats;
  hotbars: { skillSlots: (string | null)[]; itemSlots: (string | null)[] };
  inventory: { id: number; itemId: string; quantity: number; slot: string | null; equipped: boolean }[];
  masteries: { id: string; level: number; experience: number }[];
};

export type ProgressionResult = {
  character: CharacterState;
  mastery?: { id: string; level: number; experience: number } | null;
  quest?: { id: number; questId: string; status: string; progress: Record<string, number> } | null;
};

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(body.error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export const apiClient = {
  register: (username: string, password: string) => request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),
  login: (username: string, password: string) => request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  listCharacters: (token: string) => request<CharacterState[]>('/characters', {}, token),
  createCharacter: (token: string, input: CreateCharacterInput) => request<CharacterState>('/characters', { method: 'POST', body: JSON.stringify(input) }, token),
  loadCharacter: (token: string, characterId: number) => request<CharacterState>(`/characters/${characterId}`, {}, token),
  savePosition: (token: string, characterId: number, zoneId: string, x: number, y: number) =>
    request<CharacterState>(`/characters/${characterId}/save-position`, { method: 'POST', body: JSON.stringify({ zoneId, x, y }) }, token),
  allocateStats: (token: string, characterId: number, stats: Stats, statPoints: number) =>
    request<CharacterState>(`/characters/${characterId}/stats/allocate`, { method: 'POST', body: JSON.stringify({ stats, statPoints }) }, token),
  gainMastery: (token: string, characterId: number, actionId: string, amount: number) =>
    request<{ mastery: { id: string; level: number; experience: number } }>(`/characters/${characterId}/progression/mastery`, { method: 'POST', body: JSON.stringify({ actionId, amount }) }, token),
  gatherResource: (token: string, characterId: number, nodeId: string, actionId: string) =>
    request<ProgressionResult>(`/characters/${characterId}/progression/gather`, { method: 'POST', body: JSON.stringify({ nodeId, actionId }) }, token),
  craftRecipe: (token: string, characterId: number, recipeId: string) =>
    request<ProgressionResult>(`/characters/${characterId}/progression/craft`, { method: 'POST', body: JSON.stringify({ recipeId }) }, token),
  defeatMonster: (token: string, characterId: number, monsterId: string, usedSkillId: string) =>
    request<ProgressionResult>(`/characters/${characterId}/progression/defeat-monster`, { method: 'POST', body: JSON.stringify({ monsterId, usedSkillId }) }, token),
  updateInventory: (token: string, characterId: number, itemId: string, quantity: number) =>
    request<CharacterState>(`/characters/${characterId}/inventory`, { method: 'POST', body: JSON.stringify({ itemId, quantity }) }, token),
  saveHotbars: (token: string, characterId: number, skillSlots: (string | null)[], itemSlots: (string | null)[]) =>
    request<CharacterState>(`/characters/${characterId}/hotbars`, { method: 'POST', body: JSON.stringify({ skillSlots, itemSlots }) }, token),
  updateQuest: (token: string, characterId: number, questId: string, status: 'accepted' | 'completed', progress: Record<string, number>) =>
    request(`/characters/${characterId}/quests/${questId}`, { method: 'POST', body: JSON.stringify({ status, progress }) }, token)
};