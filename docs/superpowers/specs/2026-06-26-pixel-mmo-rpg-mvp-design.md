# Pixel MMO RPG MVP Design

## Purpose

Build a browser-based top-down pixel RPG MVP with an online-ready backend shape. The first playable version is single-player, but account, character, progression, inventory, and save data live behind a backend so the project can later migrate to real online multiplayer, desktop, or mobile.

The game should feel like a small vertical slice of a larger MMO RPG: create a character, enter a village, explore the nearby wilderness, fight monsters, gather resources, craft useful items, grow through stats and mastery, and save progress.

## Product Shape

The MVP is a web game with a local-first backend. A player can register or log in, create a character, select a starter preset, adjust starting stats, and enter the game world.

The first world has two zones:

- Village Hub: safe starting area with NPCs, crafting stations, storage/shop, and a quest board.
- Wildwood Outskirts: first adventure area with monsters, resource nodes, fishing/foraging points, and a placeholder dungeon entrance.

The MVP does not include real multiplayer. The architecture should keep the client from being the source of truth for progression so multiplayer can be introduced later.

## Character Model

Characters do not have fixed classes. A character's role emerges from stats, equipment, active skills, and mastery levels.

Core progression:

- Base Level increases through combat, quests, gathering, and crafting.
- Stat points are granted on level up and allocated by the player.
- Mastery levels increase through actual use.
- Equipment and skill choices shape the current playstyle.

Core stats:

- STR: melee damage, mining power, heavy tool effectiveness.
- VIT: max HP, defense, endurance.
- AGI: movement feel, dodge, attack rhythm modifiers.
- DEX: bow accuracy, gathering precision, crafting reliability.
- INT: offensive magic, mana scaling.
- WIS: healing, utility magic, cooking/herbal knowledge.

Character creation provides starter presets such as Blade Trainee, Arcane Student, Forest Scout, and Village Crafter. Presets are only suggested stat distributions. The player can freely adjust the starting stat allocation before confirming the character.

## Mastery System

Mastery is the main way repeated actions change the character.

Combat masteries:

- Sword
- Bow
- Fire Magic
- Healing
- Guard

Life masteries:

- Mining
- Foraging
- Crafting
- Cooking
- Fishing

Each mastery has its own level and experience. Using a sword grants Sword mastery XP. Casting Fire Bolt grants Fire Magic mastery XP. Mining ore grants Mining mastery XP. Cooking food grants Cooking mastery XP.

Mastery levels unlock or improve skills, recipes, gathering efficiency, item quality, or stat-derived bonuses.

## Skills And Hotbars

The game supports two hotbars:

- Skill bar: 10 slots, mapped to keys 1 through 0.
- Item bar: 6 slots, mapped to Shift+1 through Shift+6.

Skill slots hold combat, magic, movement, healing, guard, and utility skills. Item slots hold consumables, food, tools, and future teleport items.

MVP skill examples:

- Slash
- Power Strike
- Fire Bolt
- Heal
- Dash
- Guard
- Mine
- Gather
- Fish
- Cook

Skills can have requirements such as weapon type, mastery level, stat minimum, mana/stamina cost, or cooldown. The first version may ship with a fixed starting hotbar, but the data model should support saving custom layouts.

## Combat

Combat is semi-automatic:

- The player moves manually.
- The player selects or targets an enemy.
- Basic attacks happen on an interval based on weapon and relevant stats.
- Active skills are triggered from the skill bar.
- Monsters can chase, attack, and disengage.

This gives the game an MMO-like rhythm while keeping the MVP simpler than full action combat.

Combat rewards:

- Base XP
- Item drops
- Mastery XP based on used weapons and skills
- Quest progress

## Life Skills And Economy Loop

The MVP combines gathering/crafting with light life-sim activities.

Activities:

- Mining ore
- Foraging herbs
- Cutting or collecting wood
- Fishing
- Cooking food
- Crafting tools, weapons, potions, or simple materials
- Helping NPCs through quests

The core loop is:

1. Start in Village Hub.
2. Accept a simple quest.
3. Enter Wildwood Outskirts.
4. Fight monsters and gather resources.
5. Gain XP, mastery XP, and items.
6. Return to the village.
7. Craft, cook, manage inventory, and adjust hotbars.
8. Save progress through the backend.

## World Design

Village Hub NPCs:

- Guild Clerk: tutorial, quest board, early guidance.
- Blacksmith: weapon/tool crafting and repair flavor.
- Herbalist/Cook: potions, food, and basic recipes.
- Storage/Shop Keeper: inventory management and simple buy/sell.

Wildwood Outskirts content:

- Two or three early monster types.
- Ore, herb, wood, and fishing nodes.
- A safe return point.
- A dungeon entrance placeholder for later expansion.

The first map should be small but dense enough to demonstrate combat, gathering, return-to-town, crafting, and progression.

## Backend And Data

The backend is local-first but shaped like a future online game server. The client should request changes rather than directly inventing authoritative progress.

Initial data areas:

- accounts: username and password hash.
- characters: account owner, name, appearance, level, XP, stat points, position, current zone.
- character_stats: STR, VIT, AGI, DEX, INT, WIS.
- masteries: character, mastery id, level, XP.
- inventory_items: character, item id, quantity, equipment state, slot metadata.
- hotbars: character, skill bar slots, item bar slots.
- quests: accepted, completed, and progress state.
- world_state: current character position and zone-level save metadata.

Initial APIs:

- Register account.
- Log in and create a session.
- Create, list, and select characters.
- Load character state.
- Save position and zone state.
- Allocate stat points.
- Grant mastery XP through validated actions.
- Update inventory.
- Update quest progress.
- Save hotbar layout.

SQLite is acceptable for the local MVP. The schema and service boundaries should avoid assumptions that prevent moving to Postgres or an online deployment later.

## Client Architecture

The frontend should separate screens and game systems clearly:

- Auth and account screens.
- Character creation screen.
- Game canvas or world view.
- HUD for HP/MP/XP, target, skill bar, and item bar.
- Inventory and character panels.
- Backend API client.
- Game state manager for local rendering state.

The game simulation can be simple for the MVP, but progression changes should flow through backend endpoints where practical.

## Error Handling

Backend validation:

- Reject invalid stat allocations.
- Reject spending more stat points than available.
- Reject item updates that create impossible inventory states.
- Reject mastery gains from unknown action ids.
- Reject character access from another account.

Client handling:

- Show clear errors for failed login, character creation, save, or inventory actions.
- Keep the current game responsive if a periodic save fails.
- Retry or prompt the player when save fails at important moments such as level up, zone change, or logout.

## Testing Strategy

Backend tests should cover:

- Register/login happy path and duplicate username.
- Character creation with preset plus custom stat adjustments.
- Stat allocation limits.
- Mastery XP and level-up calculations.
- Inventory add/remove/update behavior.
- Hotbar save/load behavior.
- Quest progress update behavior.
- Save/load character state.

Frontend tests can be lighter for the first MVP:

- Character creation validation.
- Hotbar rendering.
- Inventory rendering.
- API error display.

Manual verification should confirm the vertical slice:

1. Register a new account.
2. Create a character from a preset and adjust stats.
3. Enter Village Hub.
4. Travel to Wildwood Outskirts.
5. Fight a monster and use at least one skill.
6. Gather at least one resource.
7. Return to the village.
8. Craft or cook one item.
9. Confirm stats, mastery, inventory, quest state, and hotbars persist after reload.

## Non-Goals For MVP

- Real multiplayer presence.
- Chat.
- PvP.
- Guilds.
- Auction house or player trading.
- Large world map.
- Full drag-and-drop hotbar editor.
- Mobile controls.
- Desktop packaging.
- Email verification or OAuth.
- Payment or monetization.

## Future Expansion Path

After the vertical slice is fun, likely next steps are:

- Add visible online presence in the village.
- Add chat.
- Move from SQLite to Postgres.
- Add server-authoritative combat actions.
- Add more zones and dungeons.
- Add more weapons, magic schools, and life skills.
- Package as desktop with a wrapper such as Tauri or Electron.
- Add mobile-friendly controls after the core interface stabilizes.
