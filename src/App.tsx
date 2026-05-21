import { BottomNav } from './components/BottomNav';
import { TitleScreen } from './screens/TitleScreen';
import { CreateScreen } from './screens/CreateScreen';
import { GameScreen } from './screens/GameScreen';
import { StatsScreen } from './screens/StatsScreen';
import { InventoryScreen } from './screens/InventoryScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { PromptsScreen } from './screens/PromptsScreen';
import { QuestsScreen } from './screens/QuestsScreen';
import { useGameStore } from './store/gameStore';

const NAV_SCREENS = new Set([
  'game',
  'stats',
  'inventory',
  'prompts',
  'settings',
  'quests',
]);

export default function App() {
  const { screen, setScreen, game } = useGameStore();
  const showNav = NAV_SCREENS.has(screen);
  const appClass = showNav ? 'app' : 'app app--no-nav';

  let content;
  switch (screen) {
    case 'title':
      content = <TitleScreen />;
      break;
    case 'create':
      content = <CreateScreen />;
      break;
    case 'game':
      content = game ? <GameScreen /> : <TitleScreen />;
      break;
    case 'stats':
      content = <StatsScreen />;
      break;
    case 'inventory':
      content = <InventoryScreen />;
      break;
    case 'quests':
      content = <QuestsScreen />;
      break;
    case 'settings':
      content = <SettingsScreen />;
      break;
    case 'prompts':
      content = <PromptsScreen />;
      break;
    default:
      content = <TitleScreen />;
  }

  return (
    <>
      <main className={appClass}>
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {content}
        </div>
      </main>
      {showNav && (
        <BottomNav screen={screen} onNavigate={setScreen} hasGame={!!game} />
      )}
    </>
  );
}
