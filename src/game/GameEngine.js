import { CANVAS_CONFIG } from './constants';
import { GameLoop } from './GameLoop';
import { InputHandler } from './InputHandler';

/**
 * Core game engine decoupled from React UI.
 * Handles player movement, sliding collision, flashlight, interactions, and rendering.
 */
export class GameEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onPauseToggle = callbacks.onPauseToggle || (() => {});
    this.onHudUpdate = callbacks.onHudUpdate || (() => {});
    this.input = new InputHandler();
    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );

    this.isPaused = false;
    this.handleResize = this.handleResize.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);

    // Virtual world dimensions (centered in viewport)
    this.worldWidth = 1040;
    this.worldHeight = 620;

    // Player state
    this.player = {
      x: 160,
      y: 310,
      vx: 0,
      vy: 0,
      radius: 16,
      angle: 0,
      walkSpeed: 215,
      sprintSpeed: 335,
      accel: 1600,
      friction: 11,
      isSprinting: false,
      isMoving: false,
      animTime: 0,
      flashlightOn: true,
      battery: 100,
    };

    // Subtle movement feedback particles
    this.particles = [];
    this.stepTimer = 0;

    // Interaction feedback toast inside canvas
    this.feedback = { text: '', timer: 0, x: 0, y: 0 };

    // Facility walls & obstacles (AABB)
    this.obstacles = [
      // Outer boundary walls
      { x: 0, y: 0, w: 1040, h: 28 },
      { x: 0, y: 592, w: 1040, h: 28 },
      { x: 0, y: 0, w: 28, h: 620 },
      { x: 1012, y: 0, w: 28, h: 620 },

      // Interior bulkheads & crates
      { x: 250, y: 28, w: 32, h: 210 },
      { x: 250, y: 380, w: 32, h: 212 },
      { x: 460, y: 210, w: 110, h: 68 },
      { x: 460, y: 390, w: 140, h: 52 },
      { x: 720, y: 120, w: 36, h: 220 },
      { x: 720, y: 450, w: 36, h: 142 },
      { x: 840, y: 220, w: 72, h: 56 },
    ];

    // Interactive props
    this.interactables = [
      { id: 'o2-tank', x: 385, y: 130, radius: 48, key: 'E', label: 'Refill O₂ Canister', color: '#38bdf8', used: false },
      { id: 'terminal', x: 645, y: 295, radius: 52, key: 'E', label: 'Activate Power Relay', color: '#f59e0b', used: false },
      { id: 'airlock', x: 955, y: 310, radius: 58, key: 'E', label: 'Open Sector Airlock', color: '#22d3ee', used: false },
    ];

    this.nearbyInteractable = null;
    this.lastHudPush = 0;
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    this.input.attach();
    this.loop.start();
  }

  destroy() {
    this.loop.stop();
    this.input.detach();
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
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

  handleKeyDown(event) {
    if (event.repeat) return;

    if (event.code === 'Escape') {
      this.onPauseToggle();
      return;
    }

    if (this.isPaused) return;

    if (event.code === 'KeyF') {
      this.player.flashlightOn = !this.player.flashlightOn;
      this.showFeedback(this.player.flashlightOn ? 'FLASHLIGHT ON' : 'FLASHLIGHT OFF');
    }

    if (event.code === 'KeyE' && this.nearbyInteractable) {
      this.nearbyInteractable.used = true;
      this.showFeedback(`✓ ${this.nearbyInteractable.label}`);
    }
  }

  showFeedback(text) {
    this.feedback = {
      text,
      timer: 1.4,
      x: this.player.x,
      y: this.player.y - 34,
    };
  }

  getWorldTransform() {
    const scale = Math.min(
      (this.canvas.width - 40) / this.worldWidth,
      (this.canvas.height - 40) / this.worldHeight,
      1.25
    );
    const offsetX = (this.canvas.width - this.worldWidth * scale) / 2;
    const offsetY = (this.canvas.height - this.worldHeight * scale) / 2;
    return { scale, offsetX, offsetY };
  }

  update(dt) {
    if (this.isPaused) return;

    const p = this.player;

    // Input direction (WASD + Arrow Keys)
    let moveX = 0;
    let moveY = 0;
    if (this.input.isKeyPressed('KeyW') || this.input.isKeyPressed('ArrowUp')) moveY -= 1;
    if (this.input.isKeyPressed('KeyS') || this.input.isKeyPressed('ArrowDown')) moveY += 1;
    if (this.input.isKeyPressed('KeyA') || this.input.isKeyPressed('ArrowLeft')) moveX -= 1;
    if (this.input.isKeyPressed('KeyD') || this.input.isKeyPressed('ArrowRight')) moveX += 1;

    const mag = Math.hypot(moveX, moveY);
    if (mag > 0) {
      moveX /= mag;
      moveY /= mag;
    }

    const sprinting =
      (this.input.isKeyPressed('ShiftLeft') || this.input.isKeyPressed('ShiftRight')) && mag > 0;
    p.isSprinting = sprinting;
    p.isMoving = mag > 0;

    const targetSpeed = sprinting ? p.sprintSpeed : p.walkSpeed;

    // Smooth acceleration / damping
    if (mag > 0) {
      p.vx += (moveX * targetSpeed - p.vx) * Math.min(1, p.accel * dt / targetSpeed);
      p.vy += (moveY * targetSpeed - p.vy) * Math.min(1, p.accel * dt / targetSpeed);

      // Smooth facing angle rotation
      const targetAngle = Math.atan2(moveY, moveX);
      let diff = targetAngle - p.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.angle += diff * Math.min(1, dt * 12);

      p.animTime += dt * (sprinting ? 14 : 9);

      // Footstep dust particles
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = sprinting ? 0.12 : 0.22;
        this.particles.push({
          x: p.x - Math.cos(p.angle) * 8 + (Math.random() - 0.5) * 6,
          y: p.y - Math.sin(p.angle) * 8 + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 18,
          life: 0.45,
          maxLife: 0.45,
          r: sprinting ? 4 : 2.8,
        });
      }
    } else {
      const damp = Math.exp(-p.friction * dt);
      p.vx *= damp;
      p.vy *= damp;
      if (Math.hypot(p.vx, p.vy) < 1) {
        p.vx = 0;
        p.vy = 0;
      }
    }

    // Move & resolve sliding circle-vs-AABB collisions
    p.x += p.vx * dt;
    this.resolveCollisions();
    p.y += p.vy * dt;
    this.resolveCollisions();

    // Flashlight battery drain
    if (p.flashlightOn && p.battery > 0) {
      p.battery = Math.max(0, p.battery - dt * 0.65);
      if (p.battery <= 0) p.flashlightOn = false;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    // Update feedback toast
    if (this.feedback.timer > 0) {
      this.feedback.timer -= dt;
      this.feedback.y -= dt * 18;
    }

    // Detect nearest interactable
    this.nearbyInteractable = null;
    for (const item of this.interactables) {
      const dist = Math.hypot(p.x - item.x, p.y - item.y);
      if (dist <= item.radius + p.radius) {
        this.nearbyInteractable = item;
        break;
      }
    }

    // Throttled HUD update (~15fps)
    const now = performance.now();
    if (now - this.lastHudPush > 65) {
      this.lastHudPush = now;
      this.onHudUpdate({
        battery: p.battery,
        interactionPrompt: this.nearbyInteractable
          ? { key: this.nearbyInteractable.key, label: this.nearbyInteractable.label }
          : null,
      });
    }
  }

  resolveCollisions() {
    const p = this.player;
    for (const rect of this.obstacles) {
      const closestX = Math.max(rect.x, Math.min(p.x, rect.x + rect.w));
      const closestY = Math.max(rect.y, Math.min(p.y, rect.y + rect.h));
      const dx = p.x - closestX;
      const dy = p.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < p.radius * p.radius) {
        const dist = Math.sqrt(distSq) || 0.0001;
        const overlap = p.radius - dist;
        p.x += (dx / dist) * overlap;
        p.y += (dy / dist) * overlap;
      }
    }
  }

  render() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const { width, height } = this.canvas;

    ctx.fillStyle = CANVAS_CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, width, height);

    const { scale, offsetX, offsetY } = this.getWorldTransform();

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Facility floor
    ctx.fillStyle = '#0a111e';
    ctx.fillRect(0, 0, this.worldWidth, this.worldHeight);

    // Subtle floor grid
    ctx.strokeStyle = CANVAS_CONFIG.GRID_COLOR;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= this.worldWidth; x += CANVAS_CONFIG.GRID_SIZE) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.worldHeight);
    }
    for (let y = 0; y <= this.worldHeight; y += CANVAS_CONFIG.GRID_SIZE) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.worldWidth, y);
    }
    ctx.stroke();

    // Interactive props
    for (const item of this.interactables) {
      const isNear = this.nearbyInteractable?.id === item.id;
      ctx.save();
      ctx.beginPath();
      ctx.arc(item.x, item.y, isNear ? 20 : 15, 0, Math.PI * 2);
      ctx.fillStyle = item.used ? 'rgba(34, 197, 94, 0.25)' : 'rgba(56, 189, 248, 0.14)';
      ctx.fill();
      ctx.lineWidth = isNear ? 2.5 : 1.5;
      ctx.strokeStyle = item.used ? '#22c55e' : item.color;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.used ? 'OK' : item.key, item.x, item.y + 4);
      ctx.restore();
    }

    // Footstep dust particles
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife) * 0.45;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    // Obstacles & walls
    for (const rect of this.obstacles) {
      ctx.fillStyle = '#141f33';
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    }

    // Directional flashlight cone
    if (this.player.flashlightOn && this.player.battery > 0) {
      const p = this.player;
      const coneLen = 290;
      const spread = 0.48;
      const grad = ctx.createRadialGradient(p.x, p.y, 12, p.x, p.y, coneLen);
      grad.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
      grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.14)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.arc(p.x, p.y, coneLen, p.angle - spread, p.angle + spread);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    // Player rendering with bob animation
    const p = this.player;
    const bob = p.isMoving ? Math.sin(p.animTime) * (p.isSprinting ? 2.6 : 1.5) : 0;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);

    // Subtle sprint aura / shadow
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + (p.isSprinting ? 5 : 2), 0, Math.PI * 2);
    ctx.fillStyle = p.isSprinting
      ? 'rgba(56, 189, 248, 0.2)'
      : 'rgba(6, 182, 212, 0.1)';
    ctx.fill();

    // Oxygen backpack
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-17, -9 + bob * 0.4, 9, 18);
    ctx.strokeRect(-17, -9 + bob * 0.4, 9, 18);

    // Suit shoulders / body
    ctx.beginPath();
    ctx.arc(0, bob * 0.3, p.radius - 2, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = p.isSprinting ? '#f59e0b' : '#38bdf8';
    ctx.stroke();

    // Glowing cyan visor
    ctx.beginPath();
    ctx.arc(6, bob * 0.3, 6.5, -0.9, 0.9);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    ctx.restore();

    // Floating interaction/toggle feedback
    if (this.feedback.timer > 0) {
      const alpha = Math.min(1, this.feedback.timer);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(this.feedback.text, this.feedback.x, this.feedback.y);
      ctx.restore();
    }

    ctx.restore();
  }
}
