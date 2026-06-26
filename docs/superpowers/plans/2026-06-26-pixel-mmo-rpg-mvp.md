# Pixel MMO RPG MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first playable browser-based pixel MMO RPG vertical slice with local-first backend save, account/character creation, stat/mastery progression, hotbars, village/wilderness gameplay, gathering, crafting, and persistence.

**Architecture:** Use a TypeScript monorepo with shared domain code, an Express API backed by SQLite, and a Vite React client that embeds a Phaser top-down game scene. The backend owns account, character, inventory, stats, mastery, quest, and hotbar state; the client renders fast local game state and calls validated endpoints for progression changes.

**Tech Stack:** Node.js, TypeScript, npm workspaces, Express, SQLite via better-sqlite3, Vitest, Supertest, Vite, React, Phaser, Playwright.

---

## Scope Check

The approved spec covers backend, shared domain logic, frontend UI, and a game scene. This plan keeps them together because the output is one playable vertical slice: register, create character, enter world, fight, gather, craft, save, reload. Multiplayer, chat, PvP, guilds, auction house, desktop packaging, and mobile controls are outside this plan.

## File Structure

```text
package.json
tsconfig.base.json
.gitignore
README.md
apps/server/src/{app.ts,index.ts,config.ts}
apps/server/src/db/{connection.ts,migrate.ts,schema.sql,seed.ts}
apps/server/src/domain/{auth.ts,progression.ts,validators.ts}
apps/server/src/routes/{authRoutes.ts,characterRoutes.ts,progressionRoutes.ts}
apps/server/src/repositories/{accountRepository.ts,characterRepository.ts,inventoryRepository.ts,hotbarRepository.ts,questRepository.ts}
apps/server/src/services/{authService.ts,characterService.ts,progressionService.ts}
apps/server/src/middleware/requireSession.ts
apps/server/src/tests/{auth.test.ts,character.test.ts,progression.test.ts,persistence.test.ts}
apps/web/src/{main.tsx,App.tsx,styles.css}
apps/web/src/api/client.ts
apps/web/src/state/sessionStore.ts
apps/web/src/screens/{AuthScreen.tsx,CharacterSelectScreen.tsx,CharacterCreateScreen.tsx,GameScreen.tsx}
apps/web/src/game/{GameHost.tsx,createGame.ts}
apps/web/src/game/scenes/{BootScene.ts,WorldScene.ts}
apps/web/src/game/systems/{combatSystem.ts,inputSystem.ts,resourceSystem.ts,saveSystem.ts}
apps/web/src/components/{Hud.tsx,Hotbars.tsx,InventoryPanel.tsx,CharacterPanel.tsx}
apps/web/src/tests/{characterCreation.test.tsx,hotbars.test.tsx,apiErrors.test.tsx}
apps/web/src/e2e/vertical-slice.spec.ts
packages/shared/src/{types.ts,stats.ts,masteries.ts,skills.ts,items.ts,recipes.ts,quests.ts,characterPresets.ts,progression.ts,index.ts}
packages/shared/src/tests/{progression.test.ts,characterPresets.test.ts}
```

`packages/shared` owns pure game definitions and calculations. `apps/server` owns persistence, validation, and APIs. `apps/web` owns screens, Phaser rendering, HUD, hotbars, and browser tests.

---

### Task 1: Workspace Scaffold

**Files:**
- Create: `package.json`, `tsconfig.base.json`, `.gitignore`, `README.md`
- Create: `apps/server/package.json`, `apps/server/tsconfig.json`
- Create: `apps/web/package.json`, `apps/web/tsconfig.json`, `apps/web/index.html`
- Create: `packages/shared/package.json`, `packages/shared/tsconfig.json`

- [ ] **Step 1: Create root workspace files**

`package.json` must define npm workspaces: `apps/server`, `apps/web`, `packages/shared`. Add scripts: `build`, `test`, `dev:server`, `dev:web`. Use Node >= 20.

`tsconfig.base.json` must enable strict TypeScript, ES2022 target, `moduleResolution`, `esModuleInterop`, `forceConsistentCasingInFileNames`, and `skipLibCheck`.

`.gitignore` must exclude `node_modules/`, `dist/`, `coverage/`, `.env`, `.env.local`, `*.sqlite`, `*.sqlite-shm`, `*.sqlite-wal`, `playwright-report/`, and `test-results/`.

- [ ] **Step 2: Create package manifests**

Server dependencies: `express`, `cors`, `better-sqlite3`, `zod`, `@pixel-mmo/shared`. Server dev dependencies: `typescript`, `tsx`, `vitest`, `supertest`, and matching `@types/*` packages.

Web dependencies: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `phaser`, `zod`, `@pixel-mmo/shared`. Web dev dependencies: `typescript`, `vitest`, `jsdom`, Testing Library, and Playwright.

Shared dev dependencies: `typescript`, `vitest`.

- [ ] **Step 3: Install dependencies**

Run:

```powershell
npm.cmd install
```

Expected: `package-lock.json` is created and dependencies install.

- [ ] **Step 4: Verify scaffold scripts**

Run:

```powershell
npm.cmd run build -ws
npm.cmd test -ws
```

Expected: commands either pass with empty packages or fail only because source entry files are not created yet. If they fail because scripts cannot resolve TypeScript config, fix package config before continuing.

- [ ] **Step 5: Commit scaffold**

```powershell
git add package.json package-lock.json tsconfig.base.json .gitignore README.md apps packages
git commit -m "chore: scaffold pixel MMO RPG workspace"
```

---

### Task 2: Shared RPG Domain Model

**Files:**
- Create: `packages/shared/src/types.ts`, `stats.ts`, `masteries.ts`, `skills.ts`, `items.ts`, `recipes.ts`, `quests.ts`, `characterPresets.ts`, `progression.ts`, `index.ts`
- Test: `packages/shared/src/tests/progression.test.ts`, `characterPresets.test.ts`

- [ ] **Step 1: Write failing progression tests**

`progression.test.ts` should assert that `addExperience(createMasteryProgress('sword'), 120)` returns level `2` and remaining experience `20`, and that `calculateDerivedStats({ str: 8, vit: 7, agi: 5, dex: 4, int: 6, wis: 3 })` returns max HP `170`, max MP `92`, melee power `18`, and magic power `15`.

`characterPresets.test.ts` should assert that starter presets are exactly `blade-trainee`, `arcane-student`, `forest-scout`, `village-crafter`, and each sums to `STARTING_STAT_TOTAL`.

Run:

```powershell
npm.cmd test -w packages/shared
```

Expected: FAIL because shared modules are not implemented.

- [ ] **Step 2: Implement shared types and constants**

Define `StatKey = 'str' | 'vit' | 'agi' | 'dex' | 'int' | 'wis'`, `Stats`, `MasteryId`, `MasteryProgress`, and `DerivedStats` in `types.ts`.

Define stat constants in `stats.ts`: `STAT_KEYS`, `MIN_STARTING_STAT = 3`, `MAX_STARTING_STAT = 12`.

Define 10 masteries in `masteries.ts`: Sword, Bow, Fire Magic, Healing, Guard, Mining, Foraging, Crafting, Cooking, Fishing.

Define starter presets with `STARTING_STAT_TOTAL = 36`. Every preset must have exactly 36 total stat points.

- [ ] **Step 3: Implement skills, items, recipes, and quest definitions**

`skills.ts` must include Slash, Power Strike, Fire Bolt, Heal, Dash, Guard, Mine, Gather, Fish, Cook. Each skill must include id, name, mastery, kind, cooldownMs, and stat requirements.

`items.ts` must include Wood, Copper Ore, Wild Herb, River Fish, Minor Potion, Grilled Fish, Training Sword, Copper Pick.

`recipes.ts` must include Minor Potion, Grilled Fish, and Copper Pick with exact ingredients and outputs.

`quests.ts` must include `first-supplies`: collect Wild Herb x2 and defeat Green Slime x1; rewards Base XP 50 and Minor Potion x1.

- [ ] **Step 4: Implement progression calculations**

`progression.ts` must export:

```ts
createMasteryProgress(id: MasteryId): MasteryProgress
masteryThreshold(level: number): number
addExperience(progress: MasteryProgress, gained: number): MasteryProgress
calculateDerivedStats(stats: Stats): DerivedStats
```

Use threshold `level * 100`. Derived stats formulas:

```text
maxHp = 100 + VIT * 10
maxMp = 50 + INT * 7
meleePower = 10 + STR
magicPower = 9 + INT
dodge = floor(AGI / 2)
gatherPower = 5 + STR + floor(DEX / 2)
```

- [ ] **Step 5: Run shared tests and build**

```powershell
npm.cmd test -w packages/shared
npm.cmd run build -w packages/shared
```

Expected: PASS.

- [ ] **Step 6: Commit shared model**

```powershell
git add packages/shared
git commit -m "feat: add shared RPG domain model"
```

---

### Task 3: Server Database And Repositories

**Files:**
- Create: `apps/server/src/config.ts`
- Create: `apps/server/src/db/schema.sql`, `connection.ts`, `migrate.ts`, `seed.ts`
- Create: `apps/server/src/repositories/accountRepository.ts`, `characterRepository.ts`, `inventoryRepository.ts`, `hotbarRepository.ts`, `questRepository.ts`
- Test: `apps/server/src/tests/persistence.test.ts`

- [ ] **Step 1: Write failing persistence test**

Create `persistence.test.ts` that creates an in-memory database, runs migrations, creates account `player-one`, creates character `Mira`, then loads the character and asserts:

```ts
loaded.name === 'Mira'
loaded.stats.str === 9
loaded.hotbars.skillSlots.length === 10
loaded.hotbars.itemSlots.length === 6
```

Run:

```powershell
npm.cmd test -w apps/server -- persistence.test.ts
```

Expected: FAIL because db modules and repositories are missing.

- [ ] **Step 2: Implement SQLite schema**

`schema.sql` must enable foreign keys and create these tables:

- `accounts(id, username unique, password_hash, created_at)`
- `sessions(token primary key, account_id, created_at)`
- `characters(id, account_id, name, appearance, level, experience, stat_points, current_zone, x, y, created_at, unique(account_id,name))`
- `character_stats(character_id primary key, str, vit, agi, dex, int, wis)`
- `character_masteries(character_id, mastery_id, level, experience, primary key(character_id, mastery_id))`
- `inventory_items(id, character_id, item_id, quantity, slot, equipped, unique(character_id,item_id,slot))`
- `hotbars(character_id primary key, skill_slots json text, item_slots json text)`
- `quest_progress(character_id, quest_id, status, progress_json, primary key(character_id,quest_id))`
- `world_state(character_id primary key, zone_id, x, y, saved_at)`

- [ ] **Step 3: Implement database helpers**

`connection.ts` exports `createDb(filename)` and `createTestDb()` using `better-sqlite3` and `PRAGMA foreign_keys = ON`.

`migrate.ts` reads `schema.sql` and executes it.

`config.ts` exports:

```ts
export const config = {
  port: Number(process.env.PORT ?? 3001),
  databaseUrl: process.env.DATABASE_URL ?? 'pixel-mmo.sqlite'
};
```

- [ ] **Step 4: Implement repositories**

`AccountRepository` methods:

```ts
createAccount(username: string, passwordHash: string)
findByUsername(username: string)
findById(id: number)
createSession(token: string, accountId: number)
findSession(token: string)
```

`CharacterRepository` methods:

```ts
createCharacter(input: { accountId: number; name: string; appearance: string; stats: Stats })
listCharacters(accountId: number)
getCharacter(accountId: number, characterId: number)
updateStats(accountId: number, characterId: number, stats: Stats, statPoints: number)
savePosition(accountId: number, characterId: number, zoneId: string, x: number, y: number)
```

On character creation, insert all shared masteries at level 1 and default hotbars:

```ts
skillSlots = ['slash','fire-bolt','heal','dash','guard','mine','gather','fish','cook',null]
itemSlots = ['minor-potion','grilled-fish',null,null,null,null]
```

`InventoryRepository` must support add, consume, list, and set quantity. `HotbarRepository` must support load and save. `QuestRepository` must support load and upsert progress.

- [ ] **Step 5: Run persistence test**

```powershell
npm.cmd test -w apps/server -- persistence.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit database layer**

```powershell
git add apps/server/src apps/server/package.json
git commit -m "feat: add server persistence layer"
```

---

### Task 4: Auth, Character, And Progression APIs

**Files:**
- Create: `apps/server/src/app.ts`, `index.ts`
- Create: `apps/server/src/domain/auth.ts`, `progression.ts`, `validators.ts`
- Create: `apps/server/src/middleware/requireSession.ts`
- Create: `apps/server/src/routes/authRoutes.ts`, `characterRoutes.ts`, `progressionRoutes.ts`
- Create: `apps/server/src/services/authService.ts`, `characterService.ts`, `progressionService.ts`
- Test: `apps/server/src/tests/auth.test.ts`, `character.test.ts`, `progression.test.ts`

- [ ] **Step 1: Write failing API tests**

`auth.test.ts` must assert:

- `POST /api/auth/register` with username `player` and password `secret123` returns `201` and token.
- `POST /api/auth/login` with the same credentials returns `200` and token.
- Duplicate username returns `409`.

`character.test.ts` must register, create character `Mira` with custom stats, load it, and assert stats/hotbars are returned.

`progression.test.ts` must register, create a character, call `POST /api/characters/:id/progression/mastery` with `{ actionId: 'use-skill:slash', amount: 120 }`, and assert Sword mastery becomes level 2.

Run:

```powershell
npm.cmd test -w apps/server
```

Expected: FAIL because app, routes, and services do not exist.

- [ ] **Step 2: Implement auth helpers and validation**

`auth.ts` must implement `hashPassword`, `verifyPassword`, and `createSessionToken` using Node `crypto.scryptSync`, random salt, and `timingSafeEqual`.

`validators.ts` must define zod schemas for register, login, create character, save position, stat allocation, mastery action, gather, craft, defeat monster, inventory update, quest update, and hotbar save.

- [ ] **Step 3: Implement Express app and middleware**

`app.ts` creates an Express app with CORS, JSON body parsing, and routes under `/api/auth` and `/api/characters`. Export `createApp(db)` and `createTestApp()`.

`requireSession.ts` reads `Authorization: Bearer <token>`, loads the session, attaches account id, and returns `401` when missing or invalid.

`index.ts` opens SQLite from config, runs migration, and listens at `http://127.0.0.1:3001` by default.

- [ ] **Step 4: Implement endpoints**

Required endpoints:

```text
POST /api/auth/register
POST /api/auth/login
GET /api/characters
POST /api/characters
GET /api/characters/:characterId
POST /api/characters/:characterId/save-position
POST /api/characters/:characterId/stats/allocate
POST /api/characters/:characterId/progression/mastery
POST /api/characters/:characterId/progression/gather
POST /api/characters/:characterId/progression/craft
POST /api/characters/:characterId/progression/defeat-monster
POST /api/characters/:characterId/inventory
POST /api/characters/:characterId/hotbars
POST /api/characters/:characterId/quests/:questId
```

All character endpoints must reject characters owned by another account.

- [ ] **Step 5: Implement progression service rules**

Map actions:

```text
use-skill:slash -> sword
use-skill:power-strike -> sword
use-skill:fire-bolt -> fire-magic
use-skill:heal -> healing
use-skill:guard -> guard
gather:ore -> mining, copper-ore x1, XP 25
gather:herb -> foraging, wild-herb x1, XP 25
gather:fish -> fishing, river-fish x1, XP 25
craft:item -> crafting
cook:food -> cooking
```

Craft rules:

```text
minor-potion consumes wild-herb x2, grants minor-potion x1, Crafting XP 30
grilled-fish consumes river-fish x1 and wood x1, grants grilled-fish x1, Cooking XP 30
copper-pick consumes copper-ore x3 and wood x1, grants copper-pick x1, Crafting XP 40
```

Monster rule:

```text
green-slime grants Base XP 20, quest defeat progress, and mastery XP based on usedSkillId
```

- [ ] **Step 6: Run server tests**

```powershell
npm.cmd test -w apps/server
```

Expected: PASS.

- [ ] **Step 7: Commit API layer**

```powershell
git add apps/server
git commit -m "feat: add local-first game API"
```

---

### Task 5: Web Auth And Character Creation

**Files:**
- Create: `apps/web/src/main.tsx`, `App.tsx`, `styles.css`
- Create: `apps/web/src/api/client.ts`
- Create: `apps/web/src/state/sessionStore.ts`
- Create: `apps/web/src/screens/AuthScreen.tsx`, `CharacterSelectScreen.tsx`, `CharacterCreateScreen.tsx`
- Test: `apps/web/src/tests/characterCreation.test.tsx`, `apiErrors.test.tsx`

- [ ] **Step 1: Write failing UI tests**

`characterCreation.test.tsx` must render `CharacterCreateScreen`, choose `Blade Trainee`, increase DEX once, type character name `Mira`, click `Create character`, and assert `onCreate` receives the name and adjusted stats.

`apiErrors.test.tsx` must render `AuthScreen` with `authError="Username already exists"` and assert that readable error appears.

Run:

```powershell
npm.cmd test -w apps/web -- characterCreation.test.tsx apiErrors.test.tsx
```

Expected: FAIL because screens are missing.

- [ ] **Step 2: Implement API client**

`client.ts` must expose typed methods:

```ts
register, login, listCharacters, createCharacter, loadCharacter, savePosition,
allocateStats, gainMastery, gatherResource, craftRecipe, defeatMonster,
updateInventory, saveHotbars, updateQuest
```

Use `VITE_API_BASE` with fallback `http://127.0.0.1:3001/api`. Every non-auth request accepts a token and sends `Authorization: Bearer <token>`. Failed responses throw `Error(body.error ?? 'Request failed')`.

- [ ] **Step 3: Implement session store**

`sessionStore.ts` must keep token, selected character id, and selected character state in React state. Persist token in `localStorage` only for local MVP convenience.

- [ ] **Step 4: Implement screens**

`AuthScreen`:

- username/password fields
- register/login mode
- submit button
- readable error region

`CharacterSelectScreen`:

- list existing characters
- select character button
- create character button

`CharacterCreateScreen`:

- preset buttons: Blade Trainee, Arcane Student, Forest Scout, Village Crafter
- stat steppers for STR, VIT, AGI, DEX, INT, WIS
- remaining points display
- min/max stat validation
- create button disabled until name and valid stat total are present

`App`:

- unauthenticated -> AuthScreen
- authenticated with no selected character -> CharacterSelectScreen or CharacterCreateScreen
- selected character -> GameScreen

- [ ] **Step 5: Run web tests**

```powershell
npm.cmd test -w apps/web -- characterCreation.test.tsx apiErrors.test.tsx
```

Expected: PASS.

- [ ] **Step 6: Commit auth and character UI**

```powershell
git add apps/web
git commit -m "feat: add auth and character creation UI"
```

---

### Task 6: HUD, Hotbars, Inventory, And Character Panels

**Files:**
- Create: `apps/web/src/screens/GameScreen.tsx`
- Create: `apps/web/src/game/GameHost.tsx`
- Create: `apps/web/src/components/Hud.tsx`, `Hotbars.tsx`, `InventoryPanel.tsx`, `CharacterPanel.tsx`
- Test: `apps/web/src/tests/hotbars.test.tsx`

- [ ] **Step 1: Write failing hotbar test**

`hotbars.test.tsx` must render skill slots `['slash', null, ...]` and item slots `['minor-potion', null, ...]`, then assert:

```text
10 elements with label matching /skill slot/i
6 elements with label matching /item slot/i
visible key label 1
visible key label Shift+1
```

Run:

```powershell
npm.cmd test -w apps/web -- hotbars.test.tsx
```

Expected: FAIL because `Hotbars` does not exist.

- [ ] **Step 2: Implement components**

`Hud` renders character name, level, HP, MP, XP, current target, save status, and playstyle title.

`Hotbars` renders 10 skill slots and 6 item slots with fixed dimensions. Labels must not resize the layout.

`InventoryPanel` renders item name, quantity, equipped state, and empty inventory state.

`CharacterPanel` renders stats, available stat points, and mastery level/XP list.

- [ ] **Step 3: Implement GameScreen shell**

`GameScreen` renders:

- `GameHost` for Phaser canvas
- top HUD
- bottom skill/item hotbars
- buttons to toggle inventory and character panels
- save status text

- [ ] **Step 4: Add CSS constraints**

In `styles.css`, define stable hotbar slots and responsive layout:

```css
.hotbar-slot {
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
}

.game-shell {
  min-height: 100vh;
  display: grid;
  grid-template-rows: auto 1fr auto;
}
```

Use a readable fantasy palette with village greens, warm wood, dark UI panels, and amber highlights.

- [ ] **Step 5: Run web tests**

```powershell
npm.cmd test -w apps/web -- hotbars.test.tsx
```

Expected: PASS.

- [ ] **Step 6: Commit game UI shell**

```powershell
git add apps/web/src
git commit -m "feat: add game HUD and hotbars"
```

---

### Task 7: Phaser Top-Down World

**Files:**
- Create: `apps/web/src/game/createGame.ts`
- Create: `apps/web/src/game/scenes/BootScene.ts`, `WorldScene.ts`
- Create: `apps/web/src/game/systems/inputSystem.ts`, `saveSystem.ts`
- Modify: `apps/web/src/game/GameHost.tsx`

- [ ] **Step 1: Implement game factory**

`createGame.ts` creates a Phaser game with:

```text
parent container id from GameHost
width 960
height 540
pixelArt true
backgroundColor #1f2f2a
arcade physics
BootScene, WorldScene
```

- [ ] **Step 2: Generate temporary pixel assets in BootScene**

Use Phaser graphics to generate textures for:

```text
grass-tile, village-floor, player, green-slime, tree, ore, herb, water, npc, dungeon-door
```

Use generated rectangles/circles so the MVP has no external asset dependency.

- [ ] **Step 3: Build WorldScene**

WorldScene must show:

- Village Hub on the left
- Wildwood Outskirts on the right
- player sprite with camera follow
- NPC markers: Guild Clerk, Blacksmith, Herbalist/Cook, Storage/Shop
- monsters: at least two green slimes
- resources: ore, herb, wood, fish spot
- safe return marker
- non-interactive dungeon door labeled `Dungeon sealed`

- [ ] **Step 4: Implement movement**

`inputSystem.ts` handles WASD and arrow keys. Player movement must stop at world bounds. Movement speed starts at 130 pixels/sec.

- [ ] **Step 5: Mount Phaser from React**

`GameHost.tsx` creates the game on mount and destroys it on unmount. It receives callbacks for target changes, resource interactions, monster defeat, and save events.

- [ ] **Step 6: Build web app**

```powershell
npm.cmd run build -w apps/web
```

Expected: PASS.

- [ ] **Step 7: Commit world scene**

```powershell
git add apps/web/src/game apps/web/src/screens/GameScreen.tsx
git commit -m "feat: add top-down pixel world scene"
```

---

### Task 8: Combat, Gathering, Crafting, And Quest Loop

**Files:**
- Create: `apps/web/src/game/systems/combatSystem.ts`, `resourceSystem.ts`
- Modify: `apps/web/src/game/scenes/WorldScene.ts`
- Modify: `apps/web/src/api/client.ts`
- Modify: `apps/server/src/services/progressionService.ts`
- Modify: `apps/server/src/repositories/inventoryRepository.ts`, `questRepository.ts`
- Test: `apps/server/src/tests/progression.test.ts`

- [ ] **Step 1: Extend server progression tests**

Add tests that assert:

- `POST /progression/gather` with `gather:herb` adds `wild-herb` x1 and Foraging XP.
- `POST /progression/craft` with `minor-potion` consumes `wild-herb` x2 and adds `minor-potion` x1.
- `POST /progression/defeat-monster` with `green-slime` updates quest progress and grants Base XP 20.

Run:

```powershell
npm.cmd test -w apps/server -- progression.test.ts
```

Expected: FAIL until endpoints and services are implemented.

- [ ] **Step 2: Implement server progression changes**

Server must validate node ids, recipe ids, monster ids, and skill ids. It must never trust client-sent inventory totals or mastery levels.

Quest `first-supplies` updates from `wild-herb` collection and `green-slime` defeat. When complete, grant Base XP 50 and Minor Potion x1 once.

- [ ] **Step 3: Implement combat system**

Client behavior:

- click or Tab selects nearest monster
- basic attack repeats on interval
- skill keys call relevant API action
- monster health decreases locally for responsiveness
- on defeat, call backend `defeatMonster` and refresh character state

- [ ] **Step 4: Implement resource and crafting interactions**

Client behavior:

- pressing `E` near ore/herb/wood/fish triggers gather API
- pressing `E` near Herbalist/Cook opens recipe panel
- crafting calls backend and refreshes inventory/mastery
- failure messages show when ingredients are missing

- [ ] **Step 5: Run verification**

```powershell
npm.cmd test -w apps/server
npm.cmd test -w apps/web
npm.cmd run build -w apps/web
```

Expected: PASS.

- [ ] **Step 6: Commit vertical loop**

```powershell
git add apps
git commit -m "feat: add combat gathering and crafting loop"
```

---

### Task 9: Save/Load, E2E, And README

**Files:**
- Modify: `apps/server/src/routes/progressionRoutes.ts`
- Modify: `apps/server/src/services/progressionService.ts`
- Modify: `apps/server/src/repositories/questRepository.ts`
- Modify: `apps/web/src/game/systems/saveSystem.ts`
- Modify: `apps/web/src/screens/GameScreen.tsx`
- Create: `apps/web/src/e2e/vertical-slice.spec.ts`
- Modify: `README.md`

- [ ] **Step 1: Extend persistence test for reload**

Add a server test that:

1. registers account
2. creates character
3. saves position `wildwood-outskirts`, x `520`, y `220`
4. changes hotbar slots
5. grants Sword mastery XP
6. adds Wild Herb inventory
7. reloads character
8. asserts position, hotbars, mastery, and inventory persisted

Run:

```powershell
npm.cmd test -w apps/server -- persistence.test.ts
```

Expected: FAIL until save/load endpoints and repositories are complete.

- [ ] **Step 2: Implement save system**

`saveSystem.ts` must:

- save position every 10 seconds
- save immediately after zone transition
- save immediately after hotbar changes
- report `saving`, `saved`, or `save failed` to `GameScreen`
- keep gameplay responsive after a failed periodic save

- [ ] **Step 3: Implement Playwright vertical-slice test**

`vertical-slice.spec.ts` must:

- go to `http://127.0.0.1:5173`
- register a unique username
- create character `Mira`
- choose Blade Trainee
- enter the game
- assert `Village Hub` appears
- assert skill slot 1 appears

Run after dev servers are running:

```powershell
npm.cmd run e2e -w apps/web
```

Expected: PASS.

- [ ] **Step 4: Update README**

README must include:

```powershell
npm.cmd install
npm.cmd run dev:server
npm.cmd run dev:web
```

Include URLs:

```text
API: http://127.0.0.1:3001
Web: http://127.0.0.1:5173
```

Include manual checklist:

1. register account
2. create character from preset and adjust stats
3. enter Village Hub
4. travel to Wildwood Outskirts
5. fight a monster and use one skill
6. gather one resource
7. return to village
8. craft or cook one item
9. reload and confirm state persists

- [ ] **Step 5: Run verification**

```powershell
npm.cmd test
npm.cmd run build -w apps/web
npm.cmd run e2e -w apps/web
```

Expected: unit tests pass, web build passes, Playwright vertical slice passes.

- [ ] **Step 6: Commit persistence and docs**

```powershell
git add apps README.md
git commit -m "feat: persist vertical slice progression"
```

---

### Task 10: Visual QA And MVP Readiness

**Files:**
- Modify: `apps/web/src/styles.css`
- Modify: `apps/web/src/components/Hud.tsx`
- Modify: `apps/web/src/components/Hotbars.tsx`
- Modify: `apps/web/src/screens/GameScreen.tsx`
- Modify: `README.md`

- [ ] **Step 1: Start local app**

In separate shells:

```powershell
npm.cmd run dev:server
npm.cmd run dev:web
```

Expected:

```text
API on http://127.0.0.1:3001
Web on http://127.0.0.1:5173
```

- [ ] **Step 2: Desktop visual check**

At `1280x720`, verify:

- auth screen fits without overlap
- character creation stat controls are readable
- game canvas is nonblank
- HUD does not overlap hotbars
- skill bar has 10 stable slots
- item bar has 6 stable slots
- panels do not cover critical hotbar controls unless intentionally open

- [ ] **Step 3: Small viewport visual check**

At `390x844`, verify:

- auth and character creation remain usable
- game screen shows a clear mobile-limited layout if full controls are not ready
- no text overlaps buttons, panels, or slots

- [ ] **Step 4: Fix visual issues**

Use fixed dimensions for board-like controls and panels. Keep card radius 8px or less. Use icons or compact labels for toolbar buttons when practical. Avoid a one-note palette; combine village greens, warm wood, readable dark panels, and amber highlights.

- [ ] **Step 5: Final verification**

```powershell
npm.cmd test
npm.cmd run build -w apps/web
```

Expected: PASS.

- [ ] **Step 6: Commit readiness polish**

```powershell
git add apps/web README.md
git commit -m "polish: prepare MVP for playable review"
```

---

## Self-Review Notes

Spec coverage:

- Browser-based top-down pixel RPG: Tasks 5, 6, 7, 10.
- Local-first backend save: Tasks 3, 4, 9.
- Account and character creation: Tasks 4, 5.
- Presets with adjustable stats: Tasks 2, 5.
- Stat and mastery progression: Tasks 2, 4, 8, 9.
- Skill bar and item bar: Tasks 2, 6, 8.
- Semi-automatic combat: Task 8.
- Village Hub and Wildwood Outskirts: Tasks 7, 8.
- Gathering, crafting, cooking, fishing: Tasks 2, 8.
- Persistence after reload: Task 9.
- Error handling and validation: Tasks 4, 5, 8, 9.
- Testing and manual verification: Tasks 2 through 10.

Plan guardrails:

- MVP does not include real multiplayer, chat, PvP, guilds, auction house, desktop packaging, payment, email verification, or mobile controls.
- Every feature-bearing task includes a test or manual verification step.
- Every implementation task ends with a commit.
- Backend validation remains the source of truth for progression changes.
