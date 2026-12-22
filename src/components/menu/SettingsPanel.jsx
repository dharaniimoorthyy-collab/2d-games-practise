import { Button } from '../ui/Button';

const DIFFICULTIES = ['EASY', 'NORMAL', 'HARD'];

export function SettingsPanel({ settings, onUpdateSettings, onBack }) {
  const update = (key, value) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  return (
    <section className="oz-subpanel" aria-label="Settings">
      <div className="oz-subpanel__header">
        <div>
          <span className="oz-subpanel__eyebrow">SYSTEM CONFIG // PREFERENCES</span>
          <h2 className="oz-subpanel__title">Settings</h2>
        </div>
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
      </div>

      <div className="oz-settings-list">
        <div className="oz-setting-row">
          <div>
            <span className="oz-setting-row__label">Difficulty</span>
            <span className="oz-setting-row__hint">Adjusts O₂ drain rate and hazard pressure</span>
          </div>
          <div className="oz-segmented" role="group" aria-label="Difficulty Selection">
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                className={`oz-segmented__btn ${settings.difficulty === level ? 'oz-segmented__btn--active' : ''}`}
                onClick={() => update('difficulty', level)}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="oz-setting-row">
          <div>
            <span className="oz-setting-row__label">Mute Audio</span>
            <span className="oz-setting-row__hint">Silence all master and SFX channels</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.muted}
            className={`oz-toggle ${settings.muted ? 'oz-toggle--on' : ''}`}
            onClick={() => update('muted', !settings.muted)}
          >
            <span className="oz-toggle__thumb" />
          </button>
        </div>

        <label className="oz-setting-row">
          <div>
            <span className="oz-setting-row__label">Master Volume</span>
            <span className="oz-setting-row__hint">Overall audio output level</span>
          </div>
          <div className="oz-setting-row__control">
            <input
              type="range"
              min="0"
              max="100"
              disabled={settings.muted}
              value={settings.masterVolume}
              onChange={(e) => update('masterVolume', Number(e.target.value))}
            />
            <span className="oz-setting-row__value">
              {settings.muted ? 'MUTE' : `${settings.masterVolume}%`}
            </span>
          </div>
        </label>

        <label className="oz-setting-row">
          <div>
            <span className="oz-setting-row__label">SFX Volume</span>
            <span className="oz-setting-row__hint">Alerts, airlocks, and breathing cues</span>
          </div>
          <div className="oz-setting-row__control">
            <input
              type="range"
              min="0"
              max="100"
              disabled={settings.muted}
              value={settings.sfxVolume}
              onChange={(e) => update('sfxVolume', Number(e.target.value))}
            />
            <span className="oz-setting-row__value">
              {settings.muted ? 'MUTE' : `${settings.sfxVolume}%`}
            </span>
          </div>
        </label>

        <div className="oz-setting-row">
          <div>
            <span className="oz-setting-row__label">Reduced Motion</span>
            <span className="oz-setting-row__hint">Minimizes UI animations and screen motion</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.reducedMotion}
            className={`oz-toggle ${settings.reducedMotion ? 'oz-toggle--on' : ''}`}
            onClick={() => update('reducedMotion', !settings.reducedMotion)}
          >
            <span className="oz-toggle__thumb" />
          </button>
        </div>

        <div className="oz-setting-row">
          <div>
            <span className="oz-setting-row__label">Ambient Particles</span>
            <span className="oz-setting-row__hint">Toggle floating cryo dust on menu screen</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showParticles}
            className={`oz-toggle ${settings.showParticles ? 'oz-toggle--on' : ''}`}
            onClick={() => update('showParticles', !settings.showParticles)}
          >
            <span className="oz-toggle__thumb" />
          </button>
        </div>

        <div className="oz-setting-row">
          <div>
            <span className="oz-setting-row__label">CRT Scanlines</span>
            <span className="oz-setting-row__hint">Subtle retro-futuristic terminal overlay</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showScanlines}
            className={`oz-toggle ${settings.showScanlines ? 'oz-toggle--on' : ''}`}
            onClick={() => update('showScanlines', !settings.showScanlines)}
          >
            <span className="oz-toggle__thumb" />
          </button>
        </div>
      </div>
    </section>
  );
}
