import { Button } from '../ui/Button';

const SECTORS = [
  {
    id: 'sector-01',
    code: 'SEC-01',
    name: 'Airlock Breach',
    difficulty: 'STANDARD',
    o2Rate: '1.0x',
    unlocked: true,
    description: 'Primary docking bay. Hull integrity compromised.',
  },
  {
    id: 'sector-02',
    code: 'SEC-02',
    name: 'Hydroponics Bay',
    difficulty: 'ELEVATED',
    o2Rate: '1.3x',
    unlocked: true,
    description: 'Overgrown bio-domes with failing scrubbers.',
  },
  {
    id: 'sector-03',
    code: 'SEC-03',
    name: 'Cryo Core',
    difficulty: 'SEVERE',
    o2Rate: '1.6x',
    unlocked: false,
    description: 'Sub-zero containment. Power surges detected.',
  },
  {
    id: 'sector-04',
    code: 'SEC-04',
    name: 'Reactor Deck',
    difficulty: 'CRITICAL',
    o2Rate: '2.0x',
    unlocked: false,
    description: 'Emergency extraction terminal ahead.',
  },
];

export function LevelSelect({ selectedLevel, onSelectLevel, onLaunch, onBack }) {
  return (
    <section className="oz-subpanel" aria-label="Level Selection">
      <div className="oz-subpanel__header">
        <div>
          <span className="oz-subpanel__eyebrow">FACILITY MAP // G0154</span>
          <h2 className="oz-subpanel__title">Level Selection</h2>
        </div>
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
      </div>

      <div className="oz-level-grid">
        {SECTORS.map((sector) => {
          const isSelected = selectedLevel === sector.id;
          return (
            <button
              key={sector.id}
              type="button"
              disabled={!sector.unlocked}
              onClick={() => onSelectLevel(sector.id)}
              className={`oz-level-card ${isSelected ? 'oz-level-card--active' : ''}`}
            >
              <div className="oz-level-card__top">
                <span className="oz-level-card__code">{sector.code}</span>
                <span className="oz-level-card__badge">
                  {sector.unlocked ? sector.difficulty : 'LOCKED'}
                </span>
              </div>
              <h3 className="oz-level-card__name">{sector.name}</h3>
              <p className="oz-level-card__desc">{sector.description}</p>
              <div className="oz-level-card__meta">
                <span>O₂ Drain: {sector.o2Rate}</span>
                {isSelected && <span className="oz-level-card__selected">SELECTED</span>}
              </div>
            </button>
          );
        })}
      </div>

      <div className="oz-subpanel__footer">
        <Button onClick={() => onLaunch(selectedLevel)}>Deploy to Sector</Button>
      </div>
    </section>
  );
}
