/**
 * Reusable Enemy AI (patrol -> detect -> chase -> attack -> search)
 * and Environmental Hazard factories tailored per level (1–5).
 */

export function createEnemiesForLevel(levelId) {
  const base = {
    dir: 1,
    radius: 14,
    angle: 0,
    state: 'patrol', // 'patrol' | 'chase' | 'search' | 'attack'
    searchTimer: 0,
    lastKnownX: 0,
    lastKnownY: 0,
  };

  switch (levelId) {
    case 'sector-01': // Abandoned Medical Wing: 1 slow intro drone
      return [
        { ...base, id: 'm-drone-1', x: 520, y: 130, homeX: 520, homeY: 130, patrolX: 350, patrolY: 130, speed: 68, chaseSpeed: 100, detectRange: 150, damage: 15 },
      ];
    case 'sector-02': // Maintenance Tunnels: 2 industrial drones
      return [
        { ...base, id: 't-drone-1', x: 520, y: 130, homeX: 520, homeY: 130, patrolX: 350, patrolY: 130, speed: 78, chaseSpeed: 118, detectRange: 170, damage: 18 },
        { ...base, id: 't-drone-2', x: 840, y: 360, homeX: 840, homeY: 360, patrolX: 930, patrolY: 430, speed: 80, chaseSpeed: 120, detectRange: 170, damage: 18 },
      ];
    case 'sector-03': // Flooded Laboratory: 2 agile lab drones
      return [
        { ...base, id: 'l-drone-1', x: 540, y: 140, homeX: 540, homeY: 140, patrolX: 350, patrolY: 140, speed: 88, chaseSpeed: 130, detectRange: 185, damage: 20 },
        { ...base, id: 'l-drone-2', x: 820, y: 390, homeX: 820, homeY: 390, patrolX: 940, patrolY: 470, speed: 92, chaseSpeed: 132, detectRange: 185, damage: 20 },
      ];
    case 'sector-04': // Security Sector: 3 patrol robots
      return [
        { ...base, id: 's-drone-1', x: 520, y: 130, homeX: 520, homeY: 130, patrolX: 340, patrolY: 130, speed: 95, chaseSpeed: 138, detectRange: 200, damage: 22 },
        { ...base, id: 's-drone-2', x: 840, y: 360, homeX: 840, homeY: 360, patrolX: 940, patrolY: 440, speed: 98, chaseSpeed: 140, detectRange: 200, damage: 22 },
        { ...base, id: 's-drone-3', x: 400, y: 490, homeX: 400, homeY: 490, patrolX: 600, patrolY: 490, speed: 92, chaseSpeed: 135, detectRange: 195, damage: 22 },
      ];
    case 'sector-05': // Reactor Core: 3 aggressive core drones
      return [
        { ...base, id: 'r-drone-1', x: 520, y: 130, homeX: 520, homeY: 130, patrolX: 340, patrolY: 130, speed: 102, chaseSpeed: 148, detectRange: 210, damage: 24 },
        { ...base, id: 'r-drone-2', x: 840, y: 360, homeX: 840, homeY: 360, patrolX: 950, patrolY: 450, speed: 105, chaseSpeed: 150, detectRange: 210, damage: 24 },
        { ...base, id: 'r-drone-3', x: 390, y: 490, homeX: 390, homeY: 490, patrolX: 620, patrolY: 490, speed: 100, chaseSpeed: 145, detectRange: 205, damage: 24 },
      ];
    default:
      return createEnemiesForLevel('sector-01');
  }
}

export function createHazardsForLevel(levelId) {
  const baseHazards = [
    { id: 'hz-1', type: 'toxic', x: 315, y: 265, w: 110, h: 86, damage: 12 },
    { id: 'hz-2', type: 'electric', x: 595, y: 95, w: 96, h: 78, damage: 18 },
  ];

  if (levelId === 'sector-01') {
    return baseHazards;
  }
  if (levelId === 'sector-02') {
    return [
      ...baseHazards,
      { id: 'hz-3', type: 'electric', x: 790, y: 485, w: 135, h: 75, damage: 18 },
    ];
  }
  if (levelId === 'sector-03') {
    return [
      ...baseHazards,
      { id: 'hz-3', type: 'toxic', x: 790, y: 485, w: 135, h: 75, damage: 14 },
      { id: 'hz-4', type: 'electric', x: 310, y: 440, w: 92, h: 68, damage: 16 },
    ];
  }
  return [
    ...baseHazards,
    { id: 'hz-3', type: 'electric', x: 790, y: 485, w: 135, h: 75, damage: 20 },
    { id: 'hz-4', type: 'explosion', x: 465, y: 310, w: 92, h: 62, damage: 24, cooldown: 3.5, timer: 1.5 },
  ];
}

export function updateEnemyAI(enemy, player, dt, onAttack) {
  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy);

  if (dist < enemy.detectRange) {
    enemy.state = 'chase';
    enemy.lastKnownX = player.x;
    enemy.lastKnownY = player.y;
    enemy.searchTimer = 2.5;
    const nx = dx / (dist || 1);
    const ny = dy / (dist || 1);
    enemy.x += nx * enemy.chaseSpeed * dt;
    enemy.y += ny * enemy.chaseSpeed * dt;
    enemy.angle = Math.atan2(ny, nx);
  } else if (enemy.state === 'chase' || enemy.state === 'search') {
    enemy.state = 'search';
    enemy.searchTimer -= dt;
    const sx = enemy.lastKnownX - enemy.x;
    const sy = enemy.lastKnownY - enemy.y;
    const sdist = Math.hypot(sx, sy);
    if (sdist > 10) {
      enemy.x += (sx / sdist) * enemy.speed * dt;
      enemy.y += (sy / sdist) * enemy.speed * dt;
      enemy.angle = Math.atan2(sy, sx);
    } else {
      enemy.angle += dt * 2.5; // Scan around
    }
    if (enemy.searchTimer <= 0) {
      enemy.state = 'patrol';
    }
  } else {
    enemy.state = 'patrol';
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

  if (dist < enemy.radius + player.radius) {
    enemy.state = 'attack';
    onAttack(enemy.damage, 'ROBOT ATTACK');
  }
}
