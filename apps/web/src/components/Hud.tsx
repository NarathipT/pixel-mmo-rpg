import type { CharacterState } from '../api/client';

type HudProps = {
  character: CharacterState;
  targetName?: string | null;
  saveStatus?: 'saved' | 'saving' | 'save failed';
};

export function Hud({ character, targetName = null, saveStatus = 'saved' }: HudProps) {
  const hp = 100 + character.stats.vit * 10;
  const mp = 50 + character.stats.int * 7;
  const title = character.stats.str >= character.stats.int ? 'Blade Adept' : 'Ember Student';

  return (
    <header className="hud">
      <div>
        <p className="ui-kicker">{title}</p>
        <h1>{character.name}</h1>
      </div>
      <div className="hud-bars" aria-label="Character vitals">
        <span>Level {character.level}</span>
        <span>HP {hp}</span>
        <span>MP {mp}</span>
        <span>XP {character.experience}</span>
      </div>
      <div className="hud-target">
        <span>{targetName ?? 'No target'}</span>
        <small>{saveStatus}</small>
      </div>
    </header>
  );
}