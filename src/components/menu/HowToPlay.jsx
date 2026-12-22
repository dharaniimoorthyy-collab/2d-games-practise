import { Button } from '../ui/Button';

const CONTROLS = [
  { key: 'WASD / Arrows', action: 'Move through facility corridors' },
  { key: 'Shift', action: 'Sprint (increases O₂ consumption)' },
  { key: 'E', action: 'Interact with airlocks, tanks & terminals' },
  { key: 'Esc / P', action: 'Pause system & open tactical menu' },
];

const TIPS = [
  'Monitor your Oxygen gauge constantly. Emergency canisters restore 30% O₂.',
  'Restore auxiliary Power Cells to unlock sealed bulkhead doors.',
  'Plan your route between O₂ refill stations before entering dark sectors.',
];

export function HowToPlay({ onBack }) {
  return (
    <section className="oz-subpanel" aria-label="How to Play">
      <div className="oz-subpanel__header">
        <div>
          <span className="oz-subpanel__eyebrow">FIELD MANUAL // SURVIVAL</span>
          <h2 className="oz-subpanel__title">How to Play</h2>
        </div>
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
      </div>

      <div className="oz-howto-grid">
        <div className="oz-info-block">
          <h3 className="oz-info-block__title">Controls</h3>
          <ul className="oz-controls-list">
            {CONTROLS.map((item) => (
              <li key={item.key} className="oz-controls-list__item">
                <kbd className="oz-kbd">{item.key}</kbd>
                <span>{item.action}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="oz-info-block">
          <h3 className="oz-info-block__title">Survival Protocol</h3>
          <ul className="oz-tips-list">
            {TIPS.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
