import { getLevelById, INITIAL_VITALS } from '../game/constants';
import { Button } from './ui/Button';
import './HUD.css';

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function getToneClass(value) {
  if (value <= 25) return 'critical';
  if (value <= 50) return 'warning';
  return 'normal';
}

export function HUD({
  levelId = 'sector-01',
  oxygen = INITIAL_VITALS.oxygen,
  oxygenSeconds,
  health = INITIAL_VITALS.health,
  battery = INITIAL_VITALS.battery,
  inventoryCount = 2,
  interactionPrompt = { key: 'E', label: 'Interact with Emergency Airlock' },
  isPaused = false,
  onTogglePause,
  onOpenInventory,
  onExitToMenu,
}) {
  const level = getLevelById(levelId);
  const displaySeconds = oxygenSeconds ?? level.oxygenSeconds;
  const o2Tone = getToneClass(oxygen);
  const healthTone = getToneClass(health);
  const batteryTone = getToneClass(battery);

  return (
    <div className="oz-hud" role="region" aria-label="Gameplay HUD">
      {/* Top Row: Vitals | Level & Objective | Minimap & Pause */}
      <div className="oz-hud__top">
        {/* Left: Oxygen, Health & Flashlight Battery */}
        <div className="oz-hud__panel oz-hud__vitals">
          <div className={`oz-vital oz-vital--${o2Tone}`}>
            <div className="oz-vital__row">
              <span className="oz-vital__label">O₂ OXYGEN</span>
              <span className="oz-vital__readout">
                <strong>{Math.round(oxygen)}%</strong>
                <span className="oz-vital__timer">{formatCountdown(displaySeconds)}</span>
              </span>
            </div>
            <div className="oz-vital__track">
              <div
                className="oz-vital__fill oz-vital__fill--oxygen"
                style={{ width: `${Math.max(0, Math.min(100, oxygen))}%` }}
              />
            </div>
          </div>

          <div className={`oz-vital oz-vital--${healthTone}`}>
            <div className="oz-vital__row">
              <span className="oz-vital__label">HP HEALTH</span>
              <span className="oz-vital__readout">
                <strong>{Math.round(health)}%</strong>
              </span>
            </div>
            <div className="oz-vital__track">
              <div
                className="oz-vital__fill oz-vital__fill--health"
                style={{ width: `${Math.max(0, Math.min(100, health))}%` }}
              />
            </div>
          </div>

          <div className={`oz-vital oz-vital--${batteryTone}`}>
            <div className="oz-vital__row">
              <span className="oz-vital__label">⚡ FLASHLIGHT</span>
              <span className="oz-vital__readout">
                <strong>{Math.round(battery)}%</strong>
              </span>
            </div>
            <div className="oz-vital__track">
              <div
                className="oz-vital__fill oz-vital__fill--battery"
                style={{ width: `${Math.max(0, Math.min(100, battery))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Current Level Name & Mission Objective */}
        <div className="oz-hud__panel oz-hud__mission">
          <div className="oz-hud__mission-top">
            <span className="oz-hud__level-code">{level.code}</span>
            <span className="oz-hud__level-index">LEVEL {level.number} / 5</span>
          </div>
          <h2 className="oz-hud__level-name">{level.name}</h2>
          <p className="oz-hud__objective">
            <span className="oz-hud__objective-dot" />
            {level.objective}
          </p>
        </div>

        {/* Right: Minimap & Pause Button */}
        <div className="oz-hud__right">
          <div className="oz-hud__panel oz-hud__minimap" aria-label="Sector Minimap">
            <div className="oz-minimap__header">
              <span>MAP // {level.code}</span>
              <span className="oz-minimap__live">LIVE</span>
            </div>
            <div className="oz-minimap__screen">
              <div className="oz-minimap__grid" />
              <div className="oz-minimap__sweep" />
              {level.minimap.markers.map((marker) => (
                <div
                  key={marker.id}
                  className={`oz-minimap__marker oz-minimap__marker--${marker.type}`}
                  style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                  title={marker.label}
                >
                  <span className="oz-minimap__marker-label">{marker.label}</span>
                </div>
              ))}
              <div
                className="oz-minimap__player"
                style={{
                  left: `${level.minimap.player.x}%`,
                  top: `${level.minimap.player.y}%`,
                }}
                title="Player Position"
              />
            </div>
          </div>

          <button
            type="button"
            className="oz-hud__pause-btn"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
          >
            <span className="oz-hud__pause-icon">{isPaused ? '▶' : '❚❚'}</span>
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Row: Inventory Icon & Interaction Prompt */}
      <div className="oz-hud__bottom">
        <button
          type="button"
          className="oz-hud__panel oz-hud__inventory"
          onClick={onOpenInventory}
          aria-label="Open Inventory"
        >
          <span className="oz-inventory__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M5 7h14l1 12H4L5 7z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
              <line x1="9" y1="12" x2="15" y2="12" />
            </svg>
          </span>
          <span className="oz-inventory__meta">
            <span className="oz-inventory__label">INVENTORY</span>
            <span className="oz-inventory__hint">[I] · {inventoryCount} Items</span>
          </span>
          {inventoryCount > 0 && (
            <span className="oz-inventory__badge">{inventoryCount}</span>
          )}
        </button>

        {interactionPrompt && (
          <div className="oz-hud__prompt" role="status">
            <kbd className="oz-hud__prompt-key">{interactionPrompt.key}</kbd>
            <span className="oz-hud__prompt-text">{interactionPrompt.label}</span>
          </div>
        )}
      </div>

      {/* Pause Overlay */}
      {isPaused && (
        <div className="oz-hud__pause-overlay">
          <div className="oz-hud__pause-card">
            <span className="oz-hud__level-code">{level.code} // {level.name}</span>
            <h2>SYSTEM PAUSED</h2>
            <div className="oz-hud__pause-actions">
              <Button onClick={onTogglePause}>Resume</Button>
              <Button variant="secondary" onClick={onExitToMenu}>
                Main Menu
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
