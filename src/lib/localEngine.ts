import type { Enemy, GameState, TurnResponse } from '../types/game';
import { ACTS } from './campaign';
import { rollDrops, generateItem } from './lootEngine';
import { uid } from './gameEngine';

function dmgPhysical(state: GameState): number {
  const c = state.character;
  return Math.floor(10 + c.stats.str * 2 + c.level + Math.random() * 4);
}

function dmgMagic(state: GameState): number {
  const c = state.character;
  const cost = 8;
  if (c.mana < cost) return 0;
  return Math.floor(12 + c.stats.int * 2.5 + c.level);
}

function spawnEnemy(state: GameState, tier: Enemy['tier'] = 'normal'): Enemy {
  const lv = state.character.level;
  const names: Record<string, string[]> = {
    normal: ['Rato de Runas', 'Esqueleto Quebrado', 'Sombra Menor'],
    elite: ['Wispmother', 'Cavaleiro Umbral', 'Predador de Cinzas'],
    boss: [
      'Guardião das Ruínas',
      'Matriarca das Sombras',
      'Rei de Aether Corrompido',
    ],
  };
  const pool = names[tier];
  const mult = tier === 'boss' ? 2.2 : tier === 'elite' ? 1.4 : 1;
  const maxHp = Math.floor((35 + lv * 12) * mult);
  return {
    id: uid(),
    name: pool[Math.floor(Math.random() * pool.length)],
    hp: maxHp,
    maxHp,
    tier,
  };
}

function bossForAct(act: number): Enemy {
  const b = ACTS.find((a) => a.act === act);
  const maxHp = 80 + act * 45;
  return {
    id: uid(),
    name: b?.boss ?? 'Boss',
    hp: maxHp,
    maxHp,
    tier: 'boss',
  };
}

export function localTurn(state: GameState, action: string): TurnResponse {
  const a = action.toLowerCase().trim();
  const c = state.character;
  const camp = state.campaign;

  if (/descans|santuário|rest/.test(a)) {
    return {
      dialogues: [
        {
          speakerId: 'narrator',
          speakerName: 'Narrador',
          text: 'Você descansa. Vida e mana se recompõem.',
        },
      ],
      hp: Math.min(c.maxHp, c.hp + Math.floor(c.maxHp * 0.6)),
      mana: Math.min(c.maxMana, c.mana + Math.floor(c.maxMana * 0.7)),
      phase: 'rest',
      enemy: null,
    };
  }

  if (/atac|golpe|fight|hit/.test(a) && state.enemy) {
    const dmg = /magia|spell|feitiço/.test(a) ? dmgMagic(state) : dmgPhysical(state);
    if (/magia/.test(a) && dmg === 0) {
      return {
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: 'Narrador',
            text: 'Mana insuficiente. Use ataque físico ou descanse.',
          },
        ],
      };
    }
    const manaAfter = /magia/.test(a) ? Math.max(0, c.mana - 8) : c.mana;
    const enemyHp = Math.max(0, state.enemy.hp - dmg);
    if (enemyHp <= 0) {
      const loot = rollDrops(c, state.enemy);
      const xp = state.enemy.tier === 'boss' ? 90 : state.enemy.tier === 'elite' ? 45 : 22;
      const complete: string[] = [];
      const flags: Record<string, boolean> = {};

      if (state.enemy.tier === 'boss') {
        if (camp.act === 1) complete.push('obj_guardian', 'obj_explore', 'obj_shard');
        if (camp.act === 2) complete.push('obj_matriarch', 'obj_trail', 'obj_wisp');
        if (camp.act === 3) complete.push('obj_king', 'obj_crypt', 'obj_relic');
        flags[`act${camp.act}_boss_slain`] = true;
      }

      return {
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: 'Narrador',
            text: `${state.enemy.name} cai! O loot irradia poder.`,
          },
        ],
        enemy: null,
        phase: 'loot',
        loot,
        xpGain: xp + c.level * 4,
        mana: manaAfter,
        completeObjectiveIds: complete,
        setFlags: flags,
      };
    }
    const enemyDmg = Math.floor(
      (5 + state.enemy.maxHp * 0.06) * (1 - c.stats.dex * 0.02),
    );
    return {
      dialogues: [
        {
          speakerId: 'narrator',
          speakerName: 'Narrador',
          text: `Você causa ${dmg}. ${state.enemy.name} revida (${enemyDmg}). HP inimigo: ${enemyHp}.`,
        },
      ],
      hp: Math.max(0, c.hp - enemyDmg),
      mana: manaAfter,
      enemy: { ...state.enemy, hp: enemyHp },
      phase: 'combat',
    };
  }

  if (/explor|investig|olhar|buscar|vasculh/.test(a)) {
    if (!camp.flags.shard_found && camp.act === 1 && Math.random() < 0.4) {
      return {
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: 'Narrador',
            text: 'Sob os escombros: o Fragmento da Coroa! Ele pulsa em sua mão.',
          },
        ],
        loot: [generateItem(c.level, 'rare')],
        setFlags: { shard_found: true },
        completeObjectiveIds: ['obj_explore', 'obj_shard'],
        xpGain: 20,
      };
    }
    if (Math.random() < 0.38) {
      const tier = Math.random() < 0.15 ? 'elite' : 'normal';
      return {
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: 'Narrador',
            text: `Hostil à vista! ${tier === 'elite' ? 'Um elite' : 'Inimigos'} bloqueiam o caminho.`,
          },
        ],
        enemy: spawnEnemy(state, tier),
        phase: 'combat',
      };
    }
    if (Math.random() < 0.2) {
      return {
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: 'Narrador',
            text: 'Um baú enferrujado! Dentro, tesouro.',
          },
        ],
        loot: [generateItem(c.level, Math.random() < 0.6 ? 'magic' : 'common')],
        phase: 'loot',
        xpGain: 10,
      };
    }
    return {
      dialogues: [
        {
          speakerId: 'narrator',
          speakerName: 'Narrador',
          text: `${state.location}: runas, vento seco, nenhuma ameaça imediata.`,
        },
      ],
      completeObjectiveIds: camp.act === 1 && !camp.objectives[0]?.done ? ['obj_explore'] : [],
      setFlags: { explored: true },
      xpGain: 8,
    };
  }

  if (/falar|npc|convers|arquiv|lyra/.test(a)) {
    if (camp.act === 1 || /arquiv/.test(a)) {
      return {
        dialogues: [
          {
            speakerId: 'npc_archivist',
            speakerName: 'Espectro do Arquivista',
            text: 'A coroa partiu quando o Rei bebeu do Poço Umbral. Recupere os fragmentos, mortal.',
          },
        ],
        phase: 'dialogue',
        xpGain: 5,
      };
    }
    if (camp.act >= 2 || /lyra/.test(a)) {
      return {
        dialogues: [
          {
            speakerId: 'npc_lyra',
            speakerName: 'Caçadora Lyra',
            text: 'A Matriarca corrompe a floresta. Mate-a e a trilha se abrirá.',
          },
        ],
        phase: 'dialogue',
      };
    }
  }

  if (/boss|guardião|matriarca|rei corromp/.test(a)) {
    return {
      dialogues: [
        {
          speakerId: 'narrator',
          speakerName: 'Narrador',
          text: 'O boss emerge! Combate épico!',
        },
      ],
      enemy: bossForAct(camp.act),
      phase: 'combat',
    };
  }

  if (/ir |floresta|cripta|viaj|entrar/.test(a)) {
    if (/floresta/.test(a) && camp.act < 2) {
      return {
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: 'Narrador',
            text: 'Complete o Ato 1 (derrote o Guardião) antes da Floresta.',
          },
        ],
      };
    }
    if (/cripta/.test(a) && camp.act < 3) {
      return {
        dialogues: [
          {
            speakerId: 'narrator',
            speakerName: 'Narrador',
            text: 'A Cripta só abre após o Ato 2.',
          },
        ],
      };
    }
    const zone = /floresta/.test(a)
      ? 'Floresta Umbral'
      : /cripta/.test(a)
        ? 'Cripta dos Reis'
        : 'Ruínas de Vael';
    const loc =
      zone === 'Floresta Umbral'
        ? 'Trilha das Lanternas'
        : zone === 'Cripta dos Reis'
          ? 'Salão dos Sarcófagos'
          : 'Galeria dos Reis';
    return {
      dialogues: [
        {
          speakerId: 'narrator',
          speakerName: 'Narrador',
          text: `Você viaja para ${zone} — ${loc}.`,
        },
      ],
      zone,
      location: loc,
      phase: 'explore',
      enemy: null,
    };
  }

  if (/invent|equip/.test(a)) {
    return {
      dialogues: [
        {
          speakerId: 'narrator',
          speakerName: 'Narrador',
          text: 'Abra Inventário no menu. Toque num item para equipar.',
        },
      ],
    };
  }

  return {
    dialogues: [
      {
        speakerId: 'narrator',
        speakerName: 'Narrador',
        text: `Você: "${action}". Sugestões: explorar, falar, viajar, atacar (combate), descansar, enfrentar boss.`,
      },
    ],
  };
}
