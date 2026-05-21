import type { CampaignState, QuestObjective } from '../types/game';

export const CAMPAIGN_TITLE = 'A Queda do Rei de Aether';

export function createInitialCampaign(narratorTone: string): CampaignState {
  return {
    title: CAMPAIGN_TITLE,
    act: 1,
    actName: 'Ruínas de Vael — Despertar',
    mainQuestId: 'act1_crown',
    objectives: [
      { id: 'obj_explore', text: 'Explorar o Pátio Quebrado e encontrar pistas', done: false },
      { id: 'obj_shard', text: 'Recuperar o Fragmento da Coroa', done: false },
      { id: 'obj_guardian', text: 'Derrotar o Guardião das Ruínas', done: false },
    ],
    flags: {},
    beatsCompleted: 0,
    narratorTone,
  };
}

export const ACTS = [
  {
    act: 1,
    name: 'Ruínas de Vael — Despertar',
    zone: 'Ruínas de Vael',
    startLocation: 'Pátio Quebrado',
    boss: 'Guardião das Ruínas',
  },
  {
    act: 2,
    name: 'Floresta Umbral — Ecos',
    zone: 'Floresta Umbral',
    startLocation: 'Trilha das Lanternas',
    boss: 'Matriarca das Sombras',
  },
  {
    act: 3,
    name: 'Cripta dos Reis — Julgamento',
    zone: 'Cripta dos Reis',
    startLocation: 'Salão dos Sarcófagos',
    boss: 'Rei de Aether Corrompido',
  },
] as const;

export function advanceAct(campaign: CampaignState): CampaignState | null {
  const nextAct = campaign.act + 1;
  const actData = ACTS.find((a) => a.act === nextAct);
  if (!actData) return null;

  const objectivesByAct: Record<number, QuestObjective[]> = {
    2: [
      { id: 'obj_trail', text: 'Atravessar a Trilha das Lanternas', done: false },
      { id: 'obj_wisp', text: 'Capturar o Wispmother', done: false },
      { id: 'obj_matriarch', text: 'Derrotar a Matriarca das Sombras', done: false },
    ],
    3: [
      { id: 'obj_crypt', text: 'Abrir o Salão dos Sarcófagos', done: false },
      { id: 'obj_relic', text: 'Reunir três Relíquias Reais', done: false },
      { id: 'obj_king', text: 'Confrontar o Rei de Aether Corrompido', done: false },
    ],
  };

  return {
    ...campaign,
    act: nextAct,
    actName: actData.name,
    mainQuestId: `act${nextAct}_finale`,
    objectives: objectivesByAct[nextAct] ?? [],
    beatsCompleted: 0,
  };
}

export function zoneForAct(act: number): string {
  return ACTS.find((a) => a.act === act)?.zone ?? 'Ruínas de Vael';
}
