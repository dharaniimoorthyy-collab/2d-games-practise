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
    name: 'Airlock Breach',
    objective: 'Locate the emergency O₂ canister and seal Airlock B.',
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
    name: 'Hydroponics Bay',
    objective: 'Restore power to the bio-dome air scrubbers.',
    oxygenSeconds: 160,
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
    name: 'Cryo Core',
    objective: 'Navigate the frozen corridor and bypass the relay.',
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
    name: 'Reactor Deck',
    objective: 'Stabilize cooling valves before pressure loss.',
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
    name: 'Extraction Hangar',
    objective: 'Reach the escape pod and initiate launch sequence.',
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
