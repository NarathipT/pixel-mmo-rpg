import { STAT_KEYS } from '@pixel-mmo/shared';
import type { CharacterState } from '../api/client';

export function CharacterPanel({ character }: { character: CharacterState }) {
  return (
    <aside className="side-panel" aria-label="Character">
      <h2>Stats</h2>
      <div className="panel-list compact">
        {STAT_KEYS.map((key) => (
          <div className="panel-row" key={key}>
            <strong>{key.toUpperCase()}</strong>
            <span>{character.stats[key]}</span>
          </div>
        ))}
      </div>
      <h2>Mastery</h2>
      <div className="panel-list compact">
        {character.masteries.map((mastery) => (
          <div className="panel-row" key={mastery.id}>
            <strong>{mastery.id.replace(/-/g, ' ')}</strong>
            <span>Lv {mastery.level} · {mastery.experience} XP</span>
          </div>
        ))}
      </div>
    </aside>
  );
}