import type { ItemRarity } from '../types/game';
import { RARITY_COLORS } from '../lib/lootEngine';
import { useGameStore } from '../store/gameStore';

function rarityClass(r: ItemRarity): string {
  if (r === 'common') return '';
  return `item-card--${r}`;
}

export function InventoryScreen() {
  const { game, equip } = useGameStore();
  if (!game) return <p className="screen">Nenhum save ativo.</p>;

  const sorted = [...game.inventory].sort((a, b) => {
    const order: ItemRarity[] = ['set', 'legendary', 'rare', 'magic', 'common'];
    return order.indexOf(a.rarity) - order.indexOf(b.rarity);
  });

  return (
    <div className="screen">
      <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>Inventário</h2>
      <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
        {game.inventory.length} itens — toque para equipar
      </p>
      <div className="inventory-grid">
        {sorted.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`item-card item-card--btn ${rarityClass(item.rarity)}`}
            onClick={() => equip(item.id)}
            style={{ borderColor: RARITY_COLORS[item.rarity] }}
          >
            <div className="item-card__rarity" style={{ color: RARITY_COLORS[item.rarity] }}>
              {item.rarity}
              {item.equipped ? ' · EQUIPADO' : ''}
            </div>
            <strong>{item.name}</strong>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              {item.slot} · nv.{item.level}
            </div>
            {item.affixes?.map((a) => (
              <div key={a} style={{ fontSize: '0.7rem', color: 'var(--magic)' }}>
                {a}
              </div>
            ))}
            {item.lore && (
              <p style={{ margin: '6px 0 0', fontSize: '0.72rem', fontStyle: 'italic' }}>
                {item.lore}
              </p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
