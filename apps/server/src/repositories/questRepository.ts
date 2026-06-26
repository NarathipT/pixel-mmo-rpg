import type { GameDb } from '../db/connection';

export type QuestProgressRecord = {
  questId: string;
  status: 'accepted' | 'completed';
  progress: Record<string, number>;
};

type QuestRow = { quest_id: string; status: 'accepted' | 'completed'; progress_json: string };

export class QuestRepository {
  constructor(private readonly db: GameDb) {}

  load(characterId: number, questId: string): QuestProgressRecord | null {
    const row = this.db.prepare('SELECT quest_id, status, progress_json FROM quest_progress WHERE character_id = ? AND quest_id = ?').get(characterId, questId) as QuestRow | undefined;
    return row ? { questId: row.quest_id, status: row.status, progress: JSON.parse(row.progress_json) } : null;
  }

  list(characterId: number): QuestProgressRecord[] {
    const rows = this.db.prepare('SELECT quest_id, status, progress_json FROM quest_progress WHERE character_id = ? ORDER BY quest_id').all(characterId) as QuestRow[];
    return rows.map((row) => ({ questId: row.quest_id, status: row.status, progress: JSON.parse(row.progress_json) }));
  }

  upsert(characterId: number, progress: QuestProgressRecord): void {
    this.db
      .prepare('INSERT INTO quest_progress (character_id, quest_id, status, progress_json) VALUES (?, ?, ?, ?) ON CONFLICT(character_id, quest_id) DO UPDATE SET status = excluded.status, progress_json = excluded.progress_json')
      .run(characterId, progress.questId, progress.status, JSON.stringify(progress.progress));
  }
}