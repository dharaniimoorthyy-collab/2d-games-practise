import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import './GameCanvas.css';

export const GameCanvas = forwardRef(function GameCanvas(
  {
    levelId,
    difficulty,
    isPaused,
    onPauseToggle,
    onToggleInventory,
    onHudUpdate,
    onGameOver,
    onLevelComplete,
  },
  ref
) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  useImperativeHandle(ref, () => ({
    useItem: (itemId) => {
      engineRef.current?.useInventoryItem(itemId);
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, {
      levelId,
      difficulty,
      onPauseToggle,
      onToggleInventory,
      onHudUpdate,
      onGameOver,
      onLevelComplete,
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
});
