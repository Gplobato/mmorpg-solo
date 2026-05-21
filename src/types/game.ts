export type ItemRarity = 'common' | 'magic' | 'rare' | 'legendary' | 'set';

export type StatKey = 'str' | 'dex' | 'int' | 'vit' | 'luck';

export type GamePhase = 'explore' | 'combat' | 'dialogue' | 'loot' | 'rest';

export interface Stats {
  str: number;
  dex: number;
  int: number;
  vit: number;
  luck: number;
}

export interface Item {
  id: string;
  name: string;
  rarity: ItemRarity;
  slot: 'weapon' | 'armor' | 'helm' | 'gloves' | 'boots' | 'ring' | 'amulet' | 'consumable';
  level: number;
  stats?: Partial<Stats>;
  affixes?: string[];
  lore?: string;
  equipped?: boolean;
}

export interface DialogueLine {
  speakerId: string;
  speakerName: string;
  text: string;
  expression?: string;
}

export interface GameCharacter {
  id: string;
  name: string;
  className: string;
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  statPoints: number;
  stats: Stats;
  portraitEmoji: string;
}

export interface Enemy {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  tier?: 'normal' | 'elite' | 'boss';
}

export interface QuestObjective {
  id: string;
  text: string;
  done: boolean;
}

export interface CampaignState {
  title: string;
  act: number;
  actName: string;
  mainQuestId: string;
  objectives: QuestObjective[];
  flags: Record<string, boolean>;
  beatsCompleted: number;
  narratorTone: string;
}

export interface GameState {
  phase: GamePhase;
  zone: string;
  location: string;
  character: GameCharacter;
  inventory: Item[];
  equippedSlots: Partial<Record<Item['slot'], string>>;
  enemy: Enemy | null;
  dialogueQueue: DialogueLine[];
  history: { role: 'user' | 'assistant'; content: string }[];
  sessionTokens: { input: number; output: number };
  campaign: CampaignState;
  lastLootDrop: Item[] | null;
}

export interface TurnResponse {
  dialogues: DialogueLine[];
  narration?: string;
  hp?: number;
  maxHp?: number;
  mana?: number;
  maxMana?: number;
  xpGain?: number;
  statPointsGain?: number;
  phase?: GamePhase;
  zone?: string;
  location?: string;
  enemy?: Enemy | null;
  loot?: Item[];
  inventoryRemoveIds?: string[];
  campaign?: Partial<CampaignState>;
  completeObjectiveIds?: string[];
  setFlags?: Record<string, boolean>;
}

export interface ApiSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
  provider: string;
  temperature: number;
  useAi: boolean;
  narratorTone: string;
}

export interface PromptBundle {
  core: string;
  narrator: string;
  loot: string;
  combat: string;
  map: string;
  character: string;
  campaign: string;
}

export type Screen =
  | 'title'
  | 'create'
  | 'game'
  | 'settings'
  | 'stats'
  | 'inventory'
  | 'prompts'
  | 'quests';
