import { useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { GameOverlays } from './components/overlays/GameOverlays';
import { DEFAULT_SETTINGS, GAME_STATES, getLevelById, INITIAL_VITALS, LEVELS } from './game/constants';

const STORAGE_KEY = 'oxygen-zero-unlocked-levels';

function loadUnlockedLevels() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors and default to level 1 unlocked
  }
  return ['sector-01'];
}

export function App() {
  const [gameState, setGameState] = useState(GAME_STATES.MENU);
  const [activeLevelId, setActiveLevelId] = useState('sector-01');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [unlockedLevels, setUnlockedLevels] = useState(loadUnlockedLevels);
  const [gameOverReason, setGameOverReason] = useState('O₂ DEPLETED');
  const [runKey, setRunKey] = useState(0);
  const [hudData, setHudData] = useState({
    oxygen: INITIAL_VITALS.oxygen,
    oxygenSeconds: INITIAL_VITALS.oxygenSeconds,
    health: INITIAL_VITALS.health,
    battery: INITIAL_VITALS.battery,
    interactionPrompt: null,
  });

  const unlockNextFor = (levelId) => {
    const current = getLevelById(levelId);
    const next = LEVELS[current.number];
    if (!next) return;
    setUnlockedLevels((prev) => {
      if (prev.includes(next.id)) return prev;
      const updated = [...prev, next.id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const resetHud = (levelId = activeLevelId) => {
    const level = getLevelById(levelId);
    setHudData({
      oxygen: 100,
      oxygenSeconds: level.oxygenSeconds,
      health: 100,
      battery: INITIAL_VITALS.battery,
      interactionPrompt: null,
    });
  };

  const handleStart = (levelId = activeLevelId) => {
    setActiveLevelId(levelId);
    setRunKey((prev) => prev + 1);
    resetHud(levelId);
    setGameState(GAME_STATES.PLAYING);
  };

  const handleExitToMenu = () => setGameState(GAME_STATES.MENU);

  const handleTogglePause = () => {
    setGameState((prev) =>
      prev === GAME_STATES.PLAYING ? GAME_STATES.PAUSED : GAME_STATES.PLAYING
    );
  };

  const handleConfirmRestart = () => {
    setRunKey((prev) => prev + 1);
    resetHud(activeLevelId);
    setGameState(GAME_STATES.PLAYING);
  };

  const handleGameOver = (reason = 'O₂ DEPLETED') => {
    setGameOverReason(reason);
    setGameState(GAME_STATES.GAME_OVER);
  };

  const handleLevelComplete = () => {
    unlockNextFor(activeLevelId);
    setGameState(GAME_STATES.LEVEL_COMPLETE);
  };

  const handleNextLevel = () => {
    const current = getLevelById(activeLevelId);
    const next = LEVELS[current.number] || LEVELS[0];
    unlockNextFor(activeLevelId);
    setActiveLevelId(next.id);
    setRunKey((prev) => prev + 1);
    resetHud(next.id);
    setGameState(GAME_STATES.PLAYING);
  };

  const isPaused = gameState !== GAME_STATES.PLAYING;

  return (
    <main className={`app-container ${settings.reducedMotion ? 'reduced-motion' : ''}`}>
      {gameState === GAME_STATES.MENU ? (
        <MainMenu
          onStart={handleStart}
          settings={settings}
          onUpdateSettings={setSettings}
          unlockedLevels={unlockedLevels}
        />
      ) : (
        <>
          <GameCanvas
            key={runKey}
            levelId={activeLevelId}
            difficulty={settings.difficulty}
            isPaused={isPaused}
            onPauseToggle={handleTogglePause}
            onHudUpdate={setHudData}
            onGameOver={handleGameOver}
          />
          <HUD
            levelId={activeLevelId}
            oxygen={hudData.oxygen}
            oxygenSeconds={hudData.oxygenSeconds}
            health={hudData.health}
            battery={hudData.battery}
            interactionPrompt={hudData.interactionPrompt}
            isPaused={isPaused}
            onTogglePause={handleTogglePause}
            onExitToMenu={handleExitToMenu}
          />
          <GameOverlays
            gameState={gameState}
            levelId={activeLevelId}
            gameOverReason={gameOverReason}
            settings={settings}
            onUpdateSettings={setSettings}
            onResume={() => setGameState(GAME_STATES.PLAYING)}
            onOpenSettings={() => setGameState(GAME_STATES.SETTINGS)}
            onCloseSettings={() => setGameState(GAME_STATES.PAUSED)}
            onRequestRestart={() => setGameState(GAME_STATES.RESTARTING)}
            onConfirmRestart={handleConfirmRestart}
            onCancelRestart={() => setGameState(GAME_STATES.PAUSED)}
            onNextLevel={handleNextLevel}
            onExitToMenu={handleExitToMenu}
            onPreviewGameOver={() => handleGameOver('O₂ DEPLETED')}
            onPreviewComplete={handleLevelComplete}
          />
        </>
      )}
    </main>
  );
}

export default App;
