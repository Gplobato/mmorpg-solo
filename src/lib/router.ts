export type PromptModule =
  | 'narrator'
  | 'loot'
  | 'combat'
  | 'map'
  | 'character'
  | 'campaign';

export function detectModules(
  action: string,
  phase: string,
): PromptModule[] {
  const a = action.toLowerCase();
  const modules: PromptModule[] = ['narrator', 'campaign'];

  if (phase === 'combat' || /atac|golpe|magia|combate|defend|fugir|skill/.test(a)) {
    modules.push('combat');
  }
  if (
    /loot|saque|pegar|item|drop|invent|equip|recolher/.test(a) ||
    phase === 'loot'
  ) {
    modules.push('loot');
  }
  if (/ir |viaj|explor|entrar|zona|mapa|floresta|cripta|ruín|santuário|descans/.test(a)) {
    modules.push('map');
  }
  if (/falar|dialog|npc|convers|lyra|arquiv|rei/.test(a) || phase === 'dialogue') {
    modules.push('character');
  }
  if (phase === 'loot') modules.push('loot');

  return [...new Set(modules)];
}
