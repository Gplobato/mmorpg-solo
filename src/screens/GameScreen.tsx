import { HUD } from '../components/HUD';
import { DialogueStrip } from '../components/DialogueStrip';
import { ActionArea } from '../components/ActionArea';
import { useGameStore } from '../store/gameStore';

export function GameScreen() {
  const { game, loading, error, popDialogue, submitAction, clearLootBanner } = useGameStore();
  if (!game) return null;

  const currentLine = game.dialogueQueue[0] ?? null;
  const inCombat = game.phase === 'combat' && !!game.enemy;
  const doneCount = game.campaign.objectives.filter((o) => o.done).length;
  const totalObj = game.campaign.objectives.length;

  return (
    <div className="screen game-layout" style={{ padding: 0 }}>
      <div className="campaign-bar">
        <span>
          Ato {game.campaign.act}/{3}
        </span>
        <span className="campaign-bar__name">{game.campaign.actName}</span>
        <span>
          {doneCount}/{totalObj} objetivos
        </span>
      </div>
      <HUD
        character={game.character}
        zone={game.zone}
        location={game.location}
        phase={game.phase}
        tokens={game.sessionTokens}
      />
      {game.enemy && (
        <div className="panel enemy-panel">
          {game.enemy.tier === 'boss' ? '👑' : game.enemy.tier === 'elite' ? '💀' : '⚠️'}{' '}
          {game.enemy.name} — HP {game.enemy.hp}/{game.enemy.maxHp}
        </div>
      )}
      {game.lastLootDrop && game.lastLootDrop.length > 0 && (
        <div className="loot-banner">
          <strong>Loot!</strong>{' '}
          {game.lastLootDrop.map((i) => `${i.name} [${i.rarity}]`).join(' · ')}
          <button type="button" className="loot-banner__ok" onClick={clearLootBanner}>
            OK
          </button>
        </div>
      )}
      <DialogueStrip line={currentLine} hero={game.character} onNext={popDialogue} />
      {error && <div className="error-banner">{error}</div>}
      <ActionArea
        onSubmit={submitAction}
        loading={loading}
        inCombat={inCombat}
        act={game.campaign.act}
      />
    </div>
  );
}
