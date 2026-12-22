export const GAME_TITLE = 'OXYGEN ZERO [G0154]';

export const GAME_STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  SETTINGS: 'SETTINGS',
  RESTARTING: 'RESTARTING',
  GAME_OVER: 'GAME_OVER',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
};

export const DEFAULT_SETTINGS = {
  masterVolume: 75,
  sfxVolume: 85,
  muted: false,
  difficulty: 'NORMAL',
  reducedMotion: false,
  showParticles: true,
  showScanlines: true,
};

export const CANVAS_CONFIG = {
  BACKGROUND_COLOR: '#070b12',
  GRID_COLOR: 'rgba(56, 189, 248, 0.06)',
  GRID_SIZE: 48,
};

export const INITIAL_VITALS = {
  oxygen: 100,
  oxygenSeconds: 180,
  health: 100,
  battery: 100,
  power: 100,
};

export const LEVELS = [
  {
    id: 'sector-01',
    number: 1,
    code: 'SEC-01',
    name: 'Abandoned Medical Wing',
    difficulty: 'STANDARD',
    o2Rate: '1.0x',
    objective: 'Find the Security Keycard and escape through the Exit Airlock.',
    description: 'A breached medical wing lit by failing emergency beacons. Learn to manage O₂, collect supplies, and escape.',
    oxygenSeconds: 180,
    minimap: {
      player: { x: 24, y: 68 },
      markers: [
        { id: 'o2', x: 56, y: 40, type: 'objective', label: 'O₂' },
        { id: 'exit', x: 82, y: 26, type: 'exit', label: 'EXIT' },
      ],
    },
  },
  {
    id: 'sector-02',
    number: 2,
    code: 'SEC-02',
    name: 'Maintenance Tunnels',
    difficulty: 'ELEVATED',
    o2Rate: '1.25x',
    objective: 'Find the Repair Fuse, restore power, and unlock the emergency door.',
    description: 'Dark industrial tunnels packed with sparking conduits, electrical hazards, and narrow pipes. Manage your flashlight battery and oxygen carefully.',
    oxygenSeconds: 155,
    minimap: {
      player: { x: 20, y: 52 },
      markers: [
        { id: 'pwr', x: 48, y: 28, type: 'objective', label: 'PWR' },
        { id: 'exit', x: 84, y: 72, type: 'exit', label: 'EXIT' },
      ],
    },
  },
  {
    id: 'sector-03',
    number: 3,
    code: 'SEC-03',
    name: 'Flooded Laboratory',
    difficulty: 'SEVERE',
    o2Rate: '1.5x',
    objective: 'Activate pressure switches, bypass water hazards, and unlock the research exit.',
    description: 'An atmospheric flooded research wing under deep blue emergency lighting. Watch for water hazards, find the O₂ upgrade, and seal the pressure system.',
    oxygenSeconds: 140,
    minimap: {
      player: { x: 18, y: 74 },
      markers: [
        { id: 'rel', x: 64, y: 54, type: 'objective', label: 'REL' },
        { id: 'exit', x: 80, y: 20, type: 'exit', label: 'EXIT' },
      ],
    },
  },
  {
    id: 'sector-04',
    number: 4,
    code: 'SEC-04',
    name: 'Security Sector',
    difficulty: 'EXTREME',
    o2Rate: '1.75x',
    objective: 'Avoid patrol robots, hack the terminal, retrieve the evacuation keycard, and escape.',
    description: 'High-security facility guarded by patrol robots, scanning lights, and locked rooms. Use stealth, manage oxygen, and breach the terminal.',
    oxygenSeconds: 120,
    minimap: {
      player: { x: 26, y: 30 },
      markers: [
        { id: 'v1', x: 52, y: 66, type: 'objective', label: 'VLV' },
        { id: 'exit', x: 82, y: 48, type: 'exit', label: 'EXIT' },
      ],
    },
  },
  {
    id: 'sector-05',
    number: 5,
    code: 'SEC-05',
    name: 'Reactor Core',
    difficulty: 'CRITICAL',
    o2Rate: '2.0x',
    objective: 'Activate emergency systems, solve the reactor puzzle, and reach the evacuation shuttle.',
    description: 'The unstable reactor is seconds from meltdown under red emergency lighting. Survive critical oxygen drain and launch the shuttle.',
    oxygenSeconds: 100,
    minimap: {
      player: { x: 16, y: 50 },
      markers: [
        { id: 'key', x: 46, y: 34, type: 'objective', label: 'KEY' },
        { id: 'pod', x: 86, y: 50, type: 'exit', label: 'POD' },
      ],
    },
  },
];

export function getLevelById(levelId) {
  return LEVELS.find((lvl) => lvl.id === levelId) || LEVELS[0];
}
