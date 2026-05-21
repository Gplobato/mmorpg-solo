import { useGameStore } from '../store/gameStore';

export function QuestsScreen() {
  const { game } = useGameStore();
  if (!game) return <p className="screen">Nenhuma campanha ativa.</p>;

  const { campaign } = game;

  return (
    <div className="screen">
      <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>Campanha</h2>
      <div className="panel" style={{ marginBottom: 12 }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>ATO {campaign.act}</div>
        <strong style={{ fontSize: '1.05rem' }}>{campaign.actName}</strong>
        <p style={{ margin: '8px 0 0', fontSize: '0.85rem' }}>{campaign.title}</p>
      </div>
      <h3 style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>Objetivos</h3>
      <ul className="quest-list">
        {campaign.objectives.map((o) => (
          <li key={o.id} className={o.done ? 'quest-list__done' : ''}>
            {o.done ? '✓' : '○'} {o.text}
          </li>
        ))}
      </ul>
      {Object.keys(campaign.flags).length > 0 && (
        <>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>Flags</h3>
          <div className="flags-chips">
            {Object.entries(campaign.flags).map(([k, v]) =>
              v ? (
                <span key={k} className="chip" style={{ fontSize: '0.72rem' }}>
                  {k}
                </span>
              ) : null,
            )}
          </div>
        </>
      )}
      <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: 16 }}>
        Dica offline: explore → ache o fragmento → &quot;enfrentar boss&quot;. Depois viaje à Floresta e Cripta.
      </p>
    </div>
  );
}
