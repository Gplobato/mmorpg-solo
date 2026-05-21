import type {
  GameCharacter,
  GameState,
  Item,
  StatKey,
  TurnResponse,
} from '../types/game';
import {
  advanceAct,
  createInitialCampaign,
  zoneForAct,
} from './campaign';
import { rollDrops, sanitizeLootItems } from './lootEngine';

export function uid(): string {
  return crypto.randomUUID().slice(0, 8);
}

const CLASS_PRESETS: Record<string, Partial<GameCharacter['stats']>> = {
  Guerreiro: { str: 8, dex: 4, int: 2, vit: 7, luck: 3 },
  Ladino: { str: 4, dex: 8, int: 3, vit: 4, luck: 5 },
  Mago: { str: 2, dex: 3, int: 9, vit: 4, luck: 4 },
  Paladino: { str: 6, dex: 3, int: 5, vit: 7, luck: 3 },
};

export function createCharacter(
  name: string,
  className: string,
  portraitEmoji: string,
): GameCharacter {
  const base = CLASS_PRESETS[className] ?? CLASS_PRESETS.Guerreiro;
  const stats = {
    str: base.str ?? 5,
    dex: base.dex ?? 5,
    int: base.int ?? 5,
    vit: base.vit ?? 5,
    luck: base.luck ?? 5,
  };
  const maxHp = 80 + stats.vit * 10;
  const maxMana = 40 + stats.int * 8;
  return {
    id: 'hero',
    name,
    className,
    level: 1,
    xp: 0,
    xpToNext: 100,
    hp: maxHp,
    maxHp,
    mana: maxMana,
    maxMana,
    statPoints: 5,
    stats,
    portraitEmoji,
  };
}

export function initialGameState(
  character: GameCharacter,
  narratorTone: string,
): GameState {
  return {
    phase: 'explore',
    zone: 'Ruínas de Vael',
    location: 'Pátio Quebrado',
    character,
    inventory: [
      {
        id: uid(),
        name: 'Espada Enferrujada',
        rarity: 'common',
        slot: 'weapon',
        level: 1,
        lore: 'Melhor que nada.',
        equipped: true,
      },
    ],
    equippedSlots: {},
    enemy: null,
    dialogueQueue: [
      {
        speakerId: 'narrator',
        speakerName: 'Narrador',
        text: `${character.name}, você acorda nas Ruínas de Vael. Uma coroa partida brilha ao longe. A campanha "${createInitialCampaign(narratorTone).title}" começou.`,
      },
      {
        speakerId: 'narrator',
        speakerName: 'Narrador',
        text: 'Explore o pátio, fale com NPCs ou use os chips de ação. Seu destino aguarda.',
      },
    ],
    history: [],
    sessionTokens: { input: 0, output: 0 },
    campaign: createInitialCampaign(narratorTone),
    lastLootDrop: null,
  };
}

function applyCampaignUpdates(
  state: GameState,
  turn: TurnResponse,
): GameState['campaign'] {
  let campaign = { ...state.campaign };

  if (turn.campaign) {
    if (turn.campaign.objectives) campaign.objectives = turn.campaign.objectives;
    if (turn.campaign.act !== undefined) campaign.act = turn.campaign.act;
    if (turn.campaign.actName) campaign.actName = turn.campaign.actName;
    if (turn.campaign.flags) campaign.flags = { ...campaign.flags, ...turn.campaign.flags };
    if (turn.campaign.beatsCompleted !== undefined)
      campaign.beatsCompleted = turn.campaign.beatsCompleted;
  }

  if (turn.completeObjectiveIds?.length) {
    campaign.objectives = campaign.objectives.map((o) =>
      turn.completeObjectiveIds!.includes(o.id) ? { ...o, done: true } : o,
    );
  }

  if (turn.setFlags) {
    campaign.flags = { ...campaign.flags, ...turn.setFlags };
    if (turn.setFlags.shard_found) {
      campaign.objectives = campaign.objectives.map((o) =>
        o.id === 'obj_shard' ? { ...o, done: true } : o,
      );
    }
  }

  const allDone = campaign.objectives.every((o) => o.done);
  if (allDone && campaign.act < 3) {
    const advanced = advanceAct(campaign);
    if (advanced) {
      campaign = advanced;
      return campaign;
    }
  }

  return campaign;
}

export function applyTurn(state: GameState, turn: TurnResponse): GameState {
  const next: GameState = {
    ...state,
    character: { ...state.character },
    campaign: applyCampaignUpdates(state, turn),
    inventory: [...state.inventory],
  };
  const c = next.character;

  if (turn.hp !== undefined) c.hp = Math.max(0, Math.min(turn.hp, c.maxHp));
  if (turn.maxHp !== undefined) {
    c.maxHp = turn.maxHp;
    c.hp = Math.min(c.hp, c.maxHp);
  }
  if (turn.mana !== undefined) c.mana = Math.max(0, Math.min(turn.mana, c.maxMana));
  if (turn.maxMana !== undefined) {
    c.maxMana = turn.maxMana;
    c.mana = Math.min(c.mana, c.maxMana);
  }

  if (turn.xpGain) {
    c.xp += turn.xpGain;
    while (c.xp >= c.xpToNext) {
      c.xp -= c.xpToNext;
      c.level += 1;
      c.statPoints += 3;
      c.xpToNext = Math.floor(c.xpToNext * 1.35);
      c.maxHp += 12;
      c.hp = c.maxHp;
      c.maxMana += 8;
      c.mana = c.maxMana;
      next.dialogueQueue.push({
        speakerId: 'narrator',
        speakerName: 'Narrador',
        text: `Level up! Agora nível ${c.level}. +3 pontos de atributo.`,
      });
    }
  }

  if (turn.statPointsGain) c.statPoints += turn.statPointsGain;
  if (turn.phase) next.phase = turn.phase;
  if (turn.zone) next.zone = turn.zone;
  if (turn.location) next.location = turn.location;
  if (turn.enemy !== undefined) next.enemy = turn.enemy;

  let loot = turn.loot;
  if (loot?.length) {
    loot = sanitizeLootItems(loot, c.level);
  } else if (turn.phase === 'loot' && !loot?.length && state.enemy) {
    loot = rollDrops(c, state.enemy);
  }

  if (loot?.length) {
    next.inventory = [...next.inventory, ...loot];
    next.lastLootDrop = loot;
    next.phase = 'loot';
    next.dialogueQueue.push({
      speakerId: 'narrator',
      speakerName: 'Narrador',
      text: `Drop: ${loot.map((i) => `${i.name} [${i.rarity}]`).join(', ')}`,
    });
  }

  if (turn.inventoryRemoveIds?.length) {
    next.inventory = next.inventory.filter(
      (i) => !turn.inventoryRemoveIds!.includes(i.id),
    );
  }

  if (turn.dialogues?.length) {
    next.dialogueQueue = [...next.dialogueQueue, ...turn.dialogues];
  }

  if (next.campaign.act !== state.campaign.act) {
    next.zone = zoneForAct(next.campaign.act);
    next.location =
      next.campaign.act === 2
        ? 'Trilha das Lanternas'
        : next.campaign.act === 3
          ? 'Salão dos Sarcófagos'
          : next.location;
    next.enemy = null;
    next.phase = 'explore';
    next.dialogueQueue.push({
      speakerId: 'narrator',
      speakerName: 'Narrador',
      text: `— Ato ${next.campaign.act}: ${next.campaign.actName} —`,
    });
  }

  if (c.hp <= 0) {
    c.hp = Math.floor(c.maxHp * 0.5);
    c.mana = Math.floor(c.maxMana * 0.4);
    next.phase = 'rest';
    next.enemy = null;
    next.dialogueQueue.push({
      speakerId: 'narrator',
      speakerName: 'Narrador',
      text: 'Você desperta em um santuário fraco. Metade da vida restaurada.',
    });
  }

  next.campaign.beatsCompleted += 1;
  return next;
}

export function spendStatPoint(c: GameCharacter, key: StatKey): GameCharacter {
  if (c.statPoints <= 0) return c;
  const stats = { ...c.stats, [key]: c.stats[key] + 1 };
  const maxHp = 80 + stats.vit * 10 + (c.level - 1) * 12;
  const maxMana = 40 + stats.int * 8 + (c.level - 1) * 8;
  return {
    ...c,
    statPoints: c.statPoints - 1,
    stats,
    maxHp,
    maxMana,
    hp: Math.min(c.hp, maxHp),
    mana: Math.min(c.mana, maxMana),
  };
}

export function equipItem(state: GameState, itemId: string): GameState {
  const item = state.inventory.find((i) => i.id === itemId);
  if (!item || item.slot === 'consumable') return state;

  const inventory = state.inventory.map((i) => {
    if (i.slot === item.slot) return { ...i, equipped: false };
    if (i.id === itemId) return { ...i, equipped: true };
    return i;
  });

  const equippedSlots = { ...state.equippedSlots, [item.slot]: itemId };
  const c = { ...state.character };
  if (item.stats) {
    c.maxHp = 80 + c.stats.vit * 10 + (c.level - 1) * 12 + (item.stats.vit ?? 0) * 5;
    c.maxMana = 40 + c.stats.int * 8 + (c.level - 1) * 8 + (item.stats.int ?? 0) * 4;
    c.hp = Math.min(c.hp, c.maxHp);
    c.mana = Math.min(c.mana, c.maxMana);
  }

  return { ...state, inventory, equippedSlots, character: c };
}

export function summarizeState(state: GameState): string {
  const c = state.character;
  const inv = state.inventory
    .slice(-12)
    .map((i) => `${i.name}(${i.rarity},${i.slot}${i.equipped ? ',eq' : ''})`)
    .join('; ');

  return JSON.stringify({
    phase: state.phase,
    zone: state.zone,
    location: state.location,
    campaign: {
      title: state.campaign.title,
      act: state.campaign.act,
      actName: state.campaign.actName,
      objectives: state.campaign.objectives,
      flags: state.campaign.flags,
      beatsCompleted: state.campaign.beatsCompleted,
      narratorTone: state.campaign.narratorTone,
    },
    hero: {
      id: c.id,
      name: c.name,
      class: c.className,
      level: c.level,
      hp: c.hp,
      maxHp: c.maxHp,
      mana: c.mana,
      maxMana: c.maxMana,
      stats: c.stats,
      statPoints: c.statPoints,
    },
    enemy: state.enemy,
    inventorySummary: inv,
    inventoryCount: state.inventory.length,
    recentHistory: state.history.slice(-6),
  });
}
