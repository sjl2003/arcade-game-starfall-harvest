// STARFALL HARVEST — configuration. Everything the game tunes lives here:
// the field, the moth, what falls from the sky, and how waves scale.
export const CFG = {
  width: 1280,
  height: 720,
  groundY: 668, // the meadow line; items that pass it are gone
  mothY: 600, // the moth's flying height
  mothSpeed: 620, // px per second
  mothRadius: 26,
  lives: 3,
  // Falling things.
  shardRadius: 13,
  shardScore: 10,
  cometScore: 60,
  urchinRadius: 19,
  spawnEvery: 0.55, // seconds between spawns at wave 1
  spawnMin: 0.22, // fastest spawn gap, at high waves
  fallSpeed: 150, // px/s at wave 1
  fallStep: 16, // extra px/s per wave
  urchinChance: 0.22, // chance a spawn is an urchin at wave 1
  urchinStep: 0.03, // extra urchin chance per wave
  cometChance: 0.05,
  powerupChance: 0.05,
  // Combo: every 10 catches in a row raises the multiplier, up to x5.
  comboStep: 10,
  comboMax: 5,
  // Waves rise every 25 shards caught.
  shardsPerWave: 25,
  // Power-ups.
  magnetSecs: 8,
  flareSecs: 5,
  flareSlow: 0.45, // world runs at 45% speed while the flare burns
  invulnSecs: 2, // grace period after a hit
  // Colours for the neon night sky.
  skyTop: '#0b1030',
  skyMid: '#1a1446',
  skyBottom: '#3b2060',
};

export const POWERUPS = {
  magnet: { label: 'MAGNET', colour: '#ff5fa2', secs: CFG.magnetSecs },
  shield: { label: 'SHIELD', colour: '#4dd7ff', secs: 0 },
  flare: { label: 'FLARE', colour: '#ffd94d', secs: CFG.flareSecs },
};
