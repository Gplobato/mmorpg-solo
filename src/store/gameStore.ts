import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ApiSettings,
  GameState,
  PromptBundle,
  Screen,
  StatKey,
} from '../types/game';
import { DEFAULT_PROMPTS } from '../lib/defaultPrompts';
import {
  applyTurn,
  createCharacter,
  equipItem,
  initialGameState,
  spendStatPoint,
} from '../lib/gameEngine';
import { localTurn } from '../lib/localEngine';
import { requestTurn, testApiConnection } from '../lib/nanogpt';

const DEFAULT_API: ApiSettings = {
  apiKey: '',
  baseUrl: 'https://nano-gpt.com/api/v1',
  model: 'google/gemini-2.0-flash-001',
  provider: '',
  temperature: 0.8,
  useAi: true,
  narratorTone: 'épico sombrio, esperança frágil',
};

interface GameStore {
  screen: Screen;
  api: ApiSettings;
  prompts: PromptBundle;
  game: GameState | null;
  loading: boolean;
  error: string | null;
  apiTestStatus: string | null;
  draftName: string;
  draftClass: string;
  draftEmoji: string;

  setScreen: (s: Screen) => void;
  setApi: (api: Partial<ApiSettings>) => void;
  setPrompts: (p: Partial<PromptBundle>) => void;
  setDraft: (d: Partial<{ draftName: string; draftClass: string; draftEmoji: string }>) => void;
  startNewGame: () => void;
  loadGame: () => boolean;
  allocateStat: (key: StatKey) => void;
  equip: (itemId: string) => void;
  popDialogue: () => void;
  clearLootBanner: () => void;
  submitAction: (action: string) => Promise<void>;
  testApi: () => Promise<void>;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      screen: 'title',
      api: DEFAULT_API,
      prompts: DEFAULT_PROMPTS,
      game: null,
      loading: false,
      error: null,
      apiTestStatus: null,
      draftName: 'Herói',
      draftClass: 'Guerreiro',
      draftEmoji: '⚔️',

      setScreen: (screen) => set({ screen }),
      setApi: (api) => set((s) => ({ api: { ...s.api, ...api } })),
      setPrompts: (p) => set((s) => ({ prompts: { ...s.prompts, ...p } })),
      setDraft: (d) => set(d),

      startNewGame: () => {
        const { draftName, draftClass, draftEmoji, api } = get();
        const character = createCharacter(
          draftName.trim() || 'Herói',
          draftClass,
          draftEmoji,
        );
        set({
          game: initialGameState(character, api.narratorTone),
          screen: 'game',
          error: null,
        });
      },

      loadGame: () => {
        const { game } = get();
        if (game) {
          set({ screen: 'game', error: null });
          return true;
        }
        return false;
      },

      allocateStat: (key) => {
        const { game } = get();
        if (!game) return;
        set({ game: { ...game, character: spendStatPoint(game.character, key) } });
      },

      equip: (itemId) => {
        const { game } = get();
        if (!game) return;
        set({ game: equipItem(game, itemId) });
      },

      popDialogue: () => {
        const { game } = get();
        if (!game || game.dialogueQueue.length === 0) return;
        const [, ...rest] = game.dialogueQueue;
        set({ game: { ...game, dialogueQueue: rest } });
      },

      clearLootBanner: () => {
        const { game } = get();
        if (!game) return;
        set({ game: { ...game, lastLootDrop: null, phase: game.enemy ? 'combat' : 'explore' } });
      },

      testApi: async () => {
        const { api } = get();
        set({ apiTestStatus: 'Testando...', error: null });
        try {
          const msg = await testApiConnection(api);
          set({ apiTestStatus: msg });
        } catch (e) {
          set({
            apiTestStatus: null,
            error: e instanceof Error ? e.message : 'Falha no teste',
          });
        }
      },

      submitAction: async (action) => {
        const { game, api, prompts } = get();
        if (!game || !action.trim()) return;

        set({ loading: true, error: null });
        const history = [
          ...game.history,
          { role: 'user' as const, content: action },
        ].slice(-14);

        try {
          let turn;
          let usage = game.sessionTokens;

          const useAi = api.useAi && api.apiKey.trim().length > 0;
          if (useAi) {
            const result = await requestTurn(api, prompts, { ...game, history }, action);
            turn = result.turn;
            if (result.usage) {
              usage = {
                input: usage.input + result.usage.input,
                output: usage.output + result.usage.output,
              };
            }
          } else {
            turn = localTurn(game, action);
          }

          let next = applyTurn({ ...game, history, sessionTokens: usage }, turn);
          next = {
            ...next,
            history: [
              ...history,
              {
                role: 'assistant',
                content: turn.dialogues.map((d) => `${d.speakerName}: ${d.text}`).join(' | '),
              },
            ].slice(-14),
          };

          set({ game: next, loading: false });
        } catch (e) {
          set({
            loading: false,
            error: e instanceof Error ? e.message : 'Erro desconhecido',
          });
        }
      },

      resetGame: () =>
        set({ game: null, screen: 'title', error: null, apiTestStatus: null }),
    }),
    {
      name: 'aether-quest-save-v2',
      partialize: (s) => ({
        api: s.api,
        prompts: s.prompts,
        game: s.game,
        draftName: s.draftName,
        draftClass: s.draftClass,
        draftEmoji: s.draftEmoji,
      }),
    },
  ),
);
