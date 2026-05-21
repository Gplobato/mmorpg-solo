import { useState } from 'react';

interface ActionAreaProps {
  onSubmit: (action: string) => void;
  loading: boolean;
  inCombat: boolean;
  act: number;
}

const EXPLORE = [
  'Explorar área',
  'Investigar',
  'Falar com NPC',
  'Descansar',
  'Viajar Floresta',
  'Viajar Cripta',
];

const COMBAT = ['Atacar', 'Magia', 'Defender', 'Fugir'];

export function ActionArea({ onSubmit, loading, inCombat, act }: ActionAreaProps) {
  const [text, setText] = useState('');
  const chips = inCombat
    ? COMBAT
    : [...EXPLORE, act <= 3 ? 'Enfrentar boss' : ''];

  const send = (action: string) => {
    if (loading || !action.trim()) return;
    onSubmit(action.trim());
    setText('');
  };

  return (
    <div className="action-area">
      <div className="action-chips">
        {chips.filter(Boolean).map((c) => (
          <button key={c} type="button" className="chip" onClick={() => send(c)} disabled={loading}>
            {c}
          </button>
        ))}
      </div>
      <div className="action-row">
        <input
          type="text"
          placeholder="Sua ação..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(text)}
          disabled={loading}
          enterKeyHint="send"
        />
        <button type="button" className="btn btn--sm" onClick={() => send(text)} disabled={loading}>
          {loading ? <span className="loading-dot">...</span> : 'Ir'}
        </button>
      </div>
    </div>
  );
}
