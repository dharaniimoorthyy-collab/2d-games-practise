/**
 * Central catalog for all OXYGEN ZERO [G0154] inventory items.
 */
export const ITEM_CATALOG = {
  oxygen_tank: {
    id: 'oxygen_tank',
    name: 'Oxygen Tank',
    category: 'CONSUMABLE',
    icon: 'O₂',
    color: '#38bdf8',
    usable: true,
    useLabel: 'Use (+25% O₂)',
    description: 'Pressurized emergency oxygen canister. Restores 25% of your suit reserve.',
  },
  medkit: {
    id: 'medkit',
    name: 'Medical Kit',
    category: 'CONSUMABLE',
    icon: '+',
    color: '#22c55e',
    usable: true,
    useLabel: 'Use (+30 HP)',
    description: 'Compact trauma pack with bio-foam sealants. Restores 30 HP.',
  },
  battery: {
    id: 'battery',
    name: 'Flashlight Battery',
    category: 'CONSUMABLE',
    icon: '⚡',
    color: '#f59e0b',
    usable: true,
    useLabel: 'Use (+40% Battery)',
    description: 'High-capacity lithium cell. Recharges your suit flashlight by 40%.',
  },
  keycard: {
    id: 'keycard',
    name: 'Security Keycard',
    category: 'KEY ITEM',
    icon: '▣',
    color: '#a78bfa',
    usable: false,
    description: 'Level-2 clearance card required to unlock sealed bulkhead doors.',
  },
  fuse: {
    id: 'fuse',
    name: 'Repair Fuse',
    category: 'KEY ITEM',
    icon: '⌬',
    color: '#fb923c',
    usable: false,
    description: 'Heavy-duty circuit fuse used to restore power at damaged facility relays.',
  },
  access_code: {
    id: 'access_code',
    name: 'Access Code Chip',
    category: 'DATA',
    icon: '#',
    color: '#22d3ee',
    usable: false,
    description: 'Encrypted override chip containing launch clearance for the sector airlock.',
  },
  collectible: {
    id: 'collectible',
    name: 'Mission Log [G0154]',
    category: 'COLLECTIBLE',
    icon: '◈',
    color: '#e2e8f0',
    usable: false,
    description: 'Damaged black-box recorder detailing the final hours of Station G0154.',
  },
};

export function getItemDef(itemId) {
  return ITEM_CATALOG[itemId] || null;
}
