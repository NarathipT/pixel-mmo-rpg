import type { CharacterState } from '../api/client';

type Props = {
  characters: CharacterState[];
  onSelect: (character: CharacterState) => void;
  onCreateNew: () => void;
};

export function CharacterSelectScreen({ characters, onSelect, onCreateNew }: Props) {
  return (
    <main className="select-shell">
      <section className="select-panel">
        <div className="creation-header">
          <div>
            <p className="ui-kicker">Roster</p>
            <h1>Choose a character</h1>
          </div>
          <button type="button" className="primary-button" onClick={onCreateNew}>
            Create Character
          </button>
        </div>
        {characters.length === 0 ? (
          <p className="muted">No characters yet. Create your first villager-adventurer.</p>
        ) : (
          <div className="character-list">
            {characters.map((character) => (
              <button key={character.id} type="button" className="character-row" onClick={() => onSelect(character)}>
                <strong>{character.name}</strong>
                <span>Level {character.level} · {character.currentZone}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}