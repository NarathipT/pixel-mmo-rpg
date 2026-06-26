import type { GameDb } from '../db/connection';
import type { InventoryItemRecord } from './characterRepository';

type InventoryRow = { id: number; item_id: string; quantity: number; slot: string | null; equipped: number };

export class InventoryRepository {
  constructor(private readonly db: GameDb) {}

  list(characterId: number): InventoryItemRecord[] {
    const rows = this.db.prepare('SELECT id, item_id, quantity, slot, equipped FROM inventory_items WHERE character_id = ? ORDER BY id').all(characterId) as InventoryRow[];
    return rows.map((row) => ({ id: row.id, itemId: row.item_id, quantity: row.quantity, slot: row.slot, equipped: row.equipped === 1 }));
  }

  add(characterId: number, itemId: string, quantity: number, slot: string | null = null): void {
    const existing = this.db.prepare('SELECT id, quantity FROM inventory_items WHERE character_id = ? AND item_id = ? AND slot IS ?').get(characterId, itemId, slot) as { id: number; quantity: number } | undefined;
    if (existing) {
      this.db.prepare('UPDATE inventory_items SET quantity = ? WHERE id = ?').run(existing.quantity + quantity, existing.id);
      return;
    }
    this.db.prepare('INSERT INTO inventory_items (character_id, item_id, quantity, slot) VALUES (?, ?, ?, ?)').run(characterId, itemId, quantity, slot);
  }

  consume(characterId: number, itemId: string, quantity: number): boolean {
    const row = this.db.prepare('SELECT id, quantity FROM inventory_items WHERE character_id = ? AND item_id = ? ORDER BY id LIMIT 1').get(characterId, itemId) as { id: number; quantity: number } | undefined;
    if (!row || row.quantity < quantity) return false;
    const remaining = row.quantity - quantity;
    if (remaining === 0) {
      this.db.prepare('DELETE FROM inventory_items WHERE id = ?').run(row.id);
    } else {
      this.db.prepare('UPDATE inventory_items SET quantity = ? WHERE id = ?').run(remaining, row.id);
    }
    return true;
  }


  quantity(characterId: number, itemId: string): number {
    const row = this.db.prepare('SELECT COALESCE(SUM(quantity), 0) AS quantity FROM inventory_items WHERE character_id = ? AND item_id = ?').get(characterId, itemId) as { quantity: number } | undefined;
    return row?.quantity ?? 0;
  }
  setQuantity(characterId: number, itemId: string, quantity: number): void {
    if (quantity <= 0) {
      this.db.prepare('DELETE FROM inventory_items WHERE character_id = ? AND item_id = ?').run(characterId, itemId);
      return;
    }
    const existing = this.db.prepare('SELECT id FROM inventory_items WHERE character_id = ? AND item_id = ? ORDER BY id LIMIT 1').get(characterId, itemId) as { id: number } | undefined;
    if (existing) {
      this.db.prepare('UPDATE inventory_items SET quantity = ? WHERE id = ?').run(quantity, existing.id);
    } else {
      this.db.prepare('INSERT INTO inventory_items (character_id, item_id, quantity) VALUES (?, ?, ?)').run(characterId, itemId, quantity);
    }
  }
}