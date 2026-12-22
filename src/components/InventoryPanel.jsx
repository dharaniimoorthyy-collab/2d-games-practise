import { useState } from 'react';
import { getItemDef } from '../game/items';
import { Button } from './ui/Button';
import './InventoryPanel.css';

export function InventoryPanel({ items = [], onUseItem, onClose }) {
  const [selectedId, setSelectedId] = useState(items[0]?.id || null);

  const activeItem =
    items.find((entry) => entry.id === selectedId) || items[0] || null;
  const activeDef = activeItem ? getItemDef(activeItem.id) : null;

  return (
    <div className="oz-inv-overlay" role="dialog" aria-modal="true" aria-label="Inventory">
      <div className="oz-inv-panel">
        <div className="oz-inv-header">
          <div>
            <span className="oz-inv-eyebrow">SUIT STORAGE // [I]</span>
            <h2 className="oz-inv-title">Inventory</h2>
          </div>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>

        <div className="oz-inv-body">
          <div className="oz-inv-grid">
            {items.length === 0 ? (
              <div className="oz-inv-empty">
                No items collected in this sector yet.
                <br />
                Press <strong>E</strong> near glowing items to pick them up.
              </div>
            ) : (
              items.map((entry) => {
                const def = getItemDef(entry.id);
                if (!def) return null;
                const isSelected = activeItem?.id === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={`oz-inv-slot ${isSelected ? 'oz-inv-slot--active' : ''}`}
                    style={{ '--item-color': def.color }}
                    onClick={() => setSelectedId(entry.id)}
                  >
                    <span className="oz-inv-slot__icon">{def.icon}</span>
                    <span className="oz-inv-slot__name">{def.name}</span>
                    <span className="oz-inv-slot__qty">x{entry.quantity}</span>
                  </button>
                );
              })
            )}
          </div>

          <aside className="oz-inv-detail">
            {activeDef && activeItem ? (
              <>
                <div
                  className="oz-inv-detail__badge"
                  style={{ color: activeDef.color, borderColor: activeDef.color }}
                >
                  {activeDef.category}
                </div>
                <div className="oz-inv-detail__head">
                  <span
                    className="oz-inv-detail__icon"
                    style={{ color: activeDef.color }}
                  >
                    {activeDef.icon}
                  </span>
                  <h3>{activeDef.name}</h3>
                </div>
                <p className="oz-inv-detail__desc">{activeDef.description}</p>
                <div className="oz-inv-detail__qty">
                  Stored Quantity: <strong>{activeItem.quantity}</strong>
                </div>
                {activeDef.usable && (
                  <Button
                    className="oz-inv-detail__use"
                    onClick={() => onUseItem(activeDef.id)}
                  >
                    {activeDef.useLabel}
                  </Button>
                )}
              </>
            ) : (
              <p className="oz-inv-detail__empty">
                Select an item to inspect its details.
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
