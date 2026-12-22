import { INITIAL_VITALS } from '../game/constants';
import { Button } from './ui/Button';
import { StatusBar } from './ui/StatusBar';
import './HUD.css';

export function HUD({ isPaused, onTogglePause, onExitToMenu }) {
  return (
    <div className="oz-hud">
      <div className="oz-hud__top">
        <div className="oz-hud__vitals">
          <StatusBar
            label="OXYGEN"
            value={INITIAL_VITALS.oxygen}
            color="var(--accent-oxygen)"
          />
          <StatusBar
            label="HEALTH"
            value={INITIAL_VITALS.health}
            color="var(--accent-danger)"
          />
          <StatusBar
            label="POWER"
            value={INITIAL_VITALS.power}
            color="var(--accent-warning)"
          />
        </div>

        <div className="oz-hud__controls">
          <Button variant="secondary" onClick={onTogglePause}>
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
          <Button variant="secondary" onClick={onExitToMenu}>
            Menu
          </Button>
        </div>
      </div>

      {isPaused && (
        <div className="oz-hud__pause-overlay">
          <div className="oz-hud__pause-card">
            <h2>SYSTEM PAUSED</h2>
            <Button onClick={onTogglePause}>Resume</Button>
          </div>
        </div>
      )}
    </div>
  );
}
