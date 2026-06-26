export type SaveStatus = 'saved' | 'saving' | 'save failed';

export function shouldPeriodicSave(now: number, lastSaveAt: number, intervalMs = 10000) {
  return now - lastSaveAt >= intervalMs;
}