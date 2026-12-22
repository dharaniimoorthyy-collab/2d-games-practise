import { useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { GameOverlays } from './components/overlays/GameOverlays';
import { DEFAULT_SETTINGS, GAME_STATES, getLevelById, LEVELS } from './game/constants';

export function App() {
  const [gameState, setGameState] = useState(GAME_STATES.MENU);
  const [activeLevelId, setActiveLevelId] = useState('sector-01');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [runKey, setRunKey] = useState(0);

  const handleStart = (levelId = activeLevelId) => {
    setActiveLevelId(levelId);
    setRunKey((prev) => prev + 1);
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
    setGameState(GAME_STATES.PLAYING);
  };

  const handleNextLevel = () => {
    const current = getLevelById(activeLevelId);
    const next = LEVELS[current.number] || LEVELS[0];
    setActiveLevelId(next.id);
    setRunKey((prev) => prev + 1);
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
        />
      ) : (
        <>
          <GameCanvas key={runKey} isPaused={isPaused} />
          <HUD
            levelId={activeLevelId}
            isPaused={isPaused}
            onTogglePause={handleTogglePause}
            onExitToMenu={handleExitToMenu}
          />
          <GameOverlays
            gameState={gameState}
            levelId={activeLevelId}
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
            onPreviewGameOver={() => setGameState(GAME_STATES.GAME_OVER)}
            onPreviewComplete={() => setGameState(GAME_STATES.LEVEL_COMPLETE)}
          />
        </>
      )}
    </main>
  );
}

export default App;
