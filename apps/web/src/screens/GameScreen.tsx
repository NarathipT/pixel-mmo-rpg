import type { CharacterState } from '../api/client';

export function GameScreen({ character }: { character: CharacterState }) {
  return (
    <main className="game-placeholder">
      <section>
        <p className="ui-kicker">Village Hub</p>
        <h1>{character.name}</h1>
        <p className="muted">Game shell arrives in the next implementation task.</p>
      </section>
    </main>
  );
}