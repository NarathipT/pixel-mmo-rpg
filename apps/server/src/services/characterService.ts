import type { Stats } from '@pixel-mmo/shared';
import type { GameDb } from '../db/connection';
import { CharacterRepository } from '../repositories/characterRepository';
import { HotbarRepository } from '../repositories/hotbarRepository';
import { InventoryRepository } from '../repositories/inventoryRepository';
import { QuestRepository, type QuestProgressRecord } from '../repositories/questRepository';

export class CharacterService {
  private readonly characters: CharacterRepository;
  private readonly inventory: InventoryRepository;
  private readonly hotbars: HotbarRepository;
  private readonly quests: QuestRepository;

  constructor(db: GameDb) {
    this.characters = new CharacterRepository(db);
    this.inventory = new InventoryRepository(db);
    this.hotbars = new HotbarRepository(db);
    this.quests = new QuestRepository(db);
  }

  list(accountId: number) {
    return this.characters.listCharacters(accountId);
  }

  create(accountId: number, input: { name: string; appearance: string; stats: Stats }) {
    return this.characters.createCharacter({ accountId, ...input });
  }

  get(accountId: number, characterId: number) {
    return this.characters.getCharacter(accountId, characterId);
  }

  savePosition(accountId: number, characterId: number, zoneId: string, x: number, y: number) {
    return this.characters.savePosition(accountId, characterId, zoneId, x, y);
  }

  allocateStats(accountId: number, characterId: number, stats: Stats, statPoints: number) {
    return this.characters.updateStats(accountId, characterId, stats, statPoints);
  }

  updateInventory(accountId: number, characterId: number, itemId: string, quantity: number) {
    const character = this.characters.getCharacter(accountId, characterId);
    if (!character) return null;
    this.inventory.setQuantity(characterId, itemId, quantity);
    return this.characters.getCharacter(accountId, characterId);
  }

  saveHotbars(accountId: number, characterId: number, hotbars: { skillSlots: (string | null)[]; itemSlots: (string | null)[] }) {
    const character = this.characters.getCharacter(accountId, characterId);
    if (!character) return null;
    this.hotbars.save(characterId, hotbars);
    return this.characters.getCharacter(accountId, characterId);
  }

  updateQuest(accountId: number, characterId: number, progress: QuestProgressRecord) {
    const character = this.characters.getCharacter(accountId, characterId);
    if (!character) return null;
    this.quests.upsert(characterId, progress);
    return this.quests.load(characterId, progress.questId);
  }
}