import { useGameStore } from '../store/gameStore';

const CLASSES = ['Guerreiro', 'Ladino', 'Mago', 'Paladino'];
const EMOJIS = ['⚔️', '🗡️', '🧙', '🛡️', '🏹', '✨'];

export function CreateScreen() {
  const { draftName, draftClass, draftEmoji, setDraft, startNewGame, setScreen } =
    useGameStore();

  return (
    <div className="screen">
      <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>Criar herói</h2>
      <div className="field">
        <label>Nome</label>
        <input
          value={draftName}
          onChange={(e) => setDraft({ draftName: e.target.value })}
          placeholder="Seu nome"
        />
      </div>
      <div className="field">
        <label>Classe</label>
        <select value={draftClass} onChange={(e) => setDraft({ draftClass: e.target.value })}>
          {CLASSES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Retrato (emoji até termos imagens)</label>
        <div className="action-chips">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              className="chip"
              style={{
                borderColor: draftEmoji === e ? 'var(--accent)' : undefined,
                fontSize: '1.4rem',
              }}
              onClick={() => setDraft({ draftEmoji: e })}
            >
              {e}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="btn" onClick={() => startNewGame()}>
        Iniciar aventura
      </button>
      <button type="button" className="btn btn--ghost" style={{ marginTop: 8 }} onClick={() => setScreen('title')}>
        Voltar
      </button>
    </div>
  );
}
