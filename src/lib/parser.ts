import { z } from 'zod';
import type { TurnResponse } from '../types/game';

const dialogueSchema = z.object({
  speakerId: z.string(),
  speakerName: z.string(),
  text: z.string(),
  expression: z.string().optional(),
});

const itemSchema = z.object({
  id: z.string(),
  name: z.string(),
  rarity: z.enum(['common', 'magic', 'rare', 'legendary', 'set']),
  slot: z.string(),
  level: z.number(),
  stats: z.record(z.number()).optional(),
  affixes: z.array(z.string()).optional(),
  lore: z.string().optional(),
});

const enemySchema = z.object({
  id: z.string(),
  name: z.string(),
  hp: z.number(),
  maxHp: z.number(),
  tier: z.enum(['normal', 'elite', 'boss']).optional(),
});

const objectiveSchema = z.object({
  id: z.string(),
  text: z.string(),
  done: z.boolean(),
});

const campaignSchema = z.object({
  title: z.string().optional(),
  act: z.number().optional(),
  actName: z.string().optional(),
  mainQuestId: z.string().optional(),
  objectives: z.array(objectiveSchema).optional(),
  flags: z.record(z.boolean()).optional(),
  beatsCompleted: z.number().optional(),
  narratorTone: z.string().optional(),
});

export const turnResponseSchema = z.object({
  dialogues: z.array(dialogueSchema).default([]),
  narration: z.string().optional(),
  hp: z.number().optional(),
  maxHp: z.number().optional(),
  mana: z.number().optional(),
  maxMana: z.number().optional(),
  xpGain: z.number().optional(),
  statPointsGain: z.number().optional(),
  phase: z.enum(['explore', 'combat', 'dialogue', 'loot', 'rest']).optional(),
  zone: z.string().optional(),
  location: z.string().optional(),
  enemy: enemySchema.nullable().optional(),
  loot: z.array(itemSchema).optional(),
  inventoryRemoveIds: z.array(z.string()).optional(),
  campaign: campaignSchema.optional(),
  completeObjectiveIds: z.array(z.string()).optional(),
  setFlags: z.record(z.boolean()).optional(),
});

export function parseTurnResponse(raw: string): TurnResponse | null {
  const trimmed = raw.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  try {
    const parsed = JSON.parse(jsonMatch[0]);
    const result = turnResponseSchema.safeParse(parsed);
    if (result.success) return result.data as TurnResponse;
    return null;
  } catch {
    return null;
  }
}
