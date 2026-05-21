import type { ApiSettings, GameState, PromptBundle, TurnResponse } from '../types/game';
import { detectModules } from './router';
import { parseTurnResponse } from './parser';
import { summarizeState } from './gameEngine';
import { sanitizeLootItems, rollDrops } from './lootEngine';

function buildMessages(
  prompts: PromptBundle,
  state: GameState,
  action: string,
) {
  const modules = detectModules(action, state.phase);
  const systemParts = [prompts.core];
  for (const m of modules) {
    systemParts.push(prompts[m]);
  }

  const msgs: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: systemParts.join('\n\n---\n\n') },
  ];

  for (const h of state.history.slice(-8)) {
    msgs.push({ role: h.role, content: h.content });
  }

  msgs.push({
    role: 'user',
    content: `ESTADO_ATUAL:\n${summarizeState(state)}\n\nAÇÃO_DO_JOGADOR: ${action}\n\nResponda APENAS JSON do schema.`,
  });

  return msgs;
}

async function callApi(
  settings: ApiSettings,
  messages: { role: string; content: string }[],
): Promise<{ raw: string; usage?: { input: number; output: number } }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${settings.apiKey.trim()}`,
  };
  if (settings.provider.trim()) {
    headers['X-Provider'] = settings.provider.trim();
  }

  const base = settings.baseUrl.replace(/\/$/, '');
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: settings.model,
      messages,
      temperature: settings.temperature,
      max_tokens: 1200,
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    let msg = `API ${res.status}`;
    try {
      const j = JSON.parse(errText);
      msg = j.error?.message ?? j.message ?? msg;
    } catch {
      msg = errText.slice(0, 180) || msg;
    }
    throw new Error(msg);
  }

  const data = await res.json();
  const raw: string = data.choices?.[0]?.message?.content ?? '';
  const usage = data.usage
    ? {
        input: data.usage.prompt_tokens ?? 0,
        output: data.usage.completion_tokens ?? 0,
      }
    : undefined;
  return { raw, usage };
}

function enrichTurn(state: GameState, turn: TurnResponse): TurnResponse {
  if (turn.loot?.length) {
    turn.loot = sanitizeLootItems(turn.loot, state.character.level);
  }
  if (turn.phase === 'loot' && (!turn.loot || turn.loot.length === 0) && state.enemy) {
    turn.loot = rollDrops(state.character, state.enemy);
  }
  if (turn.enemy && !turn.enemy.tier && turn.enemy.maxHp > 120) {
    turn.enemy.tier = 'boss';
  }
  return turn;
}

export async function testApiConnection(settings: ApiSettings): Promise<string> {
  if (!settings.apiKey.trim()) throw new Error('Informe a API key.');
  const { raw } = await callApi(settings, [
    {
      role: 'user',
      content: 'Responda JSON: {"dialogues":[{"speakerId":"narrator","speakerName":"Narrador","text":"ok"}]}',
    },
  ]);
  const parsed = parseTurnResponse(raw);
  if (!parsed) throw new Error('Resposta inválida — verifique modelo e base URL.');
  return 'Conexão OK';
}

export async function requestTurn(
  settings: ApiSettings,
  prompts: PromptBundle,
  state: GameState,
  action: string,
): Promise<{ turn: TurnResponse; raw: string; usage?: { input: number; output: number } }> {
  const messages = buildMessages(prompts, state, action);
  let { raw, usage } = await callApi(settings, messages);
  let turn = parseTurnResponse(raw);

  if (!turn) {
    messages.push({
      role: 'assistant',
      content: raw.slice(0, 500),
    });
    messages.push({
      role: 'user',
      content: 'Sua resposta não foi JSON válido. Repita SOMENTE o objeto JSON do schema, sem markdown.',
    });
    const retry = await callApi(settings, messages);
    raw = retry.raw;
    usage = retry.usage ?? usage;
    turn = parseTurnResponse(raw);
  }

  if (!turn) {
    throw new Error('IA não retornou JSON válido. Tente outro modelo ou simplifique a ação.');
  }

  turn = enrichTurn(state, turn);

  if (!turn.dialogues?.length) {
    turn.dialogues = [
      {
        speakerId: 'narrator',
        speakerName: 'Narrador',
        text: turn.narration ?? 'O mundo reage ao seu movimento.',
      },
    ];
  }

  return { turn, raw, usage };
}
