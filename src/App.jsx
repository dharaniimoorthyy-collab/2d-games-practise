import { useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { GAME_STATES } from './game/constants';

export function App() {
  const [gameState, setGameState] = useState(GAME_STATES.MENU);
  const [activeLevelId, setActiveLevelId] = useState('sector-01');

  const handleStart = (levelId = 'sector-01') => {
    setActiveLevelId(levelId);
    setGameState(GAME_STATES.PLAYING);
  };

  const handleExitToMenu = () => setGameState(GAME_STATES.MENU);

  const handleTogglePause = () => {
    setGameState((prev) =>
      prev === GAME_STATES.PLAYING ? GAME_STATES.PAUSED : GAME_STATES.PLAYING
    );
  };

  return (
    <main className="app-container">
      {gameState === GAME_STATES.MENU ? (
        <MainMenu onStart={handleStart} />
      ) : (
        <>
          <GameCanvas isPaused={gameState === GAME_STATES.PAUSED} />
          <HUD
            levelId={activeLevelId}
            isPaused={gameState === GAME_STATES.PAUSED}
            onTogglePause={handleTogglePause}
            onExitToMenu={handleExitToMenu}
          />
        </>
      )}
    </main>
  );
}

export default App;
