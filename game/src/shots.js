// Deterministic screenshot scenes: ?shot=start|play|combo|end&seed=N
// stages a fixed scene with a seeded RNG and an autopilot, so the same
// seed always renders the same frame. No wall-clock time is used here.
import { CFG } from './config.js';
import { newWorld, seedSky, step } from './world.js';

const DT = 1 / 60;

// Steer the moth at the nearest catchable thing falling toward the meadow,
// skipping any catch that has an urchin sitting on top of it, and sidestep
// an urchin that is about to reach the moth's height.
function autopilot(world) {
  const moth = world.moth;
  // An urchin closing in on the moth: get out of its way.
  for (const item of world.items) {
    if (item.kind !== 'urchin') continue;
    if (item.y > moth.y - 170 && item.y < moth.y + 10 && Math.abs(item.x - moth.x) < 70) {
      const away = moth.x < CFG.width / 2 ? moth.x + 220 : moth.x - 220;
      return { left: false, right: false, mouseX: Math.max(40, Math.min(CFG.width - 40, away)) };
    }
  }
  let best = null;
  for (const item of world.items) {
    if (item.kind === 'urchin') continue;
    // Too dangerous: an urchin guards this catch.
    let guarded = false;
    for (const other of world.items) {
      if (other.kind === 'urchin' && Math.abs(other.x - item.x) < 80 && Math.abs(other.y - item.y) < 150) {
        guarded = true;
        break;
      }
    }
    if (guarded) continue;
    if (!best || item.y > best.y) best = item;
  }
  return { left: false, right: false, mouseX: best ? best.x : CFG.width / 2 };
}

// Run the autopilot for `seconds` of game time and return the world.
export function simulate(seed, seconds) {
  const world = newWorld(seed);
  seedSky(world);
  const steps = Math.round(seconds / DT);
  for (let i = 0; i < steps && !world.over; i++) {
    step(world, DT, autopilot(world));
  }
  return world;
}

// Run the autopilot until the game ends (it chases shards and never
// dodges urchins, so the night always ends), up to `maxSeconds`.
export function simulateToGameOver(seed, maxSeconds = 240) {
  const world = newWorld(seed);
  seedSky(world);
  const steps = Math.round(maxSeconds / DT);
  for (let i = 0; i < steps && !world.over; i++) {
    step(world, DT, autopilot(world));
  }
  return world;
}

export function stageShot(name, seed) {
  if (name === 'play') {
    const world = simulate(seed, 26);
    return { world, screen: 'playing' };
  }
  if (name === 'combo') {
    const world = simulate(seed, 34);
    return { world, screen: 'playing' };
  }
  if (name === 'end') {
    const world = simulateToGameOver(seed);
    return { world, screen: 'over' };
  }
  // start: the title screen over a living sky, a few things already falling.
  const world = newWorld(seed);
  seedSky(world);
  world.time = 5;
  const rng = world.rng;
  const kinds = ['shard', 'shard', 'comet', 'shard', 'urchin', 'shard', 'power', 'shard'];
  for (const kind of kinds) {
    world.items.push({
      kind,
      x: 90 + rng() * (CFG.width - 180),
      y: 60 + rng() * 380,
      vy: 0,
      r: kind === 'urchin' ? 19 : 13,
      spin: rng() * Math.PI * 2,
      spinSpeed: 0,
      power: kind === 'power' ? 'magnet' : undefined,
    });
  }
  return { world, screen: 'title' };
}

export function shotFromUrl(url) {
  const q = new URL(url).searchParams;
  const shot = q.get('shot');
  if (!shot) return null;
  const seed = Number.parseInt(q.get('seed') || '7', 10) || 7;
  return stageShot(shot, seed);
}
