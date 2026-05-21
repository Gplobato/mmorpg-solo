import type { Screen } from '../types/game';

interface BottomNavProps {
  screen: Screen;
  onNavigate: (s: Screen) => void;
  hasGame: boolean;
}

const ITEMS: { id: Screen; icon: string; label: string; needsGame?: boolean }[] = [
  { id: 'game', icon: '⚔️', label: 'Jogo', needsGame: true },
  { id: 'quests', icon: '📜', label: 'Missões', needsGame: true },
  { id: 'stats', icon: '📊', label: 'Stats', needsGame: true },
  { id: 'inventory', icon: '🎒', label: 'Itens', needsGame: true },
  { id: 'prompts', icon: '📝', label: 'Prompts' },
  { id: 'settings', icon: '⚙️', label: 'Config' },
];

export function BottomNav({ screen, onNavigate, hasGame }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Menu principal">
      {ITEMS.map((item) => {
        if (item.needsGame && !hasGame) return null;
        return (
          <button
            key={item.id}
            type="button"
            className={screen === item.id ? 'active' : ''}
            onClick={() => onNavigate(item.id)}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
