// STARFALL HARVEST — the world simulation. Pure fixed-step logic, no
// drawing and no sound here, so the same inputs always give the same game.
import { CFG, POWERUPS } from './config.js';
import { makeRng, range, weighted } from './random.js';

export function newWorld(seed) {
  return {
    rng: makeRng(seed),
    time: 0,
    score: 0,
    combo: 0,
    mult: 1,
    bestCombo: 0,
    wave: 1,
    shards: 0,
    lives: CFG.lives,
    over: false,
    moth: { x: CFG.width / 2, y: CFG.mothY },
    items: [],
    spawnTimer: 0.4,
    magnetUntil: -1,
    flareUntil: -1,
    shield: false,
    invulnUntil: -1,
    // Cosmetic: background stars and fireflies, seeded once.
    sky: [],
    caughtFlash: 0,
    hitFlash: 0,
  };
}

// Seed the background sky once, so every frame of a scene looks the same.
export function seedSky(world) {
  const rng = world.rng;
  world.sky = [];
  for (let i = 0; i < 90; i++) {
    world.sky.push({
      x: rng() * CFG.width,
      y: rng() * 420,
      r: 0.6 + rng() * 1.8,
      tw: rng() * Math.PI * 2,
    });
  }
}

function waveOf(shards) {
  return 1 + Math.floor(shards / CFG.shardsPerWave);
}

function spawnGap(world) {
  return Math.max(CFG.spawnMin, CFG.spawnEvery - (world.wave - 1) * 0.04);
}

function spawn(world) {
  const rng = world.rng;
  const urchinP = Math.min(0.55, CFG.urchinChance + (world.wave - 1) * CFG.urchinStep);
  const kind = weighted(rng, [
    [1 - urchinP - CFG.cometChance - CFG.powerupChance, 'shard'],
    [CFG.cometChance, 'comet'],
    [CFG.powerupChance, 'power'],
    [urchinP, 'urchin'],
  ]);
  const speed = (CFG.fallSpeed + (world.wave - 1) * CFG.fallStep) * range(rng, 0.85, 1.25);
  const item = {
    kind,
    x: 40 + rng() * (CFG.width - 80),
    y: -30,
    vy: speed,
    r: kind === 'urchin' ? CFG.urchinRadius : kind === 'comet' ? 16 : CFG.shardRadius,
    spin: rng() * Math.PI * 2,
    spinSpeed: range(rng, -2, 2),
  };
  if (kind === 'power') {
    const names = Object.keys(POWERUPS);
    item.power = names[Math.floor(rng() * names.length)];
  }
  world.items.push(item);
}

function applyPowerup(world, name) {
  if (name === 'magnet') world.magnetUntil = world.time + POWERUPS.magnet.secs;
  else if (name === 'flare') world.flareUntil = world.time + POWERUPS.flare.secs;
  else if (name === 'shield') world.shield = true;
}

function catchItem(world, item) {
  if (item.kind === 'shard' || item.kind === 'comet') {
    const base = item.kind === 'comet' ? CFG.cometScore : CFG.shardScore;
    world.score += base * world.mult;
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    world.shards += 1;
    world.mult = Math.min(CFG.comboMax, 1 + Math.floor(world.combo / CFG.comboStep));
    world.wave = waveOf(world.shards);
    world.caughtFlash = 1;
  } else if (item.kind === 'power') {
    applyPowerup(world, item.power);
    world.score += 5;
  }
}

function hitUrchin(world) {
  if (world.time < world.invulnUntil) return;
  if (world.shield) {
    world.shield = false;
    world.invulnUntil = world.time + 0.8;
    return;
  }
  world.lives -= 1;
  world.combo = 0;
  world.mult = 1;
  world.hitFlash = 1;
  world.invulnUntil = world.time + CFG.invulnSecs;
  if (world.lives <= 0) world.over = true;
}

// One fixed step. `input` is { left, right, mouseX } — mouseX null when the
// mouse is not steering. Returns a list of events for the sound layer:
// 'catch', 'comet', 'power', 'hit', 'shield', 'wave', 'over'.
export function step(world, dt, input) {
  const events = [];
  if (world.over) return events;
  const prevWave = world.wave;
  world.time += dt;

  // The moth: keyboard steers by velocity, the mouse steers by target.
  const moth = world.moth;
  if (input.mouseX != null) {
    const dx = input.mouseX - moth.x;
    const maxStep = CFG.mothSpeed * dt;
    moth.x += Math.max(-maxStep, Math.min(maxStep, dx));
  } else {
    if (input.left) moth.x -= CFG.mothSpeed * dt;
    if (input.right) moth.x += CFG.mothSpeed * dt;
  }
  moth.x = Math.max(30, Math.min(CFG.width - 30, moth.x));

  // Falling items slow down while the lantern flare burns.
  const slow = world.time < world.flareUntil ? CFG.flareSlow : 1;
  const magnet = world.time < world.magnetUntil;

  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawn(world);
    world.spawnTimer = spawnGap(world);
  }

  const kept = [];
  for (const item of world.items) {
    item.y += item.vy * slow * dt;
    item.spin += item.spinSpeed * dt;
    // A magnet drags shards and comets sideways toward the moth.
    if (magnet && (item.kind === 'shard' || item.kind === 'comet')) {
      const dx = moth.x - item.x;
      item.x += Math.max(-260 * dt, Math.min(260 * dt, dx));
    }
    // Off the bottom of the field: a missed shard is simply gone. Only an
    // urchin hit breaks the combo.
    if (item.y > CFG.groundY + 30) {
      continue;
    }
    // Caught by the moth?
    const dx = item.x - moth.x;
    const dy = item.y - moth.y;
    const reach = CFG.mothRadius + item.r;
    if (dx * dx + dy * dy < reach * reach) {
      if (item.kind === 'urchin') {
        const before = world.lives;
        hitUrchin(world);
        if (world.lives < before) events.push(world.over ? 'over' : 'hit');
        else if (world.time < world.invulnUntil) events.push('shield');
      } else {
        catchItem(world, item);
        events.push(item.kind === 'comet' ? 'comet' : item.kind === 'power' ? 'power' : 'catch');
      }
      continue;
    }
    kept.push(item);
  }
  world.items = kept;

  if (world.wave > prevWave) events.push('wave');
  world.caughtFlash = Math.max(0, world.caughtFlash - dt * 4);
  world.hitFlash = Math.max(0, world.hitFlash - dt * 3);
  return events;
}

// The six mechanics the entry stands on, checked without a browser.
export function unitChecks() {
  const results = [];
  const check = (name, fn) => {
    try {
      results.push({ name, pass: fn() === true });
    } catch {
      results.push({ name, pass: false });
    }
  };
  const idle = { left: false, right: false, mouseX: null };
  check('catch a shard scores 10 and raises the combo', () => {
    const w = newWorld(1);
    seedSky(w);
    w.items.push({ kind: 'shard', x: w.moth.x, y: w.moth.y, vy: 0, r: 13, spin: 0, spinSpeed: 0 });
    step(w, 1 / 60, idle);
    return w.score === 10 && w.combo === 1 && w.shards === 1;
  });
  check('an urchin hit costs one life and resets the combo', () => {
    const w = newWorld(2);
    seedSky(w);
    w.combo = 12;
    w.mult = 2;
    w.items.push({ kind: 'urchin', x: w.moth.x, y: w.moth.y, vy: 0, r: 19, spin: 0, spinSpeed: 0 });
    step(w, 1 / 60, idle);
    return w.lives === 2 && w.combo === 0 && w.mult === 1;
  });
  check('a shield absorbs one urchin hit', () => {
    const w = newWorld(3);
    seedSky(w);
    w.shield = true;
    w.items.push({ kind: 'urchin', x: w.moth.x, y: w.moth.y, vy: 0, r: 19, spin: 0, spinSpeed: 0 });
    step(w, 1 / 60, idle);
    return w.lives === 3 && w.shield === false;
  });
  check('the 25th shard raises the wave', () => {
    const w = newWorld(4);
    seedSky(w);
    w.shards = 24;
    w.items.push({ kind: 'shard', x: w.moth.x, y: w.moth.y, vy: 0, r: 13, spin: 0, spinSpeed: 0 });
    step(w, 1 / 60, idle);
    return w.wave === 2;
  });
  check('the last life plus an urchin ends the game', () => {
    const w = newWorld(5);
    seedSky(w);
    w.lives = 1;
    w.items.push({ kind: 'urchin', x: w.moth.x, y: w.moth.y, vy: 0, r: 19, spin: 0, spinSpeed: 0 });
    step(w, 1 / 60, idle);
    return w.over === true && w.lives === 0;
  });
  check('the moth cannot leave the field', () => {
    const w = newWorld(6);
    seedSky(w);
    w.moth.x = 40;
    step(w, 1, { left: true, right: false, mouseX: null });
    return w.moth.x === 30;
  });
  return results;
}
