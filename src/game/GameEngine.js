import { CANVAS_CONFIG, getLevelById } from './constants';
import { createEnemiesForLevel, createHazardsForLevel, updateEnemyAI } from './entities';
import { getItemDef } from './items';
import { GameLoop } from './GameLoop';
import { InputHandler } from './InputHandler';

const DIFFICULTY_MULT = {
  EASY: 0.8,
  NORMAL: 1.0,
  HARD: 1.35,
};

/**
 * Core game engine decoupled from React UI.
 * Handles player movement, sliding collision, flashlight, oxygen survival,
 * health/damage system, hazards, patrolling drones, and recovery items.
 */
export class GameEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onPauseToggle = callbacks.onPauseToggle || (() => {});
    this.onToggleInventory = callbacks.onToggleInventory || (() => {});
    this.onHudUpdate = callbacks.onHudUpdate || (() => {});
    this.onGameOver = callbacks.onGameOver || (() => {});
    this.onLevelComplete = callbacks.onLevelComplete || (() => {});

    this.level = getLevelById(callbacks.levelId || 'sector-01');
    this.difficulty = callbacks.difficulty || 'NORMAL';
    this.difficultyMult = DIFFICULTY_MULT[this.difficulty] || 1.0;

    this.input = new InputHandler();
    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );

    this.isPaused = false;
    this.isGameOver = false;
    this.handleResize = this.handleResize.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);

    // Virtual world dimensions
    this.worldWidth = 1040;
    this.worldHeight = 620;

    // Separate Oxygen survival resource
    this.oxygenMaxSeconds = this.level.oxygenSeconds || 180;
    this.oxygenSeconds = this.oxygenMaxSeconds;
    this.oxygen = 100;
    this.sprintDrainMult = 1.85;
    this.warningPulse = 0;

    // Separate Health & Damage state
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
      health: 100,
      maxHealth: 100,
      invulnTimer: 0,
    };

    // Screen injury feedback
    this.damageFlash = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;

    this.particles = [];
    this.stepTimer = 0;
    this.feedback = { text: '', timer: 0, x: 0, y: 0, color: '#38bdf8' };

    // Facility walls & obstacles (AABB)
    this.obstacles = [
      { x: 0, y: 0, w: 1040, h: 28 },
      { x: 0, y: 592, w: 1040, h: 28 },
      { x: 0, y: 0, w: 28, h: 620 },
      { x: 1012, y: 0, w: 28, h: 620 },
      { x: 250, y: 28, w: 32, h: 210 },
      { x: 250, y: 380, w: 32, h: 212 },
      { x: 460, y: 210, w: 110, h: 68 },
      { x: 460, y: 390, w: 140, h: 52 },
      { x: 720, y: 120, w: 36, h: 220 },
      { x: 720, y: 450, w: 36, h: 142 },
      { x: 840, y: 220, w: 72, h: 56 },
    ];

    // Subtle room labels (corridors & medical rooms)
    ctx.save();
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    for (const lbl of this.roomLabels) {
      ctx.fillText(lbl.text, lbl.x, lbl.y);
    }
    ctx.restore();

    // Checkpoint pad
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.checkpoint.x, this.checkpoint.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = this.checkpoint.activated
      ? 'rgba(34, 197, 94, 0.14)'
      : 'rgba(56, 189, 248, 0.08)';
    ctx.fill();
    ctx.strokeStyle = this.checkpoint.activated ? '#22c55e' : 'rgba(56, 189, 248, 0.45)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = this.checkpoint.activated ? '#4ade80' : 'rgba(148, 163, 184, 0.75)';
    ctx.font = 'bold 8px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.checkpoint.activated ? 'SAVED' : 'CHECKPT', this.checkpoint.x, this.checkpoint.y + 3);
    ctx.restore();

    // Emergency lights (pulsing beacons)
    const lightPulse = 0.5 + 0.5 * Math.sin(this.warningPulse * 1.2);
    for (const light of this.emergencyLights) {
      const grad = ctx.createRadialGradient(light.x, light.y, 2, light.x, light.y, 58);
      grad.addColorStop(0, light.color === '#ef4444'
        ? `rgba(239, 68, 68, ${(0.28 * lightPulse + 0.1).toFixed(3)})`
        : `rgba(56, 189, 248, ${(0.22 * lightPulse + 0.08).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(light.x, light.y, 58, 0, Math.PI * 2);
      ctx.fill();
    }

    // Environmental Hazard Zones (toxic leak & electrical arc)
    this.hazards = [
      { id: 'hz-1', type: 'toxic', x: 315, y: 265, w: 110, h: 86, damage: 12 },
      { id: 'hz-2', type: 'electric', x: 595, y: 95, w: 96, h: 78, damage: 18 },
      { id: 'hz-3', type: 'toxic', x: 790, y: 485, w: 135, h: 75, damage: 12 },
    ];

    // Patrolling security drones (chase player when nearby)
    this.enemies = [
      {
        id: 'drone-1',
        x: 520,
        y: 130,
        homeX: 520,
        homeY: 130,
        patrolX: 350,
        patrolY: 130,
        dir: 1,
        radius: 14,
        speed: 78,
        chaseSpeed: 118,
        detectRange: 175,
        damage: 20,
        angle: 0,
      },
      {
        id: 'drone-2',
        x: 840,
        y: 360,
        homeX: 840,
        homeY: 360,
        patrolX: 930,
        patrolY: 430,
        dir: 1,
        radius: 14,
        speed: 86,
        chaseSpeed: 124,
        detectRange: 185,
        damage: 22,
        angle: 0,
      },
    ];

    // Checkpoint (auto-saves when player walks over it)
    this.checkpoint = {
      x: 495,
      y: 315,
      radius: 40,
      activated: false,
    };

    // Room labels & emergency light beacons (Levels 1-5)
    this.isLevel2 = this.level.id === 'sector-02';
    this.isLevel3 = this.level.id === 'sector-03';
    this.isLevel4 = this.level.id === 'sector-04';
    this.isLevel5 = this.level.id === 'sector-05';
    this.levelDrainMult = this.isLevel5
      ? 2.0
      : this.isLevel4
        ? 1.75
        : this.isLevel3
          ? 1.5
          : this.isLevel2
            ? 1.25
            : 1.0;
    this.batteryDrainRate = this.isLevel5
      ? 2.0
      : this.isLevel4
        ? 1.85
        : this.isLevel3
          ? 1.7
          : this.isLevel2
            ? 1.45
            : 0.65;

    this.roomLabels = this.isLevel5
      ? [
          { text: 'CORE ENTRY', x: 135, y: 200 },
          { text: 'COOLING RING', x: 380, y: 80 },
          { text: 'SHUTTLE BAY', x: 380, y: 560 },
          { text: 'REACTOR CORE', x: 520, y: 315 },
          { text: 'EVAC SHUTTLE', x: 885, y: 315 },
        ]
      : this.isLevel4
      ? [
          { text: 'SECURITY ENTRY', x: 135, y: 200 },
          { text: 'SURVEILLANCE', x: 380, y: 80 },
          { text: 'HIDING BAY', x: 380, y: 560 },
          { text: 'SECURITY HUB', x: 520, y: 315 },
          { text: 'EVAC AIRLOCK', x: 885, y: 315 },
        ]
      : this.isLevel3
        ? [
            { text: 'AIRLOCK BAY', x: 135, y: 200 },
            { text: 'WET LAB A', x: 380, y: 80 },
            { text: 'PUMP ROOM', x: 380, y: 560 },
            { text: 'CENTRAL BASIN', x: 520, y: 315 },
            { text: 'RESEARCH EXIT', x: 885, y: 315 },
          ]
        : this.isLevel2
          ? [
              { text: 'TUNNEL A', x: 135, y: 200 },
              { text: 'PIPE JUNCTION', x: 380, y: 80 },
              { text: 'HIDDEN CACHE', x: 380, y: 560 },
              { text: 'MAIN CONDUIT', x: 520, y: 315 },
              { text: 'EMERGENCY EXIT', x: 885, y: 315 },
            ]
          : [
              { text: 'TRIAGE', x: 135, y: 200 },
              { text: 'WARD A', x: 380, y: 80 },
              { text: 'PHARMACY', x: 380, y: 560 },
              { text: 'CENTRAL HALL', x: 520, y: 315 },
              { text: 'AIRLOCK', x: 885, y: 315 },
            ];
    this.emergencyLights = this.isLevel5
      ? [
          { x: 160, y: 60, color: '#ef4444' },
          { x: 385, y: 205, color: '#ef4444' },
          { x: 560, y: 60, color: '#ef4444' },
          { x: 645, y: 560, color: '#ef4444' },
          { x: 920, y: 120, color: '#ef4444' },
          { x: 920, y: 520, color: '#ef4444' },
        ]
      : this.isLevel4
      ? [
          { x: 160, y: 60, color: '#ef4444' },
          { x: 385, y: 205, color: '#ef4444' },
          { x: 560, y: 60, color: '#f59e0b' },
          { x: 645, y: 560, color: '#ef4444' },
          { x: 920, y: 120, color: '#ef4444' },
          { x: 920, y: 520, color: '#f59e0b' },
        ]
      : this.isLevel3
        ? [
            { x: 160, y: 60, color: '#38bdf8' },
            { x: 385, y: 205, color: '#0ea5e9' },
            { x: 560, y: 60, color: '#38bdf8' },
            { x: 645, y: 560, color: '#0ea5e9' },
            { x: 920, y: 120, color: '#38bdf8' },
            { x: 920, y: 520, color: '#0ea5e9' },
          ]
        : this.isLevel2
          ? [
              { x: 160, y: 60, color: '#f59e0b' },
              { x: 385, y: 205, color: '#ef4444' },
              { x: 560, y: 60, color: '#f59e0b' },
              { x: 890, y: 120, color: '#ef4444' },
            ]
          : [
              { x: 160, y: 60, color: '#38bdf8' },
              { x: 385, y: 205, color: '#ef4444' },
              { x: 560, y: 60, color: '#38bdf8' },
              { x: 645, y: 560, color: '#ef4444' },
              { x: 940, y: 120, color: '#38bdf8' },
              { x: 940, y: 520, color: '#ef4444' },
            ];

    // Beginner-friendly guided objective tracker
    this.tutorialMoved = false;
    this.tutorialPickedO2 = false;

    // Locked/Interactive Doors (blocks passage while locked)
    this.doors = [
      {
        id: 'door-1',
        x: 720,
        y: 340,
        w: 36,
        h: 110,
        locked: true,
        label: 'Bulkhead Door',
      },
    ];

    // Puzzle state tracker
    this.puzzle = {
      fuseInstalled: false,
      switch1On: false,
      switch2On: false,
      doorUnlocked: false,
      terminalActive: false,
    };

    // Oxygen Refill Stations & Puzzle Interactive Props
    this.interactables = [
      {
        id: 'o2-station-1',
        type: 'refill',
        x: 385,
        y: 130,
        radius: 48,
        key: 'E',
        label: 'Refill Oxygen (Station)',
        color: '#38bdf8',
      },
      {
        id: 'o2-station-2',
        type: 'refill',
        x: 645,
        y: 500,
        radius: 48,
        key: 'E',
        label: 'Refill Oxygen (Station)',
        color: '#38bdf8',
      },
      {
        id: 'reader-1',
        type: 'reader',
        x: 690,
        y: 395,
        radius: 48,
        key: 'E',
        label: 'Swipe Keycard (Unlock Door)',
        color: '#a78bfa',
        active: false,
      },
      {
        id: 'panel-1',
        type: 'power_panel',
        x: 560,
        y: 140,
        radius: 50,
        key: 'E',
        label: 'Install Repair Fuse',
        color: '#fb923c',
        active: false,
      },
      {
        id: 'switch-1',
        type: 'switch',
        x: 320,
        y: 530,
        radius: 44,
        key: 'E',
        label: 'Toggle Switch A',
        color: '#f59e0b',
        active: false,
      },
      {
        id: 'switch-2',
        type: 'switch',
        x: 590,
        y: 540,
        radius: 44,
        key: 'E',
        label: 'Toggle Switch B',
        color: '#f59e0b',
        active: false,
      },
      {
        id: 'terminal',
        type: 'terminal',
        x: 645,
        y: 295,
        radius: 52,
        key: 'E',
        label: 'Activate Access Terminal',
        color: '#22d3ee',
        active: false,
      },
      {
        id: 'airlock',
        type: 'airlock',
        x: 955,
        y: 310,
        radius: 58,
        key: 'E',
        label: 'Enter Exit Airlock',
        color: '#22d3ee',
        active: false,
      },
    ];

    // Collectible world items (all 7 item types)
    this.worldItems = [
      { uid: 'item-o2-1', itemId: 'oxygen_tank', x: 150, y: 135, radius: 18, collected: false },
      { uid: 'item-med-1', itemId: 'medkit', x: 150, y: 485, radius: 18, collected: false },
      { uid: 'item-bat-1', itemId: 'battery', x: 375, y: 465, radius: 18, collected: false },
      { uid: 'item-key-1', itemId: 'keycard', x: 385, y: 215, radius: 18, collected: false },
      { uid: 'item-fuse-1', itemId: 'fuse', x: 645, y: 195, radius: 18, collected: false },
      { uid: 'item-code-1', itemId: 'access_code', x: 855, y: 410, radius: 18, collected: false },
      { uid: 'item-log-1', itemId: 'collectible', x: 880, y: 120, radius: 18, collected: false },
    ];

    // Stored inventory for the current level run
    this.inventory = [];
    this.pickupRings = [];

    this.nearbyInteractable = null;
    this.nearbyItem = null;
    this.lastHudPush = 0;
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    this.input.attach();
    this.loop.start();
    this.pushHudUpdate();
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

    if (event.code === 'KeyI') {
      this.onToggleInventory();
      return;
    }

    if (this.isPaused || this.isGameOver) return;

    if (event.code === 'KeyF') {
      this.player.flashlightOn = !this.player.flashlightOn;
      this.showFeedback(
        this.player.flashlightOn ? 'FLASHLIGHT ON' : 'FLASHLIGHT OFF',
        '#f59e0b'
      );
    }

    if (event.code === 'KeyE') {
      if (this.nearbyItem) {
        this.collectWorldItem(this.nearbyItem);
        return;
      }
      if (this.nearbyInteractable) {
        this.handleInteract(this.nearbyInteractable);
      }
    }
  }

  collectWorldItem(worldItem) {
    worldItem.collected = true;
    const def = getItemDef(worldItem.itemId);
    const existing = this.inventory.find((entry) => entry.id === worldItem.itemId);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.inventory.push({ id: worldItem.itemId, quantity: 1 });
    }

    if (worldItem.itemId === 'oxygen_tank') {
      this.tutorialPickedO2 = true;
    }

    // Pickup ring animation
    this.pickupRings.push({
      x: worldItem.x,
      y: worldItem.y,
      r: 12,
      maxR: 48,
      color: def?.color || '#38bdf8',
      life: 0.45,
      maxLife: 0.45,
    });

    this.showFeedback(`+1 ${def?.name || 'ITEM'}`, def?.color || '#38bdf8');
    this.nearbyItem = null;
    this.pushHudUpdate();
  }

  useInventoryItem(itemId) {
    const entry = this.inventory.find((e) => e.id === itemId);
    if (!entry || entry.quantity <= 0) return;

    if (itemId === 'oxygen_tank') {
      this.restoreOxygen(25);
      this.showFeedback('+25% O₂ RESTORED', '#38bdf8');
    } else if (itemId === 'medkit') {
      if (this.player.health >= this.player.maxHealth) return;
      this.player.health = Math.min(this.player.maxHealth, this.player.health + 30);
      this.showFeedback('+30 HP RESTORED', '#22c55e');
    } else if (itemId === 'battery') {
      this.player.battery = Math.min(100, this.player.battery + 40);
      this.showFeedback('+40% BATTERY', '#f59e0b');
    } else {
      return;
    }

    entry.quantity -= 1;
    if (entry.quantity <= 0) {
      this.inventory = this.inventory.filter((e) => e.id !== itemId);
    }
    this.pushHudUpdate();
  }

  hasItem(itemId) {
    return this.inventory.some((e) => e.id === itemId && e.quantity > 0);
  }

  consumeKeyItem(itemId) {
    const entry = this.inventory.find((e) => e.id === itemId);
    if (!entry) return;
    entry.quantity -= 1;
    if (entry.quantity <= 0) {
      this.inventory = this.inventory.filter((e) => e.id !== itemId);
    }
  }

  handleInteract(item) {
    if (item.type === 'refill') {
      this.restoreOxygen(100);
      this.showFeedback('O₂ RESTORED 100%', '#38bdf8');
    } else if (item.type === 'reader') {
      if (item.active) {
        this.showFeedback('DOOR ALREADY UNLOCKED', '#22c55e');
      } else if (this.hasItem('keycard')) {
        this.consumeKeyItem('keycard');
        item.active = true;
        this.puzzle.doorUnlocked = true;
        const door = this.doors.find((d) => d.id === 'door-1');
        if (door) door.locked = false;
        this.showFeedback('ACCESS GRANTED — DOOR OPEN', '#22c55e');
      } else {
        this.showFeedback('NEED SECURITY KEYCARD', '#ef4444');
      }
    } else if (item.type === 'power_panel') {
      if (item.active) {
        this.showFeedback('POWER PANEL ACTIVE', '#22c55e');
      } else if (this.hasItem('fuse')) {
        this.consumeKeyItem('fuse');
        item.active = true;
        this.puzzle.fuseInstalled = true;
        this.showFeedback('FUSE INSTALLED — POWER ONLINE', '#38bdf8');
      } else {
        this.showFeedback('NEED REPAIR FUSE', '#f59e0b');
      }
    } else if (item.type === 'switch') {
      item.active = !item.active;
      if (item.id === 'switch-1') this.puzzle.switch1On = item.active;
      if (item.id === 'switch-2') this.puzzle.switch2On = item.active;
      this.showFeedback(
        `${item.id === 'switch-1' ? 'SWITCH A' : 'SWITCH B'} ${item.active ? 'ON' : 'OFF'}`,
        item.active ? '#22c55e' : '#f59e0b'
      );
    } else if (item.type === 'terminal') {
      if (item.active) {
        this.showFeedback('AIRLOCK ALREADY UNSEALED', '#22c55e');
      } else if (!this.puzzle.fuseInstalled) {
        this.showFeedback('RESTORE POWER PANEL FIRST', '#f59e0b');
      } else if (!this.puzzle.switch1On || !this.puzzle.switch2On) {
        this.showFeedback('ENABLE SWITCH A & B', '#f59e0b');
      } else if (!this.hasItem('access_code')) {
        this.showFeedback('NEED ACCESS CODE CHIP', '#ef4444');
      } else {
        this.consumeKeyItem('access_code');
        item.active = true;
        this.puzzle.terminalActive = true;
        const airlock = this.interactables.find((i) => i.id === 'airlock');
        if (airlock) airlock.active = true;
        this.showFeedback('TERMINAL OK — AIRLOCK READY!', '#22c55e');
      }
    } else if (item.type === 'airlock') {
      if (this.puzzle.terminalActive) {
        this.isGameOver = true;
        this.onLevelComplete();
      } else {
        this.showFeedback('ACTIVATE TERMINAL FIRST', '#ef4444');
      }
    }
    this.pushHudUpdate();
  }

  restoreOxygen(percent) {
    const addedSeconds = (percent / 100) * this.oxygenMaxSeconds;
    this.oxygenSeconds = Math.min(this.oxygenMaxSeconds, this.oxygenSeconds + addedSeconds);
    this.oxygen = (this.oxygenSeconds / this.oxygenMaxSeconds) * 100;
  }

  applyDamage(amount, sourceLabel = 'DAMAGE') {
    const p = this.player;
    if (p.invulnTimer > 0 || this.isGameOver) return;

    const scaled = Math.max(1, Math.round(amount * this.difficultyMult));
    p.health = Math.max(0, p.health - scaled);
    p.invulnTimer = 0.85; // Fair invulnerability window

    // Injury feedback: red flash + subtle camera shake
    this.damageFlash = 0.6;
    this.shakeTime = 0.25;
    this.shakeIntensity = 7;
    this.showFeedback(`-${scaled} HP (${sourceLabel})`, '#ef4444');
    this.pushHudUpdate();

    if (p.health <= 0) {
      this.isGameOver = true;
      this.onGameOver('SUIT INTEGRITY LOST');
    }
  }

  showFeedback(text, color = '#38bdf8') {
    this.feedback = {
      text,
      timer: 1.4,
      x: this.player.x,
      y: this.player.y - 34,
      color,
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

  pushHudUpdate() {
    const prompt = this.nearbyItem
      ? {
          key: 'E',
          label: `Pick up ${getItemDef(this.nearbyItem.itemId)?.name || 'Item'}`,
        }
      : this.nearbyInteractable
        ? { key: this.nearbyInteractable.key, label: this.nearbyInteractable.label }
        : null;

    this.onHudUpdate({
      oxygen: this.oxygen,
      oxygenSeconds: this.oxygenSeconds,
      health: this.player.health,
      battery: this.player.battery,
      inventory: this.inventory.map((e) => ({ ...e })),
      interactionPrompt: prompt,
    });
  }

  update(dt) {
    if (this.isPaused || this.isGameOver) return;

    const p = this.player;
    this.warningPulse += dt * (this.oxygen <= 10 || p.health <= 25 ? 7 : 3.5);

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 1.9);
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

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

    if (mag > 0) {
      p.vx += (moveX * targetSpeed - p.vx) * Math.min(1, (p.accel * dt) / targetSpeed);
      p.vy += (moveY * targetSpeed - p.vy) * Math.min(1, (p.accel * dt) / targetSpeed);

      const targetAngle = Math.atan2(moveY, moveX);
      let diff = targetAngle - p.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.angle += diff * Math.min(1, dt * 12);

      p.animTime += dt * (sprinting ? 14 : 9);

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

    // Continuous Oxygen Drain (separate from Health, scaled by level & difficulty)
    const drainRate = (sprinting ? this.sprintDrainMult : 1.0) * this.difficultyMult * this.levelDrainMult;
    this.oxygenSeconds = Math.max(0, this.oxygenSeconds - dt * drainRate);
    this.oxygen = (this.oxygenSeconds / this.oxygenMaxSeconds) * 100;

    if (this.oxygenSeconds <= 0) {
      this.oxygen = 0;
      this.isGameOver = true;
      this.pushHudUpdate();
      this.onGameOver('O₂ DEPLETED');
      return;
    }

    // Environmental Hazard Collision
    for (const hz of this.hazards) {
      if (
        p.x + p.radius * 0.6 > hz.x &&
        p.x - p.radius * 0.6 < hz.x + hz.w &&
        p.y + p.radius * 0.6 > hz.y &&
        p.y - p.radius * 0.6 < hz.y + hz.h
      ) {
        this.applyDamage(hz.damage, hz.type === 'electric' ? 'SHOCK' : 'TOXIC');
      }
    }

    // Update Enemies (patrol + chase + attack)
    for (const enemy of this.enemies) {
      const dx = p.x - enemy.x;
      const dy = p.y - enemy.y;
      const dist = Math.hypot(dx, dy);

      if (dist < enemy.detectRange) {
        // Chase player
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        enemy.x += nx * enemy.chaseSpeed * dt;
        enemy.y += ny * enemy.chaseSpeed * dt;
        enemy.angle = Math.atan2(ny, nx);
      } else {
        // Patrol between home and patrol target
        const targetX = enemy.dir > 0 ? enemy.patrolX : enemy.homeX;
        const targetY = enemy.dir > 0 ? enemy.patrolY : enemy.homeY;
        const tx = targetX - enemy.x;
        const ty = targetY - enemy.y;
        const tdist = Math.hypot(tx, ty);
        if (tdist < 6) {
          enemy.dir *= -1;
        } else {
          enemy.x += (tx / tdist) * enemy.speed * dt;
          enemy.y += (ty / tdist) * enemy.speed * dt;
          enemy.angle = Math.atan2(ty, tx);
        }
      }

      if (dist < enemy.radius + p.radius) {
        this.applyDamage(enemy.damage, 'DRONE HIT');
      }
    }

    // Activate checkpoint on contact
    if (
      !this.checkpoint.activated &&
      Math.hypot(p.x - this.checkpoint.x, p.y - this.checkpoint.y) <= this.checkpoint.radius
    ) {
      this.checkpoint.activated = true;
      this.showFeedback('CHECKPOINT SAVED', '#22c55e');
    }

    if (p.isMoving) this.tutorialMoved = true;

    // Detect nearest world item for pickup prompt
    this.nearbyItem = null;
    for (const item of this.worldItems) {
      if (item.collected) continue;
      if (Math.hypot(p.x - item.x, p.y - item.y) <= p.radius + item.radius + 16) {
        this.nearbyItem = item;
        break;
      }
    }

    // Update pickup ring animations
    for (let i = this.pickupRings.length - 1; i >= 0; i -= 1) {
      const ring = this.pickupRings[i];
      ring.life -= dt;
      ring.r = ring.maxR * (1 - ring.life / ring.maxLife) + 10;
      if (ring.life <= 0) this.pickupRings.splice(i, 1);
    }

    // Flashlight battery drain (faster in Level 2 Maintenance Tunnels)
    if (p.flashlightOn && p.battery > 0) {
      p.battery = Math.max(0, p.battery - dt * this.batteryDrainRate);
      if (p.battery <= 0) p.flashlightOn = false;
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    // Feedback toast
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

    const now = performance.now();
    if (now - this.lastHudPush > 80) {
      this.lastHudPush = now;
      this.pushHudUpdate();
    }
  }

  resolveCollisions() {
    const p = this.player;
    const lockedDoors = this.doors.filter((d) => d.locked);
    const solids = [...this.obstacles, ...lockedDoors];
    for (const rect of solids) {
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
    const shakeX = this.shakeTime > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0;
    const shakeY = this.shakeTime > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0;

    ctx.save();
    ctx.translate(offsetX + shakeX, offsetY + shakeY);
    ctx.scale(scale, scale);

    // Facility floor (theme by sector)
    ctx.fillStyle = this.isLevel5
      ? '#120709'
      : this.isLevel4
        ? '#0b0912'
        : this.isLevel3
          ? '#05101e'
          : this.isLevel2
            ? '#06090f'
            : '#0a111e';
    ctx.fillRect(0, 0, this.worldWidth, this.worldHeight);

    // Floor grid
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

    // Subtle room labels (corridors & medical rooms)
    ctx.save();
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    for (const lbl of this.roomLabels) {
      ctx.fillText(lbl.text, lbl.x, lbl.y);
    }
    ctx.restore();

    // Checkpoint pad
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.checkpoint.x, this.checkpoint.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = this.checkpoint.activated
      ? 'rgba(34, 197, 94, 0.14)'
      : 'rgba(56, 189, 248, 0.08)';
    ctx.fill();
    ctx.strokeStyle = this.checkpoint.activated ? '#22c55e' : 'rgba(56, 189, 248, 0.45)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = this.checkpoint.activated ? '#4ade80' : 'rgba(148, 163, 184, 0.75)';
    ctx.font = 'bold 8px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.checkpoint.activated ? 'SAVED' : 'CHECKPT', this.checkpoint.x, this.checkpoint.y + 3);
    ctx.restore();

    // Emergency lights (pulsing beacons)
    const lightPulse = 0.5 + 0.5 * Math.sin(this.warningPulse * 1.2);
    for (const light of this.emergencyLights) {
      const grad = ctx.createRadialGradient(light.x, light.y, 2, light.x, light.y, 58);
      grad.addColorStop(0, light.color === '#ef4444'
        ? `rgba(239, 68, 68, ${(0.28 * lightPulse + 0.1).toFixed(3)})`
        : `rgba(56, 189, 248, ${(0.22 * lightPulse + 0.08).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(light.x, light.y, 58, 0, Math.PI * 2);
      ctx.fill();
    }

    // Environmental Hazard Zones
    const hzPulse = 0.5 + 0.5 * Math.sin(this.warningPulse * 1.3);
    for (const hz of this.hazards) {
      ctx.save();
      ctx.fillStyle =
        hz.type === 'electric'
          ? `rgba(245, 158, 11, ${(0.12 + hzPulse * 0.1).toFixed(3)})`
          : `rgba(239, 68, 68, ${(0.12 + hzPulse * 0.09).toFixed(3)})`;
      ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
      ctx.strokeStyle = hz.type === 'electric' ? 'rgba(245, 158, 11, 0.55)' : 'rgba(239, 68, 68, 0.5)';
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(hz.x, hz.y, hz.w, hz.h);
      ctx.setLineDash([]);
      ctx.fillStyle = hz.type === 'electric' ? '#fbbf24' : '#f87171';
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hz.type === 'electric' ? '⚡ HAZARD' : '☣ LEAK', hz.x + hz.w / 2, hz.y + hz.h / 2 + 4);
      ctx.restore();
    }

    // World Collectible Items with bob & glow
    const itemBob = Math.sin(this.warningPulse * 1.4) * 2.5;
    for (const item of this.worldItems) {
      if (item.collected) continue;
      const def = getItemDef(item.itemId);
      const isNear = this.nearbyItem?.uid === item.uid;
      ctx.save();
      ctx.translate(item.x, item.y + itemBob);
      ctx.beginPath();
      ctx.arc(0, 0, isNear ? 20 : 15, 0, Math.PI * 2);
      ctx.fillStyle = `${def.color}28`;
      ctx.fill();
      ctx.lineWidth = isNear ? 2.5 : 1.5;
      ctx.strokeStyle = def.color;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(def.icon, 0, 4);
      ctx.restore();
    }

    // Expanding Pickup Rings
    for (const ring of this.pickupRings) {
      const alpha = Math.max(0, ring.life / ring.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // Refill Stations & Puzzle Interactive Props
    for (const item of this.interactables) {
      const isNear = this.nearbyInteractable?.id === item.id;
      const isActive = Boolean(item.active);
      const stroke = isActive ? '#22c55e' : item.type === 'airlock' ? '#ef4444' : item.color;
      const statusText =
        item.type === 'refill'
          ? 'O₂+'
          : item.type === 'reader'
            ? isActive ? 'OK' : 'KEY'
            : item.type === 'power_panel'
              ? isActive ? 'PWR' : 'FUSE'
              : item.type === 'switch'
                ? isActive ? 'ON' : 'OFF'
                : item.type === 'terminal'
                  ? isActive ? 'ON' : 'TERM'
                  : isActive ? 'EXIT' : 'SEAL';

      ctx.save();
      ctx.beginPath();
      ctx.arc(item.x, item.y, isNear ? 22 : 17, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? 'rgba(34, 197, 94, 0.24)' : 'rgba(15, 23, 42, 0.72)';
      ctx.fill();
      ctx.lineWidth = isNear ? 2.5 : 1.8;
      ctx.strokeStyle = stroke;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 8px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(statusText, item.x, item.y + 3);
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

    // Locked / Unlocked Bulkhead Doors
    for (const door of this.doors) {
      ctx.save();
      if (door.locked) {
        ctx.fillStyle = '#2d1219';
        ctx.fillRect(door.x, door.y, door.w, door.h);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(door.x, door.y, door.w, door.h);
        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LOCK', door.x + door.w / 2, door.y + door.h / 2 + 3);
      } else {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.1)';
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.55)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(door.x, door.y, door.w, door.h);
        ctx.setLineDash([]);
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('OPEN', door.x + door.w / 2, door.y + door.h / 2 + 3);
      }
      ctx.restore();
    }

    // Patrolling Enemies (Drones)
    for (const enemy of this.enemies) {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.rotate(enemy.angle);
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius + 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#1f2937';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.restore();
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

    // Player rendering (blinks subtly during i-frames)
    const p = this.player;
    const bob = p.isMoving ? Math.sin(p.animTime) * (p.isSprinting ? 2.6 : 1.5) : 0;
    const blinkSkip = p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0;

    if (!blinkSkip) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      ctx.beginPath();
      ctx.arc(0, 0, p.radius + (p.isSprinting ? 5 : 2), 0, Math.PI * 2);
      ctx.fillStyle = p.isSprinting ? 'rgba(245, 158, 11, 0.22)' : 'rgba(6, 182, 212, 0.1)';
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-17, -9 + bob * 0.4, 9, 18);
      ctx.strokeRect(-17, -9 + bob * 0.4, 9, 18);

      ctx.beginPath();
      ctx.arc(0, bob * 0.3, p.radius - 2, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = p.invulnTimer > 0 ? '#ef4444' : p.isSprinting ? '#f59e0b' : '#38bdf8';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(6, bob * 0.3, 6.5, -0.9, 0.9);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();

      ctx.restore();
    }

    // Floating feedback
    if (this.feedback.timer > 0) {
      const alpha = Math.min(1, this.feedback.timer);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.feedback.color;
      ctx.fillText(this.feedback.text, this.feedback.x, this.feedback.y);
      ctx.restore();
    }

    ctx.restore();

    // Screen-space Low/Critical Oxygen or Low Health vignette
    if (this.oxygen <= 25 || p.health <= 30) {
      const isCritical = this.oxygen <= 10 || p.health <= 25;
      const pulse = 0.5 + 0.5 * Math.sin(this.warningPulse);
      const strength = (isCritical ? 0.32 : 0.16) * (0.65 + 0.35 * pulse);
      const color = isCritical
        ? `rgba(239, 68, 68, ${strength.toFixed(3)})`
        : `rgba(245, 158, 11, ${strength.toFixed(3)})`;
      const vignette = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.25,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.72
      );
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, color);
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    }

    // Immediate red injury flash
    if (this.damageFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(this.damageFlash * 0.4).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
    }
  }
}
