import { useCallback, useState } from 'react';
import { apiClient, type CharacterState } from '../api/client';
import { CharacterPanel } from '../components/CharacterPanel';
import { Hotbars } from '../components/Hotbars';
import { Hud } from '../components/Hud';
import { InventoryPanel } from '../components/InventoryPanel';
import { GameHost } from '../game/GameHost';
import type { SaveStatus } from '../game/systems/saveSystem';

type GameScreenProps = {
  character: CharacterState;
  token: string;
  onCharacterUpdate: (character: CharacterState) => void;
};

function itemQuantity(character: CharacterState, itemId: string) {
  return character.inventory.find((item) => item.itemId === itemId)?.quantity ?? 0;
}

export function GameScreen({ character, token, onCharacterUpdate }: GameScreenProps) {
  const [panel, setPanel] = useState<'inventory' | 'character' | 'craft' | null>(null);
  const [targetName, setTargetName] = useState<string | null>(null);
  const [zoneId, setZoneId] = useState(character.currentZone);
  const [message, setMessage] = useState('Ready');
  const [busy, setBusy] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');

  const runProgression = useCallback(
    async (action: () => Promise<{ character: CharacterState }>, successMessage: string) => {
      if (busy) return;
      setBusy(true);
      setMessage('Working...');
      try {
        const result = await action();
        onCharacterUpdate(result.character);
        setMessage(successMessage);
      } catch (err) {
        setMessage(err instanceof Error ? err.message : 'Action failed');
      } finally {
        setBusy(false);
      }
    },
    [busy, onCharacterUpdate]
  );

  const handleGather = useCallback(
    (nodeId: string, actionId: string) => {
      void runProgression(() => apiClient.gatherResource(token, character.id, nodeId, actionId), `Gathered ${nodeId.replace(/-/g, ' ')}`);
    },
    [character.id, runProgression, token]
  );

  const handleMonsterDefeat = useCallback(
    (monsterId: string, usedSkillId: string) => {
      void runProgression(() => apiClient.defeatMonster(token, character.id, monsterId, usedSkillId), 'Green Slime defeated');
    },
    [character.id, runProgression, token]
  );

  const handlePositionSave = useCallback(
    async (nextZoneId: string, x: number, y: number) => {
      setSaveStatus('saving');
      try {
        const saved = await apiClient.savePosition(token, character.id, nextZoneId, x, y);
        onCharacterUpdate(saved);
        setSaveStatus('saved');
      } catch {
        setSaveStatus('save failed');
      }
    },
    [character.id, onCharacterUpdate, token]
  );

  const handleCraftPotion = () => {
    void runProgression(() => apiClient.craftRecipe(token, character.id, 'minor-potion'), 'Minor Potion crafted');
  };

  const herbs = itemQuantity(character, 'wild-herb');
  const canCraftPotion = herbs >= 2 && !busy;

  return (
    <main className="game-shell">
      <Hud character={character} targetName={targetName} saveStatus={saveStatus} />
      <div className="game-body">
        <GameHost
          onTargetChange={setTargetName}
          onZoneChange={(nextZoneId) => {
            setZoneId(nextZoneId);
            setMessage(nextZoneId === 'village-hub' ? 'Village Hub' : 'Wildwood Outskirts');
          }}
          onGather={handleGather}
          onMonsterDefeat={handleMonsterDefeat}
          onCraftRequest={() => setPanel('craft')}
          onPositionSave={(nextZoneId, x, y) => {
            void handlePositionSave(nextZoneId, x, y);
          }}
        />
        <div className="action-message" role="status">
          <strong>{zoneId.replace(/-/g, ' ')}</strong>
          <span>{message}</span>
        </div>
        {panel === 'inventory' ? <InventoryPanel inventory={character.inventory} /> : null}
        {panel === 'character' ? <CharacterPanel character={character} /> : null}
        {panel === 'craft' ? (
          <aside className="side-panel craft-panel" aria-label="Crafting">
            <h2>Crafting</h2>
            <div className="panel-row">
              <strong>Minor Potion</strong>
              <span>Wild Herb {herbs}/2</span>
            </div>
            <button type="button" className="primary-button" disabled={!canCraftPotion} onClick={handleCraftPotion}>
              Craft Minor Potion
            </button>
          </aside>
        ) : null}
      </div>
      <footer className="game-footer">
        <div className="panel-actions" aria-label="Panel actions">
          <button type="button" className="ghost-button" onClick={() => setPanel((current) => (current === 'inventory' ? null : 'inventory'))}>
            Inventory
          </button>
          <button type="button" className="ghost-button" onClick={() => setPanel((current) => (current === 'character' ? null : 'character'))}>
            Character
          </button>
          <button type="button" className="ghost-button" onClick={() => setPanel((current) => (current === 'craft' ? null : 'craft'))}>
            Craft
          </button>
        </div>
        <Hotbars skillSlots={character.hotbars.skillSlots} itemSlots={character.hotbars.itemSlots} />
      </footer>
    </main>
  );
}