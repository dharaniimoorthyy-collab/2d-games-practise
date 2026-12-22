import { useState } from 'react';
import { MenuBackground } from './menu/MenuBackground';
import { LevelSelect } from './menu/LevelSelect';
import { HowToPlay } from './menu/HowToPlay';
import { SettingsPanel } from './menu/SettingsPanel';
import { CreditsPanel } from './menu/CreditsPanel';
import './MainMenu.css';

const MENU_VIEWS = {
  HOME: 'home',
  LEVELS: 'levels',
  HOWTO: 'howto',
  SETTINGS: 'settings',
  CREDITS: 'credits',
};

const DEFAULT_SETTINGS = {
  masterVolume: 75,
  sfxVolume: 85,
  showParticles: true,
  showScanlines: true,
};

export function MainMenu({
  onStart,
  settings: externalSettings,
  onUpdateSettings,
  unlockedLevels = ['sector-01'],
}) {
  const [view, setView] = useState(MENU_VIEWS.HOME);
  const [selectedLevel, setSelectedLevel] = useState('sector-01');
  const [localSettings, setLocalSettings] = useState(DEFAULT_SETTINGS);

  const settings = externalSettings || localSettings;
  const setSettings = onUpdateSettings || setLocalSettings;

  const goHome = () => setView(MENU_VIEWS.HOME);

  const handleLaunch = (levelId = selectedLevel) => {
    setSelectedLevel(levelId);
    onStart(levelId);
  };

  return (
    <div className="oz-menu">
      <MenuBackground
        showParticles={settings.showParticles}
        showScanlines={settings.showScanlines}
      />

      <div className="oz-menu__chrome">
        <div className="oz-menu__status">
          <span className="oz-menu__dot" />
          <span>FACILITY G0154 // ATMOSPHERE CRITICAL</span>
        </div>
        <div className="oz-menu__status oz-menu__status--right">
          <span>O₂ RESERVE: 0.4%</span>
        </div>
      </div>

      <div className="oz-menu__stage">
        {view === MENU_VIEWS.HOME && (
          <div className="oz-menu__home">
            <header className="oz-menu__header">
              <span className="oz-menu__eyebrow">DEEP-SPACE SURVIVAL PROTOCOL // [G0154]</span>
              <h1 className="oz-menu__title">
                OXYGEN <span className="oz-menu__title-accent">ZERO</span>
              </h1>
              <p className="oz-menu__tagline">
                Abandoned orbital research station. Pressure failing. Every breath counts.
              </p>
            </header>

            <nav className="oz-menu__nav" aria-label="Main Menu">
              <button
                type="button"
                className="oz-nav-btn oz-nav-btn--primary"
                onClick={() => handleLaunch(selectedLevel)}
              >
                <span className="oz-nav-btn__index">01</span>
                <span className="oz-nav-btn__label">Start Game</span>
                <span className="oz-nav-btn__arrow">→</span>
              </button>

              <button
                type="button"
                className="oz-nav-btn"
                onClick={() => setView(MENU_VIEWS.LEVELS)}
              >
                <span className="oz-nav-btn__index">02</span>
                <span className="oz-nav-btn__label">Level Selection</span>
                <span className="oz-nav-btn__arrow">→</span>
              </button>

              <button
                type="button"
                className="oz-nav-btn"
                onClick={() => setView(MENU_VIEWS.HOWTO)}
              >
                <span className="oz-nav-btn__index">03</span>
                <span className="oz-nav-btn__label">How to Play</span>
                <span className="oz-nav-btn__arrow">→</span>
              </button>

              <button
                type="button"
                className="oz-nav-btn"
                onClick={() => setView(MENU_VIEWS.SETTINGS)}
              >
                <span className="oz-nav-btn__index">04</span>
                <span className="oz-nav-btn__label">Settings</span>
                <span className="oz-nav-btn__arrow">→</span>
              </button>

              <button
                type="button"
                className="oz-nav-btn"
                onClick={() => setView(MENU_VIEWS.CREDITS)}
              >
                <span className="oz-nav-btn__index">05</span>
                <span className="oz-nav-btn__label">Credits</span>
                <span className="oz-nav-btn__arrow">→</span>
              </button>
            </nav>
          </div>
        )}

        {view === MENU_VIEWS.LEVELS && (
          <LevelSelect
            selectedLevel={selectedLevel}
            unlockedLevels={unlockedLevels}
            onSelectLevel={setSelectedLevel}
            onLaunch={handleLaunch}
            onBack={goHome}
          />
        )}

        {view === MENU_VIEWS.HOWTO && <HowToPlay onBack={goHome} />}

        {view === MENU_VIEWS.SETTINGS && (
          <SettingsPanel
            settings={settings}
            onUpdateSettings={setSettings}
            onBack={goHome}
          />
        )}

        {view === MENU_VIEWS.CREDITS && <CreditsPanel onBack={goHome} />}
      </div>

      <footer className="oz-menu__footer">
        <span>SECTOR G0154</span>
        <span>BUILD v0.1.0</span>
      </footer>
    </div>
  );
}
