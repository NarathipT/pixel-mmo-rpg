import { useState } from 'react';
import type { CharacterState } from '../api/client';
import { CharacterPanel } from '../components/CharacterPanel';
import { Hotbars } from '../components/Hotbars';
import { Hud } from '../components/Hud';
import { InventoryPanel } from '../components/InventoryPanel';
import { GameHost } from '../game/GameHost';

export function GameScreen({ character }: { character: CharacterState }) {
  const [panel, setPanel] = useState<'inventory' | 'character' | null>(null);

  return (
    <main className="game-shell">
      <Hud character={character} />
      <div className="game-body">
        <GameHost />
        {panel === 'inventory' ? <InventoryPanel inventory={character.inventory} /> : null}
        {panel === 'character' ? <CharacterPanel character={character} /> : null}
      </div>
      <footer className="game-footer">
        <div className="panel-actions" aria-label="Panel actions">
          <button type="button" className="ghost-button" onClick={() => setPanel((current) => (current === 'inventory' ? null : 'inventory'))}>
            Inventory
          </button>
          <button type="button" className="ghost-button" onClick={() => setPanel((current) => (current === 'character' ? null : 'character'))}>
            Character
          </button>
        </div>
        <Hotbars skillSlots={character.hotbars.skillSlots} itemSlots={character.hotbars.itemSlots} />
      </footer>
    </main>
  );
}