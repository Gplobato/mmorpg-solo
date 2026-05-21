import type { Enemy, GameCharacter, Item, ItemRarity, Stats } from '../types/game';
import { uid } from './gameEngine';

const SLOTS: Item['slot'][] = ['weapon', 'armor', 'helm', 'gloves', 'boots', 'ring', 'amulet'];

const AFFIXES = {
  common: ['Surrado', 'Simples'],
  magic: ['do Vento', 'Gélido', 'Ígneo', 'do Caçador'],
  rare: ['do Crepúsculo', 'do Vazio', 'do Trovão'],
  legendary: ['do Primeiro Rei', 'de Aether', 'da Eternidade'],
  set: ['Umbral'],
};

const BASE_NAMES: Record<Item['slot'], string[]> = {
  weapon: ['Lâmina', 'Martelo', 'Cajado', 'Adaga'],
  armor: ['Couraça', 'Manto', 'Cota'],
  helm: ['Elmo', 'Capuz', 'Coroa Quebrada'],
  gloves: ['Manoplas', 'Luvas', 'Garra'],
  boots: ['Botas', 'Grevas', 'Sandálias Rúnicas'],
  ring: ['Anel', 'Sinete', 'Argola'],
  amulet: ['Amuleto', 'Talismã', 'Colar'],
  consumable: ['Poção', 'Elixir', 'Frasco'],
};

/** Diablo-like drop rates; luck shifts rare+ slightly */
export function rollRarity(luck: number, enemyTier: Enemy['tier'] = 'normal'): ItemRarity {
  let roll = Math.random() * 100;
  roll -= Math.min(luck * 0.4, 8);
  if (enemyTier === 'elite') roll -= 12;
  if (enemyTier === 'boss') roll -= 25;

  if (roll < 48) return 'common';
  if (roll < 78) return 'magic';
  if (roll < 93) return 'rare';
  if (roll < 99) return 'legendary';
  return 'set';
}

function rollSlot(): Item['slot'] {
  const weights = [28, 22, 12, 10, 10, 10, 8];
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < SLOTS.length; i++) {
    r -= weights[i];
    if (r <= 0) return SLOTS[i];
  }
  return 'weapon';
}

function statBonus(rarity: ItemRarity, level: number): Partial<Stats> {
  const mult =
    rarity === 'common' ? 0 : rarity === 'magic' ? 1 : rarity === 'rare' ? 2 : rarity === 'legendary' ? 3 : 4;
  if (mult === 0) return {};
  const key = (['str', 'dex', 'int', 'vit', 'luck'] as const)[Math.floor(Math.random() * 5)];
  return { [key]: Math.max(1, Math.floor(level * 0.3 * mult)) };
}

export function generateItem(
  level: number,
  rarity?: ItemRarity,
  enemyTier: Enemy['tier'] = 'normal',
  luck = 5,
): Item {
  const r = rarity ?? rollRarity(luck, enemyTier);
  const slot = rollSlot();
  const base = BASE_NAMES[slot][Math.floor(Math.random() * BASE_NAMES[slot].length)];
  const affix = AFFIXES[r][Math.floor(Math.random() * AFFIXES[r].length)];
  const name = r === 'common' ? `${base} ${affix}` : `${base} ${affix}`;
  const stats = statBonus(r, level);
  const affixes =
    r === 'magic' || r === 'rare' || r === 'legendary' || r === 'set'
      ? [`+${Object.values(stats)[0] ?? 1} ${Object.keys(stats)[0]?.toUpperCase()}`]
      : undefined;

  const loreByRarity: Record<ItemRarity, string | undefined> = {
    common: undefined,
    magic: 'Um brilho tênue percorre o metal.',
    rare: 'Runas antigas pulsaram quando você tocou.',
    legendary: 'O ar pesou. Este item não deveria estar aqui.',
    set: 'Parte de um conjunto esquecido. Colete todas as peças.',
  };

  return {
    id: uid(),
    name,
    rarity: r,
    slot,
    level: Math.max(1, level),
    stats: Object.keys(stats).length ? stats : undefined,
    affixes,
    lore: loreByRarity[r],
  };
}

export function rollDrops(
  hero: GameCharacter,
  enemy: Enemy | null,
  forceCount?: number,
): Item[] {
  const tier = enemy?.tier ?? 'normal';
  const count =
    forceCount ??
    (tier === 'boss' ? 2 + (Math.random() < 0.5 ? 1 : 0) : tier === 'elite' ? 1 + (Math.random() < 0.4 ? 1 : 0) : Math.random() < 0.55 ? 1 : 0);

  const drops: Item[] = [];
  for (let i = 0; i < count; i++) {
    drops.push(generateItem(hero.level, undefined, tier, hero.stats.luck));
  }
  return drops;
}

export function sanitizeLootItems(items: unknown[], heroLevel: number): Item[] {
  if (!Array.isArray(items)) return [];
  return items
    .filter((x) => x && typeof x === 'object')
    .map((raw) => {
      const o = raw as Record<string, unknown>;
      const rarity = (['common', 'magic', 'rare', 'legendary', 'set'] as const).includes(
        o.rarity as ItemRarity,
      )
        ? (o.rarity as ItemRarity)
        : 'common';
      const slot = SLOTS.includes(o.slot as Item['slot'])
        ? (o.slot as Item['slot'])
        : rollSlot();
      return {
        id: typeof o.id === 'string' ? o.id : uid(),
        name: typeof o.name === 'string' ? o.name.slice(0, 64) : 'Relíquia Sem Nome',
        rarity,
        slot,
        level: Math.min(heroLevel + 5, Math.max(1, Number(o.level) || heroLevel)),
        stats: o.stats as Partial<Stats> | undefined,
        affixes: Array.isArray(o.affixes) ? o.affixes.map(String).slice(0, 4) : undefined,
        lore: typeof o.lore === 'string' ? o.lore.slice(0, 200) : undefined,
      } satisfies Item;
    });
}

export const RARITY_COLORS: Record<ItemRarity, string> = {
  common: 'var(--common)',
  magic: 'var(--magic)',
  rare: 'var(--rare)',
  legendary: 'var(--legendary)',
  set: 'var(--set)',
};
