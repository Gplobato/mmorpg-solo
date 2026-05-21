import { useGameStore } from '../store/gameStore';
import { CAMPAIGN_TITLE } from '../lib/campaign';

export function TitleScreen() {
  const { setScreen, loadGame, game, resetGame } = useGameStore();

  return (
    <div className="screen title-screen">
      <h1>Aether Quest</h1>
      <p>
        {CAMPAIGN_TITLE} — 3 atos, loot Diablo, IA opcional. Feito para celular.
      </p>
      <button type="button" className="btn" onClick={() => setScreen('create')}>
        Novo personagem
      </button>
      {game && (
        <button type="button" className="btn btn--ghost" onClick={() => loadGame()}>
          Continuar — Nv.{game.character.level} Ato {game.campaign.act}
        </button>
      )}
      <span className="badge badge--offline">Offline e IA disponíveis</span>
      <div style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 320 }}>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setScreen('settings')}>
          API
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setScreen('prompts')}>
          Prompts
        </button>
      </div>
      {game && (
        <button type="button" className="btn btn--ghost" onClick={() => resetGame()}>
          Apagar save
        </button>
      )}
    </div>
  );
}
