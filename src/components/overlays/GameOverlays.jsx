import { GAME_STATES, getLevelById, LEVELS } from '../../game/constants';
import { SettingsPanel } from '../menu/SettingsPanel';
import { Button } from '../ui/Button';
import './GameOverlays.css';

export function GameOverlays({
  gameState,
  levelId,
  gameOverReason = 'O₂ DEPLETED',
  settings,
  onUpdateSettings,
  onResume,
  onOpenSettings,
  onCloseSettings,
  onRequestRestart,
  onConfirmRestart,
  onCancelRestart,
  onNextLevel,
  onExitToMenu,
  onPreviewGameOver,
  onPreviewComplete,
}) {
  if (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.MENU) {
    return null;
  }

  const level = getLevelById(levelId);
  const hasNextLevel = level.number < LEVELS.length;

  return (
    <div className="oz-overlay" role="dialog" aria-modal="true">
      {/* PAUSE MENU */}
      {gameState === GAME_STATES.PAUSED && (
        <div className="oz-modal oz-modal--pause">
          <span className="oz-modal__eyebrow">
            {level.code} // LEVEL {level.number} OF 5
          </span>
          <h2 className="oz-modal__title">System Paused</h2>
          <p className="oz-modal__subtitle">{level.name} — Press Resume to continue.</p>

          <div className="oz-modal__menu">
            <Button onClick={onResume}>Resume</Button>
            <Button variant="secondary" onClick={onRequestRestart}>
              Restart Level
            </Button>
            <Button variant="secondary" onClick={onOpenSettings}>
              Settings
            </Button>
            <Button variant="secondary" onClick={onExitToMenu}>
              Main Menu
            </Button>
          </div>

          <div className="oz-modal__preview-bar">
            <button type="button" className="oz-mini-link" onClick={onPreviewGameOver}>
              Preview Game Over
            </button>
            <button type="button" className="oz-mini-link" onClick={onPreviewComplete}>
              Preview Complete
            </button>
          </div>
        </div>
      )}

      {/* IN-GAME SETTINGS */}
      {gameState === GAME_STATES.SETTINGS && (
        <div className="oz-overlay__panel-wrap">
          <SettingsPanel
            settings={settings}
            onUpdateSettings={onUpdateSettings}
            onBack={onCloseSettings}
          />
        </div>
      )}

      {/* RESTART CONFIRMATION / TRANSITION SCREEN */}
      {gameState === GAME_STATES.RESTARTING && (
        <div className="oz-modal oz-modal--warning">
          <span className="oz-modal__eyebrow">SYSTEM RESET // {level.code}</span>
          <h2 className="oz-modal__title">Restart Level?</h2>
          <p className="oz-modal__subtitle">
            All unsaved progress in <strong>{level.name}</strong> will be reset and oxygen tanks restored.
          </p>

          <div className="oz-modal__actions">
            <Button onClick={onConfirmRestart}>Confirm Restart</Button>
            <Button variant="secondary" onClick={onCancelRestart}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* GAME OVER SCREEN */}
      {gameState === GAME_STATES.GAME_OVER && (
        <div className="oz-modal oz-modal--danger">
          <span className="oz-modal__eyebrow">CRITICAL FAILURE // {gameOverReason}</span>
          <h2 className="oz-modal__title">Game Over</h2>
          <p className="oz-modal__subtitle">
            Life support failed in <strong>{level.name}</strong>.
          </p>

          <div className="oz-modal__stats">
            <div className="oz-stat-box">
              <span className="oz-stat-box__label">SECTOR</span>
              <span className="oz-stat-box__value">{level.code}</span>
            </div>
            <div className="oz-stat-box">
              <span className="oz-stat-box__label">DIFFICULTY</span>
              <span className="oz-stat-box__value">{settings.difficulty}</span>
            </div>
            <div className="oz-stat-box">
              <span className="oz-stat-box__label">O₂ LEFT</span>
              <span className="oz-stat-box__value oz-stat-box__value--danger">0%</span>
            </div>
          </div>

          <div className="oz-modal__actions">
            <Button onClick={onConfirmRestart}>Restart Level</Button>
            <Button variant="secondary" onClick={onExitToMenu}>
              Main Menu
            </Button>
          </div>
        </div>
      )}

      {/* LEVEL COMPLETION / VICTORY SCREEN */}
      {gameState === GAME_STATES.LEVEL_COMPLETE && (
        <div className="oz-modal oz-modal--success">
          <span className="oz-modal__eyebrow">
            {hasNextLevel ? `${level.code} // OBJECTIVE VERIFIED` : 'SHUTTLE LAUNCHED // STATION G0154 ESCAPED'}
          </span>
          <h2 className="oz-modal__title">{hasNextLevel ? 'Level Complete' : 'Victory!'}</h2>
          <p className="oz-modal__subtitle">
            {hasNextLevel ? (
              <>
                <strong>{level.name}</strong> secured. Pressure stabilized.
              </>
            ) : (
              <>
                You survived the <strong>Reactor Core</strong> meltdown and escaped Station G0154 aboard the evacuation shuttle!
              </>
            )}
          </p>

          <div className="oz-modal__stats">
            <div className="oz-stat-box">
              <span className="oz-stat-box__label">SECTOR</span>
              <span className="oz-stat-box__value">{level.code}</span>
            </div>
            <div className="oz-stat-box">
              <span className="oz-stat-box__label">O₂ REMAINING</span>
              <span className="oz-stat-box__value oz-stat-box__value--cyan">64%</span>
            </div>
            <div className="oz-stat-box">
              <span className="oz-stat-box__label">DIFFICULTY</span>
              <span className="oz-stat-box__value">{settings.difficulty}</span>
            </div>
          </div>

          <div className="oz-modal__actions">
            {hasNextLevel && (
              <Button onClick={onNextLevel}>Next Level</Button>
            )}
            <Button variant="secondary" onClick={onConfirmRestart}>
              Restart Level
            </Button>
            <Button variant="secondary" onClick={onExitToMenu}>
              Main Menu
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
