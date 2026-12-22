import { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import './GameCanvas.css';

export function GameCanvas({
  levelId,
  difficulty,
  isPaused,
  onPauseToggle,
  onHudUpdate,
  onGameOver,
}) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, {
      levelId,
      difficulty,
      onPauseToggle,
      onHudUpdate,
      onGameOver,
    });
    engine.init();
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Intentionally mount engine once per runKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPaused(isPaused);
    }
  }, [isPaused]);

  return <canvas ref={canvasRef} className="oz-game-canvas" />;
}
