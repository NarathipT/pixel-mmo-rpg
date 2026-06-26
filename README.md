# Pixel MMO RPG

Browser-based top-down pixel RPG MVP with local-first backend persistence.

## Run Locally

```powershell
npm.cmd install
npm.cmd run dev:server
npm.cmd run dev:web
```

API: http://127.0.0.1:3001
Web: http://127.0.0.1:5173

## Playable MVP

The current vertical slice supports local account registration, character creation from adjustable stat presets, Village Hub, Wildwood Outskirts, hotbars, inventory, character panel, gathering, basic monster defeat, crafting Minor Potions, quest progress, and SQLite-backed save/load.

Manual checklist:

1. Register an account.
2. Create a character from a preset and adjust stats.
3. Enter Village Hub.
4. Travel to Wildwood Outskirts.
5. Fight a monster and use one skill.
6. Gather one resource.
7. Return to the village.
8. Craft or cook one item.
9. Reload and confirm state persists.

## Commands

```powershell
npm.cmd test
npm.cmd run build -w apps/server
npm.cmd run build -w apps/web
npm.cmd run e2e -w apps/web
```

Design and implementation notes live in `docs/superpowers/`.