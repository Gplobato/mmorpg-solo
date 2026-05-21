import { useState } from 'react';
import type { PromptBundle } from '../types/game';
import { useGameStore } from '../store/gameStore';
import { DEFAULT_PROMPTS } from '../lib/defaultPrompts';

const TABS: { key: keyof PromptBundle; label: string }[] = [
  { key: 'core', label: 'Core' },
  { key: 'campaign', label: 'Campanha' },
  { key: 'narrator', label: 'Narrador' },
  { key: 'loot', label: 'Loot' },
  { key: 'combat', label: 'Combate' },
  { key: 'map', label: 'Mapas' },
  { key: 'character', label: 'NPCs' },
];

export function PromptsScreen() {
  const { prompts, setPrompts } = useGameStore();
  const [tab, setTab] = useState<keyof PromptBundle>('core');

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(prompts, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aether-quest-prompts.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="screen">
      <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>System Prompts</h2>
      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={tab === t.key ? 'active' : ''}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="field">
        <label>{tab}</label>
        <textarea
          value={prompts[tab]}
          onChange={(e) => setPrompts({ [tab]: e.target.value })}
          rows={14}
        />
      </div>
      <button type="button" className="btn btn--ghost" onClick={() => setPrompts(DEFAULT_PROMPTS)}>
        Restaurar padrões
      </button>
      <button type="button" className="btn btn--ghost" style={{ marginTop: 8 }} onClick={exportJson}>
        Exportar JSON
      </button>
    </div>
  );
}
