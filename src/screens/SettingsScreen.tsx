import { useGameStore } from '../store/gameStore';

const MODEL_PRESETS = [
  { label: 'Gemini 2 Flash', value: 'google/gemini-2.0-flash-001' },
  { label: 'Gemini 2.5 Flash', value: 'google/gemini-2.5-flash-preview' },
  { label: 'Claude Sonnet', value: 'anthropic/claude-sonnet-4' },
  { label: 'GPT-4o mini', value: 'openai/gpt-4o-mini' },
  { label: 'DeepSeek V3', value: 'deepseek/deepseek-chat' },
];

export function SettingsScreen() {
  const { api, setApi, testApi, apiTestStatus, error } = useGameStore();

  return (
    <div className="screen">
      <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>API Nano GPT</h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
        Sem chave: campanha completa em <strong>modo offline</strong>. Com chave: narrativa IA.
      </p>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <input
          type="checkbox"
          checked={api.useAi}
          onChange={(e) => setApi({ useAi: e.target.checked })}
          style={{ width: 22, height: 22 }}
        />
        Usar IA quando houver API key
      </label>

      <div className="field">
        <label>API Key (fica só neste aparelho)</label>
        <input
          type="password"
          value={api.apiKey}
          onChange={(e) => setApi({ apiKey: e.target.value })}
          placeholder="Cole sua chave Nano GPT"
          autoComplete="off"
        />
      </div>

      <div className="field">
        <label>Base URL</label>
        <input value={api.baseUrl} onChange={(e) => setApi({ baseUrl: e.target.value })} />
      </div>

      <div className="field">
        <label>Modelo (preset)</label>
        <select
          value={MODEL_PRESETS.some((p) => p.value === api.model) ? api.model : ''}
          onChange={(e) => e.target.value && setApi({ model: e.target.value })}
        >
          <option value="">Custom (editar abaixo)</option>
          {MODEL_PRESETS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>Modelo (texto livre)</label>
        <input value={api.model} onChange={(e) => setApi({ model: e.target.value })} />
      </div>

      <div className="field">
        <label>Provider (X-Provider, opcional)</label>
        <input
          value={api.provider}
          onChange={(e) => setApi({ provider: e.target.value })}
          placeholder="ex: openrouter"
        />
      </div>

      <div className="field">
        <label>Temperatura ({api.temperature})</label>
        <input
          type="range"
          min={0.3}
          max={1.2}
          step={0.05}
          value={api.temperature}
          onChange={(e) => setApi({ temperature: parseFloat(e.target.value) })}
        />
      </div>

      <div className="field">
        <label>Tom do narrador</label>
        <input
          value={api.narratorTone}
          onChange={(e) => setApi({ narratorTone: e.target.value })}
          placeholder="épico, sombrio..."
        />
      </div>

      <button type="button" className="btn btn--ghost" onClick={() => testApi()}>
        Testar conexão
      </button>
      {apiTestStatus && (
        <p style={{ color: 'var(--set)', fontSize: '0.9rem' }}>{apiTestStatus}</p>
      )}
      {error && <div className="error-banner" style={{ marginTop: 8 }}>{error}</div>}
      <span className="badge" style={{ marginTop: 12, display: 'inline-block' }}>
        Salvo no localStorage
      </span>
    </div>
  );
}
