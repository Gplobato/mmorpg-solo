import type { StatKey } from '../types/game';
import { useGameStore } from '../store/gameStore';

const LABELS: Record<StatKey, string> = {
  str: 'FOR',
  dex: 'DEX',
  int: 'INT',
  vit: 'VIT',
  luck: 'SORTE',
};

export function StatsScreen() {
  const { game, allocateStat } = useGameStore();
  if (!game) return <p className="screen">Nenhum save ativo.</p>;

  const c = game.character;
  const keys = Object.keys(LABELS) as StatKey[];

  return (
    <div className="screen">
      <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>Atributos</h2>
      <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>
        Pontos disponíveis: <strong style={{ color: 'var(--accent)' }}>{c.statPoints}</strong>
      </p>
      <div className="stat-grid">
        {keys.map((key) => (
          <div key={key} className="stat-card">
            <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>{LABELS[key]}</span>
            <strong>{c.stats[key]}</strong>
            <button
              type="button"
              disabled={c.statPoints <= 0}
              onClick={() => allocateStat(key)}
            >
              +1
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
