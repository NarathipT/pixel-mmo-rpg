import { useEffect, useState } from 'react';
import { apiClient, type CharacterState } from './api/client';
import { useSessionStore } from './state/sessionStore';
import { AuthScreen, type AuthSubmit } from './screens/AuthScreen';
import { CharacterCreateScreen } from './screens/CharacterCreateScreen';
import { CharacterSelectScreen } from './screens/CharacterSelectScreen';
import { GameScreen } from './screens/GameScreen';

export function App() {
  const { token, setToken, selectedCharacter, setSelectedCharacter } = useSessionStore();
  const [characters, setCharacters] = useState<CharacterState[]>([]);
  const [screen, setScreen] = useState<'select' | 'create'>('select');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || selectedCharacter) return;
    void apiClient
      .listCharacters(token)
      .then((loaded) => {
        setCharacters(loaded);
        setScreen(loaded.length === 0 ? 'create' : 'select');
      })
      .catch((err: Error) => setError(err.message));
  }, [token, selectedCharacter]);

  const submitAuth: AuthSubmit = async ({ mode, username, password }) => {
    setError(null);
    try {
      const auth = mode === 'register' ? await apiClient.register(username, password) : await apiClient.login(username, password);
      setToken(auth.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  if (!token) {
    return <AuthScreen onSubmit={submitAuth} authError={error} />;
  }

  if (selectedCharacter) {
    return <GameScreen character={selectedCharacter} token={token} onCharacterUpdate={setSelectedCharacter} />;
  }

  if (screen === 'create') {
    return (
      <CharacterCreateScreen
        onBack={() => setScreen('select')}
        onCreate={async (input) => {
          setError(null);
          try {
            const character = await apiClient.createCharacter(token, input);
            setCharacters((current) => [...current, character]);
            setSelectedCharacter(character);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Character creation failed');
          }
        }}
      />
    );
  }

  return <CharacterSelectScreen characters={characters} onSelect={setSelectedCharacter} onCreateNew={() => setScreen('create')} />;
}