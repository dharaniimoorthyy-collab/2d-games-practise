import { CANVAS_CONFIG } from './constants';
import { GameLoop } from './GameLoop';
import { InputHandler } from './InputHandler';

/**
 * Core game engine decoupled from React UI.
 * Foundation only: initializes canvas, loop, and input without gameplay.
 */
export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new InputHandler();
    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );
    this.isPaused = false;
    this.handleResize = this.handleResize.bind(this);
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.input.attach();
    this.loop.start();
  }

  destroy() {
    this.loop.stop();
    this.input.detach();
    window.removeEventListener('resize', this.handleResize);
  }

  setPaused(paused) {
    this.isPaused = paused;
  }

  handleResize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.render();
  }

  update(_deltaTime) {
    if (this.isPaused) return;
    // Gameplay update logic will be implemented here.
  }

  render() {
    if (!this.ctx || !this.canvas) return;

    const { width, height } = this.canvas;
    const { BACKGROUND_COLOR, GRID_COLOR, GRID_SIZE } = CANVAS_CONFIG;

    this.ctx.fillStyle = BACKGROUND_COLOR;
    this.ctx.fillRect(0, 0, width, height);

    // Draw subtle reference grid for the canvas foundation
    this.ctx.strokeStyle = GRID_COLOR;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();

    for (let x = 0; x <= width; x += GRID_SIZE) {
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, height);
    }

    for (let y = 0; y <= height; y += GRID_SIZE) {
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y);
    }

    this.ctx.stroke();
  }
}
