import type { GameCharacter } from '../types/game';

interface HUDProps {
  character: GameCharacter;
  zone: string;
  location: string;
  phase: string;
  tokens?: { input: number; output: number };
}

export function HUD({ character, zone, location, phase, tokens }: HUDProps) {
  const c = character;
  const hpPct = Math.round((c.hp / c.maxHp) * 100);
  const manaPct = Math.round((c.mana / c.maxMana) * 100);
  const xpPct = Math.round((c.xp / c.xpToNext) * 100);

  return (
    <div className="hud panel">
      <div className="hud__name">
        {c.portraitEmoji} {c.name} — Nv.{c.level} {c.className}
      </div>
      <div>
        HP {c.hp}/{c.maxHp}
        <div className="bar">
          <div className="bar__fill bar__fill--hp" style={{ width: `${hpPct}%` }} />
        </div>
      </div>
      <div>
        MP {c.mana}/{c.maxMana}
        <div className="bar">
          <div className="bar__fill bar__fill--mana" style={{ width: `${manaPct}%` }} />
        </div>
      </div>
      <div style={{ gridColumn: '1 / -1' }}>
        XP {c.xp}/{c.xpToNext}
        {c.statPoints > 0 && (
          <span style={{ color: 'var(--accent)', marginLeft: 8 }}>
            (+{c.statPoints} pts)
          </span>
        )}
        <div className="bar">
          <div className="bar__fill bar__fill--xp" style={{ width: `${xpPct}%` }} />
        </div>
      </div>
      <div className="location-tag" style={{ gridColumn: '1 / -1' }}>
        {zone} › {location} · {phase}
        {tokens && (tokens.input > 0 || tokens.output > 0) && (
          <span style={{ display: 'block', marginTop: 4, fontSize: '0.7rem' }}>
            Tokens: {tokens.input} in / {tokens.output} out
          </span>
        )}
      </div>
    </div>
  );
}
