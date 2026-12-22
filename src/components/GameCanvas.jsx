import { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import './GameCanvas.css';

export function GameCanvas({ isPaused }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas);
    engine.init();
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPaused(isPaused);
    }
  }, [isPaused]);

  return <canvas ref={canvasRef} className="oz-game-canvas" />;
}
