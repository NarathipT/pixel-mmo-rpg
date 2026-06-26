import type { CharacterState } from '../api/client';

export function InventoryPanel({ inventory }: { inventory: CharacterState['inventory'] }) {
  return (
    <aside className="side-panel" aria-label="Inventory">
      <h2>Inventory</h2>
      {inventory.length === 0 ? (
        <p className="muted">Your pack is empty.</p>
      ) : (
        <div className="panel-list">
          {inventory.map((item) => (
            <div className="panel-row" key={item.id}>
              <strong>{item.itemId.replace(/-/g, ' ')}</strong>
              <span>x{item.quantity}{item.equipped ? ' equipped' : ''}</span>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}