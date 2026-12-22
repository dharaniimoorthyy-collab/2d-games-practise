import { LEVELS } from '../../game/constants';
import { Button } from '../ui/Button';

function SectorThumbnail({ number, unlocked }) {
  const accent = unlocked ? '#38bdf8' : '#475569';
  const secondary = unlocked ? '#06b6d4' : '#334155';

  return (
    <div className="oz-level-thumb" aria-hidden="true">
      <svg viewBox="0 0 280 110" className="oz-level-thumb__svg" preserveAspectRatio="xMidYMid slice">
        <rect width="280" height="110" fill="#040811" />
        {/* Perspective floor grid */}
        <g stroke={accent} strokeOpacity="0.18" strokeWidth="1">
          <line x1="0" y1="88" x2="280" y2="88" />
          <line x1="0" y1="100" x2="280" y2="100" />
          <line x1="140" y1="55" x2="0" y2="110" />
          <line x1="140" y1="55" x2="280" y2="110" />
        </g>

        {number === 1 && (
          <g stroke={accent} fill="none" strokeWidth="1.5">
            <rect x="92" y="18" width="96" height="68" fill="rgba(6,182,212,0.08)" />
            <line x1="140" y1="18" x2="140" y2="86" />
            <circle cx="140" cy="52" r="14" strokeDasharray="5 3" />
          </g>
        )}

        {number === 2 && (
          <g stroke={secondary} fill="none" strokeWidth="1.5">
            <path d="M55,86 Q140,8 225,86" fill="rgba(6,182,212,0.07)" />
            <path d="M88,86 Q140,28 192,86" />
            <line x1="140" y1="24" x2="140" y2="86" />
          </g>
        )}

        {number === 3 && (
          <g stroke={accent} fill="none" strokeWidth="1.4">
            <polygon points="140,14 176,52 140,90 104,52" fill="rgba(56,189,248,0.08)" />
            <line x1="70" y1="52" x2="210" y2="52" strokeOpacity="0.4" />
            <circle cx="140" cy="52" r="8" fill={accent} fillOpacity="0.35" />
          </g>
        )}

        {number === 4 && (
          <g stroke={accent} fill="none" strokeWidth="1.6">
            <circle cx="140" cy="54" r="30" strokeOpacity="0.5" />
            <circle cx="140" cy="54" r="18" strokeDasharray="7 4" />
            <rect x="134" y="18" width="12" height="72" strokeOpacity="0.3" />
          </g>
        )}

        {number === 5 && (
          <g stroke={accent} fill="none" strokeWidth="1.5">
            <polygon points="140,16 178,76 102,76" fill="rgba(56,189,248,0.1)" />
            <line x1="140" y1="16" x2="140" y2="90" strokeDasharray="4 4" />
            <line x1="78" y1="84" x2="202" y2="84" strokeOpacity="0.5" />
          </g>
        )}

        {!unlocked && (
          <rect width="280" height="110" fill="rgba(4, 7, 13, 0.62)" />
        )}
      </svg>

      {!unlocked && (
        <div className="oz-level-thumb__lock">
          <span>🔒 LOCKED</span>
        </div>
      )}
    </div>
  );
}

export function LevelSelect({
  selectedLevel,
  unlockedLevels = ['sector-01'],
  onSelectLevel,
  onLaunch,
  onBack,
}) {
  const isSelectedUnlocked = unlockedLevels.includes(selectedLevel);
  const unlockedCount = unlockedLevels.length;

  return (
    <section className="oz-subpanel oz-subpanel--wide" aria-label="Level Selection">
      <div className="oz-subpanel__header">
        <div>
          <span className="oz-subpanel__eyebrow">
            FACILITY MAP // {unlockedCount} OF {LEVELS.length} SECTORS UNLOCKED
          </span>
          <h2 className="oz-subpanel__title">Level Selection</h2>
        </div>
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
      </div>

      {/* Cinematic Story Intro */}
      <div className="oz-story-intro" role="note" aria-label="Mission Story Intro">
        <div className="oz-story-intro__tag">
          <span className="oz-story-intro__dot" />
          INCOMING TRANSMISSION // STATION G0154
        </div>
        <p className="oz-story-intro__text">
          A hull breach has crippled Research Facility <strong>G0154</strong>. Emergency
          bulkheads are sealed, power is failing, and your suit carries only{' '}
          <span className="oz-story-intro__accent">limited oxygen</span>. Fight through
          each damaged sector, restore life support, and reach the Extraction Hangar
          before the air runs out.
        </p>
      </div>

      {/* All 5 Levels */}
      <div className="oz-level-grid oz-level-grid--five">
        {LEVELS.map((sector) => {
          const unlocked = unlockedLevels.includes(sector.id);
          const isSelected = selectedLevel === sector.id && unlocked;

          return (
            <button
              key={sector.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectLevel(sector.id)}
              className={`oz-level-card ${isSelected ? 'oz-level-card--active' : ''} ${!unlocked ? 'oz-level-card--locked' : ''}`}
            >
              <SectorThumbnail number={sector.number} unlocked={unlocked} />

              <div className="oz-level-card__body">
                <div className="oz-level-card__top">
                  <span className="oz-level-card__code">{sector.code}</span>
                  <span className={`oz-level-card__badge oz-level-card__badge--${sector.difficulty.toLowerCase()}`}>
                    {unlocked ? sector.difficulty : 'LOCKED'}
                  </span>
                </div>
                <h3 className="oz-level-card__name">{sector.name}</h3>
                <p className="oz-level-card__desc">{sector.description}</p>
                <div className="oz-level-card__meta">
                  <span>O₂ Drain: {sector.o2Rate}</span>
                  {isSelected ? (
                    <span className="oz-level-card__selected">SELECTED</span>
                  ) : (
                    !unlocked && <span>Complete SEC-0{sector.number - 1}</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="oz-subpanel__footer">
        <Button
          disabled={!isSelectedUnlocked}
          onClick={() => onLaunch(selectedLevel)}
        >
          Deploy to Sector
        </Button>
      </div>
    </section>
  );
}
