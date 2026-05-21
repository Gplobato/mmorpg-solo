import type { DialogueLine, GameCharacter } from '../types/game';

interface DialogueStripProps {
  line: DialogueLine | null;
  hero: GameCharacter;
  onNext: () => void;
}

const NPC_EMOJI: Record<string, string> = {
  narrator: '📜',
  npc_merchant: '👤',
};

export function DialogueStrip({ line, hero, onNext }: DialogueStripProps) {
  if (!line) {
    return (
      <div className="dialogue-strip">
        <div className="dialogue-strip__portrait">{hero.portraitEmoji}</div>
        <div className="dialogue-strip__body">
          <div className="dialogue-strip__name">{hero.name}</div>
          <div className="dialogue-strip__text" style={{ color: 'var(--text-dim)' }}>
            ...
          </div>
        </div>
      </div>
    );
  }

  const isHero = line.speakerId === hero.id;
  const emoji = isHero
    ? hero.portraitEmoji
    : (NPC_EMOJI[line.speakerId] ?? '💬');

  return (
    <button
      type="button"
      className="dialogue-strip"
      onClick={onNext}
      style={{
        cursor: 'pointer',
        textAlign: 'left',
        width: '100%',
      }}
    >
      <div className="dialogue-strip__portrait">{emoji}</div>
      <div className="dialogue-strip__body">
        <div className="dialogue-strip__name">{line.speakerName}</div>
        <div className="dialogue-strip__text">{line.text}</div>
        <span className="dialogue-strip__next" style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>
          Toque para continuar ▶
        </span>
      </div>
    </button>
  );
}
