import { useCallback, useState } from 'react';
import type { CharacterState } from '../api/client';

const TOKEN_KEY = 'pixel-mmo-token';

export function useSessionStore() {
  const [token, setTokenState] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterState | null>(null);

  const setToken = useCallback((nextToken: string | null) => {
    if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
    else localStorage.removeItem(TOKEN_KEY);
    setTokenState(nextToken);
  }, []);

  return { token, setToken, selectedCharacter, setSelectedCharacter };
}