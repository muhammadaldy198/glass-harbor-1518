// World data for Glass Harbor: nine lighthouse worlds, six sites worth
// detouring for, harbour refits, contracts and the expedition log the
// player inherits on day 37. Pure data — no drawing, no input.

export const PLANETS = [
  { id: 'aurelia',    name: 'Aurelia',      kind: 'ember desert',      x: 128, y: 158, r: 30, hue: ['#ffd9a0', '#e07840', '#7a2e18'], lit: true,  ring: false, find: 'sun-baked beacon glass' },
  { id: 'brine',      name: 'Brine',        kind: 'ocean world',       x: 308, y: 132, r: 24, hue: ['#bfeaff', '#3d8fd1', '#123a6e'], lit: true,  ring: false, find: 'tide-locked signal buoy' },
  { id: 'cindervale', name: 'Cindervale',   kind: 'ash caldera',       x: 502, y: 156, r: 28, hue: ['#f2c9b8', '#a8543c', '#3d1a12'], lit: true,  ring: false, find: 'warm obsidian lens' },
  { id: 'duskara',    name: 'Duskara',      kind: 'violet gas giant',  x: 722, y: 146, r: 40, hue: ['#e6ccff', '#8a5fc0', '#2c1a52'], lit: true,  ring: true,  find: 'ring-shepherd relay' },
  { id: 'lumara',     name: 'Lumara',       kind: 'glow reef world',   x: 338, y: 312, r: 27, hue: ['#c8ffe2', '#2fae8f', '#0d4038'], lit: false, ring: false, find: 'living light colonies' },
  { id: 'orrin',      name: 'Orrin',        kind: 'rust canyon',       x: 562, y: 332, r: 26, hue: ['#ffd2a8', '#c96a35', '#55240f'], lit: false, ring: false, find: 'canyon echo archive' },
  { id: 'vesperine',  name: 'Vesperine',    kind: 'glass ice',         x: 762, y: 368, r: 34, hue: ['#eaf7ff', '#8fc7e8', '#2a4d78'], lit: false, ring: true,  find: 'frozen lighthouse choir' },
  { id: 'threnos',    name: 'Threnos',      kind: 'storm giant',       x: 152, y: 448, r: 36, hue: ['#ffe9b8', '#d19a3d', '#5e3a10'], lit: false, ring: true,  find: 'permanent cyclone eye' },
  { id: 'hollow',     name: 'Hollow Crown', kind: 'ruin world',        x: 478, y: 522, r: 30, hue: ['#e8e2d4', '#9a8a6d', '#38301f'], lit: false, ring: false, find: 'crown of silent towers' },
];

export const SITES = [
  { id: 'ember-cache',   name: 'Ember Cache',       kind: 'fuel depot',    x: 82,  y: 330, reward: 'Fuel +22' },
  { id: 'salt',          name: 'Salt Reliquary',    kind: 'ruin',          x: 234, y: 262, reward: 'Data +18' },
  { id: 'choir',         name: 'Choir Antenna',     kind: 'signal',        x: 618, y: 266, reward: 'Data +24' },
  { id: 'wreck',         name: 'Wreck of Sable Fin', kind: 'derelict',     x: 262, y: 540, reward: 'Alloy +16' },
  { id: 'glass-reef',    name: 'Glass Reef',        kind: 'alloy seam',    x: 664, y: 512, reward: 'Alloy +20' },
  { id: 'silent-dock',   name: 'Silent Dock',       kind: 'harbour',       x: 826, y: 548, reward: 'refit + repair' },
];

export const START_LOG = [
  { day: 31, text: 'Duskara light relit — ring relay sings again.' },
  { day: 33, text: 'Salt Reliquary: star charts in salt glass.' },
  { day: 34, text: 'Cindervale lens polished. Beam reaches Brine.' },
  { day: 35, text: 'Choir Antenna answers in three-note chords.' },
  { day: 37, text: 'Scan: Vesperine choir frozen mid-note. Go.' },
];

export const CONTRACTS = [
  { name: 'Wake Vesperine',   detail: 'Relight the glass-ice lighthouse', pay: 'Data 40 · Alloy 12', state: 'ACTIVE' },
  { name: 'Chart the Reef',   detail: 'Scan Glass Reef alloy seam',       pay: 'Alloy 20',           state: 'OPEN' },
  { name: 'Quiet the Storm',  detail: 'Drop a buoy in Threnos eye',       pay: 'Data 55',            state: 'OPEN' },
];

export const REFITS = [
  { id: 'sails',   name: 'Ion Sails',      effect: 'Thrust +35%, drift holds longer', cost: 'Alloy 18', owned: true },
  { id: 'tank',    name: 'Deep Tank',      effect: 'Fuel capacity 100 → 140',         cost: 'Alloy 22', owned: false },
  { id: 'lens',    name: 'Choir Lens',     effect: 'Scan ring reaches 1.6× farther',  cost: 'Data 30',  owned: false },
  { id: 'plating', name: 'Reef Plating',   effect: 'Hull +40, storm drift halved',    cost: 'Alloy 26', owned: false },
  { id: 'garden',  name: 'Oxygen Garden',  effect: 'Oxygen drains half as fast',      cost: 'Data 24',  owned: true },
  { id: 'keel',    name: 'Harbor Keel',    effect: 'Docking repairs hull to full',    cost: 'Alloy 30', owned: false },
];

export const SURFACE_FINDS = [
  { name: 'Choir crystal',  detail: 'hums when the beacon turns', value: 'Data +9' },
  { name: 'Glass fern',     detail: 'frost leaves, still growing', value: 'Oxygen +6' },
  { name: 'Ruin lintel',    detail: 'names of the first keepers', value: 'Data +14' },
  { name: 'Alloy nodule',   detail: 'reef metal in the ice',      value: 'Alloy +11' },
];
